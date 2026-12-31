package api

import (
	"context"
	"fmt"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func poolOperation(kind string) bool {
	return kind == "storage.scan" || kind == "storage.check" || kind == "storage.import"
}

func poolProgress(devices []pool.Choice, steps map[string]string) (int, string) {
	count := 0
	for _, d := range devices {
		if steps[d.Device] == "OK" {
			count++
		}
	}
	if count == len(devices) {
		return 90, "ZFS-Status prüfen"
	}
	return max(1, 90*count/len(devices)), fmt.Sprintf("%d von %d Geräten geprüft", count, len(devices))
}

// Keep credentials in the request only. A closed browser must not interrupt cleanup.
func (s *Server) trackPool(ctx context.Context, u *rbac.Subject, kind, socket string, q pool.Request, run func(context.Context) error) error {
	if err := ctx.Err(); err != nil {
		return err
	}
	if s.cfg.Jobs == nil {
		return run(ctx)
	}
	id, err := s.cfg.Store.CreateJob(ctx, kind, u.UserID)
	if err != nil {
		return brokerclient.ErrUnavailable
	}
	work, cancel := context.WithTimeout(context.WithoutCancel(ctx), 210*time.Second)
	defer cancel()
	if err = s.cfg.Store.StartJob(work, id); err != nil {
		_ = s.cfg.Store.FinishJob(work, id, store.JobFailed, "Start fehlgeschlagen")
		return brokerclient.ErrUnavailable
	}
	if err = s.linkImport(work, u.UserID, id, q); err != nil {
		_ = s.cfg.Store.FinishJob(work, id, store.JobFailed, "Entwurf nicht lesbar")
		s.cfg.Jobs.Changed(id)
		return brokerclient.ErrUnavailable
	}
	update := func(steps map[string]string) {
		pct, msg := poolProgress(q.Devices, steps)
		if s.cfg.Store.JobProgress(work, id, pct, msg) == nil {
			s.cfg.Jobs.Changed(id)
		}
	}
	update(nil)
	done := make(chan struct{})
	go func() {
		defer close(done)
		if q.Job == "" {
			return
		}
		client := brokerclient.Client{Socket: socket, Timeout: 2 * time.Second}
		ticker := time.NewTicker(time.Second)
		defer ticker.Stop()
		previous := 1
		for {
			select {
			case <-work.Done():
				return
			case <-ticker.C:
				var steps map[string]string
				if client.Call(work, "storage.progress", u.UserID, u.Username, q.Job, &steps) == nil {
					if pct, _ := poolProgress(q.Devices, steps); pct > previous {
						update(steps)
						previous = pct
					}
				}
			}
		}
	}()
	err = run(work)
	cancel()
	<-done
	finish, stop := context.WithTimeout(context.Background(), 4*time.Second)
	defer stop()
	state, msg := store.JobDone, ""
	if err != nil {
		state, msg = store.JobFailed, "Status unter Speicher prüfen."
	} else {
		_ = s.cfg.Store.JobProgress(finish, id, 100, map[string]string{"storage.scan": "Pool gefunden", "storage.check": "Prüfimport abgeschlossen", "storage.import": "Pool übernommen"}[kind])
	}
	if e := s.cfg.Store.FinishJob(finish, id, state, msg); e != nil {
		s.cfg.Logger.Error("Importstatus nicht gespeichert", "job", id)
	} else {
		s.cfg.Jobs.Changed(id)
	}
	return err
}
