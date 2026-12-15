package jobs

import (
	"context"
	"errors"
	"path/filepath"
	"sync"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/store"
)

func setup(t *testing.T) (*Runner, *store.Store) {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	r := New(st, nil, 2)
	t.Cleanup(func() { r.Close(); st.Close() })
	return r, st
}

func waitState(t *testing.T, st *store.Store, id int64, want string) store.Job {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if j, err := st.JobByID(context.Background(), id); err == nil && j.State == want {
			return *j
		}
		time.Sleep(10 * time.Millisecond)
	}
	j, _ := st.JobByID(context.Background(), id)
	t.Fatalf("zustand %q erwartet, bekommen %+v", want, j)
	return store.Job{}
}

func TestRunDoneWithEvents(t *testing.T) {
	r, st := setup(t)
	r.Register("ok", func(ctx context.Context, rep Report) error { rep(50, "halb"); return nil })
	ev, unsub := r.Subscribe()
	defer unsub()
	id, err := r.Submit(context.Background(), "ok", 0)
	if err != nil {
		t.Fatal(err)
	}
	if j := waitState(t, st, id, store.JobDone); j.Progress != 100 {
		t.Fatalf("%+v", j)
	}
	seen := map[string]bool{}
	timeout := time.After(2 * time.Second)
	for !seen[store.JobDone] {
		select {
		case e := <-ev:
			seen[e.Job.State] = true
		case <-timeout:
			t.Fatalf("ereignisse: %v", seen)
		}
	}
	if !seen[store.JobQueued] || !seen[store.JobRunning] {
		t.Fatalf("ereignisse: %v", seen)
	}
}

func TestUnknownKind(t *testing.T) {
	r, _ := setup(t)
	if _, err := r.Submit(context.Background(), "gibtsnicht", 0); !errors.Is(err, ErrUnknownKind) {
		t.Fatalf("%v", err)
	}
}

func TestFailAndPanic(t *testing.T) {
	r, st := setup(t)
	r.Register("fail", func(context.Context, Report) error { return errors.New("kaputt") })
	r.Register("panic", func(context.Context, Report) error { panic("bumm") })
	a, _ := r.Submit(context.Background(), "fail", 0)
	b, _ := r.Submit(context.Background(), "panic", 0)
	if j := waitState(t, st, a, store.JobFailed); j.Error != "kaputt" {
		t.Fatalf("%+v", j)
	}
	if j := waitState(t, st, b, store.JobFailed); j.Error == "" {
		t.Fatalf("%+v", j)
	}
}

func TestCancelRunning(t *testing.T) {
	r, st := setup(t)
	started := make(chan struct{})
	r.Register("wait", func(ctx context.Context, _ Report) error {
		close(started)
		<-ctx.Done()
		return ctx.Err()
	})
	id, _ := r.Submit(context.Background(), "wait", 0)
	<-started
	if err := r.Cancel(context.Background(), id); err != nil {
		t.Fatal(err)
	}
	waitState(t, st, id, store.JobCanceled)
	if err := r.Cancel(context.Background(), id); !errors.Is(err, store.ErrNotFound) {
		t.Fatalf("zweiter abbruch: %v", err)
	}
}

// K1: Abbruch genau vor StartJob darf nicht verloren gehen; die Arbeit läuft nie.
func TestCancelBeforeStartRace(t *testing.T) {
	r, st := setup(t)
	ran := make(chan struct{}, 1)
	r.Register("x", func(context.Context, Report) error { ran <- struct{}{}; return nil })
	hit := make(chan int64, 1)
	go1 := make(chan struct{})
	beforeStart = func(id int64) { hit <- id; <-go1 }
	t.Cleanup(func() { beforeStart = nil })
	id, _ := r.Submit(context.Background(), "x", 0)
	<-hit
	if err := r.Cancel(context.Background(), id); err != nil {
		t.Fatal(err)
	}
	close(go1)
	waitState(t, st, id, store.JobCanceled)
	select {
	case <-ran:
		t.Fatal("abgebrochener auftrag wurde trotzdem ausgeführt")
	case <-time.After(100 * time.Millisecond):
	}
}

