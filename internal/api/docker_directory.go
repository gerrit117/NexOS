package api

import (
	"context"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

func (s *Server) handleDockerDirectory(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung benötigt HTTPS.")
		return
	}
	q := pool.DockerDirectory{ID: r.URL.Query().Get("id"), Path: r.URL.Query().Get("path")}
	if r.Method == "POST" {
		if !u.IsAdmin {
			writeError(w, 403, "Zum Anlegen werden Administratorrechte benötigt.")
			return
		}
		q = pool.DockerDirectory{}
		if !readJSON(w, r, &q) {
			return
		}
		ok := s.storageCall(w, r, u, pool.ManageSocket, "docker.mkdir", q)
		result := "fehler"
		if ok {
			result = "ok"
		}
		s.audit(r, u, "docker.mkdir", q.ID, result, q.Path+"/"+q.Name)
		return
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 15 * time.Second}
	var result struct {
		pool.DirectoryInfo
		Users     []string `json:"users"`
		Unknown   bool     `json:"unknown"`
		CanCreate bool     `json:"canCreate"`
	}
	if e := client.Call(r.Context(), "docker.directory", u.UserID, u.Username, q, &result); e != nil {
		writeError(w, 409, e.Error())
		return
	}
	result.CanCreate = u.IsAdmin && result.Writable
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, result)
}

func checkDockerAccess(ctx context.Context, u *rbac.Subject, p di.Plan) error {
	var mounts []di.Mount
	for _, m := range p.Mounts {
		if m.Type == "share" {
			mounts = append(mounts, m)
		}
	}
	if len(mounts) == 0 {
		return nil
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 15 * time.Second}
	return client.Call(ctx, "docker.access", u.UserID, u.Username, mounts, nil)
}
