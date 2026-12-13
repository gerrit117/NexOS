package api

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/secret"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

const testBoxPW = "box-test-kennwort"

// fakeFritz: ohne Anmeldung 401 mit Digest, mit Anmeldung nur DeviceInfo:GetInfo.
func fakeFritz(t *testing.T) (addr string, port int, pin string) {
	t.Helper()
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		_, _ = io.ReadAll(r.Body)
		if r.Method == http.MethodGet && r.URL.Path == "/tr64desc.xml" {
			io.WriteString(w, `<root><device><serviceList><service><serviceType>urn:dslforum-org:service:DeviceInfo:1</serviceType><controlURL>/ctl/di</controlURL></service></serviceList></device></root>`)
			return
		}
		if r.Header.Get("Authorization") == "" {
			w.Header().Set("WWW-Authenticate", `Digest realm="F!Box SOAP-Auth", nonce="N1", qop="auth"`)
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		if !strings.Contains(r.Header.Get("SOAPAction"), "DeviceInfo:1#GetInfo") {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		io.WriteString(w, `<s:Envelope><s:Body><u:R><NewModelName>FRITZ!Box Test</NewModelName><NewSoftwareVersion>1.0</NewSoftwareVersion></u:R></s:Body></s:Envelope>`)
	}))
	t.Cleanup(srv.Close)
	h, p, _ := net.SplitHostPort(srv.Listener.Addr().String())
	port, _ = strconv.Atoi(p)
	sum := sha256.Sum256(srv.Certificate().Raw)
	return h, port, hex.EncodeToString(sum[:])
}

func fritzEnv(t *testing.T) (*env, string) {
	t.Helper()
	e := newEnv(t)
	box, err := secret.New(bytes.Repeat([]byte{7}, 32))
	if err != nil {
		t.Fatal(err)
	}
	s := New(Config{
		Store: e.store, SetupCodePath: e.code, Box: box,
		Logger:       slog.New(slog.NewTextHandler(io.Discard, nil)),
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	return e, e.setupAdmin()
}

func setBody(addr string, port int, pin string) map[string]any {
	return map[string]any{"addr": addr, "port": port, "username": "nexos", "password": testBoxPW, "pin_sha256": pin}
}

func TestFritzboxNotConfigured(t *testing.T) {
	e, admin := fritzEnv(t)
	if code, _, _ := e.do("GET", "/api/v1/fritzbox/status", admin, nil); code != http.StatusNotFound {
		t.Fatalf("erwartet 404, bekommen %d", code)
	}
}

func TestFritzboxNeedsPermission(t *testing.T) {
	e, admin := fritzEnv(t)
	e.createUser(admin, "ohne")
	e.createUser(admin, "leser", rbac.FritzboxRead)
	ohne := e.login("ohne", "passwort-fuer-ohne")
	leser := e.login("leser", "passwort-fuer-leser")
	if code, _, _ := e.do("GET", "/api/v1/fritzbox/status", ohne, nil); code != http.StatusForbidden {
		t.Fatalf("ohne recht: %d", code)
	}
	addr, port, pin := fakeFritz(t)
	if code, _, _ := e.do("PUT", "/api/v1/fritzbox", leser, setBody(addr, port, pin)); code != http.StatusForbidden {
		t.Fatalf("einrichten nur für admins: %d", code)
	}
}

func TestFritzboxNewRoutesNeedPermission(t *testing.T) {
	e, admin := fritzEnv(t)
	e.createUser(admin, "ohne")
	ohne := e.login("ohne", "passwort-fuer-ohne")
	for _, c := range [][2]string{
		{"GET", "/api/v1/fritzbox/traffic"},
		{"GET", "/api/v1/fritzbox/ports"},
		{"POST", "/api/v1/fritzbox/hosts/AA:BB:CC:00:00:01/ack"},
	} {
		if code, _, _ := e.do(c[0], c[1], ohne, nil); code != http.StatusForbidden {
			t.Fatalf("%s %s ohne recht: %d", c[0], c[1], code)
		}
	}
	if code, _, _ := e.do("POST", "/api/v1/fritzbox/hosts/AA:BB:CC:00:00:01/ack", admin, nil); code != http.StatusNotFound {
		t.Fatalf("unbekannte mac: %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/fritzbox/hosts/kaputt/ack", admin, nil); code != http.StatusBadRequest {
		t.Fatalf("ungültige mac: %d", code)
	}
}

func TestFritzboxHostnameRejected(t *testing.T) {
	e, admin := fritzEnv(t)
	pin := strings.Repeat("ab", 32)
	if code, _, _ := e.do("PUT", "/api/v1/fritzbox", admin, setBody("fritz.box", 49443, pin)); code != http.StatusBadRequest {
		t.Fatalf("put: %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/fritzbox/probe", admin, map[string]any{"addr": "fritz.box"}); code != http.StatusBadRequest {
		t.Fatalf("probe: %d", code)
	}
}

func TestFritzboxWrongPinNotSaved(t *testing.T) {
	e, admin := fritzEnv(t)
	addr, port, _ := fakeFritz(t)
	code, body, _ := e.do("PUT", "/api/v1/fritzbox", admin, setBody(addr, port, strings.Repeat("00", 32)))
	if code != http.StatusBadGateway || !strings.Contains(body["error"].(string), "fingerabdruck") {
		t.Fatalf("%d %v", code, body)
	}
	if fc, _ := e.store.Fritzbox(t.Context()); fc != nil {
		t.Fatal("bei falschem pin darf nichts gespeichert werden")
	}
	if !e.auditHas("fritzbox.set", "fehler") {
		t.Fatal("fehler fehlt im protokoll")
	}
}

func TestFritzboxSetupAndStatus(t *testing.T) {
	e, admin := fritzEnv(t)
	addr, port, pin := fakeFritz(t)

	code, probe, _ := e.do("POST", "/api/v1/fritzbox/probe", admin, map[string]any{"addr": addr, "port": port})
	if code != http.StatusOK || probe["pin_sha256"] != pin {
		t.Fatalf("probe: %d %v", code, probe)
	}
	if code, body, _ := e.do("PUT", "/api/v1/fritzbox", admin, setBody(addr, port, pin)); code != http.StatusOK {
		t.Fatalf("put: %d %v", code, body)
	}
	if !e.auditHas("fritzbox.set", "angefordert") || !e.auditHas("fritzbox.set", "ok") {
		t.Fatal("protokolleinträge fehlen")
	}
	fc, err := e.store.Fritzbox(t.Context())
	if err != nil || fc == nil {
		t.Fatalf("%v %v", fc, err)
	}
	if strings.Contains(fc.Password, testBoxPW) {
		t.Fatal("passwort steht im klartext in der datenbank")
	}
	code, st, _ := e.do("GET", "/api/v1/fritzbox/status", admin, nil)
	if code != http.StatusOK || st["model"] != "FRITZ!Box Test" {
		t.Fatalf("status: %d %v", code, st)
	}
	if code, _, _ := e.do("DELETE", "/api/v1/fritzbox", admin, nil); code != http.StatusNoContent {
		t.Fatalf("delete: %d", code)
	}
	if !e.auditHas("fritzbox.delete", "ok") {
		t.Fatal("löschen fehlt im protokoll")
	}
}
