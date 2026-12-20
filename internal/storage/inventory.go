// Package storage liest den Speicherbestand ohne Geräte zu öffnen oder einzuhängen.
package storage

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/smart"
)

type Device struct {
	SMART       *smart.Reading `json:"smart,omitempty"`
	Name        string         `json:"name"`
	Kname       string         `json:"kname"`
	Type        string         `json:"type"`
	Tran        string         `json:"tran"`
	Model       string         `json:"model"`
	Serial      string         `json:"serial"`
	Size        uint64         `json:"size"`
	UUID        string         `json:"uuid,omitempty"`
	Fstype      string         `json:"fstype"`
	Label       string         `json:"label"`
	Mountpoint  string         `json:"mountpoint"`
	Mountpoints []string       `json:"mountpoints,omitempty"`
	Used        *uint64        `json:"fsused"`
	Available   *uint64        `json:"fsavail"`
	Total       *uint64        `json:"fssize"`
	Rotating    *bool          `json:"rota"`
	Removable   bool           `json:"rm"`
	ReadOnly    bool           `json:"ro"`
	Children    []Device       `json:"children,omitempty"`
	Kind        string         `json:"kind,omitempty"`
	System      bool           `json:"system"`
	Temperature *float64       `json:"temperature"`
	Pools       []string       `json:"pools,omitempty"`
}
type Dataset struct {
	Source    string  `json:"source"`
	Target    string  `json:"target"`
	Used      *uint64 `json:"used"`
	Available *uint64 `json:"avail"`
}
type Pool struct {
	Name     string    `json:"name"`
	State    string    `json:"state"`
	Datasets []Dataset `json:"datasets"`
	Members  []string  `json:"members"`
}
type Inventory struct {
	At         time.Time   `json:"at"`
	Disks      []Device    `json:"disks"`
	Pools      []Pool      `json:"pools"`
	Candidates []Candidate `json:"candidates"`
	Warnings   []string    `json:"warnings"`
}

