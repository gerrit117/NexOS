package plugins

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net"
	"net/http"
	"net/http/httputil"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const (
	forwardTimeout   = 30 * time.Second
	maxResponseBytes = 8 << 20
	maxRequestBytes  = 8 << 20
	streamRecheck    = 25 * time.Second
	// Standardgrenzen für gleichzeitig offene Ereignisströme.
	maxStreamsTotal     = 64
	maxStreamsPerPlugin = 8
)

var (
	errTimeout  = errors.New("zeitlimit überschritten")
	errRevoked  = errors.New("sitzung oder recht beendet")
	errTooLarge = errors.New("antwort zu groß")

	errBadLocation    = errors.New("location des plugins liegt außerhalb seines namensraums")
	errTooManyStreams = errors.New("zu viele offene ereignisströme")
)

// Forwarding beschreibt eine Weiterleitung. Der Aufrufer hat Sitzung, Recht und CSRF-Schutz
// schon geprüft; Forward reicht nur noch durch und entfernt dabei alles, was dem Plugin
// nicht gehören darf.
type Forwarding struct {
	UserID      int64
	Username    string
	Permissions []string // nur Rechte im Namensraum des Plugins
	Rest        string   // Pfad ohne Präfix, beginnt mit "/"
	EscapedRest string   // dieselbe Angabe in der Schreibweise der Anfrage
	// Prefix ist der Pfad des Plugins im Kern, z. B. "/api/v1/plugins/beispiel". Eine Location
	// des Plugins darf nur ein Pfad im eigenen Namensraum sein; Forward setzt Prefix davor.
	Prefix string
	// StillValid wird bei Ereignisströmen regelmäßig gefragt; false beendet den Strom.
	StillValid func() bool
}

func writeErr(w http.ResponseWriter, code int, msg string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(map[string]string{"error": msg})
}

func isStream(contentType string) bool {
	return strings.HasPrefix(strings.ToLower(strings.TrimSpace(contentType)), "text/event-stream")
}

// limitedBody liefert höchstens left Bytes und meldet danach errTooLarge, falls noch mehr kommt.
type limitedBody struct {
	rc   io.ReadCloser
	left int64
}

func (b *limitedBody) Read(p []byte) (int, error) {
	if b.left <= 0 {
		var one [1]byte
		n, err := b.rc.Read(one[:])
		if n > 0 {
			return 0, errTooLarge
		}
		return 0, err
	}
	if int64(len(p)) > b.left {
		p = p[:b.left]
	}
	n, err := b.rc.Read(p)
	b.left -= int64(n)
	return n, err
}

func (b *limitedBody) Close() error { return b.rc.Close() }

