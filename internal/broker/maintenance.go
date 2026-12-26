package broker

import (
	"context"
	"errors"
	"github.com/gerrit117/nexos/internal/pool"
	"path/filepath"
	"strings"
)

type dockerMaintenance struct{}

func ownedContainer(c inspected) bool {
	return c.Config.Labels["nexos.managed"] == "true" && !strings.HasPrefix(c.Name, "/nx-backup-") && !strings.HasPrefix(c.Name, "/nx-stage-")
}
func touches(c inspected, paths []string) bool {
	for _, m := range c.Mounts {
		if m.Type != "bind" || !filepath.IsAbs(m.Source) {
			continue
		}
		src := filepath.Clean(m.Source)
		for _, p := range paths {
			if src == "/" || src == p || strings.HasPrefix(src, p+"/") || strings.HasPrefix(p, src+"/") {
				return true
			}
		}
	}
	return false
}
func (dockerMaintenance) Inspect(ctx context.Context, paths []string) ([]pool.Consumer, error) {
	cs, e := listContainers(ctx, false)
	if e != nil {
		return nil, e
	}
	var out []pool.Consumer
	for _, c := range cs {
		if !touches(c, paths) || c.State.Status == "exited" || c.State.Status == "created" {
			continue
		}
		eligible := ownedContainer(c) && c.State.Status == "running" && len(dependencies(c)) > 0 && canStart(c) == nil
		out = append(out, pool.Consumer{ID: c.ID, Name: strings.TrimPrefix(c.Name, "/"), Blocked: !eligible})
	}
	return out, nil
}
func (dockerMaintenance) Switch(ctx context.Context, id string, start bool) error {
	if !idPattern.MatchString(id) {
		return errManaged
	}
	cs, e := containers(ctx)
	if e != nil {
		return e
	}
	for _, c := range cs {
		if c.ID != id || len(dependencies(c)) == 0 {
			continue
		}
		if start {
			if c.State.Status == "running" {
				return nil
			}
			if c.State.Status != "exited" || canStart(c) != nil {
				return errManaged
			}
			if err := checkRules(ctx, strings.TrimPrefix(c.Name, "/"), "start", true); err != nil {
				return err
			}
			_, e = dockerCommand(ctx, "", "start", id)
		} else {
			if c.State.Status != "running" {
				return errManaged
			}
			if err := checkRules(ctx, strings.TrimPrefix(c.Name, "/"), "stop", false); err != nil {
				return err
			}
			_, e = dockerCommand(ctx, "", "stop", "--timeout", "30", id)
		}
		return e
	}
	return errors.New("Abhängiger Container nicht verfügbar.")
}
