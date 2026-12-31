package api

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

// sseHeartbeat hält die Verbindung durch Proxys offen und löst die Rechteprüfung aus.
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
	list, err := s.cfg.Store.JobHistory(r.Context(), limit, r.URL.Query().Get("active") == "1")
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

func (s *Server) handleJobCancel(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	id, ok := jobID(w, r)
	if !ok {
		return
	}
	if j, e := s.cfg.Store.JobByID(r.Context(), id); e != nil && !errors.Is(e, store.ErrNotFound) {
		writeError(w, 500, "Auftrag nicht lesbar.")
		return
	} else if e == nil && poolOperation(j.Kind) {
		writeError(w, 409, "ZFS-Vorgang abwarten.")
		return
	} else if e == nil && (j.Kind == appBackupJob || j.Kind == appRestoreJob) {
		writeError(w, 409, "Auftrag und Wiederanlauf abwarten.")
		return
	} else if e == nil && (strings.HasPrefix(j.Kind, appMoveJob) || j.Kind == engineJob) {
		writeError(w, 409, "Der Speicherumzug kann nicht abgebrochen werden.")
		return
	} else if e == nil && j.Resumable {
		s.controlCopy(w, r, sub, j, "cancel")
		return
	}
	err := s.cfg.Jobs.Cancel(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		// 404, falls der Auftrag nie existierte; 409, falls er schon beendet ist.
		j, err2 := s.cfg.Store.JobByID(r.Context(), id)
		if errors.Is(err2, store.ErrNotFound) {
			s.audit(r, sub, "job.cancel", strconv.FormatInt(id, 10), "abgelehnt", "nicht gefunden")
			writeError(w, http.StatusNotFound, "auftrag nicht gefunden")
		} else {
			s.audit(r, sub, "job.cancel", strconv.FormatInt(id, 10), "abgelehnt", "auftrag "+j.Kind+" bereits beendet")
			writeError(w, http.StatusConflict, "auftrag bereits beendet")
		}
		return
	} else if err != nil {
		s.audit(r, sub, "job.cancel", strconv.FormatInt(id, 10), "fehler", err.Error())
		writeError(w, http.StatusInternalServerError, "abbruch fehlgeschlagen")
		return
	}
	j, _ := s.cfg.Store.JobByID(r.Context(), id)
	kind := "unbekannt"
	if j != nil {
		kind = j.Kind
	}
	s.audit(r, sub, "job.cancel", strconv.FormatInt(id, 10), "ok", kind)
	w.WriteHeader(http.StatusNoContent)
}

// handleJobEvents schickt Auftragsänderungen als Server-Sent Events.
// Beim Heartbeat prüft es die Sitzung und das Recht erneut; endet beides, bricht der Strom ab.
func (s *Server) handleJobEvents(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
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
	h.Set("Cache-Control", "no-cache, no-transform")
	h.Set("X-Accel-Buffering", "no")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, "retry: 5000\n\n")
	rc.Flush()

	// Startstand: alle Aufträge schicken, damit langsame Zuhörer nichts verpassen.
	if list, err := s.cfg.Store.JobHistory(r.Context(), 0, true); err == nil {
		for _, j := range list {
			if b, err := json.Marshal(j); err == nil {
				fmt.Fprintf(w, "event: job\ndata: %s\n\n", b)
			}
		}
		rc.Flush()
	}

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
			// Beim Heartbeat Sitzung und Recht erneut prüfen.
			sub2, err := s.subject(r)
			if err != nil || !sub2.Can(rbac.JobsRead) {
				return
			}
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
			if _, err := fmt.Fprintf(w, "event: job\ndata: %s\n\n", b); err != nil {
				return
			}
		}
		if rc.Flush() != nil {
			return
		}
	}
}
