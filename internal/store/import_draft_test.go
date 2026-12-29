package store

import (
	"path/filepath"
	"testing"
)

func TestImportDraftResume(t *testing.T) {
	path := filepath.Join(t.TempDir(), "draft.db")
	db, e := Open(path)
	if e != nil {
		t.Fatal(e)
	}
	ctx := t.Context()
	uid, e := db.CreateUser(ctx, "test", "hash", true, nil)
	if e != nil {
		t.Fatal(e)
	}
	if ok, e := db.SaveImportDraft(ctx, uid, 0, "selection"); !ok || e != nil {
		t.Fatal(e)
	}
	if ok, e := db.SaveImportDraft(ctx, uid, 0, "stale"); ok || e != nil {
		t.Fatal(e)
	}
	db.Close()
	db, e = Open(path)
	if e != nil {
		t.Fatal(e)
	}
	defer db.Close()
	if rev, data, e := db.ImportDraft(ctx, uid); rev != 1 || data != "selection" || e != nil {
		t.Fatal(rev, data, e)
	}
	if rev, data, e := db.ImportDraft(ctx, uid+1); rev != 0 || data != "" || e != nil {
		t.Fatal(rev, data, e)
	}
	if ok, e := db.SaveImportDraft(ctx, uid, 1, ""); !ok || e != nil {
		t.Fatal(e)
	}
	if ok, e := db.SaveImportDraft(ctx, uid, 1, "stale"); ok || e != nil {
		t.Fatal(e)
	}
	if rev, data, e := db.ImportDraft(ctx, uid); rev != 2 || data != "" || e != nil {
		t.Fatal(rev, data, e)
	}
}
