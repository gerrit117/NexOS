package pool

import "testing"

func TestEngineTarget(t *testing.T) {
	o := Overview{Startup: []Startup{{GUID: "42", Name: "Fast", State: "ready"}}}
	q := EngineMove{GUID: "42"}
	if n, e := engineTarget(o, q); n != "Fast" || e != nil {
		t.Fatal(n, e)
	}
	for _, bad := range []EngineMove{{GUID: "43"}, {GUID: "42", Confirm: "wrong"}, {GUID: "../../etc"}} {
		if _, e := engineTarget(o, bad); e == nil {
			t.Fatal(bad)
		}
	}
	for _, p := range []Startup{{GUID: "42", Name: "Fast", State: "offline"}, {GUID: "42", Name: "Fast", State: "ready", Maintenance: true}, {GUID: "42", Name: "Fast", State: "ready", Problem: "busy"}, {GUID: "42", Name: "-x", State: "ready"}} {
		if _, e := engineTarget(Overview{Startup: []Startup{p}}, q); e == nil {
			t.Fatal(p)
		}
	}
}
