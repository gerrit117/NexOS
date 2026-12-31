package api

import (
	"context"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
	"net/http"
	"time"
)

func (s *Server) handleImagePlans(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	inv, err := storage.Read(ctx)
	if err != nil {
		writeError(w, 503, "Speicherbestand nicht erreichbar.")
		return
	}
	writeJSON(w, 200, storage.ImagePlans(inv))
}
