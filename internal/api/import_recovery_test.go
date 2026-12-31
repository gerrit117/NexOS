package api

import (
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"testing"
)

func TestImportReconcile(t *testing.T) {
	c := store.ImportCheck{GUID: "42", Name: "archive", Kind: "storage.import", State: store.JobFailed}
	active := []pool.Status{{GUID: c.GUID, Name: c.Name, Health: "ONLINE"}}
	known := []pool.Registration{{GUID: c.GUID, Name: c.Name}}
	if reconcile(c, nil, nil).Blocked || reconcile(c, active, known).State != "managed" || reconcile(c, nil, known).State != "registered" || reconcile(c, active, nil).State != "active" {
		t.Fatal("state")
	}
	active[0].ReadOnly = true
	if reconcile(c, active, known).State != "inspect" {
		t.Fatal("read only")
	}
	active[0].GUID = "111"
	if reconcile(c, active, known).State != "conflict" {
		t.Fatal("replacement")
	}
	c.State = store.JobDone
	if !reconcile(c, nil, nil).Blocked {
		t.Fatal("registration lost")
	}
}

func TestImportAfterRestart(t *testing.T) {
	e := newEnv(t)
	e.setupAdmin()
	ctx := t.Context()
	s := New(Config{Store: e.store})
	u := &rbac.Subject{UserID: 1}
	if ok, err := e.store.SaveImportDraft(ctx, 1, 0, `{"source":"zfs","identities":["a","b"]}`); !ok || err != nil {
		t.Fatal(err)
	}
	id, err := e.store.CreateJob(ctx, "storage.scan", 1)
	if err != nil {
		t.Fatal(err)
	}
	q := pool.Request{Identities: map[string]string{"sdb1": "b", "sdc1": "a"}}
	if err = s.linkImport(ctx, 1, id, q); err != nil {
		t.Fatal(err)
	}
	if r := s.recoveryStatus(ctx, u, 1); r == nil || r.State != "running" {
		t.Fatal(r)
	}
	if _, err = e.store.RecoverJobs(ctx); err != nil {
		t.Fatal(err)
	}
	if r := s.recoveryStatus(ctx, u, 1); r == nil || r.State != "retry" || r.Blocked {
		t.Fatal(r)
	}
	if r := s.recoveryStatus(ctx, u, 2); r != nil {
		t.Fatal("stale revision")
	}
}
