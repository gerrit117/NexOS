package api

import (
	"io"
	"net/http"
	"strings"
	"testing"
)

func getRaw(t *testing.T, e *env, path, cookie string) (int, string, http.Header) {
	t.Helper()
	req, _ := http.NewRequest("GET", e.srv.URL+path, nil)
	if cookie != "" {
		req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(res.Body)
	return res.StatusCode, string(b), res.Header
}

func TestPluginUIBundle(t *testing.T) {
	e, admin := pluginEnv(t)
	const bundle = "/plugins/beispiel/ui/index.js"

	// deaktiviert: es gibt nichts auszuliefern
	if code, _, _ := getRaw(t, e, bundle, admin); code != http.StatusNotFound {
		t.Errorf("deaktiviertes plugin: erwartet 404, bekam %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("aktivieren: %d", code)
	}

	if code, _, _ := getRaw(t, e, bundle, ""); code != http.StatusUnauthorized {
		t.Errorf("ohne anmeldung: erwartet 401, bekam %d", code)
	}
	code, body, hdr := getRaw(t, e, bundle, admin)
	if code != http.StatusOK || !strings.Contains(body, "export default") {
		t.Fatalf("bundle: %d %q", code, body)
	}
	if ct := hdr.Get("Content-Type"); !strings.Contains(ct, "javascript") {
		t.Errorf("content-type: %q", ct)
	}
	if hdr.Get("X-Content-Type-Options") != "nosniff" || !strings.Contains(hdr.Get("Content-Security-Policy"), "default-src 'none'") {
		t.Errorf("sicherheitsheader fehlen: %v", hdr)
	}

	// H3: Die Oberfläche hängt beim erneuten Laden ?neu=N an (web/src/lib/plugins.ts). Die Query
	// gehört nicht zum Dateinamen, die Antwort muss dieselbe sein wie ohne Query.
	for _, q := range []string{"?neu=1", "?neu=2"} {
		qcode, qbody, qhdr := getRaw(t, e, bundle+q, admin)
		if qcode != http.StatusOK || qbody != body {
			t.Errorf("bundle%s: erwartet 200 mit gleichem inhalt, bekam %d (%d bytes statt %d)", q, qcode, len(qbody), len(body))
		}
		if !strings.Contains(qhdr.Get("Content-Type"), "javascript") || !strings.Contains(qhdr.Get("Content-Security-Policy"), "default-src 'none'") {
			t.Errorf("bundle%s: header: %v", q, qhdr)
		}
	}

	for name, p := range map[string]string{
		"traversal":      "/plugins/beispiel/ui/..%2fmanifest.json",
		"symlink hinaus": "/plugins/beispiel/ui/leck.js",
		"punkt-datei":    "/plugins/beispiel/ui/.versteckt",
		"ordner":         "/plugins/beispiel/ui/",
		"fehlt":          "/plugins/beispiel/ui/gibtsnicht.js",
		"anderes plugin": "/plugins/gibtsnicht/ui/index.js",
	} {
		code, body, _ := getRaw(t, e, p, admin)
		if code != http.StatusNotFound || strings.Contains(body, "apiVersion") {
			t.Errorf("%s: erwartet 404 ohne inhalt, bekam %d %q", name, code, body)
		}
	}
}

// Das Bundle sehen nur Admins und Benutzer mit einem Recht im Namensraum des Plugins. Wer es
// nicht sehen darf, bekommt dieselbe 404-Antwort wie bei einem unbekannten oder nicht
// aktiven Plugin: Niemand erfährt, welche Plugins aktiv sind.
func TestPluginUIVisibility(t *testing.T) {
	e, admin := pluginEnv(t)
	const bundle = "/plugins/beispiel/ui/index.js"
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/enable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("aktivieren: %d", code)
	}
	e.createUser(admin, "anna", "beispiel.read")
	anna := e.login("anna", "passwort-fuer-anna")
	e.createUser(admin, "bob", "plugins.read")
	bob := e.login("bob", "passwort-fuer-bob")

	if code, _, _ := getRaw(t, e, bundle, ""); code != http.StatusUnauthorized {
		t.Errorf("anonym: erwartet 401, bekam %d", code)
	}
	codeNo, bodyNo, _ := getRaw(t, e, bundle, bob)
	if codeNo != http.StatusNotFound {
		t.Errorf("angemeldet ohne recht: erwartet 404, bekam %d %q", codeNo, bodyNo)
	}
	if strings.Contains(bodyNo, "export default") {
		t.Errorf("angemeldet ohne recht: das bundle wurde ausgeliefert: %q", bodyNo)
	}
	if code, body, _ := getRaw(t, e, bundle, anna); code != http.StatusOK || !strings.Contains(body, "export default") {
		t.Errorf("mit recht: erwartet 200 mit bundle, bekam %d %q", code, body)
	}
	if code, body, _ := getRaw(t, e, bundle, admin); code != http.StatusOK || !strings.Contains(body, "export default") {
		t.Errorf("admin: erwartet 200 mit bundle, bekam %d %q", code, body)
	}

	// "gibt es nicht" und "ohne Recht" sind für Benutzer nicht zu unterscheiden.
	codeGone, bodyGone, hdrGone := getRaw(t, e, "/plugins/gibtsnicht/ui/index.js", bob)
	_, _, hdrNo := getRaw(t, e, bundle, bob)
	if codeGone != http.StatusNotFound || bodyGone != bodyNo {
		t.Errorf("unbekanntes plugin: %d %q, ohne recht: %d %q; erwartet gleiche antwort", codeGone, bodyGone, codeNo, bodyNo)
	}
	if hdrGone.Get("Content-Type") != hdrNo.Get("Content-Type") {
		t.Errorf("content-type unterscheidet sich: %q und %q", hdrGone.Get("Content-Type"), hdrNo.Get("Content-Type"))
	}

	// deaktiviert: 404 für alle, auch für den Admin, mit demselben Text
	if code, _, _ := e.do("POST", "/api/v1/plugins/beispiel/disable", admin, map[string]any{}); code != http.StatusOK {
		t.Fatalf("deaktivieren: %d", code)
	}
	for name, c := range map[string]string{"admin": admin, "anna": anna, "bob": bob} {
		code, body, _ := getRaw(t, e, bundle, c)
		if code != http.StatusNotFound || body != bodyGone {
			t.Errorf("deaktiviert (%s): erwartet 404 %q, bekam %d %q", name, bodyGone, code, body)
		}
	}
}
