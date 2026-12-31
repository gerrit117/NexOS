// Package broker ist der privilegierte Helfer von NexOS (siehe docs/adr/0002-nexos-broker.md).
// Er kennt nur eine feste Liste von Aktionen, prüft wer anfragt (SO_PEERCRED),
// prüft die Rechte des Benutzers selbst noch einmal und protokolliert jede Anfrage.
package broker

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"regexp"
	"sync"
	"time"
)

const (
	DefaultMaxRequest = 64 << 10
	DefaultTimeout    = 10 * time.Second
)

// Request ist genau eine Anfrage pro Verbindung.
type Request struct {
	Action   string          `json:"action"`
	UserID   int64           `json:"userId"`
	Username string          `json:"username"`
	Params   json.RawMessage `json:"params,omitempty"`
}

type Response struct {
	OK     bool   `json:"ok"`
	Error  string `json:"error,omitempty"`
	Result any    `json:"result,omitempty"`
}

// Authorizer prüft die Rechte eines Benutzers unabhängig von nexos-web.
type Authorizer interface {
	Can(ctx context.Context, userID int64, perm string) (bool, error)
}

// Action ist eine fest eingebaute Aktion. Perm leer = kein Recht nötig.
type Action struct {
	Perm string
	Run  func(ctx context.Context, params json.RawMessage) (any, error)
}

type Server struct {
	Actions    map[string]Action
	Auth       Authorizer
	AllowedUID uint32
	Log        *slog.Logger
	Timeout    time.Duration
	MaxRequest int64
}

var actionName = regexp.MustCompile(`^[a-z]+(\.[a-z]+){1,3}$`)

// Serve nimmt Verbindungen an, bis der Listener geschlossen wird.
func (s *Server) Serve(ctx context.Context, ln net.Listener) error {
	var running sync.WaitGroup
	defer running.Wait()
	for {
		c, err := ln.Accept()
		if err != nil {
			if errors.Is(err, net.ErrClosed) || ctx.Err() != nil {
				return nil
			}
			return err
		}
		running.Add(1)
		go func() { defer running.Done(); s.handle(ctx, c) }()
	}
}

