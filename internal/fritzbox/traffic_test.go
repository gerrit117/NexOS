package fritzbox

import (
	"context"
	"testing"
	"time"
)

func TestTraffic64(t *testing.T) {
	tr, err := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos": `<NewByteSendRate>1000</NewByteSendRate><NewByteReceiveRate>5000</NewByteReceiveRate><NewTotalBytesSent>1</NewTotalBytesSent><NewTotalBytesReceived>2</NewTotalBytesReceived><NewX_AVM_DE_TotalBytesSent64>10000000000</NewX_AVM_DE_TotalBytesSent64><NewX_AVM_DE_TotalBytesReceived64>20000000000</NewX_AVM_DE_TotalBytesReceived64>`,
	}).Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if *tr != (Traffic{SendRate: 1000, ReceiveRate: 5000, TotalSent: 10000000000, TotalReceive: 20000000000, RatesKnown: true, Totals: true}) {
		t.Fatalf("%+v", tr)
	}
}

// Nur 32-Bit-Zähler: Werte bleiben sichtbar, gelten aber nicht als verlässliche Summe.
func TestTraffic32Counters(t *testing.T) {
	tr, err := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos": `<NewByteSendRate>1</NewByteSendRate><NewByteReceiveRate>2</NewByteReceiveRate><NewTotalBytesSent>300</NewTotalBytesSent><NewTotalBytesReceived>400</NewTotalBytesReceived>`,
	}).Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if tr.TotalSent != 300 || tr.TotalReceive != 400 || tr.Totals || !tr.RatesKnown {
		t.Fatalf("%+v", tr)
	}
}

// Fehlt die Aktion, muss jeder Aufruf den Fehler melden (nie nil, nil).
func TestTrafficErrorEveryTime(t *testing.T) {
	c := fakeRouter(t)
	for i := 0; i < 3; i++ {
		if tr, err := c.Traffic(context.Background()); err == nil || tr != nil {
			t.Fatalf("aufruf %d: %+v %v", i, tr, err)
		}
	}
	// Ein anderer Fehler als 401 "Invalid Action" löst keinen Ersatzweg aus.
	if c.noAddon.Load() {
		t.Fatal("ersatzweg ohne 401 aktiviert")
	}
}

// Kennt die Box GetAddonInfos nicht (401), werden die Standard-Zähler genutzt.
func TestTrafficCounterFallback(t *testing.T) {
	c := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos":         "fault401",
		svcCommon + "#GetTotalBytesSent":     `<NewTotalBytesSent>4000000000</NewTotalBytesSent>`,
		svcCommon + "#GetTotalBytesReceived": `<NewTotalBytesReceived>5</NewTotalBytesReceived>`,
	})
	tr, err := c.Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if tr.RatesKnown || tr.Totals || tr.SendRate != 0 || tr.TotalSent != 0 {
		t.Fatalf("erste messung: %+v", tr)
	}
	if !c.noAddon.Load() {
		t.Fatal("fehlende aktion nicht gemerkt")
	}
	// Zweiter Aufruf liest nur noch Zähler und liefert ohne 2 s Abstand keine neue Rate.
	if tr, err = c.Traffic(context.Background()); err != nil || tr.RatesKnown {
		t.Fatalf("zweite messung: %+v %v", tr, err)
	}
}

// Regression: Die FRITZ!Box 5530 Fiber liefert Zähler über 32 Bit (339300740675 im Log),
// obwohl die Dienstbeschreibung ui4 nennt. Das darf kein Fehler sein.
func TestTrafficCounters64Bit(t *testing.T) {
	c := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos":         "fault401",
		svcCommon + "#GetTotalBytesSent":     `<NewTotalBytesSent>339300740675</NewTotalBytesSent>`,
		svcCommon + "#GetTotalBytesReceived": `<NewTotalBytesReceived>1200000000000</NewTotalBytesReceived>`,
	})
	tr, err := c.Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if !tr.Totals || tr.TotalSent != 339300740675 || tr.TotalReceive != 1200000000000 {
		t.Fatalf("%+v", tr)
	}
}

// Kein Absturz und kein Fehler bei Unsinn von der Box, aber auch keine erfundene Zahl.
func TestTrafficCounterInvalid(t *testing.T) {
	c := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos":         "fault401",
		svcCommon + "#GetTotalBytesSent":     `<NewTotalBytesSent>abc</NewTotalBytesSent>`,
		svcCommon + "#GetTotalBytesReceived": `<NewTotalBytesReceived>5</NewTotalBytesReceived>`,
	})
	if tr, err := c.Traffic(context.Background()); err == nil || tr != nil {
		t.Fatalf("%+v %v", tr, err)
	}
}

