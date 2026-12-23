package dockerinstall

import (
	"errors"
	"sort"
)

type Rule struct {
	After map[string]bool `json:"after"` // true requires a healthy Docker healthcheck
	Delay int             `json:"delay"`
}
type Rules struct {
	Revision uint64          `json:"revision"`
	Entries  map[string]Rule `json:"entries"`
}
type Group struct {
	Action   string    `json:"action"`
	Members  []Command `json:"members"`
	Revision uint64    `json:"revision"`
}

func (r Rules) Order(names []string) ([]string, error) {
	var order []string
	state := map[string]int{}
	var visit func(string) error
	visit = func(n string) error {
		if state[n] == 1 {
			return errors.New("Kreis in der Startreihenfolge bei " + n)
		}
		if state[n] == 2 {
			return nil
		}
		rule := r.Entries[n]
		if !validName(n) || rule.Delay < 0 || rule.Delay > 15 || len(rule.After) > 32 || len(rule.After) == 0 && rule.Delay != 0 {
			return errors.New("Ungültige Startregel.")
		}
		state[n] = 1
		var deps []string
		for k := range rule.After {
			deps = append(deps, k)
		}
		sort.Strings(deps)
		for _, k := range deps {
			if e := visit(k); e != nil {
				return e
			}
		}
		state[n] = 2
		order = append(order, n)
		return nil
	}
	for _, n := range names {
		if e := visit(n); e != nil {
			return nil, e
		}
	}
	return order, nil
}
func (r Rules) Validate() error {
	if r.Entries == nil || len(r.Entries) > 256 {
		return errors.New("Ungültige Regelliste.")
	}
	var names []string
	for n := range r.Entries {
		names = append(names, n)
	}
	_, e := r.Order(names)
	return e
}

func (g Group) Plan(r Rules) ([]Command, error) {
	bad := errors.New("Auswahl oder Startregeln geändert. Bitte neu laden.")
	if g.Revision != r.Revision || len(g.Members) == 0 || len(g.Members) > 100 || g.Action != "start" && g.Action != "stop" && g.Action != "restart" {
		return nil, bad
	}
	byName := map[string]Command{}
	ids := map[string]bool{}
	var names []string
	for _, c := range g.Members {
		if c.Action != g.Action || c.Validate() != nil || ids[c.ID] || byName[c.Name].ID != "" {
			return nil, bad
		}
		ids[c.ID] = true
		byName[c.Name] = c
		names = append(names, c.Name)
	}
	order, e := r.Order(names)
	if e != nil {
		return nil, e
	}
	var plan []Command
	if g.Action != "start" {
		for i := len(order) - 1; i >= 0; i-- {
			if c, ok := byName[order[i]]; ok {
				c.Action = "stop"
				plan = append(plan, c)
			}
		}
	}
	if g.Action != "stop" {
		for _, n := range order {
			if c, ok := byName[n]; ok {
				c.Action = "start"
				if g.Action == "restart" {
					c.State = "exited"
				}
				plan = append(plan, c)
			}
		}
	}
	return plan, nil
}
