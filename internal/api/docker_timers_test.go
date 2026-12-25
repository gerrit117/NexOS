package api

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/store"
)

func exerciseTimers(t *testing.T, s *Server, e *env, admin string, calls chan string) {
	t.Helper()
	now := time.Now()
	spec := store.TimerSpec{Action: "start", Clock: now.Format("15:04"), Days: []int{int(now.Weekday())}, Targets: []store.TimerTarget{{Name: "db", ID: strings.Repeat("b", 64)}}}
	const path = "/api/v1/system/docker/timers"
	code, data, _ := e.do("POST", path, admin, spec)
	if code != 200 {
		t.Fatal(code, data)
	}
	timers, err := e.store.DockerTimers(t.Context())
	if err != nil || len(timers) != 1 {
		t.Fatal(timers, err)
	}
	id := timers[0].ID
	if code, _, _ := e.do("POST", path, admin, struct {
		store.TimerSpec
		Replace int64 `json:"replace"`
	}{spec, id}); code != 200 {
		t.Fatal(code)
	}
	timers, err = e.store.DockerTimers(t.Context())
	if err != nil || len(timers) != 1 || timers[0].ID == id {
		t.Fatal(timers, err)
	}
	id = timers[0].ID
	toggle := func(on bool) {
		if code, _, _ := e.do("PUT", path, admin, map[string]any{"id": id, "enabled": on}); code != 200 {
			t.Fatal(code)
		}
	}
	toggle(false)
	s.tickDockerTimers(t.Context(), now)
	toggle(true)
	s.tickDockerTimers(t.Context(), now.Add(time.Minute))
	s.tickDockerTimers(t.Context(), now)
	s.tickDockerTimers(t.Context(), now)
	select {
	case c := <-calls:
		if c != "start db" {
			t.Fatal(c)
		}
	case <-time.After(2 * time.Second):
		t.Fatal("timer missed")
	}
	timers, err = e.store.DockerTimers(t.Context())
	if err != nil || timers[0].Last != now.Format(time.DateOnly) {
		t.Fatal(timers, err)
	}
	if ok, _ := e.store.ClaimTimer(t.Context(), id, now.Format(time.DateOnly)); ok {
		t.Fatal("duplicate")
	}
	if code, _, _ := e.do("PUT", path, admin, map[string]any{"id": id}); code != 400 {
		t.Fatal("implicit deletion")
	}
	if code, _, _ := e.do("PUT", path, admin, map[string]any{"id": id, "remove": true}); code != 200 {
		t.Fatal(code)
	}
	file := portable(di.Plan{Repo: "library/alpine", Tag: "3", Name: "app", Restart: "always", Network: "none", Digest: "sha256:" + strings.Repeat("a", 64), Replace: strings.Repeat("a", 64), Env: []di.Variable{{Key: "NORMAL", Value: "private-value"}}}, di.Rule{After: map[string]bool{"db": true}})
	b, _ := json.Marshal(file)
	if strings.Contains(string(b), "private-value") || file.Plan.Replace != "" || !file.Plan.ManagedStart {
		t.Fatal("unsafe export")
	}
	const url = "/api/v1/system/docker/transfer"
	if code, body, _ := e.do("POST", url, admin, file); code != 200 {
		t.Fatal(code, body)
	}
	file.Plan.Env[0].Value = "test"
	if code, _, _ := e.do("POST", url, admin, file); code != 400 {
		t.Fatal("value accepted")
	}
	file.Plan.Env = nil
	file.Plan.Replace = strings.Repeat("b", 64)
	if code, _, _ := e.do("POST", url, admin, file); code != 400 {
		t.Fatal("replacement accepted")
	}
}

func TestTimerTargets(t *testing.T) {
	id := strings.Repeat("c", 64)
	spec := store.TimerSpec{Action: "restart", Clock: "08:12", Days: []int{0, 6}, Targets: []store.TimerTarget{{Name: "db", ID: id}}}
	states := map[string]string{id + "/db": "exited"}
	if _, n, e := timerPlan(spec, states, di.Rules{}); e != nil || n != 0 {
		t.Fatal(n, e)
	}
	states[id+"/db"] = "running"
	if plan, n, e := timerPlan(spec, states, di.Rules{}); e != nil || n != 1 || len(plan) != 2 {
		t.Fatal(plan, e)
	}
	if _, _, e := timerPlan(spec, nil, di.Rules{}); e == nil {
		t.Fatal("missing id")
	}
	spec.Days = []int{1, 1}
	if _, _, e := timerPlan(spec, states, di.Rules{}); e == nil {
		t.Fatal("duplicate day")
	}
}
