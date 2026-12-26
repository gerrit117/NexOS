package pool

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// A zero Keep disables deletion. A zero interval disables the job.
type Rule struct {
	Every string `json:"every"`
	Hour  int    `json:"hour"`
	Keep  int    `json:"keep"`
}
type Schedule struct {
	Rule
	Next    int64  `json:"next"`
	Last    int64  `json:"last"`
	Warning string `json:"warning,omitempty"`
}
type point struct{ Name, GUID string }
type job struct {
	Schedule
	Pool, GUID, Dataset, ID string
	Owned                   []point
}

func (r Rule) valid(scrub bool) bool {
	if r.Hour < 0 || r.Hour > 23 || r.Keep < 0 || r.Keep > 1000 || scrub && r.Keep != 0 {
		return false
	}
	switch r.Every {
	case "off":
		return r.Keep == 0
	case "hourly", "daily":
		return !scrub
	case "weekly", "monthly":
		return true
	}
	return false
}

// Sunday or first of month, UTC. Missed intervals are coalesced.
func (r Rule) next(now time.Time) int64 {
	if r.Every == "off" {
		return 0
	}
	now = now.UTC()
	if r.Every == "hourly" {
		return now.Truncate(time.Hour).Add(time.Hour).Unix()
	}
	d := time.Date(now.Year(), now.Month(), now.Day(), r.Hour, 0, 0, 0, time.UTC)
	if !d.After(now) {
		d = d.AddDate(0, 0, 1)
	}
	for r.Every == "weekly" && d.Weekday() != time.Sunday || r.Every == "monthly" && d.Day() != 1 {
		d = d.AddDate(0, 0, 1)
	}
	return d.Unix()
}
func (j job) file() string { return "plan-" + j.GUID + "-" + j.ID }
func (j job) valid() bool {
	if !number.MatchString(j.GUID) || !safeName.MatchString(j.Pool) || !j.Rule.valid(j.ID == "scrub") {
		return false
	}
	if j.ID == "scrub" {
		return j.Dataset == ""
	}
	return number.MatchString(j.ID) && validDataset(j.Pool, j.Dataset)
}
func readJob(file string) (job, error) {
	var j job
	b, e := os.ReadFile(filepath.Join(stateDir, file))
	if e != nil {
		return j, e
	}
	if json.Unmarshal(b, &j) != nil || !j.valid() || j.file() != file {
		return job{}, failure("Zeitplan lesen")
	}
	return j, nil
}
func schedule(guid, id string) *Schedule {
	if !number.MatchString(guid) || id != "scrub" && !number.MatchString(id) {
		return nil
	}
	j, e := readJob("plan-" + guid + "-" + id)
	if os.IsNotExist(e) {
		return nil
	}
	if e != nil {
		return &Schedule{Warning: "Zeitplan nicht lesbar."}
	}
	return &j.Schedule
}
func configure(c Change, now time.Time) error {
	j := job{Pool: c.Name, GUID: c.GUID, Dataset: c.Dataset, ID: c.DatasetID, Schedule: Schedule{Rule: c.Rule}}
	if c.Op == "scrubPlan" {
		j.ID = "scrub"
		j.Dataset = ""
	}
	if !j.valid() || c.Rule.Keep > 0 && !c.Prune {
		return invalid
	}
	old, e := readJob(j.file())
	if e == nil {
		if old.Dataset != j.Dataset || old.Pool != j.Pool {
			return invalid
		}
		j.Owned = old.Owned
		j.Last = old.Last
	} else if !os.IsNotExist(e) {
		return e
	}
	j.Next = j.Rule.next(now)
	return save(j.file(), j)
}
func startScrub(ctx context.Context, call command, name string) error {
	if _, e := call(ctx, nil, "zpool", "scrub", name); e != nil {
		return errors.New("Scrub konnte nicht starten. Laufende Poolprüfung prüfen.")
	}
	return nil
}
func zID(ctx context.Context, call command, tool, name string) string {
	b, e := call(ctx, nil, tool, "get", "-Hp", "-o", "value", "guid", name)
	if e != nil {
		return ""
	}
	return strings.TrimSpace(b)
}
func (j *job) take(ctx context.Context, call command, now time.Time) error {
	if zID(ctx, call, "zfs", j.Dataset) != j.ID {
		return failure("Dataset-Prüfung")
	}
	state, e := call(ctx, nil, "zfs", "get", "-H", "-o", "value", "keystatus", j.Dataset)
	if e != nil || strings.TrimSpace(state) == "unavailable" {
		return errors.New("Dataset gesperrt oder nicht erreichbar.")
	}
	name := "nexos-" + now.UTC().Format("20060102-150405")
	full := j.Dataset + "@" + name
	if _, e = call(ctx, nil, "zfs", "snapshot", full); e != nil {
		return failure("Snapshot")
	}
	id := zID(ctx, call, "zfs", full)
	if !number.MatchString(id) {
		return failure("Snapshot-Kennung")
	}
	j.Owned = append(j.Owned, point{name, id})
	j.Last = now.Unix()
	j.Next = j.Rule.next(now)
	// Persist the successful creation before attempting any deletions.
	if e = save(j.file(), j); e != nil {
		return e
	}
	if j.Keep == 0 || len(j.Owned) <= j.Keep {
		return nil
	}
	raw, e := call(ctx, nil, "zfs", "list", "-Hp", "-d", "1", "-t", "snapshot", "-o", "name,guid", j.Dataset)
	if e != nil {
		return failure("Aufbewahrung")
	}
	live := map[string]string{}
	for _, line := range strings.Split(strings.TrimSpace(raw), "\n") {
		n, g, ok := strings.Cut(line, "\t")
		if !ok || !number.MatchString(g) {
			return invalid
		}
		live[n] = g
	}
	if live[full] != id {
		return failure("Snapshot-Prüfung")
	}
	kept := []point{}
	for _, p := range j.Owned {
		if safeName.MatchString(p.Name) && strings.HasPrefix(p.Name, "nexos-") && number.MatchString(p.GUID) && live[j.Dataset+"@"+p.Name] == p.GUID {
			kept = append(kept, p)
		}
	}
	j.Owned = kept
	for len(j.Owned) > j.Keep {
		p := j.Owned[0]
		target := j.Dataset + "@" + p.Name
		if target == full || zID(ctx, call, "zpool", j.Pool) != j.GUID || zID(ctx, call, "zfs", j.Dataset) != j.ID || zID(ctx, call, "zfs", target) != p.GUID {
			return failure("Kennung vor Aufbewahrung")
		}
		if _, e = call(ctx, nil, "zfs", "destroy", target); e != nil {
			return errors.New("Snapshot behalten. Abhängige Klone oder Sperren prüfen.")
		}
		j.Owned = j.Owned[1:]
	}
	return nil
}
func (j *job) execute(ctx context.Context, call command, now time.Time, active []Status) error {
	for _, p := range active {
		if p.Name != j.Pool || p.GUID != j.GUID || p.Health != "ONLINE" || p.ReadOnly || !registered(j.Pool, j.GUID) {
			continue
		}
		if j.ID != "scrub" {
			return j.take(ctx, call, now)
		}
		if p.Scan != nil && p.Scan.State == "SCANNING" {
			return errors.New("Poolprüfung läuft bereits.")
		}
		if e := startScrub(ctx, call, j.Pool); e != nil {
			return e
		}
		j.Last = now.Unix()
		j.Next = j.Rule.next(now)
		return nil
	}
	return errors.New("Pool fehlt, ist schreibgeschützt oder nicht ONLINE.")
}
func Maintain(ctx context.Context) error { return maintain(ctx, run, time.Now()) }
func maintain(ctx context.Context, call command, now time.Time) error {
	done, e := exclusive()
	if e != nil {
		return e
	}
	defer done()
	files, e := os.ReadDir(stateDir)
	if e != nil {
		return e
	}
	var problems []error
	var active []Status
	for _, f := range files {
		if !strings.HasPrefix(f.Name(), "plan-") {
			continue
		}
		j, e := readJob(f.Name())
		if e != nil {
			problems = append(problems, e)
			continue
		}
		if j.Every == "off" || j.Next <= 0 || j.Next > now.Unix() {
			continue
		}
		if active == nil {
			active, _, e = status(ctx, call)
			if e != nil {
				return e
			}
		}
		j.Warning = ""
		if e = j.execute(ctx, call, now, active); e != nil {
			j.Warning = e.Error()
			fmt.Fprintln(os.Stderr, j.Pool, j.ID, j.Warning)
		}
		if e = save(j.file(), j); e != nil {
			problems = append(problems, e)
		}
	}
	for _, f := range files {
		if strings.HasPrefix(f.Name(), "trash-") {
			if e = maintainTrash(ctx, call, now); e != nil {
				problems = append(problems, e)
			}
			break
		}
	}
	return errors.Join(problems...)
}

