package api

import (
	"context"
	"encoding/json"
	"github.com/gerrit117/nexos/internal/pool"
	"testing"
)

func TestCopyRecovery(t *testing.T) {
	st := newEnv(t).store
	ctx := t.Context()
	uid, e := st.CreateUser(ctx, "copyuser", "unused", true, nil)
	if e != nil {
		t.Fatal(e)
	}
	q := pool.CopyStep{Prepare: true, Session: "private", CopyRequest: pool.CopyRequest{Source: "1", Target: "2", Path: "data", To: "data"}}
	data, _ := json.Marshal(q)
	id, e := st.CreateCopy(ctx, uid, data)
	if e != nil {
		t.Fatal(e)
	}
	start := func() {
		if st.CopyState(ctx, id, "paused", "queued", "") != nil || st.CopyState(ctx, id, "paused", "queued", "") == nil || st.StartJob(ctx, id) != nil {
			t.Fatal("state transition")
		}
	}
	start()
	if _, e = st.CopyRequest(ctx, id, uid+1); e == nil {
		t.Fatal("foreign job")
	}
	calls := 0
	step := func(ctx context.Context, s pool.CopyStep) (pool.CopyProgress, error) {
		calls++
		if s.Session != q.Session || s.Prepare != (calls == 1) || s.Ack != (calls == 4) {
			t.Fatal(calls, s)
		}
		if calls == 2 {
			if e := st.CopyState(ctx, id, "running", "pausing", ""); e != nil {
				t.Fatal(e)
			}
			return pool.CopyProgress{Bytes: 10, Total: 20}, nil
		}
		if calls == 4 {
			j, e := st.JobByID(ctx, id)
			if e != nil || j.Resumable || j.State != "done" {
				t.Fatal(j, e)
			}
		}
		return pool.CopyProgress{Done: calls >= 3}, nil
	}
	report := func(int, string) {}
	if copyWork(st, id, q, step)(ctx, report) == nil || calls != 2 {
		t.Fatal(calls)
	}
	if _, e = st.RecoverJobs(ctx); e != nil {
		t.Fatal(e)
	}
	data, e = st.CopyRequest(ctx, id, uid)
	if e != nil || json.Unmarshal(data, &q) != nil || q.Prepare {
		t.Fatal(e)
	}
	start()
	if e = copyWork(st, id, q, step)(ctx, report); e != nil || calls != 4 {
		t.Fatal(e, calls)
	}
}
