package api

import (
	"encoding/json"
	"github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"io"
	"net/http"
)

func (s *Server) handleDockerLayout(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if s.cfg.Plugins == nil || !dockerInstalled(s.cfg.SystemFiles) {
		writeError(w, 403, "Docker nicht verfügbar.")
		return
	}
	if _, ok := s.cfg.Plugins.Active("docker"); !ok {
		writeError(w, 403, "Docker nicht aktiv.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	if r.Method == "GET" {
		d, err := s.cfg.Store.DockerLayout(r.Context(), sub.UserID)
		if err != nil {
			writeError(w, 500, "Ansicht nicht lesbar.")
			return
		}
		writeJSON(w, 200, d)
		return
	}
	var d store.DockerLayout
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20))
	dec.DisallowUnknownFields()
	if dec.Decode(&d) != nil || dec.Decode(new(any)) != io.EOF || !d.Valid() {
		writeError(w, 400, "Ordner, Anzeigename, Symbol oder Tags ungültig.")
		return
	}
	ok, err := s.cfg.Store.SaveDockerLayout(r.Context(), sub.UserID, d)
	if err != nil {
		writeError(w, 500, "Ansicht nicht gespeichert.")
		return
	}
	if !ok {
		writeError(w, 409, "Ansicht wurde zwischenzeitlich geändert. Bitte Seite neu laden.")
		return
	}
	d.Revision++
	writeJSON(w, 200, d)
}
func (s *Server) handleDockerNetwork(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	var q dockerinstall.NetworkRequest
	if !readJSON(w, r, &q) {
		return
	}
	if !q.Valid() {
		writeError(w, 400, "Ungültiges Netzwerk oder Bestätigung fehlt.")
		return
	}
	if !s.dockerMu.TryLock() {
		writeError(w, 409, "Eine andere Docker-Aktion läuft.")
		return
	}
	defer s.dockerMu.Unlock()
	op := "docker.network." + q.Action
	s.audit(r, sub, op, q.Name, "angefordert", "")
	if err := s.cfg.Broker.Call(r.Context(), "docker.network", sub.UserID, sub.Username, q, nil); err != nil {
		s.audit(r, sub, op, q.Name, "fehler", "")
		writeError(w, 409, err.Error())
		return
	}
	s.audit(r, sub, op, q.Name, "ok", "")
	writeJSON(w, 200, map[string]bool{"ok": true})
}
