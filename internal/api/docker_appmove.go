package api

import (
	"context"
	"errors"
	"net/http"
	"path"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

const appMoveJob = "Appdata verschieben · "

func (s *Server) handleAppMove(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil {
		writeError(w, 403, "Appdata-Umzug nicht verfügbar.")
		return
	}
	var q pool.AppMove
	if !readJSON(w, r, &q) {
		return
	}
	if _, _, e := pool.AppPaths(q); e != nil {
		writeError(w, 400, e.Error())
		return
	}
	sourceOK := func(ctx context.Context) bool {
		a, e := s.cfg.Store.Appdata(ctx)
		return e == nil && a.ID != "" && q.Source.ID == a.ID && q.Source.Path == path.Join(a.Path, q.Name)
	}
	if !sourceOK(r.Context()) {
		writeError(w, 409, "Appdata-Standard geändert. Neu laden.")
		return
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 50 * time.Second}
	if q.Confirm == "" {
		var preview pool.AppEstimate
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(time.Minute))
		if e := client.Call(r.Context(), "docker.apppreview", u.UserID, u.Username, q, &preview); e != nil {
			writeError(w, 409, e.Error())
			return
		}
		writeJSON(w, 200, preview)
		return
	}
	if q.Confirm != q.Name {
		writeError(w, 400, "Containername stimmt nicht überein.")
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), appMoveJob+q.Name, u.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		defer func() {
			status := "ok"
			if err != nil {
				status = "fehler"
			}
			s.audit(r, u, "docker.appmove", q.Container, status, q.Source.ID+" → "+q.Destination.ID)
		}()
		if !s.dockerMu.TryLock() {
			return errors.New("Andere Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		sub, e := s.subject(r.WithContext(ctx))
		if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID || !s.dockerReady(sub) || !sourceOK(ctx) {
			return errors.New("Anmeldung, Berechtigung oder Speicherort geändert.")
		}
		return s.runAppMove(ctx, u, q, report)
	})
	if e != nil {
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, "docker.appmove", q.Container, "angefordert", q.Name)
	writeJSON(w, 202, map[string]int64{"id": id})
}

func (s *Server) runAppMove(ctx context.Context, u *rbac.Subject, q pool.AppMove, report jobs.Report) (err error) {
	report(1, "Appdata prüfen")
	result := make(chan error, 1)
	go func() {
		mover := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2*time.Hour + 2*time.Minute}
		result <- mover.Call(ctx, "docker.appmove", u.UserID, u.Username, q, nil)
	}()
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	poll := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2 * time.Second}
	for {
		select {
		case err = <-result:
			if err == nil {
				s.forgetUpdate(ctx, q.Container)
				report(100, "Appdata verschoben")
			}
			return err
		case <-ticker.C:
			var step struct {
				Percent int
				Message string
			}
			if poll.Call(ctx, "docker.appprogress", u.UserID, u.Username, q.Container, &step) == nil && step.Percent > 0 {
				report(step.Percent, step.Message)
			}
		}
	}
}
