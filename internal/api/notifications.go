package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func (s *Server) notifyReady(w http.ResponseWriter) bool {
	if s.cfg.Notify == nil {
		writeError(w, http.StatusServiceUnavailable, "meldungen nicht verfügbar")
		return false
	}
	return true
}

// handleNotifications: GET /api/v1/notifications mit den Abfrageparametern state (active oder all) und limit.
// active (Standard): nicht behoben ODER (kritisch und unbestätigt). all: alles.
// Jeder andere state-Wert ist ein Fehler (400), es wird nicht geraten.
// limit: 1..500, Standard 100 (wie bei den Aufträgen).
func (s *Server) handleNotifications(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.notifyReady(w) {
		return
	}
	q := r.URL.Query()
	activeOnly := true
	if q.Has("state") {
		vals := q["state"]
		if len(vals) != 1 || (vals[0] != "active" && vals[0] != "all") {
			writeError(w, http.StatusBadRequest, "ungültiger wert für state: erlaubt sind active und all")
			return
		}
		activeOnly = vals[0] == "active"
	}
	limit, _ := strconv.Atoi(q.Get("limit"))
	list, err := s.cfg.Store.ListNotifications(r.Context(), activeOnly, limit)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}

// handleNotificationSummary: GET /api/v1/notifications/summary.
// active zählt dieselbe Regel wie state=active.
func (s *Server) handleNotificationSummary(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.notifyReady(w) {
		return
	}
	sum, err := s.cfg.Store.NotificationCounts(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, sum)
}

// handleNotificationAck: POST /api/v1/notifications/{id}/ack.
func (s *Server) handleNotificationAck(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.notifyReady(w) {
		return
	}
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id <= 0 {
		writeError(w, http.StatusBadRequest, "ungültige meldungs-id")
		return
	}
	target := strconv.FormatInt(id, 10)
	n, err := s.cfg.Notify.Ack(r.Context(), id, sub.Username)
	switch {
	case errors.Is(err, store.ErrNotFound):
		s.audit(r, sub, "notification.ack", target, "abgelehnt", "nicht gefunden")
		writeError(w, http.StatusNotFound, "meldung nicht gefunden")
		return
	case errors.Is(err, store.ErrAlreadyAcked):
		s.audit(r, sub, "notification.ack", target, "abgelehnt", "bereits bestätigt")
		writeError(w, http.StatusConflict, "meldung bereits bestätigt")
		return
	case err != nil:
		s.audit(r, sub, "notification.ack", target, "fehler", err.Error())
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "notification.ack", target, "ok", n.Key)
	writeJSON(w, http.StatusOK, n)
}

// handleNotificationEvents schickt Änderungen als Server-Sent Events (Ereignis "notification").
// Beim Heartbeat prüft es Sitzung und Recht erneut; endet beides, bricht der Strom ab.
// Den Startstand holt der Client selbst über die Liste (er lädt nach jedem Verbinden neu).
func (s *Server) handleNotificationEvents(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.notifyReady(w) {
		return
	}
	rc := http.NewResponseController(w)
	if err := rc.SetWriteDeadline(time.Time{}); err != nil {
		writeError(w, http.StatusInternalServerError, "ereignisstrom nicht möglich")
		return
	}
	ch, unsub := s.cfg.Notify.Subscribe()
	defer unsub()

	h := w.Header()
	h.Set("Content-Type", "text/event-stream")
	h.Set("Cache-Control", "no-cache, no-transform")
	h.Set("X-Accel-Buffering", "no")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, "retry: 5000\n\n")
	rc.Flush()

	hb := sseHeartbeat
	if s.cfg.SSEHeartbeat > 0 {
		hb = s.cfg.SSEHeartbeat
	}
	tick := time.NewTicker(hb)
	defer tick.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case <-tick.C:
			sub2, err := s.subject(r)
			if err != nil || !sub2.Can(rbac.NotificationsRead) {
				return
			}
			if _, err := fmt.Fprint(w, ": ping\n\n"); err != nil {
				return
			}
		case ev, ok := <-ch:
			if !ok {
				return
			}
			b, err := json.Marshal(ev.Notification)
			if err != nil {
				continue
			}
			if _, err := fmt.Fprintf(w, "event: notification\ndata: %s\n\n", b); err != nil {
				return
			}
		}
		if rc.Flush() != nil {
			return
		}
	}
}
