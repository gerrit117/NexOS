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

func TestDockerNavigationLifecycle(t *testing.T) {
	system := t.TempDir()
	e, admin, reg, dir, prefix := pluginEnvFiles(t, os.DirFS(system))
	root := filepath.Join(dir, "docker")
	if err := os.Mkdir(root, 0o755); err != nil {
		t.Fatal(err)
	}
	file := filepath.Join(root, "manifest.json")
	manifest := fmt.Sprintf(`{"name":"docker","title":"Docker","version":"1.0.0","apiVersion":1,
		"permissions":[{"id":"docker.read","title":"Lesen"}],"socket":%q,
		"ui":{"nav":[{"label":"Docker","path":"/docker"}],"settings":{"label":"Docker"},
		"bundle":"ui/index.js","element":"nexos-plugin-docker"}}`, prefix+"docker.sock")
	scan := func(data string) {
		t.Helper()
		if err := os.WriteFile(file, []byte(data), 0o644); err != nil {
			t.Fatal(err)
		}
		if err := reg.Scan(t.Context()); err != nil {
			t.Fatal(err)
		}
	}
	scan(manifest)
	e.createUser(admin, "anna", "docker.read")
	anna := e.login("anna", "passwort-fuer-anna")
	e.createUser(admin, "bob")
	bob := e.login("bob", "passwort-fuer-bob")
	check := func(state string) {
		t.Helper()
		for _, user := range []string{admin, anna, bob} {
			for _, list := range [][]map[string]any{navItems(t, e, user), navSettings(t, e, user)} {
				if user == bob || state == "entfernt" {
					if len(list) != 0 {
						t.Fatalf("unerwarteter Eintrag: %v", list)
					}
				} else if len(list) != 1 || list[0]["plugin"] != "docker" {
					t.Fatalf("%s: %v", state, list)
				} else if state == "aktiv" {
					if list[0]["bundle"] != "/plugins/docker/ui/index.js" {
						t.Fatal(list)
					}
				} else if list[0]["state"] != state || list[0]["bundle"] != "" || list[0]["element"] != "" {
					t.Fatal(list)
				}
			}
		}
	}
	check("entfernt")
	for _, bin := range []string{"usr/sbin", "usr/bin"} {
		folder := filepath.Join(system, bin)
		if err := os.MkdirAll(folder, 0o755); err != nil {
			t.Fatal(err)
		}
		engine := filepath.Join(folder, "dockerd")
		if err := os.WriteFile(engine, nil, 0o755); err != nil {
			t.Fatal(err)
		}
		check("aktiv")
		if bin == "usr/sbin" {
			if err := os.Remove(engine); err != nil {
				t.Fatal(err)
			}
			check("entfernt")
		}
	}
	if _, err := reg.SetEnabled(t.Context(), "docker", false); err != nil {
		t.Fatal(err)
	}
	check("deaktiviert")
	if code, _, _ := e.do("GET", "/api/v1/plugins/docker/status", anna, nil); code != 503 {
		t.Fatalf("inaktives Plugin: %d", code)
	}
	if _, err := reg.SetEnabled(t.Context(), "docker", true); err != nil {
		t.Fatal(err)
	}
	check("aktiv")
	scan("{")
	check("fehler")
	if err := os.Remove(file); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	check("entfernt")
	scan(manifest)
	check("aktiv")
}
