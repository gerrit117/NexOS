package dockerinstall

import (
	"strings"
	"testing"
)

func TestGroupOrder(t *testing.T) {
	r := Rules{Entries: map[string]Rule{"web": {After: map[string]bool{"db": true, "cache": false}, Delay: 3}, "db": {After: map[string]bool{"storage": false}}}}
	g := Group{Action: "restart"}
	for i, n := range []string{"web", "db", "storage"} {
		g.Members = append(g.Members, Command{ID: strings.Repeat(string(rune('a'+i)), 64), Name: n, Confirm: n, Action: g.Action, State: "running"})
	}
	plan, e := g.Plan(r)
	if e != nil || len(plan) != 6 {
		t.Fatal(plan, e)
	}
	for i, n := range []string{"web", "db", "storage", "storage", "db", "web"} {
		if plan[i].Name != n || plan[i].Validate() != nil || (i < 3) != (plan[i].Action == "stop") {
			t.Fatal(plan)
		}
	}
	r.Entries["storage"] = Rule{After: map[string]bool{"web": true}}
	if r.Validate() == nil {
		t.Fatal("cycle")
	}
	delete(r.Entries, "storage")
	g.Revision++
	if _, e := g.Plan(r); e == nil {
		t.Fatal("stale revision")
	}
	g.Revision--
	g.Members[0].Confirm = ""
	if _, e := g.Plan(r); e == nil {
		t.Fatal("missing confirmation")
	}
	g.Members[0] = g.Members[1]
	if _, e := g.Plan(r); e == nil {
		t.Fatal("duplicate")
	}
}
func TestInvalidRules(t *testing.T) {
	for _, v := range []Rule{{Delay: 1}, {After: map[string]bool{"db": true}, Delay: 16}, {After: map[string]bool{"nx-stage-test": false}}, {After: map[string]bool{"web": true}}} {
		if (Rules{Entries: map[string]Rule{"web": v}}).Validate() == nil {
			t.Fatal(v)
		}
	}
}
