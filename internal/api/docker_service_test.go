package api

import (
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gerrit117/nexos/internal/brokerclient"
)

func TestDockerControl(t *testing.T) {
	e, admin, reg, dir, prefix := pluginEnvFull(t)
	path := filepath.Join(dir, "docker")
	if err := os.Mkdir(path, 0755); err != nil {
		t.Fatal(err)
	}
	socket := prefix + "docker.sock"
	manifest := fmt.Sprintf(`{"name":"docker","title":"Docker","version":"1.0.0","apiVersion":1,"permissions":[{"id":"docker.read","title":"Lesen"},{"id":"docker.admin","title":"Verwalten"}],"socket":%q}`, socket)
	if err := os.WriteFile(filepath.Join(path, "manifest.json"), []byte(manifest), 0644); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	ln, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	plugin := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/info" || r.Method != "GET" || r.Header.Get("X-Nexos-Permissions") != "docker.read" {
			t.Error("unerwartete Anfrage")
		}
		io.WriteString(w, `{"containers":{"running":2,"paused":1}}`)
	})}
	go plugin.Serve(ln)
	t.Cleanup(func() { plugin.Close() })
	broker := replyBroker(t, `{"ok":true,"result":{"active":true,"socket":true,"autostart":true}}`)
	s := New(Config{Store: e.store, Logger: slog.New(slog.NewTextHandler(io.Discard, nil)), Plugins: reg, Broker: &brokerclient.Client{Socket: broker}})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	const url = "/api/v1/system/docker"
	e.createUser(admin, "leser", "docker.read")
	reader := e.login("leser", "passwort-fuer-leser")
	if code, _, _ := e.do("POST", url, reader, map[string]any{"action": "stop"}); code != 403 {
		t.Fatal(code)
	}
	if code, data, _ := e.do("GET", url, admin, nil); code != 200 || data["running"] != float64(2) || data["paused"] != float64(1) {
		t.Fatal(code, data)
	}
	for _, tc := range []struct {
		action        string
		confirmed     bool
		running, want int
	}{
		{"invalid", true, 2, 400}, {"stop", false, 2, 400}, {"restart", true, 1, 409}, {"stop", true, 3, 409}, {"restart", true, 2, 200},
	} {
		code, body, _ := e.do("POST", url, admin, map[string]any{"action": tc.action, "confirmed": tc.confirmed, "running": tc.running, "paused": 1})
		if code != tc.want {
			t.Fatal(tc, code, body)
		}
	}
	plugin.Close()
	if code, _, _ := e.do("POST", url, admin, map[string]any{"action": "stop", "confirmed": true, "running": 0, "paused": 0}); code != 503 {
		t.Fatal(code)
	}
	if _, err := reg.SetEnabled(t.Context(), "docker", false); err != nil {
		t.Fatal(err)
	}
	if code, _, _ := e.do("POST", url, admin, map[string]any{"action": "start"}); code != 409 {
		t.Fatal(code)
	}
}
