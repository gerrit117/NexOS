package api

import (
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/gerrit117/nexos/internal/rbac"
)

// handlePluginUI liefert das statische Bundle eines aktiven Plugins aus (ADR 0009, Punkt 6).
// Es bekommen nur Admins und Benutzer mit einem Recht im Namensraum des Plugins (wie bei
// handleNavigation und handlePluginForward); allen anderen antwortet der Kern wie bei einem
// unbekannten oder nicht aktiven Plugin mit 404. os.Root hält jeden Zugriff im Ordner ui/: weder
// ".." noch ein Symlink führt hinaus. Punkt-Dateien und Ordner gibt es nicht.
func (s *Server) handlePluginUI(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	reg := s.registry(w)
	if reg == nil {
		return
	}
	name := r.PathValue("name")
	p, ok := reg.Active(name)
	if !ok || (!sub.IsAdmin && len(pluginPerms(sub, p)) == 0) {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	file := r.PathValue("file")
	if file == "" || strings.ContainsAny(file, "\\\x00") {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	for _, seg := range strings.Split(file, "/") {
		if seg == "" || strings.HasPrefix(seg, ".") {
			writeError(w, http.StatusNotFound, "nicht gefunden")
			return
		}
	}
	// Die Wurzel ist ui/ selbst: Auch ein Symlink auf Dateien daneben (manifest.json) führt
	// hinaus. ui/ wird innerhalb des Plugin-Ordners geöffnet, ist es ein Symlink nach außen,
	// gibt es nichts auszuliefern.
	pluginRoot, err := os.OpenRoot(filepath.Join(reg.Dir(), name))
	if err != nil {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	defer pluginRoot.Close()
	root, err := pluginRoot.OpenRoot("ui")
	if err != nil {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	defer root.Close()
	f, err := root.Open(file)
	if err != nil {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	defer f.Close()
	st, err := f.Stat()
	if err != nil || !st.Mode().IsRegular() {
		writeError(w, http.StatusNotFound, "nicht gefunden")
		return
	}
	// Strenger als die Oberfläche: Das Bundle ist nur Code zum Laden, keine eigene Seite.
	w.Header().Set("Content-Security-Policy", "default-src 'none'; sandbox")
	w.Header().Set("Cache-Control", "no-cache")
	http.ServeContent(w, r, filepath.Base(file), st.ModTime(), f)
}
