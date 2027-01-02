package api

import (
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/rbac"
)

// Art des Schutzes einer Route.
const (
	kindOpen   = "open"   // ohne Anmeldung erreichbar
	kindAuthed = "authed" // nur angemeldet, kein eigenes Recht
	kindPerm   = "perm"   // verlangt ein bestimmtes Recht
	kindAdmin  = "admin"  // nur Admin
	// kindReserved: Pfad gehört dem Kern, die Methode ist dort nicht erlaubt (405, Allow: POST)
	// und wird nie an ein Plugin weitergereicht. TestReservedPathsAllMethods prüft sie einzeln.
	kindReserved = "reserved"
)

type routeGuard struct{ kind, perm string }

// routeGuards ist die Schutztabelle aller Routen mit Methode. TestRouteTableIsComplete
// vergleicht sie mit dem Quelltext: Eine neue Route ohne Eintrag macht den Test rot.
var routeGuards = map[string]routeGuard{
	"GET /api/v1/setup/status":    {kindOpen, ""},
	"POST /api/v1/setup":          {kindOpen, ""},
	"POST /api/v1/auth/login":     {kindOpen, ""},
	"POST /api/v1/auth/login/2fa": {kindOpen, ""},
	"POST /api/v1/auth/logout":    {kindOpen, ""},

	"GET /api/v1/me":              {kindAuthed, ""},
	"PATCH /api/v1/me/settings":   {kindAuthed, ""},
	"POST /api/v1/me/2fa/setup":   {kindAuthed, ""},
	"POST /api/v1/me/2fa/enable":  {kindAuthed, ""},
	"POST /api/v1/me/2fa/disable": {kindAuthed, ""},

	"GET /api/v1/system/docker/managed":          {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/timers":           {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/timers":          {kindPerm, "docker.admin"},
	"PUT /api/v1/system/docker/timers":           {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/transfer":         {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/transfer":        {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/group":            {kindPerm, "docker.admin"},
	"PUT /api/v1/system/docker/group":            {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/group":           {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/updates":          {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/layout":           {kindPerm, "docker.read"},
	"POST /api/v1/system/docker/updates":         {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/network":         {kindPerm, "docker.admin"},
	"PUT /api/v1/system/docker/updates":          {kindPerm, "docker.admin"},
	"PUT /api/v1/system/docker/layout":           {kindPerm, "docker.read"},
	"GET /api/v1/system/docker/catalog":          {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/templates":        {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/templates":       {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/target":           {kindAdmin, ""},
	"POST /api/v1/system/docker/engine":          {kindAdmin, ""},
	"POST /api/v1/system/docker/target":          {kindAdmin, ""},
	"POST /api/v1/system/docker/appdata/restore": {kindAdmin, ""},
	"POST /api/v1/system/docker/appdata/backup":  {kindAdmin, ""},
	"POST /api/v1/system/docker/appdata/plans":   {kindAdmin, ""},
	"GET /api/v1/system/docker/appdata/batch":    {kindAdmin, ""},
	"POST /api/v1/system/docker/appdata/batch":   {kindAdmin, ""},
	"POST /api/v1/system/docker/appdata/move":    {kindAdmin, ""},
	"GET /api/v1/system/docker/appdata":          {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/appdata":         {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/directory":        {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/directory":       {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/shares":           {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/folders":          {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/hub":              {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/install":         {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker/container":       {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker/install/{id}":     {kindPerm, "docker.admin"},
	"GET /api/v1/system/docker":                  {kindPerm, "docker.admin"},
	"POST /api/v1/system/docker":                 {kindPerm, "docker.admin"},
	"POST /api/v1/storage/transfers":             {kindAdmin, ""},
	"POST /api/v1/storage/files":                 {kindAdmin, ""},
	"POST /api/v1/storage/manage":                {kindAdmin, ""},
	"GET /api/v1/storage/options":                {kindAdmin, ""},
	"POST /api/v1/storage/unraid":                {kindAdmin, ""},
	"GET /api/v1/storage/import-draft":           {kindAdmin, ""},
	"PUT /api/v1/storage/import-draft":           {kindAdmin, ""},
	"POST /api/v1/storage/archives":              {kindAdmin, ""},
	"POST /api/v1/storage/images":                {kindAdmin, ""},
	"GET /api/v1/storage/archives":               {kindAdmin, ""},
	"GET /api/v1/storage/images":                 {kindAdmin, ""},
	"GET /api/v1/storage/roles":                  {kindAdmin, ""},
	"GET /api/v1/databases":                      {kindAdmin, ""},
	"GET /api/v1/databases/archives":             {kindAdmin, ""},
	"GET /api/v1/databases/apps":                 {kindAdmin, ""},
	"PUT /api/v1/databases/apps":                 {kindAdmin, ""},
	"POST /api/v1/databases/archives":            {kindAdmin, ""},
	"PUT /api/v1/databases/plan":                 {kindAdmin, ""},
	"POST /api/v1/databases":                     {kindAdmin, ""},
	"POST /api/v1/databases/access":              {kindAdmin, ""},
	"POST /api/v1/databases/check":               {kindAdmin, ""},
	"POST /api/v1/databases/password":            {kindAdmin, ""},
	"GET /api/v1/storage/rules":                  {kindAdmin, ""},
	"PUT /api/v1/storage/roles":                  {kindAdmin, ""},
	"PUT /api/v1/storage/rules":                  {kindAdmin, ""},
	"POST /api/v1/storage/rules/apply":           {kindAdmin, ""},
	"GET /api/v1/storage/progress":               {kindAdmin, ""},
	"POST /api/v1/storage/check":                 {kindAdmin, ""},
	"GET /api/v1/storage/history":                {kindPerm, rbac.StorageRead},
	"GET /api/v1/storage":                        {kindPerm, rbac.StorageRead},
	"GET /api/v1/system/status":                  {kindPerm, rbac.SystemStatusRead},
	"GET /api/v1/audit":                          {kindPerm, rbac.AuditRead},
	"POST /api/v1/system/services/restart":       {kindPerm, rbac.SystemServicesManage},
	"GET /api/v1/fritzbox/status":                {kindPerm, rbac.FritzboxRead},
	"GET /api/v1/fritzbox/hosts":                 {kindPerm, rbac.FritzboxRead},
	"GET /api/v1/fritzbox/traffic":               {kindPerm, rbac.FritzboxRead},
	"GET /api/v1/fritzbox/ports":                 {kindPerm, rbac.FritzboxRead},
	"POST /api/v1/fritzbox/hosts/{mac}/ack":      {kindPerm, rbac.FritzboxRead},
	"POST /api/v1/fritzbox/probe":                {kindAdmin, ""},
	"PUT /api/v1/fritzbox":                       {kindAdmin, ""},
	"DELETE /api/v1/fritzbox":                    {kindAdmin, ""},

	"GET /api/v1/backups":                 {kindAdmin, ""},
	"PUT /api/v1/backups/profile":         {kindAdmin, ""},
	"DELETE /api/v1/backups/profile":      {kindAdmin, ""},
	"POST /api/v1/backups/run":            {kindAdmin, ""},
	"GET /api/v1/jobs":                    {kindPerm, rbac.JobsRead},
	"GET /api/v1/jobs/events":             {kindPerm, rbac.JobsRead},
	"GET /api/v1/jobs/{id}":               {kindPerm, rbac.JobsRead},
	"POST /api/v1/jobs/{id}/pause":        {kindAdmin, ""},
	"POST /api/v1/jobs/{id}/resume":       {kindAdmin, ""},
	"POST /api/v1/jobs/{id}/release":      {kindAdmin, ""},
	"POST /api/v1/jobs/{id}/resolve":      {kindAdmin, ""},
	"GET /api/v1/jobs/{id}/conflict":      {kindAdmin, ""},
	"GET /api/v1/jobs/{id}/transfer":      {kindAdmin, ""},
	"POST /api/v1/jobs/{id}/cancel":       {kindPerm, rbac.JobsManage},
	"GET /api/v1/notifications":           {kindPerm, rbac.NotificationsRead},
	"GET /api/v1/notifications/summary":   {kindPerm, rbac.NotificationsRead},
	"GET /api/v1/notifications/events":    {kindPerm, rbac.NotificationsRead},
	"POST /api/v1/notifications/{id}/ack": {kindPerm, rbac.NotificationsManage},

	"GET /api/v1/plugins":                 {kindPerm, rbac.PluginsRead},
	"GET /api/v1/extensions/catalog":      {kindPerm, rbac.PluginsRead},
	"POST /api/v1/plugins/scan":           {kindPerm, rbac.PluginsManage},
	"POST /api/v1/plugins/{name}/enable":  {kindPerm, rbac.PluginsManage},
	"POST /api/v1/plugins/{name}/disable": {kindPerm, rbac.PluginsManage},
	// enable und disable gehören dem Kern für alle Methoden, nicht nur für POST.
	"GET /api/v1/plugins/{name}/enable":      {kindReserved, ""},
	"PUT /api/v1/plugins/{name}/enable":      {kindReserved, ""},
	"PATCH /api/v1/plugins/{name}/enable":    {kindReserved, ""},
	"DELETE /api/v1/plugins/{name}/enable":   {kindReserved, ""},
	"OPTIONS /api/v1/plugins/{name}/enable":  {kindReserved, ""},
	"OPTIONS /api/v1/plugins/{name}/disable": {kindReserved, ""},
	"GET /api/v1/plugins/{name}/disable":     {kindReserved, ""},
	"PUT /api/v1/plugins/{name}/disable":     {kindReserved, ""},
	"PATCH /api/v1/plugins/{name}/disable":   {kindReserved, ""},
	"DELETE /api/v1/plugins/{name}/disable":  {kindReserved, ""},
	// Weiterleitung: Der Kern verlangt Anmeldung und mindestens ein Recht im Namensraum des
	// Plugins. Welches, hängt vom Plugin ab; TestPluginForward prüft das einzeln.
	"GET /api/v1/navigation":                  {kindAuthed, ""},
	"GET /plugins/{name}/ui/{file...}":        {kindAuthed, ""},
	"GET /api/v1/plugins/{name}/{rest...}":    {kindAuthed, ""},
	"POST /api/v1/plugins/{name}/{rest...}":   {kindAuthed, ""},
	"PUT /api/v1/plugins/{name}/{rest...}":    {kindAuthed, ""},
	"PATCH /api/v1/plugins/{name}/{rest...}":  {kindAuthed, ""},
	"DELETE /api/v1/plugins/{name}/{rest...}": {kindAuthed, ""},

	"GET /api/v1/permissions":           {kindAdmin, ""},
	"GET /api/v1/users":                 {kindAdmin, ""},
	"POST /api/v1/users":                {kindAdmin, ""},
	"PUT /api/v1/users/{id}/access":     {kindAdmin, ""},
	"POST /api/v1/users/{id}/2fa/reset": {kindAdmin, ""},
}

var allPermissions = []string{
	rbac.StorageRead, rbac.SystemStatusRead, rbac.AuditRead, rbac.SystemServicesManage, rbac.FritzboxRead,
	rbac.JobsRead, rbac.JobsManage, rbac.NotificationsRead, rbac.NotificationsManage,
	rbac.PluginsRead, rbac.PluginsManage,
}

func splitRoute(key string) (method, path string) {
	method, path, _ = strings.Cut(key, " ")
	path = strings.ReplaceAll(path, "{id}", "1")
	path = strings.ReplaceAll(path, "{mac}", "00:11:22:33:44:55")
	path = strings.ReplaceAll(path, "{name}", "beispiel")
	path = strings.ReplaceAll(path, "{rest...}", "x")
	path = strings.ReplaceAll(path, "{file...}", "x.js")
	return method, path
}

// TestRouteTableIsComplete liest die angemeldeten Routen aus dem Quelltext und vergleicht
// sie mit der Schutztabelle, in beide Richtungen.
func TestRouteTableIsComplete(t *testing.T) {
	files, err := filepath.Glob("*.go")
	if err != nil || len(files) == 0 {
		t.Fatalf("quelltext nicht gefunden: %v", err)
	}
	re := regexp.MustCompile(`mux\.Handle(?:Func)?\("([A-Z]+ /[^"]*)"`)
	found := map[string]bool{}
	for _, f := range files {
		if strings.HasSuffix(f, "_test.go") {
			continue
		}
		src, err := os.ReadFile(f)
		if err != nil {
			t.Fatal(err)
		}
		for _, m := range re.FindAllStringSubmatch(string(src), -1) {
			found[m[1]] = true
		}
	}
	if len(found) < 30 {
		t.Fatalf("zu wenige routen im quelltext gefunden (%d), der suchmuster ist wohl kaputt", len(found))
	}
	for k := range found {
		if _, ok := routeGuards[k]; !ok {
			t.Errorf("route %q fehlt in der schutztabelle", k)
		}
	}
	var stale []string
	for k := range routeGuards {
		if !found[k] {
			stale = append(stale, k)
		}
	}
	sort.Strings(stale)
	for _, k := range stale {
		t.Errorf("tabelleneintrag %q hat keine route im quelltext", k)
	}
}

// TestNegativeMatrix prüft für jede geschützte Route: ohne Anmeldung 401, und mit
// Anmeldung aber falschem Recht 403. Geprüft werden ein Benutzer ohne Rechte, je ein
// Benutzer mit genau einem Recht und ein Benutzer mit allen Rechten ohne Admin.
func TestNegativeMatrix(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()

	type actor struct {
		name  string
		perms []string
	}
	actors := []actor{{"niemand", nil}, {"alle", allPermissions}}
	for i, p := range allPermissions {
		actors = append(actors, actor{"recht" + string(rune('a'+i)), []string{p}})
	}
	tokens := map[string]string{}
	for _, a := range actors {
		e.createUser(admin, a.name, a.perms...)
		tokens[a.name] = e.login(a.name, "passwort-fuer-"+a.name)
	}

	keys := make([]string, 0, len(routeGuards))
	for k := range routeGuards {
		keys = append(keys, k)
	}
	sort.Strings(keys)

	for _, k := range keys {
		g := routeGuards[k]
		if g.kind == kindOpen || g.kind == kindReserved {
			continue
		}
		method, path := splitRoute(k)
		if code, _, _ := e.do(method, path, "", nil); code != http.StatusUnauthorized {
			t.Errorf("%s ohne anmeldung: erwartet 401, bekam %d", k, code)
		}
		if code, _, _ := e.do(method, path, "gefaelschtes-token", nil); code != http.StatusUnauthorized {
			t.Errorf("%s mit gefälschtem token: erwartet 401, bekam %d", k, code)
		}
		if g.kind == kindAuthed {
			continue
		}
		for _, a := range actors {
			allowed := false
			if g.kind == kindPerm {
				for _, p := range a.perms {
					if p == g.perm {
						allowed = true
					}
				}
			}
			if allowed {
				continue // der erlaubte Fall hat Nebenwirkungen und ist in den Bereichstests belegt
			}
			if code, _, _ := e.do(method, path, tokens[a.name], nil); code != http.StatusForbidden {
				t.Errorf("%s als %q (%v): erwartet 403, bekam %d", k, a.name, a.perms, code)
			}
		}
	}
}

// enable und disable gehören dem Kern für alle Methoden. Außer POST antwortet er mit 405 und
// "Allow: POST", für jeden Aufrufer, und gibt die Anfrage nie an ein Plugin weiter, auch wenn
// das Plugin aktiv ist und der Aufrufer dort Rechte hat.
func TestReservedPathsAllMethods(t *testing.T) {
	e, admin := pluginEnv(t)
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("aktivieren: %d", code)
	}
	e.createUser(admin, "anna", "beispiel.read", "beispiel.manage")
	callers := map[string]string{"anonym": "", "admin": admin, "plugin-benutzer": e.login("anna", "passwort-fuer-anna")}

	for _, action := range []string{"enable", "disable"} {
		for _, method := range []string{"GET", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"} {
			for who, cookie := range callers {
				path := "/api/v1/plugins/beispiel/" + action
				req, _ := http.NewRequest(method, e.srv.URL+path, nil)
				if cookie != "" {
					req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
				}
				res, err := http.DefaultClient.Do(req)
				if err != nil {
					t.Fatal(err)
				}
				b, _ := io.ReadAll(res.Body)
				res.Body.Close()
				if res.StatusCode != http.StatusMethodNotAllowed || res.Header.Get("Allow") != "POST" {
					t.Errorf("%s %s als %s: erwartet 405 mit Allow: POST, bekam %d, Allow %q, Body %q",
						method, path, who, res.StatusCode, res.Header.Get("Allow"), b)
				}
				if strings.Contains(string(b), `"method"`) {
					t.Errorf("%s %s als %s: die Anfrage kam beim Plugin an: %q", method, path, who, b)
				}
			}
		}
	}

	// Auch ein unbekannter Name ändert nichts: Der Pfad gehört dem Kern.
	if code, _, _ := e.do("GET", "/api/v1/plugins/gibtsnicht/enable", admin, nil); code != http.StatusMethodNotAllowed {
		t.Errorf("GET enable bei unbekanntem plugin: erwartet 405, bekam %d", code)
	}

	// POST bleibt beim Kern: ohne Recht 403, mit Recht 200.
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", callers["plugin-benutzer"], map[string]any{}); code != http.StatusForbidden {
		t.Errorf("POST disable ohne plugins.manage: erwartet 403, bekam %d", code)
	}
	for _, action := range []string{"disable", "enable"} {
		if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/"+action, admin, map[string]any{}); code != http.StatusOK {
			t.Errorf("POST %s als admin: erwartet 200, bekam %d", action, code)
		}
	}
}
