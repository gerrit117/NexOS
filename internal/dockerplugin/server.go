package dockerplugin

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// PermRead ist das Recht, das alle Lese-Endpunkte verlangen.
const PermRead = "docker.read"

const (
	defaultTail = 200
	minTail     = 1
	maxTail     = 1000
)

// Server beantwortet die Anfragen, die nexos-web an das Plugin weiterreicht.
// Den Headern X-Nexos-* wird nur vertraut, weil Listen nur Verbindungen
// von AllowedUID durchlässt (SO_PEERCRED, wie in ADR 0002).
type Server struct {
	Version    string
	Docker     *Client
	AllowedUID uint32
	Logf       func(format string, args ...any)
}

func (s *Server) logf(format string, args ...any) {
	if s.Logf != nil {
		s.Logf(format, args...)
		return
	}
	log.Printf(format, args...)
}

// peerListener trennt Verbindungen fremder Benutzer sofort und protokolliert sie.
type peerListener struct {
	net.Listener
	uid  uint32
	logf func(string, ...any)
}

func (l *peerListener) Accept() (net.Conn, error) {
	for {
		c, err := l.Listener.Accept()
		if err != nil {
			return nil, err
		}
		uid, err := peerUID(c)
		if err != nil {
			l.logf("verbindung abgelehnt: peer-uid nicht lesbar: %v", err)
			_ = c.Close()
			continue
		}
		if uid != l.uid {
			l.logf("verbindung abgelehnt: fremde uid %d (erwartet %d)", uid, l.uid)
			_ = c.Close()
			continue
		}
		return c, nil
	}
}

// Listen umhüllt den Listener mit der Peer-Prüfung.
func (s *Server) Listen(ln net.Listener) net.Listener {
	return &peerListener{Listener: ln, uid: s.AllowedUID, logf: s.logf}
}

// Serve bedient ln (mit Peer-Prüfung), bis ctx endet.
func (s *Server) Serve(ctx context.Context, ln net.Listener) error {
	srv := &http.Server{
		Handler:           s.Handler(),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       10 * time.Second,
		WriteTimeout:      30 * time.Second,
		MaxHeaderBytes:    16 << 10,
	}
	go func() {
		<-ctx.Done()
		sd, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = srv.Shutdown(sd)
	}()
	if err := srv.Serve(s.Listen(ln)); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

func hasPerm(header, want string) bool {
	for _, p := range strings.Split(header, ",") {
		if strings.TrimSpace(p) == want {
			return true
		}
	}
	return false
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeErr(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

// docError bildet Fehler des Docker-Clients auf verständliche Antworten ab.
func (s *Server) docError(w http.ResponseWriter, r *http.Request, err error) {
	switch {
	case errors.Is(err, ErrInvalidRef):
		writeErr(w, http.StatusBadRequest, "ungültige kennung")
	case errors.Is(err, ErrNotFound):
		writeErr(w, http.StatusNotFound, "nicht gefunden")
	case errors.Is(err, ErrDockerUnavailable):
		s.logf("docker nicht erreichbar: %v", err)
		writeErr(w, http.StatusServiceUnavailable, "Docker ist gerade nicht erreichbar")
	case errors.Is(err, ErrTimeout):
		writeErr(w, http.StatusGatewayTimeout, "Docker antwortet nicht rechtzeitig")
	case errors.Is(err, ErrTooLarge):
		writeErr(w, http.StatusBadGateway, "Die Antwort von Docker ist zu groß")
	default:
		s.logf("docker-fehler bei %s: %v", r.URL.Path, err)
		writeErr(w, http.StatusBadGateway, "Docker hat nicht wie erwartet geantwortet")
	}
}

// Handler liefert die Lese-Endpunkte.
func (s *Server) Handler() http.Handler {
	return http.HandlerFunc(s.serveHTTP)
}

func (s *Server) serveHTTP(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", http.MethodGet)
		writeErr(w, http.StatusMethodNotAllowed, "nur lesende Anfragen (GET) erlaubt")
		return
	}
	if !hasPerm(r.Header.Get("X-Nexos-Permissions"), PermRead) {
		s.logf("abgelehnt (403): benutzer %q ohne %s: %s", r.Header.Get("X-Nexos-Username"), PermRead, r.URL.Path)
		writeErr(w, http.StatusForbidden, "Dafür fehlt das Recht "+PermRead)
		return
	}
	ctx := r.Context()
	path := r.URL.Path
	q := r.URL.Query()

	// Nur logs hat einen erlaubten Abfrageparameter.
	parts := strings.Split(strings.TrimPrefix(path, "/"), "/")
	isLogs := len(parts) == 3 && parts[0] == "containers" && parts[2] == "logs"
	for k := range q {
		if !(isLogs && k == "tail") {
			writeErr(w, http.StatusBadRequest, "unbekannter parameter: "+strconv.Quote(k))
			return
		}
	}

	switch {
	case path == "/status":
		// Auch bei ausgefallener Engine bleibt das Plugin selbst erreichbar.
		info, err := s.Docker.Info(ctx)
		version := ""
		if err == nil {
			version = info.Version
		}
		writeJSON(w, http.StatusOK, map[string]any{
			"reachable":     err == nil,
			"engineVersion": version,
			"pluginVersion": s.Version,
			"socket":        s.Docker.socketPath(),
		})
	case path == "/info":
		s.reply(w, r)(s.Docker.Info(ctx))
	case path == "/containers":
		s.reply(w, r)(s.Docker.Containers(ctx))
	case path == "/images":
		s.reply(w, r)(s.Docker.Images(ctx))
	case path == "/networks":
		s.reply(w, r)(s.Docker.Networks(ctx))
	case path == "/disk":
		s.reply(w, r)(s.Docker.Disk(ctx))
	case path == "/volumes":
		s.reply(w, r)(s.Docker.Volumes(ctx))
	case len(parts) == 2 && parts[0] == "containers":
		if !ValidRef(parts[1]) {
			writeErr(w, http.StatusBadRequest, "ungültige kennung")
			return
		}
		s.reply(w, r)(s.Docker.Container(ctx, parts[1]))
	case len(parts) == 3 && parts[0] == "containers" && (parts[2] == "logs" || parts[2] == "stats"):
		if !ValidRef(parts[1]) {
			writeErr(w, http.StatusBadRequest, "ungültige kennung")
			return
		}
		if parts[2] == "stats" {
			s.reply(w, r)(s.Docker.Stats(ctx, parts[1]))
			return
		}
		tail := defaultTail
		if v, ok := q["tail"]; ok {
			n, err := strconv.Atoi(strings.Join(v, ""))
			if err != nil || len(v) != 1 || n < minTail || n > maxTail {
				writeErr(w, http.StatusBadRequest, "tail muss zwischen 1 und 1000 liegen")
				return
			}
			tail = n
		}
		s.reply(w, r)(s.Docker.Logs(ctx, parts[1], tail))
	default:
		writeErr(w, http.StatusNotFound, "nicht gefunden")
	}
}

// reply nimmt das Ergebnis einer Abfrage (Wert, Fehler) und schreibt die Antwort.
func (s *Server) reply(w http.ResponseWriter, r *http.Request) func(v any, err error) {
	return func(v any, err error) {
		if err != nil {
			s.docError(w, r, err)
			return
		}
		writeJSON(w, http.StatusOK, v)
	}
}
