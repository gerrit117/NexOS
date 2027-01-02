package api

import (
	"errors"
	"net/http"
	"slices"
	"strings"

	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type dbContainer struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	State string `json:"state"`
}

func (s *Server) databaseApps(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	ctx := r.Context()
	apps := []dbContainer{}
	available := s.dockerReady(u) && s.cfg.Broker != nil
	if available {
		if err := s.cfg.Broker.Call(ctx, "docker.managed", u.UserID, u.Username, struct{}{}, &apps); err != nil {
			available = false
			apps = nil
		}
	}
	if apps == nil {
		apps = []dbContainer{}
	}
	slices.SortFunc(apps, func(a, b dbContainer) int { return strings.Compare(a.Name, b.Name) })
	if r.Method == "PUT" {
		var in struct {
			store.DatabaseLink
			Remove bool `json:"remove"`
		}
		if !readJSON(w, r, &in) {
			return
		}
		n := appdb.Name{Engine: in.Engine, Database: in.Database}
		if !n.Valid() || in.ID == "" || in.Name == "" {
			writeError(w, 400, "Zuordnung prüfen.")
			return
		}
		if !in.Remove && (!available || !slices.ContainsFunc(apps, func(a dbContainer) bool { return a.ID == in.ID && a.Name == in.Name })) {
			writeError(w, 409, "Container nicht verfügbar oder ersetzt.")
			return
		}
		if err := s.cfg.Store.ChangeDatabaseLink(ctx, in.DatabaseLink, in.Remove); err != nil {
			if errors.Is(err, store.ErrNotFound) {
				writeError(w, 409, "Zuordnung geändert. Bitte aktualisieren.")
			} else {
				s.internal(w, err)
			}
			return
		}
		action := "databases.link"
		if in.Remove {
			action = "databases.unlink"
		}
		s.audit(r, u, action, in.Engine+"/"+in.Database, "ok", in.Name)
	}
	links, err := s.cfg.Store.DatabaseLinks(ctx)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, 200, map[string]any{"available": available, "apps": apps, "links": links})
}
