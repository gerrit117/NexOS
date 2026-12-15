package api

import (
	"context"
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func (s *Server) backupReady(w http.ResponseWriter) bool {
	if s.cfg.Backup == nil {
		writeError(w, 503, "Sicherungen nicht eingerichtet")
		return false
	}
	return true
}

func (s *Server) handleBackups(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.backupReady(w) {
		return
	}
	list, err := s.cfg.Store.BackupProfiles(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"profiles": list, "options": s.cfg.Backup.Options()})
}

func (s *Server) handleBackupSave(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var p store.BackupProfile
	if !s.backupReady(w) || !readJSON(w, r, &p) {
		return
	}
	if err := s.cfg.Backup.Validate(p); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	if err := s.cfg.Store.SaveBackupProfile(r.Context(), p); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "backup.profile.save", p.Name, "ok", "")
	w.WriteHeader(204)
}

func (s *Server) handleBackupDelete(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Name string `json:"name"`
	}
	if !s.backupReady(w) || !readJSON(w, r, &in) {
		return
	}
	if err := s.cfg.Store.DeleteBackupProfile(r.Context(), in.Name); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "backup.profile.delete", in.Name, "ok", "")
	w.WriteHeader(204)
}

func (s *Server) handleBackupRun(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Profile    store.BackupProfile `json:"profile"`
		Password   string              `json:"password"`
		Initialize bool                `json:"initialize"`
	}
	if !s.backupReady(w) || !s.jobsReady(w) || !readJSON(w, r, &in) {
		return
	}
	if err := s.cfg.Backup.Validate(in.Profile); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	if len(in.Password) < 12 || len(in.Password) > 1024 || strings.TrimSpace(in.Password) != in.Password || strings.ContainsAny(in.Password, "\r\n\x00") {
		writeError(w, 400, "Archivpasswort prüfen (mindestens 12 Bytes, keine Rand-Leerzeichen)")
		return
	}
	if !s.cfg.Backup.Options().Available {
		writeError(w, 503, "Restic ist nicht installiert")
		return
	}
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), "Sicherung", sub.UserID, func(ctx context.Context, report jobs.Report) error {
		u, err := s.cfg.Store.UserByID(ctx, sub.UserID)
		if err != nil || !u.IsAdmin || u.Disabled {
			return errors.New("Administratorrecht nicht mehr verfügbar")
		}
		return s.cfg.Backup.Run(ctx, s.cfg.Store, in.Profile, in.Password, in.Initialize, report)
	})
	if err != nil {
		writeError(w, 503, "Sicherungsauftrag nicht angenommen")
		return
	}
	s.audit(r, sub, "backup.run", strconv.FormatInt(id, 10), "ok", in.Profile.Name)
	writeJSON(w, 202, map[string]int64{"id": id})
}
