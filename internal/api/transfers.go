package api

import (
	"context"
	"crypto/rand"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"path"
	"strconv"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type stepFunc func(context.Context, pool.CopyStep) (pool.CopyProgress, error)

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
	s.queueTransfer(w, r, sub, q)
}

func (s *Server) queueTransfer(w http.ResponseWriter, r *http.Request, sub *rbac.Subject, q pool.CopyRequest) {
	req := pool.CopyStep{CopyRequest: q, Session: rand.Text(), Prepare: true}
	data, e := json.Marshal(req)
	if e != nil {
		writeError(w, 400, "Ungültiger Auftrag.")
		return
	}
	kind := "files.copy"
	if q.Move {
		kind = "files.move"
	}
	id, e := s.cfg.Store.CreateTransfer(r.Context(), sub.UserID, kind, data)
	if e != nil {
		writeError(w, 503, "Auftrag nicht gespeichert.")
		return
	}
	if e = s.cfg.Jobs.QueueCopy(r.Context(), id, copyWork(s.cfg.Store, id, req, brokerStep(sub))); e != nil {
		// The persisted job remains available for a later resume.
		s.cfg.Jobs.Changed(id)
	}
	detail := q.Source + " → " + q.Target
	if q.Version != "" {
		detail += fmt.Sprintf(" · Snapshot %s · Sicherung %t", q.Version, q.Safety)
	}
	s.audit(r, sub, kind+".queue", strconv.FormatInt(id, 10), "ok", detail)
	writeJSON(w, http.StatusAccepted, map[string]int64{"id": id})
}

func brokerStep(sub *rbac.Subject) stepFunc {
	client := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 200 * time.Second}
	uid, name := sub.UserID, sub.Username
	return func(ctx context.Context, q pool.CopyStep) (pool.CopyProgress, error) {
		var p pool.CopyProgress
		action := "storage.copy"
		if q.Move {
			action = "storage.move"
		}
		e := client.Call(ctx, action, uid, name, q, &p)
		if errors.Is(e, brokerclient.ErrUnavailable) {
			e = errors.New("Speicherdienst nicht erreichbar.")
		}
		return p, e
	}
}