// 401 bei GetAddonInfos und auch keine Zähler: Fehler melden, nie nil, nil.
func TestTrafficNoAddonNoCounters(t *testing.T) {
	c := fakeRouter(t, map[string]string{svcCommon + "#GetAddonInfos": "fault401"})
	for i := 0; i < 2; i++ {
		if tr, err := c.Traffic(context.Background()); err == nil || tr != nil {
			t.Fatalf("aufruf %d: %+v %v", i, tr, err)
		}
	}
}

func TestSampleCounters(t *testing.T) {
	c := &Client{}
	t0 := time.Unix(1_000_000, 0)
	if _, _, ok := c.sampleCounters(t0, 1000, 0); ok {
		t.Fatal("erste messung darf keine rate liefern")
	}
	// 10 s später: 1000 Byte gesendet, 5000 empfangen.
	s, r, ok := c.sampleCounters(t0.Add(10*time.Second), 2000, 5000)
	if !ok || s != 100 || r != 500 {
		t.Fatalf("rate: %d %d %v", s, r, ok)
	}
	// Weniger als 2 s später: letzte Rate bleibt, Bezugspunkt unverändert.
	s, r, ok = c.sampleCounters(t0.Add(11*time.Second), 9999, 9999)
	if !ok || s != 100 || r != 500 {
		t.Fatalf("zu kurzer abstand: %d %d %v", s, r, ok)
	}

	// Werte über 32 Bit (wie bei der echten Box) rechnen korrekt.
	c = &Client{}
	c.sampleCounters(t0, 339_300_740_675, 5_000_000_000)
	s, r, ok = c.sampleCounters(t0.Add(10*time.Second), 339_301_740_675, 5_000_500_000)
	if !ok || s != 100_000 || r != 50_000 { // 1.000.000 bzw. 500.000 Byte in 10 s
		t.Fatalf("64 bit: %d %d %v", s, r, ok)
	}

	// Zähler sinkt (Neueinwahl): unbekannt, danach mit neuem Bezugspunkt wieder bekannt.
	c = &Client{}
	c.sampleCounters(t0, 5000, 5000)
	if _, _, ok = c.sampleCounters(t0.Add(10*time.Second), 100, 100); ok {
		t.Fatal("zurückgesetzter zähler darf keine rate liefern")
	}
	if s, _, ok = c.sampleCounters(t0.Add(20*time.Second), 1100, 100); !ok || s != 100 {
		t.Fatalf("nach zurücksetzen: %d %v", s, ok)
	}

	// Zu großer Abstand: keine Rate, danach geht es mit dem neuen Bezugspunkt weiter.
	c = &Client{}
	c.sampleCounters(t0, 0, 0)
	if _, _, ok = c.sampleCounters(t0.Add(maxRateSpan+time.Second), 500, 0); ok {
		t.Fatal("zu großer abstand muss unbekannt sein")
	}

	// Uhr zurückgestellt: neu beginnen.
	c = &Client{}
	c.sampleCounters(t0, 10, 10)
	if _, _, ok = c.sampleCounters(t0.Add(-time.Minute), 20, 20); ok {
		t.Fatal("rückwärts laufende uhr muss unbekannt sein")
	}
}

func TestPortMappings(t *testing.T) {
	pm, err := fakeRouter(t, map[string]string{
		svcIP + "#GetPortMappingNumberOfEntries": `<NewPortMappingNumberOfEntries>1</NewPortMappingNumberOfEntries>`,
		svcIP + "#GetGenericPortMappingEntry":    `<NewRemoteHost></NewRemoteHost><NewExternalPort>443</NewExternalPort><NewProtocol>TCP</NewProtocol><NewInternalPort>8443</NewInternalPort><NewInternalClient>192.168.1.10</NewInternalClient><NewEnabled>1</NewEnabled><NewPortMappingDescription>nexos</NewPortMappingDescription>`,
	}).PortMappings(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	want := PortMapping{Description: "nexos", Protocol: "TCP", ExternalPort: 443, InternalPort: 8443, InternalHost: "192.168.1.10", Enabled: true}
	if len(pm) != 1 || pm[0] != want {
		t.Fatalf("%+v", pm)
	}
}

// Box ohne Portfreigabe-Aktion: leere Liste, kein Fehler.
func TestPortMappingsMissing(t *testing.T) {
	pm, err := fakeRouter(t).PortMappings(context.Background())
	if err != nil || pm == nil || len(pm) != 0 {
		t.Fatalf("%+v %v", pm, err)
	}
}
