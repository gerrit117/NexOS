package notify

import (
	"context"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/store"
)

// failJob legt einen Auftrag an und lässt ihn fehlschlagen, ohne dass ein Ereignis irgendwo ankommt.
func failJob(t *testing.T, st *store.Store, kind, msg string) int64 {
	t.Helper()
	ctx := context.Background()
	id, err := st.CreateJob(ctx, kind, 0)
	if err != nil {
		t.Fatal(err)
	}
	if err := st.StartJob(ctx, id); err != nil {
		t.Fatal(err)
	}
	if err := st.FinishJob(ctx, id, store.JobFailed, msg); err != nil {
		t.Fatal(err)
	}
	return id
}

func jobKey(id int64) string { return jobKeyPrefix + strconv.FormatInt(id, 10) }

func allNotifs(t *testing.T, st *store.Store) []store.Notification {
	t.Helper()
	list, err := st.ListNotifications(context.Background(), false, 0)
	if err != nil {
		t.Fatal(err)
	}
	return list
}

func jobEvent(t *testing.T, st *store.Store, id int64) jobs.Event {
	t.Helper()
	j, err := st.JobByID(context.Background(), id)
	if err != nil {
		t.Fatal(err)
	}
	return jobs.Event{Job: *j}
}

func TestReconcileCatchesDroppedEvent(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	id := failJob(t, st, "backup", "platte voll") // das Ereignis ging verloren, WatchJobs sah nichts

	n, err := svc.reconcileJobs(ctx, time.Now())
	if err != nil || n != 1 {
		t.Fatalf("erwartet 1 neue Meldung: %d %v", n, err)
	}
	list := allNotifs(t, st)
	if len(list) != 1 {
		t.Fatalf("erwartet genau eine Meldung: %+v", list)
	}
	g := list[0]
	if g.Key != jobKey(id) || g.Severity != store.SeverityWarning || g.Count != 1 || !strings.Contains(g.Diagnosis, "platte voll") {
		t.Fatalf("falsche Meldung: %+v", g)
	}
}

func TestSweepReconcilesRecoveredJobs(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()

	queued, err := st.CreateJob(ctx, "a", 0)
	if err != nil {
		t.Fatal(err)
	}
	running, err := st.CreateJob(ctx, "b", 0)
	if err != nil {
		t.Fatal(err)
	}
	if err := st.StartJob(ctx, running); err != nil {
		t.Fatal(err)
	}
	done, err := st.CreateJob(ctx, "c", 0)
	if err != nil {
		t.Fatal(err)
	}
	if err := st.FinishJob(ctx, done, store.JobDone, ""); err != nil {
		t.Fatal(err)
	}
	if n, err := st.RecoverJobs(ctx); err != nil || n != 2 {
		t.Fatalf("RecoverJobs: %d %v", n, err)
	}

	svc.Sweep(ctx) // der Abgleich hängt an der Prüfschleife

	list := allNotifs(t, st)
	keys := map[string]store.Notification{}
	for _, n := range list {
		keys[n.Key] = n
	}
	if len(list) != 2 || keys[jobKey(queued)].ID == 0 || keys[jobKey(running)].ID == 0 {
		t.Fatalf("erwartet Meldungen für %d und %d: %+v", queued, running, list)
	}
	if _, ok := keys[jobKey(done)]; ok {
		t.Fatal("erledigter Auftrag darf keine Meldung bekommen")
	}
	for _, n := range list {
		if !strings.Contains(n.Diagnosis, "durch neustart unterbrochen") || n.Severity != store.SeverityWarning {
			t.Fatalf("falsche Meldung: %+v", n)
		}
	}
}

func TestReconcileTwiceNoDuplicate(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	ch, unsub := svc.Subscribe()
	defer unsub()
	failJob(t, st, "backup", "x")

	for i := 0; i < 3; i++ {
		svc.Sweep(ctx)
	}
	if n, err := svc.reconcileJobs(ctx, time.Now()); err != nil || n != 0 {
		t.Fatalf("weiterer Lauf darf nichts anlegen: %d %v", n, err)
	}
	list := allNotifs(t, st)
	if len(list) != 1 || list[0].Count != 1 {
		t.Fatalf("Dublette oder höherer Zähler: %+v", list)
	}
	if pending(ch) != 1 {
		t.Fatalf("erwartet genau ein Ereignis, bekommen %d", pending(ch))
	}
}

func TestReconcileAndWatchJobsDoNotDuplicate(t *testing.T) {
	watch := func(svc *Service, ev jobs.Event) {
		events := make(chan jobs.Event, 2)
		events <- ev
		events <- ev // derselbe Fehlschlag zweimal
		close(events)
		svc.WatchJobs(context.Background(), events)
	}
	for _, watchFirst := range []bool{true, false} {
		name := "abgleich zuerst"
		if watchFirst {
			name = "watchjobs zuerst"
		}
		t.Run(name, func(t *testing.T) {
			svc, st := newSvc(t)
			ctx := context.Background()
			ch, unsub := svc.Subscribe()
			defer unsub()
			id := failJob(t, st, "backup", "x")
			ev := jobEvent(t, st, id)

			if watchFirst {
				watch(svc, ev)
			}
			if _, err := svc.reconcileJobs(ctx, time.Now()); err != nil {
				t.Fatal(err)
			}
			if !watchFirst {
				watch(svc, ev)
			}
			svc.Sweep(ctx)

			list := allNotifs(t, st)
			if len(list) != 1 || list[0].Count != 1 || pending(ch) != 1 {
				t.Fatalf("Dublette, höherer Zähler oder zweites Ereignis: %+v ereignisse=%d", list, pending(ch))
			}
		})
	}
}

