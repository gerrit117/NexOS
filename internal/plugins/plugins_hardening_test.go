package plugins

import (
	"io"
	"net/http"
	"strings"
	"sync"
	"testing"
)

// Die Antwort eines Plugins läuft im Ursprung von NexOS, wenn der Benutzer den Pfad direkt
// aufruft. Der Kern erzwingt deshalb nosniff und eine sandbox-CSP und verwirft Set-Cookie.
func TestForwardResponseHardening(t *testing.T) {
	sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html")
		w.Header().Set("Content-Security-Policy", "script-src 'unsafe-inline'")
		w.Header().Set("Set-Cookie", "nexos_session=x")
		_, _ = io.WriteString(w, "<script>alert(1)</script>")
	}))
	reg := newReg(t, Config{})
	srv := front(t, reg, Plugin{Name: "beispiel", Socket: sock}, Forwarding{
		UserID: 7, Username: "anna", Permissions: []string{"beispiel.read"}, Rest: "/", EscapedRest: "/",
	})
	res, err := http.Get(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if got := res.Header.Get("X-Content-Type-Options"); got != "nosniff" {
		t.Errorf("x-content-type-options: %q, erwartet nosniff", got)
	}
	csp := res.Header.Values("Content-Security-Policy")
	if len(csp) != 1 || !strings.Contains(csp[0], "sandbox") || strings.Contains(csp[0], "unsafe-inline") {
		t.Errorf("content-security-policy: %q, erwartet genau eine sandbox-richtlinie des kerns", csp)
	}
	if c := res.Header.Get("Set-Cookie"); c != "" {
		t.Errorf("set-cookie des plugins kam durch: %q", c)
	}
}

// Regression (kein Fund): Ein abgestürztes Plugin (Socket ohne Zuhörer) ergibt 503, kein Hängen.
func TestForwardDeadSocket(t *testing.T) {
	reg := newReg(t, Config{})
	srv := front(t, reg, Plugin{Name: "beispiel", Socket: "/tmp/nxtest/tot.sock"}, Forwarding{
		UserID: 7, Username: "anna", Permissions: []string{"beispiel.read"}, Rest: "/", EscapedRest: "/",
	})
	res, err := http.Get(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusServiceUnavailable {
		t.Errorf("totes socket: erwartet 503, bekam %d", res.StatusCode)
	}
}

// Regression (kein Fund): Scan und Umschalten laufen gleichzeitig mit Lesern (go test -race);
// ein Leser sieht nie ein Plugin, das als aktiv geliefert wird, aber nicht aktiv ist.
func TestScanConcurrentWithReaders(t *testing.T) {
	dir := t.TempDir()
	writePlugin(t, dir, "beispiel", manifestJSON("beispiel", testPrefix, ""))
	reg := newReg(t, Config{Dir: dir, SocketPrefix: testPrefix})
	ctx := t.Context()
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := reg.SetEnabled(ctx, "beispiel", true); err != nil {
		t.Fatal(err)
	}
	stop := make(chan struct{})
	var wg sync.WaitGroup
	for i := 0; i < 4; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for {
				select {
				case <-stop:
					return
				default:
				}
				if p, ok := reg.Active("beispiel"); ok && p.State != StateActive {
					t.Errorf("active lieferte zustand %q", p.State)
					return
				}
				_ = reg.List()
			}
		}()
	}
	for i := 0; i < 40; i++ {
		if err := reg.Scan(ctx); err != nil {
			t.Error(err)
			break
		}
		if _, err := reg.SetEnabled(ctx, "beispiel", i%2 == 1); err != nil {
			t.Error(err)
			break
		}
	}
	close(stop)
	wg.Wait()
}

// Nach Close (Herunterfahren) trägt ein spät laufender Scan oder SIGHUP nichts mehr ein:
// weder Plugins noch Rechte im Rollenmodell.
func TestScanAfterCloseDoesNothing(t *testing.T) {
	dir := t.TempDir()
	writePlugin(t, dir, "beispiel", manifestJSON("beispiel", testPrefix, ""))
	reg := newReg(t, Config{Dir: dir, SocketPrefix: testPrefix})
	ctx := t.Context()
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := reg.SetEnabled(ctx, "beispiel", true); err != nil {
		t.Fatal(err)
	}
	reg.Close()
	if err := reg.Scan(ctx); err == nil {
		t.Error("scan nach close: erwartet einen fehler")
	}
	if _, err := reg.SetEnabled(ctx, "beispiel", true); err == nil {
		t.Error("aktivieren nach close: erwartet einen fehler")
	}
	if n := len(reg.List()); n != 0 {
		t.Errorf("nach close sind %d plugins eingetragen, erwartet 0", n)
	}
}

// Der Kern verwirft Antwort-Header, mit denen ein Plugin Browser, Cache oder Ursprung von
// NexOS beeinflussen könnte. Das ist eine Sperrliste, keine Allowlist.
func TestForwardDropsResponseHeaders(t *testing.T) {
	for _, h := range []string{
		"Set-Cookie", "Refresh",
		"Access-Control-Allow-Origin", "Access-Control-Allow-Credentials", "Access-Control-Allow-Methods",
		"Access-Control-Allow-Headers", "Access-Control-Expose-Headers", "Access-Control-Max-Age",
		"Access-Control-Allow-Private-Network", "access-control-x-beliebig",
		"Link", "Content-Location", "Clear-Site-Data", "Strict-Transport-Security", "Server-Timing",
	} {
		t.Run(h, func(t *testing.T) {
			sock := startPlugin(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				w.Header()[h] = []string{"wert-vom-plugin"}
				w.Header().Set("X-Vom-Plugin", "bleibt")
				_, _ = io.WriteString(w, "ok")
			}))
			reg := newReg(t, Config{})
			srv := front(t, reg, Plugin{Name: "beispiel", Socket: sock}, Forwarding{
				UserID: 7, Username: "anna", Permissions: []string{"beispiel.read"}, Rest: "/", EscapedRest: "/",
			})
			res, err := http.Get(srv.URL)
			if err != nil {
				t.Fatal(err)
			}
			defer res.Body.Close()
			if res.StatusCode != http.StatusOK {
				t.Fatalf("status %d, erwartet 200", res.StatusCode)
			}
			if v := res.Header.Values(h); len(v) != 0 {
				t.Errorf("%s des plugins kam durch: %q", h, v)
			}
			if res.Header.Get("X-Vom-Plugin") != "bleibt" {
				t.Errorf("harmloser header ging verloren: %v", res.Header)
			}
		})
	}
}
