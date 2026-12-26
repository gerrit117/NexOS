package api

import (
	"fmt"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// addPlugin legt ein weiteres Test-Plugin an, das nur seinen Pfad zurückgibt.
func addPlugin(t *testing.T, pdir, prefix, name, perms string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Join(pdir, name), 0o755); err != nil {
		t.Fatal(err)
	}
	m := fmt.Sprintf(`{"name":%q,"title":"Test","version":"1.0.0","apiVersion":1,"permissions":%s,"socket":%q}`,
		name, perms, prefix+name+".sock")
	if err := os.WriteFile(filepath.Join(pdir, name, "manifest.json"), []byte(m), 0o644); err != nil {
		t.Fatal(err)
	}
	ln, err := net.Listen("unix", prefix+name+".sock")
	if err != nil {
		t.Fatal(err)
	}
	srv := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]any{"path": r.URL.Path})
	})}
	go srv.Serve(ln)
	t.Cleanup(func() { srv.Close() })
}

func enable(t *testing.T, e *env, admin, name string) {
	t.Helper()
	if code, _, _ := e.do("POST", "/api/v1/plugins/"+name+"/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("%s aktivieren: %d", name, code)
	}
}

// Ist ui/ selbst ein Symlink nach außen, wird nichts ausgeliefert.
func TestPluginUISymlinkedDirNotServed(t *testing.T) {
	e, admin, _, pdir, _ := pluginEnvFull(t)
	outside := t.TempDir()
	if err := os.WriteFile(filepath.Join(outside, "secret.js"), []byte("GEHEIM"), 0o644); err != nil {
		t.Fatal(err)
	}
	ui := filepath.Join(pdir, "beispiel", "ui")
	if err := os.RemoveAll(ui); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(outside, ui); err != nil {
		t.Fatal(err)
	}
	enable(t, e, admin, "beispiel")
	code, body, _ := getRaw(t, e, "/plugins/beispiel/ui/secret.js", admin)
	if code != http.StatusNotFound || strings.Contains(body, "GEHEIM") {
		t.Errorf("erwartet 404 ohne inhalt, bekam %d %q", code, body)
	}
}

// Ein Plugin ohne deklarierte Rechte ist für Admins erreichbar, für alle anderen nicht.
func TestPluginWithoutDeclaredRights(t *testing.T) {
	e, admin, reg, pdir, prefix := pluginEnvFull(t)
	addPlugin(t, pdir, prefix, "ohne-recht", "[]")
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	enable(t, e, admin, "ohne-recht")
	e.createUser(admin, "anna", "plugins.read")

	code, got, _ := e.do("GET", "/api/v1/plugins/ohne-recht/hallo", admin, nil)
	if code != http.StatusOK || got["path"] != "/hallo" {
		t.Errorf("admin: erwartet 200 /hallo, bekam %d %v", code, got)
	}
	if code, _, _ := e.do("GET", "/api/v1/plugins/ohne-recht/hallo", e.login("anna", "passwort-fuer-anna"), nil); code != http.StatusForbidden {
		t.Errorf("anna: erwartet 403, bekam %d", code)
	}
}

// Wer kein Recht im Plugin hat, erfährt nicht, welche Plugins installiert sind: unbekannte
// und vorhandene Plugins antworten gleich.
func TestPluginNamesNotEnumerable(t *testing.T) {
	e, admin := pluginEnv(t)
	enable(t, e, admin, "beispiel")
	e.createUser(admin, "niemand")
	c := e.login("niemand", "passwort-fuer-niemand")
	codeKnown, bodyKnown, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", c, nil)
	codeUnknown, bodyUnknown, _ := e.do("GET", "/api/v1/plugins/gibtsnicht/hallo", c, nil)
	if codeKnown != http.StatusForbidden || codeUnknown != http.StatusForbidden {
		t.Errorf("vorhanden: %d, unbekannt: %d, erwartet beide 403", codeKnown, codeUnknown)
	}
	if fmt.Sprint(bodyKnown) != fmt.Sprint(bodyUnknown) {
		t.Errorf("antworten unterscheiden sich: %v / %v", bodyKnown, bodyUnknown)
	}
	if code, _, _ := e.do("GET", "/api/v1/plugins/gibtsnicht/hallo", admin, nil); code != http.StatusNotFound {
		t.Errorf("admin, unbekannt: erwartet 404, bekam %d", code)
	}
}

// Regression (kein Fund): Pfad-Varianten kommen weder an Dateien außerhalb von ui/ noch
// mit Punktsegmenten an das Plugin.
func TestPluginPathVariants(t *testing.T) {
	e, admin := pluginEnv(t)
	enable(t, e, admin, "beispiel")
	for _, p := range []string{
		"/plugins/beispiel/ui/%2e%2e/manifest.json",
		"/plugins/beispiel/ui/%2e%2e%2fmanifest.json",
		"/plugins/beispiel/ui/..%5cmanifest.json",
		"/plugins/beispiel/ui/%252e%252e/manifest.json",
		"/plugins/beispiel/ui/%2Fetc%2Fpasswd",
		"/plugins/beispiel/ui//etc/passwd",
		"/plugins/beispiel/ui/index.js%00.png",
		"/plugins/beispiel/ui/leck.js",
	} {
		code, body, _ := getRaw(t, e, p, admin)
		if code == http.StatusOK || strings.Contains(body, "apiVersion") || strings.Contains(body, "root:") {
			t.Errorf("%s: %d %q", p, code, body)
		}
	}
	for _, p := range []string{
		"/api/v1/plugins/beispiel/%2e%2e%2f%2e%2e%2fusers",
		"/api/v1/plugins/beispiel/a/%2e%2e/b",
		"/api/v1/plugins/beispiel/%2e%2e",
	} {
		_, got, _ := e.do("GET", p, admin, nil)
		if s, _ := got["path"].(string); strings.Contains(s, "..") {
			t.Errorf("%s: das plugin bekam %q", p, s)
		}
	}
	// Maskierter Plugin-Name: Das Plugin sieht nur den Rest.
	e.createUser(admin, "anna", "beispiel.read")
	_, got, _ := e.do("GET", "/api/v1/plugins/%62eispiel/hallo", e.login("anna", "passwort-fuer-anna"), nil)
	if got["path"] != "/hallo" {
		t.Errorf("maskierter plugin-name: das plugin bekam %v", got["path"])
	}
}
