package sysinfo

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

func writeFile(t *testing.T, path, content string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatal(err)
	}
}

func TestReadTemps(t *testing.T) {
	dir := t.TempDir()
	writeFile(t, filepath.Join(dir, "hwmon0", "name"), "coretemp\n")
	writeFile(t, filepath.Join(dir, "hwmon0", "temp1_input"), "45000\n")
	writeFile(t, filepath.Join(dir, "hwmon0", "temp1_label"), "Package id 0\n")
	writeFile(t, filepath.Join(dir, "hwmon0", "temp2_input"), "43500\n") // ohne Label
	// Kaputte Werte werden übersprungen, nicht als 0 gemeldet.
	writeFile(t, filepath.Join(dir, "hwmon1", "name"), "kaputt\n")
	writeFile(t, filepath.Join(dir, "hwmon1", "temp1_input"), "abc\n")
	writeFile(t, filepath.Join(dir, "hwmon1", "temp2_input"), "")
	writeFile(t, filepath.Join(dir, "hwmon1", "temp3_input"), "-300000\n")
	// Chip ohne name-Datei: Verzeichnisname.
	writeFile(t, filepath.Join(dir, "hwmon2", "temp1_input"), "38850\n")
	// Unbekanntes Zeug wird ignoriert.
	writeFile(t, filepath.Join(dir, "hwmon2", "fan1_input"), "1200\n")

	got := ReadTemps(dir)
	want := []Temp{
		{"coretemp Package id 0", 45},
		{"coretemp temp2", 43.5},
		{"hwmon2 temp1", 38.85},
	}
	if len(got) != len(want) {
		t.Fatalf("got %+v, want %+v", got, want)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Errorf("[%d] got %+v, want %+v", i, got[i], want[i])
		}
	}
}

func TestReadTempsNoSensorsIsEmptyList(t *testing.T) {
	for name, dir := range map[string]string{
		"leeres Verzeichnis":    t.TempDir(),
		"fehlendes Verzeichnis": filepath.Join(t.TempDir(), "gibt-es-nicht"),
	} {
		got := ReadTemps(dir)
		if got == nil || len(got) != 0 {
			t.Fatalf("%s: got %#v, want leere Liste", name, got)
		}
		b, _ := json.Marshal(got)
		if string(b) != "[]" {
			t.Errorf("%s: JSON = %s, want []", name, b)
		}
	}
}

// writeNetDev schreibt eine /proc/net/dev-Datei mit den Zählern name -> {rx, tx}.
func writeNetDev(t *testing.T, path string, ifs map[string][2]uint64) {
	t.Helper()
	var b strings.Builder
	b.WriteString("Inter-|   Receive                                                |  Transmit\n")
	b.WriteString(" face |bytes    packets errs drop fifo frame compressed multicast|bytes    packets errs drop fifo colls carrier compressed\n")
	for n, v := range ifs {
		fmt.Fprintf(&b, "%6s: %d 10 0 0 0 0 0 0 %d 10 0 0 0 0 0 0\n", n, v[0], v[1])
	}
	writeFile(t, path, b.String())
}

type fakeClock struct{ t time.Time }

func (f *fakeClock) now() time.Time { return f.t }

func newTestCollector(path string) (*NetCollector, *fakeClock) {
	clk := &fakeClock{t: time.Unix(1_000_000, 0)}
	c := NewNetCollector(path)
	c.now = clk.now
	return c, clk
}

func find(t *testing.T, n NetStats, name string) IfaceRate {
	t.Helper()
	for _, i := range n.Ifaces {
		if i.Name == name {
			return i
		}
	}
	t.Fatalf("Schnittstelle %q fehlt in %+v", name, n)
	return IfaceRate{}
}

func TestNetRates(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{
		"eth0": {1000, 2000}, "lo": {5, 5}, "veth12ab": {1, 1}, "docker0": {1, 1}, "br-abc123": {1, 1},
	})

	first := c.Sample()
	if first.RatesKnown {
		t.Fatal("erste Messung darf keine Raten behaupten")
	}
	if len(first.Ifaces) != 1 || first.Ifaces[0].Name != "eth0" {
		t.Fatalf("lo/veth*/docker*/br-* müssen fehlen: %+v", first.Ifaces)
	}
	if e := first.Ifaces[0]; e.RxRate != 0 || e.TxRate != 0 || e.RxTotal != 1000 || e.TxTotal != 2000 {
		t.Errorf("erste Messung: %+v", e)
	}

	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {6000, 12000}})
	second := c.Sample()
	if !second.RatesKnown {
		t.Fatal("zweite Messung sollte Raten haben")
	}
	if e := find(t, second, "eth0"); e.RxRate != 1000 || e.TxRate != 2000 || e.RxTotal != 6000 || e.TxTotal != 12000 {
		t.Errorf("zweite Messung: %+v", e)
	}
}

func TestNetCounterResetGivesNoNegativeOrHugeRate(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {1 << 40, 1 << 40}})
	c.Sample()

	// Schnittstelle neu gestartet: Zähler beginnen wieder bei kleinen Werten.
	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {100, 200}})
	res := c.Sample()
	if res.RatesKnown {
		t.Error("Zählerrücksprung darf nicht als bekannte Rate gelten")
	}
	e := find(t, res, "eth0")
	if e.RxRate != 0 || e.TxRate != 0 {
		t.Errorf("Rate nach Rücksprung muss 0 sein, ist %+v", e)
	}

	// Nur tx springt zurück.
	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {600, 50}})
	if c.Sample().RatesKnown {
		t.Error("tx-Rücksprung allein muss ebenfalls unbekannt sein")
	}

	// Danach läuft es mit neuer Basis normal weiter.
	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {1600, 1050}})
	res = c.Sample()
	if !res.RatesKnown {
		t.Fatal("nach dem Rücksprung sollte die nächste Messung wieder Raten liefern")
	}
	if e := find(t, res, "eth0"); e.RxRate != 200 || e.TxRate != 200 {
		t.Errorf("got %+v", e)
	}
}

