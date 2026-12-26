package pool

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"syscall"
)

type Folder struct {
	ID          string `json:"id"`
	Dataset     string `json:"dataset"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Icon        string `json:"icon"`
	Docker      bool   `json:"docker"`
	Path        string `json:"path"`
}

func validFolder(f Folder) bool {
	return safeName.MatchString(f.Name) && len(f.Description) <= 300 && !strings.ContainsAny(f.Description, "\x00\r\n") && map[string]bool{"Ordner": true, "Medien": true, "Fotos": true, "Dokumente": true, "Sicherungen": true}[f.Icon]
}

var volumeDir = "/srv/nexos-volumes"

func attach(ctx context.Context, d Dataset, call command) (string, error) {
	if !number.MatchString(d.ID) || d.KeyState == "unavailable" {
		return "", invalid
	}
	target := filepath.Join(volumeDir, d.ID)
	if d.Mounted {
		if mounted(d.Name, target) {
			return target, nil
		}
		return "", errors.New("Dataset bereits an anderem Pfad eingehängt.")
	}
	for _, p := range []string{volumeDir, target} {
		if e := os.Mkdir(p, 0750); e != nil && !os.IsExist(e) {
			return "", failure("Ordneranlage")
		}
		info, e := os.Lstat(p)
		if e != nil || !info.IsDir() || info.Mode().Perm()&0022 != 0 || info.Sys().(*syscall.Stat_t).Uid != 0 {
			return "", invalid
		}
	}
	if e := os.Chmod(volumeDir, 0711); e != nil {
		return "", e
	}
	files, e := os.ReadDir(target)
	if e != nil || len(files) != 0 {
		return "", invalid
	}
	prop, e := call(ctx, nil, "zfs", "get", "-H", "-o", "value", "mountpoint", d.Name)
	if e != nil {
		return "", e
	}
	flags := "nodev,nosuid,noexec"
	if strings.TrimSpace(prop) != "legacy" {
		flags += ",zfsutil"
	}
	if _, e = call(ctx, nil, "mount.zfs", "-o", flags, d.Name, target); e != nil || !mounted(d.Name, target) {
		return "", failure("Einhängen")
	}
	return target, nil
}
func mounted(name, target string) bool {
	data, e := os.ReadFile("/proc/self/mountinfo")
	if e != nil {
		return false
	}
	for _, line := range strings.Split(string(data), "\n") {
		a, b, ok := strings.Cut(line, " - ")
		if !ok {
			continue
		}
		f, g := strings.Fields(a), strings.Fields(b)
		if len(f) > 5 && len(g) > 1 && f[4] == target && g[0] == "zfs" && g[1] == name {
			return true
		}
	}
	return false
}
func share(ctx context.Context, c Change, d Dataset, call command) (any, error) {
	if !number.MatchString(d.ID) {
		return nil, invalid
	}
	nfsState, err := readNAS()
	if err != nil {
		return nil, err
	}
	if _, ok := nfsState.NFS.Rules[d.ID]; ok && (c.Op == "unshare" || d.Folder == nil || c.Folder.Name != d.Folder.Name) {
		return nil, errors.New("Zuerst die NFS-Freigabe entfernen.")
	}
	file := "folder-" + d.ID
	if c.Op == "unshare" {
		if d.Folder == nil {
			return nil, invalid
		}
		n, e := readNAS()
		if e != nil {
			return nil, e
		}
		if _, exists := n.Rules[d.ID]; exists {
			delete(n.Rules, d.ID)
			if e = save("nas.json", n); e != nil {
				return nil, failure("Rechte entfernen")
			}
		}
		if os.Remove(filepath.Join(stateDir, file)) != nil {
			return nil, failure("Freigabe aufheben")
		}
		if e := refreshActiveSMB(ctx); e != nil {
			return nil, e
		}
		return true, nil
	}
	if !validFolder(c.Folder) || d.Name == c.Name {
		return nil, invalid
	}
	path, e := attach(ctx, d, call)
	if e != nil {
		return nil, e
	}
	if c.Op == "folder" {
		if e := prepare(path); e != nil {
			return nil, failure("Dateidienst vorbereiten")
		}
	}
	f := c.Folder
	f.ID = d.ID
	f.Path = path
	f.Dataset = d.Name
	if save(file, f) != nil {
		return nil, failure("Ordnerzuordnung")
	}
	if e := refreshActiveSMB(ctx); e != nil {
		return nil, e
	}
	return f, nil
}
