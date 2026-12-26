package dockerplugin

import (
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
	"net/url"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
	"time"
)

func TestValidRef(t *testing.T) {
	for _, s := range []string{"abc123", "my-app_1.x", "A", strings.Repeat("a", 128)} {
		if !ValidRef(s) {
			t.Errorf("%q: abgelehnt", s)
		}
	}
	for _, s := range []string{"", "../etc", "a/b", "-x", ".x", "a b", "a?x=1", "a\n", strings.Repeat("a", 129)} {
		if ValidRef(s) {
			t.Errorf("%q: nicht abgelehnt", s)
		}
	}
}

func TestCheckRoute(t *testing.T) {
	ok := []struct {
		path string
		q    url.Values
	}{
		{"/info", nil},
		{"/containers/json", url.Values{"all": {"1"}}},
		{"/containers/web/json", nil},
		{"/containers/web/logs", url.Values{"tail": {"5"}, "stdout": {"1"}}},
		{"/containers/web/stats", url.Values{"stream": {"false"}}},
		{"/images/json", nil}, {"/networks", nil}, {"/volumes", nil}, {"/system/df", nil},
	}
	for _, c := range ok {
		if err := checkRoute(c.path, c.q); err != nil {
			t.Errorf("%s: %v", c.path, err)
		}
	}
	bad := []struct {
		path string
		q    url.Values
	}{
		{"/containers/web/start", nil},
		{"/containers/web/stop", nil},
		{"/containers/web/exec", nil},
		{"/containers/web/kill", nil},
		{"/containers/create", nil},
		{"/containers/web", nil},
		{"/containers/web/archive", nil},
		{"/containers/web/attach", nil},
		{"/containers/../json", nil},
		{"/containers/a/b/json", nil},
		{"/containers/web/json/", nil},
		{"/build", nil},
		{"/images/create", nil},
		{"/volumes/create", nil},
		{"/v1.45/info", nil},
		{"/info", url.Values{"x": {"1"}}},
		{"/containers/web/json", url.Values{"size": {"1"}}},
		{"/containers/web/logs", url.Values{"follow": {"1"}}},
		{"", nil},
	}
	for _, c := range bad {
		if err := checkRoute(c.path, c.q); !errors.Is(err, ErrRouteNotAllowed) {
			t.Errorf("%s %v: nicht abgelehnt (%v)", c.path, c.q, err)
		}
	}
}

