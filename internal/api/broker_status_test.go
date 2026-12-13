package api

import (
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

func fakeBroker(t *testing.T) string {
	t.Helper()
	sock := filepath.Join(t.TempDir(), "b.sock")
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { ln.Close() })
	go func() {
		for {
			c, err := ln.Accept()
			if err != nil {
				return
			}
			_, _ = io.ReadAll(c)
			_, _ = io.WriteString(c, `{"ok":true,"result":{"version":"9.9"}}`+"\n")
			c.Close()
		}
	}()
	return sock
}

func brokerStatus(t *testing.T, sock string) map[string]any {
	t.Helper()
	e := newEnv(t)
	s := New(Config{
		Store: e.store, SetupCodePath: e.code,
		Logger:       slog.New(slog.NewTextHandler(io.Discard, nil)),
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
		Broker:       &brokerclient.Client{Socket: sock},
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	admin := e.setupAdmin()
	code, body, _ := e.do("GET", "/api/v1/system/status", admin, nil)
	if code != http.StatusOK {
		t.Fatalf("status: %d %v", code, body)
	}
	if body["hostname"] != "test" {
		t.Fatalf("bisherige felder fehlen: %v", body)
	}
	b, _ := body["broker"].(map[string]any)
	return b
}

func TestStatusBrokerReachable(t *testing.T) {
	b := brokerStatus(t, fakeBroker(t))
	if b["reachable"] != true || b["version"] != "9.9" {
		t.Fatalf("broker: %v", b)
	}
}

func TestStatusBrokerDown(t *testing.T) {
	b := brokerStatus(t, filepath.Join(t.TempDir(), "fehlt.sock"))
	if b["reachable"] != false || b["error"] == nil {
		t.Fatalf("broker: %v", b)
	}
}
