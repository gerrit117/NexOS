package pool

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"sync"
	"syscall"
	"time"

	"github.com/gerrit117/nexos/internal/storage"
)

const ManageSocket = "/run/nexos/manage.sock"

var stateDir = "/var/lib/nexos-storage"
var jobID = regexp.MustCompile("^[a-f0-9-]{36}$")
var jobs struct {
	sync.Mutex
	id    string
	steps map[string]string
}

func Progress(id string) map[string]string {
	jobs.Lock()
	defer jobs.Unlock()
	out := map[string]string{}
	if jobID.MatchString(id) && jobs.id == id {
		for k, v := range jobs.steps {
			out[k] = v
		}
	}
	return out
}
func tracking(q Request) Request {
	if q.Job == "" {
		return q
	}
	jobs.Lock()
	jobs.id = q.Job
	jobs.steps = map[string]string{}
	jobs.Unlock()
	q.progress = func(device, state string) {
		jobs.Lock()
		defer jobs.Unlock()
		if jobs.id == q.Job {
			jobs.steps[device] = state
		}
	}
	return q
}
func exclusive() (func(), error) {
	f, e := os.OpenFile("/run/lock/nexos-pool.lock", os.O_CREATE|os.O_RDWR|syscall.O_NOFOLLOW, 0600)
	if e != nil {
		return nil, errors.New("Speichersperre nicht verfügbar.")
	}
	if syscall.Flock(int(f.Fd()), syscall.LOCK_EX|syscall.LOCK_NB) != nil {
		f.Close()
		return nil, errors.New("Ein Speichervorgang läuft bereits.")
	}
	return func() { f.Close() }, nil
}
func perform(ctx context.Context, q Request, inv storage.Inventory, call command) (Report, error) {
	done, e := exclusive()
	if e != nil {
		return Report{}, e
	}
	defer done()
	return inspect(ctx, tracking(q), inv, call)
}

type Registration struct {
	Name    string   `json:"name"`
	GUID    string   `json:"guid"`
	Devices []Choice `json:"devices"`
}

func save(file string, v any) error {
	raw, e := json.Marshal(v)
	if e != nil {
		return e
	}
	f, e := os.CreateTemp(stateDir, ".new-")
	if e != nil {
		return e
	}
	defer os.Remove(f.Name())
	_, e = f.Write(raw)
	if e == nil {
		e = f.Sync()
	}
	ce := f.Close()
	if e != nil {
		return e
	}
	if ce != nil {
		return ce
	}
	return os.Rename(f.Name(), filepath.Join(stateDir, file))
}
func register(name, id string, devices []Choice) error {
	if !safeName.MatchString(name) || !number.MatchString(id) {
		return invalid
	}
	if save("pool-"+id, Registration{name, id, devices}) != nil {
		return errors.New("Pool konnte nicht registriert werden.")
	}
	return nil
}
func registered(name, id string) bool {
	if !number.MatchString(id) {
		return false
	}
	b, e := os.ReadFile(filepath.Join(stateDir, "pool-"+id))
	var r Registration
	return e == nil && json.Unmarshal(b, &r) == nil && r.GUID == id && r.Name == name
}

type Change struct {
	Revision    string  `json:"revision,omitempty"`
	Rule        Rule    `json:"rule"`
	Prune       bool    `json:"prune"`
	SnapshotID  string  `json:"snapshotId"`
	Snapshot    string  `json:"snapshot"`
	Auto        bool    `json:"auto"`
	Remember    bool    `json:"remember"`
	Op          string  `json:"op"`
	Name        string  `json:"name"`
	GUID        string  `json:"guid"`
	Confirm     string  `json:"confirm"`
	Input       Request `json:"input"`
	Level       string  `json:"level"`
	Drives      []Drive `json:"drives"`
	DatasetID   string  `json:"datasetId"`
	Dataset     string  `json:"dataset"`
	Child       string  `json:"child"`
	Limit       int64   `json:"limit"`
	Compression string  `json:"compression"`
	Key         []byte  `json:"key"`
	Folder      Folder  `json:"folder"`
}

