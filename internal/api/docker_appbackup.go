package api

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

const appBackupJob = "Appdata sichern"

func (s *Server) handleAppBackup(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil || s.cfg.Backup == nil {
		writeError(w, 403, "Appdata-Sicherung nicht verfügbar.")
		return
	}
	var q pool.AppBackup
	if !readJSON(w, r, &q) {
		return
	}
	if !q.Valid() || q.Confirm == "" && q.Password != "" || q.Confirm != "" && !backup.ValidArchivePassword(q.Password) {
		writeError(w, 400, "Auswahl oder Archivpasswort prüfen.")
		return
	}
	valid := func(ctx context.Context) bool {
		a, e := s.cfg.Store.Appdata(ctx)
		return e == nil && a.ID == q.Source.ID && a.Path == q.Source.Path && s.cfg.Backup.Options().Available
	}
	if !valid(r.Context()) {
		writeError(w, 409, "Appdata-Standard oder Restic prüfen.")
		return
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 3 * time.Minute}
	if q.Confirm == "" {
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(4 * time.Minute))
		var result map[string]any
		if err := client.Call(r.Context(), "docker.appbackup", u.UserID, u.Username, q, &result); err != nil {
			writeError(w, 409, err.Error())
			return
		}
		writeJSON(w, 200, result)
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), appBackupJob, u.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		defer func() {
			result := "ok"
			if err != nil {
				result = "fehler"
			}
			s.audit(r, u, "docker.appbackup", q.Target, result, "")
		}()
		if !s.dockerMu.TryLock() {
			return errors.New("Andere Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		sub, e := s.subject(r.WithContext(ctx))
		if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID || !s.dockerReady(sub) || !valid(ctx) {
			return errors.New("Berechtigung oder Speicherort geändert.")
		}
		report(1, "Archiv und Container prüfen")
		client.Timeout = 4*time.Hour + 2*time.Minute
		result := make(chan error, 1)
		go func() { result <- client.Call(ctx, "docker.appbackup", u.UserID, u.Username, q, nil) }()
		ticker := time.NewTicker(time.Second)
		defer ticker.Stop()
		poll := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2 * time.Second}
		for {
			select {
			case err = <-result:
				if err == nil {
					report(100, "Appdata gesichert und geprüft")
				}
				return err
			case <-ticker.C:
				var p int
				if poll.Call(ctx, "docker.backupprogress", u.UserID, u.Username, nil, &p) == nil && p > 0 {
					msg := "Appdata sichern"
					if p >= 90 {
						msg = "Sicherung lesen und Prüfsumme vergleichen"
					}
					report(p, msg)
				}
			}
		}
	})
	if err != nil {
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, "docker.appbackup", q.Target, "angefordert", "")
	writeJSON(w, 202, map[string]int64{"id": id})
}
