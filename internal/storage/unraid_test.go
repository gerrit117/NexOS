package storage

import (
	"fmt"
	"testing"
)

func TestUnraidReference(t *testing.T) {
	inv := Inventory{}
	p := UnraidPool{Name: "archive", Type: "luks:zfs", Profile: "raidz1", Groups: 2, Width: 4}
	for i := range 8 {
		serial := fmt.Sprintf("serial%d", i)
		k := fmt.Sprintf("sd%d", i)
		p.IDs = append(p.IDs, "model_"+serial)
		inv.Disks = append(inv.Disks, Device{Kname: k, Serial: serial})
		inv.Candidates = append(inv.Candidates, Candidate{Disk: k, UUID: serial, Layer: "LUKS"})
	}
	inv.Disks = append(inv.Disks, Device{Kname: "nvme0n1", Serial: "flash", Children: []Device{{Fstype: "btrfs"}}})
	u := Unraid{Pools: []UnraidPool{p, {Name: "fast", Type: "btrfs", Groups: 1, Width: 1, IDs: []string{"flash"}}}, Shares: []UnraidShare{{Name: "apps", Mode: "only", Primary: "fast"}}, Appdata: "apps", VM: "domains"}
	r := u.Preview(inv)
	if !u.Valid() || r.Pools[0].Issue != "" || r.Pools[0].Expected != 8 || r.Shares[0].Issue != "" || r.Shares[0].Uses[0] != "Appdata" || r.Shares[1].Issue == "" {
		t.Fatal(r)
	}
	inv.Disks[8].System = true
	inv.Disks[1].Serial = inv.Disks[0].Serial
	inv.Candidates[2].Layer = "ZFS"
	inv.Candidates[3].Blocked = "occupied"
	u.Pools[0].IDs[4] = p.IDs[5]
	r = u.Preview(inv)
	if r.Shares[0].Issue == "" || r.Pools[0].Issue == "" {
		t.Fatal(r)
	}
	for _, m := range r.Pools[0].Members[:6] {
		if m.Issue == "" {
			t.Fatal(m)
		}
	}
	u.Pools[1].Name = "ARCHIVE"
	if u.Valid() {
		t.Fatal("duplicate")
	}
	u.Pools[1].Name = "../config"
	if u.Valid() {
		t.Fatal("path")
	}
}

func TestTemplateDependencies(t *testing.T) {
	u := Unraid{Pools: []UnraidPool{{Name: "cache"}}, Shares: []UnraidShare{{Name: "Apps", Mode: "only", Primary: "cache"}},
		Links: []TemplateLink{{"Apps", "", []int{1, 2}}, {"Apps", "other", []int{0, 2}}, {"Unknown", "cache", []int{3}}}}
	if !u.Valid() {
		t.Fatal("valid links")
	}
	r := u.Preview(Inventory{})
	if len(r.Shares) != 2 || len(r.Shares[0].Templates) != 3 || r.Shares[0].Direct[0] != "other" || r.Shares[0].Issue != "Vorlage verweist auf einen anderen Pool" || r.Shares[1].Issue != "Freigaberegel fehlt" {
		t.Fatal(r)
	}
	for _, ids := range [][]int{nil, {-1}, {0, 0}, {512}, {2, 1}} {
		u.Links[0].Templates = ids
		if u.Valid() {
			t.Fatal(ids)
		}
	}
}