func Manage(ctx context.Context, c Change) (any, error) {
	defer clear(c.Key)
	defer clear(c.Input.Key)
	if !ValidAction(c) {
		return nil, invalid
	}
	done, e := exclusive()
	if e != nil {
		return nil, e
	}
	defer done()
	if c.Op == "impact" || c.Op == "detach" || c.Op == "reconnect" {
		return nil, invalid
	}
	if held, err := pendingMaintenance(); err != nil {
		return nil, err
	} else if held != nil && held.GUID == c.GUID && c.Op != "resume" && c.Op != "unlock" {
		return nil, errors.New("Zuerst die Freigaben wieder verbinden.")
	}
	if c.Op == "resume" || c.Op == "auto" || c.Op == "forget" {
		return startupChange(ctx, c)
	}
	inv, e := storage.Read(ctx)
	if e != nil {
		return nil, e
	}
	if c.Op == "import" {
		q := c.Input
		if !q.Valid() || q.Confirm != c.Name || q.GUID != c.GUID || q.GUID == "" {
			return nil, invalid
		}
		if e := checkRegistration(c.Name, c.GUID); e != nil {
			return nil, e
		}
		q = tracking(q)
		if _, e := inspect(ctx, q, inv, run); e != nil {
			return nil, e
		}
		inv, e = storage.Read(ctx)
		if e != nil {
			return nil, e
		}
		q.adopt = true
		return inspect(ctx, q, inv, run)
	}
	if c.Op == "create" {
		return create(ctx, c, inv, run)
	}
	if !registered(c.Name, c.GUID) {
		return nil, errors.New("Pool wird nicht von NexOS verwaltet.")
	}
	active, _, e := status(ctx, run)
	if e != nil {
		return nil, e
	}
	for _, p := range active {
		if p.Name == c.Name && p.GUID == c.GUID && p.Health == "ONLINE" && !p.ReadOnly {
			if c.Op == "scrub" {
				if p.Scan != nil && p.Scan.State == "SCANNING" {
					return nil, errors.New("Poolprüfung läuft bereits.")
				}
				return true, startScrub(ctx, run, c.Name)
			}
			if c.Op == "scrubPlan" {
				return true, configure(c, time.Now())
			}
			if !validDataset(c.Name, c.Dataset) {
				return nil, invalid
			}
			return modify(ctx, c, run)
		}
	}
	return nil, errors.New("Pool fehlt, ist schreibgeschützt oder nicht ONLINE.")
}

func validDataset(pool, name string) bool {
	parts := strings.Split(name, "/")
	if parts[0] != pool || len(name) > 220 {
		return false
	}
	for _, s := range parts {
		if !safeName.MatchString(s) {
			return false
		}
	}
	return true
}
func failure(what string) error {
	return fmt.Errorf("%s fehlgeschlagen. Speicherbestand neu laden.", what)
}

func ValidAction(c Change) bool {
	if !safeName.MatchString(c.Name) || c.Confirm != c.Op+" "+c.Name {
		return false
	}
	switch c.Op {
	case "impact", "reconnect", "detach":
		return number.MatchString(c.GUID) && (c.Op != "detach" || len(c.Revision) == 64)
	case "resume", "auto", "forget":
		return number.MatchString(c.GUID) && len(c.Key) <= 1048576 && (c.DatasetID == "" || c.DatasetID == "luks" || number.MatchString(c.DatasetID))
	case "create":
		return c.GUID == "" && len(c.Drives) > 0
	case "import":
		return number.MatchString(c.GUID) && c.Input.Valid() && c.Input.Confirm == c.Name && c.Input.GUID == c.GUID
	case "scrub", "scrubPlan":
		return number.MatchString(c.GUID) && (c.Op == "scrub" || c.Rule.valid(true))
	case "plan":
		return number.MatchString(c.GUID) && number.MatchString(c.DatasetID) && validDataset(c.Name, c.Dataset) && c.Rule.valid(false) && (c.Rule.Keep == 0 || c.Prune)
	case "recover":
		return number.MatchString(c.GUID) && number.MatchString(c.DatasetID) && validDataset(c.Name, c.Dataset) && safeName.MatchString(c.Snapshot) && number.MatchString(c.SnapshotID) && safeName.MatchString(c.Child)
	case "mount", "settings", "dataset", "snapshot", "unlock", "share", "unshare", "folder":
		return number.MatchString(c.GUID) && number.MatchString(c.DatasetID) && validDataset(c.Name, c.Dataset)
	}
	return false
}

func checkRegistration(name, guid string) error {
	entries, err := registrations()
	if err != nil {
		return err
	}
	for _, r := range entries {
		if r.GUID == guid {
			return errors.New("Pool bereits registriert. Über die Poolverwaltung starten.")
		}
		if r.Name == name {
			return errors.New("Poolname ist bereits vergeben.")
		}
	}
	return nil
}
