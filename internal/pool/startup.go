package pool

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/storage"
)

// Only settings and encrypted credentials persist. Status is rebuilt from the host.
type settings struct {
	Auto bool              `json:"auto"`
	Keys map[string]string `json:"keys"`
}
type Need struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Format string `json:"format"`
	Saved  bool   `json:"saved"`
	Locked bool   `json:"locked"`
}
type Link struct {
	TrashBytes *int64       `json:"trashBytes,omitempty"`
	Sessions   []Connection `json:"sessions,omitempty"`
	Running    []string     `json:"running,omitempty"`
	ID         string       `json:"id"`
	Dataset    string       `json:"dataset"`
	Name       string       `json:"name"`
	NFS        bool         `json:"nfs"`
	SMB        bool         `json:"smb"`
	Docker     bool         `json:"docker"`
	Mounted    bool         `json:"mounted"`
	Containers []string     `json:"containers"`
}
type Startup struct {
	Maintenance   bool   `json:"maintenance,omitempty"`
	StatusUnknown bool   `json:"statusUnknown,omitempty"`
	GUID          string `json:"guid"`
	Name          string `json:"name"`
	State         string `json:"state"`
	Auto          bool   `json:"auto"`
	Keys          []Need `json:"keys"`
	Links         []Link `json:"links"`
	Problem       string `json:"problem,omitempty"`
}

func config(id string) (settings, error) {
	v := settings{Keys: map[string]string{}}
	if !number.MatchString(id) {
		return v, invalid
	}
	b, e := os.ReadFile(filepath.Join(stateDir, "startup-"+id))
	if os.IsNotExist(e) {
		return v, nil
	}
	if e != nil || json.Unmarshal(b, &v) != nil || v.Keys == nil {
		return v, failure("Startoptionen lesen")
	}
	return v, nil
}
func credential(ctx context.Context, id, slot string, data []byte, seal bool) ([]byte, error) {
	if !number.MatchString(id) || slot != "luks" && !number.MatchString(slot) {
		return nil, invalid
	}
	args := []string{"--name=nexos-" + id + "-" + slot, "decrypt", "-", "-"}
	if seal {
		args = []string{args[0], "--with-key=host", "encrypt", "-", "-"}
	}
	c := exec.CommandContext(ctx, "/usr/bin/systemd-creds", args...)
	c.Stdin = bytes.NewReader(data)
	b, e := c.Output()
	if e != nil || len(b) == 0 {
		return nil, errors.New("Geräteschlüssel nicht verfügbar.")
	}
	return b, nil
}
func registrations() ([]Registration, error) {
	files, e := os.ReadDir(stateDir)
	if e != nil {
		return nil, e
	}
	var out []Registration
	for _, f := range files {
		if !strings.HasPrefix(f.Name(), "pool-") {
			continue
		}
		var r Registration
		b, e := os.ReadFile(filepath.Join(stateDir, f.Name()))
		if e != nil || json.Unmarshal(b, &r) != nil || !number.MatchString(r.GUID) || !safeName.MatchString(r.Name) || f.Name() != "pool-"+r.GUID {
			return nil, failure("Poolregistrierung lesen")
		}
		out = append(out, r)
	}
	return out, nil
}

