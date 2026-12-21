package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

type stepFunc func(context.Context, pool.CopyStep) (pool.CopyProgress, error)

func copyJob(q pool.CopyRequest, step stepFunc) jobs.Func {
	return func(ctx context.Context, report jobs.Report) error {
		req := pool.CopyStep{CopyRequest: q}
		start := time.Now()
		for {
			if ctx.Err() != nil {
				if req.Token != "" {
					req.Cancel = true
					cancelCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
					_, _ = step(cancelCtx, req)
					cancel()
				}
				return ctx.Err()
			}
			p, e := step(ctx, req)
			if e != nil {
				if errors.Is(e, brokerclient.ErrUnavailable) {
					return errors.New("Speicherdienst nicht erreichbar.")
				}
				return e
			}
			if p.Done {
				report(100, "Kopie abgeschlossen")
				return nil
			}
			if p.Token == "" || p.Total <= 0 || p.Bytes <= 0 || p.Bytes >= p.Total {
				return errors.New("Ungültiger Kopierfortschritt.")
			}
			req.Token = p.Token
			rate := float64(p.Bytes) / time.Since(start).Seconds()
			report(int(100*float64(p.Bytes)/float64(p.Total)), fmt.Sprintf("%.1f / %.1f MiB · %.1f MiB/s · ca. %s", float64(p.Bytes)/(1<<20), float64(p.Total)/(1<<20), rate/(1<<20), (time.Duration(float64(p.Total-p.Bytes)/rate*float64(time.Second))).Round(time.Second)))
		}
	}
}
func (s *Server) handleTransfer(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if r.TLS == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Speicherverwaltung benötigt HTTPS und Broker.")
		return
	}
	if !s.jobsReady(w) {
		return
	}
	var q pool.CopyRequest
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 16384))
	dec.DisallowUnknownFields()
	if dec.Decode(&q) != nil || dec.Decode(new(any)) != io.EOF || !q.Valid() {
		writeError(w, 400, "Quelle oder Ziel ungültig.")
		return
	}
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 200 * time.Second}
	uid, username := sub.UserID, sub.Username
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), "files.copy", uid, copyJob(q, func(ctx context.Context, req pool.CopyStep) (pool.CopyProgress, error) {
		var p pool.CopyProgress
		err := client.Call(ctx, "storage.transfer", uid, username, req, &p)
		return p, err
	}))
	if e != nil {
		writeError(w, 503, "Auftrag konnte nicht gestartet werden.")
		return
	}
	s.audit(r, sub, "files.copy.queue", strconv.FormatInt(id, 10), "ok", q.Source+" → "+q.Target)
	writeJSON(w, http.StatusAccepted, map[string]int64{"id": id})
}
