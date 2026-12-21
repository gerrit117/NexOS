package api

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
)

func (s *Server) handleStorage(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
	defer cancel()
	data, err := storage.Read(ctx)
	if err != nil {
		writeError(w, http.StatusServiceUnavailable, err.Error())
		return
	}
	var pools []pool.Status
	if s.cfg.Broker != nil {
		client := brokerclient.Client{Socket: pool.Socket, Timeout: 4 * time.Second}
		if err = client.Call(ctx, "storage.list", sub.UserID, sub.Username, nil, &pools); err != nil && len(data.Pools) > 0 {
			data.Warnings = append(data.Warnings, "ZFS-Kapazitäten nicht verfügbar.")
		}
	}
	writeJSON(w, http.StatusOK, struct {
		storage.Inventory
		Stats    []pool.Status `json:"stats"`
		CanCheck bool          `json:"canCheck"`
	}{data, pools, sub.IsAdmin && r.TLS != nil && s.cfg.Broker != nil})
}

func (s *Server) handlePoolCheck(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	var q pool.Request
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20))
	dec.DisallowUnknownFields()
	if dec.Decode(&q) != nil || dec.Decode(new(any)) != io.EOF || !q.Valid() {
		writeError(w, 400, "Geräte und Bestätigung prüfen.")
		return
	}
	defer clear(q.Key)
	op := "storage.scan"
	if q.GUID != "" {
		op = "storage.check"
	}
	detail := strconv.Itoa(len(q.Devices)) + " Geräte"
	s.audit(r, sub, op, q.GUID, "angefordert", detail)
	client := brokerclient.Client{Socket: pool.Socket, Timeout: 210 * time.Second}
	_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(220 * time.Second))
	var report pool.Report
	if err := client.Call(r.Context(), "storage.check", sub.UserID, sub.Username, q, &report); err != nil {
		s.audit(r, sub, op, q.GUID, "fehler", detail)
		if errors.Is(err, brokerclient.ErrUnavailable) {
			writeError(w, 503, "Speicherprüfung nicht erreichbar.")
			return
		}
		writeError(w, 409, err.Error())
		return
	}
	s.audit(r, sub, op, report.GUID, "ok", detail)
	writeJSON(w, 200, report)
}
