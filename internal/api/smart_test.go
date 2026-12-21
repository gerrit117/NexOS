package api

import (
	"context"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/smart"
	"github.com/gerrit117/nexos/internal/store"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

func TestCheckRequiresTLS(t *testing.T) {
	w := httptest.NewRecorder()
	new(Server).handlePoolCheck(w, httptest.NewRequest("POST", "/api/v1/storage/check", nil), nil)
	if w.Code != 403 {
		t.Fatal(w.Code)
	}
}

func TestSMARTFlow(t *testing.T) {
	e := newEnv(t)
	ctx := t.Context()
	admin := e.setupAdmin()
	now := time.Now().UTC()
	n := notify.New(e.store, nil)
	id := strings.Repeat("a", 64)
	var snap smart.Snapshot
	n.AddCheck(notify.Check{Prefix: "smart.", Run: func(c context.Context) ([]notify.Finding, error) { return collectFindings(c, e.store, snap, now) }})
	sample := func(state string, count uint64) {
		now = now.Add(time.Minute)
		snap = smart.Snapshot{"sda": {Reading: smart.Reading{ID: id, At: now, State: state, Pending: &count}}}
		n.Sweep(ctx)
	}
	sample("passed", 0)
	sample("warning", 1)
	n.Sweep(ctx)
	get := func() *store.Notification {
		v, err := e.store.NotificationByID(ctx, 1)
		if err != nil {
			t.Fatal(err)
		}
		return v
	}
	if get().Count != 1 {
		t.Fatal("Duplikat")
	}
	if _, err := n.Ack(ctx, 1, "test"); err != nil {
		t.Fatal(err)
	}
	sample("standby", 0)
	sample("unknown", 0)
	if !get().ResolvedAt.IsZero() {
		t.Fatal("Unbekannt")
	}
	sample("warning", 1)
	if get().AckedAt.IsZero() {
		t.Fatal("Unverändert")
	}
	sample("warning", 3)
	if !get().AckedAt.IsZero() || !strings.Contains(get().Diagnosis, "+2") {
		t.Fatal(get())
	}
	sample("failed", 3)
	if get().Severity != "critical" {
		t.Fatal(get())
	}
	sample("passed", 0)
	if get().ResolvedAt.IsZero() {
		t.Fatal("Entwarnung")
	}
	rows, err := e.store.SMARTSamples(ctx, id, now.Add(-time.Hour))
	if err != nil || len(rows) != 6 {
		t.Fatal(len(rows), err)
	}
	if code, _, _ := e.do("GET", "/api/v1/storage/history?id=bad", admin, nil); code != 400 {
		t.Fatal(code)
	}
	if err = e.store.TrimSMART(ctx, now.Add(31*24*time.Hour)); err != nil {
		t.Fatal(err)
	}
	rows, err = e.store.SMARTSamples(ctx, id, now.Add(-time.Hour))
	if err != nil || len(rows) != 0 {
		t.Fatal(len(rows), err)
	}
}
