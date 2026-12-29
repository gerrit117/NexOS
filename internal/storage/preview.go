package storage

import "strings"

// Nur eine Vorauswahl aus sichtbaren Signaturen. Keine Freigabe für Gerätezugriffe.
type Candidate struct {
	Disk    string `json:"disk"`
	Device  string `json:"device"`
	UUID    string `json:"uuid"`
	Size    uint64 `json:"size"`
	Layer   string `json:"layer"`
	Open    bool   `json:"open"`
	Pool    string `json:"pool"`
	Blocked string `json:"blocked"`
}

func preview(inv Inventory, unknownRoot bool) []Candidate {
	out := []Candidate{}
	counts := map[string]int{}
	active := map[string]bool{}
	for _, p := range inv.Pools {
		if p.State != "" || len(p.Datasets) > 0 {
			active[p.Name] = true
		}
	}
	for _, disk := range inv.Disks {
		var walk func(Device)
		walk = func(n Device) {
			if n.Fstype != "crypto_LUKS" && n.Fstype != "zfs_member" {
				for _, child := range n.Children {
					walk(child)
				}
				return
			}
			c := Candidate{Disk: disk.Kname, Device: n.Kname, Size: n.Size, UUID: n.UUID, Layer: "ZFS"}
			busy := n.Mountpoint != ""
			if n.Fstype == "crypto_LUKS" {
				c.Layer = "LUKS"
				counts[strings.ToLower(c.UUID)]++
				if len(n.Children) > 0 {
					if len(n.Children) == 1 && n.Children[0].Type == "crypt" {
						m := n.Children[0]
						c.Open = true
						if m.Fstype == "zfs_member" {
							c.Pool = m.Label
						} else {
							c.Blocked = "Geöffnet, keine eindeutige ZFS-Signatur"
						}
						busy = busy || m.Mountpoint != "" || len(m.Children) > 0
					} else {
						c.Blocked = "Unklare Gerätezuordnung"
					}
				}
				if c.UUID == "" {
					c.Blocked = "LUKS-UUID fehlt"
				}
			} else {
				c.Pool = n.Label
				if len(n.Children) > 0 {
					busy = true
				}
			}
			switch {
			case disk.System:
				c.Blocked = "Systemlaufwerk"
			case disk.Conflict:
				c.Blocked = "Gerätekennung mehrfach vorhanden"
			case unknownRoot:
				c.Blocked = "Systemlaufwerk nicht sicher erkannt"
			case busy:
				c.Blocked = "Gerät in Verwendung"
			case c.Pool != "" && active[c.Pool]:
				c.Blocked = "Gleichnamiger Pool bereits aktiv"
			}
			out = append(out, c)
		}
		walk(disk)
	}
	for i, c := range out {
		if c.Layer == "LUKS" && counts[strings.ToLower(c.UUID)] > 1 && c.Blocked == "" {
			out[i].Blocked = "LUKS-UUID mehrfach vorhanden"
		}
	}
	return out
}
