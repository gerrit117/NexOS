package pool

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"golang.org/x/sys/unix"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"sort"
	"strings"
	"time"
)

type Consumer struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Blocked bool   `json:"blocked"`
}
type Consumers interface {
	Inspect(context.Context, []string) ([]Consumer, error)
	Switch(context.Context, string, bool) error
}
type Impact struct {
	GUID       string       `json:"guid"`
	Name       string       `json:"name"`
	Folders    []Folder     `json:"folders"`
	Containers []Consumer   `json:"containers"`
	SMB        bool         `json:"smb"`
	NFS        bool         `json:"nfs"`
	Sessions   []Connection `json:"sessions,omitempty"`
	Files      []OpenFile   `json:"files,omitempty"`
	Transfers  []string     `json:"transfers,omitempty"`
	Revision   string       `json:"revision"`
}

const maintenanceFile = "maintenance.json"

func pendingMaintenance() (*Impact, error) {
	b, e := os.ReadFile(filepath.Join(stateDir, maintenanceFile))
	if os.IsNotExist(e) {
		return nil, nil
	}
	var p Impact
	if e != nil || json.Unmarshal(b, &p) != nil || !registered(p.Name, p.GUID) || len(p.Folders) == 0 {
		return nil, failure("Wartungsstand lesen")
	}
	return &p, nil
}

func (p Impact) blocked() bool {
	if len(p.Transfers) > 0 || len(p.Files) > 0 {
		return true
	}
	for _, c := range p.Containers {
		if c.Blocked {
			return true
		}
	}
	return false
}
func (p Impact) fingerprint() string {
	p.Revision = ""
	b, _ := json.Marshal(p)
	return fmt.Sprintf("%x", sha256.Sum256(b))
}

func pendingTransfers(list []Folder) ([]string, error) {
	var out []string
	add := func(q CopyRequest) {
		for _, f := range list {
			if f.ID == q.Source || f.ID == q.Target {
				out = append(out, q.Path)
				break
			}
		}
	}
	copies.Range(func(_, v any) bool { add(v.(*transfer).request); return true })
	files, e := os.ReadDir(stateDir)
	if e != nil {
		return nil, e
	}
	for _, f := range files {
		name := f.Name()
		if !strings.HasPrefix(name, "copy-") || !sessionName.MatchString(strings.TrimPrefix(name, "copy-")) {
			continue
		}
		var c checkpoint
		b, e := os.ReadFile(filepath.Join(stateDir, name))
		if e != nil || json.Unmarshal(b, &c) != nil {
			return nil, failure("Dateiaufträge prüfen")
		}
		if !c.Progress.Done {
			add(c.Request)
		}
	}
	sort.Strings(out)
	return out, nil
}

func unitActive(ctx context.Context, unit string) (bool, error) {
	b, e := exec.CommandContext(ctx, "/usr/bin/systemctl", "show", "--property=ActiveState", "--value", unit).Output()
	if e == nil {
		switch strings.TrimSpace(string(b)) {
		case "active":
			return true, nil
		case "inactive", "failed":
			return false, nil
		}
	}
	return false, failure("Dienststatus")
}

func preview(ctx context.Context, c Change, ds []Dataset, docker Consumers) (Impact, error) {
	p := Impact{GUID: c.GUID, Name: c.Name}
	n, e := readNAS()
	if e != nil {
		return p, e
	}
	var paths []string
	for _, d := range ds {
		if d.Mounted && EngineDataset(c.Name, d.Name) {
			return p, errors.New("Docker nutzt diesen Pool als Systemspeicher.")
		}
		if !d.Mounted || d.Folder == nil {
			continue
		}
		f := *d.Folder
		if !validFolder(f) || !validDataset(c.Name, d.Name) || f.Path != filepath.Join(volumeDir, d.ID) || !mounted(d.Name, f.Path) {
			return p, invalid
		}
		paths = append(paths, f.Path)
		p.Folders = append(p.Folders, f)
		p.SMB = p.SMB || n.Rules[d.ID].SMB
		_, ok := n.NFS.Rules[d.ID]
		p.NFS = p.NFS || ok
	}
	if len(paths) == 0 {
		return p, errors.New("Keine eingebundenen Freigaben.")
	}
	if p.SMB {
		p.SMB, e = unitActive(ctx, "nexos-smb.service")
		if e != nil {
			return p, e
		}
		if p.SMB {
			status, err := smbConnections(ctx)
			if err != nil || !status.Active {
				return p, failure("SMB-Verbindungen prüfen")
			}
			p.Sessions = status.Sessions
			p.Files = status.Files
		}
	}
	if p.NFS {
		p.NFS, e = unitActive(ctx, "nexos-nfs.service")
		if e != nil {
			return p, e
		}
	}
	p.Containers, e = docker.Inspect(ctx, paths)
	if e != nil {
		return p, e
	}
	sort.Slice(p.Containers, func(i, j int) bool { return p.Containers[i].ID < p.Containers[j].ID })
	p.Transfers, e = pendingTransfers(p.Folders)
	if e != nil {
		return p, e
	}
	p.Revision = p.fingerprint()
	return p, nil
}

func liveDatasets(ctx context.Context, p Impact) ([]Dataset, error) {
	if !registered(p.Name, p.GUID) || zID(ctx, run, "zpool", p.Name) != p.GUID {
		return nil, invalid
	}
	ps, _, e := status(ctx, run)
	if e != nil {
		return nil, e
	}
	for _, s := range ps {
		if s.GUID == p.GUID && s.Name == p.Name && s.Health == "ONLINE" && !s.ReadOnly {
			return datasets(ctx, run, p.Name)
		}
	}
	return nil, failure("Poolstatus")
}

