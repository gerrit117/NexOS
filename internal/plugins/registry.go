package plugins

import (
	"context"
	"errors"
	"fmt"
	"io/fs"
	"log/slog"
	"os"
	"sort"
	"strings"
	"sync"
	"time"
	"unicode/utf8"

	"github.com/gerrit117/nexos/internal/rbac"
)

// Zustände eines Plugins. Die Werte sind Teil der Schnittstelle zur Oberfläche.
type State string

const (
	StateActive       State = "aktiv"
	StateDisabled     State = "deaktiviert"
	StateError        State = "fehler"
	StateIncompatible State = "inkompatibel"
)

// verified ist die feste Liste der offiziellen Plugins. Sie sind nach der Installation
// standardmäßig aktiv. Später soll die Herkunft über das signierte Repository geprüft
// werden (ADR 0005 und 0009); bis dahin entscheidet allein der Name.
var verified = map[string]bool{"docker": true, "proxy": true}

// IsVerified sagt, ob ein Name zu einem offiziellen Plugin gehört.
func IsVerified(name string) bool { return verified[name] }

var (
	// ErrNotFound: Es gibt kein Plugin dieses Namens.
	ErrNotFound = errors.New("plugin nicht gefunden")
	// ErrNotLoadable: Das Plugin ist fehlerhaft oder inkompatibel und lässt sich nicht aktivieren.
	ErrNotLoadable = errors.New("plugin ist nicht ladbar")
	// ErrClosed: Die Registry ist geschlossen (Herunterfahren); sie trägt nichts mehr ein.
	ErrClosed = errors.New("plugin-verwaltung ist geschlossen")
)

// StateStore speichert die Aktivierung (siehe internal/store).
type StateStore interface {
	PluginStates(ctx context.Context) (map[string]bool, error)
	SetPluginEnabled(ctx context.Context, name string, enabled bool) error
}

// Plugin ist ein erkanntes Plugin mit Zustand. Die JSON-Form ist die Antwort von GET /api/v1/plugins.
type Plugin struct {
	Name        string       `json:"name"`
	Title       string       `json:"title"`
	Version     string       `json:"version"`
	APIVersion  int          `json:"apiVersion"`
	Verified    bool         `json:"verified"`
	State       State        `json:"state"`
	Message     string       `json:"message"`
	Permissions []Permission `json:"permissions"`
	UI          *UI          `json:"ui"` // nur bei Zustand aktiv gefüllt
	Socket      string       `json:"-"`
}

func (p *Plugin) clone() Plugin {
	c := *p
	c.Permissions = append([]Permission{}, p.Permissions...)
	if p.UI != nil {
		u := *p.UI
		u.Nav = append([]NavItem{}, p.UI.Nav...)
		if p.UI.Settings != nil {
			s := *p.UI.Settings
			u.Settings = &s
		}
		c.UI = &u
	}
	return c
}

// Config richtet die Registry ein. Nur Dir und Store sind nötig.
type Config struct {
	Dir          string // leer = DefaultDir
	SocketPrefix string // leer = DefaultSocketPrefix; Tests setzen ein eigenes Verzeichnis
	Store        StateStore
	Log          *slog.Logger
	Timeout      time.Duration // Zeitlimit je Weiterleitung; 0 = 30 s
	MaxResponse  int64         // größte Antwort in Bytes; 0 = 8 MiB
	Recheck      time.Duration // Prüfabstand bei Ereignisströmen; 0 = 25 s
	// Obergrenzen für gleichzeitig offene Ereignisströme (text/event-stream).
	MaxStreams          int // insgesamt; 0 = 64
	MaxStreamsPerPlugin int // je Plugin; 0 = 8
}

// Registry kennt alle Plugins und deren Zustand. Sie ist für gleichzeitigen Zugriff sicher.
type Registry struct {
	dir          string
	prefix       string
	store        StateStore
	log          *slog.Logger
	timeout      time.Duration
	maxResp      int64
	recheck      time.Duration
	streamMu     sync.Mutex     // schützt die drei Felder darunter
	streams      map[string]int // offene Ereignisströme je Plugin
	streamTotal  int
	maxStreams   int
	maxPerPlugin int
	opMu         sync.Mutex // serialisiert Scan, Aktivieren und Deaktivieren
	closed       bool       // nach Close; nur unter opMu gelesen und geschrieben
	mu           sync.RWMutex
	items        map[string]*Plugin
}

