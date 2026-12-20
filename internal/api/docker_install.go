package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
)

const dockerJob = "Docker: "

func (s *Server) handleInstallProgress(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	id, ok := jobID(w, r)
	if !ok {
		return
	}
	j, err := s.cfg.Store.JobByID(r.Context(), id)
	if err != nil || j.UserID != sub.UserID || !strings.HasPrefix(j.Kind, dockerJob) {
		writeError(w, 404, "Auftrag nicht gefunden.")
		return
	}
	writeJSON(w, 200, j)
}

func checkPorts(ctx context.Context, ports []dockerinstall.Port) error {
	var lc net.ListenConfig
	for _, p := range ports {
		addr := fmt.Sprintf("%s:%d", p.IP, p.Host)
		var conn io.Closer
		var err error
		if p.Protocol == "udp" {
			conn, err = lc.ListenPacket(ctx, "udp4", addr)
		} else {
			conn, err = lc.Listen(ctx, "tcp4", addr)
		}
		if err != nil {
			return fmt.Errorf("Host-Port %d/%s ist belegt oder nicht verfügbar.", p.Host, p.Protocol)
		}
		conn.Close()
	}
	return nil
}

func (s *Server) handleDockerInstall(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	if s.cfg.Jobs == nil || s.cfg.Broker == nil {
		writeError(w, 503, "Auftragsdienst nicht verfügbar.")
		return
	}
	var p dockerinstall.Plan
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 48<<10))
	d.DisallowUnknownFields()
	if d.Decode(&p) != nil || d.Decode(new(any)) != io.EOF {
		writeError(w, 400, "Ungültige oder zu große Konfiguration.")
		return
	}
	if err := p.Validate(); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	if err := checkPorts(r.Context(), p.Ports); err != nil {
		writeError(w, 409, err.Error())
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	name := p.Name
	audit := func(result string) {
		s.audit(r.WithContext(context.Background()), sub, "docker.install", name, result, p.Image())
	}
	audit("angefordert")
	id, err := s.cfg.Jobs.SubmitFunc(r.Context(), dockerJob+name, sub.UserID, func(ctx context.Context, report jobs.Report) (err error) {
		defer func() {
			if err != nil {
				audit("fehler")
			} else {
				audit("ok")
			}
		}()
		if !s.dockerMu.TryLock() {
			return errors.New("Eine andere Docker-Aktion läuft. Bitte erneut versuchen.")
		}
		defer s.dockerMu.Unlock()
		c := *s.cfg.Broker
		for _, op := range []string{"docker.pull", "docker.create"} {
			if err := ctx.Err(); err != nil {
				return err
			}
			subject, err := s.subject(r.WithContext(ctx))
			if err != nil || subject.UserID != sub.UserID || !s.dockerReady(subject) {
				return errors.New("Anmeldung, Recht oder Docker-Plugin nicht mehr aktiv.")
			}
			if op == "docker.pull" {
				report(10, "Image von Docker Hub laden …")
				c.Timeout = 16 * time.Minute
			} else {
				report(80, "Container erstellen und starten …")
				c.Timeout = 50 * time.Second
				if err := checkPorts(ctx, p.Ports); err != nil {
					return err
				}
			}
			data := p
			if op == "docker.pull" {
				data.Env = nil
			}
			if err := c.Call(ctx, op, sub.UserID, sub.Username, data, nil); err != nil {
				return err
			}
		}
		report(100, "Container gestartet")
		return nil
	})
	if err != nil {
		audit("fehler")
		writeError(w, 503, "Auftrag konnte nicht gestartet werden.")
		return
	}
	writeJSON(w, 202, map[string]int64{"id": id})
}
