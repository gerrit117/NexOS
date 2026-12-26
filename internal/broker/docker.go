package broker

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os/exec"
	"strings"
	"sync"
)

type dockerState struct {
	Active    bool `json:"active"`
	Socket    bool `json:"socket"`
	Autostart bool `json:"autostart"`
	Mixed     bool `json:"mixed"`
}

var inspectDocker = func(ctx context.Context) (dockerState, error) {
	out, err := exec.CommandContext(ctx, "/usr/bin/systemctl", "show", "--property=Id,ActiveState,LoadState,UnitFileState", "--", "docker.service", "docker.socket").Output()
	if err != nil {
		return dockerState{}, errors.New("Docker-Dienststatus nicht verfügbar")
	}
	return parseDockerState(string(out))
}

func parseDockerState(out string) (dockerState, error) {
	var st dockerState
	enabled := map[string]bool{}
	for _, block := range strings.Split(strings.TrimSpace(out), "\n\n") {
		fields := map[string]string{}
		for _, line := range strings.Split(block, "\n") {
			k, v, _ := strings.Cut(line, "=")
			fields[k] = v
		}
		id := fields["Id"]
		if fields["LoadState"] != "loaded" || (id != "docker.service" && id != "docker.socket") {
			return st, errors.New("Docker-Dienst oder Socket fehlt")
		}
		switch fields["ActiveState"] {
		case "active", "inactive", "failed":
		default:
			return st, errors.New("Docker wechselt gerade den Zustand")
		}
		switch fields["UnitFileState"] {
		case "enabled", "disabled":
		default:
			return st, errors.New("Docker-Autostart wird extern verwaltet")
		}
		enabled[id] = fields["UnitFileState"] == "enabled"
		if id == "docker.service" {
			st.Active = fields["ActiveState"] == "active"
		} else {
			st.Socket = fields["ActiveState"] == "active"
		}
	}
	if len(enabled) != 2 {
		return st, errors.New("Docker-Status unvollständig")
	}
	st.Autostart = enabled["docker.service"] && enabled["docker.socket"]
	st.Mixed = enabled["docker.service"] != enabled["docker.socket"]
	return st, nil
}

// Direkt an systemd schicken. systemctl enable/disable würde zusätzlich
// update-rc.d im schreibgeschützten Dateisystem des Brokers ausführen.
var runDockerBus = func(ctx context.Context, args ...string) error {
	base := []string{"--system", "--allow-interactive-authorization=no", "call",
		"org.freedesktop.systemd1", "/org/freedesktop/systemd1", "org.freedesktop.systemd1.Manager"}
	out, err := exec.CommandContext(ctx, "/usr/bin/busctl", append(base, args...)...).CombinedOutput()
	if err != nil {
		return fmt.Errorf("systemd: %w: %s", err, strings.TrimSpace(string(out)))
	}
	return nil
}

func dockerAutostart(ctx context.Context, enable bool) error {
	args := []string{"DisableUnitFiles", "asb", "2", "docker.service", "docker.socket", "false"}
	if enable {
		args = []string{"EnableUnitFiles", "asbb", "2", "docker.service", "docker.socket", "false", "false"}
	}
	if err := runDockerBus(ctx, args...); err != nil {
		return err
	}
	return runDockerBus(ctx, "Reload")
}

// Nur feste Aktionen ohne Parameter. Ein Stopp muss auch die Socket-Aktivierung beenden.
func addDockerActions(actions map[string]Action) {
	var mu sync.Mutex
	for _, op := range []string{"state", "start", "stop", "restart", "enable", "disable"} {
		actions["docker."+op] = Action{Perm: "docker.admin", Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if err := NoParams(p); err != nil {
				return nil, err
			}
			if !mu.TryLock() {
				return nil, errors.New("Docker-Aktion läuft bereits")
			}
			defer mu.Unlock()
			before, err := inspectDocker(ctx)
			if err != nil || op == "state" {
				return before, err
			}
			switch op {
			case "restart":
				if !before.Active {
					return nil, errors.New("Docker ist bereits gestoppt")
				}
				err = runSystemctl(ctx, "restart", "--", "docker.service")
			case "enable", "disable":
				err = dockerAutostart(ctx, op == "enable")
			case "start", "stop":
				err = runSystemctl(ctx, op, "--", "docker.service", "docker.socket")
			}
			if err != nil {
				return nil, err
			}
			after, err := inspectDocker(ctx)
			if err != nil {
				return nil, err
			}
			switch op {
			case "start", "restart":
				if after.Active && after.Socket {
					return after, nil
				}
			case "stop":
				if !after.Active && !after.Socket {
					return after, nil
				}
			case "enable", "disable":
				if !after.Mixed && after.Autostart == (op == "enable") {
					return after, nil
				}
			}
			return nil, errors.New("Docker-Zielzustand nicht erreicht")
		}}
	}
}
