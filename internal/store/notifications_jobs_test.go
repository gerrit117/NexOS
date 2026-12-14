package store

import (
	"context"
	"slices"
	"strconv"
	"testing"
	"time"
)

func TestRaiseNotificationIfAbsent(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	in := NewNotification{Key: "job.failed:1", Severity: SeverityWarning, Resource: "r", Title: "t", Diagnosis: "d", Recommendation: "e", Once: true}

	n, created, err := st.RaiseNotificationIfAbsent(ctx, in)
	if err != nil || !created || n == nil || n.Count != 1 {
		t.Fatalf("erste Meldung: %+v %v %v", n, created, err)
	}
	n2, created, err := st.RaiseNotificationIfAbsent(ctx, in)
	if err != nil || created || n2 != nil {
		t.Fatalf("zweiter Aufruf darf nichts anlegen: %+v %v %v", n2, created, err)
	}

	// Bestätigt gilt die einmalige Meldung als behoben; sie darf trotzdem nicht neu entstehen.
	if _, err := st.AckNotification(ctx, n.ID, "admin"); err != nil {
		t.Fatal(err)
	}
	if _, created, err := st.RaiseNotificationIfAbsent(ctx, in); err != nil || created {
		t.Fatalf("bestätigte Meldung darf nicht neu entstehen: %v %v", created, err)
	}
	list, err := st.ListNotifications(ctx, false, 0)
	if err != nil || len(list) != 1 || list[0].Count != 1 {
		t.Fatalf("erwartet eine Meldung mit count 1: %+v %v", list, err)
	}

	if _, _, err := st.RaiseNotificationIfAbsent(ctx, NewNotification{Key: "", Severity: SeverityWarning}); err == nil {
		t.Fatal("leerer Schlüssel muss abgelehnt werden")
	}
	if _, _, err := st.RaiseNotificationIfAbsent(ctx, NewNotification{Key: "x", Severity: "komisch"}); err == nil {
		t.Fatal("unbekannter Schweregrad muss abgelehnt werden")
	}
}

func TestFailedJobsWithoutNotification(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	const prefix = "job.failed:"
	since := time.Now().Add(-90 * 24 * time.Hour)

	finished := func(state string) int64 {
		t.Helper()
		id, err := st.CreateJob(ctx, "x", 0)
		if err != nil {
			t.Fatal(err)
		}
		if state != "" {
			if err := st.FinishJob(ctx, id, state, "grund"); err != nil {
				t.Fatal(err)
			}
		}
		return id
	}
	// fin = 0: ohne Endzeit.
	setTimes := func(id int64, created time.Time, fin int64) {
		t.Helper()
		if _, err := st.db.ExecContext(ctx, `UPDATE jobs SET created_at = ?, finished_at = ? WHERE id = ?`, created.Unix(), fin, id); err != nil {
			t.Fatal(err)
		}
	}

	fresh := finished(JobFailed)    // erwartet
	notified := finished(JobFailed) // hat schon eine Meldung
	_ = finished(JobDone)           // kein Fehlschlag
	_ = finished(JobCanceled)       // kein Fehlschlag
	_ = finished("")                // wartet noch
	old := finished(JobFailed)      // zu alt
	edge := finished(JobFailed)     // genau an der Grenze: zählt noch
	noEnd := finished(JobFailed)    // ohne Endzeit, jung: Anlagezeit zählt
	noEndOld := finished(JobFailed) // ohne Endzeit, alt
	setTimes(old, since.Add(-time.Hour), since.Add(-time.Second).Unix())
	setTimes(edge, since.Add(-time.Hour), since.Unix())
	setTimes(noEnd, time.Now(), 0)
	setTimes(noEndOld, since.Add(-time.Hour), 0)

	mustRaise(t, st, NewNotification{Key: prefix + itoa(notified), Severity: SeverityWarning, Resource: "r", Title: "t", Once: true})

	got, err := st.FailedJobsWithoutNotification(ctx, since, prefix, 0)
	if err != nil {
		t.Fatal(err)
	}
	var ids []int64
	for _, j := range got {
		ids = append(ids, j.ID)
	}
	want := []int64{fresh, edge, noEnd}
	if !slices.Equal(ids, want) {
		t.Fatalf("erwartet %v, bekommen %v", want, ids)
	}

	if one, err := st.FailedJobsWithoutNotification(ctx, since, prefix, 1); err != nil || len(one) != 1 || one[0].ID != fresh {
		t.Fatalf("limit 1: %+v %v", one, err)
	}

	// Eine behobene Meldung zählt als vorhanden.
	n, _ := mustRaise(t, st, NewNotification{Key: prefix + itoa(fresh), Severity: SeverityWarning, Resource: "r", Title: "t", Once: true})
	if _, err := st.AckNotification(ctx, n.ID, "admin"); err != nil {
		t.Fatal(err)
	}
	got, err = st.FailedJobsWithoutNotification(ctx, since, prefix, 0)
	if err != nil || len(got) != 2 {
		t.Fatalf("nach Bestätigung erwartet 2, bekommen %+v %v", got, err)
	}
}

func itoa(n int64) string { return strconv.FormatInt(n, 10) }
