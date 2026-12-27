package api

import (
	"testing"

	"github.com/gerrit117/nexos/internal/pool"
)

func TestDockerTargets(t *testing.T) {
	o := pool.Overview{Startup: []pool.Startup{
		{GUID: "1", Name: "A", State: "ready"},
		{GUID: "2", State: "ready", Maintenance: true},
		{GUID: "3", State: "locked"},
		{GUID: "4", State: "offline"},
		{GUID: "5", State: "pending"},
		{GUID: "6", State: "ready", Problem: "busy"},
	}}
	if v := dockerTargets(o); len(v) != 1 || v[0].GUID != "1" || v[0].Name != "A" {
		t.Fatal(v)
	}
}
