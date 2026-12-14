package notify

import (
	"context"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/store"
)

const (
	// jobKeyPrefix: Schlüssel der Meldungen zu fehlgeschlagenen Aufträgen (ADR 0003).
	jobKeyPrefix = "job.failed:"
	// reconcileBatch: so viele Aufträge verarbeitet der Abgleich je Datenbankabfrage.
	reconcileBatch = 200
)

// jobFailedFinding beschreibt die Meldung zu einem fehlgeschlagenen Auftrag.
func jobFailedFinding(j store.Job) Finding {
	diag := j.Error
	if diag == "" {
		diag = j.Message
	}
	if diag == "" {
		diag = "keine Angabe"
	}
	return Finding{
		Key:            jobKeyPrefix + strconv.FormatInt(j.ID, 10),
		Severity:       store.SeverityWarning,
		Resource:       "Auftrag " + j.Kind,
		Title:          "Auftrag fehlgeschlagen: " + j.Kind,
		Diagnosis:      diag,
		Recommendation: "Die Auftragsliste prüfen und den Auftrag bei Bedarf erneut starten.",
	}
}

// raiseJobFailure legt die Meldung zu einem fehlgeschlagenen Auftrag höchstens einmal an.
// Existiert zum Schlüssel schon eine Meldung (auch behobene oder bestätigte), passiert nichts:
// kein zweiter Eintrag, kein höherer Zähler. Gemeinsamer Weg für WatchJobs und den Abgleich.
// created ist true, wenn die Meldung neu entstanden ist.
func (s *Service) raiseJobFailure(ctx context.Context, j store.Job) (created bool, err error) {
	f := jobFailedFinding(j)
	s.jobMu.Lock()
	defer s.jobMu.Unlock()
	n, created, err := s.st.RaiseNotificationIfAbsent(ctx, store.NewNotification{
		Key: f.Key, Severity: f.Severity, Resource: f.Resource, Title: f.Title,
		Diagnosis: f.Diagnosis, Recommendation: f.Recommendation, Once: true,
	})
	if err != nil {
		return false, err
	}
	if created {
		s.publish(n)
	}
	return created, nil
}

// reconcileJobs gleicht die Auftragstabelle mit den Meldungen ab: Zu jedem fehlgeschlagenen
// Auftrag ohne Meldung entsteht genau eine Warnung. Das fängt Ereignisse ab, die der Runner
// für langsame Zuhörer verwirft, und Aufträge, die RecoverJobs beim Start als fehlgeschlagen
// markiert. Aufträge, die vor now-Retention endeten, bekommen keine Meldung: Eine Meldung
// dazu wäre schon wieder gelöscht und würde sonst bei jedem Lauf neu entstehen.
// Mehrfache Läufe sind harmlos. Liefert die Zahl neu angelegter Meldungen.
func (s *Service) reconcileJobs(ctx context.Context, now time.Time) (int, error) {
	created := 0
	for {
		if err := ctx.Err(); err != nil {
			return created, err
		}
		list, err := s.st.FailedJobsWithoutNotification(ctx, now.Add(-Retention), jobKeyPrefix, reconcileBatch)
		if err != nil {
			return created, err
		}
		for _, j := range list {
			ok, err := s.raiseJobFailure(ctx, j)
			if err != nil {
				return created, err
			}
			if ok {
				created++
			}
		}
		if len(list) < reconcileBatch {
			return created, nil
		}
	}
}

// WatchJobs meldet fehlgeschlagene Aufträge einmalig (job.failed:<id>, Warnung). Die Meldung
// verschwindet nicht von selbst und wird bestätigt. Endet, wenn ctx endet oder events geschlossen wird.
// Der Läufer verwirft Ereignisse für langsame Zuhörer; solche Fehlschläge und von RecoverJobs
// markierte Aufträge holt der Abgleich in Sweep nach. Beide Wege legen jede Meldung höchstens einmal an.
func (s *Service) WatchJobs(ctx context.Context, events <-chan jobs.Event) {
	for {
		select {
		case <-ctx.Done():
			return
		case ev, ok := <-events:
			if !ok {
				return
			}
			j := ev.Job
			if j.State != store.JobFailed {
				continue
			}
			if _, err := s.raiseJobFailure(ctx, j); err != nil && ctx.Err() == nil {
				s.log.Warn("meldung nicht gespeichert", "key", jobKeyPrefix+strconv.FormatInt(j.ID, 10), "fehler", err)
			}
		}
	}
}
