package api

import (
	"context"
	"fmt"
	"io"
	"io/fs"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gerrit117/nexos/internal/plugins"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

// pluginEnv startet einen Server mit einem Test-Plugin "beispiel" auf einem Unix-Socket.
// Das Plugin gibt zurück, was es vom Kern bekommen hat.
func pluginEnv(t *testing.T) (*env, string) {
	t.Helper()
	e, admin, _, _, _ := pluginEnvFull(t)
	return e, admin
}

// pluginEnvFull liefert zusätzlich die Registry, das Plugin-Verzeichnis und das Socket-Präfix.
func pluginEnvFull(t *testing.T) (*env, string, *plugins.Registry, string, string) {
	t.Helper()
	return pluginEnvFiles(t, nil)
}

func pluginEnvFiles(t *testing.T, files fs.FS) (*env, string, *plugins.Registry, string, string) {
	t.Helper()
	e := newEnv(t)
	dir, err := os.MkdirTemp("/tmp", "nx") // kurz: Unix-Sockets vertragen unter macOS nur ~104 Zeichen
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(dir) })
	prefix := dir + "/"
	pdir := filepath.Join(dir, "p")
	if err := os.MkdirAll(filepath.Join(pdir, "beispiel"), 0o755); err != nil {
		t.Fatal(err)
	}
	manifest := fmt.Sprintf(`{"name":"beispiel","title":"Beispiel","version":"1.0.0","apiVersion":1,`+
		`"permissions":[{"id":"beispiel.read","title":"Lesen"},{"id":"beispiel.manage","title":"Verwalten"}],"socket":%q}`,
		prefix+"beispiel.sock")
	if err := os.WriteFile(filepath.Join(pdir, "beispiel", "manifest.json"), []byte(manifest), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(pdir, "beispiel", "ui"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(pdir, "beispiel", "ui", "index.js"), []byte("export default 1;\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("../manifest.json", filepath.Join(pdir, "beispiel", "ui", "leck.js")); err != nil {
		t.Fatal(err)
	}
	ln, err := net.Listen("unix", prefix+"beispiel.sock")
	if err != nil {
		t.Fatal(err)
	}
	plug := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Set-Cookie", "x=1")
		writeJSON(w, http.StatusOK, map[string]any{
			"path": r.URL.Path, "escaped": r.URL.EscapedPath(), "method": r.Method,
			"cookie": r.Header.Get("Cookie"), "user": r.Header.Get("X-Nexos-Username"),
			"perms": r.Header.Get("X-Nexos-Permissions"),
		})
	})}
	go plug.Serve(ln)
	t.Cleanup(func() { plug.Close() })

	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	reg := plugins.New(plugins.Config{Dir: pdir, SocketPrefix: prefix, Store: e.store, Log: log})
	t.Cleanup(reg.Close)
	if err := reg.Scan(context.Background()); err != nil {
		t.Fatal(err)
	}
	s := New(Config{
		Store: e.store, SetupCodePath: e.code, Logger: log, Plugins: reg, SystemFiles: files,
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	return e, e.setupAdmin(), reg, pdir, prefix
}

func hasPerm(body map[string]any, id string) bool {
	list, _ := body["permissions"].([]any)
	for _, v := range list {
		switch p := v.(type) {
		case string:
			if p == id {
				return true
			}
		case map[string]any:
			if p["id"] == id {
				return true
			}
		}
	}
	return false
}

func TestPluginLifecycleAndRights(t *testing.T) {
	e, admin := pluginEnv(t)
	e.createUser(admin, "leser", "plugins.read")

	code, body, _ := e.do("GET", "/api/v1/plugins", e.login("leser", "passwort-fuer-leser"), nil)
	list, _ := body["plugins"].([]any)
	if code != http.StatusOK || len(list) != 1 {
		t.Fatalf("liste: %d %v", code, body)
	}
	if st := list[0].(map[string]any)["state"]; st != "deaktiviert" {
		t.Errorf("zustand nach der installation: %v, erwartet deaktiviert", st)
	}

	// Wer nur ansehen darf, kann weder aktivieren noch neu suchen.
	leser := e.login("leser", "passwort-fuer-leser")
	for _, p := range []string{"/api/v1/plugins/beispiel/enable", "/api/v1/plugins/scan"} {
		if code, _, _ := e.do("POST", p, leser, map[string]any{}); code != http.StatusForbidden {
			t.Errorf("POST %s als leser: erwartet 403, bekam %d", p, code)
		}
	}

	// Vor dem Aktivieren sind die Rechte unbekannt, danach vergebbar.
	if code, _, _ := e.do("POST", "/api/v1/users", admin, map[string]any{
		"username": "frueh", "password": "passwort-fuer-frueh", "permissions": []string{"beispiel.read"},
	}); code == http.StatusCreated {
		t.Error("recht eines deaktivierten plugins ließ sich vergeben")
	}
	if code, _, _ := e.do("POST", "/api/v1/plugins/gibtsnicht/enable", admin, map[string]any{}); code != http.StatusNotFound {
		t.Errorf("unbekanntes plugin: erwartet 404, bekam %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("aktivieren: %d", code)
	}
	if !e.auditHas("plugins.enable", "ok") {
		t.Error("aktivieren nicht protokolliert")
	}
	_, perms, _ := e.do("GET", "/api/v1/permissions", admin, nil)
	if !hasPerm(perms, "beispiel.read") {
		t.Error("plugin-recht fehlt in der rechteliste")
	}

	e.createUser(admin, "anna", "beispiel.read")
	anna := e.login("anna", "passwort-fuer-anna")
	_, me, _ := e.do("GET", "/api/v1/me", anna, nil)
	if !hasPerm(me, "beispiel.read") {
		t.Error("/me nennt das plugin-recht nicht")
	}

	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren: %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", anna, nil); code != http.StatusServiceUnavailable {
		t.Errorf("weiterleitung an deaktiviertes plugin: erwartet 503, bekam %d", code)
	}
	_, me, _ = e.do("GET", "/api/v1/me", anna, nil)
	if hasPerm(me, "beispiel.read") {
		t.Error("/me nennt das recht eines deaktivierten plugins")
	}
}

func TestPluginForward(t *testing.T) {
	e, admin := pluginEnv(t)
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("aktivieren: %d", code)
	}
	e.createUser(admin, "anna", "beispiel.read")
	e.createUser(admin, "nurkern", "plugins.read", "jobs.read")
	e.createUser(admin, "niemand")
	anna := e.login("anna", "passwort-fuer-anna")

	// ohne Anmeldung, mit gefälschtem Token
	if code, _, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", "", nil); code != http.StatusUnauthorized {
		t.Errorf("ohne anmeldung: erwartet 401, bekam %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", "gefaelscht", nil); code != http.StatusUnauthorized {
		t.Errorf("gefälschtes token: erwartet 401, bekam %d", code)
	}

	// angemeldet, aber ohne Recht im Namensraum des Plugins
	for _, u := range []string{"nurkern", "niemand"} {
		c := e.login(u, "passwort-fuer-"+u)
		if code, _, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", c, nil); code != http.StatusForbidden {
			t.Errorf("%s: erwartet 403, bekam %d", u, code)
		}
	}
	if !e.auditHas("authz.denied", "abgelehnt") {
		t.Error("ablehnung nicht protokolliert")
	}

	if code, _, _ := e.do("GET", "/api/v1/plugins/gibtsnicht/hallo", admin, nil); code != http.StatusNotFound {
		t.Errorf("unbekanntes plugin (admin): erwartet 404, bekam %d", code)
	}

	// erlaubt: Das Plugin sieht Benutzer und genau die Rechte, die der Benutzer hat.
	code, got, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", anna, nil)
	if code != http.StatusOK {
		t.Fatalf("weiterleitung: %d %v", code, got)
	}
	if got["path"] != "/hallo" || got["user"] != "anna" || got["perms"] != "beispiel.read" || got["cookie"] != "" {
		t.Errorf("plugin sah: %v", got)
	}

	// Admins bekommen alle deklarierten Rechte des Plugins, nicht die des Kerns.
	_, got, _ = e.do("GET", "/api/v1/plugins/beispiel/hallo", admin, nil)
	if got["perms"] != "beispiel.read,beispiel.manage" {
		t.Errorf("admin: rechte %v", got["perms"])
	}

	// maskierte Pfadteile kommen unverändert an
	_, got, _ = e.do("GET", "/api/v1/plugins/beispiel/a%2Fb", anna, nil)
	if got["escaped"] != "/a%2Fb" {
		t.Errorf("maskierter pfad: %v", got)
	}

	// verändernde Anfragen aus fremder Herkunft werden vom Kern abgewiesen (CSRF)
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/aktion", anna, map[string]any{}, "Origin", "https://evil.example"); code != http.StatusForbidden {
		t.Errorf("fremde herkunft: erwartet 403, bekam %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/aktion", anna, map[string]any{}); code != http.StatusOK {
		t.Errorf("post: erwartet 200, bekam %d", code)
	}
}
