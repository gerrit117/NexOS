package dockerplugin

import (
	"context"
	"encoding/json"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

func newTestServer(t *testing.T) (*Server, *fake) {
	t.Helper()
	f, c := newFake(t, nil)
	return &Server{Docker: c, AllowedUID: 1000, Logf: func(string, ...any) {}}, f
}

func do(s *Server, method, target, perms string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, target, nil)
	if perms != "" {
		req.Header.Set("X-Nexos-Permissions", perms)
	}
	rec := httptest.NewRecorder()
	s.Handler().ServeHTTP(rec, req)
	return rec
}

func errText(t *testing.T, rec *httptest.ResponseRecorder) string {
	t.Helper()
	var e map[string]string
	if err := json.Unmarshal(rec.Body.Bytes(), &e); err != nil {
		t.Fatalf("keine fehler-antwort: %q", rec.Body.String())
	}
	return e["error"]
}

func TestServerOnlyGet(t *testing.T) {
	s, f := newTestServer(t)
	for _, m := range []string{"POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS", "CONNECT"} {
		for _, p := range []string{"/containers/web/start", "/containers/web", "/containers", "/info"} {
			rec := do(s, m, p, PermRead)
			if rec.Code != http.StatusMethodNotAllowed {
				t.Errorf("%s %s: status %d", m, p, rec.Code)
			}
			if rec.Header().Get("Allow") != "GET" {
				t.Errorf("%s %s: Allow = %q", m, p, rec.Header().Get("Allow"))
			}
		}
	}
	// Auch ohne Recht kommt zuerst 405 (Reihenfolge: Methode, Recht, Eingabe).
	if rec := do(s, "POST", "/info", ""); rec.Code != http.StatusMethodNotAllowed {
		t.Errorf("ohne recht: %d", rec.Code)
	}
	if n := len(f.requests()); n != 0 {
		t.Fatalf("%d anfragen an docker gesendet", n)
	}
}

func TestServerForbidden(t *testing.T) {
	s, f := newTestServer(t)
	targets := []string{
		"/info", "/containers", "/containers/web", "/containers/web/logs", "/containers/web/stats",
		"/images", "/networks", "/volumes",
		// Ohne Recht darf nicht einmal erkennbar sein, ob eine Eingabe gültig wäre: immer 403.
		"/containers/a%20b", "/containers/web/logs?tail=0", "/info?x=1", "/gibt-es-nicht",
	}
	for _, perms := range []string{"", "docker.write", "docker.readx", "xdocker.read", "docker.re", " ", ","} {
		for _, p := range targets {
			rec := do(s, "GET", p, perms)
			if rec.Code != http.StatusForbidden {
				t.Errorf("perms %q %s: status %d", perms, p, rec.Code)
				continue
			}
			if got := errText(t, rec); got != "Dafür fehlt das Recht docker.read" {
				t.Errorf("fehlertext: %q", got)
			}
		}
	}
	if n := len(f.requests()); n != 0 {
		t.Fatalf("%d anfragen an docker gesendet", n)
	}
}

func TestServerPermissionList(t *testing.T) {
	s, _ := newTestServer(t)
	for _, perms := range []string{"docker.read", "a.b, docker.read", "docker.read,a.b", " docker.read "} {
		if rec := do(s, "GET", "/info", perms); rec.Code != http.StatusOK {
			t.Errorf("%q: status %d", perms, rec.Code)
		}
	}
}

func TestServerBadInput(t *testing.T) {
	s, f := newTestServer(t)
	for _, p := range []string{
		"/containers/a%20b", "/containers/-x", "/containers/a%20b/logs", "/containers/-x/stats",
		"/containers/web/logs?tail=0", "/containers/web/logs?tail=1001", "/containers/web/logs?tail=abc",
		"/containers/web/logs?tail=", "/containers/web/logs?tail=-5", "/containers/web/logs?tail=1&tail=2",
		"/containers/web/logs?follow=1", "/containers/web/logs?stdout=0",
		"/containers/web/stats?stream=true", "/containers/web?size=1",
		"/info?x=1", "/containers?all=0", "/images?filters=x", "/networks?x=1", "/volumes?x=1",
	} {
		rec := do(s, "GET", p, PermRead)
		if rec.Code != http.StatusBadRequest {
			t.Errorf("%s: status %d (%s)", p, rec.Code, rec.Body.String())
		}
	}
	for _, p := range []string{"/containers/a%2Fb/logs", "/containers/web/start", "/containers/web/json", "/build", "/", "/containers/web/logs/x"} {
		if rec := do(s, "GET", p, PermRead); rec.Code != http.StatusNotFound {
			t.Errorf("%s: status %d", p, rec.Code)
		}
	}
	if n := len(f.requests()); n != 0 {
		t.Fatalf("%d anfragen an docker gesendet: %v", n, f.requests())
	}
}