// Forward reicht die Anfrage an den Unix-Socket des Plugins weiter.
//   - Eingehende X-Nexos-*-Header, Cookie und Authorization werden entfernt; das Plugin
//     bekommt nie ein Sitzungstoken. Danach setzt Forward Benutzer und Rechte selbst.
//   - Antworten sind auf 8 MiB und 30 s begrenzt. Ereignisströme (text/event-stream)
//     werden nicht gepuffert und haben weder Größen- noch Zeitlimit; sie enden, sobald
//     StillValid false meldet oder der Browser die Verbindung schließt.
//   - Set-Cookie aus der Antwort wird verworfen: Ein Plugin darf keine Cookies setzen.
//     Refresh wird ebenfalls verworfen ("0;url=..." würde fremde Adressen öffnen). Dasselbe
//     gilt für Access-Control-*, Link, Content-Location, Clear-Site-Data,
//     Strict-Transport-Security und Server-Timing (droppedResponseHeaders).
//   - Location muss ein Pfad mit genau einem führenden "/" sein, ohne Host, Schema,
//     Backslash, Steuerzeichen und Punktsegmente; Forward setzt Forwarding.Prefix davor.
//     Alles andere (und mehrere oder leere Location-Header) beantwortet der Kern mit 502.
//   - Gleichzeitig offene Ereignisströme sind je Plugin und insgesamt begrenzt
//     (Standard 8 und 64); darüber antwortet der Kern mit 429.
func (r *Registry) Forward(w http.ResponseWriter, req *http.Request, p Plugin, f Forwarding) {
	if req.Header.Get("Upgrade") != "" {
		writeErr(w, http.StatusBadRequest, "verbindungs-upgrades werden nicht weitergereicht")
		return
	}
	ctx, cancel := context.WithCancelCause(req.Context())
	defer cancel(nil)
	timer := time.AfterFunc(r.timeout, func() { cancel(errTimeout) })
	defer timer.Stop()
	done := make(chan struct{})
	defer close(done)

	out := req.WithContext(ctx)
	out.Body = http.MaxBytesReader(w, req.Body, maxRequestBytes)

	socket := p.Socket
	userID := strconv.FormatInt(f.UserID, 10)
	perms := strings.Join(f.Permissions, ",")

	held := false // dieser Aufruf hält einen Platz für einen Ereignisstrom
	defer func() {
		if held {
			r.releaseStream(p.Name)
		}
	}()

	rp := &httputil.ReverseProxy{
		Rewrite: func(pr *httputil.ProxyRequest) {
			o := pr.Out
			o.URL.Scheme = "http"
			o.URL.Host = "plugin"
			o.URL.Path = f.Rest
			o.URL.RawPath = f.EscapedRest
			o.Host = "plugin"
			for k := range o.Header {
				l := strings.ToLower(k)
				if strings.HasPrefix(l, "x-nexos") || strings.HasPrefix(l, "x_nexos") {
					delete(o.Header, k)
				}
			}
			o.Header.Del("Cookie")
			o.Header.Del("Authorization")
			o.Header.Del("Proxy-Authorization")
			o.Header.Set("X-Nexos-User-Id", userID)
			o.Header.Set("X-Nexos-Username", f.Username)
			o.Header.Set("X-Nexos-Permissions", perms)
		},
		Transport: &http.Transport{
			DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
				var d net.Dialer
				return d.DialContext(ctx, "unix", socket)
			},
			DisableKeepAlives:  true,
			DisableCompression: true,
		},
		FlushInterval: -1,
		ModifyResponse: func(resp *http.Response) error {
			dropResponseHeaders(resp.Header)
			if vals := resp.Header.Values("Location"); len(vals) > 0 {
				loc, ok := rewriteLocation(f.Prefix, vals[0])
				if !ok || len(vals) > 1 {
					return errBadLocation
				}
				resp.Header.Set("Location", loc)
			}
			// Die Antwort läuft im Ursprung von NexOS. Was das Plugin an Sicherheitsheadern
			// mitgibt, zählt nicht: Der Kern setzt sie selbst, damit eine Seite des Plugins
			// keine Skripte ausführt.
			resp.Header.Set("X-Content-Type-Options", "nosniff")
			resp.Header.Set("Content-Security-Policy", "default-src 'none'; sandbox")
			if isStream(resp.Header.Get("Content-Type")) {
				if !r.acquireStream(p.Name) {
					return errTooManyStreams
				}
				held = true
				timer.Stop()
				// Der Schreib-Timeout des Servers (60 s) gilt für den offenen Strom nicht.
				_ = http.NewResponseController(w).SetWriteDeadline(time.Time{})
				if f.StillValid != nil {
					go r.watch(ctx, cancel, done, f.StillValid)
				}
				return nil
			}
			if resp.ContentLength > r.maxResp {
				return errTooLarge
			}
			resp.Body = &limitedBody{rc: resp.Body, left: r.maxResp}
			return nil
		},
		ErrorHandler: func(w http.ResponseWriter, _ *http.Request, err error) {
			var tooBig *http.MaxBytesError
			var op *net.OpError
			cause := context.Cause(ctx)
			switch {
			case errors.As(err, &tooBig):
				writeErr(w, http.StatusRequestEntityTooLarge, "anfrage ist zu groß")
			case errors.Is(cause, errTimeout):
				writeErr(w, http.StatusGatewayTimeout, "das plugin hat nicht rechtzeitig geantwortet")
			case errors.Is(cause, errRevoked):
				writeErr(w, http.StatusUnauthorized, "sitzung oder berechtigung beendet")
			case errors.Is(err, errBadLocation):
				writeErr(w, http.StatusBadGateway, "die weiterleitung des plugins ist ungültig")
			case errors.Is(err, errTooManyStreams):
				writeErr(w, http.StatusTooManyRequests, "zu viele offene ereignisströme")
			case errors.Is(err, errTooLarge):
				writeErr(w, http.StatusBadGateway, "die antwort des plugins ist zu groß")
			case errors.Is(err, context.Canceled):
				return // Browser hat die Verbindung geschlossen
			case errors.As(err, &op) && op.Op == "dial":
				writeErr(w, http.StatusServiceUnavailable, "das plugin ist nicht erreichbar")
			default:
				writeErr(w, http.StatusBadGateway, "fehler bei der verbindung zum plugin")
			}
			r.log.Warn("weiterleitung an plugin fehlgeschlagen", "plugin", p.Name, "err", err)
		},
		ErrorLog: slog.NewLogLogger(r.log.Handler(), slog.LevelWarn),
	}
	rp.ServeHTTP(w, out)
}

