package pool

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/storage"
)

const Socket = "/run/nexos/storage.sock"

type Choice struct {
	Device string `json:"device"`
	UUID   string `json:"uuid"`
}
type Request struct {
	Identities map[string]string   `json:"identities,omitempty"`
	Unraid     *storage.UnraidPool `json:"unraid,omitempty"`
	Job        string              `json:"job,omitempty"`
	progress   func(string, string)
	adopt      bool
	Devices    []Choice `json:"devices"`
	Key        []byte   `json:"key"`
	GUID       string   `json:"guid"`
	Confirm    string   `json:"confirm"`
}
type Report struct {
	Name      string   `json:"name"`
	GUID      string   `json:"guid"`
	Count     int      `json:"count"`
	Checked   bool     `json:"checked"`
	Groups    []string `json:"groups"`
	Datasets  int      `json:"datasets"`
	Encrypted int      `json:"encrypted"`
}

var mutex sync.Mutex
var number = regexp.MustCompile(`^[1-9][0-9]{0,19}$`)
var safeName = regexp.MustCompile(`^[a-zA-Z][a-zA-Z0-9_.-]{0,127}$`)
var kernelName = regexp.MustCompile(`^(sd[a-z]+[0-9]*|vd[a-z]+[0-9]*|nvme[0-9]+n[0-9]+(p[0-9]+)?|xvd[a-z]+[0-9]*)$`)
var uuid = regexp.MustCompile(`^[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}$`)
var invalid = errors.New("Geräteauswahl oder Bestätigung ungültig.")

var identityPattern = regexp.MustCompile("^[0-9a-f]{64}$")

func (q Request) Valid() bool {
	if q.Identities != nil && len(q.Identities) != len(q.Devices) {
		return false
	}
	if q.Unraid != nil && !validProfile(*q.Unraid, len(q.Devices)) {
		return false
	}
	if q.Job != "" && !jobID.MatchString(q.Job) {
		return false
	}
	if len(q.Devices) == 0 || len(q.Devices) > 32 || len(q.Key) > 1048576 {
		return false
	}
	if q.GUID == "" && q.Confirm != "" || q.GUID != "" && (!number.MatchString(q.GUID) || !safeName.MatchString(q.Confirm)) {
		return false
	}
	seen := map[string]bool{}
	for _, d := range q.Devices {
		if !kernelName.MatchString(d.Device) || seen[d.Device] || !(number.MatchString(d.UUID) || uuid.MatchString(d.UUID)) {
			return false
		}
		if q.Identities != nil && !identityPattern.MatchString(q.Identities[d.Device]) {
			return false
		}
		seen[d.Device] = true
	}
	return true
}
func Check(ctx context.Context, q Request) (Report, error) {
	if !q.Valid() {
		return Report{}, invalid
	}
	if !mutex.TryLock() {
		return Report{}, errors.New("Eine Poolprüfung läuft bereits.")
	}
	defer mutex.Unlock()
	inv, err := storage.Read(ctx)
	if err != nil {
		return Report{}, err
	}
	return perform(ctx, q, inv, run)
}

func verifyLabel(raw string) (name, id, member string, err error) {
	for _, line := range strings.Split(raw, "\n") {
		if !strings.HasPrefix(line, "    ") {
			continue
		}
		k, v, _ := strings.Cut(line[4:], ": ")
		v = strings.TrimSpace(v)
		switch k {
		case "name":
			if name != "" && name != strings.Trim(v, "'") {
				return "", "", "", invalid
			}
			name = strings.Trim(v, "'")
		case "state":
			if v != "1" {
				return "", "", "", errors.New("Pool nicht sauber exportiert. Nutzung auf dem Quellsystem prüfen.")
			}
		case "pool_guid":
			if id != "" && id != v {
				return "", "", "", invalid
			}
			id = v
		case "guid":
			if member != "" && member != v {
				return "", "", "", invalid
			}
			member = v
		}
	}
	if !strings.Contains(raw, "\n    state: 1\n") || !safeName.MatchString(name) || !number.MatchString(id) || !number.MatchString(member) {
		err = errors.New("Keine eindeutige ZFS-Kennung.")
	}
	return
}

// Check the complete selection before opening even the first encrypted member.
func (q Request) current(inv storage.Inventory) bool {
	if q.Identities == nil {
		return true
	}
	if !q.Valid() {
		return false
	}
	byID := map[string]storage.Candidate{}
	for _, c := range inv.Candidates {
		if c.Identity == "" {
			continue
		}
		if _, exists := byID[c.Identity]; exists {
			byID[c.Identity] = storage.Candidate{}
			continue
		}
		byID[c.Identity] = c
	}
	for _, choice := range q.Devices {
		c := byID[q.Identities[choice.Device]]
		if c.Device != choice.Device || c.UUID != choice.UUID || c.Open || c.Blocked != "" {
			return false
		}
	}
	return true
}

