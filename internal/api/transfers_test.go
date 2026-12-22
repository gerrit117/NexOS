package api

import (
	"context"
	"encoding/json"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCopyRecovery(t *testing.T) {
	for _, kind := range []string{"files.copy", "files.move"} {
		t.Run(kind, func(t *testing.T) { testTransferRecovery(t, kind) })
	}
}
func testTransferRecovery(t *testing.T, kind string) {
	st := newEnv(t).store
	ctx := t.Context()
	uid, e := st.CreateUser(ctx, "copyuser", "unused", true, nil)
	if e != nil {
		t.Fatal(e)
	}
	q := pool.CopyStep{Prepare: true, Session: "private", CopyRequest: pool.CopyRequest{Move: kind == "files.move", Source: "1", Target: "2", Path: "data", To: "data"}}
	data, _ := json.Marshal(q)
	id, e := st.CreateTransfer(ctx, uid, kind, data)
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
		if s.Move != (kind == "files.move") || s.Session != q.Session || s.Prepare != (calls == 1) || s.Ack != (calls == 4) {
			t.Fatal(calls, s)
		}
		if calls == 2 {
			if e := st.CopyState(ctx, id, "running", "pausing", ""); e != nil {
				t.Fatal(e)
			}
			return pool.CopyProgress{Verifying: s.Move, Entries: 1, Bytes: 10, Total: 20}, nil
		}
		if calls == 4 {
			j, e := st.JobByID(ctx, id)
			if e != nil || j.Kind != kind || j.Resumable || j.State != "done" {
				t.Fatal(j, e)
			}
		}
		return pool.CopyProgress{Done: calls >= 3}, nil
	}
	report := func(n int, msg string) {
		if kind == "files.move" && n != 100 && (n != 75 || msg != "Ziel prüfen") {
			t.Fatal(n, msg)
		}
	}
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

func TestPrivateConflictAfterRecovery(t *testing.T) {
	st := newEnv(t).store
	ctx := t.Context()
	uid, e := st.CreateUser(ctx, "owner", "unused", true, nil)
	if e != nil {
		t.Fatal(e)
	}
	q := pool.CopyStep{Session: "private", CopyRequest: pool.CopyRequest{Source: "1", Target: "2", Path: "private.jpg", To: "b", Conflict: "ask"}}
	raw, _ := json.Marshal(q)
	id, e := st.CreateTransfer(ctx, uid, "files.copy", raw)
	if e != nil {
		t.Fatal(e)
	}
	if st.CopyState(ctx, id, "paused", "queued", "") != nil || st.StartJob(ctx, id) != nil {
		t.Fatal("start")
	}
	step := func(context.Context, pool.CopyStep) (pool.CopyProgress, error) {
		return pool.CopyProgress{Question: &pool.FileCollision{Key: "current", Path: q.Path, To: q.To}}, nil
	}
	if e = copyWork(st, id, q, step)(ctx, func(int, string) {}); e == nil {
		t.Fatal("expected wait")
	}
	if _, e = st.RecoverJobs(ctx); e != nil {
		t.Fatal(e)
	}
	j, e := st.JobByID(ctx, id)
	if e != nil || !j.NeedsDecision {
		t.Fatal(j, e)
	}
	public, _ := json.Marshal(j)
	if strings.Contains(string(public), "private") {
		t.Fatal("leaked path")
	}
	s := &Server{cfg: Config{Store: st}}
	for _, tc := range []struct {
		user   int64
		action string
		status int
	}{{uid + 1, "transfer", 403}, {uid, "transfer", 200}, {uid + 1, "conflict", 403}, {uid, "conflict", 200}, {uid, "resolve", 409}} {
		r := httptest.NewRequest("POST", "https://example.test/", strings.NewReader(`{"key":"stale","rule":"replace"}`))
		w := httptest.NewRecorder()
		s.controlCopy(w, r, &rbac.Subject{UserID: tc.user, IsAdmin: true}, j, tc.action)
		if w.Code != tc.status {
			t.Fatal(w.Code)
		}
		if w.Code == 200 && (!strings.Contains(w.Body.String(), "private.jpg") || strings.Contains(w.Body.String(), "Session")) {
			t.Fatal("incorrect payload")
		}
	}
	pending, e := st.CopyRequest(ctx, id, uid)
	if e != nil {
		t.Fatal(e)
	}
	if st.ResolveCopy(ctx, id, raw, raw) == nil || st.ResolveCopy(ctx, id, pending, raw) != nil || st.ResolveCopy(ctx, id, pending, raw) == nil {
		t.Fatal("stale answer")
	}
}