// Wartender Auftrag (alle Worker belegt) wird abgebrochen und startet nie.
func TestCancelQueued(t *testing.T) {
	r, st := setup(t)
	block := make(chan struct{})
	t.Cleanup(func() { close(block) })
	r.Register("block", func(ctx context.Context, _ Report) error {
		select {
		case <-block:
		case <-ctx.Done():
		}
		return nil
	})
	ran := make(chan struct{}, 1)
	r.Register("x", func(context.Context, Report) error { ran <- struct{}{}; return nil })
	a, _ := r.Submit(context.Background(), "block", 0)
	b, _ := r.Submit(context.Background(), "block", 0)
	waitState(t, st, a, store.JobRunning)
	waitState(t, st, b, store.JobRunning)
	c, _ := r.Submit(context.Background(), "x", 0)
	if err := r.Cancel(context.Background(), c); err != nil {
		t.Fatal(err)
	}
	waitState(t, st, c, store.JobCanceled)
	select {
	case <-ran:
		t.Fatal("abgebrochener wartender auftrag lief")
	default:
	}
}

// K2: nach Close keine neuen Aufträge; laufende enden als failed (Herunterfahren).
func TestCloseRejectsAndMarks(t *testing.T) {
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	r := New(st, nil, 1)
	started := make(chan struct{})
	r.Register("wait", func(ctx context.Context, _ Report) error { close(started); <-ctx.Done(); return ctx.Err() })
	r.Register("x", func(context.Context, Report) error { return nil })
	a, _ := r.Submit(context.Background(), "wait", 0)
	<-started
	b, _ := r.Submit(context.Background(), "x", 0) // wartet, einziger Worker belegt
	r.Close()
	ja, _ := st.JobByID(context.Background(), a)
	jb, _ := st.JobByID(context.Background(), b)
	if ja.State != store.JobFailed || ja.Error != "Durch Herunterfahren unterbrochen" {
		t.Fatalf("laufend: %+v", ja)
	}
	if jb.State != store.JobFailed {
		t.Fatalf("wartend: %+v", jb)
	}
	if _, err := r.Submit(context.Background(), "x", 0); !errors.Is(err, ErrClosed) {
		t.Fatalf("submit nach close: %v", err)
	}
	r.Close() // zweimal ist harmlos
}

// M5: CloseSubscribers schließt bestehende Kanäle; neue Abos sind sofort geschlossen.
func TestCloseSubscribers(t *testing.T) {
	r, _ := setup(t)
	ch, unsub := r.Subscribe()
	r.CloseSubscribers()
	select {
	case _, ok := <-ch:
		if ok {
			t.Fatal("kanal liefert noch ereignisse")
		}
	case <-time.After(time.Second):
		t.Fatal("kanal nicht geschlossen")
	}
	unsub() // darf nicht doppelt schließen (Panic)
	late, unsub2 := r.Subscribe()
	defer unsub2()
	select {
	case _, ok := <-late:
		if ok {
			t.Fatal("neues abo nach close liefert ereignisse")
		}
	case <-time.After(time.Second):
		t.Fatal("neues abo nicht geschlossen")
	}
	r.CloseSubscribers() // zweimal ist harmlos
}

// Schnelle Meldungen werden gedrosselt: nur der erste Zwischenstand kommt durch.
func TestReportThrottled(t *testing.T) {
	r, st := setup(t)
	r.Register("burst", func(_ context.Context, rep Report) error {
		for i := 0; i < 1000; i++ {
			rep(i%99, "x")
		}
		return nil
	})
	ev, unsub := r.Subscribe()
	defer unsub()
	id, err := r.Submit(context.Background(), "burst", 0)
	if err != nil {
		t.Fatal(err)
	}
	waitState(t, st, id, store.JobDone)
	n := 0
	for {
		select {
		case e := <-ev:
			if e.Job.Message == "x" {
				n++
			}
			continue
		default:
		}
		break
	}
	if n < 1 || n > 3 {
		t.Fatalf("zwischenstände: %d (erwartet 1..3 statt 1000)", n)
	}
}

// Volle Warteschlange: ErrQueueFull samt ID, der Auftrag steht als failed in der Datenbank.
func TestQueueFull(t *testing.T) {
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	r := New(st, nil, 1)
	defer r.Close()
	r.Register("block", func(ctx context.Context, _ Report) error { <-ctx.Done(); return ctx.Err() })

	var id int64
	for i := 0; i < 400; i++ {
		id, err = r.Submit(context.Background(), "block", 0)
		if errors.Is(err, ErrQueueFull) {
			break
		}
		if err != nil {
			t.Fatal(err)
		}
	}
	if !errors.Is(err, ErrQueueFull) || id == 0 {
		t.Fatalf("keine volle warteschlange gemeldet: id=%d err=%v", id, err)
	}
	j, _ := st.JobByID(context.Background(), id)
	if j.State != store.JobFailed || j.Error != "warteschlange voll" {
		t.Fatalf("%+v", j)
	}
}

