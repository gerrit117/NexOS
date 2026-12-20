package api

import (
	"errors"
	"io/fs"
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

// navEntry ist ein Navigationseintrag eines Plugins in GET /api/v1/navigation.
type navEntry struct {
	State   plugins.State `json:"state,omitempty"`
	Plugin  string        `json:"plugin"`
	Title   string        `json:"title"`
	Label   string        `json:"label"`
	Path    string        `json:"path"`
	Bundle  string        `json:"bundle"`
	Element string        `json:"element"`
}

// settingsEntry ist der Abschnitt eines Plugins in „Einstellungen“ (ADR 0009, Nachtrag 16. Dezember 2026).
type settingsEntry struct {
	State   plugins.State `json:"state,omitempty"`
	Plugin  string        `json:"plugin"`
	Title   string        `json:"title"`
	Label   string        `json:"label"`
	Bundle  string        `json:"bundle"`
	Element string        `json:"element"`
}

// Docker CE und Debian installieren dockerd an unterschiedlichen Orten.
// Nur das Fehlen beider Dateien zählt als entfernt. Dienst und Socket dürfen aus sein.
func dockerInstalled(root fs.FS) bool {
	if root == nil {
		return true
	}
	for _, path := range []string{"usr/bin/dockerd", "usr/sbin/dockerd"} {
		if _, err := fs.Stat(root, path); !errors.Is(err, fs.ErrNotExist) {
			return true
		}
	}
	return false
}

// handleNavigation nennt die Navigationseinträge (items) und die Abschnitte in „Einstellungen“
// (settings) der aktiven Plugins, die der Benutzer sehen darf: mindestens ein Recht im Plugin,
// Admins sehen alle. Bei inaktivem Docker liefert der Kern nur einen Hinweis ohne ladbares Bundle.
func (s *Server) handleNavigation(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	items := []navEntry{}
	settings := []settingsEntry{}
	if s.cfg.Plugins != nil {
		for _, p := range s.cfg.Plugins.List() {
			if p.Name == "docker" && !dockerInstalled(s.cfg.SystemFiles) {
				continue
			}
			// Auch bei ungültigem Manifest keine ungeprüften Texte oder Pfade übernehmen.
			if p.Name == "docker" && p.State != plugins.StateActive && sub.Can("docker.read") {
				items = append(items, navEntry{Plugin: "docker", Title: "Docker", Label: "Docker", Path: "/docker", State: p.State})
				settings = append(settings, settingsEntry{Plugin: "docker", Title: "Docker", Label: "Docker", State: p.State})
				continue
			}
			if p.State != plugins.StateActive || p.UI == nil {
				continue
			}
			if !sub.IsAdmin && len(pluginPerms(sub, p)) == 0 {
				continue
			}
			for _, n := range p.UI.Nav {
				items = append(items, navEntry{
					Plugin: p.Name, Title: p.Title, Label: n.Label, Path: n.Path,
					Bundle: "/plugins/" + p.Name + "/" + p.UI.Bundle, Element: p.UI.Element,
				})
			}
			if p.UI.Settings != nil {
				settings = append(settings, settingsEntry{
					Plugin: p.Name, Title: p.Title, Label: p.UI.Settings.Label,
					Bundle: "/plugins/" + p.Name + "/" + p.UI.Bundle, Element: p.UI.Element,
				})
			}
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "settings": settings})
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
		Prefix:      pluginPrefix + name,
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
