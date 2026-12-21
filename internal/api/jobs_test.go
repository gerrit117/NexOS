package api

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

func jobsEnv(t *testing.T) (*env, *jobs.Runner, string) {
	t.Helper()
	return jobsEnvHB(t, 0)
}

// jobsEnvHB wie jobsEnv, mit verkürztem Heartbeat des Ereignisstroms.
func jobsEnvHB(t *testing.T, heartbeat time.Duration) (*env, *jobs.Runner, string) {
	t.Helper()
	e := newEnv(t)
	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	r := jobs.New(e.store, log, 2)
	t.Cleanup(r.Close) // läuft nach srv.Close, vor st.Close
	s := New(Config{
		Store: e.store, SetupCodePath: e.code, Logger: log, Jobs: r, SSEHeartbeat: heartbeat,
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	return e, r, e.setupAdmin()
}

func waitJob(t *testing.T, st *store.Store, id int64, want string) {
	t.Helper()
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		if j, err := st.JobByID(context.Background(), id); err == nil && j.State == want {
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	t.Fatalf("auftrag %d erreicht %q nicht", id, want)
}

func TestJobsNeedPermission(t *testing.T) {
	e, r, admin := jobsEnv(t)
	r.Register("ok", func(context.Context, jobs.Report) error { return nil })
	id, _ := r.Submit(context.Background(), "ok", 0)
	e.createUser(admin, "leser", rbac.JobsRead)
	e.createUser(admin, "niemand")
	nobody := e.login("niemand", "passwort-fuer-niemand")
	reader := e.login("leser", "passwort-fuer-leser")

	for _, p := range []string{"/api/v1/jobs", "/api/v1/jobs/" + itoa(int(id)), "/api/v1/jobs/events"} {
		if code, _, _ := e.do("GET", p, nobody, nil); code != http.StatusForbidden {
			t.Fatalf("%s ohne recht: %d", p, code)
		}
	}
	if code, _, _ := e.do("GET", "/api/v1/jobs", "", nil); code != http.StatusUnauthorized {
		t.Fatalf("ohne anmeldung: %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/jobs", reader, nil); code != http.StatusOK {
		t.Fatalf("leser liste: %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/jobs/"+itoa(int(id))+"/cancel", reader, nil); code != http.StatusForbidden {
		t.Fatalf("leser darf nicht abbrechen: %d", code)
	}
}

func TestJobsListAndGet(t *testing.T) {
	e, r, admin := jobsEnv(t)
	r.Register("ok", func(_ context.Context, rep jobs.Report) error { rep(50, "halb"); return nil })
	id, err := r.Submit(context.Background(), "ok", 0)
	if err != nil {
		t.Fatal(err)
	}
	waitJob(t, e.store, id, store.JobDone)

	code, body, _ := e.do("GET", "/api/v1/jobs/"+itoa(int(id)), admin, nil)
	if code != http.StatusOK || body["state"] != store.JobDone || body["progress"] != float64(100) || body["kind"] != "ok" {
		t.Fatalf("%d %v", code, body)
	}

	// Liste ist ein JSON-Array, do() dekodiert nur Objekte: direkt abfragen
	req, _ := http.NewRequest("GET", e.srv.URL+"/api/v1/jobs", nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: admin})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var list []store.Job
	if err := json.NewDecoder(res.Body).Decode(&list); err != nil || len(list) != 1 || list[0].ID != id {
		t.Fatalf("liste: %v %+v", err, list)
	}

	if code, _, _ := e.do("GET", "/api/v1/jobs/9999", admin, nil); code != http.StatusNotFound {
		t.Fatalf("unbekannt: %d", code)
	}
	if code, _, _ := e.do("GET", "/api/v1/jobs/abc", admin, nil); code != http.StatusBadRequest {
		t.Fatalf("ungültig: %d", code)
	}
}

func TestJobsCancel(t *testing.T) {
	e, r, admin := jobsEnv(t)
	started := make(chan struct{})
	r.Register("wait", func(ctx context.Context, _ jobs.Report) error {
		close(started)
		<-ctx.Done()
		return ctx.Err()
	})
	id, _ := r.Submit(context.Background(), "wait", 0)
	<-started
	path := "/api/v1/jobs/" + itoa(int(id)) + "/cancel"
	if code, _, _ := e.do("POST", path, admin, nil); code != http.StatusNoContent {
		t.Fatalf("abbruch: %d", code)
	}
	waitJob(t, e.store, id, store.JobCanceled)
	if code, _, _ := e.do("POST", path, admin, nil); code != http.StatusConflict {
		t.Fatalf("zweiter abbruch: %d", code)
	}
}

func TestJobEventsStream(t *testing.T) {
	e, r, admin := jobsEnv(t)
	gate := make(chan struct{})
	r.Register("ok", func(_ context.Context, rep jobs.Report) error { <-gate; rep(50, "halb"); return nil })

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", e.srv.URL+"/api/v1/jobs/events", nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: admin})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK || !strings.HasPrefix(res.Header.Get("Content-Type"), "text/event-stream") {
		t.Fatalf("%d %s", res.StatusCode, res.Header.Get("Content-Type"))
	}

	// Das Abo steht, sobald die Antwort da ist. Der Handler schickt danach aber noch den
	// Startstand. Ein Auftrag, der dabei schon fertig ist, stünde dort gleich als done und
	// "läuft" käme nie. Deshalb bleibt der Auftrag am Tor hängen, bis "läuft" im Strom
	// angekommen ist; erst dann wird das Tor geöffnet.
	opened := false
	defer func() {
		if !opened {
			close(gate)
		}
	}()
	if _, err := r.Submit(context.Background(), "ok", 0); err != nil {
		t.Fatal(err)
	}

	seen := map[string]bool{}
	sc := bufio.NewScanner(res.Body)
	for sc.Scan() && !seen[store.JobDone] {
		line := sc.Text()
		if !strings.HasPrefix(line, "data: ") {
			continue
		}
		var j store.Job
		if err := json.Unmarshal([]byte(strings.TrimPrefix(line, "data: ")), &j); err != nil {
			t.Fatalf("ungültiges ereignis %q: %v", line, err)
		}
		seen[j.State] = true
		if j.State == store.JobRunning && !opened {
			opened = true
			close(gate)
		}
	}
	if !seen[store.JobRunning] || !seen[store.JobDone] {
		t.Fatalf("ereignisse: %v (scan: %v)", seen, sc.Err())
	}
}

func TestJobsUnavailable(t *testing.T) {
	e := newEnv(t) // ohne Jobs-Runner
	admin := e.setupAdmin()
	if code, _, _ := e.do("GET", "/api/v1/jobs", admin, nil); code != http.StatusServiceUnavailable {
		t.Fatalf("%d", code)
	}
}

// M5: Beim Herunterfahren endet ein offener Ereignisstrom von selbst.
func TestJobEventsEndOnShutdown(t *testing.T) {
	e, r, admin := jobsEnv(t)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", e.srv.URL+"/api/v1/jobs/events", nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: admin})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()

	done := make(chan error, 1)
	go func() { _, err := io.Copy(io.Discard, res.Body); done <- err }()
	r.CloseSubscribers()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("strom endete mit fehler: %v", err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("strom endet nicht nach CloseSubscribers")
	}
}

func openJobStream(t *testing.T, e *env, cookie string) *http.Response {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	t.Cleanup(cancel)
	req, _ := http.NewRequestWithContext(ctx, "GET", e.srv.URL+"/api/v1/jobs/events", nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { res.Body.Close() })
	return res
}

// M4/M7: Abbruch wird protokolliert; unbekannte ID liefert 404, beendeter Auftrag 409.
func TestJobCancelAuditAndUnknown(t *testing.T) {
	e, r, admin := jobsEnv(t)
	started := make(chan struct{})
	r.Register("wait", func(ctx context.Context, _ jobs.Report) error { close(started); <-ctx.Done(); return ctx.Err() })

	if code, _, _ := e.do("POST", "/api/v1/jobs/999999/cancel", admin, nil); code != http.StatusNotFound {
		t.Fatalf("unbekannte id: %d", code)
	}
	if !e.auditHas("job.cancel", "abgelehnt") {
		t.Fatal("abgelehnter abbruch nicht im protokoll")
	}

	id, _ := r.Submit(context.Background(), "wait", 0)
	<-started
	path := "/api/v1/jobs/" + itoa(int(id)) + "/cancel"
	if code, _, _ := e.do("POST", path, admin, nil); code != http.StatusNoContent {
		t.Fatalf("abbruch: %d", code)
	}
	if !e.auditHas("job.cancel", "ok") {
		t.Fatal("erfolgreicher abbruch nicht im protokoll")
	}
	waitJob(t, e.store, id, store.JobCanceled)
	if code, _, _ := e.do("POST", path, admin, nil); code != http.StatusConflict {
		t.Fatalf("beendet: %d", code)
	}
}

// Der Strom sendet Heartbeats, setzt Cache-Control und schickt keine id-Zeilen.
func TestJobEventsHeartbeat(t *testing.T) {
	e, r, admin := jobsEnvHB(t, 30*time.Millisecond)
	r.Register("ok", func(context.Context, jobs.Report) error { return nil })
	res := openJobStream(t, e, admin)
	if cc := res.Header.Get("Cache-Control"); !strings.Contains(cc, "no-cache") || !strings.Contains(cc, "no-transform") {
		t.Fatalf("cache-control: %q", cc)
	}
	if _, err := r.Submit(context.Background(), "ok", 0); err != nil {
		t.Fatal(err)
	}

	ping := make(chan struct{})
	gotID := make(chan struct{}, 1)
	go func() {
		sc := bufio.NewScanner(res.Body)
		sent := false
		for sc.Scan() {
			line := sc.Text()
			if strings.HasPrefix(line, "id:") {
				select {
				case gotID <- struct{}{}:
				default:
				}
			}
			if line == ": ping" && !sent {
				sent = true
				close(ping)
			}
		}
	}()
	select {
	case <-ping:
	case <-time.After(3 * time.Second):
		t.Fatal("kein heartbeat empfangen")
	}
	select {
	case <-gotID:
		t.Fatal("ereignis enthält unerwartet eine id-zeile")
	default:
	}
}

// M3: Wird das Recht entzogen, endet ein offener Strom beim nächsten Heartbeat.
func TestJobEventsEndWhenPermissionRevoked(t *testing.T) {
	e, _, admin := jobsEnvHB(t, 30*time.Millisecond)
	e.createUser(admin, "leser", rbac.JobsRead)
	reader := e.login("leser", "passwort-fuer-leser")
	code, me, _ := e.do("GET", "/api/v1/me", reader, nil)
	if code != http.StatusOK {
		t.Fatalf("me: %d", code)
	}
	uid := int(me["id"].(float64))

	res := openJobStream(t, e, reader)
	done := make(chan error, 1)
	go func() { _, err := io.Copy(io.Discard, res.Body); done <- err }()

	select {
	case <-done:
		t.Fatal("strom endete, obwohl das recht noch da war")
	case <-time.After(150 * time.Millisecond):
	}
	if code, body, _ := e.do("PUT", "/api/v1/users/"+itoa(uid)+"/access", admin,
		map[string]any{"isAdmin": false, "permissions": []string{}}); code != http.StatusOK {
		t.Fatalf("recht entziehen: %d %v", code, body)
	}
	select {
	case <-done:
	case <-time.After(3 * time.Second):
		t.Fatal("strom endet nicht nach rechteentzug")
	}
}
func TestActiveOutsideJobHistory(t *testing.T) {
	e, _, _ := jobsEnv(t)
	old, err := e.store.CreateJob(t.Context(), "files.copy", 0)
	if err != nil {
		t.Fatal(err)
	}
	latest, err := e.store.CreateJob(t.Context(), "files.move", 0)
	if err != nil {
		t.Fatal(err)
	}
	if err = e.store.FinishJob(t.Context(), latest, store.JobDone, ""); err != nil {
		t.Fatal(err)
	}
	rows, err := e.store.JobHistory(t.Context(), 1, true)
	if err != nil || len(rows) != 2 || rows[1].ID != old {
		t.Fatal(rows, err)
	}
}
