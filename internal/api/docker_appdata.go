package api

import (
	"context"
	"errors"
	"github.com/gerrit117/nexos/internal/brokerclient"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"net/http"
	"path"
)

func (s *Server) handleAppdata(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung benötigt HTTPS.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	ctx := r.Context()
	if r.Method == "POST" {
		if !u.IsAdmin {
			writeError(w, 403, "Administratorrechte erforderlich.")
			return
		}
		var a store.Appdata
		if !readJSON(w, r, &a) {
			return
		}
		if a.ID == "" && a.Path != "" {
			writeError(w, 400, "Freigabe fehlt.")
			return
		}
		if !s.dockerMu.TryLock() {
			writeError(w, 409, "Docker ist beschäftigt.")
			return
		}
		defer s.dockerMu.Unlock()
		if a.ID != "" {
			if err := checkDockerAccess(ctx, u, di.Plan{Mounts: []di.Mount{{Type: "share", Source: a.ID, Subpath: a.Path, Target: "Appdata"}}}); err != nil {
				writeError(w, 409, err.Error())
				return
			}
		}
		if s.cfg.Store.SetAppdata(ctx, a) != nil {
			writeError(w, 500, "Speicherort nicht gespeichert.")
			return
		}
		s.audit(r, u, "docker.appdata", "default", "ok", a.ID+"/"+a.Path)
	}
	a, e := s.cfg.Store.Appdata(ctx)
	if e != nil {
		writeError(w, 500, "Speicherort nicht lesbar.")
		return
	}
	if r.URL.Query().Get("usage") == "1" {
		if !u.IsAdmin || a.ID == "" {
			writeError(w, 403, "Keine Appdata-Übersicht verfügbar.")
			return
		}
		s.storageCall(w, r, u, pool.ManageSocket, "docker.appdata", a)
		return
	}
	writeJSON(w, 200, struct {
		store.Appdata
		Admin bool `json:"admin"`
	}{a, u.IsAdmin})
}

// The reviewed mount must still match the server-wide default. Only its
// last component is created, after the image pull, with exclusive mkdir.
func appdataParent(p di.Plan, target string, a store.Appdata) (di.Plan, error) {
	if a.ID != "" && p.Replace == "" && target != "" {
		for i, m := range p.Mounts {
			if m.Type == "share" && m.Target == target && m.Source == a.ID && m.Subpath == path.Join(a.Path, p.Name) && !m.ReadOnly {
				p.Mounts = append([]di.Mount(nil), p.Mounts...)
				p.Mounts[i].Subpath = a.Path
				return p, nil
			}
		}
	}
	return di.Plan{}, errors.New("Appdata-Ziel hat sich geändert. Bitte Speicherort erneut wählen.")
}

func (s *Server) prepareAppdata(ctx context.Context, u *rbac.Subject, p di.Plan, target string, create bool) error {
	if target == "" {
		return checkDockerAccess(ctx, u, p)
	}
	if !u.IsAdmin {
		return errors.New("Administratorrechte für neue Appdata-Ordner erforderlich.")
	}
	a, e := s.cfg.Store.Appdata(ctx)
	if e != nil {
		return errors.New("Appdata-Einstellungen nicht verfügbar.")
	}
	parent, e := appdataParent(p, target, a)
	if e != nil {
		return e
	}
	if e = checkDockerAccess(ctx, u, parent); e != nil {
		return e
	}
	client := brokerclient.Client{Socket: pool.ManageSocket}
	q := pool.DockerDirectory{ID: a.ID, Path: a.Path}
	if !create {
		var info pool.DirectoryInfo
		if e = client.Call(ctx, "docker.directory", u.UserID, u.Username, q, &info); e != nil {
			return e
		}
		for _, n := range info.Folders {
			if n == p.Name {
				return errors.New("Appdata-Ordner existiert bereits. Zum Übernehmen als gemeinsamen Ordner auswählen.")
			}
		}
		return nil
	}
	q.Name = p.Name
	if e = client.Call(ctx, "docker.mkdir", u.UserID, u.Username, q, nil); e != nil {
		return e
	}
	return checkDockerAccess(ctx, u, p)
}
