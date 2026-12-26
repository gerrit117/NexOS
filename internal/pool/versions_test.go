package pool

import (
	"testing"
	"time"
)

func TestVersionsOnlySelectedDataset(t *testing.T) {
	v, e := parseVersions("pool/data", "pool/data@2026-01-02_12:00\t33\t150\npool/data/child@old\t34\t140\npool/data@early\t35\t130\n")
	if e != nil || len(v) != 2 || v[0].ID != "33" || v[1].Name != "early" || !v[0].Created.Equal(time.Unix(150, 0)) {
		t.Fatal(e, v)
	}
	for _, raw := range []string{"pool/data@a/b\t1\t1", "pool/data@x\tinvalid\t1", "pool/data@x\t2\t-10", "bad"} {
		if _, e = parseVersions("pool/data", raw); e == nil {
			t.Fatal(raw)
		}
	}
}
func TestVersionTransferPolicy(t *testing.T) {
	q := CopyRequest{Source: "1", Target: "1", Path: "data", To: "data", Conflict: "replace"}
	if q.Valid() {
		t.Fatal("live self-overwrite")
	}
	q.Version = "123"
	q.Safety = true
	if !q.Valid() {
		t.Fatal("restore")
	}
	q.Directory = true
	q.Conflict = "merge"
	q.FileConflict = "ask"
	if !q.Valid() {
		t.Fatal("merge")
	}
	q.Target = "2"
	q.Move = true
	if q.Valid() {
		t.Fatal("snapshot move")
	}
	q.Move = false
	for _, v := range []string{"", "0", "../1", "pool@snapshot"} {
		q.Version = v
		if q.Valid() {
			t.Fatal(v)
		}
	}
	q.Version = "123"
	q.Path = ".zfs/snapshot/a"
	if q.Valid() {
		t.Fatal("internal path")
	}
}
func TestVersionReadOnly(t *testing.T) {
	for _, op := range []string{"trash", "restore", "move", "upload", "mkdir", "account", "network", "bin", "versions"} {
		if _, e := Files(t.Context(), FileRequest{ID: "1", Version: "42", Op: op}); e != invalid {
			t.Fatal(op, e)
		}
	}
}
