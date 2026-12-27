package broker

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

const policyLabel = "nexos.storage.restart"

var stopDir = "/var/lib/nexos-containers"

const managedLabel = "nexos.start.managed"

func guardedContainer(c inspected) bool {
	return len(dependencies(c)) > 0 || c.Config.Labels[managedLabel] == "true"
}
func guarded(p di.Plan) bool {
	if p.ManagedStart {
		return true
	}
	for _, m := range p.Mounts {
		if m.Type == "share" {
			return true
		}
	}
	return false
}
func nativePolicy(p di.Plan) string {
	if guarded(p) && (p.Restart == "always" || p.Restart == "unless-stopped") {
		return "no"
	}
	return p.Restart
}
func dependencies(c inspected) []string {
	var ids []string
	for _, m := range c.Mounts {
		if m.Type == "bind" && strings.HasPrefix(m.Source, di.Shares) {
			id, _, _ := strings.Cut(strings.TrimPrefix(m.Source, di.Shares), "/")
			ids = append(ids, id)
		}
	}
	return ids
}
func canStart(c inspected) error {
	for _, m := range c.Mounts {
		if m.Type != "bind" || !strings.HasPrefix(m.Source, di.Shares) {
			continue
		}
		id, sub, _ := strings.Cut(strings.TrimPrefix(m.Source, di.Shares), "/")
		if _, e := pool.DockerMountPath(id, sub); e != nil {
			return errors.New("Freigabe oder Unterordner fehlt oder ist gesperrt.")
		}
	}
	return nil
}
func markStop(id string, stopped bool) error {
	if !idPattern.MatchString(id) {
		return errManaged
	}
	f := filepath.Join(stopDir, id)
	if !stopped {
		if e := os.Remove(f); e != nil && !os.IsNotExist(e) {
			return e
		}
		return nil
	}
	boot, e := os.ReadFile("/proc/sys/kernel/random/boot_id")
	if e != nil {
		return e
	}
	return os.WriteFile(f, boot, 0600)
}
func suppressed(id, policy string) bool {
	b, e := os.ReadFile(filepath.Join(stopDir, id))
	if os.IsNotExist(e) {
		return false
	}
	if e != nil || policy == "unless-stopped" {
		return true
	}
	boot, e := os.ReadFile("/proc/sys/kernel/random/boot_id")
	return e != nil || string(b) == string(boot)
}
func containers(ctx context.Context) ([]inspected, error) {
	return listContainers(ctx, true)
}
func listContainers(ctx context.Context, managedOnly bool) ([]inspected, error) {
	if _, err := os.Stat("/usr/bin/docker"); os.IsNotExist(err) {
		if _, err = os.Stat("/run/docker.sock"); os.IsNotExist(err) {
			return nil, nil
		}
	}
	st, e := inspectDocker(ctx)
	if e != nil || !st.Active {
		return nil, e
	}
	query := []string{"ps", "-aq", "--no-trunc"}
	if managedOnly {
		query = append(query, "--filter", "label=nexos.managed=true")
	}
	ids, e := dockerCommand(ctx, "", query...)
	if e != nil {
		return nil, e
	}
	if ids == "" {
		return []inspected{}, nil
	}
	args := []string{"container", "inspect", "--format", "{{json .Id}} {{json .Name}} {{json .State.Status}} {{json .Config.Labels}} {{json .Mounts}}"}
	for _, id := range strings.Fields(ids) {
		if !idPattern.MatchString(id) {
			return nil, errManaged
		}
		args = append(args, id)
	}
	raw, e := dockerCommand(ctx, "", args...)
	if e != nil {
		return nil, e
	}
	var out []inspected
	for _, line := range strings.Split(raw, "\n") {
		var c inspected
		dec := json.NewDecoder(strings.NewReader(line))
		if dec.Decode(&c.ID) != nil || dec.Decode(&c.Name) != nil || dec.Decode(&c.State.Status) != nil || dec.Decode(&c.Config.Labels) != nil || dec.Decode(&c.Mounts) != nil || !idPattern.MatchString(c.ID) {
			return nil, errManaged
		}
		if managedOnly && (!ownedContainer(c) || !guardedContainer(c)) {
			continue
		}
		out = append(out, c)
	}
	return out, nil
}
func options(ctx context.Context) (any, error) {
	o, e := pool.Options(ctx)
	if e != nil || len(o.Startup) == 0 {
		return o, e
	}
	limit, cancel := context.WithTimeout(ctx, 2*time.Second)
	defer cancel()
	cs, e := containers(limit)
	if e != nil {
		o.Unknown = true
		return o, nil
	}
	for _, c := range cs {
		for _, id := range dependencies(c) {
			for _, r := range o.Startup {
				for j, l := range r.Links {
					if id == l.ID {
						r.Links[j].Containers = append(l.Containers, strings.TrimPrefix(c.Name, "/"))
						if c.State.Status == "running" {
							r.Links[j].Running = append(l.Running, strings.TrimPrefix(c.Name, "/"))
						}
					}
				}
			}
		}
	}
	return o, nil
}
func containerLock() (*os.File, error) {
	f, e := os.Open(stopDir)
	if e != nil {
		return nil, e
	}
	if e = syscall.Flock(int(f.Fd()), syscall.LOCK_EX|syscall.LOCK_NB); e != nil {
		f.Close()
		return nil, e
	}
	return f, nil
}
func ResumeContainers(ctx context.Context) error {
	lock, err := containerLock()
	if errors.Is(err, syscall.EWOULDBLOCK) {
		return nil
	}
	if err != nil {
		return err
	}
	defer lock.Close()
	cs, e := containers(ctx)
	if e != nil {
		return e
	}
	for _, c := range cs {
		p := c.Config.Labels[policyLabel]
		if (p != "always" && p != "unless-stopped") || c.State.Status != "exited" || suppressed(c.ID, p) || canStart(c) != nil || checkRules(ctx, strings.TrimPrefix(c.Name, "/"), "start", false) != nil {
			continue
		}
		if _, err := dockerCommand(ctx, "", "start", c.ID); err != nil {
			e = errors.New("Containerstart fehlgeschlagen.")
		}
	}
	return e
}
