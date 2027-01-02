package api

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/store"
)

func TestDBPlanTimes(t *testing.T) {
	zone, err := time.LoadLocation("Europe/Berlin")
	if err != nil {
		t.Fatal(err)
	}
	for _, test := range []struct{ now, clock, want string }{
		{"2027-03-27 21:00", "02:30", "2027-03-28 03:00"},
		{"2027-10-31 02:30", "02:30", "2027-11-01 02:30"},
		{"2027-12-31 23:59", "00:00", "2028-01-01 00:00"},
	} {
		const layout = "2006-01-02 15:04"
		now, _ := time.ParseInLocation(layout, test.now, zone)
		if got := time.Unix(nextDBRun(now, test.clock), 0).In(zone).Format(layout); got != test.want {
			t.Fatal(got)
		}
	}
	for _, bad := range []string{"1:10", "24:00", "23:60", ""} {
		if nextDBRun(time.Now(), bad) != 0 {
			t.Fatal(bad)
		}
	}
}

func TestDBPlanClaim(t *testing.T) {
	st := newEnv(t).store
	ctx := t.Context()
	p := store.DBPlan{Engine: "mariadb", Database: "demo", Target: "local", Clock: "18:00", Next: 123, Owner: 1, Sealed: "private"}
	if err := st.SaveDBPlan(ctx, p, false); err != nil {
		t.Fatal(err)
	}
	if st.SaveDBPlan(ctx, p, false) == nil {
		t.Fatal("duplicate")
	}
	plans, err := st.DBPlans(ctx)
	if err != nil || len(plans) != 1 {
		t.Fatal(err)
	}
	p = plans[0]
	if b, _ := json.Marshal(p); strings.Contains(string(b), "private") {
		t.Fatal("secret")
	}
	if err := st.SetDBRun(ctx, p, 456, 77); err != nil {
		t.Fatal(err)
	}
	if st.SetDBRun(ctx, p, 456, 78) == nil {
		t.Fatal("duplicate run")
	}
	if err := st.SaveDBPlan(ctx, p, false); err != nil {
		t.Fatal(err)
	}
	if st.SaveDBPlan(ctx, p, true) == nil {
		t.Fatal("stale removal")
	}
}

func TestDatabaseBackupHealth(t *testing.T) {
	ctx := t.Context()
	st := newEnv(t).store
	now := time.Now()
	p := store.DBPlan{Engine: "postgresql", Database: "demo", Target: "local", Clock: "12:00", Next: now.Add(time.Hour).Unix(), Owner: 1, Sealed: "private"}
	if err := st.SaveDBPlan(ctx, p, false); err != nil {
		t.Fatal(err)
	}
	opts := backup.Options{Available: true, Targets: []backup.Target{{Name: "local", Marked: true}}}
	plans, err := st.DBPlans(ctx)
	if err != nil || len(plans) != 1 {
		t.Fatal(err)
	}
	p = plans[0]
	for _, state := range []string{store.JobFailed, store.JobCanceled, store.JobDone} {
		id, err := st.CreateJob(ctx, "Datenbank sichern", 0)
		if err != nil {
			t.Fatal(err)
		}
		if err = st.SetDBRun(ctx, p, p.Next, id); err != nil {
			t.Fatal(err)
		}
		if err = st.FinishJob(ctx, id, state, ""); err != nil {
			t.Fatal(err)
		}
		plans, err = st.DBPlans(ctx)
		if err != nil {
			t.Fatal(err)
		}
		got := assessDBPlans(plans, opts, now)[0]
		if got.LastState != state || (got.Warning == "") != (state == store.JobDone) {
			t.Fatal(state)
		}
	}
	if assessDBPlans(plans, opts, now.Add(2*time.Hour))[0].Warning == "" {
		t.Fatal("overdue")
	}
	opts.Targets[0].Marked = false
	if assessDBPlans(plans, opts, now)[0].Warning != "Sicherungsziel fehlt" {
		t.Fatal("target")
	}
	opts.Available = false
	if assessDBPlans(plans, opts, now)[0].Warning != "Restic nicht verfügbar" {
		t.Fatal("restic")
	}
}
