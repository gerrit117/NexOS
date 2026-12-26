package pool

import (
	"context"
	"github.com/gerrit117/nexos/internal/storage"
	"testing"
)

func TestStartSelection(t *testing.T) {
	const id = "00000000-0000-4000-8000-000000000001"
	r := Registration{Name: "tank", GUID: "42", Devices: []Choice{{"sdb1", id}}}
	a := storage.Candidate{Device: "sdc1", Layer: "LUKS", UUID: id}
	inv := storage.Inventory{Candidates: []storage.Candidate{a}}
	if v, e := selection(r, inv); e != nil || v[0].Device != "sdc1" {
		t.Fatal(v, e)
	}
	b := a
	b.Device = "sdd1"
	for _, cs := range [][]storage.Candidate{nil, {a, b}, {{Device: "sdc1", Layer: "LUKS", UUID: id, Blocked: "busy"}}, {{Device: "sdc1", Layer: "LUKS", UUID: id, Open: true}}} {
		inv.Candidates = cs
		if _, e := selection(r, inv); e == nil {
			t.Fatal(cs)
		}
	}
	r.Devices = nil
	inv.Candidates = []storage.Candidate{{Device: "sdb1", UUID: "42", Layer: "ZFS"}, {Device: "sdc1", UUID: "42", Layer: "ZFS"}}
	if v, e := selection(r, inv); e != nil || len(v) != 2 {
		t.Fatal(v, e)
	}
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	ctx := context.Background()
	q := Change{Op: "auto", Name: r.Name, GUID: r.GUID}
	if _, e := startupChange(ctx, q); e == nil {
		t.Fatal("unregistered")
	}
	if save("pool-42", r) != nil || save("startup-42", settings{true, map[string]string{"42": "sealed"}}) != nil {
		t.Fatal("fixture")
	}
	if _, e := startupChange(ctx, q); e != nil {
		t.Fatal(e)
	}
	if v, e := config("42"); e != nil || v.Auto || len(v.Keys) > 0 {
		t.Fatal(v, e)
	}
}
