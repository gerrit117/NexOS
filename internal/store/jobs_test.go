package store

import (
	"context"
	"errors"
	"path/filepath"
	"testing"
	"time"
)

func openTest(t *testing.T) *Store {
	t.Helper()
	st, err := Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	return st
}

func TestJobLifecycle(t *testing.T) {
	ctx := context.Background()
	st := openTest(t)
	id, err := st.CreateJob(ctx, "test.sleep", 0)
	if err != nil {
		t.Fatal(err)
	}
	// Fortschritt nur im Zustand running
	if err := st.JobProgress(ctx, id, 10, "x"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("progress vor start: %v", err)
	}
	if err := st.StartJob(ctx, id); err != nil {
		t.Fatal(err)
	}
	if err := st.StartJob(ctx, id); !errors.Is(err, ErrNotFound) {
		t.Fatalf("doppelter start: %v", err)
	}
	if err := st.JobProgress(ctx, id, 150, "halb"); err != nil {
		t.Fatal(err)
	}
	j, _ := st.JobByID(ctx, id)
	if j.State != JobRunning || j.Progress != 100 || j.Message != "halb" || j.StartedAt.IsZero() {
		t.Fatalf("%+v", j)
	}
	if err := st.FinishJob(ctx, id, JobDone, ""); err != nil {
		t.Fatal(err)
	}
	j, _ = st.JobByID(ctx, id)
	if j.State != JobDone || j.Progress != 100 || j.FinishedAt.IsZero() {
		t.Fatalf("%+v", j)
	}
	if err := st.FinishJob(ctx, id, "weird", ""); err == nil {
		t.Fatal("ungültiger endzustand muss fehler liefern")
	}
	if _, err := st.JobByID(ctx, 9999); !errors.Is(err, ErrNotFound) {
		t.Fatalf("%v", err)
	}
}

func TestJobCancelNotOverwritten(t *testing.T) {
	ctx := context.Background()
	st := openTest(t)
	id, _ := st.CreateJob(ctx, "test.sleep", 0)
	st.StartJob(ctx, id)
	if err := st.FinishJob(ctx, id, JobCanceled, "abgebrochen"); err != nil {
		t.Fatal(err)
	}
	if err := st.FinishJob(ctx, id, JobDone, ""); !errors.Is(err, ErrNotFound) {
		t.Fatalf("endzustand überschrieben: %v", err)
	}
	j, _ := st.JobByID(ctx, id)
	if j.State != JobCanceled {
		t.Fatalf("%+v", j)
	}
}

func TestPurgeJobs(t *testing.T) {
	st := openTest(t)
	ctx := context.Background()
	old, _ := st.CreateJob(ctx, "alt", 0)
	young, _ := st.CreateJob(ctx, "jung", 0)
	waiting, _ := st.CreateJob(ctx, "wartet", 0)
	for _, id := range []int64{old, young} {
		if err := st.FinishJob(ctx, id, JobDone, ""); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := st.db.ExecContext(ctx, `UPDATE jobs SET finished_at = ? WHERE id = ?`, time.Now().Add(-48*time.Hour).Unix(), old); err != nil {
		t.Fatal(err)
	}
	n, err := st.PurgeJobs(ctx, time.Now().Add(-24*time.Hour))
	if err != nil || n != 1 {
		t.Fatalf("gelöscht: %d %v", n, err)
	}
	if _, err := st.JobByID(ctx, old); err != ErrNotFound {
		t.Fatalf("alter auftrag noch da: %v", err)
	}
	for _, id := range []int64{young, waiting} {
		if _, err := st.JobByID(ctx, id); err != nil {
			t.Fatalf("auftrag %d fehlt: %v", id, err)
		}
	}
}

func TestRecoverJobs(t *testing.T) {
	ctx := context.Background()
	st := openTest(t)
	a, _ := st.CreateJob(ctx, "a", 0)
	b, _ := st.CreateJob(ctx, "b", 0)
	c, _ := st.CreateJob(ctx, "c", 0)
	st.StartJob(ctx, b)
	st.StartJob(ctx, c)
	st.FinishJob(ctx, c, JobDone, "")
	n, err := st.RecoverJobs(ctx)
	if err != nil || n != 2 {
		t.Fatalf("n=%d err=%v", n, err)
	}
	for _, id := range []int64{a, b} {
		if j, _ := st.JobByID(ctx, id); j.State != JobFailed || j.Error == "" {
			t.Fatalf("%+v", j)
		}
	}
	if j, _ := st.JobByID(ctx, c); j.State != JobDone {
		t.Fatalf("fertiger auftrag verändert: %+v", j)
	}
	list, _ := st.ListJobs(ctx, 0)
	if len(list) != 3 || list[0].ID != c {
		t.Fatalf("reihenfolge: %+v", list)
	}
}
