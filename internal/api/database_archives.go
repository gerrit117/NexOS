package api

import (
	"context"
	"errors"
	"net/http"
	"slices"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
)

func (s *Server) databaseArchiveReady(w http.ResponseWriter, r *http.Request) bool {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return false
	}
	if s.cfg.Box == nil || s.cfg.Backup == nil || s.cfg.Broker == nil {
		writeError(w, 503, "Sicherungen nicht verfügbar.")
		return false
	}
	return true
}

func (s *Server) databaseArchives(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.databaseArchiveReady(w, r) {
		return
	}
	options := s.cfg.Backup.Options()
	archives := []appdb.Archive{}
	targets := []backup.Target{}
	for _, target := range options.Targets {
		if !target.Marked {
			continue
		}
		targets = append(targets, target)
		archives = append(archives, appdb.Archives(s.cfg.Backup.Targets, target.Name, s.cfg.Box)...)
	}
	slices.SortFunc(archives, func(a, b appdb.Archive) int { return b.Created.Compare(a.Created) })
	plans, err := s.cfg.Store.DBPlans(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"plans": assessDBPlans(plans, options, time.Now()), "archives": archives, "targets": targets, "available": options.Available})
}

func (s *Server) runDatabaseArchive(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.databaseArchiveReady(w, r) || !s.jobsReady(w) {
		return
	}
	var in struct {
		appdb.Name
		Target      string `json:"target"`
		Password    string `json:"password"`
		ID          string `json:"id"`
		Destination string `json:"destination"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	opts := s.cfg.Backup.Options()
	if !opts.Available || !slices.ContainsFunc(opts.Targets, func(t backup.Target) bool { return t.Name == in.Target && t.Marked }) || !in.Valid() || !backup.ValidArchivePassword(in.Password) {
		writeError(w, 400, "Ziel, Datenbank oder Archivpasswort prüfen.")
		return
	}
	dest := appdb.Name{Engine: in.Engine, Database: in.Destination}
	kind, action := "Datenbank sichern", "databases.backup"
	if in.ID != "" {
		if !dest.Valid() || dest == in.Name {
			writeError(w, 400, "Neuen Datenbanknamen wählen.")
			return
		}
		kind, action = "Datenbank wiederherstellen", "databases.restore"
	} else if in.Destination != "" {
		writeError(w, 400, "Archiv fehlt.")
		return
	}
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), kind, u.UserID, func(ctx context.Context, report jobs.Report) error {
		ctx, cancel := context.WithTimeout(ctx, 6*time.Hour)
		defer cancel()
		user, err := s.cfg.Store.UserByID(ctx, u.UserID)
		if err != nil || user == nil || !user.IsAdmin || user.Disabled {
			return errors.New("Administratorrecht fehlt.")
		}
		if in.ID != "" {
			return appdb.Restore(ctx, s.cfg.Backup.Targets, in.Target, in.ID, in.Password, in.Name, dest, s.cfg.Box, func() (string, error) {
				return s.provisionDatabase(ctx, dest, u)
			}, report)
		}
		return s.exportDatabase(ctx, in.Name, in.Target, in.Password, report)
	})
	if err != nil {
		writeError(w, 503, "Auftrag nicht angenommen.")
		return
	}
	s.audit(r, u, action, strconv.FormatInt(id, 10), "ok", in.Engine+"/"+in.Database)
	writeJSON(w, 202, map[string]int64{"id": id})
}

func (s *Server) exportDatabase(ctx context.Context, n appdb.Name, target, password string, report jobs.Report) error {
	sealed, err := s.cfg.Store.AppDBAccess(ctx, n.Engine, n.Database)
	if err != nil {
		return errors.New("Kein verwalteter Zugang.")
	}
	login, err := s.cfg.Box.Open(sealed, appPurpose(n))
	if err != nil {
		return errors.New("Zugang nicht verfügbar.")
	}
	defer clear(login)
	return appdb.Export(ctx, s.cfg.Backup.Targets, target, n, string(login), password, s.cfg.Box, report)
}
