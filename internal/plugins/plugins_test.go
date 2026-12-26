package plugins

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
)

const testPrefix = "/run/nexos/plugins/"

type memStore struct {
	mu sync.Mutex
	m  map[string]bool
}

func (s *memStore) PluginStates(context.Context) (map[string]bool, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := map[string]bool{}
	for k, v := range s.m {
		out[k] = v
	}
	return out, nil
}

func (s *memStore) SetPluginEnabled(_ context.Context, name string, on bool) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.m[name] = on
	return nil
}

// shortDir liefert ein kurzes Verzeichnis: Unix-Sockets vertragen unter macOS nur ~104 Zeichen.
func shortDir(t *testing.T) string {
	t.Helper()
	d, err := os.MkdirTemp("/tmp", "nx")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.RemoveAll(d) })
	return d
}

func manifestJSON(name, prefix, extra string) string {
	return fmt.Sprintf(`{"name":%q,"title":"Beispiel","version":"1.0.0","apiVersion":1,"permissions":[{"id":"%s.read","title":"Lesen"}],"socket":"%s%s.sock"%s}`,
		name, name, prefix, name, extra)
}

func writePlugin(t *testing.T, dir, name, data string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Join(dir, name), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, name, "manifest.json"), []byte(data), 0o644); err != nil {
		t.Fatal(err)
	}
}

func quietLog() *slog.Logger { return slog.New(slog.NewTextHandler(io.Discard, nil)) }

func newReg(t *testing.T, cfg Config) *Registry {
	t.Helper()
	if cfg.Dir == "" {
		cfg.Dir = t.TempDir()
	}
	if cfg.Store == nil {
		cfg.Store = &memStore{m: map[string]bool{}}
	}
	cfg.Log = quietLog()
	reg := New(cfg)
	t.Cleanup(reg.Close)
	return reg
}

// startPlugin startet ein Test-Plugin auf einem Unix-Socket.
func startPlugin(t *testing.T, h http.Handler) string {
	t.Helper()
	sock := filepath.Join(shortDir(t), "p.sock")
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	srv := &http.Server{Handler: h}
	go srv.Serve(ln)
	t.Cleanup(func() { srv.Close() })
	return sock
}

func front(t *testing.T, reg *Registry, p Plugin, f Forwarding) *httptest.Server {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		reg.Forward(w, r, p, f)
	}))
	t.Cleanup(srv.Close)
	return srv
}

func TestParseManifest(t *testing.T) {
	ui := `,"ui":{"nav":[{"label":"Beispiel","path":"/beispiel"}],"bundle":"ui/index.js","element":"bsp-seite"}`
	for _, extra := range []string{"", ui} {
		if _, err := ParseManifest([]byte(manifestJSON("beispiel", testPrefix, extra)), "beispiel", testPrefix); err != nil {
			t.Errorf("gültiges manifest abgelehnt: %v", err)
		}
	}

	good := manifestJSON("beispiel", testPrefix, "")
	bad := []struct{ name, data, dir string }{
		{"unbekanntes feld (verified)", manifestJSON("beispiel", testPrefix, `,"verified":true`), "beispiel"},
		{"ordner passt nicht", good, "anderer"},
		{"kernname", manifestJSON("jobs", testPrefix, ""), "jobs"},
		{"fremder socket", strings.Replace(good, "beispiel.sock", "anderes.sock", 1), "beispiel"},
		{"recht im kernnamensraum", strings.Replace(good, "beispiel.read", "jobs.read", 1), "beispiel"},
		{"bundle mit ..", manifestJSON("beispiel", testPrefix, `,"ui":{"nav":[],"bundle":"ui/../x.js","element":"bsp-x"}`), "beispiel"},
		{"daten nach dem objekt", good + "{}", "beispiel"},
		{"ungültige version", strings.Replace(good, "1.0.0", "1.0", 1), "beispiel"},
		{"apiVersion fehlt", `{"name":"beispiel"}`, "beispiel"},
		{"zu groß", strings.Repeat(" ", MaxManifestBytes+1), "beispiel"},
	}
	for _, c := range bad {
		if _, err := ParseManifest([]byte(c.data), c.dir, testPrefix); err == nil {
			t.Errorf("%s: manifest wurde angenommen", c.name)
		}
	}
}

func TestParseManifestIncompatible(t *testing.T) {
	data := `{"name":"neu","title":"Neu","version":"2.0.0","apiVersion":2,"irgendwas":1}`
	m, err := ParseManifest([]byte(data), "neu", testPrefix)
	var inc *IncompatibleError
	if !errors.As(err, &inc) || inc.Got != 2 {
		t.Fatalf("erwartet IncompatibleError(2), bekam %v", err)
	}
	if m == nil || m.Title != "Neu" || m.Version != "2.0.0" {
		t.Errorf("kopfdaten fehlen: %+v", m)
	}
}