// droppedResponseHeaders sind Antwort-Header, die der Kern nie weitergibt. Sperrliste, keine
// Allowlist: Alles andere reicht er durch. Dazu kommt jeder Header mit dem Präfix
// "Access-Control-": Ein Plugin darf keine Regeln für fremde Ursprünge (CORS) setzen.
var droppedResponseHeaders = []string{
	"Set-Cookie", "Refresh", "Link", "Content-Location", "Clear-Site-Data",
	"Strict-Transport-Security", "Server-Timing",
}

func dropResponseHeaders(h http.Header) {
	for _, k := range droppedResponseHeaders {
		h.Del(k)
	}
	for k := range h {
		if strings.HasPrefix(strings.ToLower(k), "access-control-") {
			delete(h, k)
		}
	}
}

// rewriteLocation prüft die Location einer Plugin-Antwort und setzt das Präfix des Plugins davor.
// Erlaubt ist nur ein Pfad mit genau einem führenden "/": kein Schema, kein Host, keine
// Benutzerangabe, kein Backslash (Browser lesen ihn als "/"), keine Steuerzeichen und keine
// Punktsegmente, auch nicht kodiert. Ohne Präfix wird alles abgelehnt.
func rewriteLocation(prefix, loc string) (string, bool) {
	prefix = strings.TrimSuffix(prefix, "/")
	if prefix == "" || !strings.HasPrefix(loc, "/") || strings.HasPrefix(loc, "//") || strings.Contains(loc, "\\") {
		return "", false
	}
	for _, c := range loc {
		if c < 0x20 || c == 0x7f {
			return "", false
		}
	}
	u, err := url.Parse(loc)
	if err != nil || u.Scheme != "" || u.Host != "" || u.User != nil {
		return "", false
	}
	for _, seg := range strings.Split(u.Path, "/") {
		if seg == "." || seg == ".." {
			return "", false
		}
	}
	return prefix + loc, true
}

// acquireStream reserviert einen Platz für einen Ereignisstrom; false, wenn die Grenze je Plugin
// oder insgesamt erreicht ist.
func (r *Registry) acquireStream(name string) bool {
	r.streamMu.Lock()
	defer r.streamMu.Unlock()
	if r.streamTotal >= r.maxStreams || r.streams[name] >= r.maxPerPlugin {
		return false
	}
	r.streamTotal++
	r.streams[name]++
	return true
}

func (r *Registry) releaseStream(name string) {
	r.streamMu.Lock()
	defer r.streamMu.Unlock()
	r.streamTotal--
	if r.streams[name]--; r.streams[name] <= 0 {
		delete(r.streams, name)
	}
}

// watch prüft bei Ereignisströmen regelmäßig Sitzung und Recht, wie der Auftragsstrom.
func (r *Registry) watch(ctx context.Context, cancel context.CancelCauseFunc, done <-chan struct{}, valid func() bool) {
	t := time.NewTicker(r.recheck)
	defer t.Stop()
	for {
		select {
		case <-done:
			return
		case <-ctx.Done():
			return
		case <-t.C:
			if !valid() {
				cancel(errRevoked)
				return
			}
		}
	}
}
