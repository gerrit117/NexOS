package api

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/rbac"
)

// handleServiceRestart lässt den Broker eine NexOS-Unit neu starten.
// Der Broker prüft Recht und Unit-Liste selbst noch einmal (ADR 0002).
func (s *Server) handleServiceRestart(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Unit string `json:"unit"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if s.cfg.Broker == nil {
		writeError(w, http.StatusServiceUnavailable, brokerclient.ErrUnavailable.Error())
		return
	}
	s.audit(r, sub, "service.restart", in.Unit, "angefordert", "")

	var out struct {
		State string `json:"state"`
	}
	err := s.cfg.Broker.Call(r.Context(), "service.restart", sub.UserID, sub.Username,
		map[string]string{"unit": in.Unit}, &out)
	if err == nil {
		s.audit(r, sub, "service.restart", in.Unit, "ok", out.State)
		writeJSON(w, http.StatusAccepted, map[string]string{"unit": in.Unit, "state": out.State})
		return
	}

	msg := err.Error()
	switch {
	case errors.Is(err, brokerclient.ErrUnavailable):
		s.cfg.Logger.Warn("broker nicht erreichbar", "err", err)
		s.audit(r, sub, "service.restart", in.Unit, "fehler", "broker nicht erreichbar")
		writeError(w, http.StatusServiceUnavailable, brokerclient.ErrUnavailable.Error())
	case msg == "keine berechtigung":
		s.audit(r, sub, "service.restart", in.Unit, "abgelehnt", "broker: keine berechtigung")
		writeError(w, http.StatusForbidden, msg)
	case strings.Contains(msg, "darf nicht neu gestartet werden"), msg == "ungültige parameter":
		s.audit(r, sub, "service.restart", in.Unit, "abgelehnt", msg)
		writeError(w, http.StatusBadRequest, msg)
	default:
		s.cfg.Logger.Error("dienst-neustart fehlgeschlagen", "unit", in.Unit, "err", err)
		s.audit(r, sub, "service.restart", in.Unit, "fehler", msg)
		writeError(w, http.StatusBadGateway, "neustart fehlgeschlagen")
	}
}
