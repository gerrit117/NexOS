package pool

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestMaintenanceImpact(t *testing.T) {
	c := Change{Name: "archiv", GUID: "42", Op: "detach", Confirm: "detach archiv"}
	if ValidAction(c) {
		t.Fatal("missing preview")
	}
	p := Impact{GUID: "42", Name: "archiv", Folders: []Folder{{ID: "10"}}, Containers: []Consumer{{ID: "old", Name: "media"}}}
	c.Revision = p.fingerprint()
	if !ValidAction(c) || p.blocked() {
		t.Fatal("valid preview")
	}
	p.Containers[0].ID = "new"
	if p.fingerprint() == c.Revision {
		t.Fatal("replacement container")
	}
	p.Containers[0].Blocked = true
	if !p.blocked() {
		t.Fatal("external container")
	}
	p.Containers = nil
	p.Files = []OpenFile{{Path: "open"}}
	if !p.blocked() {
		t.Fatal("open file")
	}
	p.Files = nil
	p.Transfers = []string{"document"}
	if !p.blocked() {
		t.Fatal("transfer")
	}
}
func TestMaintenanceUsage(t *testing.T) {
	old := volumeDir
	volumeDir = t.TempDir()
	defer func() { volumeDir = old }()
	base := filepath.Join(volumeDir, "123", trash, "folder")
	if e := os.MkdirAll(base, 0700); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(base, "data"), []byte("1234"), 0600); e != nil {
		t.Fatal(e)
	}
	budget := 10
	if v := trashUsage(t.Context(), "123", &budget); v == nil || *v != 4 {
		t.Fatal(v)
	}
	budget = 1
	if trashUsage(t.Context(), "123", &budget) != nil {
		t.Fatal("partial result")
	}
	if e := os.Symlink("/etc/passwd", filepath.Join(base, "link")); e != nil {
		t.Fatal(e)
	}
	budget = 10
	if trashUsage(t.Context(), "123", &budget) != nil {
		t.Fatal("symlink")
	}
}

type testConsumers struct {
	calls []string
	fail  string
}

func (d *testConsumers) Inspect(context.Context, []string) ([]Consumer, error) { return nil, nil }
func (d *testConsumers) Switch(_ context.Context, id string, start bool) error {
	if !start {
		return errors.New("stop")
	}
	d.calls = append(d.calls, id)
	if id == d.fail {
		return errors.New("offline")
	}
	return nil
}
func TestMaintenanceResume(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	if e := register("archiv", "42", nil); e != nil {
		t.Fatal(e)
	}
	p := Impact{Name: "archiv", GUID: "42", Folders: []Folder{{ID: "5"}}, Containers: []Consumer{{ID: "one"}, {ID: "two"}}}
	d := &testConsumers{fail: "two"}
	if e := resumeConsumers(t.Context(), &p, d); e == nil {
		t.Fatal("expected failure")
	}
	held, e := pendingMaintenance()
	if e != nil || held == nil || len(held.Containers) != 1 || held.Containers[0].ID != "two" {
		t.Fatal(e, held)
	}
	d.fail = ""
	if e = resumeConsumers(t.Context(), held, d); e != nil {
		t.Fatal(e)
	}
	if p, e := pendingMaintenance(); p != nil || e != nil || strings.Join(d.calls, ",") != "one,two,two" {
		t.Fatal(d.calls, p, e)
	}
	q := checkpoint{Request: CopyRequest{Source: "5", Target: "6", Path: "x"}}
	if e = save("copy-"+strings.Repeat("a", 26), q); e != nil {
		t.Fatal(e)
	}
	for _, id := range []string{"5", "6", "7"} {
		a, e := pendingTransfers([]Folder{{ID: id}})
		if e != nil || (id != "7") != (len(a) == 1) {
			t.Fatal(id, a, e)
		}
	}
}