func (s *Server) handle(ctx context.Context, c net.Conn) {
	defer c.Close()
	start := time.Now()
	timeout := s.Timeout
	if timeout <= 0 {
		timeout = DefaultTimeout
	}
	_ = c.SetDeadline(start.Add(timeout))

	uid, err := peerUID(c)
	if err != nil || uid != s.AllowedUID {
		s.Log.Warn("broker: fremder aufrufer abgelehnt", "uid", uid, "err", err)
		return
	}

	req, err := s.read(c)
	if err != nil {
		s.reply(c, start, nil, "abgelehnt", Response{Error: "ungültige anfrage"}, err)
		return
	}
	if !actionName.MatchString(req.Action) {
		s.reply(c, start, req, "abgelehnt", Response{Error: "unbekannte aktion"}, nil)
		return
	}
	act, ok := s.Actions[req.Action]
	if !ok {
		s.reply(c, start, req, "abgelehnt", Response{Error: "unbekannte aktion"}, nil)
		return
	}

	// Beim Herunterfahren wartet Docker auf das geordnete Ende der Container.
	if s.Timeout <= 0 && req.Action == "docker.pull" {
		timeout = 15 * time.Minute
		_ = c.SetDeadline(time.Now().Add(timeout + time.Second))
	}
	if s.Timeout <= 0 && (req.Action == "docker.lifecycle" || req.Action == "docker.create" || req.Action == "docker.stop" || req.Action == "docker.restart" || req.Action == "docker.start") {
		timeout = 40 * time.Second
		replyTimeout := timeout + time.Second
		// Die Wiederherstellung kann nach dem Aktionslimit noch 20 Sekunden dauern.
		if req.Action == "docker.lifecycle" || req.Action == "docker.create" {
			replyTimeout += 20 * time.Second
		}
		_ = c.SetDeadline(time.Now().Add(replyTimeout))
	}
	if req.Action == "storage.manifest" || req.Action == "storage.archives" {
		timeout = 30 * time.Second
		_ = c.SetDeadline(start.Add(35 * time.Second))
	}
	if req.Action == "storage.image" {
		timeout = 48 * time.Hour
		_ = c.SetDeadline(start.Add(timeout + time.Minute))
	}
	if req.Action == "docker.engine" || req.Action == "docker.appplan" || req.Action == "docker.appbackup" || req.Action == "docker.apprestore" {
		timeout = 4 * time.Hour
		_ = c.SetDeadline(start.Add(timeout + time.Minute))
	}
	if req.Action == "docker.appmove" || req.Action == "docker.apppreview" {
		timeout = 2 * time.Hour
		if req.Action == "docker.apppreview" {
			timeout = 45 * time.Second
		}
		_ = c.SetDeadline(time.Now().Add(timeout + time.Minute))
	}
	if req.Action == "storage.move" || req.Action == "storage.copy" || req.Action == "storage.transfer" || req.Action == "storage.files" || req.Action == "storage.check" || req.Action == "storage.manage" {
		timeout = 170 * time.Second
		_ = c.SetDeadline(time.Now().Add(205 * time.Second))
	}
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	if act.Perm != "" {
		if req.UserID <= 0 {
			s.reply(c, start, req, "abgelehnt", Response{Error: "kein benutzer angegeben"}, nil)
			return
		}
		allowed, err := s.Auth.Can(ctx, req.UserID, act.Perm)
		if err != nil {
			s.reply(c, start, req, "fehler", Response{Error: "rechteprüfung fehlgeschlagen"}, err)
			return
		}
		if !allowed {
			s.reply(c, start, req, "abgelehnt", Response{Error: "keine berechtigung"}, nil)
			return
		}
	}

	switch req.Action {
	case "docker.appplan", "docker.apprestore", "docker.appbackup", "docker.engine", "docker.appmove", "docker.rules", "docker.create", "docker.lifecycle", "docker.stop", "docker.restart", "docker.start":
		lock, err := containerLock()
		if err != nil {
			s.reply(c, start, req, "fehler", Response{Error: "Docker-Aktion derzeit nicht verfügbar."}, err)
			return
		}
		defer lock.Close()
	}
	res, err := act.Run(ctx, req.Params)
	if err != nil {
		s.reply(c, start, req, "fehler", Response{Error: err.Error()}, err)
		return
	}
	s.reply(c, start, req, "ok", Response{OK: true, Result: res}, nil)
}

func (s *Server) read(c net.Conn) (*Request, error) {
	max := s.MaxRequest
	if max <= 0 {
		max = DefaultMaxRequest
	}
	data, err := io.ReadAll(io.LimitReader(c, max+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > max {
		return nil, fmt.Errorf("anfrage zu groß")
	}
	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	var req Request
	if err := dec.Decode(&req); err != nil {
		return nil, err
	}
	if dec.More() {
		return nil, fmt.Errorf("mehr als eine anfrage")
	}
	return &req, nil
}

func (s *Server) reply(c net.Conn, start time.Time, req *Request, result string, resp Response, err error) {
	attrs := []any{"result", result, "dauer_ms", time.Since(start).Milliseconds()}
	if req != nil {
		attrs = append(attrs, "action", req.Action, "user_id", req.UserID, "username", req.Username)
	}
	if err != nil {
		attrs = append(attrs, "err", err)
	}
	s.Log.Info("broker: anfrage", attrs...)
	_ = json.NewEncoder(c).Encode(resp)
}

// NoParams lehnt alles außer leeren Parametern ab.
func NoParams(p json.RawMessage) error {
	t := bytes.TrimSpace(p)
	if len(t) == 0 || string(t) == "null" || string(t) == "{}" {
		return nil
	}
	return fmt.Errorf("aktion erwartet keine parameter")
}
