package broker

import (
	"context"
	"encoding/json"
	"errors"
	"path"
	"strings"
	"sync"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

var appMoves sync.Map

type moveStep struct {
	Percent int    `json:"percent"`
	Message string `json:"message"`
}

func appProgress(ctx context.Context, raw json.RawMessage) (any, error) {
	var id string
	if json.Unmarshal(raw, &id) != nil || !idPattern.MatchString(id) {
		return nil, errManaged
	}
	if v, ok := appMoves.Load(id); ok {
		return v, nil
	}
	return moveStep{}, nil
}

func appMount(p di.Plan, q pool.AppMove) (int, error) {
	a, b, e := pool.AppPaths(q)
	if e != nil {
		return -1, e
	}
	index := -1
	for i, m := range p.Mounts {
		if m.Type != "share" {
			continue
		}
		if m.Source == q.Source.ID && m.Subpath == q.Source.Path && m.Target == q.Target && !m.ReadOnly {
			index = i
			continue
		}
		other := path.Join(di.Shares, m.Source, m.Subpath)
		for _, dir := range []string{a, b} {
			if strings.HasPrefix(dir+"/", other+"/") || strings.HasPrefix(other+"/", dir+"/") {
				return -1, errors.New("Weitere Einbindung überschneidet sich mit Quelle oder Ziel.")
			}
		}
	}
	if index < 0 {
		return -1, errors.New("Schreibbare Appdata-Einbindung fehlt.")
	}
	return index, nil
}

func appConsumers(ctx context.Context, q pool.AppMove, running bool) error {
	a, b, e := pool.AppPaths(q)
	if e != nil {
		return e
	}
	cs, e := listContainers(ctx, false)
	if e != nil {
		return e
	}
	found := false
	for _, c := range cs {
		if c.ID == q.Container {
			found = c.Name == "/"+q.Name && (c.State.Status == "running") == running && (running || c.State.Status == "exited" || c.State.Status == "created")
			continue
		}
		if touches(c, []string{a, b}) {
			return errors.New("Weitere Einbindung durch " + strings.TrimPrefix(c.Name, "/") + ".")
		}
	}
	if !found {
		return errors.New("Containerstatus geändert. Erneut prüfen.")
	}
	return nil
}

func appMoveAction(execute bool) func(context.Context, json.RawMessage) (any, error) {
	return func(ctx context.Context, raw json.RawMessage) (any, error) {
		var q pool.AppMove
		if json.Unmarshal(raw, &q) != nil || !idPattern.MatchString(q.Container) || q.Name == "" || execute && q.Confirm != q.Name {
			return nil, errManaged
		}
		return migrateApp(ctx, q, execute)
	}
}

func migrateApp(ctx context.Context, q pool.AppMove, execute bool) (result any, err error) {
	old, running, e := loadManaged(ctx, q.Container)
	if e != nil || old.Name != q.Name || running != q.Running {
		return nil, errManaged
	}
	index, e := appMount(old, q)
	if e != nil {
		return nil, e
	}
	if e = appConsumers(ctx, q, running); e != nil {
		return nil, e
	}
	if running {
		if e = checkRules(ctx, q.Name, "restart", false); e != nil {
			return nil, e
		}
	}
	if !execute {
		return pool.MoveApp(ctx, q, nil, nil, nil)
	}
	progress := func(p int, msg string) { appMoves.Store(q.Container, moveStep{p, msg}) }
	defer appMoves.Delete(q.Container)
	progress(3, "Quelle und Ziel prüfen")
	stopped := false
	defer func() {
		if err == nil || !stopped {
			return
		}
		// Do not start a second writer if Docker could not restore the original name.
		recovery, cancel := context.WithTimeout(context.Background(), 25*time.Second)
		defer cancel()
		name, e := dockerCommand(recovery, "", "inspect", "--format", "{{.Name}}", old.Replace)
		if e == nil && name == "/"+old.Name {
			if _, e = dockerCommand(recovery, "", "start", old.Replace); e == nil {
				return
			}
		}
		err = errors.New("Umzug fehlgeschlagen. Originalcontainer und Startzustand manuell prüfen.")
	}()
	stop := func() error {
		if e := appConsumers(ctx, q, running); e != nil {
			return e
		}
		if running {
			progress(8, "Container anhalten")
			stopped = true
			if _, e := dockerCommand(ctx, "", "stop", "--time", "30", q.Container); e != nil {
				return errors.New("Container konnte nicht angehalten werden.")
			}
		}
		return appConsumers(ctx, q, false)
	}
	change := func() error {
		if e := appConsumers(ctx, q, false); e != nil {
			return e
		}
		next := old
		next.Mounts = append([]di.Mount(nil), old.Mounts...)
		m := &next.Mounts[index]
		m.Source = q.Destination.ID
		m.Subpath = path.Join(q.Destination.Path, q.Name)
		if e := pool.CheckDockerAccess(m.Source, m.Subpath, true); e != nil {
			return e
		}
		args, env, e := createArgs(next)
		if e != nil {
			return e
		}
		args[len(args)-1] = "docker.io/" + next.Repo + "@" + next.Digest
		_, e = swapChecked(ctx, old, running, args, env, func(id string) bool {
			progress(93, "Zielcontainer prüfen")
			return verifyApp(ctx, id, *m, running)
		})
		return e
	}
	return pool.MoveApp(ctx, q, stop, change, progress)
}

func verifyApp(ctx context.Context, id string, want di.Mount, running bool) bool {
	ctx, cancel := context.WithTimeout(ctx, 90*time.Second)
	defer cancel()
	if running {
		for {
			select {
			case <-ctx.Done():
				return false
			case <-time.After(2 * time.Second):
			}
			state, e := dockerCommand(ctx, "", "inspect", "--format", "{{.State.Status}}{{if .State.Health}} {{.State.Health.Status}}{{end}}", id)
			if e != nil {
				return false
			}
			if state == "running" || state == "running healthy" {
				break
			}
			if state != "running starting" {
				return false
			}
		}
	}
	p, active, e := loadManaged(ctx, id)
	if e != nil || running != active {
		return false
	}
	for _, m := range p.Mounts {
		if m == want {
			return true
		}
	}
	return false
}