func TestRegistryLifecycle(t *testing.T) {
	dir := t.TempDir()
	prefix := "/tmp/nxtest/"
	writePlugin(t, dir, "zyklus", manifestJSON("zyklus", prefix, ""))
	writePlugin(t, dir, "kaputt", `{"name":"kaputt"`)
	writePlugin(t, dir, "neu-v2", `{"name":"neu-v2","title":"Neu","version":"2.0.0","apiVersion":2}`)
	writePlugin(t, dir, "jobs", manifestJSON("jobs", prefix, ""))
	if err := os.MkdirAll(filepath.Join(dir, "leer"), 0o755); err != nil {
		t.Fatal(err)
	}
	st := &memStore{m: map[string]bool{}}
	ctx := context.Background()
	reg := newReg(t, Config{Dir: dir, SocketPrefix: prefix, Store: st})
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}

	var names []string
	states := map[string]State{}
	for _, p := range reg.List() {
		names = append(names, p.Name)
		states[p.Name] = p.State
	}
	if got := strings.Join(names, ","); got != "jobs,kaputt,neu-v2,zyklus" {
		t.Fatalf("plugins: %s (ordner ohne manifest müssen fehlen)", got)
	}
	want := map[string]State{"jobs": StateError, "kaputt": StateError, "neu-v2": StateIncompatible, "zyklus": StateDisabled}
	for n, s := range want {
		if states[n] != s {
			t.Errorf("%s: zustand %q, erwartet %q", n, states[n], s)
		}
	}
	if rbac.Known("zyklus.read") {
		t.Fatal("recht eines deaktivierten plugins ist bekannt")
	}

	for name, want := range map[string]error{"kaputt": ErrNotLoadable, "neu-v2": ErrNotLoadable, "jobs": ErrNotLoadable, "gibtsnicht": ErrNotFound} {
		if _, err := reg.SetEnabled(ctx, name, true); !errors.Is(err, want) {
			t.Errorf("%s aktivieren: %v, erwartet %v", name, err, want)
		}
	}

	p, err := reg.SetEnabled(ctx, "zyklus", true)
	if err != nil || p.State != StateActive {
		t.Fatalf("aktivieren: %v %+v", err, p)
	}
	if !rbac.Known("zyklus.read") {
		t.Error("recht fehlt im rollenmodell nach dem aktivieren")
	}
	if _, ok := reg.Active("zyklus"); !ok {
		t.Error("active liefert das plugin nicht")
	}

	// Aktualisieren ohne Neustart: neues Manifest, neue Rechte, nur Scan.
	v2 := strings.NewReplacer(`"1.0.0"`, `"1.1.0"`, `[{"id":"zyklus.read","title":"Lesen"}]`,
		`[{"id":"zyklus.read","title":"Lesen"},{"id":"zyklus.write","title":"Schreiben"}]`).Replace(manifestJSON("zyklus", prefix, ""))
	writePlugin(t, dir, "zyklus", v2)
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	if p, _ := reg.Get("zyklus"); p.Version != "1.1.0" || p.State != StateActive {
		t.Errorf("nach dem update: %+v", p)
	}
	if !rbac.Known("zyklus.write") {
		t.Error("neues recht fehlt nach dem update")
	}

	// Die Entscheidung des Administrators überlebt einen Neustart.
	reg2 := newReg(t, Config{Dir: dir, SocketPrefix: prefix, Store: st})
	if err := reg2.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	if _, ok := reg2.Active("zyklus"); !ok {
		t.Error("aktivierung nach neustart verloren")
	}

	if _, err := reg.SetEnabled(ctx, "zyklus", false); err != nil {
		t.Fatal(err)
	}
	if rbac.Known("zyklus.read") || rbac.Known("zyklus.write") {
		t.Error("rechte nach dem deaktivieren noch bekannt")
	}
	if st.m["zyklus"] {
		t.Error("deaktivierung nicht gespeichert")
	}

	// Entfernen ohne Systemupdate: Ordner weg, Scan, Plugin und Rechte sind weg.
	if _, err := reg.SetEnabled(ctx, "zyklus", true); err != nil {
		t.Fatal(err)
	}
	if err := os.RemoveAll(filepath.Join(dir, "zyklus")); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	if _, ok := reg.Get("zyklus"); ok {
		t.Error("entferntes plugin ist noch da")
	}
	if rbac.Known("zyklus.read") {
		t.Error("rechte des entfernten plugins sind noch bekannt")
	}
	if rbac.Known("jobs.read") != true {
		t.Error("kernrecht jobs.read ging verloren")
	}
}

