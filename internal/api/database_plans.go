package api

import (
	"context"
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func nextDBRun(now time.Time, clock string) int64 {
	c, err := time.Parse("15:04", clock)
	if err != nil || len(clock) != 5 {
		return 0
	}
	// Compare local calendar minutes. A missing spring minute runs at
	// the next available minute. The repeated autumn hour runs only once.
	day := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	if now.Format("15:04") >= clock {
		day = day.AddDate(0, 0, 1)
	}
	next := time.Date(day.Year(), day.Month(), day.Day(), c.Hour(), c.Minute(), 0, 0, day.Location())
	if next.Format("15:04") != clock {
		for next = day; next.Format("15:04") < clock; next = next.Add(time.Minute) {
		}
	}
	return next.Unix()
}

func planPurpose(p store.DBPlan) string {
	return "db-plan:" + p.Engine + ":" + p.Database + ":" + p.Target
}

func (s *Server) saveDatabasePlan(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.databaseArchiveReady(w, r) || !s.jobsReady(w) {
		return
	}
	var in struct {
		appdb.Name
		Target   string `json:"target"`
		Clock    string `json:"clock"`
		Revision string `json:"revision"`
		Password string `json:"password"`
		Remove   bool   `json:"remove"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if !in.Valid() {
		writeError(w, 400, "Datenbank prüfen.")
		return
	}
	p := store.DBPlan{Engine: in.Engine, Database: in.Database, Target: in.Target, Clock: in.Clock, Revision: in.Revision, Owner: u.UserID}
	action := "databases.plan.remove"
	if !in.Remove {
		action = "databases.plan.save"
		p.Next = nextDBRun(time.Now(), p.Clock)
		opts := s.cfg.Backup.Options()
		if p.Next == 0 || !backup.ValidArchivePassword(in.Password) || !opts.Available || !slices.ContainsFunc(opts.Targets, func(t backup.Target) bool { return t.Name == p.Target && t.Marked }) {
			writeError(w, 400, "Zeit, Ziel oder Archivpasswort prüfen.")
			return
		}
		if _, err := s.cfg.Store.AppDBAccess(r.Context(), p.Engine, p.Database); err != nil {
			writeError(w, 409, "Kein verwalteter Zugang.")
			return
		}
		secret, err := s.cfg.Box.Seal([]byte(in.Password), planPurpose(p))
		if err != nil {
			s.internal(w, err)
			return
		}
		p.Sealed = secret
	}
	if err := s.cfg.Store.SaveDBPlan(r.Context(), p, in.Remove); err != nil {
		if errors.Is(err, store.ErrNotFound) {
			writeError(w, 409, "Zeitplan geändert. Bitte aktualisieren.")
		} else {
			s.internal(w, err)
		}
		return
	}
	s.audit(r, u, action, p.Database, "ok", p.Engine)
	w.WriteHeader(204)
}

func (s *Server) RunDatabasePlans(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		s.runDBPlans(ctx, time.Now())
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
		}
	}
}

func (s *Server) runDBPlans(ctx context.Context, now time.Time) {
	if s.cfg.Jobs == nil || s.cfg.Backup == nil || s.cfg.Box == nil {
		return
	}
	plans, err := s.cfg.Store.DBPlans(ctx)
	if err != nil {
		s.cfg.Logger.Error("Datenbankzeitpläne nicht verfügbar")
		return
	}
	for _, p := range plans {
		if now.Unix() < p.Next {
			break
		}
		next := nextDBRun(now, p.Clock)
		if next <= now.Unix() {
			continue
		}
		if err := s.cfg.Store.SetDBRun(ctx, p, next, 0); err != nil {
			continue
		}
		claimed := p
		claimed.Next = next
		id, err := s.cfg.Jobs.SubmitFunc(ctx, "Datenbank sichern", p.Owner, func(ctx context.Context, report jobs.Report) error {
			ctx, cancel := context.WithTimeout(ctx, 6*time.Hour)
			defer cancel()
			owner, err := s.cfg.Store.UserByID(ctx, p.Owner)
			if err != nil || owner == nil || owner.Disabled || !owner.IsAdmin {
				return errors.New("Administratorrecht fehlt.")
			}
			active, err := s.cfg.Store.DBPlans(ctx)
			if err != nil || !slices.ContainsFunc(active, func(v store.DBPlan) bool { return v.Revision == p.Revision }) {
				return errors.New("Zeitplan geändert.")
			}
			pw, err := s.cfg.Box.Open(p.Sealed, planPurpose(p))
			if err != nil {
				return errors.New("Archivpasswort nicht verfügbar.")
			}
			defer clear(pw)
			return s.exportDatabase(ctx, appdb.Name{Engine: p.Engine, Database: p.Database}, p.Target, string(pw), report)
		})
		if err != nil {
			_ = s.cfg.Store.SetDBRun(ctx, claimed, p.Next, p.Last)
			continue
		}
		if s.cfg.Store.SetDBRun(ctx, claimed, next, id) != nil {
			s.cfg.Logger.Warn("Geplanter Sicherungsauftrag nicht zugeordnet", "id", id)
		}
	}
}
