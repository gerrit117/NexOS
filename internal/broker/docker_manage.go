package broker

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
)

var errManaged = errors.New("Nur unveränderte NexOS-Container mit unterstützten Einstellungen können bearbeitet werden. Liste aktualisieren.")

type inspected struct {
	ID, Name, Image string
	State           struct{ Status string }
	Config          struct {
		Image  string
		Env    []string
		Labels map[string]string
	}
	HostConfig struct {
		NetworkMode      string
		RestartPolicy    struct{ Name string }
		Memory, NanoCpus int64
		PortBindings     map[string][]struct{ HostIP, HostPort string }
	}
	Mounts []struct {
		Type, Source, Name, Destination string
		RW                              bool
	}
}

func managedAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q struct{ ID string }
	if json.Unmarshal(raw, &q) != nil {
		return nil, errManaged
	}
	if q.ID != "" {
		p, running, err := loadManaged(ctx, q.ID)
		if err != nil {
			return nil, err
		}
		for i := range p.Env {
			p.Env[i].Value = ""
			p.Env[i].Keep = true
		}
		return map[string]any{"plan": p, "running": running}, nil
	}
	out, err := dockerCommand(ctx, "", "ps", "-a", "--no-trunc", "--filter", "label=nexos.managed=true", "--format", "{{.ID}} {{.Names}} {{.State}}")
	if err != nil {
		return nil, errors.New("Docker ist nicht erreichbar.")
	}
	list := []map[string]string{}
	for _, line := range strings.Split(out, "\n") {
		v := strings.Fields(line)
		if len(v) == 3 && idPattern.MatchString(v[0]) && !strings.HasPrefix(v[1], "nx-backup-") && !strings.HasPrefix(v[1], "nx-stage-") {
			list = append(list, map[string]string{"id": v[0], "name": v[1], "state": v[2]})
		}
	}
	return list, nil
}

func loadManaged(ctx context.Context, id string) (di.Plan, bool, error) {
	var p di.Plan
	if !idPattern.MatchString(id) {
		return p, false, errManaged
	}
	out, err := dockerCommand(ctx, "", "container", "inspect", "--format", "{{json .}}", id)
	var c inspected
	if err != nil || json.Unmarshal([]byte(out), &c) != nil || c.ID != id || c.Config.Labels["nexos.managed"] != "true" || (c.State.Status != "running" && c.State.Status != "exited" && c.State.Status != "created") {
		return p, false, errManaged
	}
	p.Name = strings.TrimPrefix(c.Name, "/")
	if strings.HasPrefix(p.Name, "nx-backup-") || strings.HasPrefix(p.Name, "nx-stage-") {
		return p, false, errManaged
	}
	p.Replace = id
	p.Repo, p.Digest, _ = strings.Cut(strings.TrimPrefix(c.Config.Image, "docker.io/"), "@")
	if !strings.Contains(p.Repo, "/") {
		p.Repo = "library/" + p.Repo
	}
	p.WebUI = c.Config.Labels["nexos.webui"]
	p.Tag = c.Config.Labels["nexos.tag"]
	if p.Tag == "" {
		// Frühere Versionen speicherten nur die unveränderliche Referenz.
		tags, _ := dockerCommand(ctx, "", "image", "inspect", "--format", "{{range .RepoTags}}{{println .}}{{end}}", c.Image)
		for _, ref := range strings.Fields(tags) {
			repo, tag, _ := strings.Cut(strings.TrimPrefix(ref, "docker.io/"), ":")
			if repo == p.Repo || "library/"+repo == p.Repo {
				p.Tag = tag
				break
			}
		}
		if p.Tag == "" {
			return p, false, errors.New("Der ursprüngliche Image-Tag konnte nicht ermittelt werden.")
		}
	}
	h := c.HostConfig
	p.Network = h.NetworkMode
	p.Restart = h.RestartPolicy.Name
	p.ManagedStart = c.Config.Labels[managedLabel] == "true"
	if v := c.Config.Labels[policyLabel]; v != "" && guardedContainer(c) {
		p.Restart = v
	}
	p.Memory = int(h.Memory >> 20)
	p.CPUs = float64(h.NanoCpus) / 1e9
	for key, bindings := range h.PortBindings {
		port, proto, _ := strings.Cut(key, "/")
		n, _ := strconv.Atoi(port)
		for _, b := range bindings {
			host, _ := strconv.Atoi(b.HostPort)
			p.Ports = append(p.Ports, di.Port{IP: b.HostIP, Host: host, Container: n, Protocol: proto})
		}
	}
	for _, m := range c.Mounts {
		sub := ""
		src, ok := strings.CutPrefix(m.Source, di.Root)
		if m.Type == "bind" && strings.HasPrefix(m.Source, di.Shares) {
			src, ok = strings.CutPrefix(m.Source, di.Shares)
			src, sub, _ = strings.Cut(src, "/")
			m.Type = "share"
		}
		if m.Type == "volume" {
			src, ok = strings.CutPrefix(m.Name, "nexos-"+p.Name+"-")
		}
		if !ok {
			return p, false, errManaged
		}
		p.Mounts = append(p.Mounts, di.Mount{Type: m.Type, Source: src, Subpath: sub, Target: m.Destination, ReadOnly: !m.RW})
	}
	keys, labeled := c.Config.Labels["nexos.overrides"]
	defaults := map[string]bool{}
	if !labeled {
		data, e := dockerCommand(ctx, "", "image", "inspect", "--format", "{{json .Config.Env}}", c.Image)
		var lines []string
		if e != nil || json.Unmarshal([]byte(data), &lines) != nil {
			return p, false, errManaged
		}
		for _, line := range lines {
			defaults[line] = true
		}
	}
	for _, line := range c.Config.Env {
		key, value, _ := strings.Cut(line, "=")
		if (labeled && strings.Contains(","+keys+",", ","+key+",")) || (!labeled && !defaults[line]) {
			p.Env = append(p.Env, di.Variable{Key: key, Value: value})
		}
	}
	if p.Validate() != nil {
		return p, false, errManaged
	}
	return p, c.State.Status == "running", nil
}

