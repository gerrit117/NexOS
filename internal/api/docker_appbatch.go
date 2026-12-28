package api

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"path"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type appBatch struct {
	Moves   []pool.AppMove `json:"moves"`
	Default bool           `json:"setDefault"`
	Confirm string         `json:"confirm,omitempty"`
}

func (b appBatch) fingerprint(pending string) string {
	b.Confirm = ""
	data, _ := json.Marshal(b)
	return fmt.Sprintf("%x", sha256.Sum256(append(data, pending...)))
}

func (b appBatch) validate(a store.Appdata) error {
	if len(b.Moves) < 1 || len(b.Moves) > 32 || a.ID == "" {
		return errors.New("1 bis 32 Ordner auswählen.")
	}
	names, ids := map[string]bool{}, map[string]bool{}
	dest := b.Moves[0].Destination
	for _, q := range b.Moves {
		if _, _, e := pool.AppPaths(q); e != nil {
			return e
		}
		if q.Source.ID != a.ID || q.Source.Path != path.Join(a.Path, q.Name) || q.Destination != dest || q.Confirm != "" || q.Container == "" || q.Target == "" || ids[q.Container] || names[q.Name] {
			return errors.New("Standard geändert, Eintrag doppelt oder Zuordnung ungültig.")
		}
		if a.ID == dest.ID && strings.HasPrefix(dest.Path+"/", q.Source.Path+"/") {
			return errors.New("Ziel liegt in einem ausgewählten Ordner.")
		}
		ids[q.Container] = true
		names[q.Name] = true
	}
	return nil
}

func (b appBatch) estimate(preview func(pool.AppMove) (pool.AppEstimate, error)) (pool.AppEstimate, error) {
	var sum pool.AppEstimate
	for i, q := range b.Moves {
		part, e := preview(q)
		if e != nil {
			return sum, fmt.Errorf("%s · %w", q.Name, e)
		}
		if i == 0 || part.Free < sum.Free {
			sum.Free = part.Free
		}
		if part.Bytes < 0 || sum.Free < 1<<20 || part.Bytes > sum.Free-(1<<20)-sum.Bytes {
			return sum, errors.New("Zu wenig Speicher für die Auswahl.")
		}
		sum.Bytes += part.Bytes
		sum.Files += part.Files
	}
	return sum, nil
}

func (s *Server) handleAppBatch(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil {
		writeError(w, 403, "Appdata-Umzug nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	ctx := r.Context()
	plan, e := s.cfg.Store.PendingAppMove(ctx)
	if e != nil {
		writeError(w, 500, "Umzug nicht lesbar.")
		return
	}
	if r.Method == "GET" {
		var pending appBatch
		if plan != "" && json.Unmarshal([]byte(plan), &pending) != nil {
			writeError(w, 500, "Umzug nicht lesbar.")
			return
		}
		writeJSON(w, 200, pending)
		return
	}
	var b appBatch
	if !readJSON(w, r, &b) {
		return
	}
	validate := func(ctx context.Context) error {
		a, e := s.cfg.Store.Appdata(ctx)
		if e != nil {
			return e
		}
		return b.validate(a)
	}
	if e := validate(ctx); e != nil {
		writeError(w, 409, e.Error())
		return
	}
	preview := func(ctx context.Context) (pool.AppEstimate, error) {
		client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 50 * time.Second}
		return b.estimate(func(q pool.AppMove) (pool.AppEstimate, error) {
			var part pool.AppEstimate
			err := client.Call(ctx, "docker.apppreview", u.UserID, u.Username, q, &part)
			return part, err
		})
	}
	if b.Confirm == "" {
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(3 * time.Minute))
		sum, e := preview(ctx)
		if e != nil {
			writeError(w, 409, e.Error())
			return
		}
		writeJSON(w, 200, map[string]any{"estimate": sum, "confirm": b.fingerprint(plan)})
		return
	}
	if b.Confirm != b.fingerprint(plan) {
		writeError(w, 409, "Auswahl erneut prüfen.")
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	n := len(b.Moves)
	dest := b.Moves[0].Destination
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), fmt.Sprintf("%s%d Ordner", appMoveJob, n), u.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		if !s.dockerMu.TryLock() {
			return errors.New("Andere Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		previous, err := s.cfg.Store.PendingAppMove(ctx)
		if err != nil || previous != plan {
			return errors.New("Offene Liste geändert. Erneut prüfen.")
		}
		authorize := func() error {
			sub, e := s.subject(r.WithContext(ctx))
			if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID || !s.dockerReady(sub) {
				return errors.New("Anmeldung oder Berechtigung geändert.")
			}
			return validate(ctx)
		}
		if err = authorize(); err != nil {
			return err
		}
		if _, err = preview(ctx); err != nil {
			return err
		}
		checkpoint := func(i int) error {
			plan := ""
			if i < n {
				data, e := json.Marshal(appBatch{Moves: b.Moves[i:], Default: b.Default})
				if e != nil {
					return e
				}
				plan = string(data)
			}
			return s.cfg.Store.SavePendingAppMove(ctx, plan)
		}
		if err = checkpoint(0); err != nil {
			return err
		}
		for i, q := range b.Moves {
			if err = authorize(); err != nil {
				return err
			}
			q.Confirm = q.Name
			err = s.runAppMove(ctx, u, q, func(p int, msg string) {
				report((100*i+min(99, p))/n, fmt.Sprintf("%d/%d · %s · %s", i+1, n, q.Name, msg))
			})
			if err != nil {
				s.audit(r, u, "docker.appmove", q.Container, "fehler", q.Name)
				return fmt.Errorf("%s · %w", q.Name, err)
			}
			s.audit(r, u, "docker.appmove", q.Container, "ok", q.Source.ID+" → "+dest.ID)
			if err = checkpoint(i + 1); err != nil {
				return err
			}
		}
		if b.Default {
			if err = authorize(); err != nil {
				return err
			}
			if err = checkDockerAccess(ctx, u, di.Plan{Mounts: []di.Mount{{Type: "share", Source: dest.ID, Subpath: dest.Path, Target: "Appdata"}}}); err != nil {
				return err
			}
			if err = s.cfg.Store.SetAppdata(ctx, store.Appdata{ID: dest.ID, Path: dest.Path}); err != nil {
				return err
			}
			s.audit(r, u, "docker.appdata", "default", "ok", dest.ID+"/"+dest.Path)
		}
		report(100, "Appdata verschoben")
		return nil
	})
	if e != nil {
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, "docker.appbatch", dest.ID, "angefordert", fmt.Sprint(n))
	writeJSON(w, 202, map[string]int64{"id": id})
}
