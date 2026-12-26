package api

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"slices"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func timerPlan(spec store.TimerSpec, states map[string]string, rules di.Rules) ([]di.Command, int, error) {
	bad := errors.New("Zeitplan ungültig.")
	clock, e := time.Parse("15:04", spec.Clock)
	if e != nil || clock.Format("15:04") != spec.Clock || len(spec.Days) < 1 || len(spec.Days) > 7 || len(spec.Targets) < 1 || len(spec.Targets) > 100 || groupTitles[spec.Action] == "" {
		return nil, 0, bad
	}
	for i, d := range spec.Days {
		if d < 0 || d > 6 || slices.Contains(spec.Days[:i], d) {
			return nil, 0, bad
		}
	}
	seen := map[string]bool{}
	g := di.Group{Action: spec.Action, Revision: rules.Revision}
	for _, target := range spec.Targets {
		if seen[target.Name] || seen["/"+target.ID] {
			return nil, 0, bad
		}
		seen[target.Name] = true
		seen["/"+target.ID] = true
		state := states[target.ID+"/"+target.Name]
		if state == "" {
			return nil, 0, errors.New("Container fehlt oder wurde ersetzt. Zeitplan neu anlegen.")
		}
		if state != "running" && state != "created" && state != "exited" {
			return nil, 0, errors.New("Container derzeit nicht bereit.")
		}
		if (state == "running") == (spec.Action == "start") {
			continue
		}
		g.Members = append(g.Members, di.Command{ID: target.ID, Name: target.Name, State: state, Confirm: target.Name, Action: spec.Action})
	}
	if len(g.Members) == 0 {
		return nil, 0, nil
	}
	plan, e := g.Plan(rules)
	return plan, len(g.Members), e
}
func (s *Server) timerStates(ctx context.Context, u *rbac.Subject) (map[string]string, error) {
	var cs []struct{ ID, Name, State string }
	if e := s.cfg.Broker.Call(ctx, "docker.managed", u.UserID, u.Username, struct{}{}, &cs); e != nil {
		return nil, e
	}
	states := map[string]string{}
	for _, c := range cs {
		states[c.ID+"/"+c.Name] = c.State
	}
	return states, nil
}
func (s *Server) handleDockerTimers(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.dockerReady(u) || s.cfg.Broker == nil || s.cfg.Jobs == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	ctx := r.Context()
	w.Header().Set("Cache-Control", "no-store")
	var err error
	action := ""
	switch r.Method {
	case "POST":
		var input struct {
			store.TimerSpec
			Replace int64 `json:"replace"`
		}
		if !readJSON(w, r, &input) {
			return
		}
		spec := input.TimerSpec
		states, e := s.timerStates(ctx, u)
		if e != nil {
			writeError(w, 409, e.Error())
			return
		}
		if _, _, e = timerPlan(spec, states, di.Rules{}); e != nil {
			writeError(w, 400, e.Error())
			return
		}
		err = s.cfg.Store.SaveTimer(ctx, u.UserID, spec, input.Replace)
		action = spec.Action + " " + spec.Clock
	case "PUT":
		var q struct {
			ID      int64 `json:"id"`
			Enabled *bool `json:"enabled"`
			Remove  bool  `json:"remove"`
		}
		if !readJSON(w, r, &q) {
			return
		}
		if q.ID <= 0 || q.Remove != (q.Enabled == nil) {
			writeError(w, 400, "Aktion fehlt.")
			return
		}
		err = s.cfg.Store.ChangeTimer(ctx, q.ID, q.Enabled)
		action = fmt.Sprintf("Entfernt #%d", q.ID)
		if q.Enabled != nil {
			action = fmt.Sprintf("#%d aktiv=%t", q.ID, *q.Enabled)
		}
	}
	if err != nil {
		writeError(w, 409, "Zeitplan geändert oder Limit von 64 Einträgen erreicht.")
		return
	}
	if action != "" {
		s.audit(r, u, "docker.timer", "docker", "ok", action)
	}
	all, e := s.cfg.Store.DockerTimers(ctx)
	if e != nil {
		writeError(w, 500, "Zeitpläne nicht lesbar.")
		return
	}
	writeJSON(w, 200, map[string]any{"timers": all, "zone": time.Now().Format("MST")})
}

func (s *Server) RunDockerTimers(ctx context.Context) {
	tick := time.NewTicker(10 * time.Second)
	defer tick.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case now := <-tick.C:
			s.tickDockerTimers(ctx, now)
		}
	}
}
func (s *Server) tickDockerTimers(ctx context.Context, now time.Time) {
	if s.cfg.Jobs == nil || s.cfg.Broker == nil {
		return
	}
	all, e := s.cfg.Store.DockerTimers(ctx)
	if e != nil {
		s.cfg.Logger.Error("Docker-Zeitpläne nicht lesbar")
		return
	}
	day := now.Format(time.DateOnly)
	for _, t := range all {
		if !t.Enabled || t.Clock != now.Format("15:04") || !slices.Contains(t.Days, int(now.Weekday())) || t.Last >= day {
			continue
		}
		ok, e := s.cfg.Store.ClaimTimer(ctx, t.ID, day)
		if e != nil || !ok {
			continue
		}
		_, e = s.cfg.Jobs.SubmitFunc(ctx, fmt.Sprintf("%sZeitplan #%d · %s", dockerJob, t.ID, groupTitles[t.Action]), t.Owner, func(ctx context.Context, report jobs.Report) error {
			for !s.dockerMu.TryLock() {
				select {
				case <-ctx.Done():
					return ctx.Err()
				case <-time.After(500 * time.Millisecond):
				}
				if time.Since(now) > time.Minute {
					return errors.New("Docker war zur geplanten Zeit belegt.")
				}
			}
			defer s.dockerMu.Unlock()
			if ctx.Err() != nil {
				return ctx.Err()
			}
			if time.Since(now) > time.Minute {
				return errors.New("Zeitfenster abgelaufen.")
			}
			current, e := s.cfg.Store.DockerTimers(ctx)
			if e != nil || !slices.ContainsFunc(current, func(v store.DockerTimer) bool { return v.ID == t.ID && v.Enabled && v.Last == day }) {
				return errors.New("Zeitplan nicht mehr aktiv.")
			}
			u, e := s.userSubject(ctx, t.Owner)
			if e != nil || !s.dockerReady(u) {
				return errors.New("Docker oder Berechtigung nicht mehr aktiv.")
			}
			states, e := s.timerStates(ctx, u)
			if e != nil {
				return e
			}
			var rules di.Rules
			if e = s.cfg.Broker.Call(ctx, "docker.rules", u.UserID, u.Username, struct{}{}, &rules); e != nil {
				return e
			}
			plan, count, e := timerPlan(t.TimerSpec, states, rules)
			if e != nil {
				return e
			}
			if count == 0 {
				report(100, "Zielzustand bereits erreicht.")
				return nil
			}
			r := (&http.Request{RemoteAddr: "NexOS"}).WithContext(ctx)
			return s.runSteps(ctx, r, u, plan, t.Action, count, report, true)
		})
		if e != nil {
			s.cfg.Logger.Error("Docker-Zeitplan nicht eingereiht", "id", t.ID)
		}
	}
}
