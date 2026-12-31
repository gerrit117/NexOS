package api

import (
	"context"
	"fmt"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
	"github.com/gerrit117/nexos/internal/store"
)

var roleKeys = []string{"appdata", "docker", "vm", "download", "extract", "transcode", "library", "archive", "backup"}

type roleTarget struct {
	ReserveMiB int64    `json:"reserveMiB,omitempty"`
	ID         string   `json:"id"`
	Name       string   `json:"name"`
	Kind       string   `json:"kind"`
	Free       *uint64  `json:"free,omitempty"`
	System     bool     `json:"system,omitempty"`
	Blocked    string   `json:"blocked,omitempty"`
	Roles      []string `json:"roles"`
}

func roleTargets(inv storage.Inventory, pools []pool.Status, plan store.StorageRoles) []roleTarget {
	targets := map[string]roleTarget{}
	add := func(t roleTarget) {
		if _, ok := targets[t.ID]; ok {
			t.Blocked = "Kennung mehrfach vorhanden"
		}
		t.ReserveMiB = plan.Assignments[t.ID].ReserveMiB
		t.Roles = plan.Assignments[t.ID].Roles
		if t.Roles == nil {
			t.Roles = []string{}
		}
		targets[t.ID] = t
	}
	var visit func(storage.Device, bool, bool)
	visit = func(d storage.Device, ro, conflict bool) {
		conflict = conflict || d.Conflict
		ro = ro || d.ReadOnly
		for _, child := range d.Children {
			visit(child, ro, conflict)
		}
		switch d.Fstype {
		case "ext4", "ext3", "xfs", "btrfs", "ntfs", "ntfs3", "exfat":
		default:
			return
		}
		if d.UUID == "" {
			return
		}
		label := d.Mountpoint
		if d.Label != "" {
			if label != "" {
				label = d.Label + " · " + label
			} else {
				label = d.Label
			}
		}
		if label == "" {
			label = d.Name
		}
		t := roleTarget{ID: "fs:" + strings.ToLower(d.UUID), Kind: d.Fstype, Name: label, Free: d.Available, System: d.Mountpoint == "/"}
		switch {
		case conflict:
			t.Blocked = "Gerätekennung mehrfach vorhanden"
		case ro:
			t.Blocked = "Schreibgeschützt"
		case d.Mountpoint == "":
			t.Blocked = "Nicht eingehängt"
		case d.Boot || storage.BootPath(d.Mountpoint):
			t.Blocked = "Bootpartition"
		}
		add(t)
	}
	for _, disk := range inv.Disks {
		visit(disk, false, false)
	}
	root := ""
	for _, p := range inv.Pools {
		for _, d := range p.Datasets {
			if d.Target == "/" {
				root = d.Source
			}
		}
	}
	for _, p := range pools {
		if p.GUID == "" {
			continue
		}
		t := roleTarget{ID: "pool:" + p.GUID, Name: p.Name, Kind: "ZFS-Pool", Free: &p.Free, System: root == p.Name || strings.HasPrefix(root, p.Name+"/")}
		if p.ReadOnly {
			t.Blocked = "Schreibgeschützt"
		} else if p.Health != "ONLINE" {
			t.Blocked = "Poolzustand prüfen"
		}
		add(t)
		for _, d := range p.Filesystems {
			if d.ID == "" || d.Name == p.Name {
				continue
			}
			item := roleTarget{ID: "dataset:" + p.GUID + ":" + d.ID, Name: d.Name, Kind: "ZFS-Dataset", Free: &d.Available, Blocked: t.Blocked, System: root == d.Name}
			if d.Folder != nil {
				item.Kind = "Freigabe"
				item.Name = d.Folder.Name + " · " + d.Name
			}
			switch {
			case pool.EngineDataset(p.Name, d.Name):
				item.Blocked = "Für Docker reserviert"
			case d.KeyState == "unavailable":
				item.Blocked = "Gesperrt"
			case d.ReadOnly:
				item.Blocked = "Schreibgeschützt"
			case !d.Mounted:
				item.Blocked = "Nicht eingehängt"
			}
			add(item)
		}
	}
	for id, assignment := range plan.Assignments {
		if _, ok := targets[id]; !ok {
			add(roleTarget{ID: id, Name: assignment.Name, Kind: "Gespeichert", Blocked: "Nicht verfügbar"})
		}
	}
	out := make([]roleTarget, 0, len(targets))
	for _, t := range targets {
		out = append(out, t)
	}
	slices.SortFunc(out, func(a, b roleTarget) int {
		if a.System != b.System {
			if a.System {
				return -1
			}
			return 1
		}
		if a.Name == b.Name {
			return strings.Compare(a.ID, b.ID)
		}
		return strings.Compare(a.Name, b.Name)
	})
	return out
}

