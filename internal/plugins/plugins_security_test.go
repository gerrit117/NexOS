package plugins

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"unicode"
	"unicode/utf8"
)

// Ein manifest.json, das per Symlink aus dem Plugin-Ordner hinaus zeigt, wird nicht gelesen.
func TestManifestSymlinkNotFollowed(t *testing.T) {
	dir, outside := t.TempDir(), t.TempDir()
	prefix := "/tmp/nxtest/"
	if err := os.WriteFile(filepath.Join(outside, "manifest.json"), []byte(manifestJSON("extern", prefix, "")), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Join(dir, "extern"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(filepath.Join(outside, "manifest.json"), filepath.Join(dir, "extern", "manifest.json")); err != nil {
		t.Fatal(err)
	}
	reg := newReg(t, Config{Dir: dir, SocketPrefix: prefix})
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	p, ok := reg.Get("extern")
	if !ok || p.State != StateError {
		t.Errorf("manifest per symlink: zustand %q, erwartet %q (%+v)", p.State, StateError, p)
	}
	if _, err := reg.SetEnabled(t.Context(), "extern", true); !errors.Is(err, ErrNotLoadable) {
		t.Errorf("aktivieren: %v, erwartet ErrNotLoadable", err)
	}
}

// Die Meldung zu einem fehlerhaften Plugin hat eine feste Obergrenze, egal wie groß der
// Inhalt des Manifests ist (er landet sonst über GET /api/v1/plugins bei jedem Betrachter).
func TestMessageIsBounded(t *testing.T) {
	dir := t.TempDir()
	data := `{"name":"lang","title":"T","version":"1.0.0","apiVersion":1,"permissions":[],"socket":"` + strings.Repeat("a", 20000) + `"}`
	writePlugin(t, dir, "lang", data)
	reg := newReg(t, Config{Dir: dir, SocketPrefix: testPrefix})
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	p, ok := reg.Get("lang")
	if !ok || p.State != StateError {
		t.Fatalf("erwartet fehler: %+v", p)
	}
	if n := utf8.RuneCountInString(p.Message); n > 300 {
		t.Errorf("meldung hat %d zeichen, erlaubt sind 300", n)
	}
}

// Titel und Version eines inkompatiblen Plugins sind ungeprüft; Steuerzeichen kommen nicht durch.
func TestIncompatibleHeadIsSanitized(t *testing.T) {
	dir := t.TempDir()
	writePlugin(t, dir, "neu-v2", `{"name":"neu-v2","title":"\u001b[31mb\u00f6se\nzeile","version":"2.\u0000.0","apiVersion":2}`)
	reg := newReg(t, Config{Dir: dir, SocketPrefix: testPrefix})
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	p, ok := reg.Get("neu-v2")
	if !ok || p.State != StateIncompatible {
		t.Fatalf("erwartet inkompatibel: %+v", p)
	}
	for _, s := range []string{p.Title, p.Version, p.Message} {
		for _, c := range s {
			if unicode.IsControl(c) {
				t.Errorf("steuerzeichen %U in %q", c, s)
			}
		}
	}
}

// Regression (kein Fund): Der Kern entfernt jede Schreibweise von X-Nexos-*, auch
// kleingeschrieben, mit Unterstrichen oder über "Connection" benannt, und setzt dann nur
// seine drei eigenen Header.
func TestForwardSpoofVariants(t *testing.T) {
	sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		seen := map[string]string{}
		for k, v := range r.Header {
			l := strings.ReplaceAll(strings.ToLower(k), "_", "-")
			if strings.HasPrefix(l, "x-nexos") {
				seen[l] = strings.Join(v, ",")
			}
		}
		json.NewEncoder(w).Encode(seen)
	}))
	reg := newReg(t, Config{})
	srv := front(t, reg, Plugin{Name: "beispiel", Socket: sock}, Forwarding{
		UserID: 7, Username: "anna", Permissions: []string{"beispiel.read"}, Rest: "/", EscapedRest: "/",
	})
	req, _ := http.NewRequest("GET", srv.URL, nil)
	req.Header["X_Nexos_Admin"] = []string{"1"}
	req.Header["x-nexos-admin"] = []string{"1"}
	req.Header["X-NEXOS-USER-ID"] = []string{"999"}
	req.Header.Add("X-Nexos-Username", "root")
	req.Header.Add("X-Nexos-Permissions", "beispiel.manage")
	req.Header.Add("X-Nexosfoo", "1")
	req.Header.Set("Connection", "close, X-Nexos-Permissions")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var seen map[string]string
	if err := json.NewDecoder(res.Body).Decode(&seen); err != nil {
		t.Fatal(err)
	}
	want := map[string]string{"x-nexos-user-id": "7", "x-nexos-username": "anna", "x-nexos-permissions": "beispiel.read"}
	if len(seen) != len(want) {
		t.Errorf("plugin sah %v, erwartet genau %v", seen, want)
	}
	for k, v := range want {
		if seen[k] != v {
			t.Errorf("%s: %q, erwartet %q", k, seen[k], v)
		}
	}
}