// SubmitFunc führt genau die übergebene Funktion aus, auch wenn für die Art eine andere angemeldet ist.
// Fortschritt, Endzustand und Ereignisse sind dieselben wie bei Submit.
func TestSubmitFuncFuehrtGenauDieUebergebeneFunktionAus(t *testing.T) {
	r, st := setup(t)
	angemeldet := make(chan struct{}, 1)
	r.Register("Sicherung", func(context.Context, Report) error { angemeldet <- struct{}{}; return nil })
	ev, unsub := r.Subscribe()
	defer unsub()

	gelaufen := make(chan struct{}, 2)
	id, err := r.SubmitFunc(context.Background(), "Sicherung", 7, func(_ context.Context, rep Report) error {
		rep(50, "halb")
		gelaufen <- struct{}{}
		return nil
	})
	if err != nil || id == 0 {
		t.Fatalf("id=%d err=%v", id, err)
	}
	j := waitState(t, st, id, store.JobDone)
	if j.Kind != "Sicherung" || j.UserID != 7 || j.Progress != 100 || j.Message != "halb" || j.Error != "" {
		t.Fatalf("%+v", j)
	}
	if len(gelaufen) != 1 {
		t.Fatalf("übergebene Funktion lief %d-mal, erwartet 1", len(gelaufen))
	}
	select {
	case <-angemeldet:
		t.Fatal("die für die Art angemeldete Funktion wurde statt der übergebenen ausgeführt")
	default:
	}

	seen := map[string]bool{}
	timeout := time.After(2 * time.Second)
	for !seen[store.JobDone] {
		select {
		case e := <-ev:
			if e.Job.ID == id {
				seen[e.Job.State] = true
			}
		case <-timeout:
			t.Fatalf("ereignisse: %v", seen)
		}
	}
	if !seen[store.JobQueued] || !seen[store.JobRunning] {
		t.Fatalf("ereignisse: %v", seen)
	}
}

// Jeder Auftrag trägt seine eigenen Parameter in der Funktion; gleiche Art, verschiedene Werte.
func TestSubmitFuncParameterJeAuftrag(t *testing.T) {
	r, st := setup(t)
	ids := map[string]int64{}
	for _, name := range []string{"eins", "zwei", "drei", "vier"} {
		id, err := r.SubmitFunc(context.Background(), "parameter", 0, func(_ context.Context, rep Report) error {
			rep(10, name)
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
		ids[name] = id
	}
	for name, id := range ids {
		if j := waitState(t, st, id, store.JobDone); j.Message != name || j.Kind != "parameter" {
			t.Errorf("auftrag %d: meldung %q, erwartet %q (%+v)", id, j.Message, name, j)
		}
	}
}

// Viele gleichzeitige Aufträge: jede Funktion läuft genau einmal.
func TestSubmitFuncParallel(t *testing.T) {
	r, st := setup(t)
	const n = 40
	var mu sync.Mutex
	gelaufen := make([]int, n)
	ids := make([]int64, n)
	var wg sync.WaitGroup
	for i := 0; i < n; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			id, err := r.SubmitFunc(context.Background(), "parallel", 0, func(context.Context, Report) error {
				mu.Lock()
				gelaufen[i]++
				mu.Unlock()
				return nil
			})
			if err != nil {
				t.Error(err)
				return
			}
			ids[i] = id
		}()
	}
	wg.Wait()
	for i, id := range ids {
		if id != 0 {
			waitState(t, st, id, store.JobDone)
		}
		mu.Lock()
		if gelaufen[i] != 1 {
			t.Errorf("funktion %d lief %d-mal", i, gelaufen[i])
		}
		mu.Unlock()
	}
}

func TestSubmitFuncFehlerPanikUndAbbruch(t *testing.T) {
	r, st := setup(t)
	ctx := context.Background()
	a, _ := r.SubmitFunc(ctx, "x", 0, func(context.Context, Report) error { return errors.New("kaputt") })
	b, _ := r.SubmitFunc(ctx, "x", 0, func(context.Context, Report) error { panic("bumm") })
	if j := waitState(t, st, a, store.JobFailed); j.Error != "kaputt" {
		t.Fatalf("%+v", j)
	}
	if j := waitState(t, st, b, store.JobFailed); j.Error == "" {
		t.Fatalf("%+v", j)
	}
	started := make(chan struct{})
	c, _ := r.SubmitFunc(ctx, "x", 0, func(ctx context.Context, _ Report) error {
		close(started)
		<-ctx.Done()
		return ctx.Err()
	})
	<-started
	if err := r.Cancel(ctx, c); err != nil {
		t.Fatal(err)
	}
	waitState(t, st, c, store.JobCanceled)
}

