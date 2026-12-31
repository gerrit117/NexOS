package api

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"io"
	"net/http"
	"strconv"
	"strings"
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
	err := s.trackPool(r.Context(), sub, op, pool.Socket, q, func(ctx context.Context) error {
		return client.Call(ctx, "storage.check", sub.UserID, sub.Username, q, &report)
	})
	if err != nil {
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

func (s *Server) storageCall(w http.ResponseWriter, r *http.Request, sub *rbac.Subject, socket, action string, param any) bool {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Speicherverwaltung benötigt HTTPS und Broker.")
		return false
	}
	client := brokerclient.Client{Socket: socket, Timeout: 210 * time.Second}
	_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(220 * time.Second))
	var result json.RawMessage
	run := func(ctx context.Context) error {
		return client.Call(ctx, action, sub.UserID, sub.Username, param, &result)
	}
	var e error
	if change, ok := param.(pool.Change); ok && action == "storage.manage" && change.Op == "import" {
		e = s.trackPool(r.Context(), sub, "storage.import", socket, change.Input, run)
	} else {
		e = run(r.Context())
	}
	if e != nil {
		if errors.Is(e, brokerclient.ErrUnavailable) {
			writeError(w, 503, "Speicherdienst nicht erreichbar.")
		} else {
			writeError(w, 409, e.Error())
		}
		return false
	}
	writeJSON(w, 200, result)
	return true
}
func (s *Server) handleOptions(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	s.storageCall(w, r, sub, pool.ManageSocket, "storage.options", nil)
}
func (s *Server) handleProgress(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	socket := pool.Socket
	if r.URL.Query().Get("manage") == "1" {
		socket = pool.ManageSocket
	}
	s.storageCall(w, r, sub, socket, "storage.progress", r.URL.Query().Get("id"))
}
func (s *Server) handleManage(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var c pool.Change
	defer func() { clear(c.Key); clear(c.Input.Key) }()
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 2<<20))
	dec.DisallowUnknownFields()
	if dec.Decode(&c) != nil || dec.Decode(new(any)) != io.EOF || !pool.ValidAction(c) {
		writeError(w, 400, "Aktion oder Bestätigung ungültig.")
		return
	}
	if c.Op == "impact" {
		s.storageCall(w, r, sub, pool.ManageSocket, "storage.manage", c)
		return
	}
	if c.Op == "detach" {
		list, err := s.cfg.Store.JobHistory(r.Context(), 1, true)
		if err != nil {
			writeError(w, 503, "Dateiaufträge nicht lesbar.")
			return
		}
		for _, j := range list {
			if strings.HasPrefix(j.Kind, "files.") && (j.State == "running" || j.State == "queued" || j.State == "pausing" || j.State == "canceling") {
				writeError(w, 409, "Zuerst laufende Dateiaufträge abschließen.")
				return
			}
		}
	}
	op := "storage." + c.Op
	detail := c.Name + " " + c.Dataset
	s.audit(r, sub, op, c.GUID, "angefordert", detail)
	outcome := "fehler"
	if s.storageCall(w, r, sub, pool.ManageSocket, "storage.manage", c) {
		outcome = "ok"
	}
	s.audit(r, sub, op, c.GUID, outcome, detail)
}

func (s *Server) handleFiles(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var q pool.FileRequest
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if dec.Decode(&q) != nil || dec.Decode(new(any)) != io.EOF || len(q.ID) > 20 || len(q.Op) > 16 {
		writeError(w, 400, "Ungültige Dateianfrage.")
		return
	}
	defer clear(q.Data)
	if q.Version != "" && q.Op != "list" && q.Op != "read" {
		writeError(w, 400, "Snapshots sind schreibgeschützt.")
		return
	}
	switch q.Op {
	case "versions", "connections", "info", "list", "read", "bin", "retention":
		s.storageCall(w, r, sub, pool.ManageSocket, "storage.files", q)
		return
	case "nfsPolicy", "nfsNetwork", "account", "group", "network", "policy", "prepare", "mkdir", "upload", "copy", "move", "restore", "trash", "setRetention":
	default:
		writeError(w, 400, "Unbekannte Aktion.")
		return
	}
	if q.Queue {
		if r.TLS == nil || s.cfg.Broker == nil {
			writeError(w, 403, "HTTPS erforderlich.")
			return
		}
		if !s.jobsReady(w) {
			return
		}
		switch q.Op {
		case "move", "restore", "trash", "mkdir":
		default:
			writeError(w, 400, "Ungültiger Auftrag.")
			return
		}
		if q.Conflict != "" && q.Conflict != "keep" && q.Conflict != "skip" {
			writeError(w, 400, "Ungültige Konfliktregel.")
			return
		}
		req := pool.FileRequest{Conflict: q.Conflict, ID: q.ID, Path: q.Path, To: q.To, Op: q.Op}
		uid, user := sub.UserID, sub.Username
		id, err := s.cfg.Jobs.SubmitFunc(r.Context(), "files."+q.Op, uid, func(ctx context.Context, report jobs.Report) error {
			client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 200 * time.Second}
			var changed bool
			err := client.Call(ctx, "storage.files", uid, user, req, &changed)
			if err == nil && !changed {
				report(100, "Übersprungen")
			}
			return err
		})
		if err != nil {
			writeError(w, 503, "Auftrag nicht verfügbar.")
			return
		}
		s.audit(r, sub, "files."+q.Op+".queue", q.ID, "ok", strconv.FormatInt(id, 10))
		writeJSON(w, 202, map[string]int64{"id": id})
		return
	}
	ok := s.storageCall(w, r, sub, pool.ManageSocket, "storage.files", q)
	if q.Op == "upload" && ok && !q.Final {
		return
	}
	outcome := "fehler"
	if ok {
		outcome = "ok"
	}
	s.audit(r, sub, "files."+q.Op, q.ID, outcome, "")
}
