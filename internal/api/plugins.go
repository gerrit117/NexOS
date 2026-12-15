package api

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gerrit117/nexos/internal/plugins"
	"github.com/gerrit117/nexos/internal/rbac"
)

// ---------- Erweiterungen (ADR 0009) ----------

const pluginPrefix = "/api/v1/plugins/"

// registry liefert die Plugin-Verwaltung oder antwortet mit 503, wenn sie fehlt.
func (s *Server) registry(w http.ResponseWriter) *plugins.Registry {
	if s.cfg.Plugins == nil {
		writeError(w, http.StatusServiceUnavailable, "erweiterungen nicht eingerichtet")
		return nil
	}
	return s.cfg.Plugins
}

func (s *Server) handlePlugins(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	list := []plugins.Plugin{}
	if s.cfg.Plugins != nil {
		list = s.cfg.Plugins.List()
	}
	writeJSON(w, http.StatusOK, map[string]any{"plugins": list})
}

func (s *Server) handlePluginScan(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	reg := s.registry(w)
	if reg == nil {
		return
	}
	if err := reg.Scan(r.Context()); err != nil {
		s.audit(r, sub, "plugins.scan", "", "fehler", "")
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "plugins.scan", "", "ok", "")
	writeJSON(w, http.StatusOK, map[string]any{"plugins": reg.List()})
}

// handlePluginEnable aktiviert oder deaktiviert ein Plugin.
func (s *Server) handlePluginEnable(on bool) subjectHandler {
	action := "plugins.disable"
	if on {
		action = "plugins.enable"
	}
	return func(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
		reg := s.registry(w)
		if reg == nil {
			return
		}
		name := r.PathValue("name")
		p, err := reg.SetEnabled(r.Context(), name, on)
		switch {
		case errors.Is(err, plugins.ErrNotFound):
			writeError(w, http.StatusNotFound, "plugin nicht gefunden")
			return
		case errors.Is(err, plugins.ErrNotLoadable):
			s.audit(r, sub, action, name, "abgelehnt", "nicht ladbar")
			writeError(w, http.StatusConflict, "plugin ist nicht ladbar")
			return
		case err != nil:
			s.audit(r, sub, action, name, "fehler", "")
			s.internal(w, err)
			return
		}
		s.audit(r, sub, action, name, "ok", "")
		writeJSON(w, http.StatusOK, p)
	}
}

// pluginPerms nennt die Rechte des Plugins, die der Benutzer hat. Admins haben alle.
func pluginPerms(sub *rbac.Subject, p plugins.Plugin) []string {
	out := []string{}
	for _, pp := range p.Permissions {
		if sub.Can(pp.ID) {
			out = append(out, pp.ID)
		}
	}
	return out
}

// handlePluginForward reicht eine Anfrage an ein aktives Plugin durch. Sitzung und CSRF-Schutz
// sind schon geprüft. Verlangt wird mindestens ein Recht im Namensraum des Plugins; die
// feine Prüfung macht das Plugin anhand der durchgereichten Rechte.
func (s *Server) handlePluginForward(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	reg := s.registry(w)
	if reg == nil {
		return
	}
	name := r.PathValue("name")
	p, ok := reg.Get(name)
	if !ok {
		// Wer kein Recht im Plugin haben kann, erfährt nicht, ob es das Plugin gibt:
		// unbekannt und vorhanden antworten gleich (403). Nur Admins sehen 404.
		if !sub.IsAdmin {
			s.deny(r, sub, "plugin")
			writeError(w, http.StatusForbidden, "keine berechtigung")
			return
		}
		writeError(w, http.StatusNotFound, "plugin nicht gefunden")
		return
	}
	perms := pluginPerms(sub, p)
	// Admins erreichen auch ein Plugin ohne deklarierte Rechte.
	if !sub.IsAdmin && len(perms) == 0 {
		s.deny(r, sub, "plugin")
		writeError(w, http.StatusForbidden, "keine berechtigung")
		return
	}
	p, ok = reg.Active(name)
	if !ok {
		writeError(w, http.StatusServiceUnavailable, "plugin ist nicht aktiv")
		return
	}
	// Punktsegmente (auch kodierte) gibt der Kern nie weiter: Ein Plugin, das den Pfad an das
	// Dateisystem reicht, wäre sonst über ".." angreifbar.
	rest := r.PathValue("rest")
	for _, seg := range strings.Split(rest, "/") {
		if seg == "." || seg == ".." {
			writeError(w, http.StatusBadRequest, "ungültiger pfad")
			return
		}
	}
	esc := strings.TrimPrefix(r.URL.EscapedPath(), pluginPrefix+name)
	if esc == "" {
		esc = "/"
	}
	reg.Forward(w, r, p, plugins.Forwarding{
		UserID:      sub.UserID,
		Username:    sub.Username,
		Permissions: perms,
		Rest:        "/" + r.PathValue("rest"),
		EscapedRest: esc,
		StillValid: func() bool {
			cur, err := s.subject(r)
			if err != nil {
				return false
			}
			_, active := reg.Active(name)
			return active && (cur.IsAdmin || len(pluginPerms(cur, p)) > 0)
		},
	})
}
