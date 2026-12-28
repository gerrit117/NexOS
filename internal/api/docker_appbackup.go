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
	s.submitArchive(w, r, u, appBackupJob, "docker.appbackup", q.Target, q, valid)
}

const appRestoreJob = "Appdata wiederherstellen"

func (s *Server) handleAppRestore(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil || s.cfg.Backup == nil {
		writeError(w, 403, "Wiederherstellung nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var q pool.AppRestore
	if !readJSON(w, r, &q) {
		return
	}
	if !backup.ValidArchivePassword(q.Password) || q.Target == "" {
		writeError(w, 400, "Archiv und Passwort prüfen.")
		return
	}
	switch q.Action {
	case "list", "inspect", "preview":
		client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 30 * time.Minute}
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(31 * time.Minute))
		var result any
		if err := client.Call(r.Context(), "docker.apprestore", u.UserID, u.Username, q, &result); err != nil {
			writeError(w, 409, err.Error())
			return
		}
		writeJSON(w, 200, result)
	case "restore":
		if len(q.Confirm) != 64 || len(q.Names) == 0 {
			writeError(w, 400, "Auswahl zuerst prüfen.")
			return
		}
		s.submitArchive(w, r, u, appRestoreJob, "docker.apprestore", q.Target, q, func(context.Context) bool { return s.cfg.Backup.Options().Available })
	default:
		writeError(w, 400, "Unbekannte Aktion.")
	}
}

func (s *Server) submitArchive(w http.ResponseWriter, r *http.Request, u *rbac.Subject, kind, action, target string, q any, valid func(context.Context) bool) {
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 4*time.Hour + 2*time.Minute}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), kind, u.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		defer func() {
			result := "ok"
			if err != nil {
				result = "fehler"
			}
			s.audit(r, u, action, target, result, "")
		}()
		if !s.dockerMu.TryLock() {
			return errors.New("Andere Docker-Aktion läuft.")
		}
		defer s.dockerMu.Unlock()
		sub, e := s.subject(r.WithContext(ctx))
		if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID || !s.dockerReady(sub) || !valid(ctx) {
			return errors.New("Berechtigung oder Speicherort geändert.")
		}
		return archiveJob(ctx, report, client, action, u, q, kind)

	})
	if err != nil {
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, action, target, "angefordert", "")
	writeJSON(w, 202, map[string]int64{"id": id})
}

func archiveJob(ctx context.Context, report jobs.Report, client brokerclient.Client, action string, u *rbac.Subject, q any, kind string) (err error) {
	report(1, "Archiv und Container prüfen")
	var response any
	result := make(chan error, 1)
	go func() { result <- client.Call(ctx, action, u.UserID, u.Username, q, &response) }()
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	poll := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2 * time.Second}
	for {
		select {
		case err = <-result:
			if err == nil {
				msg := "Appdata gesichert und geprüft"
				if kind == appRestoreJob {
					msg = "Appdata wiederhergestellt"
					if out, ok := response.(map[string]any); ok {
						if v, ok := out["message"].(string); ok {
							msg = v
						}
					}
				}
				report(100, msg)
			}
			return err
		case <-ticker.C:
			var p int
			if poll.Call(ctx, "docker.backupprogress", u.UserID, u.Username, nil, &p) == nil && p > 0 {
				msg := "Appdata sichern"
				if p >= 90 {
					msg = "Sicherung lesen und Prüfsumme vergleichen"
				}
				if kind == appRestoreJob {
					msg = "Appdata entpacken und prüfen"
					if p >= 90 {
						msg = "Ordner und Container prüfen"
					}
				}
				report(p, msg)
			}
		}
	}
}