// Alles, was der Client an Docker schickt, ist GET auf einen erlaubten Pfad.
func TestClientSendsOnlyGetOnAllowedPaths(t *testing.T) {
	f, c := newFake(t, nil)
	ctx := t.Context()
	if _, err := c.Info(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Containers(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Container(ctx, "web"); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Stats(ctx, "web"); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Logs(ctx, "web", 10); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Images(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Networks(ctx); err != nil {
		t.Fatal(err)
	}
	if _, err := c.Volumes(ctx); err != nil {
		t.Fatal(err)
	}
	reqs := f.requests()
	if len(reqs) < 8 {
		t.Fatalf("zu wenige anfragen: %v", reqs)
	}
	for _, r := range reqs {
		method, uri, _ := strings.Cut(r, " ")
		if method != http.MethodGet {
			t.Errorf("%s: keine GET-anfrage", r)
		}
		u, err := url.ParseRequestURI(uri)
		if err != nil {
			t.Errorf("%s: %v", r, err)
			continue
		}
		if err := checkRoute(u.Path, u.Query()); err != nil {
			t.Errorf("%s: nicht erlaubt: %v", r, err)
		}
	}
}

func TestClientRefusesDisallowedRoutes(t *testing.T) {
	f, c := newFake(t, nil)
	for _, p := range []string{"/containers/web/start", "/containers/create", "/images/create", "/build"} {
		if _, _, err := c.get(t.Context(), p, nil, 100); !errors.Is(err, ErrRouteNotAllowed) {
			t.Errorf("%s: %v", p, err)
		}
	}
	if n := len(f.requests()); n != 0 {
		t.Fatalf("%d anfragen an docker gesendet", n)
	}
}

func TestClientInvalidRefSendsNothing(t *testing.T) {
	f, c := newFake(t, nil)
	for _, id := range []string{"../x", "a/b", "", "a b"} {
		if _, err := c.Container(t.Context(), id); !errors.Is(err, ErrInvalidRef) {
			t.Errorf("Container %q: %v", id, err)
		}
		if _, err := c.Stats(t.Context(), id); !errors.Is(err, ErrInvalidRef) {
			t.Errorf("Stats %q: %v", id, err)
		}
		if _, err := c.Logs(t.Context(), id, 10); !errors.Is(err, ErrInvalidRef) {
			t.Errorf("Logs %q: %v", id, err)
		}
	}
	if n := len(f.requests()); n != 0 {
		t.Fatalf("%d anfragen an docker gesendet", n)
	}
}

func TestInfo(t *testing.T) {
	_, c := newFake(t, nil)
	got, err := c.Info(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	want := &Info{Name: "host", Version: "27.0.1", Containers: ContainerCounts{Total: 3, Running: 2, Stopped: 1},
		Images: 4, StorageDriver: "overlay2", RootDir: "/var/lib/docker"}
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %+v, want %+v", got, want)
	}
}

func TestContainers(t *testing.T) {
	f, c := newFake(t, nil)
	got, err := c.Containers(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if len(got) != 2 || got[0].Name != "alpha" || got[1].Name != "zeta" {
		t.Fatalf("sortierung/anzahl: %+v", got)
	}
	a := got[0]
	if !a.Managed || a.WebUI != "http:8080" || got[1].Managed {
		t.Fatal("Verwaltungskennzeichnung")
	}
	if a.ID != "bbbb2222bbbb" || a.IDFull != "bbbb2222bbbb2222bbbb" || a.State != "running" || a.RestartPolicy != "on-failure:3" {
		t.Errorf("alpha: %+v", a)
	}
	if a.Created != "2023-11-14T22:15:00Z" {
		t.Errorf("created: %q", a.Created)
	}
	if len(a.Ports) != 1 || a.Ports[0] != (Port{IP: "0.0.0.0", PrivatePort: 80, PublicPort: 8080, Type: "tcp"}) {
		t.Errorf("ports: %+v", a.Ports)
	}
	if len(a.Networks) != 1 || a.Networks[0] != (NetworkRef{Name: "bridge", IP: "172.17.0.2"}) {
		t.Errorf("netze: %+v", a.Networks)
	}
	if len(a.Mounts) != 1 || a.Mounts[0].ReadWrite || a.Mounts[0].Mode != "ro" {
		t.Errorf("mounts: %+v", a.Mounts)
	}
	z := got[1]
	if z.Ports == nil || z.Networks == nil || z.Mounts == nil {
		t.Errorf("leere listen müssen [] sein, nicht null: %+v", z)
	}
	// Die Liste enthält die Neustartrichtlinie nicht, sie kommt aus je einer Einzelabfrage.
	var inspects int
	for _, r := range f.requests() {
		if strings.HasSuffix(r, "/json") && strings.Contains(r, "/containers/") && !strings.Contains(r, "/containers/json") {
			inspects++
		}
	}
	if inspects != 2 {
		t.Errorf("einzelabfragen: %d", inspects)
	}
}

func TestContainerDetail(t *testing.T) {
	_, c := newFake(t, nil)
	d, err := c.Container(t.Context(), "web")
	if err != nil {
		t.Fatal(err)
	}
	if d.Name != "web" || d.ID != "abcdef012345" || d.Image != "nginx:1" || d.State != "running" || !d.Privileged || d.NetworkMode != "bridge" {
		t.Errorf("detail: %+v", d)
	}
	if d.Created != "2024-01-01T10:00:00Z" || d.RestartPolicy != "on-failure:3" {
		t.Errorf("created/restart: %q %q", d.Created, d.RestartPolicy)
	}
	wantEnv := []string{"PASS" + "WORD=***", "TZ=UTC", "API_TOKEN=***", "MY_KEY=***"}
	if !reflect.DeepEqual(d.Env, wantEnv) {
		t.Errorf("env nicht maskiert: %v", d.Env)
	}
	wantLimits := Limits{MemoryBytes: 536870912, CPUs: 1.5, CPUShares: 512, PidsLimit: 100}
	if d.Limits != wantLimits {
		t.Errorf("limits: %+v", d.Limits)
	}
	wantPorts := []Port{{PrivatePort: 80, PublicPort: 8080, Type: "tcp", IP: "0.0.0.0"}, {PrivatePort: 443, Type: "tcp"}}
	if !reflect.DeepEqual(d.Ports, wantPorts) {
		t.Errorf("ports: %+v", d.Ports)
	}
	if len(d.Mounts) != 1 || d.Mounts[0].Name != "data" || !d.Mounts[0].ReadWrite {
		t.Errorf("mounts: %+v", d.Mounts)
	}
}

func TestMaskEnv(t *testing.T) {
	in := []string{"PASS" + "WORD=x", "db_pass=y", "Sec" + "ret=z", "AUTH_TOKEN=t", "API_KEY=k", "PATH=/bin", "NOEQUALS", "EMPTY="}
	want := []string{"PASS" + "WORD=***", "db_pass=***", "Sec" + "ret=***", "AUTH_TOKEN=***", "API_KEY=***", "PATH=/bin", "NOEQUALS", "EMPTY="}
	got := MaskEnv(in)
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %v", got)
	}
	if in[0] != "PASS"+"WORD=x" {
		t.Fatal("eingabe wurde verändert")
	}
	if got := MaskEnv(nil); got == nil || len(got) != 0 {
		t.Fatalf("nil: %#v", got)
	}
}

func TestStats(t *testing.T) {
	_, c := newFake(t, nil)
	s, err := c.Stats(t.Context(), "web")
	if err != nil {
		t.Fatal(err)
	}
	want := &Stats{ID: "web", CPUPercent: 20, MemoryBytes: 800, MemoryLimitBytes: 4000, MemoryPercent: 20,
		NetworkRxBytes: 30, NetworkTxBytes: 10, Pids: 7}
	if !reflect.DeepEqual(s, want) {
		t.Fatalf("got %+v, want %+v", s, want)
	}
}

func TestLogs(t *testing.T) {
	f, c := newFake(t, nil)
	r, err := c.Logs(t.Context(), "web", 25)
	if err != nil {
		t.Fatal(err)
	}
	if r.Text != "2024-01-01T00:00:00Z hallo\nfehler\n" || r.Truncated || r.Tail != 25 || r.ID != "web" {
		t.Fatalf("logs: %+v", r)
	}
	var logReq string
	for _, q := range f.requests() {
		if strings.Contains(q, "/logs") {
			logReq = q
		}
	}
	for _, want := range []string{"tail=25", "stdout=1", "stderr=1", "timestamps=1"} {
		if !strings.Contains(logReq, want) {
			t.Errorf("%q fehlt in %q", want, logReq)
		}
	}
	if strings.Contains(logReq, "follow") {
		t.Errorf("follow darf nie gesendet werden: %q", logReq)
	}
}

func TestImagesNetworksVolumes(t *testing.T) {
	_, c := newFake(t, nil)
	imgs, err := c.Images(t.Context())
	if err != nil || len(imgs) != 2 {
		t.Fatalf("images: %v %+v", err, imgs)
	}
	for _, im := range imgs {
		if im.IDFull == img1 {
			if !im.InUse || len(im.Tags) != 1 || im.Tags[0] != "nginx:1" || im.ID != img1[:12] {
				t.Errorf("genutztes image: %+v", im)
			}
		} else if im.InUse || len(im.Tags) != 0 || im.Tags == nil {
			t.Errorf("ungenutztes image: %+v", im)
		}
	}
	nets, err := c.Networks(t.Context())
	if err != nil || len(nets) != 1 {
		t.Fatalf("networks: %v %+v", err, nets)
	}
	if n := nets[0]; n.Name != "bridge" || n.ID != "net123456789" || len(n.Subnets) != 1 || n.Subnets[0].Subnet != "172.17.0.0/16" || len(n.Containers) != 1 || n.Containers[0].Name != "web" {
		t.Errorf("network: %+v", n)
	}
	vols, err := c.Volumes(t.Context())
	if err != nil || len(vols) != 1 {
		t.Fatalf("volumes: %v %+v", err, vols)
	}
	if v := vols[0]; v.Name != "data" || v.SizeBytes == nil || *v.SizeBytes != 4096 {
		t.Errorf("volume: %+v", v)
	}
}

// Fehlt die Größenangabe in /system/df, bleibt sie leer (und die Liste geht trotzdem).
func TestVolumesWithoutSize(t *testing.T) {
	_, c := newFake(t, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/system/df" {
			http.Error(w, "kaputt", http.StatusInternalServerError)
			return
		}
		fakeDockerHandler(w, r)
	})
	vols, err := c.Volumes(t.Context())
	if err != nil || len(vols) != 1 || vols[0].SizeBytes != nil {
		t.Fatalf("volumes: %v %+v", err, vols)
	}
}

func TestClientErrors(t *testing.T) {
	t.Run("nicht gefunden", func(t *testing.T) {
		_, c := newFake(t, nil)
		if _, err := c.Container(t.Context(), "missing"); !errors.Is(err, ErrNotFound) {
			t.Fatalf("err = %v", err)
		}
	})
	t.Run("docker nicht erreichbar", func(t *testing.T) {
		c := &Client{Socket: filepath.Join(t.TempDir(), "gibt-es-nicht.sock")}
		if _, err := c.Info(t.Context()); !errors.Is(err, ErrDockerUnavailable) {
			t.Fatalf("err = %v", err)
		}
	})
	t.Run("status 500", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) { http.Error(w, "boom", 500) })
		if _, err := c.Info(t.Context()); !errors.Is(err, ErrDockerStatus) {
			t.Fatalf("err = %v", err)
		}
	})
	t.Run("ungültiges json", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write([]byte("{nope")) })
		if _, err := c.Info(t.Context()); !errors.Is(err, ErrDockerStatus) {
			t.Fatalf("err = %v", err)
		}
	})
	t.Run("umleitung wird nicht gefolgt", func(t *testing.T) {
		f, c := newFake(t, func(w http.ResponseWriter, r *http.Request) {
			http.Redirect(w, r, "/containers/web/start", http.StatusFound)
		})
		if _, err := c.Info(t.Context()); !errors.Is(err, ErrDockerStatus) {
			t.Fatalf("err = %v", err)
		}
		if n := len(f.requests()); n != 1 {
			t.Fatalf("%d anfragen: %v", n, f.requests())
		}
	})
	t.Run("zeitüberschreitung", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, r *http.Request) {
			select {
			case <-r.Context().Done():
			case <-time.After(5 * time.Second):
			}
		})
		ctx, cancel := context.WithTimeout(t.Context(), 100*time.Millisecond)
		defer cancel()
		if _, err := c.Info(ctx); !errors.Is(err, ErrTimeout) {
			t.Fatalf("err = %v", err)
		}
	})
}

