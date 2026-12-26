package pool

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
)

type Account struct {
	Name     string   `json:"name"`
	Groups   []string `json:"groups"`
	Disabled bool     `json:"disabled"`
}
type Policy struct {
	TimeMachine bool              `json:"timeMachine,omitempty"`
	SMB         bool              `json:"smb"`
	Rights      map[string]string `json:"rights"`
}
type Network struct {
	Enabled   bool   `json:"enabled"`
	Auto      bool   `json:"auto"`
	Server    string `json:"server"`
	Workgroup string `json:"workgroup"`
}
type NAS struct {
	NFS     NFSConfig          `json:"nfs"`
	Users   map[string]Account `json:"users"`
	Groups  []string           `json:"groups"`
	Rules   map[string]Policy  `json:"rules"`
	Network Network            `json:"network"`
}
type Info struct {
	TimeMachineAvailable bool `json:"timeMachineAvailable"`
	NFSAvailable         bool `json:"nfsAvailable"`
	NFSActive            bool `json:"nfsActive"`
	NAS
	Shares    []Folder                     `json:"shares"`
	Active    bool                         `json:"active"`
	Available bool                         `json:"available"`
	Effective map[string]map[string]string `json:"effective"`
}
type FileRequest struct {
	Version  string   `json:"version,omitempty"`
	NFS      *NFSRule `json:"nfs,omitempty"`
	Enabled  *bool    `json:"enabled,omitempty"`
	Auto     bool     `json:"auto,omitempty"`
	Days     *int     `json:"days,omitempty"`
	Conflict string   `json:"conflict,omitempty"`
	Queue    bool     `json:"queue,omitempty"`
	Token    string   `json:"token"`
	Final    bool     `json:"final"`
	Op       string   `json:"op"`
	ID       string   `json:"id"`
	Account  Account  `json:"account"`
	Password string   `json:"password"`
	Policy   Policy   `json:"policy"`
	Network  Network  `json:"network"`
	Path     string   `json:"path"`
	To       string   `json:"to"`
	Data     []byte   `json:"data"`
	Offset   int64    `json:"offset"`
}

var login = regexp.MustCompile("^[a-z][a-z0-9_]{1,23}$")
var netName = regexp.MustCompile("^[A-Za-z][A-Za-z0-9-]{0,14}$")