// LUKS UUIDs identify devices. Direct ZFS members share a pool GUID.
func selection(r Registration, inv storage.Inventory) ([]Choice, error) {
	expected := map[string]int{}
	for _, d := range r.Devices {
		expected[d.UUID]++
	}
	if len(expected) == 0 {
		expected[r.GUID] = -1
	}
	matches := map[string]int{}
	var choices []Choice
	for _, d := range inv.Candidates {
		if _, want := expected[d.UUID]; !want {
			continue
		}
		if (d.Layer != "ZFS" && d.Layer != "LUKS") || d.Blocked != "" || d.Open || d.Layer == "ZFS" && d.UUID != r.GUID || d.Layer == "LUKS" && !uuid.MatchString(d.UUID) {
			return nil, errors.New("Gerät gesperrt oder bereits in Verwendung.")
		}
		matches[d.UUID]++
		choices = append(choices, Choice{Device: d.Device, UUID: d.UUID})
	}
	for k, n := range expected {
		if matches[k] == 0 || n > 0 && matches[k] != n || uuid.MatchString(k) && matches[k] != 1 {
			return nil, errors.New("Poolmitglieder fehlen oder sind nicht eindeutig.")
		}
	}
	if !(Request{Devices: choices}).Valid() {
		return nil, invalid
	}
	return choices, nil
}
func links(r Registration, ds []Dataset) ([]Link, error) {
	entries, e := os.ReadDir(stateDir)
	if e != nil {
		return nil, e
	}
	n, e := readNAS()
	if e != nil {
		return nil, e
	}
	var out []Link
	for _, file := range entries {
		if !strings.HasPrefix(file.Name(), "folder-") {
			continue
		}
		b, e := os.ReadFile(filepath.Join(stateDir, file.Name()))
		var f Folder
		if e != nil || json.Unmarshal(b, &f) != nil || !validFolder(f) || !number.MatchString(f.ID) || file.Name() != "folder-"+f.ID || f.Path != filepath.Join(volumeDir, f.ID) || !validDataset(r.Name, f.Dataset) {
			continue
		}
		link := Link{ID: f.ID, Name: f.Name, Dataset: f.Dataset, Docker: f.Docker, SMB: n.Rules[f.ID].SMB}
		_, link.NFS = n.NFS.Rules[f.ID]
		for _, d := range ds {
			if d.ID == f.ID && d.Name == f.Dataset && d.Mounted && mounted(d.Name, f.Path) {
				link.Mounted = true
			}
		}
		out = append(out, link)
	}
	return out, nil
}
func plan(ctx context.Context, r Registration, inv storage.Inventory, active []Status) (Startup, error) {
	s := Startup{Name: r.Name, GUID: r.GUID, State: "offline"}
	v, e := config(r.GUID)
	if e != nil {
		return s, e
	}
	s.Auto = v.Auto
	for _, d := range r.Devices {
		if uuid.MatchString(d.UUID) {
			s.Keys = append(s.Keys, Need{ID: "luks", Name: "LUKS", Format: "luks", Saved: v.Keys["luks"] != "", Locked: true})
			break
		}
	}
	var ds []Dataset
	for _, p := range active {
		if p.GUID != r.GUID && p.Name != r.Name {
			continue
		}
		if p.Name != r.Name || p.GUID != r.GUID || p.Health != "ONLINE" || p.ReadOnly {
			return s, errors.New("Poolstatus oder Kennung prüfen.")
		}
		s.State = "ready"
		if len(s.Keys) > 0 {
			s.Keys[0].Locked = false
		}
		ds, e = datasets(ctx, run, r.Name)
		if e != nil {
			return s, e
		}
		for _, d := range ds {
			if d.Root != d.Name {
				continue
			}
			locked := d.KeyState != "available"
			if locked {
				s.State = "locked"
			}
			s.Keys = append(s.Keys, Need{d.ID, d.Name, d.Format, v.Keys[d.ID] != "", locked})
		}
	}
	s.Links, e = links(r, ds)
	if e != nil {
		return s, e
	}
	if s.State == "offline" {
		if _, e = selection(r, inv); e != nil {
			return s, e
		}
		if len(s.Keys) > 0 {
			s.State = "locked"
		}
	}
	for _, l := range s.Links {
		if !l.Mounted && s.State == "ready" {
			s.State = "pending"
		}
	}
	return s, nil
}
func keyFor(ctx context.Context, v settings, id, slot string, q Change) ([]byte, error) {
	if q.DatasetID == slot && len(q.Key) > 0 {
		return bytes.Clone(q.Key), nil
	}
	if v.Keys[slot] == "" {
		return nil, errors.New("Schlüssel erforderlich.")
	}
	return credential(ctx, id, slot, []byte(v.Keys[slot]), false)
}
func remember(ctx context.Context, q Change, v settings) error {
	if !q.Remember || len(q.Key) == 0 {
		return nil
	}
	if !v.Auto {
		return errors.New("Zuerst automatischen Start einschalten.")
	}
	b, e := credential(ctx, q.GUID, q.DatasetID, q.Key, true)
	if e != nil {
		return e
	}
	v.Keys[q.DatasetID] = string(b)
	return save("startup-"+q.GUID, v)
}
func restore(ctx context.Context, r Registration, q Change) error {
	v, e := config(r.GUID)
	if e != nil {
		return e
	}
	if q.Remember && !v.Auto {
		return invalid
	}
	inv, e := storage.Read(ctx)
	if e != nil {
		return e
	}
	pools, _, e := status(ctx, run)
	if e != nil {
		return e
	}
	s, e := plan(ctx, r, inv, pools)
	if e != nil {
		return e
	}
	if q.DatasetID != "" {
		valid := false
		for _, k := range s.Keys {
			if k.ID == q.DatasetID && k.Locked {
				valid = true
			}
		}
		if !valid || len(q.Key) == 0 {
			return invalid
		}
	}
	if s.State == "offline" || len(s.Keys) > 0 && s.Keys[0].ID == "luks" && s.Keys[0].Locked {
		devices, e := selection(r, inv)
		if e != nil {
			return e
		}
		req := Request{GUID: r.GUID, Confirm: r.Name, Devices: devices}
		if len(s.Keys) > 0 {
			req.Key, e = keyFor(ctx, v, r.GUID, "luks", q)
			if e != nil {
				return e
			}
			defer clear(req.Key)
		}
		if !req.Valid() {
			return invalid
		}
		if _, e = inspect(ctx, req, inv, run); e != nil {
			return e
		}
		inv, e = storage.Read(ctx)
		if e != nil {
			return e
		}
		req.adopt = true
		if _, e = inspect(ctx, req, inv, run); e != nil {
			return e
		}
		if q.DatasetID == "luks" {
			if e = remember(ctx, q, v); e != nil {
				return e
			}
		}
	}
	ds, e := datasets(ctx, run, r.Name)
	if e != nil {
		return e
	}
	var problems []error
	for _, d := range ds {
		if d.Name != d.Root || d.KeyState != "unavailable" || !validDataset(r.Name, d.Name) {
			continue
		}
		if q.DatasetID != d.ID && v.Keys[d.ID] == "" {
			continue
		}
		key, err := keyFor(ctx, v, r.GUID, d.ID, q)
		if err == nil {
			_, err = run(ctx, key, "zfs", "load-key", "-L", "prompt", d.Name)
			clear(key)
		}
		if err != nil {
			problems = append(problems, fmt.Errorf("%s konnte nicht entsperrt werden.", d.Name))
			continue
		}
		if q.DatasetID == d.ID {
			if err = remember(ctx, q, v); err != nil {
				problems = append(problems, err)
			}
		}
	}
	// During maintenance only unlock. Reconnect restores exactly the saved mounts.
	if held, err := pendingMaintenance(); err != nil {
		return err
	} else if held != nil && held.GUID == r.GUID {
		return errors.Join(problems...)
	}
	ds, e = datasets(ctx, run, r.Name)
	if e != nil {
		return e
	}
	for _, d := range ds {
		if d.Folder == nil || d.KeyState == "unavailable" || !validDataset(r.Name, d.Name) {
			continue
		}
		if _, err := attach(ctx, d, run); err != nil {
			problems = append(problems, fmt.Errorf("%s konnte nicht eingehängt werden.", d.Name))
		}
	}
	return errors.Join(problems...)
}
func startupChange(ctx context.Context, c Change) (any, error) {
	ps, e := registrations()
	if e != nil {
		return nil, e
	}
	for _, r := range ps {
		if c.GUID != r.GUID || c.Name != r.Name {
			continue
		}
		v, e := config(r.GUID)
		if e != nil {
			return nil, e
		}
		switch c.Op {
		case "auto":
			v.Auto = c.Auto
			if !v.Auto {
				v.Keys = map[string]string{}
			}
		case "forget":
			delete(v.Keys, c.DatasetID)
		case "resume":
			err := restore(ctx, r, c)
			if err == nil {
				err = refreshActiveSMB(ctx)
			}
			return true, err
		default:
			return nil, invalid
		}
		return true, save("startup-"+r.GUID, v)
	}
	return nil, invalid
}
func refreshActiveSMB(ctx context.Context) error {
	if smbUnit(ctx, "is-active") != nil {
		return nil
	}
	return RefreshSMB()
}
func Boot(ctx context.Context) error {
	done, e := exclusive()
	if e != nil {
		return e
	}
	defer done()
	rows, e := registrations()
	if e != nil {
		return e
	}
	for _, r := range rows {
		v, e := config(r.GUID)
		if e != nil || !v.Auto {
			continue
		}
		limit, stop := context.WithTimeout(ctx, 180*time.Second)
		e = restore(limit, r, Change{GUID: r.GUID, Name: r.Name})
		stop()
		if e != nil {
			fmt.Fprintf(os.Stderr, "Pool %s wartet auf Prüfung oder Schlüssel.\n", r.Name)
		}
	}
	return nil
}
func SMBReady(ctx context.Context) error {
	n, e := readNAS()
	if e != nil || !n.Network.Enabled {
		return invalid
	}
	list, e := folders()
	if e != nil {
		return e
	}
	return render(ctx, n, list)
}
func ordered(in []Startup) { sort.Slice(in, func(i, j int) bool { return in[i].Name < in[j].Name }) }

