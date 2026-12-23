package broker

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
)

func lifecycleInspect(ctx context.Context, id, name, state, action string) (string, error) {
	var c inspected
	raw, err := dockerCommand(ctx, "", "container", "inspect", "--format", "{{json .}}", id)
	if err != nil || json.Unmarshal([]byte(raw), &c) != nil || c.ID != id || c.Name != "/"+name || c.State.Status != state || c.Config.Labels["nexos.managed"] != "true" {
		return "", errors.New("Container oder Status hat sich geändert. Liste aktualisieren.")
	}
	if action == "start" || action == "restart" || action == "restore" {
		if e := canStart(c); e != nil {
			return "", e
		}
	}
	if c.Config.Labels[policyLabel] != "" && len(dependencies(c)) > 0 && action == "stop" {
		if e := markStop(id, true); e != nil {
			return "", e
		}
	}
	return c.HostConfig.RestartPolicy.Name, nil
}

func lifecycleAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q di.Command
	d := json.NewDecoder(bytes.NewReader(raw))
	d.DisallowUnknownFields()
	if d.Decode(&q) != nil || d.Decode(new(any)) != io.EOF {
		return nil, errors.New("Ungültige Containeraktion.")
	}
	if err := q.Validate(); err != nil {
		return nil, err
	}
	if q.Action != "discard" && q.Action != "restore" {
		if err := checkRules(ctx, q.Name, q.Action, true); err != nil {
			return nil, err
		}
	}
	if _, err := lifecycleInspect(ctx, q.ID, q.Name, q.State, q.Action); err != nil {
		return nil, err
	}
	var err error
	switch q.Action {
	case "start":
		_, err = dockerCommand(ctx, "", "start", q.ID)
	case "stop", "restart":
		_, err = dockerCommand(ctx, "", q.Action, "--time", "10", q.ID)
	case "remove", "discard":
		_, err = dockerCommand(ctx, "", "rm", q.ID)
	case "restore":
		return restoreContainer(ctx, q)
	}
	if err != nil {
		return nil, errors.New("Docker konnte die Aktion nicht ausführen. Status und Portbelegung prüfen.")
	}
	if q.Action == "start" || q.Action == "restart" || q.Action == "remove" || q.Action == "discard" {
		_ = markStop(q.ID, false)
	}
	return true, nil
}

func restoreContainer(ctx context.Context, q di.Command) (any, error) {
	_, policy, _ := di.Backup(q.ID, q.Name)
	run := func(a ...string) bool { _, err := dockerCommand(ctx, "", a...); return err == nil }
	running := q.CurrentState == "running"
	var previous string
	var archived, renamed, changed bool
	ok := true
	if q.Current != "" {
		var err error
		previous, err = lifecycleInspect(ctx, q.Current, q.Target, q.CurrentState, "restore")
		if err != nil {
			return nil, err
		}
		archive := di.BackupName(q.Current, q.Target, previous)
		if archive == "" {
			return nil, errManaged
		}
		changed = run("update", "--restart=no", q.Current)
		ok = changed
		if ok && running {
			ok = run("stop", "--time", "10", q.Current)
		}
		if ok {
			archived = run("rename", q.Current, archive)
			ok = archived
		}
	}
	if ok {
		renamed = run("rename", q.ID, q.Target)
		ok = renamed
	}
	if ok {
		ok = run("update", "--restart="+policy, q.ID)
	}
	if ok && running {
		ok = run("start", q.ID)
	}
	if ok {
		if running {
			_ = markStop(q.ID, false)
		}
		return true, nil
	}

	// Keine Daten entfernen. Bei unklarem Startausgang zuerst den Ersatz anhalten.
	recoverCtx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	undo := func(a ...string) bool { _, err := dockerCommand(recoverCtx, "", a...); return err == nil }
	recovered := true
	if renamed {
		if running {
			recovered = undo("stop", "--time", "5", q.ID)
		}
		recovered = undo("update", "--restart=no", q.ID) && recovered
		recovered = undo("rename", q.ID, q.Name) && recovered
	}
	if archived {
		recovered = undo("rename", q.Current, q.Target) && recovered
	}
	if changed {
		recovered = undo("update", "--restart="+previous, q.Current) && recovered
		if running && recovered {
			recovered = undo("start", q.Current)
		}
	}
	if !recovered {
		return nil, errors.New("Wechsel unvollständig. Status beider Container prüfen.")
	}
	return nil, errors.New("Wiederherstellung fehlgeschlagen. Namen und Portbelegung prüfen.")
}
