package api

import (
	"net/http"
	"os"
	"path/filepath"
	"testing"
)

// storedUser liefert Id und gespeicherte Rechte eines Benutzers aus GET /api/v1/users.
func storedUser(t *testing.T, e *env, admin, name string) (int64, []string) {
	t.Helper()
	_, body, _ := e.do("GET", "/api/v1/users", admin, nil)
	users, _ := body["users"].([]any)
	for _, v := range users {
		u, _ := v.(map[string]any)
		if u["username"] != name {
			continue
		}
		id, _ := u["id"].(float64)
		perms := []string{}
		list, _ := u["permissions"].([]any)
		for _, p := range list {
			if s, ok := p.(string); ok {
				perms = append(perms, s)
			}
		}
		return int64(id), perms
	}
	t.Fatalf("benutzer %q nicht in der liste", name)
	return 0, nil
}

// Rechte eines Plugins gelten nur, solange das Plugin aktiv ist. Nach Deaktivieren oder Entfernen
// bleibt der Zugriff zu, auch wenn das Recht beim Benutzer noch gespeichert ist. Was mit den
// gespeicherten Rechten geschehen soll, ist eine offene Entwurfsfrage und wird hier nur
// protokolliert, nicht festgeschrieben.
func TestPluginRightsAfterDisableAndRemove(t *testing.T) {
	e, admin, reg, pdir, _ := pluginEnvFull(t)
	enable(t, e, admin, "beispiel")
	e.createUser(admin, "anna", "beispiel.read")
	anna := e.login("anna", "passwort-fuer-anna")
	get := func(cookie string) int {
		code, _, _ := e.do("GET", "/api/v1/plugins/beispiel/hallo", cookie, nil)
		return code
	}
	if c := get(anna); c != http.StatusOK {
		t.Fatalf("aktiv: erwartet 200, bekam %d", c)
	}
	id, _ := storedUser(t, e, admin, "anna")

	// deaktiviert
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren: %d", code)
	}
	if c := get(anna); c != http.StatusServiceUnavailable {
		t.Errorf("deaktiviert: erwartet 503, bekam %d", c)
	}
	_, stored := storedUser(t, e, admin, "anna")
	t.Logf("nach deaktivieren gespeicherte rechte von anna: %v", stored)
	put := func() (int, map[string]any) {
		code, body, _ := e.do("PUT", "/api/v1/users/"+itoa(int(id))+"/access", admin,
			map[string]any{"isAdmin": false, "permissions": stored})
		return code, body
	}
	code, body := put()
	t.Logf("rechte unverändert zurückspeichern (deaktiviert): %d %v", code, body)

	// wieder aktiviert
	enable(t, e, admin, "beispiel")
	t.Logf("nach erneutem aktivieren: antwort %d", get(anna))

	// entfernt: Ordner weg, neu einlesen
	if err := os.RemoveAll(filepath.Join(pdir, "beispiel")); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	if c := get(anna); c != http.StatusForbidden {
		t.Errorf("entfernt (benutzer): erwartet 403, bekam %d", c)
	}
	if c := get(admin); c != http.StatusNotFound {
		t.Errorf("entfernt (admin): erwartet 404, bekam %d", c)
	}
	_, me, _ := e.do("GET", "/api/v1/me", anna, nil)
	if hasPerm(me, "beispiel.read") {
		t.Error("/me nennt das recht eines entfernten plugins")
	}
	// Das übrig gebliebene Recht öffnet nichts im Kern.
	for _, p := range []string{"/api/v1/plugins", "/api/v1/users", "/api/v1/permissions"} {
		if c, _, _ := e.do("GET", p, anna, nil); c != http.StatusForbidden {
			t.Errorf("GET %s mit übrig gebliebenem recht: erwartet 403, bekam %d", p, c)
		}
	}
	_, stored = storedUser(t, e, admin, "anna")
	t.Logf("nach entfernen gespeicherte rechte von anna: %v", stored)
	code, body = put()
	t.Logf("rechte unverändert zurückspeichern (entfernt): %d %v", code, body)
}
