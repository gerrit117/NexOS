package pool

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/netip"
	"os"
	"os/user"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

type NFSRule struct {
	Clients  []string `json:"clients"`
	Write    bool     `json:"write"`
	ExportID uint32   `json:"exportId,omitempty"`
}
type NFSConfig struct {
	Enabled bool               `json:"enabled"`
	Auto    bool               `json:"auto"`
	Rules   map[string]NFSRule `json:"rules"`
	Next    uint32             `json:"next"`
}

func validClients(clients []string) bool {
	if len(clients) == 0 || len(clients) > 64 {
		return false
	}
	seen := map[netip.Prefix]bool{}
	for _, s := range clients {
		p, e := netip.ParsePrefix(s)
		if e != nil {
			a, err := netip.ParseAddr(s)
			if err != nil {
				return false
			}
			p = netip.PrefixFrom(a, 32)
		}
		a := p.Addr()
		if !a.Is4() || p != p.Masked() || seen[p] {
			return false
		}
		ok := false
		for _, block := range []string{"10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.1/32"} {
			b := netip.MustParsePrefix(block)
			if b.Contains(a) && p.Bits() >= b.Bits() {
				ok = true
			}
		}
		if !ok {
			return false
		}
		seen[p] = true
	}
	return true
}

func nfsConfig(n NFSConfig, list []Folder, uid, gid int) (string, error) {
	if uid < 1 || gid < 1 || len(n.Rules) == 0 {
		return "", invalid
	}
	var b strings.Builder
	fmt.Fprintf(&b, "NFS_CORE_PARAM { Protocols=4; Enable_NLM=false; Enable_RQUOTA=false; Enable_UDP=false; }\nNFSv4 { UseGetpwnam=true; RecoveryRoot=%s/nfs-recovery; }\n", stateDir)
	ids := map[uint32]bool{}
	names := map[string]bool{}
	for _, f := range list {
		r, ok := n.Rules[f.ID]
		if !ok {
			continue
		}
		lower := strings.ToLower(f.Name)
		if !number.MatchString(f.ID) || !safeName.MatchString(f.Name) || f.Path != filepath.Join(volumeDir, f.ID) || !validClients(r.Clients) || r.ExportID < 1 || r.ExportID > 65535 || ids[r.ExportID] || names[lower] {
			return "", invalid
		}
		ids[r.ExportID] = true
		names[lower] = true
		mode := "RO"
		if r.Write {
			mode = "RW"
		}
		fmt.Fprintf(&b, `EXPORT {
 Export_Id=%d;
 Path=%s;
 Pseudo=/%s;
 Access_Type=None;
 Squash=All_Squash;
 Anonymous_uid=%d;
 Anonymous_gid=%d;
 SecType=sys;
 Protocols=4;
 Transports=TCP;
 CLIENT { Clients=%s; Access_Type=%s; }
 FSAL { Name=VFS; }
}
`, r.ExportID, f.Path, f.Name, uid, gid, strings.Join(r.Clients, ","), mode)
	}
	if len(ids) != len(n.Rules) {
		return "", errors.New("NFS-Freigabe nicht eingebunden.")
	}
	return b.String(), nil
}

func nfsAvailable() bool {
	for _, file := range []string{"/usr/bin/ganesha.nfsd", "/usr/lib/x86_64-linux-gnu/ganesha/libfsalvfs.so"} {
		if _, e := os.Stat(file); e != nil {
			return false
		}
	}
	return true
}
func nfsUnit(ctx context.Context, action string) error {
	return nasExec(ctx, "", "/usr/bin/systemctl", action, "nexos-nfs.service")
}
func nfsText(ctx context.Context, n NFSConfig, list []Folder) (string, error) {
	for _, f := range list {
		if _, ok := n.Rules[f.ID]; !ok {
			continue
		}
		if zID(ctx, run, "zfs", f.Dataset) != f.ID {
			return "", invalid
		}
		acl, e := run(ctx, nil, "zfs", "get", "-H", "-o", "value", "acltype", f.Dataset)
		if e != nil || strings.TrimSpace(acl) != "posix" {
			return "", fmt.Errorf("%s benötigt POSIX-ACLs für NFS.", f.Name)
		}
	}
	u, e := user.Lookup("nexos-files")
	if e != nil {
		return "", e
	}
	uid, e := strconv.Atoi(u.Uid)
	if e != nil {
		return "", invalid
	}
	gid, e := strconv.Atoi(u.Gid)
	if e != nil {
		return "", invalid
	}
	return nfsConfig(n, list, uid, gid)
}

