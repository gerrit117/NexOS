package api

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type copySchedule struct {
	From  string
	Until string
	After time.Time
	Fill  int
}
type plannedCopy struct {
	pool.CopyStep
	Schedule copySchedule `json:"schedule"`
}

func validTiming(r store.StorageRule) bool {
	if r.Until != "" {
		_, err := time.Parse("15:04", r.Until)
		if r.At == "" || r.At == r.Until || len(r.Until) != 5 || err != nil {
			return false
		}
	}
	if r.At != "" {
		_, err := time.Parse("15:04", r.At)
		return len(r.At) == 5 && err == nil && r.Hours == 0 && r.Fill == 0
	}
	return r.Hours >= 0 && r.Hours <= 8760 && r.Fill >= 0 && r.Fill <= 100 && (r.Fill == 0 || r.Hours == 0)
}

func timing(rule store.StorageRule, now, modified time.Time) (copySchedule, string) {
	if rule.Until != "" {
		return copySchedule{From: rule.At, Until: rule.Until}, "Startfenster · " + rule.At + "–" + rule.Until + " Uhr (Serverzeit)"
	}
	if rule.Fill > 0 {
		return copySchedule{Fill: rule.Fill}, fmt.Sprintf("Geplant · Quelle ab %d %% belegt", rule.Fill)
	}
	after := modified.Add(time.Duration(rule.Hours) * time.Hour).In(now.Location())
	if rule.At != "" {
		clock, _ := time.Parse("15:04", rule.At)
		after = time.Date(now.Year(), now.Month(), now.Day(), clock.Hour(), clock.Minute(), 0, 0, now.Location())
		if after.Before(now.Truncate(time.Minute)) {
			after = after.AddDate(0, 0, 1)
		}
	}
	return copySchedule{After: after}, "Geplant · " + after.Format("02.01.2006 15:04 MST")
}

func (s *Server) scheduleRule(w http.ResponseWriter, r *http.Request, u *rbac.Subject, q pool.CopyRequest, rule store.StorageRule, in ruleRequest) {
	schedule, msg := timing(rule, time.Now(), in.Modified)
	req := plannedCopy{pool.CopyStep{CopyRequest: q, Session: rand.Text(), Prepare: true}, schedule}
	data, err := json.Marshal(req)
	if err != nil {
		s.internal(w, err)
		return
	}
	id, err := s.cfg.Store.ScheduleCopy(r.Context(), u.UserID, data, msg, q.Move)
	if err != nil {
		s.internal(w, err)
		return
	}
	s.cfg.Jobs.Changed(id)
	s.audit(r, u, "storage.rules.schedule", strconv.FormatInt(id, 10), "ok", in.Category)
	writeJSON(w, 202, map[string]int64{"id": id})
}

func targetSpace(q pool.CopyRequest, pools []pool.Status) bool {
	for _, p := range pools {
		for _, d := range p.Filesystems {
			if d.ID == q.Target {
				reserve := uint64(q.ReserveMiB) << 20
				return d.Available >= reserve && uint64(q.ExpectedSize) <= d.Available-reserve
			}
		}
	}
	return false
}

func (s copySchedule) due(now time.Time) bool {
	if now.Before(s.After) {
		return false
	}
	if s.Until == "" {
		return true
	}
	clock := now.Format("15:04")
	if s.From < s.Until {
		return clock >= s.From && clock < s.Until
	}
	return clock >= s.From || clock < s.Until
}

func (q plannedCopy) ready(now time.Time, pools []pool.Status) bool {
	if !q.Schedule.due(now) || !targetSpace(q.CopyRequest, pools) || !ruleSharesReady(store.StorageRule{Source: q.Source, Target: q.Target}, pools) {
		return false
	}
	if q.Schedule.Fill == 0 {
		return true
	}
	for _, p := range pools {
		for _, d := range p.Filesystems {
			if d.ID == q.Source {
				return d.Used > 0 && 100*float64(d.Used) >= float64(q.Schedule.Fill)*(float64(d.Used)+float64(d.Available))
			}
		}
	}
	return false
}

func (s *Server) RunStorageRules(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case now := <-ticker.C:
			s.runWaitingCopies(ctx, now)
		}
	}
}

type dueCopy struct {
	row     store.WaitingCopy
	request plannedCopy
	owner   *rbac.Subject
}

// Keep the oldest pool first and preserve queue order within each pool.
func byTargetPool(due []dueCopy, pools []pool.Status) [][]dueCopy {
	targets := map[string]string{}
	for _, p := range pools {
		for _, d := range p.Filesystems {
			targets[d.ID] = p.GUID
		}
	}
	index := map[string]int{}
	var groups [][]dueCopy
	for _, item := range due {
		key := targets[item.request.Target]
		i, ok := index[key]
		if !ok {
			i = len(groups)
			index[key] = i
			groups = append(groups, nil)
		}
		groups[i] = append(groups[i], item)
	}
	return groups
}

func (s *Server) runWaitingCopies(ctx context.Context, now time.Time) {
	list, err := s.cfg.Store.WaitingCopies(ctx)
	if err != nil || len(list) == 0 {
		return
	}
	roles, err := s.cfg.Store.StorageRoles(ctx)
	if err != nil {
		return
	}
	var pools []pool.Status
	loaded := false
	var due []dueCopy
	for _, row := range list {
		var q plannedCopy
		if json.Unmarshal(row.Request, &q) != nil || !q.Valid() || q.Move && !q.HoldSource || q.Released || q.WaitingRelease || !q.Prepare || q.ExpectedModified == "" || !q.Schedule.due(now) {
			continue
		}
		user, err := s.cfg.Store.UserByID(ctx, row.User)
		if err != nil || user == nil || user.Disabled || !user.IsAdmin {
			continue
		}
		sub := &rbac.Subject{UserID: user.ID, Username: user.Username, IsAdmin: true}
		if !loaded {
			client := brokerclient.Client{Socket: pool.Socket, Timeout: 6 * time.Second}
			if client.Call(ctx, "storage.list", user.ID, user.Username, nil, &pools) != nil {
				return
			}
			loaded = true
		}
		poolReserve(&q.CopyRequest, pools, roles)
		if !q.ready(now, pools) {
			continue
		}
		due = append(due, dueCopy{row, q, sub})
	}
	for _, group := range byTargetPool(due, pools) {
		var claimed uint64
		for _, item := range group {
			row, q, sub := item.row, item.request, item.owner
			// Count each planned byte once per pool in this dispatch round.
			check := q.CopyRequest
			if claimed > uint64(math.MaxInt64-q.ExpectedSize) {
				continue
			}
			check.ExpectedSize += int64(claimed)
			if !targetSpace(check, pools) {
				continue
			}
			// Drop the schedule atomically with the transition to queued. Only one
			// browser or scheduler can claim the original paused request.
			updated, err := json.Marshal(q.CopyStep)
			if err != nil {
				continue
			}
			work := copyWork(s.cfg.Store, row.ID, q.CopyStep, brokerStep(sub))
			if s.cfg.Jobs.ResolveCopy(ctx, row.ID, work, row.Request, updated) != nil {
				continue
			}
			claimed += uint64(q.ExpectedSize)
		}
	}
}
