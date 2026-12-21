// Package notify prüft im festen Takt, was nicht stimmt, und führt die Meldungen der
// Benachrichtigungszentrale (ADR 0003): auslösen, selbst schließen, Änderungen melden.
package notify

import (
	"context"
	"log/slog"
	"strings"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/store"
)

const (
	// Interval: Takt der Prüfungen (ADR 0003).
	Interval = 30 * time.Second
	// Retention: behobene und bestätigte Meldungen werden danach gelöscht.
	Retention = 90 * 24 * time.Hour
	// subBuffer: Puffer je Zuhörer. Läuft er voll, wird der Zuhörer getrennt und holt sich
	// beim Wiederverbinden den vollen Stand (nichts geht still verloren).
	subBuffer = 64
)

// Finding ist ein festgestelltes Problem, das gerade besteht.
type Finding struct {
	Renew                                                     bool // Neue Fehler seit der letzten Messung.
	Preserve                                                  bool // Bereits gemeldet oder aktuell keine verlässliche Messung.
	Key, Severity, Resource, Title, Diagnosis, Recommendation string
}

// Check liefert alle Probleme, die gerade bestehen. Schlüssel mit dem Präfix Prefix,
// die nicht mehr geliefert werden, gelten als behoben. Liefert Run einen Fehler,
// bleibt der Stand unverändert (Unwissen ist kein Beweis, dass das Problem weg ist).
type Check struct {
	Prefix string // nicht leer
	Run    func(ctx context.Context) ([]Finding, error)
}

// Event beschreibt eine Änderung an einer Meldung.
type Event struct {
	Notification store.Notification `json:"notification"`
}

// Service führt die Meldungen.
type Service struct {
	st  *store.Store
	log *slog.Logger

	// jobMu serialisiert das Anlegen von Auftragsmeldungen (WatchJobs und Abgleich).
	jobMu sync.Mutex

	mu     sync.Mutex
	checks []Check
	subs   map[int]chan Event
	next   int
	closed bool
}

// New legt den Dienst an.
func New(st *store.Store, log *slog.Logger) *Service {
	if log == nil {
		log = slog.Default()
	}
	return &Service{st: st, log: log, subs: map[int]chan Event{}}
}

// AddCheck meldet eine Prüfung an. Prüfungen ohne Präfix werden abgelehnt.
func (s *Service) AddCheck(c Check) {
	if c.Prefix == "" || c.Run == nil {
		return
	}
	s.mu.Lock()
	s.checks = append(s.checks, c)
	s.mu.Unlock()
}

// Subscribe liefert einen Kanal mit allen Änderungen. Der Kanal wird geschlossen, wenn der
// Dienst endet oder der Zuhörer zu langsam ist. unsub ist mehrfach aufrufbar.
func (s *Service) Subscribe() (<-chan Event, func()) {
	s.mu.Lock()
	defer s.mu.Unlock()
	ch := make(chan Event, subBuffer)
	if s.closed {
		close(ch)
		return ch, func() {}
	}
	id := s.next
	s.next++
	s.subs[id] = ch
	return ch, func() {
		s.mu.Lock()
		defer s.mu.Unlock()
		if c, ok := s.subs[id]; ok {
			delete(s.subs, id)
			close(c)
		}
	}
}

// CloseSubscribers beendet alle offenen Ereignisströme (beim Herunterfahren).
func (s *Service) CloseSubscribers() {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.closed = true
	for id, c := range s.subs {
		delete(s.subs, id)
		close(c)
	}
}

func (s *Service) publish(n *store.Notification) {
	if n == nil {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for id, c := range s.subs {
		select {
		case c <- Event{Notification: *n}:
		default:
			delete(s.subs, id) // zu langsam: trennen, der Client holt den Stand neu
			close(c)
		}
	}
}

// Raise meldet ein Problem. once: einmaliges Ereignis, das nicht von selbst verschwindet.
// Nur neue Meldungen und Änderungen des Schweregrads lösen ein Ereignis aus.
func (s *Service) Raise(ctx context.Context, f Finding, once bool) error {
	n, changed, err := s.st.RaiseNotification(ctx, store.NewNotification{
		Key: f.Key, Severity: f.Severity, Resource: f.Resource, Title: f.Title,
		Diagnosis: f.Diagnosis, Recommendation: f.Recommendation, Once: once, Renew: f.Renew,
	})
	if err != nil {
		return err
	}
	if changed {
		s.publish(n)
	}
	return nil
}

// Ack bestätigt eine Meldung und meldet die Änderung. Fehler wie im Store
// (ErrNotFound, ErrAlreadyAcked).
func (s *Service) Ack(ctx context.Context, id int64, by string) (*store.Notification, error) {
	n, err := s.st.AckNotification(ctx, id, by)
	if err != nil {
		return nil, err
	}
	s.publish(n)
	return n, nil
}

// Sweep gleicht zuerst die fehlgeschlagenen Aufträge ab, führt dann alle Prüfungen einmal aus,
// schließt verschwundene Probleme und räumt auf. Ein Lesefehler beim Abgleich wird nur
// protokolliert; der Dienst läuft weiter und versucht es im nächsten Takt erneut.
func (s *Service) Sweep(ctx context.Context) {
	if n, err := s.reconcileJobs(ctx, time.Now()); err != nil {
		if ctx.Err() == nil {
			s.log.Warn("abgleich der aufträge fehlgeschlagen", "fehler", err)
		}
	} else if n > 0 {
		s.log.Info("meldungen zu fehlgeschlagenen aufträgen nachgeholt", "anzahl", n)
	}

	s.mu.Lock()
	checks := append([]Check(nil), s.checks...)
	s.mu.Unlock()

	for _, c := range checks {
		findings, err := c.Run(ctx)
		if err != nil {
			s.log.Warn("prüfung fehlgeschlagen", "prefix", c.Prefix, "fehler", err)
			continue
		}
		seen := map[string]bool{}
		for _, f := range findings {
			seen[f.Key] = true
			if f.Preserve {
				continue
			}
			if err := s.Raise(ctx, f, false); err != nil {
				s.log.Warn("meldung nicht gespeichert", "key", f.Key, "fehler", err)
			}
		}
		open, err := s.st.OpenNotificationKeys(ctx)
		if err != nil {
			s.log.Warn("offene meldungen nicht lesbar", "fehler", err)
			continue
		}
		for _, k := range open {
			if !strings.HasPrefix(k, c.Prefix) || seen[k] {
				continue
			}
			n, err := s.st.ResolveNotification(ctx, k)
			if err != nil {
				s.log.Warn("meldung nicht geschlossen", "key", k, "fehler", err)
				continue
			}
			s.publish(n)
		}
	}
	if n, err := s.st.PurgeNotifications(ctx, time.Now().Add(-Retention)); err != nil {
		s.log.Warn("aufräumen fehlgeschlagen", "fehler", err)
	} else if n > 0 {
		s.log.Info("alte meldungen gelöscht", "anzahl", n)
	}
}

// Run prüft sofort und dann im festen Takt, bis ctx endet.
func (s *Service) Run(ctx context.Context) {
	s.Sweep(ctx)
	tick := time.NewTicker(Interval)
	defer tick.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-tick.C:
			s.Sweep(ctx)
		}
	}
}