func TestClientSizeLimits(t *testing.T) {
	t.Run("json zu groß", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) {
			_, _ = w.Write([]byte("["))
			_, _ = w.Write(bytes.Repeat([]byte(" "), int(maxDockerResponse)+10))
			_, _ = w.Write([]byte("]"))
		})
		if _, err := c.Images(t.Context()); !errors.Is(err, ErrTooLarge) {
			t.Fatalf("err = %v", err)
		}
	})
	t.Run("get kürzt auf das limit", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write([]byte("0123456789")) })
		data, truncated, err := c.get(t.Context(), "/info", nil, 4)
		if err != nil || !truncated || string(data) != "0123" {
			t.Fatalf("%q %v %v", data, truncated, err)
		}
		data, truncated, err = c.get(t.Context(), "/info", nil, 10)
		if err != nil || truncated || string(data) != "0123456789" {
			t.Fatalf("%q %v %v", data, truncated, err)
		}
	})
	t.Run("protokoll: rohdaten über dem limit", func(t *testing.T) {
		_, c := newFake(t, func(w http.ResponseWriter, _ *http.Request) {
			line := frame(1, strings.Repeat("x", 1023)+"\n")
			for i := 0; i < int(maxLogRaw)/len(line)+5; i++ {
				_, _ = w.Write(line)
			}
		})
		r, err := c.Logs(t.Context(), "web", 1000)
		if err != nil {
			t.Fatal(err)
		}
		if !r.Truncated || len(r.Text) > MaxLogText {
			t.Fatalf("truncated=%v len=%d", r.Truncated, len(r.Text))
		}
	})
}

