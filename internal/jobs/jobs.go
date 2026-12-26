// Package jobs führt Hintergrundaufträge aus und meldet Änderungen als Ereignisse.
package jobs

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/store"
)

var (
	// ErrUnknownKind: für diese Auftragsart ist keine Funktion angemeldet.
	ErrCopyPaused  = errors.New("Kopie pausiert")
	ErrUnknownKind = errors.New("unbekannte auftragsart")
	// ErrClosed: der Runner wurde beendet und nimmt keine Aufträge mehr an.
	ErrClosed = errors.New("auftragsverwaltung beendet")
	// ErrQueueFull: die Warteschlange ist voll; der Auftrag wurde als failed angelegt.
	ErrQueueFull = errors.New("warteschlange voll")
)

// Report meldet Fortschritt (0..100) und eine kurze Meldung.
type Report func(progress int, msg string)

// Func ist die Arbeit eines Auftrags. Sie muss ctx beachten (Abbruch).
type Func func(ctx context.Context, report Report) error

type task struct {
	id  int64
	run Func
}

// Event beschreibt eine Änderung an einem Auftrag.
type Event struct {
	Job store.Job `json:"job"`
}

// reportEvery: Mindestabstand zwischen zwei gespeicherten Fortschrittsmeldungen.
const reportEvery = 250 * time.Millisecond

// beforeStart ist ein Test-Haken zwischen Registrierung und StartJob.
var beforeStart func(id int64)

type Runner struct {
	st     *store.Store
	log    *slog.Logger
	mu     sync.Mutex
	emitMu sync.Mutex // Reihenfolge der Ereignisse bewahren
	closed bool
	// subsClosed: keine neuen Abos mehr (Herunterfahren)
	subsClosed bool
	funcs      map[string]Func
	cancel     map[int64]context.CancelFunc
	subs       map[chan Event]struct{}
	queue      chan task
	ctx        context.Context
	stop       context.CancelFunc
	wg         sync.WaitGroup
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
		subs: map[chan Event]struct{}{}, queue: make(chan task, 256), ctx: ctx, stop: stop}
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
// Bei ErrQueueFull wird die ID des (als failed angelegten) Auftrags mitgeliefert.
func (r *Runner) Submit(ctx context.Context, kind string, userID int64) (int64, error) {
	r.mu.Lock()
	f := r.funcs[kind]
	r.mu.Unlock()
	return r.SubmitFunc(ctx, kind, userID, f)
}

// SubmitFunc bindet die Arbeit an genau diesen Auftrag. Die Parameter bleiben im Speicher.
func (r *Runner) SubmitFunc(ctx context.Context, kind string, userID int64, f Func) (int64, error) {
	r.mu.Lock()
	closed := r.closed
	r.mu.Unlock()
	if closed {
		return 0, ErrClosed
	}
	if f == nil {
		return 0, fmt.Errorf("%w: %s", ErrUnknownKind, kind)
	}
	id, err := r.st.CreateJob(ctx, kind, userID)
	if err != nil {
		return 0, err
	}
	r.mu.Lock()
	switch {
	case r.closed:
		r.mu.Unlock()
		r.finish(id, store.JobFailed, "beim herunterfahren verworfen")
		return 0, ErrClosed
	default:
		select {
		case r.queue <- task{id, f}:
			r.mu.Unlock()
		default:
			r.mu.Unlock()
			r.finish(id, store.JobFailed, "warteschlange voll")
			return id, ErrQueueFull
		}
	}
	r.emit(id)
	return id, nil
}

// Cancel bricht einen wartenden oder laufenden Auftrag ab.
// Ist der Auftrag beim Worker registriert, setzt nur der Worker den Endzustand.
func (r *Runner) Cancel(ctx context.Context, id int64) error {
	r.mu.Lock()
	c := r.cancel[id]
	r.mu.Unlock()
	if c != nil {
		c()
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
	if r.subsClosed {
		close(ch)
	} else {
		r.subs[ch] = struct{}{}
	}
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

// CloseSubscribers schließt alle Ereigniskanäle (Herunterfahren): offene
// Ereignisströme enden, ohne andere laufende Anfragen abzubrechen.
// Danach liefert Subscribe sofort einen geschlossenen Kanal.
func (r *Runner) CloseSubscribers() {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.subsClosed = true
	for ch := range r.subs {
		delete(r.subs, ch)
		close(ch)
	}
}

// Close nimmt keine Aufträge mehr an, bricht laufende ab, wartet auf die Worker
// und markiert noch wartende Aufträge als verworfen.
func (r *Runner) Close() {
	r.mu.Lock()
	if r.closed {
		r.mu.Unlock()
		return
	}
	r.closed = true
	r.mu.Unlock()
	r.stop()
	r.wg.Wait()
	for {
		select {
		case t := <-r.queue:
			if r.st.ParkCopy(context.Background(), t.id, "Unterbrochen") == nil {
				r.emit(t.id)
				continue
			}
			r.finish(t.id, store.JobFailed, "beim herunterfahren verworfen")
		default:
			return
		}
	}
}

// finish schreibt einen Endzustand, protokolliert Fehler und meldet das Ereignis.
func (r *Runner) finish(id int64, state, msg string) {
	if err := r.st.FinishJob(context.Background(), id, state, msg); err != nil && !errors.Is(err, store.ErrNotFound) {
		r.log.Error("endzustand nicht gespeichert", "id", id, "state", state, "err", err)
	}
	r.emit(id)
}

func (r *Runner) emit(id int64) {
	// Lesen und Senden unter emitMu: Ereignisse für denselben Auftrag überholen sich nicht.
	r.emitMu.Lock()
	defer r.emitMu.Unlock()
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
		case t := <-r.queue:
			r.run(t.id, t.run)
		}
	}
}

