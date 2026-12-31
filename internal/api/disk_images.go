package api

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
	"net/http"
	"strconv"
	"time"
)

func (s *Server) handleImagePlans(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	inv, err := storage.Read(ctx)
	if err != nil {
		writeError(w, 503, "Speicherbestand nicht erreichbar.")
		return
	}
	writeJSON(w, 200, storage.ImagePlans(inv))
}

func (s *Server) handleCreateImage(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil || s.cfg.Broker == nil || s.cfg.Jobs == nil {
		writeError(w, 403, "Sicherung nicht verfügbar.")
		return
	}
	var q pool.DiskImage
	if !readJSON(w, r, &q) {
		clear(q.Password)
		return
	}
	if !q.Valid() || q.Token != "" {
		clear(q.Password)
		writeError(w, 400, "Laufwerk und Passwort prüfen.")
		return
	}
	nonce := make([]byte, 16)
	if _, e := rand.Read(nonce); e != nil {
		clear(q.Password)
		s.internal(w, e)
		return
	}
	q.Token = hex.EncodeToString(nonce)
	r = r.Clone(context.Background())
	r.Body = http.NoBody
	kind := "storage.image"
	if q.Archive != "" {
		kind = "storage.verifyimage"
		if q.Target != "" {
			kind = "storage.extractimage"
		}
	}
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), kind, u.UserID, func(ctx context.Context, report jobs.Report) error {
		defer clear(q.Password)
		sub, e := s.subject(r.WithContext(ctx))
		if e != nil || sub == nil || !sub.IsAdmin || sub.UserID != u.UserID {
			return errors.New("Sitzung oder Berechtigung geändert.")
		}
		e = runDiskImage(ctx, u, q, report)
		state := "ok"
		if e != nil {
			state = "fehler"
		}
		s.audit(r, u, kind, "", state, "")
		return e
	})
	if e != nil {
		clear(q.Password)
		writeError(w, 503, "Auftrag nicht gestartet.")
		return
	}
	s.audit(r, u, kind, strconv.FormatInt(id, 10), "angefordert", "")
	writeJSON(w, 202, map[string]int64{"id": id})
}

func runDiskImage(ctx context.Context, u *rbac.Subject, q pool.DiskImage, report jobs.Report) error {
	type result struct {
		name string
		err  error
	}
	done := make(chan result, 1)
	report(1, "Geräte prüfen")
	go func() {
		c := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 48*time.Hour + 2*time.Minute}
		var name string
		err := c.Call(context.WithoutCancel(ctx), "storage.image", u.UserID, u.Username, q, &name)
		done <- result{name, err}
	}()
	ticker := time.NewTicker(time.Second)
	defer ticker.Stop()
	control := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 2 * time.Second}
	for {
		select {
		case res := <-done:
			if res.err != nil {
				if errors.Is(res.err, brokerclient.ErrUnavailable) {
					return errors.New("Verbindung zum Speicherdienst unterbrochen. Ziel prüfen.")
				}
				return res.err
			}
			report(100, res.name)
			return nil
		case <-ticker.C:
			var status struct {
				Percent int
				Phase   string
			}
			if control.Call(context.Background(), "storage.imagecontrol", u.UserID, u.Username, map[string]any{"token": q.Token, "cancel": ctx.Err() != nil}, &status) == nil && status.Percent > 0 {
				report(status.Percent, status.Phase)
			}
		}
	}
}

func (s *Server) handleArchives(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method == "GET" {
		s.storageCall(w, r, u, pool.ManageSocket, "storage.archives", nil)
		return
	}
	var q pool.DiskImage
	defer func() { clear(q.Password) }()
	if !readJSON(w, r, &q) {
		return
	}
	s.storageCall(w, r, u, pool.ManageSocket, "storage.manifest", q)
}