func copyWork(st *store.Store, id int64, req pool.CopyStep, step stepFunc) jobs.Func {
	return func(ctx context.Context, report jobs.Report) error {
		start := time.Now()
		var baseline int64 = -1
		lastIndex := -1
		verifying := false
		speed := func(p pool.CopyProgress) string {
			if p.Planned > 0 {
				p.Total, p.Bytes, p.Completed = p.Planned, p.Processed, 0
			}
			if lastIndex != p.Completed || verifying != p.Verifying {
				lastIndex = p.Completed
				verifying = p.Verifying
				start = time.Now()
				baseline = p.Bytes
				return ""
			}
			if p.Bytes <= baseline || p.Total <= p.Bytes {
				return ""
			}
			rate := float64(p.Bytes-baseline) / time.Since(start).Seconds()
			remaining := time.Duration(float64(p.Total-p.Bytes) / rate * float64(time.Second)).Round(time.Second)
			return fmt.Sprintf(" · %.1f MiB/s · ca. %s", rate/(1<<20), max(time.Second, remaining))
		}
		remaining := req.ExpectedSize
		for {
			j, e := st.JobByID(ctx, id)
			if e != nil {
				return e
			}
			switch j.State {
			case store.JobPausing:
				return jobs.ErrCopyPaused
			case store.JobCanceling:
				req.Cancel = true
			case store.JobRunning:
			default:
				return errors.New("Auftragsstatus geändert.")
			}
			// Pace the worker outside the broker so other storage actions can proceed.
			if req.RateMiB > 0 && !req.Prepare && !req.Cancel && remaining > 0 {
				delay := time.Second * time.Duration(min(req.BlockSize(), remaining)) / time.Duration(req.RateMiB<<20)
				select {
				case <-ctx.Done():
					return ctx.Err()
				case <-time.After(delay):
				}
			}
			p, e := step(ctx, req)
			if e != nil {
				return e
			}
			if !req.Prepare {
				remaining = p.Total - p.Bytes
			}
			if p.Verifying && req.HoldSource && !req.Released && !req.Cancel {
				req.WaitingRelease = true
				req.Answer = nil
				data, err := json.Marshal(req)
				if err != nil {
					return err
				}
				if err = st.PreparedCopy(ctx, id, data); err != nil {
					return err
				}
				report(50, "Quelle wird noch benötigt")
				return errors.New("Quelle freigeben, sobald das Seeding beendet ist.")
			}
			if p.Question != nil {
				req.Question = p.Question
				req.Answer = nil
				data, err := json.Marshal(req)
				if err != nil {
					return err
				}
				if err = st.PreparedCopy(ctx, id, data); err != nil {
					return err
				}
				return errors.New("Dateikonflikt")
			}
			if p.Comparing {
				report(j.Progress, "Inhalte vergleichen")
				continue
			}
			if p.Done {
				state := store.JobDone
				if p.Canceled {
					state = store.JobCanceled
				} else if p.Omitted > 0 {
					msg := fmt.Sprintf("%d übersprungen", p.Omitted)
					if req.Move {
						msg += " · Quelle beibehalten"
					}
					report(100, msg)
				} else if p.Skipped {
					report(100, "Übersprungen")
				} else {
					if req.Move {
						report(100, "Verschoben")
					} else if req.Version != "" {
						report(100, "Wiederhergestellt")
					} else {
						report(100, "Kopiert")
					}
				}
				if e = st.FinishJob(context.Background(), id, state, ""); e != nil {
					return e
				}
				req.Ack = true
				ack, cancel := context.WithTimeout(context.Background(), 5*time.Second)
				_, _ = step(ack, req)
				cancel()
				return nil
			}
			if req.Prepare {
				req.Prepare = false
				data, e := json.Marshal(req)
				if e != nil {
					return e
				}
				if e = st.PreparedCopy(ctx, id, data); e != nil {
					return e
				}
				continue
			}
			if req.Move {
				fraction := float64(0)
				if p.Total > 0 && p.Bytes < p.Total {
					fraction = float64(p.Bytes) / float64(p.Total)
				}
				if p.Entries > 0 {
					fraction = (float64(p.Completed) + fraction) / float64(p.Entries)
				}
				pct := int(50 * fraction)
				label := "Kopieren"
				if p.Verifying {
					label = "Ziel prüfen"
					pct += 50
				}
				report(min(pct, 99), label+speed(p))
				continue
			}
			if p.Entries > 0 {
				pct := float64(p.Completed)
				if p.Total > 0 && p.Bytes < p.Total {
					pct += float64(p.Bytes) / float64(p.Total)
				}
				report(int(100*pct/float64(p.Entries)), fmt.Sprintf("%d von %d Einträgen", p.Completed, p.Entries)+speed(p))
				continue
			}
			if p.Total <= 0 || p.Bytes <= 0 || p.Bytes >= p.Total {
				return errors.New("Ungültiger Kopierfortschritt.")
			}
			msg := fmt.Sprintf("%.1f / %.1f MiB", float64(p.Bytes)/(1<<20), float64(p.Total)/(1<<20))
			msg += speed(p)
			report(int(100*float64(p.Bytes)/float64(p.Total)), msg)
		}
	}
}

