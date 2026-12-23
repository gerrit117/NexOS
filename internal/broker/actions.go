package broker

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os/exec"

	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

// restartableUnits ist die feste Liste der Units, die neu gestartet werden dürfen.
var restartableUnits = map[string]bool{
	"nexos-web.service": true,
}

// runSystemctl führt systemctl mit festem Pfad und ohne Shell aus. In Tests austauschbar.
var runSystemctl = func(ctx context.Context, args ...string) error {
	out, err := exec.CommandContext(ctx, "/usr/bin/systemctl", args...).CombinedOutput()
	if err != nil {
		return fmt.Errorf("systemctl: %v: %s", err, bytes.TrimSpace(out))
	}
	return nil
}

// DefaultActions ist die feste Liste der erlaubten Aktionen.
func DefaultActions(version string) map[string]Action {
	actions := map[string]Action{
		"broker.ping": {
			Run: func(_ context.Context, p json.RawMessage) (any, error) {
				if err := NoParams(p); err != nil {
					return nil, err
				}
				return map[string]string{"version": version}, nil
			},
		},
		"system.info": {
			Perm: rbac.SystemStatusRead,
			Run: func(_ context.Context, p json.RawMessage) (any, error) {
				if err := NoParams(p); err != nil {
					return nil, err
				}
				return sysinfo.Read()
			},
		},
		"service.restart": {
			Perm: rbac.SystemServicesManage,
			Run: func(ctx context.Context, p json.RawMessage) (any, error) {
				unit, err := restartUnit(p)
				if err != nil {
					return nil, err
				}
				// --no-block: nexos-web darf sich selbst neu starten, ohne die eigene Anfrage abzubrechen.
				if err := runSystemctl(ctx, "restart", "--no-block", "--", unit); err != nil {
					return nil, err
				}
				return map[string]string{"unit": unit, "state": "neustart angestoßen"}, nil
			},
		},
	}
	addDockerActions(actions)
	actions["docker.network"] = Action{Perm: "docker.admin", Run: networkAction}
	actions["docker.rules"] = Action{Perm: "docker.admin", Run: ruleAction}
	actions["docker.lifecycle"] = Action{Perm: "docker.admin", Run: lifecycleAction}
	actions["docker.shares"] = Action{Perm: "docker.admin", Run: func(ctx context.Context, p json.RawMessage) (any, error) { return pool.DockerFolders() }}
	actions["docker.folders"] = Action{Perm: "docker.admin", Run: folderAction}
	actions["docker.managed"] = Action{Perm: "docker.admin", Run: managedAction}
	actions["docker.pull"] = installAction(true)
	actions["docker.create"] = installAction(false)
	return actions
}

// restartUnit liest genau {"unit": "..."} und prüft gegen die feste Liste.
func restartUnit(p json.RawMessage) (string, error) {
	var in struct {
		Unit string `json:"unit"`
	}
	dec := json.NewDecoder(bytes.NewReader(p))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		return "", errors.New("ungültige parameter")
	}
	if dec.More() {
		return "", errors.New("ungültige parameter")
	}
	if !restartableUnits[in.Unit] {
		return "", fmt.Errorf("unit %q darf nicht neu gestartet werden", in.Unit)
	}
	return in.Unit, nil
}