func inspect(ctx context.Context, q Request, inv storage.Inventory, call command) (report Report, err error) {
	if !q.current(inv) {
		return report, errors.New("Geräteauswahl geändert. Speicher aktualisieren und Zuordnung prüfen.")
	}
	if q.Unraid != nil && !MatchesSelection(*q.Unraid, q.Devices, inv) {
		return report, errors.New("Geräte passen nicht mehr zur Unraid-Konfiguration. Bestand neu laden.")
	}
	var opened, paths, guards []string
	var imported string
	defer func() {
		cleanup, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		if imported != "" {
			id, e := call(cleanup, nil, "zpool", "get", "-Hp", "-o", "value", "guid", imported)
			if e == nil && strings.TrimSpace(id) == report.GUID {
				_, e = call(cleanup, nil, "zpool", "export", imported)
			} else {
				e = invalid
			}
			if e != nil {
				err = fmt.Errorf("Prüfpool %s konnte nicht sicher exportiert werden. Zuordnungen prüfen.", imported)
				return
			}
		}
		for i := len(opened) - 1; i >= 0; i-- {
			if _, e := call(cleanup, nil, "cryptsetup", "close", opened[i]); e != nil {
				err = fmt.Errorf("Zuordnung %s blieb geöffnet.", opened[i])
			}
		}
		for i := len(guards) - 1; i >= 0; i-- {
			if _, e := call(cleanup, nil, "dmsetup", "remove", guards[i]); e != nil {
				err = fmt.Errorf("Schreibschutz %s blieb aktiv.", guards[i])
			}
		}
	}()
	members := map[string]bool{}
	nonce := make([]byte, 8)
	if _, err = rand.Read(nonce); err != nil {
		return report, errors.New("Prüfkennung fehlt.")
	}
	for i, x := range q.Devices {
		if q.progress != nil {
			q.progress(x.Device, "Prüfung")
		}
		var candidate storage.Candidate
		for _, c := range inv.Candidates {
			if c.Device == x.Device && c.UUID == x.UUID && c.Blocked == "" {
				candidate = c
				break
			}
		}
		if candidate.Device == "" || candidate.Open {
			return report, errors.New("Auswahl geändert, bereits geöffnet oder in Verwendung.")
		}
		path := "/dev/" + candidate.Device
		actual, e := call(ctx, nil, "blkid", "-p", "-s", "UUID", "-o", "value", path)
		if e != nil || strings.TrimSpace(actual) != x.UUID {
			return report, errors.New("Gerätekennung geändert. Bestand neu laden.")
		}
		if candidate.Layer == "LUKS" {
			if len(q.Key) == 0 || !uuid.MatchString(x.UUID) {
				return report, invalid
			}
			mapper := fmt.Sprintf("nxcheck-%x-%d", nonce, i)
			// cryptsetup prüft auch beim Öffnen mit --readonly die Schreibfähigkeit.
			// Das zugrunde liegende Laufwerk bleibt in der Unit ausschließlich lesbar.
			if !q.adopt {
				guard := mapper + "-ro"
				sectors, e := call(ctx, nil, "blockdev", "--getsz", path)
				sectors = strings.TrimSpace(sectors)
				if e != nil || !number.MatchString(sectors) {
					return report, errors.New("Gerätegröße unbekannt.")
				}
				if _, e = call(ctx, nil, "dmsetup", "create", guard, "--readonly", "--table", "0 "+sectors+" linear "+path+" 0"); e != nil {
					return report, errors.New("Schreibschutz konnte nicht eingerichtet werden.")
				}
				guards = append(guards, guard)
				path = "/dev/mapper/" + guard
				check, e := call(ctx, nil, "cryptsetup", "luksUUID", path)
				if e != nil || strings.TrimSpace(check) != x.UUID {
					return report, errors.New("LUKS-Kennung geändert.")
				}

			}
			args := []string{"open", "--type", "luks", "--readonly", "--batch-mode", "--tries", "1", "--key-file", "-", path, mapper}
			if q.adopt {
				mapper = strings.Replace(mapper, "nxcheck-", "nexos-", 1)
				args = append(args[:3], args[4:]...)
				args[len(args)-1] = mapper
			}
			if _, e = call(ctx, q.Key, "cryptsetup", args...); e != nil {
				return report, fmt.Errorf("%s konnte nicht entsperrt werden. Schlüssel und Gerät prüfen.", x.Device)
			}
			opened = append(opened, mapper)
			path = "/dev/mapper/" + mapper
		} else if candidate.Layer != "ZFS" || !number.MatchString(x.UUID) {
			return report, invalid
		}
		label, e := call(ctx, nil, "zdb", "-l", path)
		if e != nil {
			return report, fmt.Errorf("Keine ZFS-Signatur auf %s.", x.Device)
		}
		name, id, member, e := verifyLabel(label)
		if e != nil {
			return report, e
		}
		if q.Unraid != nil && name != q.Unraid.Name {
			return report, errors.New("Poolname weicht von der Unraid-Konfiguration ab.")
		}
		if candidate.Layer == "ZFS" && id != x.UUID {
			return report, invalid
		}
		if members[member] || i > 0 && (name != report.Name || id != report.GUID) {
			return report, errors.New("Doppelte Mitglieder oder verschiedene Pools.")
		}
		members[member] = true
		report.Name = name
		report.GUID = id
		report.Count++
		paths = append(paths, "-d", path)
		if q.progress != nil {
			q.progress(x.Device, "OK")
		}
	}
	active, _, e := status(ctx, call)
	if e != nil {
		return report, e
	}
	for _, p := range active {
		if p.Name == report.Name || p.GUID == report.GUID {
			return report, errors.New("Poolname oder Kennung bereits aktiv.")
		}
	}
	scan, e := call(ctx, nil, "zpool", append([]string{"import"}, paths...)...)
	if e != nil || !complete(scan, report) {
		return report, errors.New("Pool nicht vollständig oder nicht ONLINE. Auswahl und Export prüfen.")
	}
	if q.GUID == "" {
		return report, nil
	}
	if q.GUID != report.GUID || q.Confirm != report.Name {
		return report, invalid
	}
	tmp := fmt.Sprintf("nxcheck%x", nonce)
	args := append([]string{"import", "-N", "-o", "readonly=on", "-R", "/run/nexos-pool-check", "-t"}, paths...)
	args = append(args, report.GUID, tmp)
	if q.adopt {
		tmp = report.Name
		args = append([]string{"import", "-N", "-R", "/srv/nexos/" + report.GUID}, paths...)
		args = append(args, report.GUID)
	}
	if _, e = call(ctx, nil, "zpool", args...); e != nil {
		return report, errors.New("Import fehlgeschlagen. Poolzustand und Geräte prüfen.")
	}
	imported = tmp
	pools, details, e := status(ctx, call)
	if e != nil {
		return report, e
	}
	for _, p := range pools {
		if p.Name == tmp && p.GUID == report.GUID && p.ReadOnly != q.adopt && p.Health == "ONLINE" {
			report.Groups = p.Groups
		}
	}
	d := details[tmp]
	if d.GUID != report.GUID || d.State != "ONLINE" || len(report.Groups) == 0 {
		return report, errors.New("ZFS-Status nicht eindeutig.")
	}
	if q.Unraid != nil && !matchesTopology(*q.Unraid, d) {
		return report, errors.New("ZFS-Gruppen weichen von der Unraid-Konfiguration ab oder enthalten Sondergeräte.")
	}
	var match func(node) bool
	match = func(n node) bool {
		if len(n.Children) == 0 {
			if !members[n.GUID] {
				return false
			}
			delete(members, n.GUID)
		}
		for _, child := range n.Children {
			if !match(child) {
				return false
			}
		}
		return true
	}
	for _, n := range d.Nodes {
		if !match(n) {
			return report, errors.New("Unerwartete Poolmitglieder.")
		}
	}
	if len(members) != 0 {
		return report, errors.New("Mitglieder fehlen.")
	}
	rows, e := call(ctx, nil, "zfs", "list", "-Hr", "-o", "name,encryption,mounted", tmp)
	if e != nil {
		return report, errors.New("Datasets nicht lesbar.")
	}
	for _, row := range strings.Split(strings.TrimSpace(rows), "\n") {
		f := strings.Split(row, "\t")
		if len(f) != 3 || f[2] == "yes" {
			return report, errors.New("Dataset-Zustand unerwartet.")
		}
		report.Datasets++
		if f[1] != "off" && f[1] != "-" {
			report.Encrypted++
		}
	}
	if q.adopt {
		if e := register(report.Name, report.GUID, q.Devices); e != nil {
			return report, e
		}
		imported = ""
		opened = nil
	}
	report.Checked = true
	return report, nil
}

func complete(raw string, r Report) bool {
	pools, ids, online := 0, 0, 0
	for _, line := range strings.Split(raw, "\n") {
		f := strings.Fields(line)
		if len(f) < 2 {
			continue
		}
		switch f[0] {
		case "pool:":
			if f[1] != r.Name {
				return false
			}
			pools++
		case "id:":
			if f[1] != r.GUID {
				return false
			}
			ids++
		case "state:":
			if f[1] != "ONLINE" {
				return false
			}
			online++
		}
	}
	return pools == 1 && ids == 1 && online == 1
}
