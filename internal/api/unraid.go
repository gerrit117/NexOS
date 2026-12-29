package api

import (
	"context"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
)

func (s *Server) handleUnraid(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	var input storage.Unraid
	if !readJSON(w, r, &input) {
		return
	}
	if !input.Valid() {
		writeError(w, 400, "Pool- und Freigabedateien prüfen.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	inv, err := storage.Read(ctx)
	if err != nil {
		writeError(w, 503, "Speicherbestand nicht erreichbar.")
		return
	}
	writeJSON(w, 200, input.Preview(inv))
}
