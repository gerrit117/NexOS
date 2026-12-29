package pool

import (
	"bytes"
	"context"
	"errors"
	"github.com/gerrit117/nexos/internal/storage"
	"os"
	"strings"
	"unicode/utf8"
)

type Drive struct {
	Device string `json:"device"`
	Serial string `json:"serial"`
	Seq    string `json:"seq"`
	Size   uint64 `json:"size"`
}

func eligible(ctx context.Context, inv storage.Inventory, call command) []Drive {
	var drives []Drive
	if len(inv.Warnings) > 0 {
		return nil
	}
	counts := map[string]int{}
	for _, d := range inv.Disks {
		counts[d.Serial]++
	}
	for _, d := range inv.Disks {
		if d.Conflict || d.Table != "" || d.System || d.ReadOnly || d.Removable || d.Type != "disk" || d.Size < 128<<20 || d.Serial == "" || counts[d.Serial] != 1 || len(d.Children) > 0 || d.UUID != "" || d.Mountpoint != "" || d.Fstype != "" || d.Label != "" || len(d.Pools) > 0 || !kernelName.MatchString(d.Kname) {
			continue
		}
		base := "/sys/class/block/" + d.Kname
		b, e := os.ReadFile(base + "/diskseq")
		seq := strings.TrimSpace(string(b))
		if e != nil || !number.MatchString(seq) {
			continue
		}
		holders, e := os.ReadDir(base + "/holders")
		if e != nil || len(holders) > 0 {
			continue
		}
		raw, e := call(ctx, nil, "wipefs", "--no-act", "--noheadings", "--output", "TYPE", "/dev/"+d.Kname)
		if e == nil && strings.TrimSpace(raw) == "" {
			drives = append(drives, Drive{d.Kname, d.Serial, seq, d.Size})
		}
	}
	return drives
}
func passphrase(k []byte) bool {
	return len(k) >= 12 && len(k) <= 512 && utf8.Valid(k) && !bytes.ContainsAny(k, "\x00\r\n")
}
func creation(c Change, available []Drive) ([]string, error) {
	min, ok := map[string]int{"single": 1, "mirror": 2, "raidz1": 3, "raidz2": 4, "raidz3": 5}[c.Level]
	n := len(c.Drives)
	if !ok || n < min || n > 32 || c.Level == "single" && n != 1 || !safeName.MatchString(c.Name) || len(c.Key) > 0 && !passphrase(c.Key) {
		return nil, invalid
	}
	args := []string{"create", "-o", "ashift=12", "-o", "cachefile=none", "-O", "compression=lz4", "-O", "atime=off", "-O", "mountpoint=none"}
	if len(c.Key) > 0 {
		args = append(args, "-O", "encryption=aes-256-gcm", "-O", "keyformat=passphrase", "-O", "keylocation=prompt")
	}
	args = append(args, c.Name)
	if c.Level != "single" {
		args = append(args, c.Level)
	}
	seen := map[string]bool{}
	for _, d := range c.Drives {
		found := false
		for _, a := range available {
			if a == d {
				found = true
				break
			}
		}
		if !found || seen[d.Device] {
			return nil, errors.New("Gerät verändert oder in Verwendung. Auswahl neu laden.")
		}
		seen[d.Device] = true
		args = append(args, "/dev/"+d.Device)
	}
	return args, nil
}
func create(ctx context.Context, c Change, inv storage.Inventory, call command) (any, error) {
	args, e := creation(c, eligible(ctx, inv, call))
	if e != nil {
		return nil, e
	}
	for _, p := range inv.Pools {
		if p.Name == c.Name {
			return nil, invalid
		}
	}
	if _, e = call(ctx, c.Key, "zpool", args...); e != nil {
		return nil, failure("Poolanlage")
	}
	id, e := call(ctx, nil, "zpool", "get", "-Hp", "-o", "value", "guid", c.Name)
	id = strings.TrimSpace(id)
	if e != nil || !number.MatchString(id) {
		return nil, errors.New("Pool angelegt. Kennung nicht lesbar.")
	}
	if e = register(c.Name, id, nil); e != nil {
		return nil, e
	}
	return Registration{Name: c.Name, GUID: id}, nil
}
