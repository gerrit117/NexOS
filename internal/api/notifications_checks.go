package api

import (
	"context"
	"errors"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"time"

	"github.com/gerrit117/nexos/internal/fritzbox"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/store"
)

// NotifyChecks liefert die Prüfungen der Benachrichtigungszentrale (ADR 0003, Abschnitt 3).
// Der Aufrufer meldet sie beim notify.Service an.
func (s *Server) NotifyChecks() []notify.Check {
	checks := []notify.Check{notify.DiskCheck("/")}
	if s.cfg.Broker != nil {
		checks = append(checks, notify.Check{Prefix: "zfs.", Run: s.protectionFindings})
		checks = append(checks, notify.BrokerCheck(func(ctx context.Context) error {
			ctx, cancel := context.WithTimeout(ctx, 2*time.Second)
			defer cancel()
			return s.cfg.Broker.Call(ctx, "broker.ping", 0, "", nil, nil)
		}))
	}
	checks = append(checks, notify.Check{Prefix: "fritzbox.", Run: s.checkFritzbox})
	checks = append(checks, notify.Check{Prefix: "docker.update.", Run: s.dockerFindings})
	checks = append(checks, notify.Check{Prefix: "smart.", Run: s.smartFindings})
	checks = append(checks, notify.Check{Prefix: "docker.appplan.", Run: s.planFindings})
	checks = append(checks, notify.Check{Prefix: "databases.plan.", Run: s.dbPlanFindings})
	return checks
}

// checkFritzbox fragt die FRITZ!Box ab. Ohne eingerichtete Box gibt es keine Befunde. Kann die
// gespeicherte Anbindung nicht gelesen werden, ist der Stand unbekannt (Fehler, keine Meldung).
func (s *Server) checkFritzbox(ctx context.Context) ([]notify.Finding, error) {
	c, err := s.fritzClient(ctx)
	if errors.Is(err, errNoFritzbox) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	cctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	_, err = c.Status(cctx)
	switch {
	case err == nil:
		return nil, nil
	case ctx.Err() != nil:
		return nil, ctx.Err()
	case errors.Is(err, fritzbox.ErrPin):
		return []notify.Finding{{
			Key: "fritzbox.cert", Severity: store.SeverityCritical, Resource: "FRITZ!Box",
			Title:          "FRITZ!Box: Zertifikat geändert",
			Diagnosis:      fritzbox.ErrPin.Error() + ". Das kann ein Angriff im Netzwerk sein oder ein Zurücksetzen der Box.",
			Recommendation: "Prüfen, ob die Box zurückgesetzt oder ersetzt wurde. Nur dann die Anbindung unter „FRITZ!Box“ neu einrichten.",
		}}, nil
	case errors.Is(err, fritzbox.ErrAuth):
		return []notify.Finding{{
			Key: "fritzbox.auth", Severity: store.SeverityWarning, Resource: "FRITZ!Box",
			Title:          "FRITZ!Box: Anmeldung abgelehnt",
			Diagnosis:      fritzbox.ErrAuth.Error() + ".",
			Recommendation: "Benutzername und Kennwort der Anbindung prüfen und neu speichern.",
		}}, nil
	default:
		s.logFritzOnce(err)
		return []notify.Finding{{
			Key: "fritzbox.unreachable", Severity: store.SeverityWarning, Resource: "FRITZ!Box",
			Title:          "FRITZ!Box nicht erreichbar",
			Diagnosis:      fritzMsg(err) + ".",
			Recommendation: "Stromversorgung und Netzwerkverbindung der Box prüfen.",
		}}, nil
	}
}

func (s *Server) protectionFindings(ctx context.Context) ([]notify.Finding, error) {
	client := brokerclient.Client{Socket: pool.Socket, Timeout: 4 * time.Second}
	var a pool.ProtectionAlerts
	if e := client.Call(ctx, "storage.alerts", 0, "", nil, &a); e != nil {
		return nil, e
	}
	return protectionWarnings(a), nil
}
func protectionWarnings(a pool.ProtectionAlerts) []notify.Finding {
	var out []notify.Finding
	if a.Schedule {
		out = append(out, notify.Finding{Key: "zfs.schedule", Resource: "ZFS", Severity: store.SeverityWarning, Title: "ZFS-Zeitplan prüfen", Diagnosis: "Ein Speicherauftrag ist fehlgeschlagen oder überfällig.", Recommendation: "Unter Speicher die Poolverfügbarkeit und die Zeitpläne prüfen."})
	}
	if a.Scrub {
		out = append(out, notify.Finding{Key: "zfs.scrub", Resource: "ZFS", Severity: store.SeverityCritical, Title: "ZFS-Prüfung unvollständig oder fehlerhaft", Diagnosis: "Ein Scrub meldet Fehler oder wurde abgebrochen.", Recommendation: "Poolstatus und Datensicherung prüfen."})
	} else if a.Unknown {
		out = append(out, notify.Finding{Key: "zfs.scrub", Preserve: true})
	}
	return out
}