func readNAS() (NAS, error) {
	n := NAS{Users: map[string]Account{}, Groups: []string{}, Rules: map[string]Policy{}, Network: Network{Server: "NEXOS", Workgroup: "WORKGROUP"}}
	b, e := os.ReadFile(filepath.Join(stateDir, "nas.json"))
	if os.IsNotExist(e) {
		return n, nil
	}
	if e != nil || json.Unmarshal(b, &n) != nil || n.Users == nil || n.Rules == nil {
		return n, failure("Freigaben lesen")
	}
	return n, nil
}
func effective(u Account, p Policy) string {
	if u.Disabled {
		return "deny"
	}
	best := "deny"
	for _, principal := range append([]string{"u:" + u.Name}, prefixed(u.Groups)...) {
		switch p.Rights[principal] {
		case "deny":
			return "deny"
		case "rw":
			best = "rw"
		case "ro":
			if best == "deny" {
				best = "ro"
			}
		}
	}
	return best
}
func prefixed(groups []string) []string {
	var keys []string
	for _, g := range groups {
		keys = append(keys, "g:"+g)
	}
	return keys
}
func has(list []string, item string) bool {
	for _, s := range list {
		if s == item {
			return true
		}
	}
	return false
}
func folders() ([]Folder, error) { return registeredFolders(false) }
func registeredFolders(includeOffline bool) ([]Folder, error) {
	entries, e := os.ReadDir(stateDir)
	if e != nil {
		return nil, e
	}
	list := []Folder{}
	for _, entry := range entries {
		if !strings.HasPrefix(entry.Name(), "folder-") {
			continue
		}
		var f Folder
		b, e := os.ReadFile(filepath.Join(stateDir, entry.Name()))
		if e != nil || json.Unmarshal(b, &f) != nil || !validFolder(f) || !number.MatchString(f.ID) || "folder-"+f.ID != entry.Name() || f.Path != filepath.Join(volumeDir, f.ID) || (!includeOffline && !mounted(f.Dataset, f.Path)) {
			continue
		}
		list = append(list, f)
	}
	return list, nil
}
func SharePath(id string, docker bool) (string, error) {
	list, e := folders()
	if e != nil {
		return "", e
	}
	for _, f := range list {
		if f.ID == id && (!docker || f.Docker) {
			return f.Path, nil
		}
	}
	return "", errors.New("Ordner nicht eingebunden oder nicht freigegeben.")
}
func nasExec(ctx context.Context, input, tool string, args ...string) error {
	c := exec.CommandContext(ctx, tool, args...)
	c.Env = []string{"PATH=/usr/sbin:/usr/bin", "LC_ALL=C"}
	if input != "" {
		c.Stdin = strings.NewReader(input)
	}
	return c.Run()
}
func account(ctx context.Context, n *NAS, q FileRequest) error {
	u := q.Account
	if !login.MatchString(u.Name) {
		return invalid
	}
	if q.Op == "group" {
		if has(n.Groups, u.Name) {
			return invalid
		}
		n.Groups = append(n.Groups, u.Name)
		sort.Strings(n.Groups)
		return nil
	}
	for _, g := range u.Groups {
		if !has(n.Groups, g) {
			return invalid
		}
	}
	_, existing := n.Users[u.Name]
	if (!existing || q.Password != "") && (len(q.Password) < 12 || len(q.Password) > 128 || strings.ContainsAny(q.Password, "\r\n\x00")) {
		return errors.New("Passwort mit 12 bis 128 Bytes erforderlich.")
	}
	user := "nx_" + u.Name
	if !existing {
		if e := nasExec(ctx, "", "/usr/sbin/useradd", "--system", "--no-create-home", "--no-user-group", "--gid", "nogroup", "--shell", "/usr/sbin/nologin", "--home-dir", "/nonexistent", user); e != nil {
			return errors.New("Lokaler Name belegt oder Konto konnte nicht angelegt werden.")
		}
	}
	if q.Password != "" {
		if e := nasExec(ctx, q.Password+"\n"+q.Password+"\n", "/usr/bin/smbpasswd", "-c", filepath.Join(stateDir, "smb.conf"), "-s", "-a", user); e != nil {
			return failure("SMB-Passwort")
		}
	}
	flag := "-e"
	if u.Disabled {
		flag = "-d"
	}
	if e := nasExec(ctx, "", "/usr/bin/smbpasswd", "-c", filepath.Join(stateDir, "smb.conf"), flag, user); e != nil {
		return failure("Kontostatus")
	}
	n.Users[u.Name] = u
	return nil
}
func checkPolicy(n NAS, p Policy) bool {
	if p.TimeMachine {
		writable := false
		for _, u := range n.Users {
			if effective(u, p) == "rw" {
				writable = true
			}
		}
		if !p.SMB || !writable {
			return false
		}
	}
	for key, right := range p.Rights {
		if right != "deny" && right != "ro" && right != "rw" {
			return false
		}
		if strings.HasPrefix(key, "u:") {
			if _, ok := n.Users[key[2:]]; !ok {
				return false
			}
		} else if !strings.HasPrefix(key, "g:") || !has(n.Groups, key[2:]) {
			return false
		}
	}
	return true
}
func smbConfig(n NAS, list []Folder) (string, error) {
	s := n.Network
	if !netName.MatchString(s.Server) || !netName.MatchString(s.Workgroup) {
		return "", invalid
	}
	var b strings.Builder
	fmt.Fprintf(&b, `[global]
server role = standalone server
netbios name = %s
workgroup = %s
private dir = %s/private
state directory = %s/state
cache directory = %s/cache
lock directory = %s/lock
pid directory = %s/pid
ncalrpc dir = %s/rpc
passdb backend = tdbsam
server min protocol = SMB2_02
smb ports = 445
disable netbios = yes
map to guest = Never
load printers = no
printing = bsd
printcap name = /dev/null
usershare max shares = 0
follow symlinks = no
wide links = no
guest ok = no
veto files = /.nexos-trash/.zfs/.nx-upload-*/
`, s.Server, s.Workgroup, stateDir, stateDir, stateDir, stateDir, stateDir, stateDir)
	for _, f := range list {
		if p := n.Rules[f.ID]; p.SMB && p.TimeMachine {
			fmt.Fprintln(&b, "vfs objects = fruit streams_xattr")
			break
		}
	}
	names := map[string]bool{"global": true, "homes": true, "printers": true, "ipc": true}
	for _, f := range list {
		p := n.Rules[f.ID]
		if !p.SMB {
			continue
		}
		lower := strings.ToLower(f.Name)
		if !safeName.MatchString(f.Name) || !number.MatchString(f.ID) || f.Path != filepath.Join(volumeDir, f.ID) || names[lower] {
			return "", errors.New("Reservierter oder doppelter Freigabename.")
		}
		names[lower] = true
		var valid, writable []string
		for k, u := range n.Users {
			if !login.MatchString(k) || u.Name != k {
				return "", invalid
			}
			r := effective(u, p)
			if r != "deny" {
				valid = append(valid, "nx_"+k)
			}
			if r == "rw" {
				writable = append(writable, "nx_"+k)
			}
		}
		if len(valid) == 0 {
			continue
		}
		sort.Strings(valid)
		sort.Strings(writable)
		fmt.Fprintf(&b, "\n[%s]\npath = %s\nvalid users = %s\nread only = yes\nforce user = nexos-files\ncreate mask = 0600\ndirectory mask = 0700\n", f.Name, f.Path, strings.Join(valid, " "))
		if len(writable) > 0 {
			if p.TimeMachine {
				fmt.Fprintln(&b, "fruit:time machine = yes")
			}
			fmt.Fprintln(&b, "write list =", strings.Join(writable, " "))
		}
	}
	return b.String(), nil
}
func render(ctx context.Context, n NAS, list []Folder) error {
	txt, e := smbConfig(n, list)
	if e != nil {
		return e
	}
	for _, d := range []string{"private", "lock", "state", "cache", "pid"} {
		if e = os.MkdirAll(filepath.Join(stateDir, d), 0700); e != nil {
			return e
		}
	}
	dest := filepath.Join(stateDir, "smb.conf")
	if os.WriteFile(dest+".new", []byte(txt), 0600) != nil || nasExec(ctx, "", "/usr/bin/testparm", "-s", dest+".new") != nil {
		return failure("Samba-Konfigurationsprüfung")
	}
	return os.Rename(dest+".new", dest)
}
func smbUnit(ctx context.Context, action string) error {
	return nasExec(ctx, "", "/usr/bin/systemctl", action, "nexos-smb.service")
}
func Files(ctx context.Context, q FileRequest) (any, error) {
	defer clear(q.Data)
	if q.Version != "" && (q.Op != "list" && q.Op != "read" || !number.MatchString(q.Version)) {
		return nil, invalid
	}
	if q.Op == "connections" {
		return smbConnections(ctx)
	}
	done, e := exclusive()
	if e != nil {
		return nil, e
	}
	defer done()
	list, e := folders()
	if e != nil {
		return nil, failure("Ordnerliste")
	}
	if q.Op == "versions" || q.Version != "" {
		return versionFiles(ctx, list, q)
	}
	n, e := readNAS()
	if e != nil {
		return nil, e
	}
	if q.Op == "network" && q.Network.Enabled || q.Op == "nfsNetwork" && q.Enabled != nil && *q.Enabled {
		held, err := pendingMaintenance()
		if err != nil {
			return nil, err
		}
		if held != nil && (q.Op == "network" && held.SMB || q.Op == "nfsNetwork" && held.NFS) {
			return nil, errors.New("Zuerst die Freigaben wieder verbinden.")
		}
	}
	switch q.Op {
	case "retention", "setRetention":
		if _, e := SharePath(q.ID, false); e != nil {
			return nil, e
		}
		if q.Op == "setRetention" {
			if q.Days == nil {
				return nil, invalid
			}
			if e := setTrashDays(q.ID, *q.Days); e != nil {
				return nil, e
			}
		}
		plan, e := readTrashPlan(q.ID)
		if e != nil {
			return nil, e
		}
		return map[string]int{"days": plan.Days}, nil
	case "nfsPolicy", "nfsNetwork":
		return configureNFS(ctx, n, list, q)
	case "info":
		i := Info{NAS: n, Shares: list, Effective: map[string]map[string]string{}, Active: smbUnit(ctx, "is-active") == nil}
		_, e := os.Stat("/usr/sbin/smbd")
		i.Available = e == nil
		i.TimeMachineAvailable = timeMachineAvailable()
		i.NFSAvailable = nfsAvailable()
		i.NFSActive = nfsUnit(ctx, "is-active") == nil
		for _, f := range list {
			i.Effective[f.ID] = map[string]string{}
			for k, u := range n.Users {
				i.Effective[f.ID][k] = effective(u, n.Rules[f.ID])
			}
		}
		return i, nil
	case "account", "group":
		if e = render(ctx, n, list); e != nil {
			return nil, e
		}
		if e = account(ctx, &n, q); e != nil {
			return nil, e
		}
	case "policy":
		if q.Policy.TimeMachine && (!timeMachineAvailable() || !checkPolicy(n, q.Policy)) {
			return nil, errors.New("Time Machine benötigt die Samba-Module und ein Dateikonto mit Schreibzugriff.")
		}
		if _, e = SharePath(q.ID, false); e != nil || !checkPolicy(n, q.Policy) {
			return nil, invalid
		}
		n.Rules[q.ID] = q.Policy
	case "network":
		if q.Network.Enabled && nasExec(ctx, "", "/usr/bin/systemctl", "is-active", "smbd.service") == nil {
			return nil, errors.New("Ein anderer SMB-Dienst läuft bereits.")
		}
		if q.Network.Auto && !q.Network.Enabled {
			return nil, invalid
		}
		n.Network = q.Network
	default:
		path, e := SharePath(q.ID, false)
		if e != nil {
			return nil, e
		}
		return filesAt(ctx, path, q)
	}
	if e = render(ctx, n, list); e != nil {
		if n.Network.Enabled {
			_ = smbUnit(ctx, "stop")
		}
		return nil, e
	}
	if e = save("nas.json", n); e != nil {
		return nil, failure("Freigaben speichern")
	}
	if q.Op == "network" {
		action := "disable"
		if n.Network.Auto {
			action = "enable"
		}
		if !n.Network.Enabled {
			if e = smbUnit(ctx, "stop"); e != nil {
				return nil, failure("SMB anhalten")
			}
		}
		if e = smbUnit(ctx, action); e != nil {
			return nil, failure("SMB-Autostart")
		}
	}
	if n.Network.Enabled && (q.Op == "network" || smbUnit(ctx, "is-active") == nil) {
		e = smbUnit(ctx, "restart")

	}
	if e != nil {
		return nil, failure("SMB-Dienst")
	}
	return true, nil
}
func RefreshSMB() error {
	n, e := readNAS()
	if e != nil || !n.Network.Enabled {
		return e
	}
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	list, e := folders()
	if e == nil {
		e = render(ctx, n, list)
	}
	if e != nil {
		_ = smbUnit(ctx, "stop")
		return e
	}
	return smbUnit(ctx, "restart")
}

type DockerFolder struct {
	ID      string `json:"id"`
	Name    string `json:"name"`
	Offline bool   `json:"offline,omitempty"`
}

func DockerFolders() ([]DockerFolder, error) {
	entries, e := registeredFolders(true)
	if e != nil {
		return nil, e
	}
	list := []DockerFolder{}
	for _, f := range entries {
		if f.Docker {
			list = append(list, DockerFolder{ID: f.ID, Name: f.Name, Offline: !mounted(f.Dataset, f.Path)})
		}
	}
	return list, nil
}