func New(cfg Config) *Registry {
	r := &Registry{
		dir: cfg.Dir, prefix: cfg.SocketPrefix, store: cfg.Store, log: cfg.Log,
		timeout: cfg.Timeout, maxResp: cfg.MaxResponse, recheck: cfg.Recheck,
		items: map[string]*Plugin{},
	}
	if r.dir == "" {
		r.dir = DefaultDir
	}
	if r.prefix == "" {
		r.prefix = DefaultSocketPrefix
	}
	if !strings.HasSuffix(r.prefix, "/") {
		r.prefix += "/"
	}
	if r.log == nil {
		r.log = slog.Default()
	}
	if r.timeout <= 0 {
		r.timeout = forwardTimeout
	}
	if r.maxResp <= 0 {
		r.maxResp = maxResponseBytes
	}
	if r.recheck <= 0 {
		r.recheck = streamRecheck
	}
	r.streams = map[string]int{}
	r.maxStreams, r.maxPerPlugin = cfg.MaxStreams, cfg.MaxStreamsPerPlugin
	if r.maxStreams <= 0 {
		r.maxStreams = maxStreamsTotal
	}
	if r.maxPerPlugin <= 0 {
		r.maxPerPlugin = maxStreamsPerPlugin
	}
	return r
}

// Dir ist das Verzeichnis mit den Plugin-Ordnern.
func (r *Registry) Dir() string { return r.dir }

// Scan liest das Plugin-Verzeichnis und die gespeicherte Aktivierung neu ein und
// gleicht die Rechte im Rollenmodell ab. Ordner ohne Manifest werden ignoriert.
func (r *Registry) Scan(ctx context.Context) error {
	r.opMu.Lock()
	defer r.opMu.Unlock()
	return r.scanLocked(ctx)
}

func (r *Registry) scanLocked(ctx context.Context) error {
	if r.closed {
		return ErrClosed
	}
	states, err := r.store.PluginStates(ctx)
	if err != nil {
		return fmt.Errorf("plugin-zustand lesen: %w", err)
	}
	entries, err := os.ReadDir(r.dir)
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		return fmt.Errorf("plugin-verzeichnis lesen: %w", err)
	}
	next := map[string]*Plugin{}
	for _, e := range entries {
		if !e.IsDir() {
			continue
		}
		name := e.Name()
		if !nameRe.MatchString(name) {
			r.log.Warn("plugin-ordner mit ungültigem namen ignoriert", "ordner", name)
			continue
		}
		if p := r.load(name, states); p != nil {
			next[name] = p
		}
	}
	r.mu.Lock()
	old := r.items
	r.items = next
	r.mu.Unlock()
	for name := range old {
		if _, ok := next[name]; !ok {
			rbac.RemovePlugin(name)
			r.log.Info("plugin nicht mehr vorhanden", "plugin", name)
		}
	}
	for _, p := range next {
		if o, ok := old[p.Name]; !ok || o.State != p.State || o.Message != p.Message {
			r.log.Info("plugin erkannt", "plugin", p.Name, "zustand", string(p.State), "meldung", p.Message)
		}
	}
	return nil
}

// maxMessage ist die Obergrenze der Meldung in GET /api/v1/plugins (in Zeichen).
const maxMessage = 300

// clean entfernt Steuerzeichen und kürzt auf höchstens max Zeichen. Es dient für alles, was
// aus einem ungeprüften Manifest stammt und bei jedem Betrachter landet.
func clean(s string, max int) string {
	out := make([]rune, 0, max)
	for _, c := range s {
		if unsafeRune(c) || c == utf8.RuneError {
			continue
		}
		if len(out) == max {
			break
		}
		out = append(out, c)
	}
	return string(out)
}

func shorten(s, fallback string) string {
	if s = clean(s, 64); s != "" {
		return s
	}
	return fallback
}

