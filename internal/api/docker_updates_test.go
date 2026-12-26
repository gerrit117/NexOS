package api

import (
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/fstest"
	"time"

	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/store"
)

func TestDockerSchedule(t *testing.T) {
	d := store.DockerUpdates{Schedule: store.DockerSchedule{Enabled: true, Interval: 24, Hour: "04:00"}}
	now := time.Date(2026, 12, 20, 4, 0, 0, 0, time.Local)
	if due(d, now.Add(-time.Minute)) || !due(d, now) {
		t.Fatal("Termin")
	}
	d.LastAuto = now.Unix()
	if due(d, now.Add(8*time.Hour)) || !due(d, now.AddDate(0, 0, 1)) {
		t.Fatal("Neustart")
	}
	d.Last = d.LastAuto
	d.Results = map[string]store.DockerResult{"a": {Error: "Tag fehlt"}}
	if retryDue(d, now.Add(time.Minute)) || !retryDue(d, now.Add(2*time.Minute)) {
		t.Fatal("Wiederholung")
	}
	d.Retried = true
	if retryDue(d, now.Add(3*time.Minute)) {
		t.Fatal("Mehrfache Wiederholung")
	}
	d.Schedule.Interval = 6
	if !due(d, now.Add(6*time.Hour)) {
		t.Fatal("Intervall")
	}
	d.Schedule.Enabled = false
	if due(d, now.AddDate(0, 0, 1)) {
		t.Fatal("deaktiviert")
	}
	d.Schedule.Hour = "29:10"
	if validSchedule(d.Schedule) {
		t.Fatal("Uhrzeit")
	}
}

