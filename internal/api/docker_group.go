package api

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
)

func (s *Server) handleDockerGroup(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	c := *s.cfg.Broker
	c.Timeout = 65 * time.Second
	var rules di.Rules
	var save *di.Rules
	if r.Method == "PUT" {
		save = &di.Rules{}
		if !readJSON(w, r, save) {
			return
		}
		if e := save.Validate(); e != nil {
			writeError(w, 400, e.Error())
			return
		}
		if !s.dockerMu.TryLock() {
			writeError(w, 409, "Eine Docker-Aktion läuft.")
			return
		}
		defer s.dockerMu.Unlock()
	}
	if e := c.Call(r.Context(), "docker.rules", sub.UserID, sub.Username, map[string]any{"save": save}, &rules); e != nil {
		writeError(w, 409, e.Error())
		return
	}
	if save != nil {
		s.audit(r, sub, "docker.rules", "docker", "ok", fmt.Sprint(rules.Revision))
	}
	if r.Method != "POST" {
		writeJSON(w, 200, rules)
		return
	}
	var g di.Group
	if !readJSON(w, r, &g) {
		return
	}
	plan, e := g.Plan(rules)
	if e != nil {
		writeError(w, 400, e.Error())
		return
	}
	if s.cfg.Jobs == nil {
		writeError(w, 503, "Aufträge nicht verfügbar.")
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), dockerJob+groupTitles[g.Action], sub.UserID, func(ctx context.Context, report jobs.Report) error {
		if !s.dockerMu.TryLock() {
			return errors.New("Eine Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		var latest di.Rules
		if e := c.Call(ctx, "docker.rules", sub.UserID, sub.Username, struct{}{}, &latest); e != nil || latest.Revision != g.Revision {
			return errors.New("Startregeln erneut prüfen.")
		}
		return s.runSteps(ctx, r, sub, plan, g.Action, len(g.Members), report, false)

	})
	if e != nil {
		writeError(w, 503, "Auftrag nicht angenommen.")
		return
	}
	writeJSON(w, 202, map[string]int64{"id": id})
}

var groupTitles = map[string]string{"start": "Starten", "stop": "Stoppen", "restart": "Neu starten"}

func (s *Server) runSteps(ctx context.Context, r *http.Request, sub *rbac.Subject, plan []di.Command, action string, count int, report jobs.Report, scheduled bool) error {
	c := *s.cfg.Broker
	c.Timeout = 65 * time.Second
	var done, failed []string
	stopped := map[string]bool{}
	for i, q := range plan {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		var current *rbac.Subject
		var e error
		if scheduled {
			current, e = s.userSubject(ctx, sub.UserID)
		} else {
			current, e = s.subject(r.WithContext(ctx))
		}
		if e != nil || current.UserID != sub.UserID || !s.dockerReady(current) {
			return errors.New("Berechtigung abgelaufen.")
		}
		if action == "restart" && q.Action == "start" && !stopped[q.ID] {
			continue
		}
		label := groupTitles[q.Action] + " · " + q.Name
		report(i*100/len(plan), fmt.Sprintf("%d/%d · %s", i+1, len(plan), label))
		result := "ok"
		if e = c.Call(ctx, "docker.lifecycle", sub.UserID, sub.Username, q, nil); e != nil {
			result = "fehler"
			failed = append(failed, label+" – "+e.Error())
		} else if action == "restart" && q.Action == "stop" {
			stopped[q.ID] = true
		} else {
			done = append(done, q.Name)
		}
		s.audit(r, sub, "docker.group."+q.Action, q.Name, result, q.ID[:12])
	}
	report(100, fmt.Sprintf("%d von %d erfolgreich · %s", len(done), count, strings.Join(done, ", ")))
	if len(failed) > 0 {
		return errors.New(strings.Join(failed, " · "))
	}
	return nil
}
