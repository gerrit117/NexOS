package api

import (
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"testing"
)

func TestStorageRuleCopy(t *testing.T) {
	r := store.StorageRule{Source: "1", Target: "2", Conflict: "ask", Exclude: []string{"*.part", "private"}}
	q, ok := ruleCopy(r, "Fertig/Spiel.iso")
	if !ok || q.Move || q.To != "Spiel.iso" || q.Conflict != "ask" || q.Source != "1" || q.Target != "2" {
		t.Fatal(q)
	}
	for _, name := range []string{"Private/a", "dl.PART", "../x", "/a", "a//b"} {
		if _, ok := ruleCopy(r, name); ok {
			t.Fatal(name)
		}
	}
	for _, mask := range []string{"[", "x/y", ""} {
		r.Exclude = []string{mask}
		if _, ok := ruleCopy(r, ""); ok {
			t.Fatal(mask)
		}
	}
	r.Exclude = nil
	r.Conflict = "replace"
	if _, ok := ruleCopy(r, ""); ok {
		t.Fatal("overwrite")
	}
	r.Conflict = "keep"
	r.Target = "1"
	if _, ok := ruleCopy(r, ""); ok {
		t.Fatal("same share")
	}
}

func TestStorageRuleShares(t *testing.T) {
	r := store.StorageRule{Source: "1", Target: "2"}
	a := pool.Dataset{ID: "1", Mounted: true, Folder: &pool.Folder{ID: "1"}, Name: "demo/source"}
	b := pool.Dataset{ID: "2", Mounted: true, Folder: &pool.Folder{ID: "2"}, Name: "demo/target"}
	list := []pool.Status{{Name: "demo", Health: "ONLINE", Filesystems: []pool.Dataset{a, b}}}
	if !ruleSharesReady(r, list) {
		t.Fatal("online")
	}
	if ruleSharesReady(r, append(list, list...)) {
		t.Fatal("ambiguous")
	}
	list[0].Filesystems[1].KeyState = "unavailable"
	if ruleSharesReady(r, list) {
		t.Fatal("locked")
	}
	list[0].Filesystems = []pool.Dataset{a}
	if ruleSharesReady(r, list) {
		t.Fatal("offline")
	}
}

func TestStorageRuleRevision(t *testing.T) {
	e := newEnv(t)
	ctx := t.Context()
	plan, err := e.store.StorageRules(ctx)
	if err != nil {
		t.Fatal(err)
	}
	plan.Assignments["games"] = store.StorageRule{Source: "1", Target: "2", Conflict: "skip"}
	if saved, err := e.store.SaveStorageRules(ctx, plan); err != nil || !saved {
		t.Fatal(err)
	}
	if saved, err := e.store.SaveStorageRules(ctx, plan); err != nil || saved {
		t.Fatal("stale", err)
	}
	loaded, err := e.store.StorageRules(ctx)
	if err != nil || loaded.Revision != 1 || loaded.Assignments["games"].Target != "2" {
		t.Fatal(loaded, err)
	}
	admin := e.setupAdmin()
	e.createUser(admin, "reader", rbac.StorageRead)
	reader := e.login("reader", "passwort-fuer-reader")
	for _, method := range []string{"GET", "PUT", "POST"} {
		url := "/api/v1/storage/rules"
		if method == "POST" {
			url += "/apply"
		}
		if code, _, _ := e.do(method, url, reader, map[string]any{}); code != 403 {
			t.Fatal(code)
		}
		if code, _, _ := e.do(method, url, admin, map[string]any{}); code != 403 {
			t.Fatal(code)
		}
	}
}