func (s *Server) handleCopyControl(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.jobsReady(w) {
		return
	}
	id, ok := jobID(w, r)
	if !ok {
		return
	}
	j, e := s.cfg.Store.JobByID(r.Context(), id)
	if e != nil {
		writeError(w, 404, "Auftrag nicht gefunden.")
		return
	}
	s.controlCopy(w, r, sub, j, path.Base(r.URL.Path))
}
func (s *Server) controlCopy(w http.ResponseWriter, r *http.Request, sub *rbac.Subject, j *store.Job, action string) {
	if r.TLS == nil || !sub.IsAdmin || sub.UserID != j.UserID {
		writeError(w, 403, "Kein Zugriff auf diesen Auftrag.")
		return
	}
	st := s.cfg.Store
	ctx := r.Context()
	data, e := st.CopyRequest(ctx, j.ID, sub.UserID)
	var req pool.CopyStep
	if e != nil || json.Unmarshal(data, &req) != nil || !req.Valid() || req.Session == "" {
		writeError(w, 409, "Auftrag nicht verfügbar.")
		return
	}
	if action == "transfer" {
		w.Header().Set("Cache-Control", "no-store")
		writeJSON(w, 200, req.CopyRequest)
		return
	}
	if action == "conflict" {
		if j.State != store.JobPaused || req.Question == nil {
			writeError(w, 409, "Kein offener Konflikt.")
			return
		}
		w.Header().Set("Cache-Control", "no-store")
		writeJSON(w, 200, struct {
			*pool.FileCollision
			Source string `json:"source"`
			Target string `json:"target"`
		}{req.Question, req.Source, req.Target})
		return
	}
	if action == "release" {
		var body struct {
			Finished bool `json:"seedingFinished"`
		}
		if !readJSON(w, r, &body) {
			return
		}
		if !body.Finished || !j.WaitingRelease || !req.WaitingRelease || !req.HoldSource || !req.Move || req.Released || j.State != store.JobPaused {
			writeError(w, 409, "Quelle noch nicht freigegeben.")
			return
		}
		req.WaitingRelease = false
		req.Released = true
	} else if req.WaitingRelease && action != "cancel" {
		writeError(w, 409, "Seeding zuerst abschließen.")
		return
	}
	if action == "resolve" {
		var a pool.Resolution
		dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1024))
		dec.DisallowUnknownFields()
		if dec.Decode(&a) != nil || dec.Decode(new(any)) != io.EOF || a.Rule == "ask" || !pool.FileRule(a.Rule, req.Move) {
			writeError(w, 400, "Ungültige Auswahl.")
			return
		}
		if j.State != store.JobPaused || req.Question == nil || a.Key != req.Question.Key {
			writeError(w, 409, "Konflikt hat sich geändert.")
			return
		}
		req.Answer = &a
		req.Question = nil
	}
	if action == "resume" && j.Scheduled {
		roles, err := st.StorageRoles(ctx)
		if err != nil {
			s.internal(w, err)
			return
		}
		var pools []pool.Status
		client := brokerclient.Client{Socket: pool.Socket, Timeout: 6 * time.Second}
		if client.Call(ctx, "storage.list", sub.UserID, sub.Username, nil, &pools) != nil || !ruleSharesReady(store.StorageRule{Source: req.Source, Target: req.Target}, pools) {
			writeError(w, 409, "Freigaben nicht verfügbar.")
			return
		}
		poolReserve(&req.CopyRequest, pools, roles)
		if !targetSpace(req.CopyRequest, pools) {
			writeError(w, 409, "Ziel hat zu wenig freien Speicher für Datei und Reserve.")
			return
		}
	}
	work := copyWork(st, j.ID, req, brokerStep(sub))
	switch {
	case action == "resolve" || action == "release":
		updated, err := json.Marshal(req)
		if err != nil {
			writeError(w, 500, "Auswahl nicht gespeichert.")
			return
		}
		e = s.cfg.Jobs.ResolveCopy(ctx, j.ID, work, data, updated)
	case action == "resume" && j.State == store.JobPaused && req.Question == nil:
		var updated []byte
		updated, e = json.Marshal(req)
		if e == nil {
			e = s.cfg.Jobs.ResolveCopy(ctx, j.ID, work, data, updated)
		}
	case action == "cancel" && j.State == store.JobPaused:
		if e = st.CopyState(ctx, j.ID, j.State, store.JobCanceling, ""); e == nil {
			if e = work(ctx, func(int, string) {}); e != nil {
				_ = st.ParkCopy(context.Background(), j.ID, e.Error())
			}
		}
	case (action == "pause" || action == "cancel") && (j.State == store.JobQueued || j.State == store.JobRunning):
		to := store.JobPausing
		if action == "cancel" {
			to = store.JobCanceling
		}
		e = st.CopyState(ctx, j.ID, j.State, to, "")
	default:
		e = store.ErrNotFound
	}
	s.cfg.Jobs.Changed(j.ID)
	if e != nil {
		writeError(w, 409, "Auftragsstatus prüfen.")
		return
	}
	s.audit(r, sub, j.Kind+"."+action, strconv.FormatInt(j.ID, 10), "ok", "")
	w.WriteHeader(http.StatusNoContent)
}
