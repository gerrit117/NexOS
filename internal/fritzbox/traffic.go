package fritzbox

import (
	"context"
	"errors"
	"math"
	"strconv"
	"strings"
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

// Traffic liest Raten und Zähler. Reihenfolge:
//  1. GetAddonInfos: Raten und 64-Bit-Zähler von der Box.
//  2. Fehlt die Aktion (FRITZ!Box 5530 Fiber, FRITZ!OS 257.08.25): Raten aus dem Online-Monitor
//     der Box, Summen aus GetTotalBytesSent/Received.
//  3. Fehlt auch der Monitor oder liefert er Unsinn: Raten aus der Differenz zweier Zählerstände.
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
	t, cerr := c.trafficFromCounters(ctx)
	if c.noMonitor.Load() {
		return t, cerr
	}
	sr, rr, err := c.onlineRates(ctx)
	if err != nil {
		if errors.Is(err, ErrNoAction) {
			c.noMonitor.Store(true)
		}
		return t, cerr
	}
	if t == nil { // Zähler nicht lesbar: die Raten sind trotzdem verlässlich
		t = &Traffic{}
	}
	t.SendRate, t.ReceiveRate, t.RatesKnown = sr, rr, true
	return t, nil
}

// onlineRates liest die aktuellen Raten (Byte/s) aus X_AVM-DE_GetOnlineMonitor.
// Gemessen am 14.12.2026 (FRITZ!Box 5530 Fiber): Werte in Byte/s, alle 5 s ein neuer Eintrag,
// neuester zuerst, 20 Einträge; Summe der Einträge x 5 s entsprach dem Zähler-Delta (Abweichung 0,01 %).
// Es wird die erste Synchronisationsgruppe gelesen (Bündelung mehrerer Gruppen ist ungeprüft).
func (c *Client) onlineRates(ctx context.Context) (send, recv int64, err error) {
	o, err := c.Call(ctx, svcCommon, "X_AVM-DE_GetOnlineMonitor", map[string]string{"NewSyncGroupIndex": "0"})
	if err != nil {
		return 0, 0, err
	}
	ds, ok1 := firstInt(o["Newds_current_bps"])
	us, ok2 := firstInt(o["Newus_current_bps"])
	if !ok1 || !ok2 {
		return 0, 0, errors.New("fritzbox X_AVM-DE_GetOnlineMonitor: ungültige antwort")
	}
	return us, ds, nil
}

// firstInt liefert den ersten Wert einer kommagetrennten Liste.
func firstInt(list string) (int64, bool) {
	first, _, _ := strings.Cut(list, ",")
	n, err := strconv.ParseInt(strings.TrimSpace(first), 10, 64)
	return n, err == nil && n >= 0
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