func TestDockerUpdates(t *testing.T) {
	e, admin, reg, dir, prefix := pluginEnvFull(t)
	folder := filepath.Join(dir, "docker")
	if err := os.Mkdir(folder, 0755); err != nil {
		t.Fatal(err)
	}
	socket := prefix + "docker.sock"
	manifest := fmt.Sprintf(`{"name":"docker","title":"Docker","version":"1.0.0","apiVersion":1,"permissions":[{"id":"docker.read","title":"Lesen"},{"id":"docker.admin","title":"Verwalten"}],"socket":%q}`, socket)
	if err := os.WriteFile(filepath.Join(folder, "manifest.json"), []byte(manifest), 0644); err != nil {
		t.Fatal(err)
	}
	ctx := t.Context()
	if err := reg.Scan(ctx); err != nil {
		t.Fatal(err)
	}
	ln, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	id := strings.Repeat("a", 64)
	id2 := strings.Repeat("b", 64)
	ref := "docker.io/library/nginx@sha256:" + strings.Repeat("0", 64)
	plugin := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Method != "GET" || r.Header.Get("X-Nexos-Permissions") != "docker.read" {
			t.Error("Nur lesender Zugriff erwartet")
		}
		switch r.URL.Path {
		case "/containers":
			fmt.Fprintf(w, `[{"idFull":%q,"managed":true,"name":"web","updateRef":%q,"updateTag":"alpine"},{"idFull":%q,"managed":true,"name":"alt","updateRef":%q,"updateImageId":"image"},{"idFull":%q,"managed":true,"backup":true},{"idFull":%q}]`, id, ref, id2, ref, strings.Repeat("c", 64), strings.Repeat("d", 64))
		case "/images":
			io.WriteString(w, `[{"idFull":"image","tags":["nginx:alpine"]}]`)
		default:
			t.Error(r.URL.Path)
		}
	})}
	go plugin.Serve(ln)
	t.Cleanup(func() { plugin.Close() })
	orig := hubClient
	defer func() { hubClient = orig }()
	calls := 0
	code := 200
	hubClient = &http.Client{Transport: hubTransport(func(req *http.Request) (*http.Response, error) {
		body := `{"token":"test"}`
		if req.URL.Path != "/token" {
			if req.URL.Path != "/v2/library/nginx/manifests/alpine" {
				t.Errorf("Falscher Pfad %s", req.URL.Path)
			}
			calls++
			body = fmt.Sprintf(`{"config":{"digest":"sha256:%s"}}`, id)
		}
		return &http.Response{StatusCode: code, Body: io.NopCloser(strings.NewReader(body))}, nil
	})}
	s := New(Config{Store: e.store, Plugins: reg})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	const url = "/api/v1/system/docker/updates"
	e.createUser(admin, "leser", "docker.read")
	reader := e.login("leser", "passwort-fuer-leser")
	for _, m := range []string{"GET", "PUT", "POST"} {
		if status, _, _ := e.do(m, "/api/v1/system/docker/group", reader, nil); status != 403 {
			t.Fatal(m, status)
		}
	}
	for _, ids := range [][]string{{}, {"bad"}, {id, "bad"}} {
		if status, _, _ := e.do("POST", url, admin, map[string]any{"ids": ids}); status != 400 {
			t.Fatal(ids, status)
		}
	}
	const layoutURL = "/api/v1/system/docker/layout"
	layout := store.DockerLayout{Folders: []store.DockerFolder{{Name: "Medien"}}, Cards: map[string]store.DockerCard{}}
	if status, _, _ := e.do("PUT", layoutURL, reader, layout); status != 200 {
		t.Fatal("Ansicht", status)
	}
	if status, _, _ := e.do("PUT", layoutURL, reader, layout); status != 409 {
		t.Fatal("Revision", status)
	}
	if status, _, _ := e.do("GET", layoutURL, reader, nil); status != 200 {
		t.Fatal("Laden", status)
	}
	if status, _, _ := e.do("POST", "/api/v1/system/docker/network", reader, map[string]string{"action": "create", "name": "nx-test"}); status != 403 {
		t.Fatal("Netzwerk", status)
	}
	if status, _, _ := e.do("POST", url, reader, map[string]string{}); status != 403 {
		t.Fatal(status)
	}
	if status, _, _ := e.do("PUT", url, admin, map[string]string{"hour": "bad"}); status != 400 {
		t.Fatal(status)
	}
	if status, _, _ := e.do("POST", url, admin, map[string]string{}); status != 202 {
		t.Fatal(status)
	}
	if status, _, _ := e.do("POST", url, admin, map[string]string{}); status != 409 {
		t.Fatal(status)
	}
	s.scanUpdates(ctx, <-s.updates.requests, false)
	d, err := e.store.DockerUpdates(ctx)
	if err != nil || len(d.Results) != 2 || calls != 1 || d.Results[id2].Image != "library/nginx:alpine" || d.Results[id].Latest == "" {
		t.Fatal(d, err, calls)
	}
	n := notify.New(e.store, s.cfg.Logger)
	n.AddCheck(notify.Check{Prefix: "docker.update.", Run: s.dockerFindings})
	n.Sweep(ctx)
	n.Sweep(ctx)
	active := func() int {
		keys, err := e.store.OpenNotificationKeys(ctx)
		if err != nil {
			t.Fatal(err)
		}
		return len(keys)
	}
	if active() != 2 {
		t.Fatal("Meldungen fehlen oder doppelt")
	}
	code = 429
	s.scanUpdates(ctx, id, false)
	n.Sweep(ctx)
	d, _ = e.store.DockerUpdates(ctx)
	if d.Results[id].Error == "" || d.Results[id2].Error != "" || active() != 2 {
		t.Fatal("Fehlerzustand", d)
	}
	s.updateProgress(id, true, false)
	if s.updates.installing != id {
		t.Fatal("Fortschritt fehlt")
	}
	s.updateProgress(id, false, true)
	if !s.updates.failed[id] || s.updates.installing != "" {
		t.Fatal("Fehlerstatus fehlt")
	}
	s.forgetUpdate(ctx, id)
	if s.updates.failed[id] {
		t.Fatal("Fehlerstatus nicht bereinigt")
	}
	n.Sweep(ctx)
	if active() != 1 {
		t.Fatal("Meldung nicht geschlossen")
	}
	d.Schedule.Notify = false
	d.Schedule.Enabled = false
	d.Schedule.Hour = "07:00"
	if status, _, _ := e.do("PUT", url, admin, d.Schedule); status != 200 {
		t.Fatal(status)
	}
	n.Sweep(ctx)
	if active() != 0 {
		t.Fatal("Meldungen nicht deaktiviert")
	}
	restart := New(Config{Store: e.store, Plugins: reg})
	newState, _ := restart.cfg.Store.DockerUpdates(ctx)
	if newState.Schedule != d.Schedule {
		t.Fatal("Zeitplan verloren")
	}
	cancelCtx, cancel := context.WithCancel(ctx)
	cancel()
	restart.RunDockerUpdates(cancelCtx)
}

func TestCatalogRejectsOptions(t *testing.T) {
	_, err := loadCatalog(fstest.MapFS{"catalog/test.json": {Data: []byte(`{"privileged":true}`)}})
	if err == nil {
		t.Fatal("Freie Optionen im Katalog")
	}
}