type roleChange struct {
	ReserveMiB int64    `json:"reserveMiB,omitempty"`
	ID         string   `json:"id"`
	Roles      []string `json:"roles"`
	Revision   *int64   `json:"revision"`
}

func (c roleChange) valid() bool {
	if c.ReserveMiB < 0 || c.ReserveMiB > 1<<30 || c.ReserveMiB > 0 && !strings.HasPrefix(c.ID, "pool:") || c.Revision == nil || *c.Revision < 0 || c.ID == "" || c.Roles == nil || len(c.Roles) > len(roleKeys) {
		return false
	}
	for i, key := range c.Roles {
		if !slices.Contains(roleKeys, key) || slices.Contains(c.Roles[:i], key) {
			return false
		}
	}
	return true
}

func (s *Server) handleStorageRoles(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	var change roleChange
	if r.Method == "PUT" {
		if !readJSON(w, r, &change) {
			return
		}
		if !change.valid() {
			writeError(w, 400, "Auswahl prüfen.")
			return
		}
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	inv, e := storage.Read(ctx)
	if e != nil {
		writeError(w, 503, "Speicherbestand nicht erreichbar.")
		return
	}
	var pools []pool.Status
	if s.cfg.Broker != nil {
		client := brokerclient.Client{Socket: pool.Socket, Timeout: 6 * time.Second}
		if e = client.Call(ctx, "storage.list", u.UserID, u.Username, nil, &pools); e != nil && len(inv.Pools) > 0 {
			writeError(w, 503, "Poolinformationen nicht verfügbar.")
			return
		}
	}
	s.storageRoleResponse(w, r.WithContext(ctx), u, change, inv, pools)
}

func (s *Server) storageRoleResponse(w http.ResponseWriter, r *http.Request, u *rbac.Subject, change roleChange, inv storage.Inventory, pools []pool.Status) {
	ctx := r.Context()
	plan, e := s.cfg.Store.StorageRoles(ctx)
	if e != nil {
		s.internal(w, e)
		return
	}
	targets := roleTargets(inv, pools, plan)
	if r.Method == "PUT" {
		i := slices.IndexFunc(targets, func(t roleTarget) bool { return t.ID == change.ID })
		if plan.Revision != *change.Revision || i < 0 {
			writeError(w, 409, "Speicherzuordnung geändert. Bitte neu laden.")
			return
		}
		t := targets[i]
		if len(change.Roles) == 0 && change.ReserveMiB == 0 {
			if len(t.Roles) == 0 && t.ReserveMiB == 0 {
				writeError(w, 409, "Keine Zuordnung vorhanden.")
				return
			}
			delete(plan.Assignments, t.ID)
		} else {
			if t.Blocked != "" {
				writeError(w, 409, t.Blocked)
				return
			}
			plan.Assignments[t.ID] = store.RoleAssignment{Name: t.Name, Roles: change.Roles, ReserveMiB: change.ReserveMiB}
		}
		saved, e := s.cfg.Store.SaveStorageRoles(ctx, plan)
		if e != nil {
			s.internal(w, e)
			return
		}
		if !saved {
			writeError(w, 409, "Zuordnung wurde inzwischen geändert. Bitte neu laden.")
			return
		}
		plan.Revision++
		s.audit(r, u, "storage.roles", t.ID, "ok", fmt.Sprintf("%s · %d MiB", strings.Join(change.Roles, ","), change.ReserveMiB))
		targets = roleTargets(inv, pools, plan)
	}
	writeJSON(w, 200, map[string]any{"revision": plan.Revision, "targets": targets})
}
