package storage

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"path/filepath"
	"strings"
)

// ImagePlan describes a whole disk. Free space inside the source is part of the image.
type ImagePlan struct {
	Device   string        `json:"device"`
	Identity string        `json:"identity"`
	Size     uint64        `json:"size"`
	Required uint64        `json:"required"`
	Blocked  string        `json:"blocked,omitempty"`
	Parts    []ImagePart   `json:"parts"`
	Targets  []ImageTarget `json:"targets"`
}
type ImagePart struct {
	Device string `json:"device"`
	Size   uint64 `json:"size"`
	Format string `json:"format"`
	Mount  string `json:"mount,omitempty"`
}
type ImageTarget struct {
	Identity string `json:"identity"`
	Device   string `json:"device"`
	Mount    string `json:"mount"`
	Free     uint64 `json:"free"`
	Blocked  string `json:"blocked,omitempty"`
}

func diskFingerprint(d Device) string {
	// Do not bind a plan to volatile usage, SMART data or kernel enumeration.
	values := []any{d.WWN, d.Serial, d.Size, d.Table}
	var visit func(Device)
	visit = func(n Device) {
		values = append(values, n.Type, n.Size, n.PartUUID, n.UUID, n.Fstype)
		for _, c := range n.Children {
			visit(c)
		}
	}
	visit(d)
	raw, _ := json.Marshal(values)
	return fmt.Sprintf("%x", sha256.Sum256(raw))
}

type ImageVolume struct {
	ImageTarget
	Disk   string
	Serial string
	WWN    string
}

func imageInventory(inv Inventory) ([]ImageVolume, func(Device) string) {
	counts := map[string]int{}
	ids := map[string]int{}
	for _, d := range inv.Disks {
		counts[d.Serial]++
		ids[d.UUID]++
		for _, n := range d.Children {
			ids[n.UUID]++
		}
	}
	reason := func(d Device) string {
		switch {
		case d.System:
			return "System- oder Bootlaufwerk"
		case d.Conflict || d.WWN == "" && (d.Serial == "" || counts[d.Serial] != 1):
			return "Gerätekennung fehlt oder ist nicht eindeutig"
		case d.Size == 0 || d.Size > 1<<62:
			return "Größe unbekannt"
		case len(inv.Warnings) > 0:
			return "Speicherbestand unvollständig"
		}
		return ""
	}
	volumes := []ImageVolume{}
	for _, other := range inv.Disks {
		if other.System {
			continue
		}
		for _, n := range append([]Device{other}, other.Children...) {
			m := n.Mountpoint
			if m == "" || !filepath.IsAbs(m) || filepath.Clean(m) != m || !(strings.HasPrefix(m, "/mnt/") || strings.HasPrefix(m, "/media/") || strings.HasPrefix(m, "/var/lib/nexos-backups/")) {
				continue
			}
			t := ImageTarget{Identity: identity(other, n), Device: n.Kname, Mount: m, Blocked: reason(other)}
			if n.Available != nil {
				t.Free = *n.Available
			}
			if t.Blocked == "" {
				switch {
				case n.Type != "disk" && n.Type != "part" || len(n.Children) > 0 || n.Fstype != "ext4" && n.Fstype != "xfs":
					t.Blocked = "Direkt eingehängtes ext4 oder XFS erforderlich"
				case n.UUID == "" || ids[n.UUID] != 1:
					t.Blocked = "Dateisystemkennung nicht eindeutig"
				case n.ReadOnly || other.ReadOnly:
					t.Blocked = "Schreibgeschützt"
				case n.Available == nil:
					t.Blocked = "Freier Platz unbekannt"

				}
			}
			volumes = append(volumes, ImageVolume{ImageTarget: t, Disk: other.Kname, Serial: other.Serial, WWN: other.WWN})
		}
	}
	return volumes, reason
}

func ImageVolumes(inv Inventory) []ImageVolume {
	volumes, _ := imageInventory(inv)
	return volumes
}
func (v ImageVolume) SameDisk(name, serial, wwn string) bool {
	return v.Disk == name || v.WWN != "" && v.WWN == wwn || v.Serial != "" && v.Serial == serial
}

func ImagePlans(inv Inventory) []ImagePlan {
	volumes, reason := imageInventory(inv)
	plans := []ImagePlan{}
	for _, d := range inv.Disks {
		p := ImagePlan{Device: d.Kname, Identity: diskFingerprint(d), Size: d.Size, Required: d.Size + d.Size/20 + (256 << 20), Blocked: reason(d), Parts: []ImagePart{}, Targets: []ImageTarget{}}
		block := func(s string) {
			if p.Blocked == "" {
				p.Blocked = s
			}
		}
		if len(d.Pools) > 0 {
			block("ZFS-Poolmitglied")
		}
		var walk func(Device)
		walk = func(n Device) {
			if n.Mountpoint != "" {
				block("Laufwerk in Verwendung")
			}
			if n.Type != "disk" && n.Type != "part" {
				block("Aktive Gerätezuordnung")
			}
			switch n.Fstype {
			case "zfs_member", "linux_raid_member", "LVM2_member", "isw_raid_member":
				block("Teil eines Speicherverbunds")
			}
			if n.Type != "disk" || n.Fstype != "" || len(n.Children) == 0 {
				p.Parts = append(p.Parts, ImagePart{n.Kname, n.Size, n.Fstype, n.Mountpoint})
			}
			for _, c := range n.Children {
				walk(c)
			}
		}
		walk(d)
		for _, v := range volumes {
			if v.SameDisk(d.Kname, d.Serial, d.WWN) {
				continue
			}
			t := v.ImageTarget
			if t.Blocked == "" && t.Free < p.Required {
				t.Blocked = "Zu wenig Platz"
			}
			p.Targets = append(p.Targets, t)
		}
		plans = append(plans, p)
	}
	return plans
}