// Export only explicitly managed pools during orderly system shutdown.
func Shutdown(ctx context.Context) error {
	state, _ := exec.CommandContext(ctx, "/usr/bin/systemctl", "is-system-running").Output()
	if strings.TrimSpace(string(state)) != "stopping" {
		return nil
	}
	done, e := exclusive()
	if e != nil {
		return e
	}
	defer done()
	rows, e := registrations()
	if e != nil {
		return e
	}
	if len(rows) == 0 {
		return nil
	}
	pools, _, e := status(ctx, run)
	if e != nil {
		return e
	}
	var problems []error
	for _, r := range rows {
		v, err := config(r.GUID)
		if err != nil || !v.Auto {
			continue
		}
		for _, p := range pools {
			if p.GUID != r.GUID || p.Name != r.Name || p.ReadOnly || p.Health != "ONLINE" {
				continue
			}
			ds, err := datasets(ctx, run, p.Name)
			if err != nil {
				continue
			}
			own := true
			for _, d := range ds {
				if d.Mounted && !mounted(d.Name, filepath.Join(volumeDir, d.ID)) {
					own = false
				}
			}
			if !own {
				continue
			}
			id, err := run(ctx, nil, "zpool", "get", "-Hp", "-o", "value", "guid", p.Name)
			if err != nil || strings.TrimSpace(id) != r.GUID {
				continue
			}
			if _, err = run(ctx, nil, "zpool", "export", p.Name); err != nil {
				problems = append(problems, err)
			}
		}
	}
	return errors.Join(problems...)
}
