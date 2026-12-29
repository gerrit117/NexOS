package pool

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/gerrit117/nexos/internal/storage"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

type Dataset struct {
	ReadOnly      bool              `json:"readonly"`
	Plan          *Schedule         `json:"plan,omitempty"`
	SnapshotIDs   map[string]string `json:"snapshotIds,omitempty"`
	SnapshotBytes uint64            `json:"snapshotBytes"`
	Name          string            `json:"name"`
	ID            string            `json:"id"`
	Used          uint64            `json:"used"`
	Available     uint64            `json:"available"`
	Limit         uint64            `json:"limit"`
	Compression   string            `json:"compression"`
	Root          string            `json:"root"`
	KeyState      string            `json:"keyState"`
	Format        string            `json:"format"`
	Mounted       bool              `json:"mounted"`
	Snapshots     []string          `json:"snapshots"`
	Folder        *Folder           `json:"folder,omitempty"`
}

func datasets(ctx context.Context, call command, name string) ([]Dataset, error) {
	if !safeName.MatchString(name) {
		return nil, invalid
	}
	raw, e := call(ctx, nil, "zfs", "list", "-Hpr", "-o", "name,guid,used,avail,quota,compression,encryptionroot,keystatus,keyformat,mounted,usedbysnapshots,readonly", "-t", "filesystem", name)
	if e != nil {
		return nil, failure("Dataset-Abfrage")
	}
	snaps, e := call(ctx, nil, "zfs", "list", "-Hpr", "-o", "name,guid", "-t", "snapshot", name)
	if e != nil {
		return nil, failure("Snapshot-Abfrage")
	}
	index := map[string][]string{}
	ids := map[string]map[string]string{}
	for _, s := range strings.Split(snaps, "\n") {
		if ds, snap, ok := strings.Cut(s, "@"); ok {
			n, g, ok := strings.Cut(snap, "\t")
			if !ok || !number.MatchString(g) {
				return nil, invalid
			}
			if ids[ds] == nil {
				ids[ds] = map[string]string{}
			}
			ids[ds][n] = g
			index[ds] = append(index[ds], n)
		}
	}
	var out []Dataset
	for _, row := range strings.Split(strings.TrimSpace(raw), "\n") {
		f := strings.Split(row, "\t")
		if len(f) != 12 || !number.MatchString(f[1]) {
			return nil, invalid
		}
		d := Dataset{ReadOnly: f[11] != "off", Name: f[0], ID: f[1], Compression: f[5], Root: f[6], KeyState: f[7], Format: f[8], Mounted: f[9] == "yes", Snapshots: index[f[0]], SnapshotIDs: ids[f[0]]}
		d.SnapshotBytes, e = strconv.ParseUint(f[10], 10, 64)
		if e != nil {
			return nil, invalid
		}
		for i, n := range []*uint64{&d.Used, &d.Available, &d.Limit} {
			*n, e = strconv.ParseUint(f[i+2], 10, 64)
			if e != nil {
				return nil, invalid
			}
		}
		var folder Folder
		b, err := os.ReadFile(filepath.Join(stateDir, "folder-"+d.ID))
		if err == nil && json.Unmarshal(b, &folder) == nil && folder.ID == d.ID && folder.Dataset == d.Name {
			d.Folder = &folder
		}
		out = append(out, d)
	}
	return out, nil
}
func modify(ctx context.Context, c Change, call command) (any, error) {
	items, e := datasets(ctx, call, c.Name)
	if e != nil {
		return nil, e
	}
	var d Dataset
	for _, item := range items {
		if item.Name == c.Dataset && item.ID == c.DatasetID {
			d = item
			break
		}
	}
	if EngineDataset(c.Name, d.Name) {
		return nil, errors.New("Dieses Dataset ist für Docker reserviert.")
	}
	if d.Name == "" {
		return nil, invalid
	}
	var args []string
	var key []byte
	switch c.Op {
	case "plan":
		return true, configure(c, time.Now())
	case "recover":
		if d.KeyState == "unavailable" || !ValidAction(c) || d.SnapshotIDs[c.Snapshot] != c.SnapshotID {
			return nil, invalid
		}
		src := d.Name + "@" + c.Snapshot
		if zID(ctx, call, "zfs", src) != c.SnapshotID {
			return nil, invalid
		}
		args = []string{"clone", "-o", "readonly=on", "-o", "mountpoint=legacy", src, c.Name + "/" + c.Child}
	case "unlock":
		if d.KeyState != "unavailable" || d.Root != d.Name || len(c.Key) == 0 || len(c.Key) > 1048576 {
			return nil, invalid
		}
		key = c.Key
		args = []string{"load-key", "-L", "prompt", d.Name}
	case "snapshot":
		if !safeName.MatchString(c.Child) {
			return nil, invalid
		}
		args = []string{"snapshot", d.Name + "@" + c.Child}
	case "dataset", "settings", "folder":
		if c.Limit < 0 || c.Limit > 1<<50 || !map[string]bool{"off": true, "lz4": true, "zstd": true, "on": true}[c.Compression] {
			return nil, invalid
		}
		quota := "none"
		if c.Limit > 0 {
			quota = strconv.FormatInt(c.Limit, 10)
		}
		if c.Op == "settings" {
			if c.Limit > 0 && uint64(c.Limit) < d.Used {
				return nil, errors.New("Limit liegt unter der aktuellen Belegung.")
			}
			args = []string{"set", "quota=" + quota, "compression=" + c.Compression, d.Name}
		} else {
			if !safeName.MatchString(c.Child) || d.KeyState == "unavailable" || !validDataset(c.Name, d.Name+"/"+c.Child) {
				return nil, invalid
			}
			if c.Op == "folder" && !validFolder(c.Folder) {
				return nil, invalid
			}
			args = []string{"create", "-u", "-o", "mountpoint=legacy", "-o", "acltype=posix", "-o", "quota=" + quota, "-o", "compression=" + c.Compression, d.Name + "/" + c.Child}
		}
	case "mount":
		p, e := attach(ctx, d, call)
		if e == nil && d.Folder != nil {
			e = refreshActiveSMB(ctx)
		}
		return p, e
	case "share", "unshare":
		return share(ctx, c, d, call)
	default:
		return nil, invalid
	}
	if _, e = call(ctx, key, "zfs", args...); e != nil {
		if c.Op == "unlock" {
			return nil, errors.New("Entsperren fehlgeschlagen. ZFS-Schlüssel prüfen.")
		}
		return nil, failure("Dataset-Aktion")
	}
	if c.Op == "folder" {
		list, e := datasets(ctx, call, c.Name)
		if e != nil {
			return nil, e
		}
		for _, item := range list {
			if item.Name == d.Name+"/"+c.Child {
				return share(ctx, c, item, call)
			}
		}
		return nil, errors.New("Dataset angelegt. Ordnerzuordnung fehlt.")
	}
	return true, nil
}

