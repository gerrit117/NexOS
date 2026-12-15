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
