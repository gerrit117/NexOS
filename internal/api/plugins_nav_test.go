package api

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"testing"
)

// navItems liefert die Einträge aus GET /api/v1/navigation.
func navItems(t *testing.T, e *env, cookie string) []map[string]any {
	t.Helper()
	code, body, _ := e.do("GET", "/api/v1/navigation", cookie, nil)
	if code != http.StatusOK {
		t.Fatalf("navigation: status %d", code)
	}
	list, ok := body["items"].([]any)
	if !ok {
		t.Fatalf("navigation: items fehlt oder ist kein array: %v", body)
	}
	out := []map[string]any{}
	for _, v := range list {
		m, _ := v.(map[string]any)
		out = append(out, m)
	}
	return out
}

// Die Navigation zeigt nur aktive Plugins, und nur Benutzern mit einem Recht im Plugin.
func TestNavigationVisibility(t *testing.T) {
	e, admin, reg, pdir, prefix := pluginEnvFull(t)
	manifest := fmt.Sprintf(`{"name":"beispiel","title":"Beispiel","version":"1.0.0","apiVersion":1,`+
		`"permissions":[{"id":"beispiel.read","title":"Lesen"}],"socket":%q,`+
		`"ui":{"nav":[{"label":"Beispiel","path":"/beispiel"}],"bundle":"ui/index.js","element":"beispiel-seite"}}`,
		prefix+"beispiel.sock")
	if err := os.WriteFile(filepath.Join(pdir, "beispiel", "manifest.json"), []byte(manifest), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	// Rechte eines Plugins sind erst bekannt, wenn es aktiv ist: erst aktivieren, Benutzer anlegen,
	// dann wieder deaktivieren.
	enable(t, e, admin, "beispiel")
	e.createUser(admin, "anna", "beispiel.read")
	anna := e.login("anna", "passwort-fuer-anna")
	e.createUser(admin, "bob")
	bob := e.login("bob", "passwort-fuer-bob")
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren (vorbereitung): %d", code)
	}

	if code, _, _ := e.do("GET", "/api/v1/navigation", "", nil); code != http.StatusUnauthorized {
		t.Errorf("ohne sitzung: erwartet 401, bekam %d", code)
	}

	// nicht aktiviert: niemand sieht etwas
	for name, c := range map[string]string{"admin": admin, "anna": anna, "bob": bob} {
		if n := len(navItems(t, e, c)); n != 0 {
			t.Errorf("deaktiviert (%s): erwartet 0 einträge, bekam %d", name, n)
		}
	}

	enable(t, e, admin, "beispiel")
	for name, c := range map[string]string{"admin": admin, "anna": anna} {
		items := navItems(t, e, c)
		if len(items) != 1 {
			t.Errorf("aktiv (%s): erwartet 1 eintrag, bekam %d", name, len(items))
			continue
		}
		it := items[0]
		if it["plugin"] != "beispiel" || it["label"] != "Beispiel" || it["path"] != "/beispiel" ||
			it["bundle"] != "/plugins/beispiel/ui/index.js" || it["element"] != "beispiel-seite" {
			t.Errorf("aktiv (%s): unerwarteter eintrag %v", name, it)
		}
	}
	if n := len(navItems(t, e, bob)); n != 0 {
		t.Errorf("aktiv (benutzer ohne recht): erwartet 0 einträge, bekam %d", n)
	}

	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren: %d", code)
	}
	for name, c := range map[string]string{"admin": admin, "anna": anna} {
		if n := len(navItems(t, e, c)); n != 0 {
			t.Errorf("nach deaktivieren (%s): erwartet 0 einträge, bekam %d", name, n)
		}
	}
}
