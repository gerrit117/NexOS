package api

import (
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/rbac"
)

func (s *Server) handleDatabases(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	var list []appdb.Engine
	client := brokerclient.Client{Socket: appdb.Socket, Timeout: 8 * time.Second}
	if s.cfg.Broker == nil || client.Call(r.Context(), "databases.list", u.UserID, u.Username, nil, &list) != nil {
		writeError(w, 503, "Datenbankverwaltung nicht erreichbar.")
		return
	}
	writeJSON(w, 200, list)
}
