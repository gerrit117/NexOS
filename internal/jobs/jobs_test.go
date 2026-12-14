package jobs

import (
	"context"
	"errors"
	"path/filepath"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/store"
)

func setup(t *testing.T) (*Runner, *store.Store) {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	r := New(st, nil, 2)
	t.Cleanup(func() { r.Close(); st.Close() })
	return r, st
}

func waitState(t *testing.T, st *store.Store, id int64, want string) store.Job {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if j, err := st.JobByID(context.Background(), id); err == nil && j.State == want {
			return *j
		}
		time.Sleep(10 * time.Millisecond)
	}
	j, _ := st.JobByID(context.Background(), id)
	t.Fatalf("zustand %q erwartet, bekommen %+v", want, j)
	return store.Job{}
}

func TestRunDoneWithEvents(t *testing.T) {
	r, st := setup(t)
	r.Register("ok", func(ctx context.Context, rep Report) error { rep(50, "halb"); return nil })
	ev, unsub := r.Subscribe()
	defer unsub()
	id, err := r.Submit(context.Background(), "ok", 0)
	if err != nil {
		t.Fatal(err)
	}
	if j := waitState(t, st, id, store.JobDone); j.Progress != 100 {
		t.Fatalf("%+v", j)
	}
	seen := map[string]bool{}
	timeout := time.After(2 * time.Second)
	for !seen[store.JobDone] {
		select {
		case e := <-ev:
			seen[e.Job.State] = true
		case <-timeout:
			t.Fatalf("ereignisse: %v", seen)
		}
	}
	if !seen[store.JobQueued] || !seen[store.JobRunning] {
		t.Fatalf("ereignisse: %v", seen)
	}
}

func TestUnknownKind(t *testing.T) {
	r, _ := setup(t)
	if _, err := r.Submit(context.Background(), "gibtsnicht", 0); !errors.Is(err, ErrUnknownKind) {
		t.Fatalf("%v", err)
	}
}

func TestFailAndPanic(t *testing.T) {
	r, st := setup(t)
	r.Register("fail", func(context.Context, Report) error { return errors.New("kaputt") })
	r.Register("panic", func(context.Context, Report) error { panic("bumm") })
	a, _ := r.Submit(context.Background(), "fail", 0)
	b, _ := r.Submit(context.Background(), "panic", 0)
	if j := waitState(t, st, a, store.JobFailed); j.Error != "kaputt" {
		t.Fatalf("%+v", j)
	}
	if j := waitState(t, st, b, store.JobFailed); j.Error == "" {
		t.Fatalf("%+v", j)
	}
}

func TestCancelRunning(t *testing.T) {
	r, st := setup(t)
	started := make(chan struct{})
	r.Register("wait", func(ctx context.Context, _ Report) error {
		close(started)
		<-ctx.Done()
		return ctx.Err()
	})
	id, _ := r.Submit(context.Background(), "wait", 0)
	<-started
	if err := r.Cancel(context.Background(), id); err != nil {
		t.Fatal(err)
	}
	waitState(t, st, id, store.JobCanceled)
	if err := r.Cancel(context.Background(), id); !errors.Is(err, store.ErrNotFound) {
		t.Fatalf("zweiter abbruch: %v", err)
	}
}
