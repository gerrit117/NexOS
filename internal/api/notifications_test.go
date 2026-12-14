package api

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"net/url"
	"sort"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

func notifyEnv(t *testing.T, heartbeat time.Duration) (*env, *notify.Service, string) {
	t.Helper()
	e := newEnv(t)
	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	svc := notify.New(e.store, log)
	s := New(Config{
		Store: e.store, SetupCodePath: e.code, Logger: log, Notify: svc, SSEHeartbeat: heartbeat,
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	t.Cleanup(svc.CloseSubscribers) // läuft vor srv.Close und beendet offene Ströme
	return e, svc, e.setupAdmin()
}

func raise(t *testing.T, svc *notify.Service, key, sev string) {
	t.Helper()
	f := notify.Finding{Key: key, Severity: sev, Resource: "Systemplatte", Title: "titel " + key, Diagnosis: "d", Recommendation: "e"}
	if err := svc.Raise(context.Background(), f, false); err != nil {
		t.Fatal(err)
	}
}

func notifID(t *testing.T, st *store.Store, key string) int64 {
	t.Helper()
	list, err := st.ListNotifications(context.Background(), false, 0)
	if err != nil {
		t.Fatal(err)
	}
	for _, n := range list {
		if n.Key == key {
			return n.ID
		}
	}
	t.Fatalf("meldung %q fehlt", key)
	return 0
}

// listNotifs ruft die Liste ab. Bei Fehlern kommt die Fehlermeldung zurück.
func listNotifs(t *testing.T, e *env, cookie, query string) (int, []store.Notification, string) {
	t.Helper()
	req, _ := http.NewRequest("GET", e.srv.URL+"/api/v1/notifications"+query, nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		var m map[string]string
		_ = json.NewDecoder(res.Body).Decode(&m)
		return res.StatusCode, nil, m["error"]
	}
	var list []store.Notification
	if err := json.NewDecoder(res.Body).Decode(&list); err != nil {
		t.Fatalf("liste: %v", err)
	}
	return res.StatusCode, list, ""
}

func keysOf(list []store.Notification) []string {
	k := []string{}
	for _, n := range list {
		k = append(k, n.Key)
	}
	sort.Strings(k)
	return k
}

func same(a, b []string) bool { return strings.Join(a, ",") == strings.Join(b, ",") }

// activeByRule ist die Regel der Oberfläche (notifIsActive): nicht behoben ODER (kritisch und unbestätigt).
func activeByRule(list []store.Notification) []store.Notification {
	out := []store.Notification{}
	for _, n := range list {
		if n.ResolvedAt.IsZero() || (n.Severity == store.SeverityCritical && n.AckedAt.IsZero()) {
			out = append(out, n)
		}
	}
	return out
}

func TestNotificationsNeedPermission(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	raise(t, svc, "a", store.SeverityWarning)
	id := notifID(t, e.store, "a")
	e.createUser(admin, "leser", rbac.NotificationsRead)
	e.createUser(admin, "melder", rbac.NotificationsManage)
	e.createUser(admin, "niemand")
	reader := e.login("leser", "passwort-fuer-leser")
	manager := e.login("melder", "passwort-fuer-melder")
	nobody := e.login("niemand", "passwort-fuer-niemand")

	for _, p := range []string{"/api/v1/notifications", "/api/v1/notifications/summary", "/api/v1/notifications/events"} {
		if code, _, _ := e.do("GET", p, nobody, nil); code != http.StatusForbidden {
			t.Fatalf("%s ohne recht: %d", p, code)
		}
		if code, _, _ := e.do("GET", p, "", nil); code != http.StatusUnauthorized {
			t.Fatalf("%s ohne anmeldung: %d", p, code)
		}
	}
	if code, _, _ := e.do("GET", "/api/v1/notifications/summary", reader, nil); code != http.StatusOK {
		t.Fatalf("leser zähler: %d", code)
	}
	ackPath := "/api/v1/notifications/" + itoa(int(id)) + "/ack"
	if code, _, _ := e.do("POST", ackPath, reader, nil); code != http.StatusForbidden {
		t.Fatalf("leser darf nicht bestätigen: %d", code)
	}
	if code, _, _ := e.do("POST", ackPath, nobody, nil); code != http.StatusForbidden {
		t.Fatalf("ohne recht bestätigen: %d", code)
	}
	if code, _, _ := e.do("POST", ackPath, "", nil); code != http.StatusUnauthorized {
		t.Fatalf("bestätigen ohne anmeldung: %d", code)
	}
	if code, _, _ := e.do("POST", ackPath, manager, nil); code != http.StatusOK {
		t.Fatalf("bestätiger: %d", code)
	}
}

// Die Regel für active und all, einschließlich der Grenzfälle.
func TestNotificationsStateRule(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	ctx := context.Background()
	raise(t, svc, "a-warnung-offen", store.SeverityWarning)              // aktiv
	raise(t, svc, "b-kritisch-behoben", store.SeverityCritical)          // aktiv: kritisch und unbestätigt
	raise(t, svc, "c-warnung-behoben", store.SeverityWarning)            // nicht aktiv
	raise(t, svc, "d-kritisch-erledigt", store.SeverityCritical)         // nicht aktiv: bestätigt und behoben
	raise(t, svc, "e-kritisch-bestaetigt-offen", store.SeverityCritical) // aktiv: Ursache besteht noch
	for _, k := range []string{"b-kritisch-behoben", "c-warnung-behoben", "d-kritisch-erledigt"} {
		if _, err := e.store.ResolveNotification(ctx, k); err != nil {
			t.Fatal(err)
		}
	}
	for _, k := range []string{"d-kritisch-erledigt", "e-kritisch-bestaetigt-offen"} {
		if _, err := svc.Ack(ctx, notifID(t, e.store, k), "tester"); err != nil {
			t.Fatal(err)
		}
	}
	wantActive := []string{"a-warnung-offen", "b-kritisch-behoben", "e-kritisch-bestaetigt-offen"}
	wantAll := []string{"a-warnung-offen", "b-kritisch-behoben", "c-warnung-behoben", "d-kritisch-erledigt", "e-kritisch-bestaetigt-offen"}

	for _, q := range []string{"", "?state=active"} { // ohne Parameter gilt active
		code, list, msg := listNotifs(t, e, admin, q)
		if code != http.StatusOK || !same(keysOf(list), wantActive) {
			t.Fatalf("%q: %d %v %s", q, code, keysOf(list), msg)
		}
	}
	code, all, _ := listNotifs(t, e, admin, "?state=all")
	if code != http.StatusOK || !same(keysOf(all), wantAll) {
		t.Fatalf("all: %d %v", code, keysOf(all))
	}

	// Die Oberfläche filtert state=all nach derselben Regel: dasselbe Ergebnis wie state=active.
	if !same(keysOf(activeByRule(all)), wantActive) {
		t.Fatalf("regel der oberfläche weicht ab: %v", keysOf(activeByRule(all)))
	}

	// summary.active zählt exakt dieselbe Regel.
	code, sum, _ := e.do("GET", "/api/v1/notifications/summary", admin, nil)
	if code != http.StatusOK || sum["active"] != float64(len(wantActive)) ||
		sum["unacked_critical"] != float64(1) || sum["warnings"] != float64(1) {
		t.Fatalf("zähler: %d %v", code, sum)
	}

	// Zeitfelder: nur gesetzte Felder erscheinen (die Oberfläche prüft auf leer)
	for _, n := range all {
		if n.Key == "a-warnung-offen" && (!n.ResolvedAt.IsZero() || !n.AckedAt.IsZero()) {
			t.Fatalf("offene meldung mit zeiten: %+v", n)
		}
	}
}

func TestNotificationsInvalidState(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	raise(t, svc, "a", store.SeverityWarning)
	for _, q := range []string{
		"?state=" + url.QueryEscape("foo"),
		"?state=", // leer: nicht raten
		"?state=ACTIVE",
		"?state=" + url.QueryEscape("all "),
		"?state=" + url.QueryEscape("active,all"),
		"?state=active&state=all", // doppelt
		"?state=resolved",
	} {
		code, _, msg := listNotifs(t, e, admin, q)
		if code != http.StatusBadRequest {
			t.Fatalf("%q: erwartet 400, bekam %d", q, code)
		}
		if !strings.Contains(msg, "state") || !strings.Contains(msg, "active") || !strings.Contains(msg, "all") {
			t.Fatalf("%q: fehlermeldung nicht deutsch und erklärend: %q", q, msg)
		}
	}
	// Gültige Werte bleiben gültig, auch mit weiterem Parameter
	if code, _, _ := listNotifs(t, e, admin, "?state=all&limit=10"); code != http.StatusOK {
		t.Fatalf("state=all&limit=10: %d", code)
	}
}

// limit: 1..500, Standard 100 (wie bei den Aufträgen: unbrauchbare Werte ergeben den Standard).
func TestNotificationsLimit(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	for _, k := range []string{"eins", "zwei", "drei", "vier", "fuenf"} {
		raise(t, svc, k, store.SeverityWarning)
	}
	want := map[string]int{"?limit=1": 1, "?limit=2": 2, "?limit=5": 5, "?limit=0": 5, "?limit=501": 5, "?limit=abc": 5, "": 5, "?state=all&limit=3": 3}
	for q, n := range want {
		code, list, msg := listNotifs(t, e, admin, q)
		if code != http.StatusOK || len(list) != n {
			t.Fatalf("%q: %d, %d meldungen, erwartet %d (%s)", q, code, len(list), n, msg)
		}
	}
	// neueste zuerst
	_, list, _ := listNotifs(t, e, admin, "?limit=2")
	if list[0].Key != "fuenf" || list[1].Key != "vier" {
		t.Fatalf("reihenfolge: %v", keysOf(list))
	}
}

func TestNotificationAck(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	raise(t, svc, "disk.full:/", store.SeverityCritical)
	id := notifID(t, e.store, "disk.full:/")
	path := "/api/v1/notifications/" + itoa(int(id)) + "/ack"

	if code, body, _ := e.do("POST", path, admin, nil); code != http.StatusOK || body["acked_by"] == nil || body["acked_at"] == nil {
		t.Fatalf("bestätigen: %d %v", code, body)
	}
	if !e.auditHas("notification.ack", "ok") {
		t.Fatal("bestätigung nicht im protokoll")
	}
	if code, _, _ := e.do("POST", path, admin, nil); code != http.StatusConflict {
		t.Fatalf("zweite bestätigung: %d", code)
	}
	if code, _, _ := e.do("POST", "/api/v1/notifications/999999/ack", admin, nil); code != http.StatusNotFound {
		t.Fatalf("unbekannt: %d", code)
	}
	if !e.auditHas("notification.ack", "abgelehnt") {
		t.Fatal("abgelehnte bestätigung nicht im protokoll")
	}
	for _, bad := range []string{"abc", "0", "-3"} {
		if code, _, _ := e.do("POST", "/api/v1/notifications/"+bad+"/ack", admin, nil); code != http.StatusBadRequest {
			t.Fatalf("id %q: %d", bad, code)
		}
	}
	// Kritisch, bestätigt, Ursache besteht noch: bleibt aktiv; summary zählt sie, aber nicht als unbestätigt
	code, sum, _ := e.do("GET", "/api/v1/notifications/summary", admin, nil)
	if code != http.StatusOK || sum["active"] != float64(1) || sum["unacked_critical"] != float64(0) {
		t.Fatalf("zähler nach bestätigung: %v", sum)
	}
}

func TestNotificationsUnavailable(t *testing.T) {
	e := newEnv(t) // ohne Benachrichtigungsdienst
	admin := e.setupAdmin()
	for _, p := range []string{"/api/v1/notifications", "/api/v1/notifications/summary", "/api/v1/notifications/events"} {
		if code, _, _ := e.do("GET", p, admin, nil); code != http.StatusServiceUnavailable {
			t.Fatalf("%s: %d", p, code)
		}
	}
}

func openNotifStream(t *testing.T, e *env, cookie string) *http.Response {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	t.Cleanup(cancel)
	req, _ := http.NewRequestWithContext(ctx, "GET", e.srv.URL+"/api/v1/notifications/events", nil)
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { res.Body.Close() })
	return res
}

func TestNotificationEventsStream(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	res := openNotifStream(t, e, admin)
	if res.StatusCode != http.StatusOK || !strings.HasPrefix(res.Header.Get("Content-Type"), "text/event-stream") {
		t.Fatalf("%d %s", res.StatusCode, res.Header.Get("Content-Type"))
	}
	// Das Abo steht, sobald die Antwort da ist
	raise(t, svc, "broker.down", store.SeverityCritical)

	got := make(chan store.Notification, 1)
	go func() {
		sc := bufio.NewScanner(res.Body)
		event := ""
		for sc.Scan() {
			line := sc.Text()
			switch {
			case strings.HasPrefix(line, "event: "):
				event = strings.TrimPrefix(line, "event: ")
			case strings.HasPrefix(line, "data: ") && event == "notification":
				var n store.Notification
				if json.Unmarshal([]byte(strings.TrimPrefix(line, "data: ")), &n) == nil {
					got <- n
					return
				}
			}
		}
	}()
	select {
	case n := <-got:
		if n.Key != "broker.down" || n.Severity != store.SeverityCritical {
			t.Fatalf("ereignis: %+v", n)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("kein ereignis empfangen")
	}
}

func TestNotificationEventsEndOnShutdown(t *testing.T) {
	e, svc, admin := notifyEnv(t, 0)
	res := openNotifStream(t, e, admin)
	done := make(chan error, 1)
	go func() { _, err := io.Copy(io.Discard, res.Body); done <- err }()
	svc.CloseSubscribers()
	select {
	case err := <-done:
		if err != nil {
			t.Fatalf("strom endete mit fehler: %v", err)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("strom endet nicht nach CloseSubscribers")
	}
}

func TestNotificationEventsEndWhenPermissionRevoked(t *testing.T) {
	e, _, admin := notifyEnv(t, 30*time.Millisecond)
	e.createUser(admin, "leser", rbac.NotificationsRead)
	reader := e.login("leser", "passwort-fuer-leser")
	code, me, _ := e.do("GET", "/api/v1/me", reader, nil)
	if code != http.StatusOK {
		t.Fatalf("me: %d", code)
	}
	uid := int(me["id"].(float64))

	res := openNotifStream(t, e, reader)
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
