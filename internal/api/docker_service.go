package api

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/rbac"
)

type dockerServiceState struct {
	Active    bool `json:"active"`
	Socket    bool `json:"socket"`
	Autostart bool `json:"autostart"`
	Mixed     bool `json:"mixed"`
	Running   *int `json:"running"`
	Paused    *int `json:"paused"`
}

// Nur über das lesende Plugin, nie direkt über den Socket der Engine.
// Fehlende Zahlen bleiben unbekannt. Sie dürfen nicht als null Container gelten.
func (st *dockerServiceState) counts(ctx context.Context, socket string) {
	if !st.Active {
		return
	}
	tr := &http.Transport{DisableKeepAlives: true, DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
		return (&net.Dialer{}).DialContext(ctx, "unix", socket)
	}}
	ctx, cancel := context.WithTimeout(ctx, 4*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", "http://plugin/info", nil)
	req.Header.Set("X-Nexos-Permissions", "docker.read")
	res, err := tr.RoundTrip(req)
	if err != nil {
		return
	}
	defer res.Body.Close()
	var info struct {
		Containers struct{ Running, Paused *int }
	}
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 65536)).Decode(&info) != nil {
		return
	}
	c := info.Containers
	if c.Running != nil && c.Paused != nil && *c.Running >= 0 && *c.Paused >= 0 {
		st.Running, st.Paused = c.Running, c.Paused
	}
}

func (s *Server) handleDockerService(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !sub.Can("docker.read") {
		s.deny(r, sub, "docker.read")
		writeError(w, 403, "Docker-Leserecht fehlt")
		return
	}
	if s.cfg.Plugins == nil || s.cfg.Broker == nil {
		writeError(w, 503, "Docker-Steuerung nicht verfügbar")
		return
	}
	if !s.dockerMu.TryLock() {
		writeError(w, 409, "Docker-Aktion läuft bereits")
		return
	}
	defer s.dockerMu.Unlock()
	p, ok := s.cfg.Plugins.Active("docker")
	if !ok || !dockerInstalled(s.cfg.SystemFiles) {
		writeError(w, 409, "Docker-Plugin oder Engine nicht verfügbar")
		return
	}
	var in struct {
		Action    string `json:"action"`
		Confirmed bool   `json:"confirmed"`
		Running   *int   `json:"running"`
		Paused    *int   `json:"paused"`
	}
	change := r.Method == "POST"
	if change {
		if !readJSON(w, r, &in) {
			return
		}
		switch in.Action {
		case "start", "stop", "restart", "enable", "disable":
		default:
			writeError(w, 400, "Unbekannte Docker-Aktion")
			return
		}
		s.audit(r, sub, "docker."+in.Action, "docker", "angefordert", "")
	}
	reject := func(code int, msg string) {
		if change {
			s.audit(r, sub, "docker."+in.Action, "docker", "fehler", msg)
		}
		writeError(w, code, msg)
	}
	client := *s.cfg.Broker
	client.Timeout = 44 * time.Second
	call := func(action string) (dockerServiceState, bool) {
		var st dockerServiceState
		err := client.Call(r.Context(), "docker."+action, sub.UserID, sub.Username, nil, &st)
		if err != nil {
			if err.Error() == "keine berechtigung" {
				reject(403, "Keine Berechtigung")
				return st, false
			}
			s.cfg.Logger.Warn("Docker-Steuerung", "aktion", action, "err", err)
			reject(502, "Docker-Aktion nicht bestätigt. Bitte Status erneut prüfen.")
			return st, false
		}
		return st, true
	}
	before, ok := call("state")
	if !ok {
		return
	}
	if !change {
		before.counts(r.Context(), p.Socket)
		writeJSON(w, 200, before)
		return
	}
	detail := ""
	if in.Action == "stop" || in.Action == "restart" {
		if !in.Confirmed {
			reject(400, "Bestätigung erforderlich")
			return
		}
		if !before.Active {
			if in.Action != "stop" || !before.Socket || in.Running != nil || in.Paused != nil {
				reject(409, "Docker-Status hat sich geändert")
				return
			}
		} else {
			before.counts(r.Context(), p.Socket)
			if before.Running == nil || before.Paused == nil {
				reject(503, "Containeranzahl nicht verfügbar. Docker bleibt unverändert.")
				return
			}
			if in.Running == nil || in.Paused == nil || *before.Running != *in.Running || *before.Paused != *in.Paused {
				reject(409, "Containeranzahl hat sich geändert. Bitte erneut prüfen.")
				return
			}
			detail = fmt.Sprintf("%d laufend, %d pausiert", *before.Running, *before.Paused)
		}
	}
	if _, active := s.cfg.Plugins.Active("docker"); !active {
		reject(409, "Docker-Plugin deaktiviert")
		return
	}
	after, ok := call(in.Action)
	if !ok {
		return
	}
	s.audit(r, sub, "docker."+in.Action, "docker", "ok", detail)
	after.counts(r.Context(), p.Socket)
	writeJSON(w, 200, after)
}