func kind(d Device) string {
	switch {
	case d.Tran == "virtio" || strings.HasPrefix(d.Kname, "vd") || strings.HasPrefix(d.Kname, "xvd") || strings.HasPrefix(d.Kname, "zd") || strings.HasPrefix(d.Kname, "nbd"):
		return "Virtuell"
	case strings.HasPrefix(d.Kname, "nvme") || d.Tran == "nvme":
		return "NVMe"
	case strings.HasPrefix(d.Kname, "mmcblk"):
		return "Flash"
	case d.Tran == "usb":
		return "USB"
	case d.Rotating == nil:
		return "Datenträger"
	case *d.Rotating:
		return "HDD"
	default:
		return "SSD"
	}
}
func temperature(k string) *float64 {
	if k == "" || strings.ContainsAny(k, "/[]*?\\") || k == "." || k == ".." {
		return nil
	}
	base := "/sys/class/block/" + k
	paths := []string{base + "/device/hwmon/hwmon*/temp1_input", base + "/device/device/hwmon/hwmon*/temp1_input"}
	for _, pattern := range paths {
		files, _ := filepath.Glob(pattern)
		for _, f := range files {
			b, err := os.ReadFile(f)
			if err != nil {
				continue
			}
			v, err := strconv.Atoi(strings.TrimSpace(string(b)))
			if err == nil && v >= -50000 && v <= 150000 {
				c := float64(v) / 1000
				return &c
			}
		}
	}
	return nil
}
func systemPath(path string) bool {
	return path == "/" || path == "/boot" || path == "/boot/efi" || path == "/efi"
}
func build(blocks []Device, datasets []Dataset, states map[string]string) Inventory {
	out := Inventory{At: time.Now().UTC(), Disks: []Device{}, Pools: []Pool{}, Warnings: []string{}}
	pools := map[string]*Pool{}
	pool := func(name string) *Pool {
		if pools[name] == nil {
			pools[name] = &Pool{Name: name, State: states[name], Members: []string{}, Datasets: []Dataset{}}
		}
		return pools[name]
	}
	for name := range states {
		pool(name)
	}
	systemPools := map[string]bool{}
	for _, ds := range datasets {
		name, _, _ := strings.Cut(ds.Source, "/")
		if name == "" {
			continue
		}
		p := pool(name)
		p.Datasets = append(p.Datasets, ds)
		if systemPath(ds.Target) {
			systemPools[name] = true
		}
	}
	systemFound := false
	for _, d := range blocks {
		if d.Type != "disk" || strings.HasPrefix(d.Kname, "zram") || strings.HasPrefix(d.Kname, "ram") {
			continue
		}
		d.Kind = kind(d)
		d.Serial = strings.TrimSpace(d.Serial)
		d.Model = strings.TrimSpace(d.Model)
		names := map[string]bool{}
		var walk func(*Device)
		walk = func(n *Device) {
			if systemPath(n.Mountpoint) {
				d.System = true
			}
			if n.Mountpoint == "/" {
				systemFound = true
			}
			for _, m := range n.Mountpoints {
				if systemPath(m) {
					d.System = true
				}
				if m == "/" {
					systemFound = true
					n.Mountpoint = m
				}
			}
			n.Mountpoints = nil
			if n.Fstype == "zfs_member" && n.Label != "" {
				p := pool(n.Label)
				p.Members = append(p.Members, n.Kname)
				names[n.Label] = true
				if systemPools[n.Label] {
					d.System = true
				}
				for _, ds := range p.Datasets {
					if ds.Target == "/" {
						systemFound = true
					}
				}
			}
			for i := range n.Children {
				walk(&n.Children[i])
			}
		}
		walk(&d)
		for name := range names {
			d.Pools = append(d.Pools, name)
		}
		sort.Strings(d.Pools)
		out.Disks = append(out.Disks, d)
	}
	for _, p := range pools {
		out.Pools = append(out.Pools, *p)
	}
	sort.Slice(out.Pools, func(i, j int) bool { return out.Pools[i].Name < out.Pools[j].Name })
	if !systemFound {
		out.Warnings = append(out.Warnings, "Das Root-Dateisystem konnte keinem Laufwerk sicher zugeordnet werden.")
	}
	out.Candidates = preview(out, !systemFound)
	return out
}
func Read(ctx context.Context) (Inventory, error) {
	var devices struct{ Blockdevices []Device }
	cmd := exec.CommandContext(ctx, "/usr/bin/lsblk", "-Jb", "-o", "NAME,KNAME,TYPE,TRAN,MODEL,SERIAL,SIZE,UUID,FSTYPE,LABEL,MOUNTPOINT,MOUNTPOINTS,FSUSED,FSAVAIL,FSSIZE,ROTA,RM,RO")
	cmd.Env = []string{"LC_ALL=C.UTF-8"}
	raw, err := cmd.Output()
	if err != nil || json.Unmarshal(raw, &devices) != nil || devices.Blockdevices == nil {
		return Inventory{}, errors.New("Laufwerke konnten nicht gelesen werden.")
	}
	states := map[string]string{}
	entries, _ := os.ReadDir("/proc/spl/kstat/zfs")
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		if b, err := os.ReadFile(filepath.Join("/proc/spl/kstat/zfs", e.Name(), "state")); err == nil {
			states[e.Name()] = strings.TrimSpace(string(b))
		}
	}
	var mounts struct{ Filesystems []Dataset }
	zfs, err := exec.CommandContext(ctx, "/usr/bin/findmnt", "-Jbl", "-t", "zfs", "-o", "TARGET,SOURCE,USED,AVAIL").Output()
	failed := err != nil || json.Unmarshal(zfs, &mounts) != nil
	inv := build(devices.Blockdevices, mounts.Filesystems, states)
	if failed && len(inv.Pools) > 0 {
		inv.Warnings = append(inv.Warnings, "Keine eingehängten ZFS-Datasets lesbar.")
	}
	snapshot := smart.Load()
	for i := range inv.Disks {
		d := &inv.Disks[i]
		if smart.Driver(d.Kname, d.Tran) != "" {
			d.SMART = snapshot.Lookup(d.Kname, smart.Sequence(d.Kname), inv.At)
			if d.SMART == nil {
				d.SMART = &smart.Reading{State: "unknown"}
			}
			if d.SMART.Temperature != nil {
				c := float64(*d.SMART.Temperature)
				d.Temperature = &c
			}
		} else if d.Kind != "Virtuell" {
			d.Temperature = temperature(d.Kname)
		}
	}
	return inv, nil
}
