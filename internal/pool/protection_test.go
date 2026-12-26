package pool

import (
	"context"
	"errors"
	"strings"
	"testing"
	"time"
)

func TestNextSchedule(t *testing.T) {
	now := time.Date(2024, 2, 29, 2, 0, 0, 0, time.UTC)
	for freq, want := range map[string]string{"hourly": "2024-02-29 03", "daily": "2024-03-01 02", "weekly": "2024-03-03 02", "monthly": "2024-03-01 02"} {
		r := Rule{Every: freq, Hour: 2}
		if got := time.Unix(r.next(now), 0).UTC().Format("2006-01-02 15"); got != want {
			t.Error(freq, got)
		}
	}
	if (Rule{Every: "off"}).next(now) != 0 {
		t.Fatal("disabled")
	}
}
func TestRuleGuards(t *testing.T) {
	c := Change{Name: "tank", GUID: "42", Op: "plan", Confirm: "plan tank", Dataset: "tank/fotos", DatasetID: "7", Rule: Rule{Every: "daily", Keep: 7}}
	if ValidAction(c) {
		t.Fatal("pruning without consent")
	}
	c.Prune = true
	if !ValidAction(c) {
		t.Fatal("valid rule")
	}
	for _, r := range []Rule{{Every: "daily", Hour: 24}, {Every: "hourly", Keep: -1}, {Every: "off", Keep: 2}, {Every: "daily", Keep: 1001}, {Every: "invalid"}} {
		c.Rule = r
		if ValidAction(c) {
			t.Fatal(r)
		}
	}
	c.Op = "scrubPlan"
	c.Confirm = "scrubPlan tank"
	c.Rule = Rule{Every: "hourly"}
	if ValidAction(c) {
		t.Fatal("hourly scrub")
	}
	c.Op = "recover"
	c.Confirm = "recover tank"
	c.Snapshot = "yesterday"
	c.SnapshotID = "1"
	c.Child = "../other"
	if ValidAction(c) {
		t.Fatal("path traversal")
	}
}
func TestSnapshotRetention(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	now := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	for _, mode := range []string{"normal", "replacement", "keepAll", "held", "locked", "stale", "creationFailed"} {
		t.Run(mode, func(t *testing.T) {
			j := job{Pool: "tank", GUID: "42", Dataset: "tank/fotos", ID: "7", Schedule: Schedule{Rule: Rule{Every: "daily", Keep: 1}}, Owned: []point{{"nexos-old", "11"}}}
			if mode == "keepAll" {
				j.Keep = 0
			}
			var deleted string
			call := func(ctx context.Context, key []byte, tool string, args ...string) (string, error) {
				switch args[0] {
				case "get":
					if args[len(args)-2] == "keystatus" {
						if mode == "locked" {
							return "unavailable", nil
						}
						return "-", nil
					}
					switch args[len(args)-1] {
					case "tank":
						return "42", nil
					case "tank/fotos":
						if mode == "stale" {
							return "9", nil
						}
						return "7", nil
					case "tank/fotos@nexos-old":
						if mode == "replacement" {
							return "999", nil
						}
						return "11", nil
					default:
						return "12", nil
					}
				case "snapshot":
					if mode == "creationFailed" {
						return "", errors.New("failed")
					}
					return "", nil
				case "list":
					return "tank/fotos@nexos-old\t11\ntank/fotos@nexos-manual\t10\ntank/fotos@nexos-20260101-000000\t12", nil
				case "destroy":
					if tool != "zfs" || len(args) != 2 {
						t.Fatal(tool, args)
					}
					deleted = args[1]
					if mode == "held" {
						return "", errors.New("busy")
					}
					return "", nil
				}
				t.Fatal(args)
				return "", nil
			}
			e := j.take(t.Context(), call, now)
			if (e == nil) != (mode == "normal" || mode == "keepAll") {
				t.Fatal(e)
			}
			if mode == "normal" || mode == "held" {
				if deleted != "tank/fotos@nexos-old" {
					t.Fatal(deleted)
				}
			} else if deleted != "" {
				t.Fatal(deleted)
			}
			if mode == "held" && len(j.Owned) != 2 {
				t.Fatal("lost reference")
			}
		})
	}
}
func TestScrubSafety(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	if e := register("tank", "42", nil); e != nil {
		t.Fatal(e)
	}
	j := job{Pool: "tank", GUID: "42", ID: "scrub", Schedule: Schedule{Rule: Rule{Every: "weekly"}}}
	started := false
	call := func(ctx context.Context, key []byte, tool string, args ...string) (string, error) {
		if tool != "zpool" || strings.Join(args, " ") != "scrub tank" {
			t.Fatal(args)
		}
		started = true
		return "", nil
	}
	p := Status{Name: "tank", GUID: "42", Health: "ONLINE"}
	for _, mode := range []string{"missing", "busy", "readonly", "degraded", "other", "ok"} {
		x := p
		switch mode {
		case "missing":
			x.Name = "absent"
		case "busy":
			x.Scan = &Scan{State: "SCANNING"}
		case "readonly":
			x.ReadOnly = true
		case "degraded":
			x.Health = "DEGRADED"
		case "other":
			x.GUID = "99"
		}
		e := j.execute(t.Context(), call, time.Now(), []Status{x})
		if (e == nil) != (mode == "ok") || started != (mode == "ok") {
			t.Fatal(mode, e)
		}
	}
}
