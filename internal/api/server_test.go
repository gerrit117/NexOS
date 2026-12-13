package api

import (
	"bytes"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/auth"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

const setupCode = "ABCD-EFGH-JKLM"

type env struct {
	t     *testing.T
	srv   *httptest.Server
	store *store.Store
	code  string
}

func newEnv(t *testing.T) *env {
	t.Helper()
	auth.ArgonTime, auth.ArgonMemory, auth.ArgonThreads = 1, 8*1024, 1
	dir := t.TempDir()
	st, err := store.Open(filepath.Join(dir, "nexos.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	codePath := filepath.Join(dir, "setup-code")
	if err := os.WriteFile(codePath, []byte(setupCode+"\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	s := New(Config{
		Store:         st,
		SetupCodePath: codePath,
		Logger:        slog.New(slog.NewTextHandler(io.Discard, nil)),
		SystemStatus:  func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	srv := httptest.NewServer(s.Handler())
	t.Cleanup(srv.Close)
	return &env{t: t, srv: srv, store: st, code: codePath}
}

// do schickt eine Anfrage; cookie darf leer sein. Liefert Status, Body und ggf. neues Cookie.
func (e *env) do(method, path, cookie string, body any, hdr ...string) (int, map[string]any, string) {
	e.t.Helper()
	var rd io.Reader
	if body != nil {
		b, _ := json.Marshal(body)
		rd = bytes.NewReader(b)
	}
	req, _ := http.NewRequest(method, e.srv.URL+path, rd)
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if cookie != "" {
		req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	}
	for i := 0; i+1 < len(hdr); i += 2 {
		req.Header.Set(hdr[i], hdr[i+1])
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		e.t.Fatal(err)
	}
	defer res.Body.Close()
	out := map[string]any{}
	_ = json.NewDecoder(res.Body).Decode(&out)
	newCookie := ""
	for _, c := range res.Cookies() {
		if c.Name == sessionCookie {
			newCookie = c.Value
		}
	}
	return res.StatusCode, out, newCookie
}

func (e *env) setupAdmin() string {
	e.t.Helper()
	code, _, cookie := e.do("POST", "/api/v1/setup", "", map[string]any{
		"code": setupCode, "username": "admin", "password": "sehr-sicheres-pw-1",
	})
	if code != http.StatusCreated || cookie == "" {
		e.t.Fatalf("setup fehlgeschlagen: %d", code)
	}
	return cookie
}

func (e *env) login(user, pw string) string {
	e.t.Helper()
	code, _, cookie := e.do("POST", "/api/v1/auth/login", "", map[string]any{"username": user, "password": pw})
	if code != http.StatusOK || cookie == "" {
		e.t.Fatalf("login %s fehlgeschlagen: %d", user, code)
	}
	return cookie
}

func (e *env) createUser(admin, name string, perms ...string) {
	e.t.Helper()
	if perms == nil {
		perms = []string{}
	}
	code, body, _ := e.do("POST", "/api/v1/users", admin, map[string]any{
		"username": name, "password": "passwort-fuer-" + name, "permissions": perms,
	})
	if code != http.StatusCreated {
		e.t.Fatalf("benutzer anlegen: %d %v", code, body)
	}
}

func (e *env) auditHas(action, result string) bool {
	entries, err := e.store.ListAudit(e.t.Context(), 500)
	if err != nil {
		e.t.Fatal(err)
	}
	for _, en := range entries {
		if en.Action == action && en.Result == result {
			return true
		}
	}
	return false
}

func TestSetupNeedsCorrectCode(t *testing.T) {
	e := newEnv(t)
	code, _, _ := e.do("POST", "/api/v1/setup", "", map[string]any{
		"code": "FALSCH", "username": "admin", "password": "sehr-sicheres-pw-1",
	})
	if code != http.StatusForbidden {
		t.Fatalf("falscher code: erwartet 403, bekam %d", code)
	}
	if !e.auditHas("setup.complete", "abgelehnt") {
		t.Fatal("fehlversuch fehlt im protokoll")
	}
	e.setupAdmin()
	if _, err := os.Stat(e.code); !os.IsNotExist(err) {
		t.Fatal("einrichtungscode wurde nach der einrichtung nicht gelöscht")
	}
	if !e.auditHas("auth.login", "ok") {
		t.Fatal("anmeldung nach der einrichtung fehlt im protokoll")
	}
}

func TestSetupOnlyOnce(t *testing.T) {
	e := newEnv(t)
	e.setupAdmin()
	_ = os.WriteFile(e.code, []byte(setupCode), 0o600)
	code, _, _ := e.do("POST", "/api/v1/setup", "", map[string]any{
		"code": setupCode, "username": "eindringling", "password": "sehr-sicheres-pw-2",
	})
	if code != http.StatusConflict {
		t.Fatalf("zweite einrichtung: erwartet 409, bekam %d", code)
	}
}

func TestWeakPasswordRejected(t *testing.T) {
	e := newEnv(t)
	code, _, _ := e.do("POST", "/api/v1/setup", "", map[string]any{
		"code": setupCode, "username": "admin", "password": "kurz",
	})
	if code != http.StatusBadRequest {
		t.Fatalf("kurzes passwort: erwartet 400, bekam %d", code)
	}
}

func TestUnauthenticatedIsRejected(t *testing.T) {
	e := newEnv(t)
	e.setupAdmin()
	for _, p := range []string{"/api/v1/me", "/api/v1/system/status", "/api/v1/audit", "/api/v1/users"} {
		if code, _, _ := e.do("GET", p, "", nil); code != http.StatusUnauthorized {
			t.Errorf("%s ohne anmeldung: erwartet 401, bekam %d", p, code)
		}
	}
	if code, _, _ := e.do("GET", "/api/v1/system/status", "gefaelschtes-token", nil); code != http.StatusUnauthorized {
		t.Errorf("gefälschtes token: erwartet 401, bekam %d", code)
	}
}

func TestWrongPasswordIsLogged(t *testing.T) {
	e := newEnv(t)
	e.setupAdmin()
	code, _, cookie := e.do("POST", "/api/v1/auth/login", "", map[string]any{"username": "admin", "password": "falsch-falsch-falsch"})
	if code != http.StatusUnauthorized || cookie != "" {
		t.Fatalf("falsches passwort: erwartet 401 ohne cookie, bekam %d", code)
	}
	if !e.auditHas("auth.login", "abgelehnt") {
		t.Fatal("fehlgeschlagene anmeldung fehlt im protokoll")
	}
}

func TestLoginLockout(t *testing.T) {
	e := newEnv(t)
	e.setupAdmin()
	for i := 0; i < 5; i++ {
		e.do("POST", "/api/v1/auth/login", "", map[string]any{"username": "admin", "password": "falsch-falsch-falsch"})
	}
	code, _, _ := e.do("POST", "/api/v1/auth/login", "", map[string]any{"username": "admin", "password": "sehr-sicheres-pw-1"})
	if code != http.StatusTooManyRequests {
		t.Fatalf("nach 5 fehlversuchen: erwartet 429, bekam %d", code)
	}
}

func TestNewUserHasNoRights(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "gast")
	gast := e.login("gast", "passwort-fuer-gast")

	for _, p := range []string{"/api/v1/system/status", "/api/v1/audit", "/api/v1/users", "/api/v1/permissions"} {
		if code, _, _ := e.do("GET", p, gast, nil); code != http.StatusForbidden {
			t.Errorf("%s für neuen benutzer: erwartet 403, bekam %d", p, code)
		}
	}
	if !e.auditHas("authz.denied", "abgelehnt") {
		t.Fatal("abgelehnter zugriff fehlt im protokoll")
	}
}

func TestGrantedPermissionWorks(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "leser", rbac.SystemStatusRead)
	leser := e.login("leser", "passwort-fuer-leser")

	if code, _, _ := e.do("GET", "/api/v1/system/status", leser, nil); code != http.StatusOK {
		t.Fatalf("freigegebenes recht: erwartet 200, bekam %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/audit", leser, nil); code != http.StatusForbidden {
		t.Fatalf("nicht freigegebenes recht: erwartet 403, bekam %d", code)
	}
}

func TestRevokedPermissionStopsImmediately(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "leser", rbac.SystemStatusRead)
	leser := e.login("leser", "passwort-fuer-leser")
	_, me, _ := e.do("GET", "/api/v1/me", leser, nil)
	id := int(me["id"].(float64))

	code, _, _ := e.do("PUT", "/api/v1/users/"+itoa(id)+"/access", admin, map[string]any{"isAdmin": false, "permissions": []string{}})
	if code != http.StatusOK {
		t.Fatalf("rechte entziehen: %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/system/status", leser, nil); code != http.StatusForbidden {
		t.Fatalf("nach entzug: erwartet 403, bekam %d", code)
	}
}

func TestNonAdminCannotManageUsers(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "nutzer", rbac.SystemStatusRead, rbac.AuditRead)
	nutzer := e.login("nutzer", "passwort-fuer-nutzer")
	_, me, _ := e.do("GET", "/api/v1/me", nutzer, nil)
	id := int(me["id"].(float64))

	if code, _, _ := e.do("POST", "/api/v1/users", nutzer, map[string]any{
		"username": "boese", "password": "passwort-fuer-boese", "isAdmin": true, "permissions": []string{},
	}); code != http.StatusForbidden {
		t.Errorf("benutzer anlegen als nicht-admin: erwartet 403, bekam %d", code)
	}
	if code, _, _ := e.do("PUT", "/api/v1/users/"+itoa(id)+"/access", nutzer, map[string]any{
		"isAdmin": true, "permissions": []string{},
	}); code != http.StatusForbidden {
		t.Errorf("sich selbst zum admin machen: erwartet 403, bekam %d", code)
	}
}

func TestAdvancedSwitchGrantsNothing(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "gast")
	gast := e.login("gast", "passwort-fuer-gast")
	if code, _, _ := e.do("PATCH", "/api/v1/me/settings", gast, map[string]any{"advanced": true}); code != http.StatusOK {
		t.Fatalf("erweitert einschalten: %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/system/status", gast, nil); code != http.StatusForbidden {
		t.Fatalf("erweitert darf keine rechte geben: erwartet 403, bekam %d", code)
	}
}

func TestLastAdminCannotBeDemoted(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	code, _, _ := e.do("PUT", "/api/v1/users/1/access", admin, map[string]any{"isAdmin": false, "permissions": []string{}})
	if code != http.StatusConflict {
		t.Fatalf("letzten admin herabstufen: erwartet 409, bekam %d", code)
	}
}

func TestUnknownPermissionRejected(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	code, _, _ := e.do("POST", "/api/v1/users", admin, map[string]any{
		"username": "x-user", "password": "passwort-fuer-x", "permissions": []string{"root.alles"},
	})
	if code != http.StatusBadRequest {
		t.Fatalf("unbekanntes recht: erwartet 400, bekam %d", code)
	}
}

func TestForeignOriginRejected(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	code, _, _ := e.do("POST", "/api/v1/users", admin, map[string]any{
		"username": "csrf", "password": "passwort-fuer-csrf", "permissions": []string{},
	}, "Origin", "https://boese-seite.example")
	if code != http.StatusForbidden {
		t.Fatalf("fremde herkunft: erwartet 403, bekam %d", code)
	}
	code, _, _ = e.do("POST", "/api/v1/auth/logout", admin, nil, "Sec-Fetch-Site", "cross-site")
	if code != http.StatusForbidden {
		t.Fatalf("cross-site: erwartet 403, bekam %d", code)
	}
}

func TestLogoutEndsSession(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.do("POST", "/api/v1/auth/logout", admin, nil)
	if code, _, _ := e.do("GET", "/api/v1/me", admin, nil); code != http.StatusUnauthorized {
		t.Fatalf("nach abmeldung: erwartet 401, bekam %d", code)
	}
}

func TestSecurityHeaders(t *testing.T) {
	e := newEnv(t)
	res, err := http.Get(e.srv.URL + "/api/v1/setup/status")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if !strings.Contains(res.Header.Get("Content-Security-Policy"), "frame-ancestors 'none'") {
		t.Error("CSP fehlt")
	}
	if res.Header.Get("X-Content-Type-Options") != "nosniff" {
		t.Error("nosniff fehlt")
	}
}

func itoa(i int) string { return strconv.Itoa(i) }