func (r *Runner) run(id int64, f Func) {
	bg := context.Background()

	// Erst abbrechbar machen, dann starten: ein Abbruch kann nicht mehr verloren gehen.
	ctx, cancel := context.WithCancel(r.ctx)
	r.mu.Lock()
	r.cancel[id] = cancel
	r.mu.Unlock()
	defer func() {
		r.mu.Lock()
		delete(r.cancel, id)
		r.mu.Unlock()
		cancel()
	}()

	if beforeStart != nil {
		beforeStart(id)
	}
	if err := r.st.StartJob(bg, id); err != nil {
		return // schon beendet (z. B. abgebrochen, während er wartete)
	}
	j, err := r.st.JobByID(bg, id)
	if err != nil {
		r.finish(id, store.JobFailed, "auftrag nicht lesbar")
		return
	}
	if ctx.Err() != nil {
		if j.Resumable {
			_ = r.st.ParkCopy(bg, id, "Unterbrochen")
			r.emit(id)
			return
		}
		r.finishCtx(id, ctx, false, nil)
		return
	}
	r.emit(id)

	// Drosselung: schnelle Aufträge dürfen nicht für jede Meldung schreiben und senden.
	// Zwischenstände dazwischen entfallen; der Endzustand kommt immer über finish.
	var rmu sync.Mutex
	var lastReport time.Time
	report := func(p int, msg string) {
		rmu.Lock()
		skip := !j.Resumable && p < 100 && time.Since(lastReport) < reportEvery
		if !skip {
			lastReport = time.Now()
		}
		rmu.Unlock()
		if skip {
			return
		}
		if r.st.JobProgress(bg, id, p, msg) == nil {
			r.emit(id)
		}
	}
	err = safe(ctx, f, report)
	if j.Resumable {
		// Copy work records its final result before acknowledging the broker.
		if err != nil {
			msg := "Unterbrochen"
			if errors.Is(err, ErrCopyPaused) {
				msg = ""
			} else if ctx.Err() == nil {
				msg = err.Error()
			}
			_ = r.st.ParkCopy(bg, id, msg)
		}
		r.emit(id)
		return
	}
	if err != nil && ctx.Err() == nil {
		r.log.Warn("auftrag fehlgeschlagen", "id", id, "kind", j.Kind, "err", err)
	}
	r.finishCtx(id, ctx, true, err)
}

// finishCtx wählt den Endzustand. ran=true: die Arbeit lief und lieferte err.
// Erfolgreich beendete Arbeit bleibt done, auch wenn danach abgebrochen wurde.
func (r *Runner) finishCtx(id int64, ctx context.Context, ran bool, err error) {
	switch {
	case ran && err == nil:
		r.finish(id, store.JobDone, "")
	case r.ctx.Err() != nil:
		r.finish(id, store.JobFailed, "Durch Herunterfahren unterbrochen")
	case ctx.Err() != nil:
		r.finish(id, store.JobCanceled, "abgebrochen")
	default:
		r.finish(id, store.JobFailed, err.Error())
	}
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

// QueueCopy keeps the original job ID on resume. A worker only owns it until
// the next pause. The transition also prevents concurrent resume requests.
func (r *Runner) QueueCopy(ctx context.Context, id int64, f Func) error {
	return r.ResolveCopy(ctx, id, f, nil, nil)
}
func (r *Runner) ResolveCopy(ctx context.Context, id int64, f Func, previous, updated []byte) error {
	r.mu.Lock()
	if r.closed {
		r.mu.Unlock()
		return ErrClosed
	}
	if len(r.queue) == cap(r.queue) {
		r.mu.Unlock()
		return ErrQueueFull
	}
	var e error
	if updated != nil {
		e = r.st.ResolveCopy(ctx, id, previous, updated)
	} else {
		e = r.st.CopyState(ctx, id, store.JobPaused, store.JobQueued, "")
	}
	if e != nil {
		r.mu.Unlock()
		return e
	}
	r.queue <- task{id, f}
	r.mu.Unlock()
	r.emit(id)
	return nil
}
func (r *Runner) Changed(id int64) { r.emit(id) }