func preserve(p *di.Plan, old di.Plan) error {
	if p.Name != old.Name || p.Repo != old.Repo || p.Tag != old.Tag {
		return errManaged
	}
	values := map[string]string{}
	for _, v := range old.Env {
		values[v.Key] = v.Value
	}
	for i, v := range p.Env {
		if v.Keep {
			val, ok := values[v.Key]
			if !ok {
				return errManaged
			}
			p.Env[i].Value = val
			p.Env[i].Keep = false
		}
	}
	return nil
}

// Den Ersatz vor dem Stopp vorbereiten. Die alte Schreibschicht bleibt erhalten.
func swapManaged(ctx context.Context, old di.Plan, running bool, args []string, env string) (any, error) {
	return swapChecked(ctx, old, running, args, env, nil)
}

func swapChecked(ctx context.Context, old di.Plan, running bool, args []string, env string, verify func(string) bool) (any, error) {
	if running {
		if err := checkRules(ctx, old.Name, "restart", true); err != nil {
			return nil, err
		}
	}
	id := old.Replace
	backup := di.BackupName(id, old.Name, nativePolicy(old))
	if backup == "" {
		return nil, errManaged
	}
	args[3] = "nx-stage-" + id[:12]
	candidate, err := dockerCommand(ctx, env, args...)
	if err != nil || !idPattern.MatchString(candidate) {
		return nil, errors.New("Ersatz konnte nicht erstellt werden. Original unverändert.")
	}
	run := func(a ...string) bool { _, e := dockerCommand(ctx, "", a...); return e == nil }
	ok := run("update", "--restart=no", id)
	if ok && running && verify == nil {
		ok = run("stop", "--time", "10", id)
	}
	if ok {
		ok = run("rename", id, backup)
	}
	if ok {
		if !running && strings.Contains(strings.Join(args, " "), policyLabel+"=") {
			ok = markStop(candidate, true) == nil
		}
		if ok {
			ok = run("rename", candidate, old.Name)
		}
	}
	if ok && running {
		ok = run("start", candidate)
	}
	if ok && verify != nil {
		ok = verify(candidate)
	}
	if ok {
		return true, nil
	}
	// Bei Abbruch unabhängig vom Auftragskontext die alten Einstellungen wiederherstellen.
	recovery, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	restore := func(a ...string) bool { _, e := dockerCommand(recovery, "", a...); return e == nil }
	// Nur den gerade erzeugten Ersatz ohne Volumes entfernen.
	if !restore("rm", "-f", candidate) {
		return nil, errors.New("Wechsel fehlgeschlagen. Ersatz und Original manuell prüfen.")
	}
	current, e := dockerCommand(recovery, "", "inspect", "--format", "{{.Name}}", id)
	restored := e == nil && (current == "/"+old.Name || restore("rename", id, old.Name))
	policy := restore("update", "--restart="+nativePolicy(old), id)
	if restored && policy && (!running || restore("start", id)) {
		return nil, errors.New("Wechsel fehlgeschlagen. Original wiederhergestellt.")
	}
	return nil, fmt.Errorf("Wiederherstellung unvollständig. Original %s überprüfen.", id[:12])
}
