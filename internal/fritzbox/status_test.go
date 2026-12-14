package fritzbox

import (
	"context"
	"crypto/sha256"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strconv"
	"strings"
	"testing"
)

// fakeRouter antwortet je nach SOAPAction; PPP ist getrennt, IP verbunden.
// over ersetzt einzelne Antworten; ein leerer Wert entfernt die Aktion (-> 500),
// der Wert "fault401" liefert den UPnP-Fehler 401 "Invalid Action".
func fakeRouter(t *testing.T, over ...map[string]string) *Client {
	t.Helper()
	resp := map[string]string{
		svcDevice + "#GetInfo":                     `<NewModelName>FRITZ!Box 5530 Fiber</NewModelName><NewSoftwareVersion>257.08.25</NewSoftwareVersion><NewUpTime>100</NewUpTime>`,
		svcCommon + "#GetCommonLinkProperties":     `<NewWANAccessType>X_AVM-DE_Fiber</NewWANAccessType><NewPhysicalLinkStatus>Up</NewPhysicalLinkStatus>`,
		svcPPP + "#GetInfo":                        `<NewConnectionStatus>Disconnected</NewConnectionStatus>`,
		svcIP + "#GetInfo":                         `<NewConnectionStatus>Connected</NewConnectionStatus><NewUpstreamMaxBitRate>50000</NewUpstreamMaxBitRate><NewDownstreamMaxBitRate>250000</NewDownstreamMaxBitRate>`,
		svcIP + "#GetExternalIPAddress":            `<NewExternalIPAddress>203.0.113.7</NewExternalIPAddress>`,
		svcIP + "#X_AVM_DE_GetExternalIPv6Address": `<NewExternalIPv6Address>2001:db8::1</NewExternalIPv6Address><NewPrefixLength>64</NewPrefixLength>`,
		svcIP + "#X_AVM_DE_GetIPv6Prefix":          `<NewIPv6Prefix>2001:db8:1234::</NewIPv6Prefix><NewPrefixLength>56</NewPrefixLength>`,
		svcHosts + "#GetHostNumberOfEntries":       `<NewHostNumberOfEntries>2</NewHostNumberOfEntries>`,
	}
	for _, o := range over {
		for k, v := range o {
			if v == "" {
				delete(resp, k)
			} else {
				resp[k] = v
			}
		}
	}
	srv := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		if r.Method == http.MethodGet && r.URL.Path == "/tr64desc.xml" {
			svc := func(t, c string) string {
				return `<service><serviceType>` + t + `</serviceType><controlURL>` + c + `</controlURL></service>`
			}
			io.WriteString(w, `<root><device><serviceList>`+
				svc(svcDevice, "/upnp/control/deviceinfo")+
				svc(svcCommon, "/upnp/control/wancommonifconfig1")+
				svc(svcPPP, "/upnp/control/wanpppconn1")+
				svc(svcIP, "/upnp/control/wanipconnection1")+
				svc(svcIGD, "/igdupnp/control/WANIPConn1")+
				`</serviceList><deviceList><device><serviceList>`+
				svc(svcHosts, "/upnp/control/hosts")+
				`</serviceList></device></deviceList></device></root>`)
			return
		}
		a := strings.Trim(r.Header.Get("SOAPAction"), `"`)
		body, ok := resp[a]
		if a == svcHosts+"#GetGenericHostEntry" {
			ok = true
			if strings.Contains(string(b), "<NewIndex>0</NewIndex>") {
				body = `<NewHostName>nas</NewHostName><NewIPAddress>192.168.1.10</NewIPAddress><NewMACAddress>AA:BB:CC:00:00:01</NewMACAddress><NewInterfaceType>Ethernet</NewInterfaceType><NewActive>1</NewActive>`
			} else {
				body = `<NewHostName>alt</NewHostName><NewIPAddress>192.168.1.99</NewIPAddress><NewMACAddress>AA:BB:CC:00:00:02</NewMACAddress><NewInterfaceType>802.11</NewInterfaceType><NewActive>0</NewActive>`
			}
		}
		if body == "fault401" { // wie die echte Box bei unbekannter Aktion
			w.WriteHeader(500)
			io.WriteString(w, `<s:Envelope><s:Body><s:Fault><detail><UPnPError><errorCode>401</errorCode><errorDescription>Invalid Action</errorDescription></UPnPError></detail></s:Fault></s:Body></s:Envelope>`)
			return
		}
		if !ok {
			w.WriteHeader(500)
			return
		}
		io.WriteString(w, `<s:Envelope><s:Body><u:R>`+body+`</u:R></s:Body></s:Envelope>`)
	}))
	t.Cleanup(srv.Close)
	host, port, _ := net.SplitHostPort(srv.Listener.Addr().String())
	p, _ := strconv.Atoi(port)
	c, err := New(Config{Addr: host, Port: p, User: "nexos", Pin: sha256.Sum256(srv.Certificate().Raw)})
	if err != nil {
		t.Fatal(err)
	}
	return c
}