func TestServerOK(t *testing.T) {
	s, f := newTestServer(t)
	for _, p := range []string{
		"/info", "/containers", "/containers/web", "/containers/web/logs", "/containers/web/logs?tail=5",
		"/containers/web/logs?tail=1000", "/containers/web/stats", "/images", "/networks", "/volumes",
	} {
		rec := do(s, "GET", p, PermRead)
		if rec.Code != http.StatusOK {
			t.Errorf("%s: status %d (%s)", p, rec.Code, rec.Body.String())
			continue
		}
		if ct := rec.Header().Get("Content-Type"); ct != "application/json; charset=utf-8" {
			t.Errorf("%s: content-type %q", p, ct)
		}
		if rec.Header().Get("Cache-Control") != "no-store" || rec.Header().Get("X-Content-Type-Options") != "nosniff" {
			t.Errorf("%s: header fehlen", p)
		}
		if !json.Valid(rec.Body.Bytes()) {
			t.Errorf("%s: kein json: %q", p, rec.Body.String())
		}
	}
	var sawDefault, sawFive bool
	for _, r := range f.requests() {
		sawDefault = sawDefault || (strings.Contains(r, "/logs") && strings.Contains(r, "tail=200"))
		sawFive = sawFive || (strings.Contains(r, "/logs") && strings.Contains(r, "tail=5"))
	}
	if !sawDefault || !sawFive {
		t.Errorf("tail nicht weitergegeben: %v", f.requests())
	}
}

func TestServerMasksEnv(t *testing.T) {
	s, _ := newTestServer(t)
	rec := do(s, "GET", "/containers/web", PermRead)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d", rec.Code)
	}
	body := rec.Body.String()
	for _, leak := range []string{"hunter2", "=abc", "=def"} {
		if strings.Contains(body, leak) {
			t.Errorf("geheimnis %q in der antwort: %s", leak, body)
		}
	}
	var d ContainerDetail
	if err := json.Unmarshal(rec.Body.Bytes(), &d); err != nil {
		t.Fatal(err)
	}
	if len(d.Env) != 4 || d.Env[0] != "PASS"+"WORD=***" || d.Env[1] != "TZ=UTC" {
		t.Errorf("env: %v", d.Env)
	}
}

func TestServerDockerErrors(t *testing.T) {
	t.Run("503 wenn docker fehlt", func(t *testing.T) {
		sock := filepath.Join(t.TempDir(), "gibt-es-nicht.sock")
		var mu sync.Mutex
		var logs []string
		s := &Server{Docker: &Client{Socket: sock}, AllowedUID: 1000, Logf: func(f string, a ...any) {
			mu.Lock()
			defer mu.Unlock()
			logs = append(logs, f)
		}}
		for _, p := range []string{"/info", "/containers", "/containers/web", "/containers/web/stats", "/containers/web/logs", "/images", "/networks", "/volumes"} {
			rec := do(s, "GET", p, PermRead)
			if rec.Code != http.StatusServiceUnavailable {
				t.Errorf("%s: status %d", p, rec.Code)
				continue
			}
			if got := errText(t, rec); got != "Docker ist gerade nicht erreichbar" {
				t.Errorf("%s: text %q", p, got)
			}
			if strings.Contains(rec.Body.String(), sock) || strings.Contains(rec.Body.String(), "dial") {
				t.Errorf("%s: interne details in der antwort: %s", p, rec.Body.String())
			}
		}
		mu.Lock()
		defer mu.Unlock()
		if len(logs) == 0 {
			t.Error("fehler wurde nicht protokolliert")
		}
	})
	t.Run("404 von docker", func(t *testing.T) {
		s, _ := newTestServer(t)
		rec := do(s, "GET", "/containers/missing", PermRead)
		if rec.Code != http.StatusNotFound || errText(t, rec) != "nicht gefunden" {
			t.Fatalf("status %d: %s", rec.Code, rec.Body.String())
		}
	})
	t.Run("502 bei unerwarteter antwort", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "interne details", 500) })
		s := &Server{Docker: c, AllowedUID: 1000, Logf: func(string, ...any) {}}
		rec := do(s, "GET", "/info", PermRead)
		if rec.Code != http.StatusBadGateway {
			t.Fatalf("status %d", rec.Code)
		}
		if strings.Contains(rec.Body.String(), "interne details") {
			t.Fatalf("docker-text weitergereicht: %s", rec.Body.String())
		}
	})
}

