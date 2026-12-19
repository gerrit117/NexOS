package api

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"testing"
)

// navSettings liefert die Abschnitte für „Einstellungen“ aus GET /api/v1/navigation.
func navSettings(t *testing.T, e *env, cookie string) []map[string]any {
	t.Helper()
	code, body, _ := e.do("GET", "/api/v1/navigation", cookie, nil)
	if code != http.StatusOK {
		t.Fatalf("navigation: status %d", code)
	}
	list, ok := body["settings"].([]any)
	if !ok {
		t.Fatalf("navigation: settings fehlt oder ist kein array: %v", body)
	}
	out := []map[string]any{}
	for _, v := range list {
		m, _ := v.(map[string]any)
		out = append(out, m)
	}
	return out
}

// Abschnitte in „Einstellungen“ gelten nach denselben Regeln wie die Navigation (ADR 0009,
// Nachtrag 16. Dezember 2026): nur aktive Plugins, nur Admins oder Benutzer mit einem Recht im Plugin.
func TestNavigationSettings(t *testing.T) {
	e, admin, reg, pdir, prefix := pluginEnvFull(t)
	manifest := fmt.Sprintf(`{"name":"beispiel","title":"Beispiel","version":"1.0.0","apiVersion":1,`+
		`"permissions":[{"id":"beispiel.read","title":"Lesen"}],"socket":%q,`+
		`"ui":{"nav":[{"label":"Beispiel","path":"/beispiel"}],"settings":{"label":"Beispiel-Einstellungen"},`+
		`"bundle":"ui/index.js","element":"beispiel-seite"}}`,
		prefix+"beispiel.sock")
	if err := os.WriteFile(filepath.Join(pdir, "beispiel", "manifest.json"), []byte(manifest), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	enable(t, e, admin, "beispiel")
	e.createUser(admin, "anna", "beispiel.read")
	anna := e.login("anna", "passwort-fuer-anna")
	e.createUser(admin, "bob")
	bob := e.login("bob", "passwort-fuer-bob")

	for name, c := range map[string]string{"admin": admin, "anna": anna} {
		list := navSettings(t, e, c)
		if len(list) != 1 {
			t.Errorf("aktiv (%s): erwartet 1 abschnitt, bekam %d", name, len(list))
			continue
		}
		it := list[0]
		if it["plugin"] != "beispiel" || it["title"] != "Beispiel" || it["label"] != "Beispiel-Einstellungen" ||
			it["bundle"] != "/plugins/beispiel/ui/index.js" || it["element"] != "beispiel-seite" {
			t.Errorf("aktiv (%s): unerwarteter abschnitt %v", name, it)
		}
	}
	if n := len(navSettings(t, e, bob)); n != 0 {
		t.Errorf("aktiv (benutzer ohne recht): erwartet 0 abschnitte, bekam %d", n)
	}

	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren: %d", code)
	}
	for name, c := range map[string]string{"admin": admin, "anna": anna} {
		if n := len(navSettings(t, e, c)); n != 0 {
			t.Errorf("nach deaktivieren (%s): erwartet 0 abschnitte, bekam %d", name, n)
		}
	}
}
