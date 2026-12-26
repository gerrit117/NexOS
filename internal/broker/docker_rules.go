package broker

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
)

func loadRules() (di.Rules, error) {
	var r di.Rules
	b, e := os.ReadFile(filepath.Join(stopDir, "rules.json"))
	if os.IsNotExist(e) {
		return di.Rules{Entries: map[string]di.Rule{}}, nil
	}
	if e != nil || json.Unmarshal(b, &r) != nil || r.Validate() != nil {
		return r, errors.New("Startregeln nicht lesbar.")
	}
	return r, nil
}

func ruleAction(ctx context.Context, raw json.RawMessage) (any, error) {
	r, e := loadRules()
	if e != nil {
		return nil, e
	}
	var q struct {
		Save *di.Rules `json:"save"`
	}
	if json.Unmarshal(raw, &q) != nil {
		return nil, errManaged
	}
	if q.Save == nil {
		return r, nil
	}
	next := *q.Save
	if len(raw) > 60<<10 {
		return nil, errors.New("Zu viele Startregeln.")
	}
	if next.Revision != r.Revision {
		return nil, errors.New("Startregeln geändert. Bitte neu laden.")
	}
	if e = next.Validate(); e != nil {
		return nil, e
	}
	cs, e := listContainers(ctx, false)
	if e != nil {
		return nil, e
	}
	owned := map[string]bool{}
	for _, c := range cs {
		if ownedContainer(c) {
			owned[strings.TrimPrefix(c.Name, "/")] = true
		}
	}
	for n, v := range next.Entries {
		if !owned[n] {
			return nil, errors.New("Container fehlt: " + n)
		}
		for k := range v.After {
			if !owned[k] {
				return nil, errors.New("Container fehlt: " + k)
			}
		}
	}
	next.Revision++
	data, _ := json.Marshal(next)
	path := filepath.Join(stopDir, "rules.json")
	tmp, e := os.CreateTemp(stopDir, ".rules-*")
	if e != nil {
		return nil, e
	}
	defer os.Remove(tmp.Name())
	_, e = tmp.Write(data)
	if e == nil {
		e = tmp.Sync()
	}
	ce := tmp.Close()
	if e != nil || ce != nil || os.Rename(tmp.Name(), path) != nil {
		return nil, errors.New("Startregeln nicht gespeichert.")
	}
	return next, nil
}

func checkRules(ctx context.Context, name, action string, wait bool) error {
	rules, e := loadRules()
	if e != nil {
		return e
	}
	if action == "stop" || action == "restart" || action == "remove" {
		for _, rule := range rules.Entries {
			if _, ok := rule.After[name]; !ok {
				continue
			}
			cs, e := listContainers(ctx, false)
			if e != nil {
				return e
			}
			for _, c := range cs {
				if !ownedContainer(c) || c.State.Status == "exited" || c.State.Status == "created" {
					continue
				}
				n := strings.TrimPrefix(c.Name, "/")
				if _, ok := rules.Entries[n].After[name]; ok {
					return errors.New("Zuerst " + n + " stoppen.")
				}
			}

			break
		}
	}
	if action != "start" && action != "restart" {
		return nil
	}
	return waitRule(ctx, rules.Entries[name], wait)
}
func waitRule(ctx context.Context, rule di.Rule, wait bool) error {
	if len(rule.After) == 0 {
		return nil
	}
	deadline := time.Now().Add(22 * time.Second)
	for {
		pending := ""
		for dep, healthy := range rule.After {
			var s struct {
				Status    string
				StartedAt time.Time
				Health    *struct{ Status string }
			}
			raw, e := dockerCommand(ctx, "", "container", "inspect", "--format", `{{index .Config.Labels "nexos.managed"}} {"Status":{{json .State.Status}},"StartedAt":{{json .State.StartedAt}},"Health":{{if .State.Health}}{"Status":{{json .State.Health.Status}}}{{else}}null{{end}}}`, dep)
			if e != nil || !strings.HasPrefix(raw, "true ") || json.Unmarshal([]byte(strings.TrimPrefix(raw, "true ")), &s) != nil || s.Status != "running" {
				return errors.New(dep + " läuft nicht oder ist nicht verfügbar.")
			}
			if healthy && (s.Health == nil || s.Health.Status != "healthy") {
				if s.Health == nil {
					return errors.New(dep + " hat keinen Healthcheck.")
				}
				pending = dep + " ist nicht bereit."
			}
			if rule.Delay > 0 && (s.StartedAt.IsZero() || time.Since(s.StartedAt) < time.Duration(rule.Delay)*time.Second) {
				pending = "Startverzögerung für " + dep + " läuft."
			}
		}
		if pending == "" {
			return nil
		}
		if !wait || time.Now().After(deadline) {
			return errors.New(pending)
		}
		select {
		case <-ctx.Done():
			return errors.New(pending)
		case <-time.After(time.Second):
		}
	}
}
