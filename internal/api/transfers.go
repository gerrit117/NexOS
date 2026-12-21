package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path"
	"strconv"
	"strings"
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
				if p.Skipped {
					report(100, "Übersprungen")
				} else {
					report(100, "Kopiert")
				}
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
	step := func(ctx context.Context, req pool.CopyStep) (pool.CopyProgress, error) {
		var p pool.CopyProgress
		err := client.Call(ctx, "storage.transfer", uid, username, req, &p)
		return p, err
	}
	work := copyJob(q, step)
	if q.Directory {
		work = folderJob(q, step, func(ctx context.Context, relative string) ([]pool.Entry, error) {
			var entries []pool.Entry
			err := client.Call(ctx, "storage.files", uid, username, pool.FileRequest{ID: q.Source, Op: "tree", Path: relative}, &entries)
			return entries, err
		})
	}
	id, e := s.cfg.Jobs.SubmitFunc(r.Context(), "files.copy", uid, work)
	if e != nil {
		writeError(w, 503, "Auftrag konnte nicht gestartet werden.")
		return
	}
	s.audit(r, sub, "files.copy.queue", strconv.FormatInt(id, 10), "ok", q.Source+" → "+q.Target)
	writeJSON(w, http.StatusAccepted, map[string]int64{"id": id})
}

type treeList func(context.Context, string) ([]pool.Entry, error)

// Enumerate first so a destination created during copying cannot enter the work list.
func folderJob(q pool.CopyRequest, step stepFunc, list treeList) jobs.Func {
	return func(ctx context.Context, report jobs.Report) error {
		type item struct {
			rel string
			dir bool
		}
		items := []item{{"", true}}
		for i := 0; i < len(items); i++ {
			if !items[i].dir {
				continue
			}
			if ctx.Err() != nil {
				return ctx.Err()
			}
			entries, e := list(ctx, path.Join(q.Path, items[i].rel))
			if e != nil {
				return e
			}
			for _, f := range entries {
				rel := path.Join(items[i].rel, f.Name)
				if len(items) >= 50000 || strings.Count(rel, "/") >= 48 || path.Base(f.Name) != f.Name || f.Name == ".." || f.Name == "." {
					return errors.New("Ordner zu groß oder ungültiger Eintrag.")
				}
				items = append(items, item{rel, f.Directory})
			}
		}
		root, e := step(ctx, pool.CopyStep{CopyRequest: q})
		if e != nil {
			return e
		}
		if root.Skipped {
			report(100, "Übersprungen")
			return nil
		}
		if root.Destination == "" {
			return errors.New("Zielordner fehlt.")
		}
		for i, x := range items[1:] {
			if ctx.Err() != nil {
				return ctx.Err()
			}
			sub := q
			sub.Directory = x.dir
			sub.Conflict = ""
			sub.Path = path.Join(q.Path, x.rel)
			sub.To = path.Join(root.Destination, x.rel)
			show := func(p int, _ string) {
				report((i*100+p)/(len(items)-1), fmt.Sprintf("%d von %d Einträgen", i+p/100, len(items)-1))
			}
			if x.dir {
				if _, e = step(ctx, pool.CopyStep{CopyRequest: sub}); e != nil {
					return e
				}
				show(100, "")
			} else if e = copyJob(sub, step)(ctx, show); e != nil {
				return e
			}
		}
		report(100, "Ordner kopiert")
		return nil
	}
}
