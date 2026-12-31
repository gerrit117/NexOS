package storage

import "testing"

func TestImagePlans(t *testing.T) {
	free := uint64(4 << 30)
	src := Device{Kname: "sdb", Type: "disk", Size: 2 << 30, Serial: "one", Children: []Device{{Kname: "sdb1", Type: "part", Fstype: "btrfs", UUID: "orig"}, {Kname: "sdb2", Type: "part"}}}
	dst := Device{Kname: "sdc", Type: "disk", Serial: "two", Size: 5 << 30, Children: []Device{{Type: "part", Kname: "sdc1", Fstype: "ext4", UUID: "backup", Mountpoint: "/mnt/backup", Available: &free}}}
	list := func() ImagePlan { return ImagePlans(Inventory{Disks: []Device{src, dst}})[0] }
	p := list()
	if p.Blocked != "" || len(p.Parts) != 2 || len(p.Targets) != 1 || p.Targets[0].Blocked != "" || p.Required <= src.Size {
		t.Fatal(p)
	}
	src.Kname = "sdd"
	if list().Identity != p.Identity {
		t.Fatal("renumber")
	}
	src.Children[0].UUID = "other"
	if list().Identity == p.Identity {
		t.Fatal("replacement")
	}
	free = src.Size
	if list().Targets[0].Blocked == "" {
		t.Fatal("reserve")
	}
	dst.Serial = "one"
	if len(list().Targets) > 0 {
		t.Fatal("same disk")
	}
	dst.Serial = "two"
	for _, format := range []string{"zfs_member", "LVM2_member", "linux_raid_member"} {
		src.Children[0].Fstype = format
		if list().Blocked == "" {
			t.Fatal(format)
		}
	}
	src.Children[0].Fstype = "ext4"
	src.Children[1].Mountpoint = "/data"
	if list().Blocked == "" {
		t.Fatal("mounted")
	}
	src.Children[1].Mountpoint = ""
	src.System = true
	if list().Blocked == "" {
		t.Fatal("system")
	}
}
