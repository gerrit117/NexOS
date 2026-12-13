package fritzbox

import (
	"context"
	"strconv"

	"github.com/gerrit117/nexos/internal/router"
)

const (
	svcDevice = "urn:dslforum-org:service:DeviceInfo:1"
	svcCommon = "urn:dslforum-org:service:WANCommonInterfaceConfig:1"
	svcPPP    = "urn:dslforum-org:service:WANPPPConnection:1"
	svcIP     = "urn:dslforum-org:service:WANIPConnection:1"
	svcHosts  = "urn:dslforum-org:service:Hosts:1"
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
		st.UpMax, st.DownMax = atoi(info["NewUpstreamMaxBitRate"])/1000, atoi(info["NewDownstreamMaxBitRate"])/1000
		if ip, err := c.Call(ctx, svc, "GetExternalIPAddress", nil); err == nil {
			st.ExternalIPv4 = ip["NewExternalIPAddress"]
		}
		break
	}
	return st, nil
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
		out = append(out, Host{Name: h["NewHostName"], IP: h["NewIPAddress"], Active: h["NewActive"] == "1"})
	}
	return out, nil
}