type Overview struct {
	EnginePool string         `json:"enginePool,omitempty"`
	Unknown    bool           `json:"unknown"`
	Startup    []Startup      `json:"startup"`
	Drives     []Drive        `json:"drives"`
	Pools      []Registration `json:"pools"`
}

func Options(ctx context.Context) (Overview, error) {
	inv, e := storage.Read(ctx)
	if e != nil {
		return Overview{}, e
	}
	o := Overview{Drives: eligible(ctx, inv, run)}
	o.Pools, e = registrations()
	if e != nil {
		return o, e
	}
	if len(o.Pools) == 0 {
		return o, nil
	}
	pools, _, e := status(ctx, run)
	if e != nil {
		return o, e
	}
	held, err := pendingMaintenance()
	if err != nil {
		return o, err
	}
	sm, smErr := smbConnections(ctx)
	budget := 10000
	for _, r := range o.Pools {
		if mounted(r.Name+"/nexos-engine-docker", "/var/lib/docker") && mounted(r.Name+"/nexos-engine-containerd", "/var/lib/containerd") {
			o.EnginePool = r.Name
		}
		s, err := plan(ctx, r, inv, pools)
		if err != nil {
			s.State = "blocked"
			s.Problem = err.Error()
		}
		s.Maintenance = held != nil && held.GUID == r.GUID
		s.StatusUnknown = smErr != nil
		for i := range s.Links {
			l := &s.Links[i]
			if !l.Mounted {
				continue
			}
			for _, session := range sm.Sessions {
				if session.Share == l.Name {
					l.Sessions = append(l.Sessions, session)
				}
			}
			l.TrashBytes = trashUsage(ctx, l.ID, &budget)
		}
		o.Startup = append(o.Startup, s)
	}
	ordered(o.Startup)
	return o, nil
}
