package notify

import (
	"context"
	"fmt"
	"syscall"

	"github.com/gerrit117/nexos/internal/store"
)

// Schwellwerte der Platten-Prüfung in Prozent (ADR 0003). Fest im Code, damit sie getestet sind.
const (
	DiskWarnPercent = 85.0
	DiskCritPercent = 95.0
)

// statFunc liefert belegten und für Nutzer verfügbaren Platz eines Dateisystems in Bytes.
type statFunc func(path string) (used, avail uint64, err error)

func statfs(path string) (used, avail uint64, err error) {
	var fs syscall.Statfs_t
	if err := syscall.Statfs(path, &fs); err != nil {
		return 0, 0, err
	}
	bs := uint64(fs.Bsize)
	// Wie df: Anteil = belegt / (belegt + verfügbar), reservierte Blöcke zählen nicht als frei.
	return (fs.Blocks - fs.Bfree) * bs, fs.Bavail * bs, nil
}

// DiskCheck prüft die Belegung der angegebenen Pfade: Warnung ab 85 %, kritisch ab 95 %.
func DiskCheck(paths ...string) Check {
	return diskCheck(statfs, paths)
}

func diskCheck(stat statFunc, paths []string) Check {
	return Check{Prefix: "disk.full:", Run: func(ctx context.Context) ([]Finding, error) {
		var out []Finding
		for _, p := range paths {
			used, avail, err := stat(p)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", p, err)
			}
			if used+avail == 0 {
				continue
			}
			pct := 100 * float64(used) / float64(used+avail)
			var sev string
			switch {
			case pct >= DiskCritPercent:
				sev = store.SeverityCritical
			case pct >= DiskWarnPercent:
				sev = store.SeverityWarning
			default:
				continue
			}
			out = append(out, Finding{
				Key:            "disk.full:" + p,
				Severity:       sev,
				Resource:       p,
				Title:          fmt.Sprintf("Speicherplatz auf %s zu %.0f %% belegt", p, pct),
				Diagnosis:      fmt.Sprintf("Belegt: %.1f GiB, frei: %.1f GiB.", gib(used), gib(avail)),
				Recommendation: "Nicht mehr benötigte Dateien, Protokolle oder Sicherungen entfernen, bevor das System ausfällt.",
			})
		}
		return out, nil
	}}
}

func gib(b uint64) float64 { return float64(b) / (1 << 30) }

// BrokerCheck meldet den Hilfsdienst nexos-broker als nicht erreichbar, wenn ping fehlschlägt.
func BrokerCheck(ping func(ctx context.Context) error) Check {
	return Check{Prefix: "broker.down", Run: func(ctx context.Context) ([]Finding, error) {
		err := ping(ctx)
		if err == nil {
			return nil, nil
		}
		if ctx.Err() != nil {
			return nil, ctx.Err() // Abbruch beim Herunterfahren ist kein Befund
		}
		return []Finding{{
			Key:            "broker.down",
			Severity:       store.SeverityCritical,
			Resource:       "nexos-broker",
			Title:          "Hilfsdienst nexos-broker nicht erreichbar",
			Diagnosis:      "Systemaktionen wie das Neustarten von Diensten sind gerade nicht verfügbar.",
			Recommendation: "Den Dienst mit „systemctl status nexos-broker“ prüfen und bei Bedarf neu starten.",
		}}, nil
	}}
}
