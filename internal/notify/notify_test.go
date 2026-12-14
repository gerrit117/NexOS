package notify

import (
	"context"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"path/filepath"
	"testing"

	"github.com/gerrit117/nexos/internal/store"
)

func newSvc(t *testing.T) (*Service, *store.Store) {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "n.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	return New(st, slog.New(slog.NewTextHandler(io.Discard, nil))), st
}

func finding(key, sev string) Finding {
	return Finding{Key: key, Severity: sev, Resource: "Systemplatte", Title: "titel " + key, Diagnosis: "d", Recommendation: "e"}
}

func pending(ch <-chan Event) int { return len(ch) }

func TestSweepRaisesDedupesAndResolves(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	present := true
	svc.AddCheck(Check{Prefix: "disk.full:", Run: func(context.Context) ([]Finding, error) {
		if !present {
			return nil, nil
		}
		return []Finding{finding("disk.full:/", store.SeverityWarning)}, nil
	}})
	ch, unsub := svc.Subscribe()
	defer unsub()

	svc.Sweep(ctx)
	if pending(ch) != 1 {
		t.Fatalf("ereignisse nach erster prüfung: %d", pending(ch))
	}
	svc.Sweep(ctx) // besteht weiter: nur count steigt, kein Ereignis, keine Dublette
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || list[0].Count != 2 || pending(ch) != 1 {
		t.Fatalf("dublette oder zusätzliches ereignis: %+v ereignisse=%d", list, pending(ch))
	}

	present = false
	svc.Sweep(ctx)
	list, _ = st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || list[0].ResolvedAt.IsZero() || pending(ch) != 2 {
		t.Fatalf("nicht geschlossen: %+v ereignisse=%d", list, pending(ch))
	}

	// Wiederkehr: neue Meldung, der Verlauf bleibt getrennt
	present = true
	svc.Sweep(ctx)
	list, _ = st.ListNotifications(ctx, false, 0)
	if len(list) != 2 || !list[1].ResolvedAt.IsZero() == false && list[0].ResolvedAt.IsZero() == false {
		t.Fatalf("wiederkehr: %+v", list)
	}
	if list[0].ResolvedAt.IsZero() != true || list[1].ResolvedAt.IsZero() != false {
		t.Fatalf("wiederkehr: neu muss aktiv, alt behoben sein: %+v", list)
	}
}

func TestFailingCheckKeepsState(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	fail := false
	svc.AddCheck(Check{Prefix: "fritzbox.", Run: func(context.Context) ([]Finding, error) {
		if fail {
			return nil, errors.New("messung kaputt")
		}
		return []Finding{finding("fritzbox.unreachable", store.SeverityWarning)}, nil
	}})
	svc.Sweep(ctx)
	fail = true
	svc.Sweep(ctx)
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || !list[0].ResolvedAt.IsZero() {
		t.Fatalf("meldung bei fehlgeschlagener prüfung geschlossen: %+v", list)
	}
}

func TestPrefixIsolationAndOnce(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	if err := svc.Raise(ctx, finding("job.failed:7", store.SeverityWarning), true); err != nil {
		t.Fatal(err)
	}
	svc.AddCheck(Check{Prefix: "disk.full:", Run: func(context.Context) ([]Finding, error) { return nil, nil }})
	svc.Sweep(ctx)
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || !list[0].ResolvedAt.IsZero() {
		t.Fatalf("fremde meldung angefasst: %+v", list)
	}
	// Einmalig: die Bestätigung schließt sie
	n, err := svc.Ack(ctx, list[0].ID, "tester")
	if err != nil || n.ResolvedAt.IsZero() || n.AckedBy != "tester" {
		t.Fatalf("ack: %+v %v", n, err)
	}
}

func TestAddCheckRejectsEmptyPrefix(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	_ = svc.Raise(ctx, finding("job.failed:1", store.SeverityWarning), true)
	svc.AddCheck(Check{Prefix: "", Run: func(context.Context) ([]Finding, error) { return nil, nil }})
	svc.Sweep(ctx)
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || !list[0].ResolvedAt.IsZero() {
		t.Fatalf("prüfung ohne präfix darf nichts schließen: %+v", list)
	}
}

func TestEscalationPublishesAndUnacks(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	ch, unsub := svc.Subscribe()
	defer unsub()
	_ = svc.Raise(ctx, finding("disk.full:/", store.SeverityWarning), false)
	list, _ := st.ListNotifications(ctx, false, 0)
	if _, err := svc.Ack(ctx, list[0].ID, "tester"); err != nil {
		t.Fatal(err)
	}
	_ = svc.Raise(ctx, finding("disk.full:/", store.SeverityCritical), false)
	n, _ := st.NotificationByID(ctx, list[0].ID)
	if n.Severity != store.SeverityCritical || !n.AckedAt.IsZero() {
		t.Fatalf("eskalation: %+v", n)
	}
	if pending(ch) != 3 { // neu, bestätigt, eskaliert
		t.Fatalf("ereignisse: %d", pending(ch))
	}
}

func TestSlowSubscriberIsDropped(t *testing.T) {
	svc, _ := newSvc(t)
	ctx := context.Background()
	ch, unsub := svc.Subscribe()
	defer unsub()
	for i := 0; i < subBuffer+6; i++ {
		_ = svc.Raise(ctx, finding(fmt.Sprintf("k%d", i), store.SeverityInfo), false)
	}
	n := 0
	for range ch { // der Kanal wurde geschlossen, sonst hinge das hier
		n++
	}
	if n != subBuffer {
		t.Fatalf("gepufferte ereignisse: %d", n)
	}
	unsub() // darf nach dem Trennen nicht paniken
}

func TestCloseSubscribers(t *testing.T) {
	svc, _ := newSvc(t)
	ch, _ := svc.Subscribe()
	svc.CloseSubscribers()
	if _, ok := <-ch; ok {
		t.Fatal("kanal nicht geschlossen")
	}
	ch2, _ := svc.Subscribe()
	if _, ok := <-ch2; ok {
		t.Fatal("abo nach dem beenden muss geschlossen sein")
	}
}
