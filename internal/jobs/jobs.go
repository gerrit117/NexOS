// Package jobs führt Hintergrundaufträge aus und meldet Änderungen als Ereignisse.
package jobs

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"

	"github.com/gerrit117/nexos/internal/store"
)

// ErrUnknownKind: für diese Auftragsart ist keine Funktion angemeldet.
var ErrUnknownKind = errors.New("unbekannte auftragsart")

// Report meldet Fortschritt (0..100) und eine kurze Meldung.
type Report func(progress int, msg string)

// Func ist die Arbeit eines Auftrags. Sie muss ctx beachten (Abbruch).
type Func func(ctx context.Context, report Report) error

// Event beschreibt eine Änderung an einem Auftrag.
type Event struct {
	Job store.Job `json:"job"`
}

type Runner struct {
	st     *store.Store
	log    *slog.Logger
	mu     sync.Mutex
	funcs  map[string]Func
	cancel map[int64]context.CancelFunc
	subs   map[chan Event]struct{}
	queue  chan int64
	ctx    context.Context
	stop   context.CancelFunc
	wg     sync.WaitGroup
}

// New startet workers Worker (mindestens 1).
func New(st *store.Store, log *slog.Logger, workers int) *Runner {
	if workers < 1 {
		workers = 1
	}
	if log == nil {
		log = slog.Default()
	}
	ctx, stop := context.WithCancel(context.Background())
	r := &Runner{st: st, log: log, funcs: map[string]Func{}, cancel: map[int64]context.CancelFunc{},
		subs: map[chan Event]struct{}{}, queue: make(chan int64, 256), ctx: ctx, stop: stop}
	for i := 0; i < workers; i++ {
		r.wg.Add(1)
		go r.worker()
	}
	return r
}

// Register meldet eine Auftragsart an.
func (r *Runner) Register(kind string, f Func) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.funcs[kind] = f
}

// Submit legt einen Auftrag an und reiht ihn ein.
func (r *Runner) Submit(ctx context.Context, kind string, userID int64) (int64, error) {
	r.mu.Lock()
	_, ok := r.funcs[kind]
	r.mu.Unlock()
	if !ok {
		return 0, fmt.Errorf("%w: %s", ErrUnknownKind, kind)
	}
	id, err := r.st.CreateJob(ctx, kind, userID)
	if err != nil {
		return 0, err
	}
	r.emit(id)
	select {
	case r.queue <- id:
	default:
		r.st.FinishJob(context.Background(), id, store.JobFailed, "warteschlange voll")
		r.emit(id)
		return id, errors.New("warteschlange voll")
	}
	return id, nil
}

// Cancel bricht einen wartenden oder laufenden Auftrag ab.
func (r *Runner) Cancel(ctx context.Context, id int64) error {
	r.mu.Lock()
	c := r.cancel[id]
	r.mu.Unlock()
	if c != nil {
		c() // der Worker setzt den Zustand
		return nil
	}
	if err := r.st.FinishJob(ctx, id, store.JobCanceled, "abgebrochen"); err != nil {
		return err
	}
	r.emit(id)
	return nil
}

// Subscribe liefert einen Ereigniskanal; unsub beendet das Abo.
func (r *Runner) Subscribe() (<-chan Event, func()) {
	ch := make(chan Event, 32)
	r.mu.Lock()
	r.subs[ch] = struct{}{}
	r.mu.Unlock()
	return ch, func() {
		r.mu.Lock()
		if _, ok := r.subs[ch]; ok {
			delete(r.subs, ch)
			close(ch)
		}
		r.mu.Unlock()
	}
}

// Close bricht laufende Aufträge ab und wartet auf die Worker.
func (r *Runner) Close() {
	r.stop()
	r.wg.Wait()
}

func (r *Runner) emit(id int64) {
	j, err := r.st.JobByID(context.Background(), id)
	if err != nil {
		return
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	for ch := range r.subs {
		select {
		case ch <- Event{Job: *j}:
		default: // langsamer Zuhörer: Ereignis verwerfen
		}
	}
}

func (r *Runner) worker() {
	defer r.wg.Done()
	for {
		select {
		case <-r.ctx.Done():
			return
		case id := <-r.queue:
			r.run(id)
		}
	}
}

func (r *Runner) run(id int64) {
	bg := context.Background()
	if err := r.st.StartJob(bg, id); err != nil {
		return // inzwischen abgebrochen
	}
	j, err := r.st.JobByID(bg, id)
	if err != nil {
		return
	}
	r.mu.Lock()
	f := r.funcs[j.Kind]
	ctx, cancel := context.WithCancel(r.ctx)
	r.cancel[id] = cancel
	r.mu.Unlock()
	defer func() {
		r.mu.Lock()
		delete(r.cancel, id)
		r.mu.Unlock()
		cancel()
	}()
	r.emit(id)

	report := func(p int, msg string) {
		if r.st.JobProgress(bg, id, p, msg) == nil {
			r.emit(id)
		}
	}
	err = safe(ctx, f, report)
	state, msg := store.JobDone, ""
	switch {
	case ctx.Err() != nil:
		state, msg = store.JobCanceled, "abgebrochen"
	case err != nil:
		state, msg = store.JobFailed, err.Error()
		r.log.Warn("auftrag fehlgeschlagen", "id", id, "kind", j.Kind, "err", err)
	}
	r.st.FinishJob(bg, id, state, msg)
	r.emit(id)
}

// safe fängt Panics der Auftragsfunktion ab.
func safe(ctx context.Context, f Func, report Report) (err error) {
	defer func() {
		if p := recover(); p != nil {
			err = fmt.Errorf("interner fehler: %v", p)
		}
	}()
	return f(ctx, report)
}
