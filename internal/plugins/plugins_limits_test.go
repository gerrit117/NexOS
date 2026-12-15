package plugins

import (
	"bufio"
	"io"
	"net/http"
	"net/url"
	"testing"
	"time"
)

// Eine Location des Plugins darf nie aus dem Namensraum des Plugins hinausführen. Erlaubt ist
// nur ein Pfad mit genau einem führenden Schrägstrich ohne Punktsegmente; der Kern setzt das
// Präfix des Plugins davor. Alles andere wird mit 502 abgelehnt. Refresh gibt der Kern nie weiter.
func TestForwardLocationRule(t *testing.T) {
	sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if l := r.URL.Query().Get("l"); l != "" {
			w.Header().Set("Location", l)
			w.WriteHeader(http.StatusFound)
			return
		}
		if v := r.URL.Query().Get("refresh"); v != "" {
			w.Header().Set("Refresh", v)
		}
		io.WriteString(w, "ok")
	}))
	reg := newReg(t, Config{})
	srv := front(t, reg, Plugin{Name: "beispiel", Socket: sock}, Forwarding{
		UserID: 1, Username: "a", Rest: "/", EscapedRest: "/", Prefix: "/api/v1/plugins/beispiel",
	})
	client := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}

	cases := []struct {
		location string
		status   int
		want     string // erwartete Location; leer = keine
	}{
		{"/neu", http.StatusFound, "/api/v1/plugins/beispiel/neu"},
		{"/a/b?x=1", http.StatusFound, "/api/v1/plugins/beispiel/a/b?x=1"},
		{"https://boese.example/x", http.StatusBadGateway, ""},
		{"http://boese.example", http.StatusBadGateway, ""},
		{"HTTPS://boese.example", http.StatusBadGateway, ""},
		{"//boese.example/x", http.StatusBadGateway, ""},
		{"/\\boese.example", http.StatusBadGateway, ""},
		{"\\\\boese.example", http.StatusBadGateway, ""},
		{"javascript:alert(1)", http.StatusBadGateway, ""},
		{"neu", http.StatusBadGateway, ""},
		{"/../users", http.StatusBadGateway, ""},
		{"/a/%2e%2e/b", http.StatusBadGateway, ""},
		{"/a/./b", http.StatusBadGateway, ""},
	}
	for _, c := range cases {
		res, err := client.Get(srv.URL + "/?l=" + url.QueryEscape(c.location))
		if err != nil {
			t.Fatalf("location %q: %v", c.location, err)
		}
		res.Body.Close()
		if res.StatusCode != c.status {
			t.Errorf("location %q: status %d, erwartet %d", c.location, res.StatusCode, c.status)
		}
		if got := res.Header.Get("Location"); got != c.want {
			t.Errorf("location %q: weitergereicht als %q, erwartet %q", c.location, got, c.want)
		}
	}

	res, err := client.Get(srv.URL + "/?refresh=" + url.QueryEscape("0;url=https://boese.example"))
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if got := res.Header.Get("Refresh"); got != "" {
		t.Errorf("refresh des plugins durchgereicht: %q", got)
	}
}

// openStream öffnet einen Ereignisstrom und liest das erste Ereignis, falls er angenommen wurde.
func openStream(t *testing.T, srvURL string) (int, func()) {
	t.Helper()
	res, err := http.Get(srvURL)
	if err != nil {
		t.Fatal(err)
	}
	if res.StatusCode == http.StatusOK {
		readData(t, bufio.NewReader(res.Body))
	}
	return res.StatusCode, func() { res.Body.Close() }
}

// Gleichzeitig offene Ereignisströme sind je Plugin und insgesamt begrenzt; darüber antwortet der
// Kern mit 429. Wird ein Strom geschlossen, wird sein Platz wieder frei.
func TestForwardStreamLimits(t *testing.T) {
	h := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/event-stream")
		io.WriteString(w, "data: x\n\n")
		w.(http.Flusher).Flush()
		<-r.Context().Done()
	})
	sockA, sockB := startPlugin(t, h), startPlugin(t, h)
	reg := newReg(t, Config{MaxStreams: 3, MaxStreamsPerPlugin: 2})
	f := Forwarding{UserID: 1, Username: "a", Rest: "/", EscapedRest: "/", Prefix: "/api/v1/plugins/x"}
	a := front(t, reg, Plugin{Name: "a", Socket: sockA}, f)
	b := front(t, reg, Plugin{Name: "b", Socket: sockB}, f)

	var closers []func()
	t.Cleanup(func() {
		for _, c := range closers {
			c()
		}
	})
	open := func(name, u string, want int) func() {
		t.Helper()
		code, closer := openStream(t, u)
		closers = append(closers, closer)
		if code != want {
			t.Errorf("%s: status %d, erwartet %d", name, code, want)
		}
		return closer
	}

	a1 := open("a1", a.URL, http.StatusOK)
	open("a2", a.URL, http.StatusOK)
	open("a3 (grenze je plugin)", a.URL, http.StatusTooManyRequests)
	open("b1", b.URL, http.StatusOK)
	open("b2 (grenze insgesamt)", b.URL, http.StatusTooManyRequests)

	a1() // Platz wird frei
	deadline := time.Now().Add(3 * time.Second)
	for {
		code, closer := openStream(t, b.URL)
		closers = append(closers, closer)
		if code == http.StatusOK {
			break
		}
		if time.Now().After(deadline) {
			t.Fatalf("nach dem schließen eines stroms blieb der platz belegt (status %d)", code)
		}
		time.Sleep(20 * time.Millisecond)
	}
}
