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
	var request struct {
		dockerinstall.Plan
		AppdataTarget string `json:"appdataTarget,omitempty"`
	}
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 48<<10))
	d.DisallowUnknownFields()
	if d.Decode(&request) != nil || d.Decode(new(any)) != io.EOF {
		writeError(w, 400, "Ungültige oder zu große Konfiguration.")
		return
	}
	p := request.Plan
	if request.AppdataTarget != "" && r.TLS == nil {
		writeError(w, 403, "Appdata benötigt HTTPS.")
		return
	}
	if err := p.Validate(); err != nil {
		writeError(w, 400, err.Error())
		return
	}
	if err := s.prepareAppdata(r.Context(), sub, p, request.AppdataTarget, false); err != nil {
		writeError(w, 409, err.Error())
		return
	}
	previousName := ""
	ports := p.Ports
	ops := []string{"docker.pull", "docker.create"}
	action := "docker.install"
	if p.Replace != "" {
		var data struct{ Plan dockerinstall.Plan }
		if err := s.cfg.Broker.Call(r.Context(), "docker.managed", sub.UserID, sub.Username, map[string]string{"id": p.Replace}, &data); err != nil {
			writeError(w, 409, err.Error())
			return
		}
		action = "docker.replace"
		if data.Plan.Digest == p.Digest {
			ops = ops[1:]
		} else {
			action = "docker.update"
			previousName = data.Plan.Name
		}
		ports = nil
		for _, next := range p.Ports {
			reused := false
			for _, prev := range data.Plan.Ports {
				if prev.Host == next.Host && prev.Protocol == next.Protocol {
					reused = true
				}
			}
			if !reused {
				ports = append(ports, next)
			}
		}
	}
	if err := checkPorts(r.Context(), ports); err != nil {
		writeError(w, 409, err.Error())
		return
	}
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	name := p.Name
	audit := func(result string) {
		s.audit(r.WithContext(context.Background()), sub, action, name, result, p.Image())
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
		if action == "docker.update" {
			s.updateProgress(p.Replace, true, false)
			defer func() { s.updateProgress(p.Replace, false, err != nil) }()
		}
		c := *s.cfg.Broker
		for _, op := range ops {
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
				if action == "docker.update" {
					if err := s.beforeUpdate(ctx, previousName, p.Replace, report); err != nil {
						return err
					}
					subject, err = s.subject(r.WithContext(ctx))
					if err != nil || subject == nil || subject.UserID != sub.UserID || !s.dockerReady(subject) {
						return errors.New("Anmeldung prüfen.")
					}
				}
				report(80, "Container erstellen und starten …")
				c.Timeout = 65 * time.Second
				if err := checkPorts(ctx, ports); err != nil {
					return err
				}
				if err := s.prepareAppdata(ctx, subject, p, request.AppdataTarget, true); err != nil {
					return err
				}
			}
			data := p
			if op == "docker.pull" {
				// Pull validates paths too. Only the parent exists until the image is ready.
				if request.AppdataTarget != "" {
					a, e := s.cfg.Store.Appdata(ctx)
					if e != nil {
						return e
					}
					data, e = appdataParent(p, request.AppdataTarget, a)
					if e != nil {
						return e
					}
				}
				data.Env = nil
			}
			if err := c.Call(ctx, op, sub.UserID, sub.Username, data, nil); err != nil {
				return err
			}
		}
		if p.Replace != "" {
			s.forgetUpdate(ctx, p.Replace)
		}
		report(100, "Konfiguration übernommen")
		return nil
	})
	if err != nil {
		audit("fehler")
		writeError(w, 503, "Auftrag konnte nicht gestartet werden.")
		return
	}
	writeJSON(w, 202, map[string]int64{"id": id})
}

func (s *Server) handleDockerBrowse(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	op := "docker.managed"
	if strings.HasSuffix(r.URL.Path, "/shares") {
		op = "docker.shares"
	}
	data := map[string]string{"id": r.URL.Query().Get("id")}
	if strings.HasSuffix(r.URL.Path, "/folders") {
		op = "docker.folders"
		data = map[string]string{"path": r.URL.Query().Get("path")}
	}
	var result json.RawMessage
	if err := s.cfg.Broker.Call(r.Context(), op, sub.UserID, sub.Username, data, &result); err != nil {
		writeError(w, 409, err.Error())
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	writeJSON(w, 200, result)
}

func templatePlan(p dockerinstall.Plan) ([]byte, error) {
	p.Replace = ""
	for i := range p.Env {
		p.Env[i].Value = ""
		p.Env[i].Keep = false
	}
	if err := p.Validate(); err != nil {
		return nil, err
	}
	return json.Marshal(p)
}

func (s *Server) handleDockerTemplates(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	if r.Method == "GET" {
		data, err := s.cfg.Store.DockerTemplates(r.Context(), sub.UserID)
		if err != nil {
			writeError(w, 500, "Vorlagen nicht verfügbar.")
			return
		}
		writeJSON(w, 200, data)
		return
	}
	var q struct {
		Name   string
		Plan   *dockerinstall.Plan
		Remove bool
	}
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 48<<10))
	d.DisallowUnknownFields()
	if d.Decode(&q) != nil || d.Decode(new(any)) != io.EOF || strings.TrimSpace(q.Name) == "" || len(q.Name) > 120 || strings.ContainsAny(q.Name, "\r\n\x00") || (q.Plan == nil) != q.Remove {
		writeError(w, 400, "Ungültige Vorlage.")
		return
	}
	var err error
	action := "docker.template.save"
	if q.Remove {
		action = "docker.template.remove"
		err = s.cfg.Store.RemoveDockerTemplate(r.Context(), sub.UserID, q.Name)
	} else {
		data, e := templatePlan(*q.Plan)
		if e != nil {
			writeError(w, 400, e.Error())
			return
		}
		err = s.cfg.Store.SaveDockerTemplate(r.Context(), sub.UserID, q.Name, data)
	}
	if err != nil {
		writeError(w, 409, "Vorlagenname bereits vergeben oder Speicherung fehlgeschlagen.")
		return
	}
	s.audit(r, sub, action, q.Name, "ok", "")
	writeJSON(w, 200, map[string]bool{"ok": true})
}

func (s *Server) handleDockerLifecycle(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) || s.cfg.Broker == nil {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	var q dockerinstall.Command
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096))
	d.DisallowUnknownFields()
	if d.Decode(&q) != nil || d.Decode(new(any)) != io.EOF || q.Validate() != nil {
		writeError(w, 400, "Aktion oder Bestätigung ungültig.")
		return
	}
	if !s.dockerMu.TryLock() {
		writeError(w, 409, "Eine andere Docker-Aktion läuft.")
		return
	}
	defer s.dockerMu.Unlock()
	c := *s.cfg.Broker
	c.Timeout = 65 * time.Second
	action := "docker.container." + q.Action
	detail := q.ID[:12] + " " + q.Target
	s.audit(r, sub, action, q.Name, "angefordert", detail)
	if err := c.Call(context.WithoutCancel(r.Context()), "docker.lifecycle", sub.UserID, sub.Username, q, nil); err != nil {
		s.audit(r, sub, action, q.Name, "fehler", detail)
		writeError(w, 409, err.Error())
		return
	}
	if q.Action == "remove" {
		s.forgetUpdate(r.Context(), q.ID)
	} else if q.Action == "restore" && q.Current != "" {
		s.forgetUpdate(r.Context(), q.Current)
	}
	s.audit(r, sub, action, q.Name, "ok", detail)
	writeJSON(w, 200, map[string]bool{"ok": true})
}
