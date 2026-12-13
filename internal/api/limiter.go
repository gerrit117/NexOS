package api

import (
	"sync"
	"time"
)

// limiter sperrt nach zu vielen Fehlversuchen kurzzeitig weitere Versuche.
type limiter struct {
	mu      sync.Mutex
	entries map[string]*limitEntry
	max     int
	lock    time.Duration
}

type limitEntry struct {
	fails int
	until time.Time
	last  time.Time
}

func newLimiter() *limiter {
	return &limiter{entries: map[string]*limitEntry{}, max: 5, lock: time.Minute}
}

func (l *limiter) allow(key string) bool { return l.allowN(key, l.max) }

func (l *limiter) allowN(key string, max int) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	e := l.entries[key]
	if e == nil {
		return true
	}
	now := time.Now()
	if now.Sub(e.last) > 15*time.Minute {
		delete(l.entries, key)
		return true
	}
	if e.fails >= max {
		if e.until.IsZero() {
			e.until = now.Add(l.lock)
		}
		if now.Before(e.until) {
			return false
		}
		e.fails, e.until = 0, time.Time{}
	}
	return true
}

func (l *limiter) fail(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	e := l.entries[key]
	if e == nil {
		e = &limitEntry{}
		l.entries[key] = e
	}
	e.fails++
	e.last = time.Now()
}

func (l *limiter) reset(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.entries, key)
}
