package api

import (
	"net/http"
	"path"
	"slices"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type ruleRequest struct {
	Modified time.Time          `json:"modified"`
	Size     int64              `json:"size"`
	Revision *int64             `json:"revision"`
	Category string             `json:"category"`
	Rule     *store.StorageRule `json:"rule"`
	Remove   bool               `json:"remove"`
	Source   string             `json:"source"`
	Path     string             `json:"path"`
}

func ruleCopy(rule store.StorageRule, file string) (pool.CopyRequest, bool) {
	validateOnly := file == ""
	if validateOnly {
		file = "sample"
	}
	q := pool.CopyRequest{Move: rule.Release, HoldSource: rule.Release, Verify: true, ReserveMiB: rule.ReserveMiB, Source: rule.Source, Target: rule.Target, Conflict: rule.Conflict, Path: file, To: path.Base(file)}
	if rule.RateMiB < 0 || rule.RateMiB > 4096 || !validTiming(rule) || q.Source == q.Target || !q.Valid() || !slices.Contains([]string{"ask", "keep", "skip"}, q.Conflict) || len(rule.Exclude) > 32 {
		return q, false
	}
	for _, pattern := range rule.Exclude {
		if pattern == "" || len(pattern) > 100 || strings.ContainsAny(pattern, "/\\\n\r\x00") {
			return q, false
		}
		for _, part := range strings.Split(file, "/") {
			match, err := path.Match(strings.ToLower(pattern), strings.ToLower(part))
			if err != nil || match && !validateOnly {
				return q, false
			}
		}
	}
	return q, true
}

// The target dataset can report less free space than the pool (quota).
// Applying the larger floor here intentionally errs on the side of waiting.
func poolReserve(q *pool.CopyRequest, pools []pool.Status, roles store.StorageRoles) {
	for _, p := range pools {
		for _, d := range p.Filesystems {
			if d.ID == q.Target && p.GUID != "" {
				q.ReserveMiB = max(q.ReserveMiB, roles.Assignments["pool:"+p.GUID].ReserveMiB)
				return
			}
		}
	}
}

func ruleSharesReady(rule store.StorageRule, pools []pool.Status) bool {
	for _, id := range []string{rule.Source, rule.Target} {
		found := false
		for _, p := range pools {
			for _, d := range p.Filesystems {
				if d.ID != id {
					continue
				}
				if found || p.Health != "ONLINE" || p.ReadOnly || d.Folder == nil || d.Folder.ID != id || !d.Mounted || d.KeyState == "unavailable" || d.ReadOnly || pool.EngineDataset(p.Name, d.Name) {
					return false
				}
				found = true
			}
		}
		if !found {
			return false
		}
	}
	return true
}

func (s *Server) handleStorageRules(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	ctx := r.Context()
	plan, err := s.cfg.Store.StorageRules(ctx)
	if err != nil {
		s.internal(w, err)
		return
	}
	if r.Method == "GET" || r.Method == "HEAD" {
		writeJSON(w, 200, plan)
		return
	}
	var in ruleRequest
	if !readJSON(w, r, &in) {
		return
	}
	if in.Revision == nil || !slices.Contains([]string{"movies", "series", "music", "photos", "games", "software", "firmware", "documents", "other"}, in.Category) {
		writeError(w, 400, "Kategorie prüfen.")
		return
	}
	if *in.Revision != plan.Revision {
		writeError(w, 409, "Regeln geändert. Bitte aktualisieren.")
		return
	}
	rule, exists := plan.Assignments[in.Category]
	apply := r.Method == "POST"
	if apply {
		if !exists || in.Remove || in.Rule != nil || in.Source != rule.Source || in.Path == "" {
			writeError(w, 409, "Keine passende Regel.")
			return
		}
	} else {
		if in.Path != "" || in.Source != "" || in.Remove != (in.Rule == nil) || in.Remove && !exists {
			writeError(w, 400, "Regel prüfen.")
			return
		}
		if in.Remove {
			delete(plan.Assignments, in.Category)
		} else {
			rule = *in.Rule
			plan.Assignments[in.Category] = rule
		}
	}
	if !in.Remove {
		q, ok := ruleCopy(rule, in.Path)
		if !ok {
			writeError(w, 400, "Regel ungültig oder Datei ausgeschlossen.")
			return
		}
		var pools []pool.Status
		client := brokerclient.Client{Socket: pool.Socket, Timeout: 6 * time.Second}
		if s.cfg.Broker == nil || client.Call(ctx, "storage.list", u.UserID, u.Username, nil, &pools) != nil || !ruleSharesReady(rule, pools) {
			writeError(w, 409, "Freigaben nicht verfügbar.")
			return
		}
		if apply {
			roles, err := s.cfg.Store.StorageRoles(ctx)
			if err != nil {
				s.internal(w, err)
				return
			}
			poolReserve(&q, pools, roles)
			if s.jobsReady(w) {
				if in.Modified.IsZero() || in.Size < 0 {
					writeError(w, 400, "Dateiliste aktualisieren.")
					return
				}
				q.ExpectedModified = in.Modified.UTC().Format(time.RFC3339Nano)
				q.ExpectedSize = in.Size
				q.RateMiB = rule.RateMiB
				if rule.At != "" || rule.Hours != 0 || rule.Fill != 0 {
					s.scheduleRule(w, r, u, q, rule, in)
				} else {
					if !targetSpace(q, pools) {
						writeError(w, 409, "Ziel hat zu wenig freien Speicher für Datei und Reserve.")
						return
					}
					s.queueTransfer(w, r, u, q)
				}
			}
			return
		}
	}
	saved, err := s.cfg.Store.SaveStorageRules(ctx, plan)
	if err != nil {
		s.internal(w, err)
		return
	}
	if !saved {
		writeError(w, 409, "Regeln geändert. Bitte aktualisieren.")
		return
	}
	plan.Revision++
	s.audit(r, u, "storage.rules", in.Category, "ok", rule.Source+" → "+rule.Target)
	writeJSON(w, 200, plan)
}