func configureNFS(ctx context.Context, n NAS, list []Folder, q FileRequest) (any, error) {
	cfg := &n.NFS
	if q.Enabled == nil {
		return nil, invalid
	}
	if q.Op == "nfsPolicy" {
		if !number.MatchString(q.ID) {
			return nil, invalid
		}
		old, exists := cfg.Rules[q.ID]
		if !*q.Enabled {
			if !exists {
				return nil, invalid
			}
			delete(cfg.Rules, q.ID)
			if len(cfg.Rules) == 0 {
				cfg.Enabled = false
				cfg.Auto = false
			}
		} else {
			if q.NFS == nil || !validClients(q.NFS.Clients) {
				return nil, errors.New("Private IPv4-Adresse oder Netz mit Präfix angeben.")
			}
			found := false
			for _, f := range list {
				if f.ID == q.ID && zID(ctx, run, "zfs", f.Dataset) == q.ID {
					found = true
				}
			}
			if !found {
				return nil, invalid
			}
			if !exists {
				if cfg.Next >= 65535 {
					return nil, invalid
				}
				cfg.Next++
				old.ExportID = cfg.Next
			}
			if cfg.Rules == nil {
				cfg.Rules = map[string]NFSRule{}
			}
			cfg.Rules[q.ID] = NFSRule{q.NFS.Clients, q.NFS.Write, old.ExportID}
		}
	} else {
		if q.Auto && !*q.Enabled {
			return nil, invalid
		}
		cfg.Enabled = *q.Enabled
		cfg.Auto = q.Auto
	}
	running := nfsUnit(ctx, "is-active") == nil
	start := cfg.Enabled && (running || q.Op == "nfsNetwork")
	if start {
		if !nfsAvailable() {
			return nil, errors.New("nfs-ganesha-vfs fehlt.")
		}
		if _, e := nfsText(ctx, *cfg, list); e != nil {
			if q.Op == "nfsPolicy" && !*q.Enabled {
				cfg.Enabled = false
				cfg.Auto = false
				start = false
			} else {
				return nil, e
			}
		}
	}
	if nfsUnit(ctx, "stop") != nil {
		return nil, failure("NFS anhalten")
	}
	if e := save("nas.json", n); e != nil {
		return nil, e
	}
	action := "disable"
	if cfg.Auto {
		action = "enable"
	}
	if nfsUnit(ctx, action) != nil {
		return nil, failure("NFS-Autostart")
	}
	if start && (nfsUnit(ctx, "start") != nil || nfsUnit(ctx, "is-active") != nil) {
		cfg.Enabled = false
		cfg.Auto = false
		_ = nfsUnit(ctx, "stop")
		_ = nfsUnit(ctx, "disable")
		if e := save("nas.json", n); e != nil {
			return nil, e
		}
		return nil, failure("NFS starten")
	}
	return true, nil
}

func NFSReady(ctx context.Context) error {
	n, e := readNAS()
	if e != nil || !n.NFS.Enabled || !nfsAvailable() {
		return invalid
	}
	for _, unit := range []string{"nfs-server.service", "nfs-ganesha.service"} {
		if nasExec(ctx, "", "/usr/bin/systemctl", "is-active", unit) == nil {
			return errors.New("Ein anderer NFS-Dienst läuft bereits.")
		}
	}
	list, e := folders()
	if e != nil {
		return e
	}
	txt, e := nfsText(ctx, n.NFS, list)
	if e != nil {
		return e
	}
	if e = os.MkdirAll(filepath.Join(stateDir, "nfs-recovery"), 0700); e != nil {
		return e
	}
	dest := filepath.Join(stateDir, "ganesha.conf")
	if e = os.WriteFile(dest+".new", []byte(txt), 0600); e != nil {
		return e
	}
	return os.Rename(dest+".new", dest)
}
func NFSListening(ctx context.Context) error {
	for i := 0; i < 50 && ctx.Err() == nil; i++ {
		c, e := net.DialTimeout("tcp", "127.0.0.1:2049", 100*time.Millisecond)
		if e == nil {
			return c.Close()
		}
		time.Sleep(100 * time.Millisecond)
	}
	return failure("NFS-Port")
}