// serveOn startet s auf einem echten Unix-Socket und liefert einen Client dafür.
func serveOn(t *testing.T, s *Server) *http.Client {
	t.Helper()
	dir, err := os.MkdirTemp("", "dp")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.RemoveAll(dir) })
	sock := filepath.Join(dir, "p.sock")
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan error, 1)
	go func() { done <- s.Serve(ctx, ln) }()
	t.Cleanup(func() {
		cancel()
		select {
		case err := <-done:
			if err != nil {
				t.Errorf("Serve: %v", err)
			}
		case <-time.After(10 * time.Second):
			t.Error("Serve endet nicht")
		}
	})
	return &http.Client{
		Timeout: 5 * time.Second,
		Transport: &http.Transport{
			DisableKeepAlives: true,
			DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
				var d net.Dialer
				return d.DialContext(ctx, "unix", sock)
			},
		},
	}
}

func peerRequest(hc *http.Client) (*http.Response, error) {
	req, _ := http.NewRequest(http.MethodGet, "http://plugin/info", nil)
	req.Header.Set("X-Nexos-Permissions", PermRead)
	return hc.Do(req)
}

func TestPeerUIDFilter(t *testing.T) {
	_, c := newFake(t, nil)
	me := uint32(os.Getuid())

	t.Run("erlaubte uid", func(t *testing.T) {
		s := &Server{Docker: c, AllowedUID: me, Logf: func(string, ...any) {}}
		resp, err := peerRequest(serveOn(t, s))
		if err != nil {
			t.Fatal(err)
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			t.Fatalf("status %d", resp.StatusCode)
		}
	})

	t.Run("fremde uid wird getrennt und protokolliert", func(t *testing.T) {
		var mu sync.Mutex
		var logs []string
		s := &Server{Docker: c, AllowedUID: me + 1, Logf: func(f string, a ...any) {
			mu.Lock()
			defer mu.Unlock()
			logs = append(logs, f)
		}}
		resp, err := peerRequest(serveOn(t, s))
		if err == nil {
			resp.Body.Close()
			t.Fatalf("anfrage einer fremden uid wurde beantwortet: status %d", resp.StatusCode)
		}
		mu.Lock()
		defer mu.Unlock()
		if len(logs) == 0 || !strings.Contains(logs[0], "fremde uid") {
			t.Fatalf("nicht protokolliert: %v", logs)
		}
	})
}

func TestDockerStatus(t *testing.T) {
	s, _ := newTestServer(t)
	s.Version = "1.2.3"
	for _, tc := range []struct {
		method, path, perm string
		want               int
	}{
		{"GET", "/status", "", 403},
		{"POST", "/status", PermRead, 405},
		{"GET", "/status?x=1", PermRead, 400},
	} {
		if rec := do(s, tc.method, tc.path, tc.perm); rec.Code != tc.want {
			t.Errorf("%v: %d", tc, rec.Code)
		}
	}
	check := func(reachable bool, version string) {
		t.Helper()
		rec := do(s, "GET", "/status", PermRead)
		var data map[string]any
		if rec.Code != 200 || json.Unmarshal(rec.Body.Bytes(), &data) != nil ||
			data["reachable"] != reachable || data["engineVersion"] != version ||
			data["pluginVersion"] != s.Version || data["socket"] != s.Docker.Socket || len(data) != 4 {
			t.Fatalf("status: %d %s", rec.Code, rec.Body.String())
		}
	}
	check(true, "27.0.1")
	s.Docker = &Client{Socket: filepath.Join(t.TempDir(), "missing.sock")}
	check(false, "")
}