func TestReconcileAndWatchJobsConcurrent(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	id := failJob(t, st, "backup", "x")
	ev := jobEvent(t, st, id)

	var wg sync.WaitGroup
	for i := 0; i < 6; i++ {
		wg.Add(2)
		go func() {
			defer wg.Done()
			if _, err := svc.reconcileJobs(ctx, time.Now()); err != nil {
				t.Error(err)
			}
		}()
		go func() {
			defer wg.Done()
			events := make(chan jobs.Event, 1)
			events <- ev
			close(events)
			svc.WatchJobs(ctx, events)
		}()
	}
	wg.Wait()

	list := allNotifs(t, st)
	if len(list) != 1 || list[0].Count != 1 {
		t.Fatalf("Dublette oder höherer Zähler bei Parallellauf: %+v", list)
	}
}

func TestReconcileAfterRestartAndAck(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	failJob(t, st, "backup", "x")
	svc.Sweep(ctx)

	// Neustart: neuer Dienst auf derselben Datenbank.
	svc2 := New(st, nil)
	if n, err := svc2.reconcileJobs(ctx, time.Now()); err != nil || n != 0 {
		t.Fatalf("nach Neustart darf nichts entstehen: %d %v", n, err)
	}

	// Bestätigt gilt die einmalige Meldung als erledigt; der Abgleich holt sie nicht zurück.
	list := allNotifs(t, st)
	if len(list) != 1 {
		t.Fatalf("erwartet eine Meldung: %+v", list)
	}
	if _, err := svc2.Ack(ctx, list[0].ID, "admin"); err != nil {
		t.Fatal(err)
	}
	svc2.Sweep(ctx)
	list = allNotifs(t, st)
	if len(list) != 1 || list[0].Count != 1 || list[0].AckedAt.IsZero() || list[0].ResolvedAt.IsZero() {
		t.Fatalf("bestätigte Meldung muss bestehen bleiben: %+v", list)
	}
}

func TestReconcileNoFailureNoNotification(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()

	done, _ := st.CreateJob(ctx, "a", 0)
	canceled, _ := st.CreateJob(ctx, "b", 0)
	running, _ := st.CreateJob(ctx, "c", 0)
	_, _ = st.CreateJob(ctx, "d", 0) // wartet
	if err := st.FinishJob(ctx, done, store.JobDone, ""); err != nil {
		t.Fatal(err)
	}
	if err := st.FinishJob(ctx, canceled, store.JobCanceled, "abgebrochen"); err != nil {
		t.Fatal(err)
	}
	if err := st.StartJob(ctx, running); err != nil {
		t.Fatal(err)
	}

	svc.Sweep(ctx)
	if n, err := svc.reconcileJobs(ctx, time.Now()); err != nil || n != 0 {
		t.Fatalf("keine Meldung erwartet: %d %v", n, err)
	}
	if list := allNotifs(t, st); len(list) != 0 {
		t.Fatalf("keine Meldung erwartet: %+v", list)
	}

	// Auch eine leere Tabelle ist kein Fehler.
	svc2, _ := newSvc(t)
	if n, err := svc2.reconcileJobs(ctx, time.Now()); err != nil || n != 0 {
		t.Fatalf("leere Tabelle: %d %v", n, err)
	}
}

func TestReconcileSkipsJobsOlderThanRetention(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	failJob(t, st, "backup", "x")

	// Aus Sicht eines Zeitpunkts jenseits der Aufbewahrungsfrist ist der Fehlschlag zu alt.
	future := time.Now().Add(Retention + time.Hour)
	if n, err := svc.reconcileJobs(ctx, future); err != nil || n != 0 {
		t.Fatalf("alter Auftrag darf keine Meldung bekommen: %d %v", n, err)
	}
	if list := allNotifs(t, st); len(list) != 0 {
		t.Fatalf("keine Meldung erwartet: %+v", list)
	}
	// Innerhalb der Frist entsteht sie.
	if n, err := svc.reconcileJobs(ctx, time.Now().Add(Retention-time.Hour)); err != nil || n != 1 {
		t.Fatalf("Auftrag innerhalb der Frist: %d %v", n, err)
	}
}

func TestReconcileReadErrorDoesNotStopService(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	failJob(t, st, "backup", "x")
	st.Close() // jede weitere Abfrage scheitert

	if n, err := svc.reconcileJobs(ctx, time.Now()); err == nil || n != 0 {
		t.Fatalf("Lesefehler muss als Fehler zurückkommen: %d %v", n, err)
	}
	// Sweep und Run dürfen daran nicht scheitern oder abstürzen.
	svc.Sweep(ctx)
	rctx, cancel := context.WithTimeout(ctx, 100*time.Millisecond)
	defer cancel()
	done := make(chan struct{})
	go func() { svc.Run(rctx); close(done) }()
	select {
	case <-done:
	case <-time.After(5 * time.Second):
		t.Fatal("Run endet nicht trotz Lesefehler")
	}
}

func TestReconcileHandlesMoreThanOneBatch(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	const total = reconcileBatch + 5
	for i := 0; i < total; i++ {
		failJob(t, st, "x", "y")
	}
	if n, err := svc.reconcileJobs(ctx, time.Now()); err != nil || n != total {
		t.Fatalf("erwartet %d, bekommen %d %v", total, n, err)
	}
	if n, err := svc.reconcileJobs(ctx, time.Now()); err != nil || n != 0 {
		t.Fatalf("zweiter Lauf: %d %v", n, err)
	}
}
