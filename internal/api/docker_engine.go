package api

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

const engineJob = "Docker-Speicher verschieben"

func (s *Server) handleEngineMove(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil {
		writeError(w, 403, "Docker-Speicher nicht verfügbar.")
		return
	}
	var q pool.EngineMove
	if !readJSON(w, r, &q) {
		return
	}
	valid := func(ctx context.Context) bool {
		guid, e := s.cfg.Store.DockerTarget(ctx)
		return e == nil && guid != "" && guid == q.GUID
	}
	if !valid(r.Context()) {
		writeError(w, 409, "Zielpool erneut prüfen.")
		return
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 5 * time.Minute}
	if q.Confirm == "" {
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(6 * time.Minute))
		var result map[string]any
		if err := client.Call(r.Context(), "docker.engine", u.UserID, u.Username, q, &result); err != nil {
			writeError(w, 409, err.Error())
			return
		}
		writeJSON(w, 200, result)
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), engineJob, u.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		defer func() {
			result := "ok"
			if err != nil {
				result = "fehler"
			}
			s.audit(r, u, "docker.engine", q.GUID, result, "")
		}()
		if !s.dockerMu.TryLock() {
			return errors.New("Andere Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		sub, e := s.subject(r.WithContext(ctx))
		if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID || !s.dockerReady(sub) || !valid(ctx) {
			return errors.New("Berechtigung oder Zielpool geändert.")
		}
		report(1, "Docker und containerd prüfen und übertragen")
		client.Timeout = 4*time.Hour + 2*time.Minute
		result := make(chan error, 1)
		go func() { result <- client.Call(ctx, "docker.engine", u.UserID, u.Username, q, nil) }()
		phases := map[int]string{8: "Dienste anhalten", 15: "containerd kopieren und prüfen", 60: "Docker kopieren und prüfen", 85: "Ziel einbinden", 90: "Container und Images prüfen", 95: "Bisherige Speicherorte wiederherstellen"}
		ticker := time.NewTicker(2 * time.Second)
		defer ticker.Stop()
		poll := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2 * time.Second}
		for {
			select {
			case err = <-result:
				if err == nil {
					report(100, "Docker-Speicher verschoben")
				}
				return err
			case <-ticker.C:
				var p int
				if poll.Call(ctx, "docker.engineprogress", u.UserID, u.Username, nil, &p) == nil && phases[p] != "" {
					report(p, phases[p])
				}
			}
		}
	})
	if err != nil {
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, "docker.engine", q.GUID, "angefordert", "")
	writeJSON(w, 202, map[string]int64{"id": id})
}