func TestStatusFallsBackToIP(t *testing.T) {
	st, err := fakeRouter(t).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if !st.Connected || st.ExternalIPv4 != "203.0.113.7" || st.DownMax != 250000 || st.UpMax != 50000 {
		t.Fatalf("%+v", st)
	}
	if st.Model != "FRITZ!Box 5530 Fiber" || st.AccessType != "X_AVM-DE_Fiber" || st.LinkStatus != "Up" {
		t.Fatalf("%+v", st)
	}
	if st.ExternalIPv6 != "2001:db8::1" || st.IPv6Prefix != "2001:db8:1234::/56" {
		t.Fatalf("ipv6: %+v", st)
	}
}

// Echte Werte der 5530 Fiber: 905660 bedeutet 905 Mbit/s (kbit/s), nicht 905 kbit/s.
func TestStatusFiberRateIsKbit(t *testing.T) {
	st, err := fakeRouter(t, map[string]string{
		svcIP + "#GetInfo": `<NewConnectionStatus>Connected</NewConnectionStatus><NewUpstreamMaxBitRate>905660</NewUpstreamMaxBitRate><NewDownstreamMaxBitRate>905660</NewDownstreamMaxBitRate>`,
	}).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if st.UpMax != 905660 || st.DownMax != 905660 {
		t.Fatalf("%+v", st)
	}
}

// Andere Zugangsarten: bit/s laut Spezifikation, Umrechnung auf kbit/s.
func TestStatusOtherAccessRateIsBit(t *testing.T) {
	st, err := fakeRouter(t, map[string]string{
		svcCommon + "#GetCommonLinkProperties": `<NewWANAccessType>DSL</NewWANAccessType><NewPhysicalLinkStatus>Up</NewPhysicalLinkStatus>`,
		svcIP + "#GetInfo":                     `<NewConnectionStatus>Connected</NewConnectionStatus><NewUpstreamMaxBitRate>50000000</NewUpstreamMaxBitRate><NewDownstreamMaxBitRate>250000000</NewDownstreamMaxBitRate>`,
	}).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if st.UpMax != 50000 || st.DownMax != 250000 {
		t.Fatalf("%+v", st)
	}
}

// DS-Lite: keine öffentliche IPv4, aber IPv6 läuft.
func TestStatusDSLite(t *testing.T) {
	st, err := fakeRouter(t, map[string]string{
		svcIP + "#GetInfo":              `<NewConnectionStatus>Disconnected</NewConnectionStatus>`,
		svcIP + "#GetExternalIPAddress": "",
	}).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if !st.Connected || st.ExternalIPv4 != "" || st.ExternalIPv6 != "2001:db8::1" || st.IPv6Prefix != "2001:db8:1234::/56" {
		t.Fatalf("%+v", st)
	}
}

// Wie die echte Box: IPv6 nur über den IGD-Dienst.
func TestStatusIPv6ViaIGD(t *testing.T) {
	st, err := fakeRouter(t, map[string]string{
		svcIP + "#X_AVM_DE_GetExternalIPv6Address":  "",
		svcIP + "#X_AVM_DE_GetIPv6Prefix":           "",
		svcIGD + "#X_AVM_DE_GetExternalIPv6Address": `<NewExternalIPv6Address>2001:db8::2</NewExternalIPv6Address>`,
		svcIGD + "#X_AVM_DE_GetIPv6Prefix":          `<NewIPv6Prefix>2001:db8:abcd::</NewIPv6Prefix><NewPrefixLength>56</NewPrefixLength>`,
	}).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if st.ExternalIPv6 != "2001:db8::2" || st.IPv6Prefix != "2001:db8:abcd::/56" {
		t.Fatalf("%+v", st)
	}
}

// Router ohne IPv6-Aufrufe: Felder leer, kein Fehler.
func TestStatusNoIPv6(t *testing.T) {
	st, err := fakeRouter(t, map[string]string{
		svcIP + "#X_AVM_DE_GetExternalIPv6Address": "",
		svcIP + "#X_AVM_DE_GetIPv6Prefix":          "",
	}).Status(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if st.ExternalIPv6 != "" || st.IPv6Prefix != "" || st.ExternalIPv4 != "203.0.113.7" {
		t.Fatalf("%+v", st)
	}
}

func TestHosts(t *testing.T) {
	h, err := fakeRouter(t).Hosts(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if len(h) != 2 || h[0] != (Host{Name: "nas", IP: "192.168.1.10", MAC: "AA:BB:CC:00:00:01", Link: "lan", Active: true}) || h[1].Active || h[1].Link != "wlan" {
		t.Fatalf("%+v", h)
	}
}
