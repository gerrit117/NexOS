package api

import (
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

type dockerTarget struct {
	GUID string `json:"guid"`
	Name string `json:"name"`
	Auto bool   `json:"auto"`
}

func dockerTargets(options pool.Overview) []dockerTarget {
	targets := []dockerTarget{}
	for _, p := range options.Startup {
		if p.State == "ready" && !p.Maintenance && p.GUID != "" && p.Problem == "" {
			targets = append(targets, dockerTarget{GUID: p.GUID, Name: p.Name, Auto: p.Auto})
		}
	}
	return targets
}

// A preference only. Moving data and changing daemon configuration require a separate operation.
func (s *Server) handleDockerTarget(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Einstellungen nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	ctx := r.Context()
	var q struct {
		GUID *string `json:"guid"`
	}
	if r.Method == "POST" {
		if !readJSON(w, r, &q) {
			return
		}
		if !s.dockerMu.TryLock() {
			writeError(w, 409, "Docker ist beschäftigt.")
			return
		}
		defer s.dockerMu.Unlock()
		if q.GUID == nil {
			writeError(w, 400, "Ziel fehlt.")
			return
		}
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 15 * time.Second}
	var opt pool.Overview
	if e := client.Call(ctx, "storage.options", u.UserID, u.Username, nil, &opt); e != nil {
		writeError(w, 503, "Speicherziele nicht erreichbar.")
		return
	}
	targets := dockerTargets(opt)
	if q.GUID != nil {
		ok := *q.GUID == ""
		for _, t := range targets {
			if t.GUID == *q.GUID {
				ok = true
			}
		}
		if !ok {
			writeError(w, 409, "Pool nicht verfügbar.")
			return
		}
		if s.cfg.Store.SetDockerTarget(ctx, *q.GUID) != nil {
			writeError(w, 500, "Ziel nicht gespeichert.")
			return
		}
		s.audit(r, u, "docker.target", "preference", "ok", *q.GUID)
	}
	guid, e := s.cfg.Store.DockerTarget(ctx)
	if e != nil {
		writeError(w, 500, "Ziel nicht lesbar.")
		return
	}
	writeJSON(w, 200, map[string]any{"guid": guid, "pools": targets, "active": opt.EnginePool})
}