// load liest ein Plugin und trägt bei Zustand aktiv seine Rechte ein. Ohne Manifest: nil.
func (r *Registry) load(name string, states map[string]bool) *Plugin {
	m, err := ReadManifest(r.dir, name, r.prefix)
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	p := &Plugin{Name: name, Title: name, Verified: verified[name], Permissions: []Permission{}}
	fail := func(st State, msg string) *Plugin {
		rbac.RemovePlugin(name)
		p.State, p.Message = st, clean(msg, maxMessage)
		return p
	}
	var inc *IncompatibleError
	switch {
	case errors.As(err, &inc):
		p.APIVersion = m.APIVersion
		p.Title, p.Version = shorten(m.Title, name), shorten(m.Version, "")
		return fail(StateIncompatible, err.Error())
	case err != nil:
		return fail(StateError, err.Error())
	}

	p.Title, p.Version, p.APIVersion, p.Socket = m.Title, m.Version, m.APIVersion, m.Socket
	p.Permissions = append(p.Permissions, m.Permissions...)

	enabled, stored := states[name]
	if !stored {
		enabled = p.Verified
	}
	if !enabled {
		if !stored {
			return fail(StateDisabled, "nicht verifiziert, deshalb standardmäßig deaktiviert")
		}
		return fail(StateDisabled, "")
	}

	perms := make([]rbac.Perm, 0, len(m.Permissions))
	for _, pm := range m.Permissions {
		perms = append(perms, rbac.Perm{ID: pm.ID, Label: pm.Title, Description: "Recht des Plugins " + m.Title + "."})
	}
	if err := rbac.SetPlugin(name, perms); err != nil {
		return fail(StateError, "rechte nicht registrierbar: "+err.Error())
	}
	p.State = StateActive
	if m.UI != nil {
		u := *m.UI
		u.Nav = append([]NavItem{}, m.UI.Nav...)
		if m.UI.Settings != nil {
			s := *m.UI.Settings
			u.Settings = &s
		}
		p.UI = &u
	}
	return p
}

// SetEnabled speichert die Entscheidung des Administrators und wendet sie sofort an.
// Fehlerhafte oder inkompatible Plugins lassen sich nicht aktivieren (ErrNotLoadable).
func (r *Registry) SetEnabled(ctx context.Context, name string, on bool) (Plugin, error) {
	r.opMu.Lock()
	defer r.opMu.Unlock()
	if r.closed {
		return Plugin{}, ErrClosed
	}
	r.mu.RLock()
	cur, ok := r.items[name]
	r.mu.RUnlock()
	if !ok {
		return Plugin{}, ErrNotFound
	}
	if on && (cur.State == StateError || cur.State == StateIncompatible) {
		return Plugin{}, fmt.Errorf("%w: %s", ErrNotLoadable, cur.Message)
	}
	if err := r.store.SetPluginEnabled(ctx, name, on); err != nil {
		return Plugin{}, fmt.Errorf("zustand speichern: %w", err)
	}
	if err := r.scanLocked(ctx); err != nil {
		return Plugin{}, err
	}
	p, ok := r.Get(name)
	if !ok {
		return Plugin{}, ErrNotFound
	}
	if on && p.State != StateActive {
		return Plugin{}, fmt.Errorf("%w: %s", ErrNotLoadable, p.Message)
	}
	return p, nil
}

// List liefert alle Plugins nach Namen sortiert (nie nil).
func (r *Registry) List() []Plugin {
	r.mu.RLock()
	defer r.mu.RUnlock()
	out := make([]Plugin, 0, len(r.items))
	for _, p := range r.items {
		out = append(out, p.clone())
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out
}

// Get liefert ein Plugin in jedem Zustand.
func (r *Registry) Get(name string) (Plugin, bool) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	p, ok := r.items[name]
	if !ok {
		return Plugin{}, false
	}
	return p.clone(), true
}

// Active liefert ein Plugin nur im Zustand aktiv.
func (r *Registry) Active(name string) (Plugin, bool) {
	p, ok := r.Get(name)
	if !ok || p.State != StateActive {
		return Plugin{}, false
	}
	return p, true
}

// Close nimmt die Rechte aller Plugins wieder aus dem Rollenmodell (Ende, Tests).
func (r *Registry) Close() {
	r.opMu.Lock()
	defer r.opMu.Unlock()
	r.closed = true
	r.mu.Lock()
	defer r.mu.Unlock()
	for name := range r.items {
		rbac.RemovePlugin(name)
	}
	r.items = map[string]*Plugin{}
}
