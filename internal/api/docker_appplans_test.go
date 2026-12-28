package api

import (
	"encoding/json"
	"log/slog"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/secret"
	"github.com/gerrit117/nexos/internal/store"
)

func TestAppPlanDates(t *testing.T) {
	p := planConfig{Name: "weekly", Source: pool.DockerDirectory{ID: "42"}, Names: []string{"photos"}, Target: "qa", Interval: "weekly", Day: 1, Hour: "03:00"}
	now := time.Date(2026, 12, 28, 3, 0, 0, 0, time.UTC)
	if !p.valid() || p.next(now) != now.AddDate(0, 0, 7).Unix() || p.next(now.Add(-time.Minute)) != now.Unix() {
		t.Fatal("weekly")
	}
	p.Day = 8
	if p.valid() {
		t.Fatal("weekday")
	}
	p.Interval = "monthly"
	p.Day = 31
	if !p.valid() || p.next(time.Date(2028, 2, 1, 1, 0, 0, 0, time.UTC)) != time.Date(2028, 2, 29, 3, 0, 0, 0, time.UTC).Unix() {
		t.Fatal("leap day")
	}
	p.Interval = "daily"
	if p.next(now) != now.AddDate(0, 0, 1).Unix() {
		t.Fatal("daily")
	}
	p.Hour = "25:00"
	if p.valid() {
		t.Fatal("invalid hour")
	}
}

func TestPlanOwnerAndUpdateGate(t *testing.T) {
	st, e := store.Open(filepath.Join(t.TempDir(), "test.db"))
	if e != nil {
		t.Fatal(e)
	}
	defer st.Close()
	ctx := t.Context()
	uid, e := st.CreateUser(ctx, "owner", "unused", false, nil)
	if e != nil {
		t.Fatal(e)
	}
	box, e := secret.New(make([]byte, 32))
	if e != nil {
		t.Fatal(e)
	}
	j := jobs.New(st, slog.Default(), 1)
	defer j.Close()
	s := &Server{cfg: Config{Store: st, Box: box, Jobs: j}}
	p := appPlan{ID: strings.Repeat("b", 32), Owner: uid, Next: time.Now().Add(-2 * time.Hour).Unix(), planConfig: planConfig{Name: "qa", Source: pool.DockerDirectory{ID: "42"}, Target: "qa", Names: []string{"photos"}, Before: true, Interval: "daily", Hour: "03:00"}}
	p.secret, e = box.Seal([]byte("test archive value"), "app-plan:"+p.ID)
	if e != nil || s.savePlan(ctx, p) != nil {
		t.Fatal("save")
	}
	plans, e := s.plans(ctx)
	if e != nil || len(plans) != 1 {
		t.Fatal(e)
	}
	b, _ := json.Marshal(plans)
	if strings.Contains(string(b), p.secret) || strings.Contains(string(b), "test archive value") {
		t.Fatal("secret in response")
	}
	f, e := s.planFindings(ctx)
	if e != nil || len(f) != 1 {
		t.Fatal("overdue")
	}
	if s.beforeUpdate(ctx, "other", "id", nil) != nil || s.beforeUpdate(ctx, "photos", "id", nil) == nil {
		t.Fatal("owner lost rights")
	}
	id := s.queuePlan(ctx, "")
	if id == 0 {
		t.Fatal("missing job")
	}
	for deadline := time.Now().Add(4 * time.Second); time.Now().Before(deadline); {
		v, e := st.JobByID(ctx, id)
		if e == nil && v.State == store.JobFailed {
			break
		}
		time.Sleep(10 * time.Millisecond)
	}
	plans, e = s.plans(ctx)
	if e != nil || !plans[0].Failed || plans[0].Next <= time.Now().Unix() || s.queuePlan(ctx, "") != 0 {
		t.Fatal("failure or duplicate dispatch")
	}
	p.Paused = true
	if s.savePlan(ctx, p) != nil || s.beforeUpdate(ctx, "photos", "id", nil) != nil || s.queuePlan(ctx, p.ID) != 0 {
		t.Fatal("pause")
	}
	if f, e = s.planFindings(ctx); e != nil || len(f) != 0 {
		t.Fatal("paused alert")
	}
}
