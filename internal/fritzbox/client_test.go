package fritzbox

import (
	"context"
	"crypto/sha256"
	"errors"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

// fakeBox verhält sich wie die 5530: leerer Inhalt -> 500, ohne Anmeldung -> 401.
func fakeBox(t *testing.T) (*httptest.Server, [32]byte) {
	t.Helper()
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		if r.Method == http.MethodGet && r.URL.Path == "/tr64desc.xml" {
			io.WriteString(w, `<root><device><serviceList><service><serviceType>urn:dslforum-org:service:DeviceInfo:1</serviceType><controlURL>/upnp/control/deviceinfo</controlURL></service></serviceList></device></root>`)
			return
		}
		if len(b) == 0 {
			w.WriteHeader(500)
			io.WriteString(w, `<s:Envelope><s:Body><s:Fault><detail><UPnPError><errorCode>502</errorCode><errorDescription>XML error</errorDescription></UPnPError></detail></s:Fault></s:Body></s:Envelope>`)
			return
		}
		if !strings.Contains(r.Header.Get("Authorization"), `username="nexos"`) {
			w.Header().Set("WWW-Authenticate", `Digest realm="F!Box SOAP-Auth", nonce="ABC123", algorithm=MD5, qop="auth"`)
			w.WriteHeader(401)
			return
		}
		if r.Header.Get("SOAPAction") != `"urn:dslforum-org:service:DeviceInfo:1#GetInfo"` {
			w.WriteHeader(400)
			return
		}
		io.WriteString(w, `<s:Envelope><s:Body><u:GetInfoResponse><NewModelName>FRITZ!Box 5530 Fiber</NewModelName><NewSerialNumber>GEHEIM</NewSerialNumber><NewDeviceLog>log</NewDeviceLog><NewUserName>x@t-online.de</NewUserName></u:GetInfoResponse></s:Body></s:Envelope>`)
	}))
	t.Cleanup(srv.Close)
	return srv, sha256.Sum256(srv.Certificate().Raw)
}

func client(t *testing.T, srv *httptest.Server, pin [32]byte) *Client {
	host, port, _ := net.SplitHostPort(srv.Listener.Addr().String())
	p, _ := strconv.Atoi(port)
	c, err := New(Config{Addr: host, Port: p, User: "nexos", Password: "pw", Pin: pin})
	if err != nil {
		t.Fatal(err)
	}
	return c
}

func TestCallDigestAndFilter(t *testing.T) {
	srv, pin := fakeBox(t)
	out, err := client(t, srv, pin).Call(context.Background(), "urn:dslforum-org:service:DeviceInfo:1", "GetInfo", nil)
	if err != nil {
		t.Fatal(err)
	}
	if out["NewModelName"] != "FRITZ!Box 5530 Fiber" {
		t.Fatalf("modell: %v", out)
	}
	for _, k := range []string{"NewSerialNumber", "NewDeviceLog", "NewUserName"} {
		if _, ok := out[k]; ok {
			t.Errorf("%s darf nicht weitergegeben werden", k)
		}
	}
}

func TestWrongPinRejected(t *testing.T) {
	srv, _ := fakeBox(t)
	_, err := client(t, srv, [32]byte{1}).Call(context.Background(), "urn:dslforum-org:service:DeviceInfo:1", "GetInfo", nil)
	if !errors.Is(err, ErrPin) {
		t.Fatalf("erwartet ErrPin, bekommen %v", err)
	}
}

func TestHostnameRejected(t *testing.T) {
	if _, err := New(Config{Addr: "fritz.box"}); err == nil {
		t.Fatal("hostname muss abgelehnt werden")
	}
}

func TestParseParams(t *testing.T) {
	p := parseParams(`realm="F!Box SOAP-Auth", nonce="N, 1", qop=auth`)
	if p["realm"] != "F!Box SOAP-Auth" || p["nonce"] != "N, 1" || p["qop"] != "auth" {
		t.Fatalf("%v", p)
	}
}
