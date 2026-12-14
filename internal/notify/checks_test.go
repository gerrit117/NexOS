package notify

import (
	"context"
	"errors"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/store"
)

func fakeStat(used, avail uint64) statFunc {
	return func(string) (uint64, uint64, error) { return used, avail, nil }
}

func TestDiskCheckThresholds(t *testing.T) {
	tests := []struct {
		name       string
		used, free uint64
		want       string // leer = keine Meldung
	}{
		{"unter 85", 8499, 1501, ""},
		{"genau 85", 85, 15, store.SeverityWarning},
		{"zwischen", 90, 10, store.SeverityWarning},
		{"knapp unter 95", 9499, 501, store.SeverityWarning},
		{"genau 95", 95, 5, store.SeverityCritical},
		{"voll", 100, 0, store.SeverityCritical},
		{"leer", 0, 0, ""},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			c := diskCheck(fakeStat(tc.used, tc.free), []string{"/"})
			fs, err := c.Run(context.Background())
			if err != nil {
				t.Fatal(err)
			}
			if tc.want == "" {
				if len(fs) != 0 {
					t.Fatalf("keine Meldung erwartet, bekommen %+v", fs)
				}
				return
			}
			if len(fs) != 1 || fs[0].Severity != tc.want || fs[0].Key != "disk.full:/" {
				t.Fatalf("erwartet %s, bekommen %+v", tc.want, fs)
			}
		})
	}
}

func TestDiskCheckStatErrorIsUnknown(t *testing.T) {
	c := diskCheck(func(string) (uint64, uint64, error) { return 0, 0, errors.New("kaputt") }, []string{"/"})
	fs, err := c.Run(context.Background())
	if err == nil || len(fs) != 0 {
		t.Fatalf("Fehler ohne Befund erwartet, bekommen %v %+v", err, fs)
	}
}

func TestDiskCheckRealStatfs(t *testing.T) {
	if _, _, err := statfs("/"); err != nil {
		t.Fatal(err)
	}
}

func TestBrokerCheck(t *testing.T) {
	ok := BrokerCheck(func(context.Context) error { return nil })
	if fs, err := ok.Run(context.Background()); err != nil || len(fs) != 0 {
		t.Fatalf("erreichbar: %v %+v", err, fs)
	}

	down := BrokerCheck(func(context.Context) error { return errors.New("weg") })
	fs, err := down.Run(context.Background())
	if err != nil || len(fs) != 1 || fs[0].Key != "broker.down" || fs[0].Severity != store.SeverityCritical {
		t.Fatalf("nicht erreichbar: %v %+v", err, fs)
	}

	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	fs, err = down.Run(ctx)
	if err == nil || len(fs) != 0 {
		t.Fatalf("Abbruch ist kein Befund: %v %+v", err, fs)
	}
}

func TestWatchJobsRaisesOnceAndKeeps(t *testing.T) {
	svc, st := newSvc(t)
	ctx := context.Background()
	events := make(chan jobs.Event, 8)
	done := make(chan struct{})
	go func() { svc.WatchJobs(ctx, events); close(done) }()

	events <- jobs.Event{Job: store.Job{ID: 6, Kind: "x", State: store.JobRunning}}
	events <- jobs.Event{Job: store.Job{ID: 7, Kind: "backup", State: store.JobFailed, Error: "platte voll"}}
	events <- jobs.Event{Job: store.Job{ID: 7, Kind: "backup", State: store.JobFailed, Error: "platte voll"}}
	events <- jobs.Event{Job: store.Job{ID: 8, Kind: "x", State: store.JobDone}}
	events <- jobs.Event{Job: store.Job{ID: 9, Kind: "x", State: store.JobCanceled}}
	close(events)
	select {
	case <-done:
	case <-time.After(5 * time.Second):
		t.Fatal("WatchJobs endet nicht bei geschlossenem Kanal")
	}

	// Eine Prüfung mit anderem Präfix darf die Auftragsmeldung nicht schließen.
	svc.AddCheck(Check{Prefix: "disk.full:", Run: func(context.Context) ([]Finding, error) { return nil, nil }})
	svc.Sweep(ctx)

	keys, err := st.OpenNotificationKeys(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if len(keys) != 1 || keys[0] != "job.failed:7" {
		t.Fatalf("erwartet genau job.failed:7, bekommen %v", keys)
	}
}

func TestWatchJobsStopsOnContext(t *testing.T) {
	svc, _ := newSvc(t)
	ctx, cancel := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() { svc.WatchJobs(ctx, make(chan jobs.Event)); close(done) }()
	cancel()
	select {
	case <-done:
	case <-time.After(5 * time.Second):
		t.Fatal("WatchJobs endet nicht mit dem Kontext")
	}
}
