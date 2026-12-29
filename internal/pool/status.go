// Package pool beschränkt die Aufrufe des Speicherhelfers auf Inventar und Prüfimport.
package pool

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"os/exec"
	"sort"
	"strconv"
	"strings"
	"time"
)

type Group struct {
	Label   string `json:"label"`
	State   string `json:"state"`
	Devices []node `json:"devices"`
}
type Scan struct {
	Function string `json:"function"`
	State    string `json:"state"`
	End      string `json:"end_time"`
	Examined string `json:"examined"`
	Total    string `json:"to_examine"`
	Errors   string `json:"errors"`
	Pause    string `json:"scrub_pause"`
}
type Status struct {
	Scan        *Scan     `json:"scan,omitempty"`
	ScrubPlan   *Schedule `json:"scrubPlan,omitempty"`
	Filesystems []Dataset `json:"filesystems"`
	Layout      []Group   `json:"layout"`
	Name        string    `json:"name"`
	GUID        string    `json:"guid"`
	Health      string    `json:"health"`
	Size        uint64    `json:"size"`
	Alloc       uint64    `json:"alloc"`
	Free        uint64    `json:"free"`
	ReadOnly    bool      `json:"readonly"`
	Groups      []string  `json:"groups"`
	Errors      string    `json:"errors,omitempty"`
}
type node struct {
	Class    string          `json:"class,omitempty"`
	Path     string          `json:"path"`
	State    string          `json:"state"`
	Read     string          `json:"read_errors"`
	Write    string          `json:"write_errors"`
	Checksum string          `json:"checksum_errors"`
	Type     string          `json:"vdev_type"`
	Name     string          `json:"name"`
	GUID     string          `json:"guid"`
	Children map[string]node `json:"vdevs"`
}
type detail struct {
	Scan   *Scan           `json:"scan_stats"`
	GUID   string          `json:"pool_guid"`
	State  string          `json:"state"`
	Errors string          `json:"error_count"`
	Nodes  map[string]node `json:"vdevs"`
}
type command func(context.Context, []byte, string, ...string) (string, error)

func run(ctx context.Context, key []byte, tool string, args ...string) (string, error) {
	if err := ctx.Err(); err != nil {
		return "", err
	}
	// Begonnene Zuordnungen bis zur Rückmeldung verfolgen, auch bei Abbruch des Clients.
	if tool == "dmsetup" || tool == "cryptsetup" || tool == "zpool" && (args[0] == "create" || args[0] == "import" && args[1] == "-N") {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(context.WithoutCancel(ctx), 45*time.Second)
		defer cancel()
	}
	cmd := exec.CommandContext(ctx, "/usr/sbin/"+tool, args...)
	cmd.Env = []string{"LC_ALL=C", "PATH=/usr/sbin:/usr/bin"}
	if len(key) > 0 {
		cmd.Stdin = bytes.NewReader(key)
	}
	raw, err := cmd.Output()
	if err != nil {
		return "", errors.New("Geräteabfrage fehlgeschlagen.")
	}
	return string(raw), nil
}
func status(ctx context.Context, call command) ([]Status, map[string]detail, error) {
	raw, err := call(ctx, nil, "zpool", "list", "-Hp", "-o", "name,guid,health,size,alloc,free,readonly")
	if err != nil {
		return nil, nil, errors.New("ZFS-Pools nicht lesbar.")
	}
	var info struct{ Pools map[string]detail }
	if b, err := call(ctx, nil, "zpool", "status", "-jPp"); err == nil {
		_ = json.Unmarshal([]byte(b), &info)
	}
	rows := []Status{}
	for _, line := range strings.Split(strings.TrimSpace(raw), "\n") {
		if line == "" {
			continue
		}
		f := strings.Split(line, "\t")
		if len(f) != 7 {
			return nil, nil, errors.New("Unvollständige Pooldaten.")
		}
		p := Status{Name: f[0], GUID: f[1], Health: f[2], ReadOnly: f[6] == "on", Groups: []string{}}
		for i, n := range []*uint64{&p.Size, &p.Alloc, &p.Free} {
			*n, _ = strconv.ParseUint(f[i+3], 10, 64)
		}
		if d, ok := info.Pools[p.Name]; ok && d.GUID == p.GUID {
			p.Scan = d.Scan
			p.Errors = d.Errors
			for _, root := range d.Nodes {
				for _, v := range root.Children {
					label := v.Type
					if len(v.Children) > 0 {
						label = v.Name + " · " + strconv.Itoa(len(v.Children)) + " Geräte"
					}
					if v.Type == "disk" {
						label = "Einzellaufwerk"
					}
					p.Groups = append(p.Groups, label)
					g := Group{Label: label, State: v.State}
					var walk func(node)
					walk = func(n node) {
						if len(n.Children) == 0 {
							g.Devices = append(g.Devices, n)
							return
						}
						for _, child := range n.Children {
							walk(child)
						}
					}
					walk(v)
					sort.Slice(g.Devices, func(i, j int) bool { return g.Devices[i].Path < g.Devices[j].Path })
					p.Layout = append(p.Layout, g)
				}
			}
		}
		sort.Strings(p.Groups)
		sort.Slice(p.Layout, func(i, j int) bool { return p.Layout[i].Label < p.Layout[j].Label })
		rows = append(rows, p)
	}
	return rows, info.Pools, nil
}
func List(ctx context.Context) ([]Status, error) {
	s, _, err := status(ctx, run)
	for i := range s {
		s[i].Filesystems, _ = datasets(ctx, run, s[i].Name)
		s[i].ScrubPlan = schedule(s[i].GUID, "scrub")
		for k, d := range s[i].Filesystems {
			s[i].Filesystems[k].Plan = schedule(s[i].GUID, d.ID)
		}
	}
	return s, err
}
