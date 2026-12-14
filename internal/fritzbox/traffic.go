package fritzbox

import (
	"context"
	"errors"
	"math"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/router"
)

type (
	Traffic     = router.Traffic
	PortMapping = router.PortMapping
)

const (
	// minRateSpan: kürzere Abstände liefern die zuletzt berechnete Rate (mehrere Abfragen/Tabs).
	minRateSpan = 2 * time.Second
	// maxRateSpan: Bei längerem Abstand (z. B. Dashboard lange geschlossen) wäre das ein
	// Durchschnitt über Minuten oder Stunden und keine aktuelle Rate.
	maxRateSpan = 90 * time.Second
)

type counterSample struct {
	at         time.Time
	sent, recv uint64
}

func (c *Client) now() time.Time {
	if c.clock != nil {
		return c.clock()
	}
	return time.Now()
}

// Traffic liest Raten und Zähler. Bevorzugt GetAddonInfos (Raten und 64-Bit-Zähler von der Box).
// Kennt die Box die Aktion nicht (z. B. FRITZ!Box 5530 Fiber, FRITZ!OS 257.08.25), werden
// die Standard-Zähler gelesen und die Raten aus der Differenz zweier Messungen berechnet.
func (c *Client) Traffic(ctx context.Context) (*Traffic, error) {
	if !c.noAddon.Load() {
		a, err := c.Call(ctx, svcCommon, "GetAddonInfos", nil)
		if err == nil {
			return trafficFromAddon(a), nil
		}
		if !errors.Is(err, ErrNoAction) {
			return nil, err
		}
		c.noAddon.Store(true)
	}
	return c.trafficFromCounters(ctx)
}

func trafficFromAddon(a map[string]string) *Traffic {
	t := &Traffic{
		SendRate:    atoi(a["NewByteSendRate"]),
		ReceiveRate: atoi(a["NewByteReceiveRate"]),
		RatesKnown:  true,
	}
	// Gesamtzähler gelten nur mit den 64-Bit-Werten der Box; 32-Bit-Zähler laufen über.
	if s, ok := a["NewX_AVM_DE_TotalBytesSent64"]; ok && s != "" {
		t.TotalSent, t.TotalReceive, t.Totals = atoi(s), atoi(a["NewX_AVM_DE_TotalBytesReceived64"]), true
	} else {
		t.TotalSent, t.TotalReceive = atoi(a["NewTotalBytesSent"]), atoi(a["NewTotalBytesReceived"])
	}
	return t
}

// trafficFromCounters liest GetTotalBytesSent/Received. Die Dienstbeschreibung nennt die Zähler
// 32 Bit (ui4), die FRITZ!Box 5530 Fiber liefert aber 64-Bit-Werte (z. B. 339300740675).
// Deshalb wird 64 Bit gelesen; ein Wert über 32 Bit belegt, dass die Summen nicht überlaufen.
func (c *Client) trafficFromCounters(ctx context.Context) (*Traffic, error) {
	s, err := c.Call(ctx, svcCommon, "GetTotalBytesSent", nil)
	if err != nil {
		return nil, err
	}
	r, err := c.Call(ctx, svcCommon, "GetTotalBytesReceived", nil)
	if err != nil {
		return nil, err
	}
	sent, err := strconv.ParseUint(s["NewTotalBytesSent"], 10, 63)
	if err != nil {
		return nil, errors.New("fritzbox GetTotalBytesSent: ungültiger zähler")
	}
	recv, err := strconv.ParseUint(r["NewTotalBytesReceived"], 10, 63)
	if err != nil {
		return nil, errors.New("fritzbox GetTotalBytesReceived: ungültiger zähler")
	}
	sr, rr, ok := c.sampleCounters(c.now(), sent, recv)
	t := &Traffic{SendRate: sr, ReceiveRate: rr, RatesKnown: ok}
	if sent > math.MaxUint32 || recv > math.MaxUint32 {
		t.TotalSent, t.TotalReceive, t.Totals = int64(sent), int64(recv), true
	}
	return t, nil
}

// sampleCounters berechnet Raten (Byte/s) aus der Differenz zum letzten Stand.
// ok=false: noch keine verlässliche Rate (erste Messung, zu großer Abstand, Uhrensprung,
// zurückgesetzter Zähler nach Neueinwahl).
func (c *Client) sampleCounters(at time.Time, sent, recv uint64) (sendRate, recvRate int64, ok bool) {
	c.tmu.Lock()
	defer c.tmu.Unlock()
	prev := c.last
	cur := &counterSample{at: at, sent: sent, recv: recv}
	reset := func() (int64, int64, bool) {
		c.last, c.rateS, c.rateR, c.rateOK = cur, 0, 0, false
		return 0, 0, false
	}
	if prev == nil {
		return reset()
	}
	dt := at.Sub(prev.at)
	if dt < 0 { // Uhr zurückgestellt: neu beginnen
		return reset()
	}
	if dt < minRateSpan {
		return c.rateS, c.rateR, c.rateOK
	}
	if dt > maxRateSpan || sent < prev.sent || recv < prev.recv {
		return reset()
	}
	c.last = cur
	s := int64(float64(sent-prev.sent) / dt.Seconds())
	r := int64(float64(recv-prev.recv) / dt.Seconds())
	c.rateS, c.rateR, c.rateOK = s, r, true
	return s, r, true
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
