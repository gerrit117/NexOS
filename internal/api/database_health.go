package api

import (
	"context"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/store"
)

type dbPlanStatus struct {
	store.DBPlan
	Warning string `json:"warning,omitempty"`
}

func assessDBPlans(plans []store.DBPlan, opts backup.Options, now time.Time) []dbPlanStatus {
	targets := map[string]bool{}
	for _, t := range opts.Targets {
		if t.Marked {
			targets[t.Name] = true
		}
	}
	statuses := make([]dbPlanStatus, 0, len(plans))
	for _, p := range plans {
		status := dbPlanStatus{DBPlan: p}
		switch {
		case !opts.Available:
			status.Warning = "Restic nicht verfügbar"
		case !targets[p.Target]:
			status.Warning = "Sicherungsziel fehlt"
		case p.Next <= now.Add(-time.Hour).Unix():
			status.Warning = "Datenbanksicherung überfällig"
		case p.LastState == store.JobFailed:
			status.Warning = "Datenbanksicherung fehlgeschlagen"
		case p.LastState == store.JobCanceled:
			status.Warning = "Datenbanksicherung abgebrochen"
		}
		statuses = append(statuses, status)
	}
	return statuses
}

func (s *Server) dbPlanFindings(ctx context.Context) ([]notify.Finding, error) {
	plans, err := s.cfg.Store.DBPlans(ctx)
	if err != nil || len(plans) == 0 || s.cfg.Backup == nil {
		return nil, err
	}
	// NotificationsRead does not imply database administration.
	for _, p := range assessDBPlans(plans, s.cfg.Backup.Options(), time.Now()) {
		if p.Warning != "" {
			return []notify.Finding{{Key: "databases.plan.warning", Resource: "Datenbanken", Severity: store.SeverityWarning, Title: "Datenbanksicherung prüfen", Diagnosis: "Mindestens ein Zeitplan meldet ein Problem.", Recommendation: "Unter Datenbanken die Zeitpläne prüfen."}}, nil
		}
	}
	return nil, nil
}
