package sysinfo

import (
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	hwmonDir   = "/sys/class/hwmon"
	netDevPath = "/proc/net/dev"

	// minSampleInterval ist der Mindestabstand zweier Messpunkte für die
	// Netzwerkraten. Kürzere Abstände liefern den letzten Wert erneut,
	// damit parallele Aufrufe keine Unsinnsraten erzeugen.
	minSampleInterval = time.Second
)

// Temp ist ein Temperatursensor aus /sys/class/hwmon.
type Temp struct {
	Name    string  `json:"name"`
	Celsius float64 `json:"celsius"`
}

// IfaceRate sind Raten (Byte/s) und Zählerstände (Byte) einer Netzwerkschnittstelle.
type IfaceRate struct {
	Name    string  `json:"name"`
	RxRate  float64 `json:"rx_rate"`
	TxRate  float64 `json:"tx_rate"`
	RxTotal uint64  `json:"rx_total"`
	TxTotal uint64  `json:"tx_total"`
}

// NetStats fasst die Schnittstellen zusammen. RatesKnown ist false, solange
// keine gültige Differenz zweier Messungen vorliegt; die Raten sind dann 0
// und dürfen nicht als Messwert angezeigt werden.
type NetStats struct {
	RatesKnown bool        `json:"rates_known"`
	Ifaces     []IfaceRate `json:"ifaces"`
}

// ReadTemps liest alle Temperatursensoren unter dir (normalerweise
// /sys/class/hwmon). Fehlende Dateien oder kaputte Werte werden übersprungen.
// Das Ergebnis ist nie nil.
func ReadTemps(dir string) []Temp {
	out := []Temp{}
	chips, err := filepath.Glob(filepath.Join(dir, "hwmon*"))
	if err != nil {
		return out
	}
	sort.Strings(chips)
	for _, chip := range chips {
		chipName := strings.TrimSpace(readFile(filepath.Join(chip, "name")))
		if chipName == "" {
			chipName = filepath.Base(chip)
		}
		inputs, _ := filepath.Glob(filepath.Join(chip, "temp*_input"))
		sort.Strings(inputs)
		for _, in := range inputs {
			idx := strings.TrimSuffix(strings.TrimPrefix(filepath.Base(in), "temp"), "_input")
			if idx == "" {
				continue
			}
			raw, err := os.ReadFile(in)
			if err != nil {
				continue // Sensor nicht lesbar: nicht verfügbar, kein Wert erfinden
			}
			milli, err := strconv.ParseInt(strings.TrimSpace(string(raw)), 10, 64)
			if err != nil || milli < -273150 || milli > 1000000 {
				continue
			}
			label := strings.TrimSpace(readFile(filepath.Join(chip, "temp"+idx+"_label")))
			if label == "" {
				label = "temp" + idx
			}
			out = append(out, Temp{Name: chipName + " " + label, Celsius: float64(milli) / 1000})
		}
	}
	return out
}

type counters struct{ rx, tx uint64 }

func skipIface(name string) bool {
	return name == "" || name == "lo" ||
		strings.HasPrefix(name, "veth") ||
		strings.HasPrefix(name, "docker") ||
		strings.HasPrefix(name, "br-")
}

// parseNetDev liest das Format von /proc/net/dev. Kaputte Zeilen werden übersprungen.
func parseNetDev(data string) ([]string, map[string]counters) {
	m := map[string]counters{}
	var names []string
	for _, line := range strings.Split(data, "\n") {
		name, rest, ok := strings.Cut(line, ":")
		if !ok {
			continue
		}
		name = strings.TrimSpace(name)
		if skipIface(name) {
			continue
		}
		f := strings.Fields(rest)
		if len(f) < 9 {
			continue
		}
		rx, err1 := strconv.ParseUint(f[0], 10, 64)
		tx, err2 := strconv.ParseUint(f[8], 10, 64)
		if err1 != nil || err2 != nil {
			continue
		}
		if _, dup := m[name]; !dup {
			names = append(names, name)
		}
		m[name] = counters{rx, tx}
	}
	sort.Strings(names)
	return names, m
}

// NetCollector bildet Netzwerkraten aus der Differenz zweier Messungen.
// Er ist für parallele Aufrufe gedacht.
type NetCollector struct {
	path string
	now  func() time.Time

	mu       sync.Mutex
	havePrev bool
	prevAt   time.Time
	prev     map[string]counters
	last     NetStats
}

// NewNetCollector liest von path (normalerweise /proc/net/dev).
func NewNetCollector(path string) *NetCollector {
	return &NetCollector{path: path, now: time.Now}
}

var defaultNet = NewNetCollector(netDevPath)

func cloneNet(n NetStats) NetStats {
	n.Ifaces = append([]IfaceRate{}, n.Ifaces...)
	return n
}

// Sample liefert den aktuellen Stand. Beim ersten Aufruf, bei einem
// Zählerrücksprung, bei neuen Schnittstellen oder rückwärts laufender Uhr ist
// RatesKnown false und alle Raten sind 0. Ist die Datei nicht lesbar oder
// enthält sie keine Schnittstelle, ist das Ergebnis leer (RatesKnown false).
func (c *NetCollector) Sample() NetStats {
	c.mu.Lock()
	defer c.mu.Unlock()

	now := c.now()
	if c.havePrev {
		if d := now.Sub(c.prevAt); d >= 0 && d < minSampleInterval {
			return cloneNet(c.last)
		}
	}
	raw, err := os.ReadFile(c.path)
	if err != nil {
		return NetStats{Ifaces: []IfaceRate{}}
	}
	names, cur := parseNetDev(string(raw))
	if len(names) == 0 {
		return NetStats{Ifaces: []IfaceRate{}}
	}

	dt := now.Sub(c.prevAt).Seconds()
	known := c.havePrev && dt > 0
	if known {
		for _, n := range names {
			p, ok := c.prev[n]
			if !ok || cur[n].rx < p.rx || cur[n].tx < p.tx {
				known = false // neue Schnittstelle oder Zählerrücksprung
				break
			}
		}
	}

	res := NetStats{RatesKnown: known, Ifaces: make([]IfaceRate, 0, len(names))}
	for _, n := range names {
		cu := cur[n]
		r := IfaceRate{Name: n, RxTotal: cu.rx, TxTotal: cu.tx}
		if known {
			p := c.prev[n]
			r.RxRate = float64(cu.rx-p.rx) / dt
			r.TxRate = float64(cu.tx-p.tx) / dt
		}
		res.Ifaces = append(res.Ifaces, r)
	}

	c.prev, c.prevAt, c.havePrev, c.last = cur, now, true, res
	return cloneNet(res)
}
