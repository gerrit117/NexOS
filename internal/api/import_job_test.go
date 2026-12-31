package api

import (
	"context"
	"errors"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"net/http"
	"strings"
	"testing"
)

func TestImportProgress(t *testing.T) {
	e, runner, admin := jobsEnv(t)
	s := New(Config{Store: e.store, Jobs: runner})
	u := &rbac.Subject{UserID: 1, Username: "test"}
	q := pool.Request{Devices: []pool.Choice{{Device: "sdb1"}, {Device: "sdc1"}}}
	if pct, _ := poolProgress(q.Devices, map[string]string{"sdb1": "OK", "other": "OK"}); pct != 45 {
		t.Fatal(pct)
	}
	if pct, _ := poolProgress(q.Devices, map[string]string{"sdb1": "OK", "sdc1": "OK"}); pct != 90 {
		t.Fatal(pct)
	}
	for _, kind := range []string{"storage.scan", "storage.check", "storage.import"} {
		ctx, cancel := context.WithCancel(t.Context())
		var id int64
		fail := kind == "storage.check"
		err := s.trackPool(ctx, u, kind, "", q, func(work context.Context) error {
			cancel()
			if work.Err() != nil {
				t.Fatal("request canceled the operation")
			}
			list, e1 := e.store.ListJobs(t.Context(), 1)
			if e1 != nil || len(list) != 1 || list[0].State != store.JobRunning || list[0].Kind != kind {
				t.Fatal(e1, list)
			}
			id = list[0].ID
			if code, _, _ := e.do("POST", "/api/v1/jobs/"+itoa(int(id))+"/cancel", admin, nil); code != http.StatusConflict {
				t.Fatal(code)
			}
			if fail {
				return errors.New("private device sdb1")
			}
			return nil
		})
		cancel()
		j, e1 := e.store.JobByID(t.Context(), id)
		if e1 != nil || (err != nil) != fail || fail && j.State != store.JobFailed || !fail && (j.State != store.JobDone || j.Progress != 100) || strings.Contains(j.Error+j.Message, "sdb1") {
			t.Fatal(j, err, e1)
		}
	}
}
