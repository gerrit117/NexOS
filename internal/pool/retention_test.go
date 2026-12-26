package pool

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestTrashRetention(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	ctx := t.Context()
	root := t.TempDir()
	const id = "44"
	now := time.Now()
	for _, days := range []int{-1, 1, 6, 365} {
		if setTrashDays(id, days) == nil {
			t.Fatal(days)
		}
	}
	if setTrashDays("../escape", 30) == nil {
		t.Fatal("invalid id")
	}
	put := func(name string) string {
		t.Helper()
		full := filepath.Join(root, name)
		if e := os.WriteFile(full, []byte("original"), 0600); e != nil {
			t.Fatal(e)
		}
		if e := os.Chtimes(full, time.Unix(10, 0), time.Unix(10, 0)); e != nil {
			t.Fatal(e)
		}
		if _, e := filesAt(ctx, root, FileRequest{ID: id, Op: "trash", Path: name}); e != nil {
			t.Fatal(e)
		}
		entries, e := os.ReadDir(filepath.Join(root, trash))
		if e != nil {
			t.Fatal(e)
		}
		for _, item := range entries {
			if item.Name()[13:] == name {
				return item.Name()
			}
		}
		t.Fatal(name)
		return ""
	}
	plan := func() trashPlan {
		p, e := readTrashPlan(id)
		if e != nil {
			t.Fatal(e)
		}
		return p
	}
	path := func(name string) string { return filepath.Join(root, trash, name) }
	exists := func(name string) bool { _, e := os.Lstat(path(name)); return e == nil }
	before := put("before")
	if plan().Days != 0 || len(plan().Entries) != 0 {
		t.Fatal("default enabled")
	}
	if e := setTrashDays(id, 7); e != nil {
		t.Fatal(e)
	}
	first := put("one")
	restored := put("restore")
	if _, e := filesAt(ctx, root, FileRequest{ID: id, Op: "restore", Path: restored, To: "safe"}); e != nil || len(plan().Entries) != 1 {
		t.Fatal(e)
	}
	if e := expireTrash(ctx, root, id, plan(), now.Add(6*24*time.Hour)); e != nil || !exists(first) {
		t.Fatal(e)
	}
	if e := os.MkdirAll(filepath.Join(root, "folder", "sub"), 0700); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(root, "folder", "sub", "file"), []byte("x"), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := filesAt(ctx, root, FileRequest{ID: id, Op: "trash", Path: "folder"}); e != nil {
		t.Fatal(e)
	}
	later := now.Add(8 * 24 * time.Hour)
	if e := expireTrash(ctx, root, id, plan(), later); e != nil || exists(first) || !exists(before) || len(plan().Entries) != 0 {
		t.Fatal(e)
	}
	items, _ := os.ReadDir(filepath.Join(root, trash))
	if len(items) != 1 {
		t.Fatal(items)
	}
	changed := put("changed")
	if e := os.WriteFile(path(changed), []byte("new content"), 0600); e != nil {
		t.Fatal(e)
	}
	if e := expireTrash(ctx, root, id, plan(), later); e == nil || !exists(changed) {
		t.Fatal("modified file")
	}
	linked := put("link")
	if e := os.Rename(path(linked), filepath.Join(root, "moved")); e != nil {
		t.Fatal(e)
	}
	if e := os.Symlink(filepath.Join(root, "safe"), path(linked)); e != nil {
		t.Fatal(e)
	}
	if e := expireTrash(ctx, root, id, plan(), later); e == nil || !exists(linked) {
		t.Fatal("link")
	}
	if b, e := os.ReadFile(filepath.Join(root, "safe")); e != nil || string(b) != "original" {
		t.Fatal(e)
	}
	keep := put("keep")
	if setTrashDays(id, 0) != nil || setTrashDays(id, 7) != nil {
		t.Fatal("policy")
	}
	if e := expireTrash(ctx, root, id, plan(), later); e != nil || !exists(keep) {
		t.Fatal(e)
	}
}