// Ohne Funktion gibt es keinen Auftrag: weder über Submit mit unbekannter Art noch über SubmitFunc mit nil.
func TestSubmitFuncOhneFunktionLegtKeinenAuftragAn(t *testing.T) {
	r, st := setup(t)
	ctx := context.Background()
	if _, err := r.Submit(ctx, "gibtsnicht", 0); !errors.Is(err, ErrUnknownKind) {
		t.Fatalf("submit unbekannte art: %v", err)
	}
	if _, err := r.SubmitFunc(ctx, "x", 0, nil); !errors.Is(err, ErrUnknownKind) {
		t.Fatalf("submitfunc ohne funktion: %v", err)
	}
	r.Register("leer", nil)
	if _, err := r.Submit(ctx, "leer", 0); !errors.Is(err, ErrUnknownKind) {
		t.Fatalf("submit mit nil angemeldet: %v", err)
	}
	if list, err := st.ListJobs(ctx, 0); err != nil || len(list) != 0 {
		t.Fatalf("es darf kein auftrag angelegt worden sein: %+v %v", list, err)
	}
}

// Nach Close nimmt auch SubmitFunc nichts mehr an und legt nichts an.
func TestSubmitFuncNachCloseGibtErrClosed(t *testing.T) {
	r, st := setup(t)
	ctx := context.Background()
	r.Close()
	ran := make(chan struct{}, 1)
	if _, err := r.SubmitFunc(ctx, "x", 0, func(context.Context, Report) error { ran <- struct{}{}; return nil }); !errors.Is(err, ErrClosed) {
		t.Fatalf("submitfunc nach close: %v", err)
	}
	if _, err := r.SubmitFunc(ctx, "x", 0, nil); !errors.Is(err, ErrClosed) {
		t.Fatalf("submitfunc ohne funktion nach close: %v", err)
	}
	if list, err := st.ListJobs(ctx, 0); err != nil || len(list) != 0 {
		t.Fatalf("es darf kein auftrag angelegt worden sein: %+v %v", list, err)
	}
	select {
	case <-ran:
		t.Fatal("funktion lief nach close")
	case <-time.After(50 * time.Millisecond):
	}
}

// Volle Warteschlange über SubmitFunc: ErrQueueFull samt ID, der Auftrag steht als failed in der Datenbank.
func TestSubmitFuncQueueFull(t *testing.T) {
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	r := New(st, nil, 1)
	defer r.Close()
	blockiert := func(ctx context.Context, _ Report) error { <-ctx.Done(); return ctx.Err() }

	var id int64
	for i := 0; i < 400; i++ {
		id, err = r.SubmitFunc(context.Background(), "block", 0, blockiert)
		if errors.Is(err, ErrQueueFull) {
			break
		}
		if err != nil {
			t.Fatal(err)
		}
	}
	if !errors.Is(err, ErrQueueFull) || id == 0 {
		t.Fatalf("keine volle warteschlange gemeldet: id=%d err=%v", id, err)
	}
	j, _ := st.JobByID(context.Background(), id)
	if j.State != store.JobFailed || j.Error != "warteschlange voll" {
		t.Fatalf("%+v", j)
	}
}

// Beim Herunterfahren werden wartende Aufträge verworfen, auch wenn ihre Arbeit über SubmitFunc kam.
func TestSubmitFuncCloseVerwirftWartende(t *testing.T) {
	st, err := store.Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	r := New(st, nil, 1)
	started := make(chan struct{})
	a, _ := r.SubmitFunc(context.Background(), "x", 0, func(ctx context.Context, _ Report) error { close(started); <-ctx.Done(); return ctx.Err() })
	<-started
	ran := make(chan struct{}, 1)
	b, _ := r.SubmitFunc(context.Background(), "x", 0, func(context.Context, Report) error { ran <- struct{}{}; return nil })
	r.Close()
	ja, _ := st.JobByID(context.Background(), a)
	jb, _ := st.JobByID(context.Background(), b)
	if ja.State != store.JobFailed || ja.Error != "Durch Herunterfahren unterbrochen" {
		t.Fatalf("laufend: %+v", ja)
	}
	// Je nachdem, ob der Worker den wartenden Auftrag noch aufnimmt oder Close ihn einsammelt.
	if jb.State != store.JobFailed || (jb.Error != "beim herunterfahren verworfen" && jb.Error != "Durch Herunterfahren unterbrochen") {
		t.Fatalf("wartend: %+v", jb)
	}
	select {
	case <-ran:
		t.Fatal("verworfene arbeit wurde ausgeführt")
	default:
	}
}
