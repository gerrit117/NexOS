package api

import (
	"context"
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

// replyBroker antwortet auf jede Anfrage mit der festen Antwort reply.
func replyBroker(t *testing.T, reply string) string {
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
			_, _ = io.WriteString(c, reply+"\n")
			c.Close()
		}
	}()
	return sock
}

func restartEnv(t *testing.T, sock string) (*env, string) {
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
	return e, e.setupAdmin()
}

func TestServiceRestart(t *testing.T) {
	cases := []struct {
		name  string
		sock  func(t *testing.T) string
		want  int
		audit string
	}{
		{"erfolg", func(t *testing.T) string {
			return replyBroker(t, `{"ok":true,"result":{"unit":"nexos-web.service","state":"neustart angestoßen"}}`)
		}, http.StatusAccepted, "ok"},
		{"broker: keine berechtigung", func(t *testing.T) string {
			return replyBroker(t, `{"ok":false,"error":"keine berechtigung"}`)
		}, http.StatusForbidden, "abgelehnt"},
		{"broker: unit verboten", func(t *testing.T) string {
			return replyBroker(t, `{"ok":false,"error":"unit \"ssh.service\" darf nicht neu gestartet werden"}`)
		}, http.StatusBadRequest, "abgelehnt"},
		{"broker: systemctl-fehler", func(t *testing.T) string {
			return replyBroker(t, `{"ok":false,"error":"systemctl: exit status 1"}`)
		}, http.StatusBadGateway, "fehler"},
		{"broker nicht erreichbar", func(t *testing.T) string {
			return filepath.Join(t.TempDir(), "fehlt.sock")
		}, http.StatusServiceUnavailable, "fehler"},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			e, admin := restartEnv(t, c.sock(t))
			code, body, _ := e.do("POST", "/api/v1/system/services/restart", admin,
				map[string]string{"unit": "nexos-web.service"})
			if code != c.want {
				t.Fatalf("status %d, erwartet %d: %v", code, c.want, body)
			}
			entries, err := e.store.ListAudit(context.Background(), 50)
			if err != nil {
				t.Fatal(err)
			}
			var requested, final bool
			for _, a := range entries {
				if a.Action != "service.restart" {
					continue
				}
				if a.Result == "angefordert" {
					requested = true
				}
				if a.Result == c.audit {
					final = true
				}
			}
			if !requested || !final {
				t.Fatalf("audit unvollständig (angefordert=%v, %s=%v)", requested, c.audit, final)
			}
		})
	}
}

func TestServiceRestartBadBody(t *testing.T) {
	e, admin := restartEnv(t, replyBroker(t, `{"ok":true,"result":{}}`))
	code, _, _ := e.do("POST", "/api/v1/system/services/restart", admin,
		map[string]any{"unit": "nexos-web.service", "x": 1})
	if code != http.StatusBadRequest {
		t.Fatalf("zusatzfeld: status %d", code)
	}
}