func TestDemuxLogs(t *testing.T) {
	in := append(frame(1, "a\n"), frame(2, "b\n")...)
	if got := string(demuxLogs(in)); got != "a\nb\n" {
		t.Errorf("gerahmt: %q", got)
	}
	if got := string(demuxLogs([]byte("ohne rahmen\n"))); got != "ohne rahmen\n" {
		t.Errorf("tty: %q", got)
	}
	// Angegebene Länge größer als die Daten: nichts darf abstürzen.
	bad := frame(1, "abc")
	bad[7] = 200
	if got := string(demuxLogs(bad)); got != "abc" {
		t.Errorf("zu lang: %q", got)
	}
	if got := demuxLogs(nil); len(got) != 0 {
		t.Errorf("leer: %q", got)
	}
}

func TestSanitizeLog(t *testing.T) {
	if got := sanitizeLog([]byte("a\x00b\r\n\x1b[1;32mgrün\x1b[0m\x07")); got != "ab\ngrün" {
		t.Errorf("got %q", got)
	}
	if got := sanitizeLog([]byte("a\xffb\tc")); got != "a\uFFFDb\tc" {
		t.Errorf("utf-8: %q", got)
	}
}

func TestPrepareLogTruncates(t *testing.T) {
	var b bytes.Buffer
	for i := 0; b.Len() <= MaxLogText+1000; i++ {
		b.WriteString("zeile mit etwas inhalt\n")
	}
	text, truncated := prepareLog(b.Bytes(), false)
	if !truncated || len(text) > MaxLogText || !strings.HasPrefix(text, "zeile ") || !strings.HasSuffix(text, "\n") {
		t.Fatalf("truncated=%v len=%d anfang=%q", truncated, len(text), text[:10])
	}
	if _, truncated := prepareLog([]byte("kurz\n"), true); !truncated {
		t.Error("rohdaten-kürzung muss weitergegeben werden")
	}
	if _, truncated := prepareLog([]byte("kurz\n"), false); truncated {
		t.Error("kurzer text darf nicht als gekürzt gelten")
	}
}

