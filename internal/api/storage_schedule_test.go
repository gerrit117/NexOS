package api

import (
	"encoding/json"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/store"
)

func TestRuleStart(t *testing.T) {
	for _, r := range []store.StorageRule{{At: "25:00"}, {At: "1:11"}, {At: "02:00", Fill: 1}, {Hours: -1}, {Hours: 1, Fill: 1}, {Fill: 101}, {Hours: 8761}} {
		if validTiming(r) {
			t.Fatal(r)
		}
	}
	now := time.Date(2026, 12, 31, 22, 10, 0, 0, time.UTC)
	due, _ := timing(store.StorageRule{At: "02:00"}, now, now)
	if due.After.Format(time.RFC3339) != "2027-01-01T02:00:00Z" {
		t.Fatal(due)
	}
	age, _ := timing(store.StorageRule{Hours: 2}, now, now.Add(-time.Hour))
	if age.After.Sub(now) != time.Hour {
		t.Fatal(age)
	}
	q := plannedCopy{Schedule: age, CopyStep: pool.CopyStep{CopyRequest: pool.CopyRequest{Source: "1", Target: "2"}}}
	list := []pool.Status{{Name: "p", Health: "ONLINE", Filesystems: []pool.Dataset{
		{ID: "1", Mounted: true, Folder: &pool.Folder{ID: "1"}, Name: "p/in", Used: 80, Available: 20},
		{ID: "2", Mounted: true, Folder: &pool.Folder{ID: "2"}, Name: "p/out"},
	}}}
	if q.ready(now, list) || !q.ready(age.After, list) {
		t.Fatal("age")
	}
	q.Schedule = copySchedule{Fill: 80}
	if !q.ready(now, list) {
		t.Fatal("threshold")
	}
	q.Schedule.Fill = 81
	if q.ready(now, list) {
		t.Fatal("early")
	}
	q.Schedule.Fill = 70
	list[0].Filesystems[1].KeyState = "unavailable"
	if q.ready(now, list) {
		t.Fatal("locked")
	}
}

func TestRuleRecovery(t *testing.T) {
	st := newEnv(t).store
	ctx := t.Context()
	req := plannedCopy{Schedule: copySchedule{Fill: 80}, CopyStep: pool.CopyStep{CopyRequest: pool.CopyRequest{Source: "1", Target: "2", Path: "x", To: "x"}, Prepare: true}}
	raw, _ := json.Marshal(req)
	id, err := st.ScheduleCopy(ctx, 1, raw, "Geplant", false)
	if err != nil {
		t.Fatal(err)
	}
	if _, err = st.RecoverJobs(ctx); err != nil {
		t.Fatal(err)
	}
	j, err := st.JobByID(ctx, id)
	if err != nil || !j.Scheduled || !j.Resumable {
		t.Fatal(j, err)
	}
	waiting, err := st.WaitingCopies(ctx)
	if err != nil || len(waiting) != 1 || waiting[0].ID != id {
		t.Fatal(waiting, err)
	}
	updated, _ := json.Marshal(req.CopyStep)
	if err = st.ResolveCopy(ctx, id, raw, updated); err != nil {
		t.Fatal(err)
	}
	if st.ResolveCopy(ctx, id, raw, updated) == nil {
		t.Fatal("double start")
	}
	if _, err = st.RecoverJobs(ctx); err != nil {
		t.Fatal(err)
	}
	if st.ResolveCopy(ctx, id, raw, updated) == nil {
		t.Fatal("stale claim")
	}
	if list, err := st.WaitingCopies(ctx); err != nil || len(list) > 0 {
		t.Fatal(list, err)
	}
}

func TestRuleCapacity(t *testing.T) {
	q := pool.CopyRequest{Target: "2", ReserveMiB: 512, ExpectedSize: 10 << 20}
	pools := []pool.Status{{Filesystems: []pool.Dataset{{ID: "2", Available: 522 << 20}}}}
	if !targetSpace(q, pools) {
		t.Fatal("fits exactly")
	}
	q.ExpectedSize++
	if targetSpace(q, pools) {
		t.Fatal("exceeds reserve")
	}
	pools[0].Filesystems[0].Available = 1
	if targetSpace(q, pools) {
		t.Fatal("underflow")
	}
}

func TestPoolReserve(t *testing.T) {
	roles := store.StorageRoles{Assignments: map[string]store.RoleAssignment{
		"pool:11": {ReserveMiB: 64}, "pool:12": {ReserveMiB: 128},
	}}
	pools := []pool.Status{
		{GUID: "11", Filesystems: []pool.Dataset{{ID: "1"}}},
		{GUID: "12", Filesystems: []pool.Dataset{{ID: "2"}}},
	}
	q := pool.CopyRequest{Source: "1", Target: "2", ReserveMiB: 16}
	poolReserve(&q, pools, roles)
	if q.ReserveMiB != 128 {
		t.Fatal(q)
	}
	q.ReserveMiB = 256
	poolReserve(&q, pools, roles)
	if q.ReserveMiB != 256 {
		t.Fatal(q)
	}
	rev := int64(0)
	change := roleChange{ID: "pool:12", Revision: &rev, Roles: []string{}, ReserveMiB: 128}
	if !change.valid() {
		t.Fatal(change)
	}
	change.ID = "dataset:12:2"
	if change.valid() {
		t.Fatal("dataset reserve")
	}
	change.ID = "pool:12"
	change.ReserveMiB = -1
	if change.valid() {
		t.Fatal("negative reserve")
	}
}

func TestRuleWindow(t *testing.T) {
	for _, r := range []store.StorageRule{{Until: "12:00"}, {At: "11:00", Until: "11:00"}, {At: "11:00", Until: "25:00"}, {At: "11:00", Until: "13:00", Hours: 1}} {
		if validTiming(r) {
			t.Fatal(r)
		}
	}
	for _, r := range []store.StorageRule{{At: "22:00", Until: "06:00"}, {At: "06:00", Until: "22:00"}} {
		if !validTiming(r) {
			t.Fatal(r)
		}
		s, _ := timing(r, time.Time{}, time.Time{})
		for minute := 0; minute < 1440; minute++ {
			now := time.Date(2026, 12, 31, 0, minute, 0, 0, time.FixedZone("Server", 3600))
			day := now.Hour() >= 6 && now.Hour() < 22
			if s.due(now) != (day == (r.At == "06:00")) {
				t.Fatal(r, now)
			}
		}
	}
}

func TestGroupCopiesByTarget(t *testing.T) {
	pools := []pool.Status{
		{GUID: "11", Filesystems: []pool.Dataset{{ID: "1"}, {ID: "3"}}},
		{GUID: "12", Filesystems: []pool.Dataset{{ID: "2"}}},
	}
	var list []dueCopy
	for i, target := range []string{"2", "3", "2", "1"} {
		var item dueCopy
		item.row.ID = int64(i)
		item.request.Target = target
		list = append(list, item)
	}
	g := byTargetPool(list, pools)
	if len(g) != 2 || len(g[0]) != 2 || len(g[1]) != 2 || g[0][0].row.ID != 0 || g[0][1].row.ID != 2 || g[1][0].row.ID != 1 || g[1][1].row.ID != 3 {
		t.Fatal(g)
	}
}
