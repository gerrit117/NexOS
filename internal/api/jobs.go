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

// sseHeartbeat hält die Verbindung durch Proxys offen.
const sseHeartbeat = 25 * time.Second

func (s *Server) jobsReady(w http.ResponseWriter) bool {
	if s.cfg.Jobs == nil {
		writeError(w, http.StatusServiceUnavailable, "aufträge nicht verfügbar")
		return false
	}
	return true
}

func jobID(w http.ResponseWriter, r *http.Request) (int64, bool) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id <= 0 {
		writeError(w, http.StatusBadRequest, "ungültige auftrags-id")
		return 0, false
	}
	return id, true
}

func (s *Server) handleJobs(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	list, err := s.cfg.Store.ListJobs(r.Context(), limit)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "aufträge nicht lesbar")
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) handleJob(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	id, ok := jobID(w, r)
	if !ok {
		return
	}
	j, err := s.cfg.Store.JobByID(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "auftrag nicht gefunden")
		return
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "auftrag nicht lesbar")
		return
	}
	writeJSON(w, http.StatusOK, j)
}

func (s *Server) handleJobCancel(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	id, ok := jobID(w, r)
	if !ok {
		return
	}
	if err := s.cfg.Jobs.Cancel(r.Context(), id); errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusConflict, "auftrag nicht vorhanden oder schon beendet")
		return
	} else if err != nil {
		writeError(w, http.StatusInternalServerError, "abbruch fehlgeschlagen")
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// handleJobEvents schickt Auftragsänderungen als Server-Sent Events.
func (s *Server) handleJobEvents(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	rc := http.NewResponseController(w)
	// Der Server-WriteTimeout (60 s) gilt hier nicht: der Strom bleibt offen.
	if err := rc.SetWriteDeadline(time.Time{}); err != nil {
		writeError(w, http.StatusInternalServerError, "ereignisstrom nicht möglich")
		return
	}
	ch, unsub := s.cfg.Jobs.Subscribe()
	defer unsub()

	h := w.Header()
	h.Set("Content-Type", "text/event-stream")
	h.Set("X-Accel-Buffering", "no")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, "retry: 5000\n\n")
	rc.Flush()

	tick := time.NewTicker(sseHeartbeat)
	defer tick.Stop()
	for {
		select {
		case <-r.Context().Done():
			return
		case <-tick.C:
			if _, err := fmt.Fprint(w, ": ping\n\n"); err != nil {
				return
			}
		case ev, ok := <-ch:
			if !ok {
				return
			}
			b, err := json.Marshal(ev.Job)
			if err != nil {
				continue
			}
			if _, err := fmt.Fprintf(w, "event: job\nid: %d\ndata: %s\n\n", ev.Job.ID, b); err != nil {
				return
			}
		}
		if rc.Flush() != nil {
			return
		}
	}
}
