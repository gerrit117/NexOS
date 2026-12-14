package fritzbox

import (
	"context"
	"net"
	"strconv"
	"strings"

	"github.com/gerrit117/nexos/internal/router"
)

const (
	svcDevice = "urn:dslforum-org:service:DeviceInfo:1"
	svcCommon = "urn:dslforum-org:service:WANCommonInterfaceConfig:1"
	svcPPP    = "urn:dslforum-org:service:WANPPPConnection:1"
	svcIP     = "urn:dslforum-org:service:WANIPConnection:1"
	svcHosts  = "urn:dslforum-org:service:Hosts:1"
	// IGD-Dienst aus igddesc.xml; AVM bietet IPv6 oft nur hier an.
	svcIGD = "urn:schemas-upnp-org:service:WANIPConnection:1"
)

// Die Typen sind neutral und gehören zu internal/router.
type (
	Status = router.Status
	Host   = router.Host
)

// Client erfüllt router.Provider (Prüfung zur Übersetzungszeit).
var _ router.Provider = (*Client)(nil)

func atoi(s string) int64 { n, _ := strconv.ParseInt(s, 10, 64); return n }

// Status liest Gerät und Internetverbindung. PPP zuerst, IP als Ausweichweg.
func (c *Client) Status(ctx context.Context) (*Status, error) {
	di, err := c.Call(ctx, svcDevice, "GetInfo", nil)
	if err != nil {
		return nil, err
	}
	st := &Status{Model: di["NewModelName"], Firmware: di["NewSoftwareVersion"], Uptime: atoi(di["NewUpTime"])}
	if l, err := c.Call(ctx, svcCommon, "GetCommonLinkProperties", nil); err == nil {
		st.AccessType, st.LinkStatus = l["NewWANAccessType"], l["NewPhysicalLinkStatus"]
	}
	for _, svc := range []string{svcPPP, svcIP} {
		info, err := c.Call(ctx, svc, "GetInfo", nil)
		if err != nil || info["NewConnectionStatus"] != "Connected" {
			continue
		}
		st.Connected = true
		st.UpMax = maxRateKbit(st.AccessType, atoi(info["NewUpstreamMaxBitRate"]))
		st.DownMax = maxRateKbit(st.AccessType, atoi(info["NewDownstreamMaxBitRate"]))
		if ip, err := c.Call(ctx, svc, "GetExternalIPAddress", nil); err == nil {
			st.ExternalIPv4 = ip["NewExternalIPAddress"]
		}
		break
	}
	c.ipv6(ctx, st)
	return st, nil
}

// maxRateKbit rechnet die Maximalrate der Box in kbit/s um. Die Spezifikation nennt bit/s;
// die FRITZ!Box 5530 Fiber (X_AVM-DE_Fiber) liefert aber kbit/s (905660 bei einer
// 905-Mbit/s-Leitung, am 14.12.2026 gemessen). Für andere Zugangsarten ist das nicht gemessen,
// dort gilt die Spezifikation (bit/s).
func maxRateKbit(accessType string, v int64) int64 {
	if accessType == "X_AVM-DE_Fiber" {
		return v
	}
	return v / 1000
}

// isV6 prüft, ob s eine echte IPv6-Adresse ist (keine IPv4).
func isV6(s string) bool {
	ip := net.ParseIP(s)
	return ip != nil && ip.To4() == nil
}

// ipv6 liest externe IPv6-Adresse und Präfix, unabhängig von IPv4 (DS-Lite).
// Bietet die Box das nicht an, bleiben die Felder leer.
func (c *Client) ipv6(ctx context.Context, st *Status) {
	for _, svc := range []string{svcIGD, svcIP, svcPPP} {
		if st.ExternalIPv6 == "" {
			if v6, err := c.Call(ctx, svc, "X_AVM_DE_GetExternalIPv6Address", nil); err == nil && isV6(v6["NewExternalIPv6Address"]) {
				st.ExternalIPv6 = v6["NewExternalIPv6Address"]
				st.Connected = true
			}
		}
		// Präfix auch ohne Adresse übernehmen (manche Anschlüsse liefern nur das Präfix).
		if st.IPv6Prefix == "" {
			if p, err := c.Call(ctx, svc, "X_AVM_DE_GetIPv6Prefix", nil); err == nil && isV6(p["NewIPv6Prefix"]) {
				if n, err := strconv.Atoi(p["NewPrefixLength"]); err == nil && n > 0 && n <= 128 {
					st.IPv6Prefix = p["NewIPv6Prefix"] + "/" + strconv.Itoa(n)
				}
			}
		}
		if st.ExternalIPv6 != "" && st.IPv6Prefix != "" {
			return
		}
	}
}

// Hosts liest die Geräteliste (höchstens 500 Einträge).
func (c *Client) Hosts(ctx context.Context) ([]Host, error) {
	n, err := c.Call(ctx, svcHosts, "GetHostNumberOfEntries", nil)
	if err != nil {
		return nil, err
	}
	count := atoi(n["NewHostNumberOfEntries"])
	if count > 500 {
		count = 500
	}
	out := make([]Host, 0, count)
	for i := int64(0); i < count; i++ {
		h, err := c.Call(ctx, svcHosts, "GetGenericHostEntry", map[string]string{"NewIndex": strconv.FormatInt(i, 10)})
		if err != nil {
			return nil, err
		}
		out = append(out, Host{Name: h["NewHostName"], IP: h["NewIPAddress"], MAC: h["NewMACAddress"], Link: linkType(h["NewInterfaceType"]), Active: h["NewActive"] == "1"})
	}
	return out, nil
}

// linkType übersetzt NewInterfaceType der Box in "lan" oder "wlan".
func linkType(s string) string {
	switch strings.ToLower(strings.TrimSpace(s)) {
	case "ethernet":
		return "lan"
	case "802.11":
		return "wlan"
	}
	return ""
}