func TestNetNewInterfaceMakesSampleUnknown(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {10, 10}})
	c.Sample()
	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {20, 20}, "eth1": {99, 99}})
	if c.Sample().RatesKnown {
		t.Error("neue Schnittstelle ohne Basis darf keine Rate bekommen")
	}
}

func TestNetMinIntervalReusesLastValue(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {0, 0}})
	c.Sample()
	clk.t = clk.t.Add(5 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {5000, 5000}})
	good := c.Sample()

	// 10 ms später, Zähler weiter gelaufen: kein neuer Messpunkt, kein Unsinn.
	clk.t = clk.t.Add(10 * time.Millisecond)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {5100, 5100}})
	again := c.Sample()
	if !again.RatesKnown || find(t, again, "eth0") != find(t, good, "eth0") {
		t.Errorf("erwartet letzter Wert %+v, bekam %+v", good, again)
	}

	// Die Rückgabe ist eine Kopie: Verändern wirkt nicht auf den Zustand.
	again.Ifaces[0].RxRate = 123456
	if c.Sample().Ifaces[0].RxRate == 123456 {
		t.Error("Rückgabe teilt Speicher mit dem Zustand")
	}

	// Nach Ablauf des Mindestabstands wird wieder gemessen (Basis war t+5s).
	clk.t = clk.t.Add(2 * time.Second)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {7000, 7000}})
	res := c.Sample()
	if e := find(t, res, "eth0"); e.RxRate != 1000 { // (7000-5000)/2,01 s ≈ 995
		if e.RxRate < 990 || e.RxRate > 1000 {
			t.Errorf("unerwartete Rate %v", e.RxRate)
		}
	}
}

func TestNetClockGoingBackwards(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {10, 10}})
	c.Sample()
	clk.t = clk.t.Add(-time.Hour)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {99, 99}})
	res := c.Sample()
	if res.RatesKnown || find(t, res, "eth0").RxRate != 0 {
		t.Errorf("Uhrsprung rückwärts darf keine Rate liefern: %+v", res)
	}
}

func TestNetMissingAndBrokenFiles(t *testing.T) {
	dir := t.TempDir()

	c, _ := newTestCollector(filepath.Join(dir, "gibt-es-nicht"))
	res := c.Sample()
	if res.RatesKnown || res.Ifaces == nil || len(res.Ifaces) != 0 {
		t.Errorf("fehlende Datei: %#v", res)
	}
	b, _ := json.Marshal(res)
	if string(b) != `{"rates_known":false,"ifaces":[]}` {
		t.Errorf("JSON = %s", b)
	}

	// Nur kaputte Zeilen: weder Absturz noch erfundene Schnittstelle.
	bad := filepath.Join(dir, "bad")
	writeFile(t, bad, "Müll ohne Doppelpunkt\n eth0: 1 2 3\n eth1: x 1 1 1 1 1 1 1 y 1 1 1 1 1 1 1\n: 1 2 3 4 5 6 7 8 9\n\n")
	c2, _ := newTestCollector(bad)
	res = c2.Sample()
	if res.RatesKnown || len(res.Ifaces) != 0 {
		t.Errorf("kaputte Zeilen: %+v", res)
	}

	// Gemischt: die gute Zeile überlebt, auch ohne Leerzeichen nach dem Doppelpunkt.
	mixed := filepath.Join(dir, "mixed")
	writeFile(t, mixed, "  eth0:100 1 0 0 0 0 0 0 200 1 0 0 0 0 0 0\n eth1: kaputt\n")
	c3, _ := newTestCollector(mixed)
	res = c3.Sample()
	if len(res.Ifaces) != 1 || res.Ifaces[0].RxTotal != 100 || res.Ifaces[0].TxTotal != 200 {
		t.Errorf("gemischte Datei: %+v", res)
	}
}

func TestNetFileDisappearsKeepsState(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	c, clk := newTestCollector(p)
	writeNetDev(t, p, map[string][2]uint64{"eth0": {0, 0}})
	c.Sample()
	clk.t = clk.t.Add(5 * time.Second)
	if err := os.Remove(p); err != nil {
		t.Fatal(err)
	}
	if res := c.Sample(); res.RatesKnown || len(res.Ifaces) != 0 {
		t.Errorf("verschwundene Datei: %+v", res)
	}
}

func TestNetParallel(t *testing.T) {
	p := filepath.Join(t.TempDir(), "dev")
	writeNetDev(t, p, map[string][2]uint64{"eth0": {1000, 1000}})
	c := NewNetCollector(p) // echte Uhr

	var wg sync.WaitGroup
	for i := 0; i < 50; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := 0; j < 20; j++ {
				res := c.Sample()
				for _, e := range res.Ifaces {
					if e.RxRate < 0 || e.TxRate < 0 {
						t.Errorf("negative Rate: %+v", e)
					}
					if !res.RatesKnown && (e.RxRate != 0 || e.TxRate != 0) {
						t.Errorf("Rate bei rates_known=false: %+v", e)
					}
				}
			}
		}()
	}
	wg.Wait()
}

func TestReadStatusAlwaysHasNonNilLists(t *testing.T) {
	// Read() läuft hier auf dem echten System; egal ob Sensoren da sind: nie nil, nie Fehler.
	st, err := Read()
	if err != nil {
		t.Fatal(err)
	}
	if st.Temps == nil || st.Net.Ifaces == nil {
		t.Errorf("Temps=%#v Ifaces=%#v", st.Temps, st.Net.Ifaces)
	}
}
