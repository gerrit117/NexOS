// Package dockerplugin ist der Dienst hinter dem Docker-Plugin von NexOS
// (docs/adr/0009-erweiterungen-und-plugin-schnittstelle.md, Schritt 1: nur lesend).
// Er liest aus der Docker-Engine-API und verändert nichts. Der Zugriff über die
// Gruppe docker ist root-gleich (ADR 0002): Deshalb sendet dieser Client
// ausschließlich GET-Anfragen und nur an eine feste Liste von Pfaden.
package dockerplugin

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"sync"
	"time"
)

const (
	// DefaultDockerSocket ist der Standardpfad der Docker-Engine.
	DefaultDockerSocket = "/var/run/docker.sock"

	maxDockerResponse int64 = 16 << 20 // JSON-Antworten von Docker
	maxLogRaw         int64 = 4 << 20  // Rohdaten der Protokolle
	defaultDockerWait       = 15 * time.Second
)

var (
	ErrDockerUnavailable = errors.New("docker ist nicht erreichbar")
	ErrTimeout           = errors.New("docker antwortet nicht rechtzeitig")
	ErrNotFound          = errors.New("nicht gefunden")
	ErrTooLarge          = errors.New("antwort von docker ist zu groß")
	ErrDockerStatus      = errors.New("docker hat nicht wie erwartet geantwortet")
	ErrRouteNotAllowed   = errors.New("anfrage an docker nicht erlaubt")
	ErrInvalidRef        = errors.New("ungültige kennung")
)

// refExpr: Container-ID (hex) oder Name. Nie ungeprüft in Pfade einsetzen.
const refExpr = `[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}`

var refPattern = regexp.MustCompile(`^` + refExpr + `$`)

// ValidRef prüft eine Container-ID oder einen Container-Namen.
func ValidRef(s string) bool { return refPattern.MatchString(s) }

type route struct {
	re    *regexp.Regexp
	query map[string]bool
}

func newRoute(expr string, params ...string) route {
	q := map[string]bool{}
	for _, p := range params {
		q[p] = true
	}
	return route{re: regexp.MustCompile(`^` + expr + `$`), query: q}
}

// allowedRoutes ist die feste Liste der Docker-Pfade, die dieser Client abfragen darf.
var allowedRoutes = []route{
	newRoute(`/info`),
	newRoute(`/containers/json`, "all"),
	newRoute(`/containers/` + refExpr + `/json`),
	newRoute(`/containers/`+refExpr+`/logs`, "stdout", "stderr", "tail", "timestamps"),
	newRoute(`/containers/`+refExpr+`/stats`, "stream"),
	newRoute(`/images/json`),
	newRoute(`/networks`),
	newRoute(`/volumes`),
	newRoute(`/system/df`),
}

func checkRoute(path string, q url.Values) error {
	for _, r := range allowedRoutes {
		if !r.re.MatchString(path) {
			continue
		}
		for k := range q {
			if !r.query[k] {
				return fmt.Errorf("%w: parameter %q", ErrRouteNotAllowed, k)
			}
		}
		return nil
	}
	return fmt.Errorf("%w: %s", ErrRouteNotAllowed, path)
}

// Client spricht lesend mit der Docker-Engine über deren Unix-Socket.
// Er darf nicht kopiert werden.
type Client struct {
	Socket string

	once sync.Once
	hc   *http.Client
}

func (c *Client) socketPath() string {
	if c.Socket == "" {
		return DefaultDockerSocket
	}
	return c.Socket
}

func (c *Client) client() *http.Client {
	c.once.Do(func() {
		sock := c.socketPath()
		c.hc = &http.Client{
			Transport: &http.Transport{
				DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
					var d net.Dialer
					return d.DialContext(ctx, "unix", sock)
				},
				DisableKeepAlives: true,
			},
			CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
		}
	})
	return c.hc
}

// get ist die einzige Stelle, die etwas an Docker sendet: immer GET, nur erlaubte Pfade.
// Gibt höchstens limit Bytes zurück; truncated meldet, ob die Antwort länger war.
func (c *Client) get(ctx context.Context, path string, q url.Values, limit int64) (data []byte, truncated bool, err error) {
	if err := checkRoute(path, q); err != nil {
		return nil, false, err
	}
	if _, ok := ctx.Deadline(); !ok {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, defaultDockerWait)
		defer cancel()
	}
	target := "http://docker" + path
	if len(q) > 0 {
		target += "?" + q.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, false, fmt.Errorf("%w: %v", ErrDockerStatus, err)
	}
	resp, err := c.client().Do(req)
	if err != nil {
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			return nil, false, ErrTimeout
		}
		return nil, false, fmt.Errorf("%w: %v", ErrDockerUnavailable, err)
	}
	defer resp.Body.Close()
	switch {
	case resp.StatusCode == http.StatusNotFound:
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
		return nil, false, ErrNotFound
	case resp.StatusCode != http.StatusOK:
		_, _ = io.Copy(io.Discard, io.LimitReader(resp.Body, 4096))
		return nil, false, fmt.Errorf("%w: status %d", ErrDockerStatus, resp.StatusCode)
	}
	data, err = io.ReadAll(io.LimitReader(resp.Body, limit+1))
	if err != nil {
		if errors.Is(ctx.Err(), context.DeadlineExceeded) {
			return nil, false, ErrTimeout
		}
		return nil, false, fmt.Errorf("%w: %v", ErrDockerUnavailable, err)
	}
	if int64(len(data)) > limit {
		return data[:limit], true, nil
	}
	return data, false, nil
}

func (c *Client) getJSON(ctx context.Context, path string, q url.Values, v any) error {
	data, truncated, err := c.get(ctx, path, q, maxDockerResponse)
	if err != nil {
		return err
	}
	if truncated {
		return ErrTooLarge
	}
	if err := json.Unmarshal(data, v); err != nil {
		return fmt.Errorf("%w: ungültiges json: %v", ErrDockerStatus, err)
	}
	return nil
}