func reconnect(ctx context.Context, p *Impact, docker Consumers) error {
	ds, e := liveDatasets(ctx, *p)
	if e != nil {
		return e
	}
	for _, f := range p.Folders {
		found := false
		for _, d := range ds {
			if d.ID != f.ID || d.Name != f.Dataset || d.Folder == nil || *d.Folder != f {
				continue
			}
			if _, e = attach(ctx, d, run); e != nil {
				return e
			}
			found = true
			break
		}
		if !found {
			return errors.New("Freigabe oder Dataset hat sich geändert.")
		}
	}
	return resumeConsumers(ctx, p, docker)
}
func resumeConsumers(ctx context.Context, p *Impact, docker Consumers) error {
	n, e := readNAS()
	if e != nil {
		return e
	}
	if p.SMB && n.Network.Enabled {
		if smbUnit(ctx, "start") != nil || smbUnit(ctx, "is-active") != nil {
			return failure("SMB starten")
		}
		p.SMB = false
		if e = save(maintenanceFile, p); e != nil {
			return e
		}
	}
	if p.NFS && n.NFS.Enabled {
		if nfsUnit(ctx, "start") != nil || nfsUnit(ctx, "is-active") != nil {
			return failure("NFS starten")
		}
		p.NFS = false
		if e = save(maintenanceFile, p); e != nil {
			return e
		}
	}
	for len(p.Containers) > 0 {
		c := p.Containers[0]
		if docker.Switch(ctx, c.ID, true) != nil {
			return failure(c.Name + " starten")
		}
		p.Containers = p.Containers[1:]
		if e = save(maintenanceFile, p); e != nil {
			return e
		}
	}
	return os.Remove(filepath.Join(stateDir, maintenanceFile))
}

func detach(ctx context.Context, p Impact, docker Consumers) error {
	// Persist only the verified restart targets, never client names or file paths from sessions.
	sessions := p.Sessions
	p.Sessions = nil
	p.Files = nil
	p.Transfers = nil
	if e := save(maintenanceFile, p); e != nil {
		return e
	}
	for _, c := range p.Containers {
		if e := docker.Switch(ctx, c.ID, false); e != nil {
			return failure(c.Name + " anhalten")
		}
	}
	if p.SMB {
		status, e := smbConnections(ctx)
		if e != nil || !status.Active || len(status.Files) > 0 || !slices.Equal(sessions, status.Sessions) {
			return errors.New("SMB-Zugriffe haben sich geändert.")
		}
		if smbUnit(ctx, "stop") != nil {
			return failure("SMB anhalten")
		}
	}
	if p.NFS && nfsUnit(ctx, "stop") != nil {
		return failure("NFS anhalten")
	}
	ds, e := liveDatasets(ctx, p)
	if e != nil {
		return e
	}
	var paths []string
	for _, f := range p.Folders {
		paths = append(paths, f.Path)
	}
	remaining, e := docker.Inspect(ctx, paths)
	if e != nil || len(remaining) > 0 {
		return failure("Container prüfen")
	}
	for _, f := range p.Folders {
		valid := false
		for _, d := range ds {
			if d.ID == f.ID && d.Name == f.Dataset && d.Folder != nil && *d.Folder == f {
				valid = true
			}
		}
		if !valid || !mounted(f.Dataset, f.Path) || unix.Unmount(f.Path, unix.UMOUNT_NOFOLLOW) != nil {
			return failure(f.Name + " aushängen")
		}
	}
	return nil
}

func Maintenance(ctx context.Context, c Change, docker Consumers) (any, error) {
	if !ValidAction(c) || !registered(c.Name, c.GUID) {
		return nil, invalid
	}
	release, e := exclusive()
	if e != nil {
		return nil, e
	}
	defer release()
	pending, e := pendingMaintenance()
	if e != nil {
		return nil, e
	}
	if c.Op == "reconnect" {
		if pending == nil || pending.GUID != c.GUID || pending.Name != c.Name {
			return nil, invalid
		}
		return true, reconnect(ctx, pending, docker)
	}
	if c.Op != "detach" && c.Op != "impact" {
		return nil, invalid
	}
	if pending != nil {
		return nil, errors.New("Zuerst die laufende Wartung abschließen.")
	}
	ds, e := liveDatasets(ctx, Impact{Name: c.Name, GUID: c.GUID})
	if e != nil {
		return nil, e
	}
	p, e := preview(ctx, c, ds, docker)
	if e != nil {
		return nil, e
	}
	if c.Op == "impact" {
		return p, nil
	}
	if p.blocked() || p.Revision != c.Revision {
		return nil, errors.New("Abhängigkeiten geändert oder noch belegt. Vorschau erneut öffnen.")
	}
	if e = detach(ctx, p, docker); e != nil {
		pending, readErr := pendingMaintenance()
		if readErr != nil {
			return nil, readErr
		}
		if pending != nil {
			recovery, cancel := context.WithTimeout(context.WithoutCancel(ctx), 25*time.Second)
			defer cancel()
			if err := reconnect(recovery, pending, docker); err != nil {
				return nil, errors.Join(e, err, errors.New("Wieder verbinden erneut versuchen."))
			}
		}
		return nil, e
	}
	return true, nil
}
