package pool

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

type Connection struct {
	Share    string `json:"share"`
	User     string `json:"user"`
	Device   string `json:"device"`
	Address  string `json:"address"`
	Protocol string `json:"protocol"`
	Since    string `json:"since"`
}
type OpenFile struct {
	Connection
	Path  string `json:"path"`
	Write bool   `json:"write"`
}
type Connections struct {
	Active   bool         `json:"active"`
	Sessions []Connection `json:"sessions"`
	Files    []OpenFile   `json:"files"`
}
type serverID struct {
	PID json.Number `json:"pid"`
}
type smbOpen struct {
	Server  serverID    `json:"server_id"`
	Session json.Number `json:"session_id"`
	Access  struct {
		Write  bool `json:"WRITE_DATA"`
		Append bool `json:"APPEND_DATA"`
	} `json:"access_mask"`
}
type smbReport struct {
	Sessions map[string]struct {
		User     string `json:"username"`
		Device   string `json:"remote_machine"`
		Address  string `json:"hostname"`
		Protocol string `json:"session_dialect"`
	} `json:"sessions"`
	Trees map[string]struct {
		Service string      `json:"service"`
		Server  serverID    `json:"server_id"`
		Session json.Number `json:"session_id"`
		Machine string      `json:"machine"`
		Since   string      `json:"connected_at"`
	} `json:"tcons"`
	Files map[string]struct {
		Path  string             `json:"service_path"`
		Name  string             `json:"filename"`
		Opens map[string]smbOpen `json:"opens"`
	} `json:"open_files"`
}

func parseConnections(raw []byte, folders []Folder) (Connections, error) {
	var r smbReport
	out := Connections{Active: true, Sessions: []Connection{}, Files: []OpenFile{}}
	if json.Unmarshal(raw, &r) != nil || r.Sessions == nil || r.Trees == nil || r.Files == nil {
		return out, errors.New("SMB-Status nicht lesbar.")
	}
	names, paths := map[string]string{}, map[string]string{}
	for _, f := range folders {
		names[strings.ToLower(f.Name)] = f.Name
		paths[f.Path] = f.Name
	}
	type key struct{ pid, share string }
	byProcess := map[key]map[string]Connection{}
	for _, tree := range r.Trees {
		share := names[strings.ToLower(tree.Service)]
		if share == "" {
			continue
		}
		sid := tree.Session.String()
		s := r.Sessions[sid]
		addr := s.Address
		if strings.HasPrefix(addr, "ipv4:") || strings.HasPrefix(addr, "ipv6:") {
			addr = addr[5:]
			if i := strings.LastIndexByte(addr, ':'); i >= 0 {
				addr = addr[:i]
			}
		}
		if addr == "" {
			addr = tree.Machine
		}
		c := Connection{share, s.User, s.Device, addr, s.Protocol, tree.Since}
		if t, e := time.Parse("2006-01-02T15:04:05-0700", tree.Since); e == nil {
			c.Since = t.Format(time.RFC3339)
		}
		out.Sessions = append(out.Sessions, c)
		k := key{tree.Server.PID.String(), share}
		if byProcess[k] == nil {
			byProcess[k] = map[string]Connection{}
		}
		byProcess[k][sid] = c
	}
	for _, file := range r.Files {
		share := paths[filepath.Clean(file.Path)]
		if share == "" || file.Name == "" || !relative(file.Name) {
			continue
		}
		for _, op := range file.Opens {
			matches := byProcess[key{op.Server.PID.String(), share}]
			c, ok := matches[op.Session.String()]
			if !ok && op.Session == "" && len(matches) == 1 && op.Server.PID != "" {
				for _, only := range matches {
					c = only
				}
			}
			// Never guess the account if multiple sessions share a process.
			c.Share = share
			out.Files = append(out.Files, OpenFile{c, file.Name, op.Access.Write || op.Access.Append})
		}
	}
	sort.Slice(out.Sessions, func(i, j int) bool {
		a, b := out.Sessions[i], out.Sessions[j]
		return a.Share+a.User+a.Address+a.Since < b.Share+b.User+b.Address+b.Since
	})
	sort.Slice(out.Files, func(i, j int) bool {
		a, b := out.Files[i], out.Files[j]
		return a.Share+a.Path+a.User < b.Share+b.Path+b.User
	})
	return out, nil
}
func smbConnections(ctx context.Context) (Connections, error) {
	if smbUnit(ctx, "is-active") != nil {
		return Connections{Sessions: []Connection{}, Files: []OpenFile{}}, nil
	}
	list, e := folders()
	if e != nil {
		return Connections{}, e
	}
	ctx, cancel := context.WithTimeout(ctx, 6*time.Second)
	defer cancel()
	cmd := exec.CommandContext(ctx, "/usr/bin/smbstatus", "--json", "-s", filepath.Join(stateDir, "smb.conf"))
	pipe, e := cmd.StdoutPipe()
	if e != nil || cmd.Start() != nil {
		return Connections{}, failure("SMB-Status")
	}
	const limit = 16 << 20
	b, e := io.ReadAll(io.LimitReader(pipe, limit+1))
	pipe.Close()
	if cmd.Wait() != nil || e != nil || len(b) > limit {
		return Connections{}, failure("SMB-Status")
	}
	return parseConnections(b, list)
}

func timeMachineAvailable() bool {
	for _, mod := range []string{"fruit", "streams_xattr"} {
		if _, e := os.Stat("/usr/lib/x86_64-linux-gnu/samba/vfs/" + mod + ".so"); e != nil {
			return false
		}
	}
	return true
}
