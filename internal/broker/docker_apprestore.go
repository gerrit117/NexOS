package broker

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path"
	"slices"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

type restoreStep struct {
	Name      string
	Identity  [2]uint64
	Container string
	Running   bool
	Mount     di.Mount
}

type restorePreview struct {
	Bytes    int64    `json:"bytes"`
	Free     int64    `json:"free"`
	Existing []string `json:"existing"`
	Running  []string `json:"running"`
	Attached []string `json:"attached"`
	Confirm  string   `json:"confirm"`
}

func inspectRestore(ctx context.Context, d *pool.RestoreDir, q pool.AppRestore, name string) (restoreStep, error) {
	s := restoreStep{Name: name}
	var e error
	s.Identity, e = d.Identity(name)
	if e != nil {
		return s, e
	}
	cs, e := listContainers(ctx, false)
	if e != nil || cs == nil {
		return s, errors.New("Docker-Zuordnung nicht verfügbar.")
	}
	for _, c := range cs {
		if !touches(c, []string{path.Join(d.Path, name)}) {
			continue
		}
		if !q.Replace || s.Identity == [2]uint64{} {
			return s, errors.New("Ziel wird von einem Container verwendet.")
		}
		current, e := backupItemFor(ctx, q.Destination, name)
		if e != nil {
			return s, e
		}
		s.Running = current.Running
		s.Container = current.Plan.Replace
		for _, m := range current.Plan.Mounts {
			if m.Type == "share" && m.Source == q.Destination.ID && m.Subpath == path.Join(q.Destination.Path, name) {
				s.Mount = m
				break
			}
		}
		if s.Mount.Target == "" {
			return s, errManaged
		}
		break
	}
	return s, nil
}

func restorePlan(ctx context.Context, d *pool.RestoreDir, q pool.AppRestore, contents pool.AppContents, archive [2]uint64) (restorePreview, []restoreStep, error) {
	p := restorePreview{Free: d.Free, Existing: []string{}, Running: []string{}, Attached: []string{}}
	if q.Replace && q.Destination != contents.Source {
		return p, nil, errors.New("Nur am ursprünglichen Speicherort kann ersetzt werden.")
	}
	parent, e := d.Identity("")
	if e != nil {
		return p, nil, e
	}
	var steps []restoreStep
	var needed int64
	for _, name := range q.Names {
		i := slices.IndexFunc(contents.Apps, func(a pool.RestoredApp) bool { return a.Name == name })
		if i < 0 {
			return p, nil, errors.New("Auswahl nicht im Archiv.")
		}
		a := contents.Apps[i]
		p.Bytes += a.Bytes
		needed += a.Bytes + int64(a.Entries)*4096
		s, e := inspectRestore(ctx, d, q, name)
		if e != nil {
			return p, nil, fmt.Errorf("%s · %w", name, e)
		}
		if s.Identity != [2]uint64{} {
			if !q.Replace {
				return p, nil, fmt.Errorf("%s existiert bereits. Freien Zielordner wählen.", name)
			}
			p.Existing = append(p.Existing, name)
		}
		if s.Container != "" {
			p.Attached = append(p.Attached, name)
		}
		if s.Running {
			p.Running = append(p.Running, name)
		}
		steps = append(steps, s)
	}
	if needed+1<<20 > d.Free {
		return p, nil, errors.New("Zu wenig Speicherplatz.")
	}
	data, _ := json.Marshal([]any{archive, q.Snapshot, q.Target, q.Destination, parent, q.Replace, steps})
	p.Confirm = fmt.Sprintf("%x", sha256.Sum256(data))
	return p, steps, nil
}

