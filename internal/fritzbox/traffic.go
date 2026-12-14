package fritzbox

import (
	"context"
	"strconv"

	"github.com/gerrit117/nexos/internal/router"
)

type (
	Traffic     = router.Traffic
	PortMapping = router.PortMapping
)

// Traffic liest Raten und Zähler. 64-Bit-Zähler bevorzugt, sonst 32 Bit.
// GetAddonInfos ist AVM-spezifisch; scheitert sie, wird das nur einmal protokolliert.
func (c *Client) Traffic(ctx context.Context) (*Traffic, error) {
	a, err := c.Call(ctx, svcCommon, "GetAddonInfos", nil)
	if err != nil {
		var report error
		c.trafficErrOnce.Do(func() { report = err })
		return nil, report
	}
	pick := func(k64, k32 string) int64 {
		if v, ok := a[k64]; ok && v != "" {
			return atoi(v)
		}
		return atoi(a[k32])
	}
	return &Traffic{
		SendRate:     atoi(a["NewByteSendRate"]),
		ReceiveRate:  atoi(a["NewByteReceiveRate"]),
		TotalSent:    pick("NewX_AVM_DE_TotalBytesSent64", "NewTotalBytesSent"),
		TotalReceive: pick("NewX_AVM_DE_TotalBytesReceived64", "NewTotalBytesReceived"),
	}, nil
}

// PortMappings liest die Portfreigaben der verbundenen WAN-Verbindung
// (PPP zuerst, dann IP; höchstens 200). Ohne passende Aktion: leere Liste.
func (c *Client) PortMappings(ctx context.Context) ([]PortMapping, error) {
	out := []PortMapping{}
	for _, svc := range []string{svcPPP, svcIP} {
		info, err := c.Call(ctx, svc, "GetInfo", nil)
		if err != nil || info["NewConnectionStatus"] != "Connected" {
			continue
		}
		n, err := c.Call(ctx, svc, "GetPortMappingNumberOfEntries", nil)
		if err != nil {
			return out, nil
		}
		count := atoi(n["NewPortMappingNumberOfEntries"])
		if count > 200 {
			count = 200
		}
		for i := int64(0); i < count; i++ {
			m, err := c.Call(ctx, svc, "GetGenericPortMappingEntry", map[string]string{"NewPortMappingIndex": strconv.FormatInt(i, 10)})
			if err != nil {
				return nil, err
			}
			out = append(out, PortMapping{
				Description:  m["NewPortMappingDescription"],
				Protocol:     m["NewProtocol"],
				ExternalPort: atoi(m["NewExternalPort"]),
				InternalPort: atoi(m["NewInternalPort"]),
				InternalHost: m["NewInternalClient"],
				RemoteHost:   m["NewRemoteHost"],
				Enabled:      m["NewEnabled"] == "1",
			})
		}
		return out, nil
	}
	return out, nil
}
