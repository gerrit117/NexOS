package storage

import (
	"strings"
	"unicode"
)

type Unraid struct {
	Links   []TemplateLink `json:"links,omitempty"`
	Pools   []UnraidPool   `json:"pools"`
	Shares  []UnraidShare  `json:"shares"`
	Appdata string         `json:"appdata"`
	VM      string         `json:"vm"`
}
type UnraidPool struct {
	Name    string   `json:"name"`
	Type    string   `json:"type"`
	Profile string   `json:"profile"`
	Width   int      `json:"width"`
	Groups  int      `json:"groups"`
	IDs     []string `json:"ids"`
}
type UnraidShare struct {
	Name      string `json:"name"`
	Mode      string `json:"mode"`
	Primary   string `json:"primary"`
	Secondary string `json:"secondary"`
}
type PoolHint struct {
	Name     string       `json:"name"`
	Expected int          `json:"expected"`
	Members  []MemberHint `json:"members"`
	Issue    string       `json:"issue,omitempty"`
}
type MemberHint struct {
	Device string `json:"device,omitempty"`
	Issue  string `json:"issue,omitempty"`
}
type ShareHint struct {
	Templates []int    `json:"templates,omitempty"`
	Direct    []string `json:"direct,omitempty"`
	Name      string   `json:"name"`
	Locations []string `json:"locations"`
	Uses      []string `json:"uses"`
	Issue     string   `json:"issue,omitempty"`
}
type UnraidReport struct {
	Pools  []PoolHint  `json:"pools"`
	Shares []ShareHint `json:"shares"`
}

func (u Unraid) Valid() bool {
	valid := func(s string) bool {
		return len(s) <= 255 && strings.TrimSpace(s) == s && s != "." && s != ".." && !strings.ContainsAny(s, "/\\") && strings.IndexFunc(s, unicode.IsControl) < 0
	}
	if len(u.Pools) == 0 || len(u.Pools) > 64 || len(u.Shares) > 512 || !valid(u.Appdata) || !valid(u.VM) {
		return false
	}
	if len(u.Links) > 1024 {
		return false
	}
	for _, l := range u.Links {
		if !l.valid() || !valid(l.Share) || !valid(l.Pool) {
			return false
		}
	}
	names := map[string]bool{}
	for _, p := range u.Pools {
		key := strings.ToLower(p.Name)
		if key == "" || names[key] || !valid(p.Name) || !valid(p.Type) || !valid(p.Profile) || p.Width < 0 || p.Width > 256 || p.Groups < 0 || p.Groups > 256 || len(p.IDs) > 256 {
			return false
		}
		names[key] = true
		for _, id := range p.IDs {
			if !valid(id) {
				return false
			}
		}
	}
	names = map[string]bool{}
	for _, s := range u.Shares {
		key := strings.ToLower(s.Name)
		if key == "" || names[key] || !valid(s.Name) || !valid(s.Mode) || !valid(s.Primary) || !valid(s.Secondary) {
			return false
		}
		names[key] = true
	}
	return true
}

// IDs in a boot configuration are hints. Never authorize an import from a serial match.
func (u Unraid) Preview(inv Inventory) UnraidReport {
	r := UnraidReport{Pools: []PoolHint{}, Shares: []ShareHint{}}
	used := map[string]int{}
	available := map[string]bool{}
	for _, p := range u.Pools {
		h := PoolHint{Name: p.Name, Expected: p.Width * p.Groups, Members: []MemberHint{}}
		if h.Expected == 0 || h.Expected != len(p.IDs) {
			h.Issue = "Anzahl der Geräte prüfen"
		}
		for _, id := range p.IDs {
			m := matchMember(id, p.Type, inv)
			if m.Device != "" {
				used[m.Device]++
			}
			h.Members = append(h.Members, m)
		}
		r.Pools = append(r.Pools, h)
	}
	for i := range r.Pools {
		h := &r.Pools[i]
		for j := range h.Members {
			m := &h.Members[j]
			if used[m.Device] > 1 {
				m.Issue = "Mehrfach zugeordnet"
			}
			if m.Issue != "" {
				h.Issue = "Gerätezuordnung offen"
			}
		}
		available[h.Name] = h.Issue == ""
	}
	seen := map[string]bool{}
	for _, s := range u.Shares {
		h := ShareHint{Name: s.Name, Locations: []string{}, Uses: []string{}}
		seen[s.Name] = true
		switch s.Mode {
		case "only":
			h.Locations = append(h.Locations, s.Primary)
			if s.Secondary != "" {
				h.Issue = "Zweites Ziel prüfen"
			}
		case "yes", "prefer":
			h.Locations = append(h.Locations, s.Primary, s.Secondary)
			if s.Secondary == "" {
				h.Locations[1] = "Array"
			}
		case "no":
			h.Locations = append(h.Locations, "Array")
		default:
			h.Issue = "Speicherregel unbekannt"
		}
		for _, name := range h.Locations {
			if !available[name] {
				h.Issue = "Speicherort prüfen"
			}
		}
		if s.Name == u.Appdata {
			h.Uses = append(h.Uses, "Appdata")
		}
		if s.Name == u.VM {
			h.Uses = append(h.Uses, "VMs")
		}
		r.Shares = append(r.Shares, h)
	}
	for _, name := range []string{u.Appdata, u.VM} {
		if name == "" || seen[name] {
			continue
		}
		seen[name] = true
		h := ShareHint{Name: name, Issue: "Freigaberegel fehlt", Locations: []string{}}
		if name == u.Appdata {
			h.Uses = append(h.Uses, "Appdata")
		}
		if name == u.VM {
			h.Uses = append(h.Uses, "VMs")
		}
		r.Shares = append(r.Shares, h)
	}
	r.applyTemplates(u.Links)
	return r
}

func matchMember(id, kind string, inv Inventory) MemberHint {
	var disk *Device
	for i := range inv.Disks {
		d := &inv.Disks[i]
		if d.Serial == "" || id == "" || id == "-" || !(id == d.Serial || strings.HasSuffix(id, "_"+d.Serial)) {
			continue
		}
		if disk != nil {
			return MemberHint{Issue: "Kennung mehrdeutig"}
		}
		disk = d
	}
	if disk == nil {
		return MemberHint{Issue: "Gerät fehlt oder Kennung unbekannt"}
	}
	h := MemberHint{Device: disk.Kname}
	if disk.Conflict {
		h.Issue = "Gerätekennung mehrfach vorhanden"
		return h
	}
	if disk.System || disk.ReadOnly || disk.Kname == "" {
		h.Issue = "Geschütztes Gerät"
		return h
	}
	if kind == "btrfs" {
		if disk.Fstype == "btrfs" || len(disk.Children) == 1 && disk.Children[0].Fstype == "btrfs" {
			return h
		}
		h.Issue = "Btrfs nicht erkannt"
		return h
	}
	if kind != "luks:zfs" && kind != "zfs" {
		h.Issue = "Dateisystem prüfen"
		return h
	}
	var matches []Candidate
	for _, c := range inv.Candidates {
		if c.Disk == disk.Kname {
			matches = append(matches, c)
		}
	}
	if len(matches) != 1 {
		h.Issue = "Partitionen prüfen"
		return h
	}
	c := matches[0]
	if c.Blocked != "" || c.UUID == "" || c.Open {
		h.Issue = "Gerät belegt oder nicht eindeutig"
	} else if (kind == "luks:zfs") != (c.Layer == "LUKS") {
		h.Issue = "Verschlüsselung abweichend"
	}
	return h
}
