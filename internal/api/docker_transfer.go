package api

import (
	"encoding/json"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/rbac"
	"io"
	"net/http"
)

type dockerFile struct {
	Format string  `json:"format"`
	Plan   di.Plan `json:"plan"`
}

const dockerFormat = "nexos.container.v1"

func portable(p di.Plan, rule di.Rule) dockerFile {
	p.Replace = ""
	p.Env = append([]di.Variable(nil), p.Env...)
	for i, v := range p.Env {
		p.Env[i] = di.Variable{Key: v.Key}
	}
	if len(rule.After) > 0 {
		p.StartRule = &rule
		if p.Restart == "always" || p.Restart == "unless-stopped" {
			p.ManagedStart = true
		}
	}
	return dockerFile{Format: dockerFormat, Plan: p}
}

func (s *Server) handleDockerTransfer(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !s.dockerReady(u) || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var file dockerFile
	if r.Method == "GET" {
		id := r.URL.Query().Get("id")
		if !di.ValidDigest("sha256:" + id) {
			writeError(w, 400, "Container-ID fehlt.")
			return
		}
		var out struct{ Plan di.Plan }
		var rules di.Rules
		if e := s.cfg.Broker.Call(r.Context(), "docker.managed", u.UserID, u.Username, map[string]string{"id": id}, &out); e != nil {
			writeError(w, 409, e.Error())
			return
		}
		if e := s.cfg.Broker.Call(r.Context(), "docker.rules", u.UserID, u.Username, struct{}{}, &rules); e != nil {
			writeError(w, 409, e.Error())
			return
		}
		file = portable(out.Plan, rules.Entries[out.Plan.Name])
		s.audit(r, u, "docker.export", out.Plan.Name, "ok", "")
	} else {
		d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 48<<10))
		d.DisallowUnknownFields()
		if d.Decode(&file) != nil || d.Decode(new(any)) != io.EOF || file.Format != dockerFormat || file.Plan.Replace != "" {
			writeError(w, 400, "Keine gültige NexOS-Konfiguration.")
			return
		}
		for _, v := range file.Plan.Env {
			if v.Keep || v.Value != "" {
				writeError(w, 400, "Variablenwerte im Import sind nicht zulässig.")
				return
			}
		}
		if e := file.Plan.Validate(); e != nil {
			writeError(w, 400, e.Error())
			return
		}
	}
	writeJSON(w, 200, file)
}