func TestForwardHeaders(t *testing.T) {
	sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Add("Set-Cookie", "a=b")
		w.Header().Set("Content-Type", "application/json")
		fmt.Fprintf(w, `{"path":%q,"cookie":%q,"auth":%q,"uid":%q,"user":%q,"perms":%q,"forged":%q}`,
			r.URL.Path, r.Header.Get("Cookie"), r.Header.Get("Authorization"), r.Header.Get("X-Nexos-User-Id"),
			r.Header.Get("X-Nexos-Username"), r.Header.Get("X-Nexos-Permissions"), r.Header.Get("X-Nexos-Admin"))
	}))
	reg := newReg(t, Config{})
	srv := front(t, reg, Plugin{Name: "beispiel", Socket: sock}, Forwarding{
		UserID: 7, Username: "anna", Permissions: []string{"beispiel.read"}, Rest: "/hallo", EscapedRest: "/hallo",
	})
	req, _ := http.NewRequest("GET", srv.URL+"/egal", nil)
	req.Header.Set("Cookie", "nexos_session=geheim")
	req.Header.Set("Authorization", "Bearer geheim")
	req.Header.Set("X-Nexos-Admin", "1")
	req.Header.Set("X-Nexos-Permissions", "beispiel.manage")
	req.Header.Set("X-Nexos-User-Id", "999")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var got map[string]string
	if err := json.NewDecoder(res.Body).Decode(&got); err != nil {
		t.Fatal(err)
	}
	want := map[string]string{"path": "/hallo", "cookie": "", "auth": "", "uid": "7", "user": "anna", "perms": "beispiel.read", "forged": ""}
	for k, v := range want {
		if got[k] != v {
			t.Errorf("%s: %q, erwartet %q", k, got[k], v)
		}
	}
	if c := res.Header.Get("Set-Cookie"); c != "" {
		t.Errorf("set-cookie des plugins durchgereicht: %q", c)
	}
}

func TestForwardLimits(t *testing.T) {
	slow := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		select {
		case <-time.After(3 * time.Second):
		case <-r.Context().Done():
		}
	}))
	big := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		io.WriteString(w, strings.Repeat("x", 100))
	}))
	reg := newReg(t, Config{Timeout: 150 * time.Millisecond, MaxResponse: 10})
	f := Forwarding{UserID: 1, Username: "a", Rest: "/", EscapedRest: "/"}

	get := func(p Plugin, hdr ...string) int {
		srv := front(t, reg, p, f)
		req, _ := http.NewRequest("GET", srv.URL, nil)
		for i := 0; i+1 < len(hdr); i += 2 {
			req.Header.Set(hdr[i], hdr[i+1])
		}
		res, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		defer res.Body.Close()
		return res.StatusCode
	}
	if c := get(Plugin{Name: "x", Socket: slow}); c != http.StatusGatewayTimeout {
		t.Errorf("zeitlimit: erwartet 504, bekam %d", c)
	}
	if c := get(Plugin{Name: "x", Socket: big}); c != http.StatusBadGateway {
		t.Errorf("zu große antwort: erwartet 502, bekam %d", c)
	}
	if c := get(Plugin{Name: "x", Socket: filepath.Join(shortDir(t), "nirgends.sock")}); c != http.StatusServiceUnavailable {
		t.Errorf("plugin nicht erreichbar: erwartet 503, bekam %d", c)
	}
	if c := get(Plugin{Name: "x", Socket: big}, "Upgrade", "websocket"); c != http.StatusBadRequest {
		t.Errorf("upgrade: erwartet 400, bekam %d", c)
	}
}

func readData(t *testing.T, br *bufio.Reader) string {
	t.Helper()
	for {
		line, err := br.ReadString('\n')
		if err != nil {
			t.Fatalf("strom endete zu früh: %v", err)
		}
		if strings.HasPrefix(line, "data: ") {
			return strings.TrimSpace(strings.TrimPrefix(line, "data: "))
		}
	}
}

func TestForwardStreamEndsWhenRevoked(t *testing.T) {
	sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/event-stream")
		fl := w.(http.Flusher)
		io.WriteString(w, "data: eins\n\n")
		fl.Flush()
		time.Sleep(300 * time.Millisecond) // länger als das Zeitlimit der Weiterleitung
		io.WriteString(w, "data: zwei\n\n")
		fl.Flush()
		<-r.Context().Done()
	}))
	reg := newReg(t, Config{Timeout: 100 * time.Millisecond, Recheck: 20 * time.Millisecond})
	var valid atomic.Bool
	valid.Store(true)
	srv := front(t, reg, Plugin{Name: "x", Socket: sock}, Forwarding{
		UserID: 1, Username: "a", Rest: "/", EscapedRest: "/", StillValid: valid.Load,
	})
	res, err := http.Get(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	br := bufio.NewReader(res.Body)
	if got := readData(t, br); got != "eins" {
		t.Fatalf("erstes ereignis: %q", got)
	}
	if got := readData(t, br); got != "zwei" {
		t.Fatalf("zweites ereignis (strom darf kein zeitlimit haben): %q", got)
	}
	valid.Store(false)
	done := make(chan struct{})
	go func() {
		io.Copy(io.Discard, br)
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(3 * time.Second):
		t.Fatal("strom blieb nach entzug des rechts offen")
	}
}
