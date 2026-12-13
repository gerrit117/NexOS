package broker

import (
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
)

type fakeAuth map[int64]map[string]bool

func (f fakeAuth) Can(_ context.Context, uid int64, perm string) (bool, error) {
	return f[uid][perm], nil
}

func start(t *testing.T, allowedUID uint32) string {
	t.Helper()
	sock := filepath.Join(t.TempDir(), "b.sock")
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	s := &Server{
		Actions:    DefaultActions("test"),
		Auth:       fakeAuth{1: {"system.status.read": true}},
		AllowedUID: allowedUID,
		Log:        slog.New(slog.NewTextHandler(io.Discard, nil)),
		Timeout:    500 * time.Millisecond,
		MaxRequest: 1024,
	}
	ctx, cancel := context.WithCancel(context.Background())
	t.Cleanup(func() { cancel(); ln.Close() })
	go s.Serve(ctx, ln)
	return sock
}

func client(sock string) *brokerclient.Client {
	return &brokerclient.Client{Socket: sock, Timeout: 2 * time.Second}
}

func TestPingAndSystemInfo(t *testing.T) {
	sock := start(t, uint32(os.Getuid()))
	var pong map[string]string
	if err := client(sock).Call(t.Context(), "broker.ping", 0, "", nil, &pong); err != nil || pong["version"] != "test" {
		t.Fatalf("ping: %v %v", err, pong)
	}
	var info map[string]any
	if err := client(sock).Call(t.Context(), "system.info", 1, "admin", nil, &info); err != nil || info["hostname"] == nil {
		t.Fatalf("system.info: %v %v", err, info)
	}
}

func TestRejections(t *testing.T) {
	sock := start(t, uint32(os.Getuid()))
	cases := []struct {
		name, action string
		uid          int64
		params       any
		want         string
	}{
		{"unbekannte aktion", "system.shell", 1, nil, "unbekannte aktion"},
		{"ungültiger name", "rm -rf /", 1, nil, "unbekannte aktion"},
		{"ohne recht", "system.info", 2, nil, "keine berechtigung"},
		{"ohne benutzer", "system.info", 0, nil, "kein benutzer"},
		{"parameter", "broker.ping", 1, map[string]string{"cmd": "id"}, "keine parameter"},
	}
	for _, c := range cases {
		err := client(sock).Call(t.Context(), c.action, c.uid, "x", c.params, nil)
		if err == nil || !strings.Contains(err.Error(), c.want) {
			t.Errorf("%s: erwartet %q, bekam %v", c.name, c.want, err)
		}
	}
}

func rawCall(t *testing.T, sock, body string) Response {
	t.Helper()
	c, err := net.Dial("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	_, _ = io.WriteString(c, body)
	_ = c.(*net.UnixConn).CloseWrite()
	var r Response
	_ = json.NewDecoder(c).Decode(&r)
	return r
}

func TestUnknownFieldAndTooLarge(t *testing.T) {
	sock := start(t, uint32(os.Getuid()))
	if r := rawCall(t, sock, `{"action":"broker.ping","sudo":true}`); r.OK {
		t.Error("unbekanntes feld akzeptiert")
	}
	if r := rawCall(t, sock, `{"action":"broker.ping","username":"`+strings.Repeat("a", 2000)+`"}`); r.OK {
		t.Error("zu große anfrage akzeptiert")
	}
	if r := rawCall(t, sock, `{"action":"broker.ping"}{"action":"broker.ping"}`); r.OK {
		t.Error("zwei anfragen in einer verbindung akzeptiert")
	}
}

func TestForeignUIDRejected(t *testing.T) {
	sock := start(t, uint32(os.Getuid())+1)
	if err := client(sock).Call(t.Context(), "broker.ping", 0, "", nil, nil); err == nil {
		t.Fatal("fremde uid wurde bedient")
	}
}

func TestTimeoutClosesIdleConnection(t *testing.T) {
	sock := start(t, uint32(os.Getuid()))
	c, err := net.Dial("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	defer c.Close()
	_ = c.SetReadDeadline(time.Now().Add(3 * time.Second))
	begin := time.Now()
	_, _ = io.ReadAll(c) // Broker muss nach 500 ms von selbst schließen
	if d := time.Since(begin); d > 2*time.Second {
		t.Fatalf("verbindung nicht geschlossen (%v)", d)
	}
}

func TestBrokerUnavailable(t *testing.T) {
	err := client(filepath.Join(t.TempDir(), "fehlt.sock")).Call(t.Context(), "broker.ping", 0, "", nil, nil)
	if err == nil || !strings.Contains(err.Error(), "nicht verfügbar") {
		t.Fatalf("erwartet ErrUnavailable, bekam %v", err)
	}
}