// Logs und Stats geben die Referenz so zurück, wie sie gefragt wurde (kein Kürzen von Namen).
func TestLogsStatsKeepRef(t *testing.T) {
	_, c := newFake(t, func(w http.ResponseWriter, r *http.Request) {
		if strings.HasSuffix(r.URL.Path, "/logs") {
			_, _ = w.Write(frame(1, "hallo\n"))
			return
		}
		_, _ = io.WriteString(w, statsJSON)
	})
	const ref = "nexos-plugin-test-1"
	l, err := c.Logs(t.Context(), ref, 5)
	if err != nil || l.ID != ref {
		t.Errorf("logs: %v %+v", err, l)
	}
	s, err := c.Stats(t.Context(), ref)
	if err != nil || s.ID != ref {
		t.Errorf("stats: %v %+v", err, s)
	}
}

func TestMaskEnvURLCredentials(t *testing.T) {
	sch := "postgres" + "://"
	in := []string{
		"DATABASE_URL=" + sch + "nutzer:geheim123@db:5432/app",
		"REPO=https://" + "tok123abc@github.com/org/repo.git",
		"MIRROR=" + sch + "nutzer:ge/heim@db/app",
		"HOME_URL=https://example.org/pfad",
		"MAIL=mailto:anna@example.org",
	}
	want := []string{"DATABASE_URL=***", "REPO=***", "MIRROR=***", "HOME_URL=https://example.org/pfad", "MAIL=mailto:anna@example.org"}
	got := MaskEnv(in)
	if !reflect.DeepEqual(got, want) {
		t.Fatalf("got %v", got)
	}
}
