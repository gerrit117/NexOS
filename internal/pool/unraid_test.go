package pool

import (
	"fmt"
	"github.com/gerrit117/nexos/internal/storage"
	"testing"
)

func TestUnraidTopology(t *testing.T) {
	p := storage.UnraidPool{Name: "archive", Type: "luks:zfs", Profile: "raidz1", Groups: 2, Width: 4}
	var choices []Choice
	inv := storage.Inventory{}
	root := node{Type: "root", Children: map[string]node{}}
	for g := range 2 {
		name := fmt.Sprintf("raidz1-%d", g)
		v := node{Name: name, Class: "normal", State: "ONLINE", Type: "raidz", Children: map[string]node{}}
		for i := range 4 {
			k := fmt.Sprintf("sd%c", 'b'+4*g+i)
			p.IDs = append(p.IDs, "disk_"+k)
			choices = append(choices, Choice{k + "1", k})
			inv.Disks = append(inv.Disks, storage.Device{Kname: k, Serial: k})
			inv.Candidates = append(inv.Candidates, storage.Candidate{Disk: k, Device: k + "1", UUID: k, Layer: "LUKS"})
			v.Children[k] = node{Class: "normal", Type: "disk", State: "ONLINE"}
		}
		root.Children[name] = v
	}
	d := detail{Nodes: map[string]node{"archive": root}}
	if !MatchesSelection(p, choices, inv) || !matchesTopology(p, d) {
		t.Fatal("reference")
	}
	inv.Disks[1].Serial = "changed"
	if MatchesSelection(p, choices, inv) {
		t.Fatal("replaced")
	}
	p.Groups = 1
	p.Width = 8
	if matchesTopology(p, d) {
		t.Fatal("wrong groups")
	}
	p.Groups = 2
	p.Width = 4
	p.Profile = "raidz2"
	if matchesTopology(p, d) {
		t.Fatal("wrong parity")
	}
	p.Profile = "raidz1"
	for _, class := range []string{"log", "special", "dedup", "cache", ""} {
		v := root.Children["raidz1-1"]
		v.Class = class
		root.Children[v.Name] = v
		if matchesTopology(p, d) {
			t.Fatal(class)
		}
	}
}
