package storage

import (
	"encoding/json"
	"testing"
)

func TestLayers(t *testing.T) {
	blocks := []Device{
		{Type: "disk", Kname: "nvme0n1", Children: []Device{{Type: "part", Children: []Device{{Type: "crypt", Children: []Device{{Type: "lvm", Mountpoints: []string{"/var/tmp", "/"}}}}}}}},
		{Type: "disk", Kname: "vdb", Tran: "virtio", Children: []Device{{Kname: "vdb1", Fstype: "zfs_member", Label: "tank"}}},
		{Type: "loop"}, {Type: "disk", Kname: "zram0"}, {Type: "disk", Kname: "sda", Tran: "usb"},
	}
	i := build(blocks, []Dataset{{Source: "tank/media", Target: "/media"}}, map[string]string{"tank": "DEGRADED"})
	if len(i.Disks) != 3 || i.Disks[0].Kind != "NVMe" || !i.Disks[0].System || len(i.Warnings) != 0 || i.Disks[1].System || i.Disks[1].Kind != "Virtuell" || i.Disks[2].Kind != "USB" {
		t.Fatal(i)
	}
	if len(i.Pools) != 1 || i.Pools[0].State != "DEGRADED" || i.Pools[0].Members[0] != "vdb1" || i.Pools[0].Datasets[0].Target != "/media" {
		t.Fatal(i)
	}
}
func TestUnknownAndZFSRoot(t *testing.T) {
	blocks := []Device{{Type: "disk", Fstype: "zfs_member", Label: "old", Kname: "sda"}}
	i := build(blocks, nil, nil)
	if len(i.Warnings) == 0 || i.Pools[0].State != "" || i.Disks[0].Available != nil || i.Disks[0].System {
		t.Fatal(i)
	}
	i = build(blocks, []Dataset{{Source: "old/ROOT", Target: "/"}}, nil)
	if !i.Disks[0].System || len(i.Warnings) > 0 {
		t.Fatal(i)
	}
	if temperature("../foo") != nil {
		t.Fatal("Pfad")
	}
}
func TestNullableFields(t *testing.T) {
	var d Device
	if json.Unmarshal([]byte(`{"name":"sda","serial":null,"fsused":0,"fsavail":null,"rota":false,"mountpoints":[null]}`), &d) != nil || kind(d) != "SSD" || d.Used == nil || *d.Used != 0 || d.Available != nil {
		t.Fatal(d)
	}
}

func TestUnraidPreview(t *testing.T) {
	locked := Device{Kname: "vdb1", UUID: "one", Fstype: "crypto_LUKS"}
	open := Device{Kname: "vdc1", UUID: "two", Fstype: "crypto_LUKS", Children: []Device{{Type: "crypt", Fstype: "zfs_member", Label: "daten"}}}
	d := []Device{{Kname: "vda", Type: "disk", Mountpoint: "/"}, {Type: "disk", Kname: "vdb", Children: []Device{locked}}, {Type: "disk", Kname: "vdc", Children: []Device{open}}}
	list := build(d, nil, nil).Candidates
	if len(list) != 2 || list[0].Open || list[0].Pool != "" || list[0].Blocked != "" || !list[1].Open || list[1].Pool != "daten" {
		t.Fatal(list)
	}
	if build(d, nil, map[string]string{"daten": "ONLINE"}).Candidates[1].Blocked == "" {
		t.Fatal("Aktiver Pool")
	}
	d[2].Children[0].UUID = "one"
	if build(d, nil, nil).Candidates[0].Blocked == "" {
		t.Fatal("Duplikat")
	}
	d[0].Children = []Device{locked}
	if build(d, nil, nil).Candidates[0].Blocked != "Systemlaufwerk" {
		t.Fatal("Systemlaufwerk")
	}
}