// ProtectionAlerts returns only aggregate states to the internal notification worker.
type ProtectionAlerts struct{ Schedule, Scrub, Unknown bool }

func Alerts(ctx context.Context) (ProtectionAlerts, error) {
	var a ProtectionAlerts
	files, e := os.ReadDir(stateDir)
	if os.IsNotExist(e) {
		return a, nil
	}
	if e != nil {
		return a, e
	}
	for _, f := range files {
		if !strings.HasPrefix(f.Name(), "plan-") {
			continue
		}
		j, e := readJob(f.Name())
		if e != nil || j.Every != "off" && (j.Warning != "" || j.Next < time.Now().Add(-15*time.Minute).Unix()) {
			a.Schedule = true
		}
	}
	regs, e := registrations()
	if e != nil || len(regs) == 0 {
		return a, e
	}
	ps, details, e := status(ctx, run)
	if e != nil {
		a.Unknown = true
		return a, nil
	}
	for _, r := range regs {
		found := false
		for _, p := range ps {
			if p.GUID != r.GUID || p.Name != r.Name || details[p.Name].GUID != p.GUID {
				continue
			}
			found = true
			if p.Scan != nil && p.Scan.Function == "SCRUB" && (p.Scan.State == "CANCELED" || p.Scan.Errors != "" && p.Scan.Errors != "0") {
				a.Scrub = true
			}
		}
		if !found {
			a.Unknown = true
		}
	}
	return a, nil
}
