package broker

import (
	"archive/tar"
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"path"
	"sync/atomic"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

var backupProgress atomic.Int32
var backupRoot = "/var/lib/nexos-backups"

type backupItem struct {
	Rule    *di.Rule `json:"rule,omitempty"`
	Plan    di.Plan  `json:"plan"`
	Running bool     `json:"running"`
}

func backupItemFor(ctx context.Context, src pool.DockerDirectory, name string) (backupItem, error) {
	dir := path.Join(src.Path, name)
	abs, e := pool.DockerMountPath(src.ID, dir)
	if e != nil {
		return backupItem{}, e
	}
	cs, e := listContainers(ctx, false)
	if e != nil {
		return backupItem{}, e
	}
	var id string
	for _, c := range cs {
		if !touches(c, []string{abs}) {
			continue
		}
		if c.Name != "/"+name || id != "" {
			return backupItem{}, errors.New("Weitere Container greifen auf den Ordner zu.")
		}
		id = c.ID
	}
	p, running, e := loadManaged(ctx, id)
	if e != nil || p.Name != name {
		return backupItem{}, errManaged
	}
	direct := false
	for _, m := range p.Mounts {
		if m.Type == "share" && m.Source == src.ID && m.Subpath == dir {
			direct = true
		}
	}
	if !direct {
		return backupItem{}, errors.New("Direkte Appdata-Einbindung fehlt.")
	}
	if running {
		if e = checkRules(ctx, name, "restart", false); e != nil {
			return backupItem{}, e
		}
		auto, e := dockerCommand(ctx, "", "inspect", "-f", "{{.HostConfig.AutoRemove}}", id)
		if e != nil || auto != "false" {
			return backupItem{}, errors.New("Automatisch entfernter Container.")
		}
	}
	for i := range p.Env {
		p.Env[i].Value = ""
		p.Env[i].Keep = true
	}
	return backupItem{Plan: p, Running: running}, nil
}

func backupOne(ctx context.Context, src pool.DockerDirectory, item backupItem, tw *tar.Writer, advance func(int64)) (err error) {
	name, id := item.Plan.Name, item.Plan.Replace
	current, e := backupItemFor(ctx, src, name)
	if e != nil || current.Plan.Replace != id || current.Running != item.Running {
		return errors.New("Containerzuordnung geändert.")
	}
	if item.Running {
		defer func() {
			recovery, cancel := context.WithTimeout(context.Background(), 45*time.Second)
			defer cancel()
			if _, e := dockerCommand(recovery, "", "start", id); e != nil {
				err = errors.New("Container konnte nicht neu gestartet werden.")
				return
			}
			state, e := dockerCommand(recovery, "", "inspect", "-f", "{{.State.Status}}", id)
			if e != nil || state != "running" {
				err = errors.New("Startzustand prüfen.")
			}
		}()
		if _, e = dockerCommand(ctx, "", "stop", "--time", "30", id); e != nil {
			return errors.New("Container konnte nicht angehalten werden.")
		}
	}
	stopped, e := backupItemFor(ctx, src, name)
	if e != nil || stopped.Running || stopped.Plan.Replace != id {
		return errors.New("Ordner noch in Verwendung.")
	}
	_, e = pool.ArchiveApp(ctx, src, name, tw, advance)
	return e
}

func appBackupAction(ctx context.Context, raw json.RawMessage) (any, error) {
	return runBackup(ctx, raw, backup.Policy{}, "")
}

func appPlanAction(ctx context.Context, raw json.RawMessage) (any, error) {
	defer clear(raw)
	var req struct {
		Backup    pool.AppBackup
		Policy    backup.Policy
		Container string
	}
	if json.Unmarshal(raw, &req) != nil || req.Policy.ID == "" || !req.Policy.Valid() || req.Backup.Initialize || !backup.ValidArchivePassword(req.Backup.Password) || req.Policy.Frozen != (req.Container != "") || req.Policy.Frozen && len(req.Backup.Names) != 1 {
		return nil, errManaged
	}
	b, _ := json.Marshal(req.Backup)
	return runBackup(ctx, b, req.Policy, req.Container)
}

func runBackup(ctx context.Context, raw json.RawMessage, policy backup.Policy, container string) (any, error) {
	defer clear(raw)
	var q pool.AppBackup
	if json.Unmarshal(raw, &q) != nil || !q.Valid() {
		return nil, errManaged
	}
	release, e := pool.LockAppBackup(q)
	if e != nil {
		return nil, e
	}
	defer release()
	archive, target, e := backup.OpenAppArchive(backupRoot, q.Target, q.Password, q.Initialize)
	if e != nil {
		return nil, e
	}
	var total, needed int64
	running := []string{}
	rules, e := loadRules()
	if e != nil {
		return nil, e
	}
	var items []backupItem
	for _, name := range q.Names {
		item, e := backupItemFor(ctx, q.Source, name)
		if e != nil {
			return nil, fmt.Errorf("%s · %w", name, e)
		}
		sum, e := pool.ArchiveApp(ctx, q.Source, name, nil, nil)
		if e != nil {
			return nil, fmt.Errorf("%s · %w", name, e)
		}
		if sum.Bytes < 0 || sum.Bytes > 1<<55 {
			return nil, errors.New("Dateigröße ungültig.")
		}
		total += sum.Bytes
		needed += sum.Bytes + int64(sum.Files)*4096
		if container != "" && item.Plan.Replace != container {
			return nil, errManaged
		}
		rule := rules.Entries[name]
		item.Rule = &rule
		items = append(items, item)
		if item.Running {
			running = append(running, name)
		}
	}
	if uint64(needed+(64<<20)) > target.Free {
		return nil, errors.New("Zu wenig freier Speicher am Sicherungsziel.")
	}
	fingerprint, _ := json.Marshal([]any{q.Source, q.Target, archive.Identity(), q.Initialize, items})
	token := fmt.Sprintf("%x", sha256.Sum256(fingerprint))
	if policy.ID != "" && q.Confirm == "" {
		if e = archive.Prepare(ctx, false); e != nil {
			return nil, e
		}
	}
	if q.Confirm == "" {
		return map[string]any{"bytes": total, "free": target.Free, "running": running, "confirm": token}, nil
	}
	if q.Confirm != token {
		return nil, errors.New("Container oder Speicherort geändert. Erneut prüfen.")
	}
	backupProgress.Store(2)
	defer backupProgress.Store(0)
	if e = archive.Prepare(ctx, q.Initialize); e != nil {
		return nil, e
	}
	portable := append([]backupItem(nil), items...)
	for i := range portable {
		portable[i].Plan.Replace = ""
	}
	manifest, e := json.Marshal(map[string]any{"version": 1, "created": time.Now().UTC(), "source": q.Source, "containers": portable})
	if e != nil {
		return nil, e
	}
	var n int64
	advance := func(size int64) {
		n += size
		backupProgress.Store(int32(5 + min(80, 80*float64(n)/float64(max(total, 1)))))
	}
	e = archive.Save(ctx, func(w io.Writer) error {
		tw := tar.NewWriter(w)
		for _, item := range items {
			if err := backupOne(ctx, q.Source, item, tw, advance); err != nil {
				return fmt.Errorf("%s · %w", item.Plan.Name, err)
			}
		}
		if err := tw.WriteHeader(&tar.Header{Name: "manifest.json", Mode: 0600, Size: int64(len(manifest))}); err != nil {
			return err
		}
		if _, err := tw.Write(manifest); err != nil {
			return err
		}
		return tw.Close()
	}, func() { backupProgress.Store(90) }, policy)
	return e == nil, e
}