func restoreSwitch(ctx context.Context, d *pool.RestoreDir, q pool.AppRestore, s restoreStep) (err error) {
	now, e := inspectRestore(ctx, d, q, s.Name)
	if e != nil || now != s {
		return errors.New("Ordner oder Container geändert.")
	}
	if !s.Running {
		return d.Publish(s.Name, s.Identity)
	}
	swapped := false
	defer func() {
		if err == nil {
			return
		}
		recovery, cancel := context.WithTimeout(context.Background(), 3*time.Minute)
		defer cancel()
		if swapped {
			if _, e := dockerCommand(recovery, "", "stop", "--time", "30", s.Container); e != nil || !d.Rollback(s.Name, s.Identity) {
				err = errors.New("Rückkehr fehlgeschlagen. Container und beide Ordner prüfen.")
				return
			}
		}
		if _, e := dockerCommand(recovery, "", "start", s.Container); e != nil || !verifyApp(recovery, s.Container, s.Mount, true) {
			err = errors.New("Bisherige Daten am Ziel. Containerstart prüfen.")
			return
		}
		err = errors.New("Wechsel fehlgeschlagen. Bisheriger Stand wieder aktiv.")
	}()
	if _, e = dockerCommand(ctx, "", "stop", "--time", "30", s.Container); e != nil {
		return e
	}
	stopped, e := inspectRestore(ctx, d, q, s.Name)
	want := s
	want.Running = false
	if e != nil || stopped != want {
		return errManaged
	}
	if e = d.Publish(s.Name, s.Identity); e != nil {
		return e
	}
	swapped = true
	if _, e = dockerCommand(ctx, "", "start", s.Container); e != nil || !verifyApp(ctx, s.Container, s.Mount, true) {
		return errors.New("Start fehlgeschlagen.")
	}
	return nil
}

func readAppContents(ctx context.Context, a *backup.AppArchive, q pool.AppRestore, stage *os.File, advance func(int64)) (pool.AppContents, error) {
	var contents pool.AppContents
	selected := map[string]bool{}
	for _, n := range q.Names {
		selected[n] = true
	}
	e := a.ReadApp(ctx, q.Snapshot, func(r io.Reader) error {
		var e error
		contents, e = pool.ReadAppTar(ctx, r, stage, selected, advance)
		return e
	})
	return contents, e
}

func appRestoreAction(ctx context.Context, raw json.RawMessage) (any, error) {
	defer clear(raw)
	var q pool.AppRestore
	if json.Unmarshal(raw, &q) != nil || !backup.ValidArchivePassword(q.Password) {
		return nil, errors.New("Archivpasswort prüfen.")
	}
	a, _, e := backup.OpenAppArchive(backupRoot, q.Target, q.Password, false)
	if e != nil {
		return nil, e
	}
	switch q.Action {
	case "list":
		return a.AppSnapshots(ctx)
	case "inspect":
		contents, err := readAppContents(ctx, a, q, nil, nil)
		if err != nil {
			return nil, err
		}
		for _, app := range contents.Apps {
			if m := app.Migration; m != nil {
				// Inspect by exact digest. This must never pull or run an image.
				_, e := dockerCommand(ctx, "", "image", "inspect", "--format", "{{.Id}}", m.Reference)
				m.Local = e == nil
			}
		}
		return contents, nil
	case "preview", "restore":
	default:
		return nil, errManaged
	}
	unlock, e := pool.LockAppBackup(pool.AppBackup{Target: q.Target, Names: q.Names, Source: q.Destination})
	if e != nil {
		return nil, e
	}
	defer unlock()
	contents, e := readAppContents(ctx, a, q, nil, nil)
	if e != nil {
		return nil, e
	}
	d, e := pool.OpenRestoreDir(q.Destination)
	if e != nil {
		return nil, e
	}
	defer d.Close()
	preview, steps, e := restorePlan(ctx, d, q, contents, a.Identity())
	if e != nil {
		return nil, e
	}
	if q.Action == "preview" {
		return preview, nil
	}
	if q.Confirm != preview.Confirm {
		return nil, errors.New("Auswahl oder Ziel geändert. Erneut prüfen.")
	}
	if e = d.Begin(); e != nil {
		return nil, e
	}
	backupProgress.Store(5)
	defer backupProgress.Store(0)
	var written int64
	_, e = readAppContents(ctx, a, q, d.Stage, func(n int64) {
		written += n
		backupProgress.Store(int32(5 + min(80, 80*float64(written)/float64(max(1, preview.Bytes)))))
	})
	if e != nil {
		return nil, fmt.Errorf("Teilstand in %s · %w", d.Keep, e)
	}
	backupProgress.Store(90)
	for i, s := range steps {
		if e = restoreSwitch(ctx, d, q, s); e != nil {
			return nil, fmt.Errorf("%d von %d übernommen. %s · %w Ordner: %s", i, len(steps), s.Name, e, d.Keep)
		}
	}
	msg := "Appdata wiederhergestellt"
	if len(preview.Existing) > 0 {
		msg += " · Bisheriger Stand in " + path.Join(q.Destination.Path, d.Keep)
	}
	return map[string]string{"message": msg}, nil
}
