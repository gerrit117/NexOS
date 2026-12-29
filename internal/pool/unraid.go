package pool

import (
	"strings"

	"github.com/gerrit117/nexos/internal/storage"
)

func validProfile(p storage.UnraidPool, count int) bool {
	if !(storage.Unraid{Pools: []storage.UnraidPool{p}}).Valid() || !safeName.MatchString(p.Name) || (p.Type != "luks:zfs" && p.Type != "zfs") || p.Groups*p.Width != count || len(p.IDs) != count || count < 1 || count > 32 {
		return false
	}
	switch p.Profile {
	case "single":
		return p.Width == 1
	case "mirror":
		return p.Width >= 2
	case "raidz1":
		return p.Width >= 3
	case "raidz2":
		return p.Width >= 4
	case "raidz3":
		return p.Width >= 5
	}
	return false
}

// Re-resolve the boot-stick hints against each fresh inventory, including before adoption.
func MatchesSelection(p storage.UnraidPool, choices []Choice, inv storage.Inventory) bool {
	if !validProfile(p, len(choices)) {
		return false
	}
	report := (storage.Unraid{Pools: []storage.UnraidPool{p}}).Preview(inv)
	if report.Pools[0].Issue != "" {
		return false
	}
	disks := map[string]bool{}
	for _, m := range report.Pools[0].Members {
		disks[m.Device] = true
	}
	for _, choice := range choices {
		for _, c := range inv.Candidates {
			if c.Device == choice.Device && c.UUID == choice.UUID && disks[c.Disk] {
				delete(disks, c.Disk)
				break
			}
		}
	}
	return len(disks) == 0
}

func matchesTopology(p storage.UnraidPool, d detail) bool {
	if len(d.Nodes) != 1 {
		return false
	}
	for _, root := range d.Nodes {
		if root.Type != "root" || len(root.Children) != p.Groups {
			return false
		}
		for _, v := range root.Children {
			if v.Class != "normal" || v.State != "ONLINE" {
				return false
			}
			if p.Profile == "single" {
				if v.Type != "disk" || len(v.Children) != 0 {
					return false
				}
				continue
			}
			profile, _, _ := strings.Cut(v.Name, "-")
			if profile != p.Profile || len(v.Children) != p.Width || !(v.Type == profile || v.Type == "raidz" && strings.HasPrefix(profile, "raidz")) {
				return false
			}
			for _, leaf := range v.Children {
				if leaf.Type != "disk" || leaf.State != "ONLINE" || leaf.Class != "normal" || len(leaf.Children) > 0 {
					return false
				}
			}
		}
	}
	return true
}
