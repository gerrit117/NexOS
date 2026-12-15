package api

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

// sicherungsRestic ersetzt restic (gleiches Skript wie in internal/backup/backup_test.go).
// Es protokolliert jeden Aufruf im Steuerordner und verhält sich nach den Steuerdateien dort:
//
//	exit.<befehl>    Exitcode (Standard 0)
//	stdout.<befehl>  Ausgabe auf Stdout, stderr.<befehl> auf Stderr
//	block.<befehl>   der Befehl wartet auf SIGTERM (höchstens 2 Minuten) und schreibt dann term.marke
//	passwort         erwartetes Passwort; bei Abweichung Exitcode 12 (außer bei init)
const sicherungsRestic = `#!/bin/sh
CTL='@CTL@'
n=$(cat "$CTL/zaehler" 2>/dev/null || echo 0)
n=$((n+1))
echo "$n" > "$CTL/zaehler"
printf '%s\n' "$@" > "$CTL/aufruf-$n.args"
env > "$CTL/aufruf-$n.env"
pwd -P > "$CTL/aufruf-$n.cwd"
cat > "$CTL/aufruf-$n.stdin"
repo=; sub=; prev=
for a in "$@"; do
	if [ "$prev" = --repo ]; then repo=$a; prev=; continue; fi
	if [ "$prev" = --password-file ]; then prev=; continue; fi
	case "$a" in
		--repo|--password-file) prev=$a ;;
		-*) ;;
		*) sub=$a; break ;;
	esac
done
echo "$sub" > "$CTL/aufruf-$n.sub"
if [ -f "$CTL/block.$sub" ]; then
	trap 'echo "$sub" > "$CTL/term.marke"; exit 143' TERM
	: > "$CTL/gestartet.$sub"
	i=0
	while [ -d "$CTL" ] && [ "$i" -lt 2400 ]; do sleep 0.05; i=$((i+1)); done
	exit 99
fi
if [ -f "$CTL/passwort" ] && [ "$sub" != init ] && [ "$(cat "$CTL/aufruf-$n.stdin")" != "$(cat "$CTL/passwort")" ]; then
	echo "Fatal: wrong password or no key found" >&2
	exit 12
fi
code=$(cat "$CTL/exit.$sub" 2>/dev/null || echo 0)
if [ -f "$CTL/stdout.$sub" ]; then
	cat "$CTL/stdout.$sub"
elif [ "$sub" = backup ] && [ "$code" = 0 ]; then
	# Echtes restic meldet bei Erfolg immer eine Zusammenfassung; ohne sie gilt die Sicherung als nicht bestätigt.
	echo '{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":1,"data_added":1}'
fi
[ -f "$CTL/stderr.$sub" ] && cat "$CTL/stderr.$sub" >&2
if [ "$sub" = init ] && [ "$code" = 0 ]; then mkdir -p "$repo"; fi
exit "$code"
`

const sicherungsPasswort = "Archiv-Passwort-4711-xyz"

type puffer struct {
	mu sync.Mutex
	b  bytes.Buffer
}

func (p *puffer) Write(b []byte) (int, error) {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.b.Write(b)
}

func (p *puffer) String() string {
	p.mu.Lock()
	defer p.mu.Unlock()
	return p.b.String()
}

// sicherungsEnv ist ein Server mit Sicherungsdienst (falsches restic, Temp-Ordner) und Auftragsverwaltung.
type sicherungsEnv struct {
	*env
	admin                      string
	runner                     *jobs.Runner
	svc                        *backup.Service
	root, state, data, targets string
	ctl                        string
	logs                       *puffer
	antworten                  []string
}

func newSicherungsEnv(t *testing.T) *sicherungsEnv {
	t.Helper()
	return newSicherungsEnvMit(t, 1)
}

// newSicherungsEnvMit wie newSicherungsEnv, mit der angegebenen Zahl an Auftrags-Arbeitern.
func newSicherungsEnvMit(t *testing.T, arbeiter int) *sicherungsEnv {
	t.Helper()
	if runtime.GOOS != "linux" {
		t.Skip("braucht Linux (sh, /dev/stdin)")
	}
	e := newEnv(t)
	root := t.TempDir()
	b := &sicherungsEnv{
		env: e, root: root, logs: &puffer{},
		state: filepath.Join(root, "zustand"), data: filepath.Join(root, "daten"),
		targets: filepath.Join(root, "ziele"), ctl: filepath.Join(root, "steuerung"),
	}
	for _, d := range []string{
		b.state, b.ctl, filepath.Join(root, "bin"), filepath.Join(b.state, "tls"),
		filepath.Join(b.data, "fotos"), filepath.Join(b.data, "musik"), filepath.Join(b.targets, "lokal"),
	} {
		if err := os.MkdirAll(d, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	script := filepath.Join(root, "bin", "restic")
	if err := os.WriteFile(script, []byte(strings.ReplaceAll(sicherungsRestic, "@CTL@", b.ctl)), 0o755); err != nil {
		t.Fatal(err)
	}
	key := make([]byte, 32)
	if _, err := rand.Read(key); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(b.state, "secret.key"), key, 0o600); err != nil {
		t.Fatal(err)
	}
	// Freigabe für neue Archive, wie sie das Paket für „lokal“ anlegt.
	if err := os.WriteFile(filepath.Join(b.targets, "lokal", ".nexos-target"), nil, 0o600); err != nil {
		t.Fatal(err)
	}

	log := slog.New(slog.NewTextHandler(b.logs, nil))
	b.runner = jobs.New(e.store, log, arbeiter)
	t.Cleanup(b.runner.Close) // läuft nach srv.Close, vor st.Close
	b.svc = &backup.Service{State: b.state, Data: b.data, Targets: b.targets, Restic: script, Log: log}
	s := New(Config{
		Store: e.store, SetupCodePath: e.code, Logger: log, Jobs: b.runner, Backup: b.svc,
		SystemStatus: func() (*sysinfo.Status, error) { return &sysinfo.Status{Hostname: "test"}, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	b.admin = e.setupAdmin()
	return b
}

// roh schickt eine Anfrage und merkt sich die unveränderte Antwort (für die Suche nach dem Passwort).
func (b *sicherungsEnv) roh(method, path, cookie string, body any, hdr ...string) (int, []byte) {
	b.t.Helper()
	var rd io.Reader
	if body != nil {
		j, err := json.Marshal(body)
		if err != nil {
			b.t.Fatal(err)
		}
		rd = bytes.NewReader(j)
	}
	req, err := http.NewRequest(method, b.srv.URL+path, rd)
	if err != nil {
		b.t.Fatal(err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/json")
	}
	if cookie != "" {
		req.AddCookie(&http.Cookie{Name: sessionCookie, Value: cookie})
	}
	for i := 0; i+1 < len(hdr); i += 2 {
		req.Header.Set(hdr[i], hdr[i+1])
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		b.t.Fatal(err)
	}
	defer res.Body.Close()
	data, err := io.ReadAll(res.Body)
	if err != nil {
		b.t.Fatal(err)
	}
	b.antworten = append(b.antworten, string(data))
	return res.StatusCode, data
}

func (b *sicherungsEnv) json(method, path, cookie string, body any) (int, map[string]any) {
	b.t.Helper()
	code, data := b.roh(method, path, cookie, body)
	out := map[string]any{}
	_ = json.Unmarshal(data, &out)
	return code, out
}

func profilJSON(name string, quellen []string, ausschluss []string, ziel string) map[string]any {
	return map[string]any{"name": name, "sources": quellen, "exclude": ausschluss, "target": ziel}
}

func gueltigesProfil() map[string]any {
	return profilJSON("Täglich Fotos", []string{"system", "data/fotos"}, []string{"fotos/*.tmp"}, "lokal")
}

func (b *sicherungsEnv) lauf(profil map[string]any, pw string, neu bool) (int, map[string]any) {
	b.t.Helper()
	return b.json("POST", "/api/v1/backups/run", b.admin, map[string]any{"profile": profil, "password": pw, "initialize": neu})
}

// start startet einen Lauf, erwartet 202 und liefert die Auftrags-ID.
func (b *sicherungsEnv) start(profil map[string]any, pw string, neu bool) int64 {
	b.t.Helper()
	code, body := b.lauf(profil, pw, neu)
	id, ok := body["id"].(float64)
	if code != http.StatusAccepted || !ok || id <= 0 {
		b.t.Fatalf("Start: %d %v", code, body)
	}
	return int64(id)
}

func (b *sicherungsEnv) steuer(name, inhalt string) {
	b.t.Helper()
	if err := os.WriteFile(filepath.Join(b.ctl, name), []byte(inhalt), 0o600); err != nil {
		b.t.Fatal(err)
	}
}

type resticAufruf struct {
	Nr            int
	Sub           string
	Args          []string
	Stdin, EnvRoh string
}

func (b *sicherungsEnv) aufrufe() []resticAufruf {
	b.t.Helper()
	raw, err := os.ReadFile(filepath.Join(b.ctl, "zaehler"))
	if os.IsNotExist(err) {
		return nil
	}
	if err != nil {
		b.t.Fatal(err)
	}
	n, err := strconv.Atoi(strings.TrimSpace(string(raw)))
	if err != nil {
		b.t.Fatal(err)
	}
	var out []resticAufruf
	for i := 1; i <= n; i++ {
		datei := func(endung string) string {
			d, err := os.ReadFile(filepath.Join(b.ctl, fmt.Sprintf("aufruf-%d.%s", i, endung)))
			if err != nil && !os.IsNotExist(err) {
				b.t.Fatal(err)
			}
			return string(d)
		}
		a := resticAufruf{Nr: i, Sub: strings.TrimSpace(datei("sub")), Stdin: datei("stdin"), EnvRoh: datei("env")}
		if args := datei("args"); args != "" {
			a.Args = strings.Split(strings.TrimSuffix(args, "\n"), "\n")
		}
		out = append(out, a)
	}
	return out
}

func befehleListe(as []resticAufruf) []string {
	out := []string{}
	for _, a := range as {
		out = append(out, a.Sub)
	}
	return out
}

func (b *sicherungsEnv) warteAufDatei(name string) {
	b.t.Helper()
	ende := time.Now().Add(10 * time.Second)
	for time.Now().Before(ende) {
		if _, err := os.Stat(filepath.Join(b.ctl, name)); err == nil {
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	b.t.Fatalf("%s erscheint nicht im Steuerordner", name)
}

func (b *sicherungsEnv) auftrag(id int64) *store.Job {
	b.t.Helper()
	j, err := b.store.JobByID(context.Background(), id)
	if err != nil {
		b.t.Fatal(err)
	}
	return j
}

func (b *sicherungsEnv) profile() []any {
	b.t.Helper()
	code, body := b.json("GET", "/api/v1/backups", b.admin, nil)
	list, ok := body["profiles"].([]any)
	if code != http.StatusOK || !ok {
		b.t.Fatalf("GET /backups: %d %v", code, body)
	}
	return list
}

func (b *sicherungsEnv) auftragsAnzahl() int {
	b.t.Helper()
	list, err := b.store.ListJobs(context.Background(), 500)
	if err != nil {
		b.t.Fatal(err)
	}
	return len(list)
}

func (b *sicherungsEnv) auditEintrag(aktion string) *store.AuditEntry {
	b.t.Helper()
	list, err := b.store.ListAudit(context.Background(), 500)
	if err != nil {
		b.t.Fatal(err)
	}
	for i := range list {
		if list[i].Action == aktion {
			return &list[i]
		}
	}
	return nil
}

// ---------- Zugriff ----------

func TestSicherungenAuflisten(t *testing.T) {
	b := newSicherungsEnv(t)
	code, body := b.json("GET", "/api/v1/backups", b.admin, nil)
	if code != http.StatusOK {
		t.Fatalf("%d %v", code, body)
	}
	if list, ok := body["profiles"].([]any); !ok || len(list) != 0 {
		t.Fatalf("profiles: %#v, erwartet leere Liste (nicht null)", body["profiles"])
	}
	opt, ok := body["options"].(map[string]any)
	if !ok {
		t.Fatalf("options fehlt: %v", body)
	}
	if opt["available"] != true {
		t.Errorf("available: %v", opt["available"])
	}
	if data, _ := opt["data"].([]any); len(data) != 2 || data[0] != "fotos" || data[1] != "musik" {
		t.Errorf("data: %v", opt["data"])
	}
	ziele, _ := opt["targets"].([]any)
	if len(ziele) != 1 {
		t.Fatalf("targets: %v", opt["targets"])
	}
	z := ziele[0].(map[string]any)
	if z["name"] != "lokal" || z["hasArchive"] != false || z["free"].(float64) <= 0 {
		t.Errorf("Ziel: %v", z)
	}

	// Ein Archiv am Ziel erscheint als hasArchive
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	_, body = b.json("GET", "/api/v1/backups", b.admin, nil)
	z = body["options"].(map[string]any)["targets"].([]any)[0].(map[string]any)
	if z["hasArchive"] != true {
		t.Errorf("Ziel mit Archiv: %v", z)
	}
}

func TestSicherungenNurFuerAdmins(t *testing.T) {
	b := newSicherungsEnv(t)
	b.createUser(b.admin, "alle", allPermissions...)
	b.createUser(b.admin, "niemand")
	alle := b.login("alle", "passwort-fuer-alle")
	niemand := b.login("niemand", "passwort-fuer-niemand")

	// Ein vorhandenes Profil darf durch keinen der Versuche verändert werden.
	if code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, gueltigesProfil()); code != http.StatusNoContent {
		t.Fatalf("Profil anlegen: %d %v", code, body)
	}
	anfragen := []struct {
		name, method, path string
		body               any
	}{
		{"Liste", "GET", "/api/v1/backups", nil},
		{"Profil speichern", "PUT", "/api/v1/backups/profile", profilJSON("Fremd", []string{"system"}, nil, "lokal")},
		{"Profil löschen", "DELETE", "/api/v1/backups/profile", map[string]any{"name": "Täglich Fotos"}},
		{"Sicherung starten", "POST", "/api/v1/backups/run", map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort}},
	}
	for _, a := range anfragen {
		if code, _ := b.roh(a.method, a.path, "", a.body); code != http.StatusUnauthorized {
			t.Errorf("%s ohne Anmeldung: erwartet 401, bekam %d", a.name, code)
		}
		if code, _ := b.roh(a.method, a.path, "gefaelschtes-token", a.body); code != http.StatusUnauthorized {
			t.Errorf("%s mit gefälschtem Token: erwartet 401, bekam %d", a.name, code)
		}
		for name, cookie := range map[string]string{"alle Einzelrechte": alle, "keine Rechte": niemand} {
			if code, _ := b.roh(a.method, a.path, cookie, a.body); code != http.StatusForbidden {
				t.Errorf("%s mit %s: erwartet 403, bekam %d", a.name, name, code)
			}
		}
	}
	if !b.auditHas("authz.denied", "abgelehnt") {
		t.Error("abgelehnter Zugriff fehlt im Protokoll")
	}
	// Keine Nebenwirkungen
	list := b.profile()
	if len(list) != 1 || list[0].(map[string]any)["name"] != "Täglich Fotos" {
		t.Errorf("Profile nach den abgelehnten Anfragen: %v", list)
	}
	if n := b.auftragsAnzahl(); n != 0 {
		t.Errorf("%d Aufträge angelegt", n)
	}
	if as := b.aufrufe(); len(as) != 0 {
		t.Errorf("restic wurde %d-mal aufgerufen", len(as))
	}
}

func TestSicherungenNichtEingerichtet(t *testing.T) {
	// ohne Sicherungsdienst
	e := newEnv(t)
	admin := e.setupAdmin()
	for _, a := range []struct{ method, path string }{
		{"GET", "/api/v1/backups"}, {"PUT", "/api/v1/backups/profile"},
		{"DELETE", "/api/v1/backups/profile"}, {"POST", "/api/v1/backups/run"},
	} {
		if code, body, _ := e.do(a.method, a.path, admin, map[string]any{}); code != http.StatusServiceUnavailable {
			t.Errorf("%s %s ohne Dienst: erwartet 503, bekam %d %v", a.method, a.path, code, body)
		}
	}

	// mit Sicherungsdienst, aber ohne Auftragsverwaltung
	b := newSicherungsEnv(t)
	s := New(Config{
		Store: b.store, SetupCodePath: b.code, Backup: b.svc,
		Logger: slog.New(slog.NewTextHandler(io.Discard, nil)),
	})
	srv := httptest.NewServer(s.Handler())
	defer srv.Close()
	rd, _ := json.Marshal(map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort})
	req, _ := http.NewRequest("POST", srv.URL+"/api/v1/backups/run", bytes.NewReader(rd))
	req.Header.Set("Content-Type", "application/json")
	req.AddCookie(&http.Cookie{Name: sessionCookie, Value: b.admin})
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusServiceUnavailable {
		t.Errorf("Start ohne Auftragsverwaltung: erwartet 503, bekam %d", res.StatusCode)
	}
	if as := b.aufrufe(); len(as) != 0 {
		t.Errorf("restic wurde %d-mal aufgerufen", len(as))
	}
}

func TestSicherungFremdeHerkunftAbgelehnt(t *testing.T) {
	b := newSicherungsEnv(t)
	body := map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort}
	for _, h := range [][]string{
		{"Origin", "https://boese-seite.example"},
		{"Sec-Fetch-Site", "cross-site"},
	} {
		if code, _ := b.roh("POST", "/api/v1/backups/run", b.admin, body, h...); code != http.StatusForbidden {
			t.Errorf("%v: erwartet 403, bekam %d", h, code)
		}
	}
	if code, _ := b.roh("PUT", "/api/v1/backups/profile", b.admin, gueltigesProfil(), "Origin", "https://boese-seite.example"); code != http.StatusForbidden {
		t.Errorf("Profil speichern mit fremder Herkunft: %d", code)
	}
	if n := b.auftragsAnzahl(); n != 0 {
		t.Errorf("%d Aufträge angelegt", n)
	}
	if list := b.profile(); len(list) != 0 {
		t.Errorf("Profil gespeichert: %v", list)
	}
}

// ---------- Profile ----------

func TestSicherungProfilSpeichernPruefung(t *testing.T) {
	b := newSicherungsEnv(t)
	for _, tc := range []struct {
		name string
		p    map[string]any
		want string
	}{
		{"Name mit Komma", profilJSON("a,b", []string{"system"}, nil, "lokal"), "Profilname prüfen"},
		{"Name leer", profilJSON("", []string{"system"}, nil, "lokal"), "Profilname prüfen"},
		{"Ziel unbekannt", profilJSON("x", []string{"system"}, nil, "gibtsnicht"), "Sicherungsziel nicht verfügbar"},
		{"Ziel mit Rückweg", profilJSON("x", []string{"system"}, nil, "../ziele/lokal"), "Sicherungsziel nicht verfügbar"},
		{"keine Quellen", profilJSON("x", []string{}, nil, "lokal"), "Quellen und Ausschlüsse prüfen"},
		{"Quelle unbekannt", profilJSON("x", []string{"data/gibtsnicht"}, nil, "lokal"), "Datenquelle nicht verfügbar"},
		{"Quelle doppelt", profilJSON("x", []string{"system", "system"}, nil, "lokal"), "Doppelte Quelle"},
		{"Ausschluss mit ..", profilJSON("x", []string{"data/fotos"}, []string{"fotos/.."}, "lokal"), "Ausschluss muss unter einem ausgewählten Datenordner liegen"},
		{"Ausschluss ungültiges Muster", profilJSON("x", []string{"data/fotos"}, []string{"fotos/["}, "lokal"), "Ungültiges Ausschlussmuster"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, tc.p)
			msg, _ := body["error"].(string)
			if code != http.StatusBadRequest || !strings.Contains(msg, tc.want) {
				t.Fatalf("erwartet 400 mit %q, bekam %d %v", tc.want, code, body)
			}
		})
	}
	// ein unbekanntes Feld und kaputtes JSON
	if code, _ := b.roh("PUT", "/api/v1/backups/profile", b.admin, map[string]any{"name": "x", "sources": []string{"system"}, "target": "lokal", "passwort": "x"}); code != http.StatusBadRequest {
		t.Errorf("unbekanntes Feld: erwartet 400, bekam %d", code)
	}
	if code, _ := b.roh("PUT", "/api/v1/backups/profile", b.admin, nil); code != http.StatusBadRequest {
		t.Errorf("ohne Inhalt: erwartet 400, bekam %d", code)
	}
	// Nichts davon wurde gespeichert oder protokolliert.
	if list := b.profile(); len(list) != 0 {
		t.Errorf("gespeichert: %v", list)
	}
	if e := b.auditEintrag("backup.profile.save"); e != nil {
		t.Errorf("abgelehnte Profile im Protokoll: %+v", e)
	}
}

func TestSicherungProfilSpeichernUndUeberschreiben(t *testing.T) {
	b := newSicherungsEnv(t)
	p := gueltigesProfil()
	if code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, p); code != http.StatusNoContent {
		t.Fatalf("%d %v", code, body)
	}
	list := b.profile()
	if len(list) != 1 {
		t.Fatalf("Profile: %v", list)
	}
	got := list[0].(map[string]any)
	if got["name"] != "Täglich Fotos" || got["target"] != "lokal" ||
		fmt.Sprint(got["sources"]) != "[system data/fotos]" || fmt.Sprint(got["exclude"]) != "[fotos/*.tmp]" {
		t.Errorf("gespeichertes Profil: %v", got)
	}
	e := b.auditEintrag("backup.profile.save")
	if e == nil || e.Target != "Täglich Fotos" || e.Result != "ok" || e.Username != "admin" {
		t.Errorf("Protokolleintrag: %+v", e)
	}

	// Überschreiben und ein zweites Profil
	p["sources"] = []string{"tls", "data/musik"}
	p["exclude"] = []string{}
	if code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, p); code != http.StatusNoContent {
		t.Fatalf("%d %v", code, body)
	}
	if code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, profilJSON("Alpha", []string{"packages"}, []string{}, "lokal")); code != http.StatusNoContent {
		t.Fatalf("%d %v", code, body)
	}
	list = b.profile()
	if len(list) != 2 || list[0].(map[string]any)["name"] != "Alpha" || fmt.Sprint(list[1].(map[string]any)["sources"]) != "[tls data/musik]" {
		t.Fatalf("Profile nach Überschreiben: %v", list)
	}
}

func TestSicherungProfilLoeschen(t *testing.T) {
	b := newSicherungsEnv(t)
	for _, n := range []string{"Eins", "Zwei"} {
		if code, body := b.json("PUT", "/api/v1/backups/profile", b.admin, profilJSON(n, []string{"system"}, []string{}, "lokal")); code != http.StatusNoContent {
			t.Fatalf("%d %v", code, body)
		}
	}
	if code, body := b.json("DELETE", "/api/v1/backups/profile", b.admin, map[string]any{"name": "Eins"}); code != http.StatusNoContent {
		t.Fatalf("%d %v", code, body)
	}
	list := b.profile()
	if len(list) != 1 || list[0].(map[string]any)["name"] != "Zwei" {
		t.Fatalf("nach dem Löschen: %v", list)
	}
	if e := b.auditEintrag("backup.profile.delete"); e == nil || e.Target != "Eins" || e.Result != "ok" {
		t.Errorf("Protokolleintrag: %+v", e)
	}
	// Ein nicht vorhandenes Profil zu löschen ist kein Fehler.
	if code, body := b.json("DELETE", "/api/v1/backups/profile", b.admin, map[string]any{"name": "gibtsnicht"}); code != http.StatusNoContent {
		t.Fatalf("%d %v", code, body)
	}
	if n := len(b.profile()); n != 1 {
		t.Fatalf("Profile: %d", n)
	}
	// ohne Inhalt oder mit unbekanntem Feld
	if code, _ := b.roh("DELETE", "/api/v1/backups/profile", b.admin, nil); code != http.StatusBadRequest {
		t.Errorf("ohne Inhalt: erwartet 400, bekam %d", code)
	}
	if code, _ := b.roh("DELETE", "/api/v1/backups/profile", b.admin, map[string]any{"name": "Zwei", "alle": true}); code != http.StatusBadRequest {
		t.Errorf("unbekanntes Feld: erwartet 400, bekam %d", code)
	}
	if n := len(b.profile()); n != 1 {
		t.Fatalf("Profile: %d", n)
	}
}

// ---------- Start ----------

func TestSicherungStartPruefungDesPassworts(t *testing.T) {
	b := newSicherungsEnv(t)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	schlecht := map[string]string{
		"leer":                             "",
		"zu kurz":                          "kurz",
		"11 Bytes":                         "12345678901",
		"5 Umlaute sind 10 Bytes":          "äöüäö",
		"Zeilenumbruch am Ende":            "korrektes-passwort\n",
		"Zeilenumbruch am Anfang":          "\nkorrektes-passwort",
		"Zeilenumbruch mittendrin":         "korrektes\npasswort-1234",
		"Wagenrücklauf mittendrin":         "korrektes\rpasswort-1234",
		"Nullbyte mittendrin":              "korrektes\x00passwort-1234",
		"Leerzeichen am Anfang":            " korrektes-passwort",
		"Leerzeichen am Ende":              "korrektes-passwort ",
		"Tabulator am Ende":                "korrektes-passwort\t",
		"geschütztes Leerzeichen am Ende":  "korrektes-passwort\u00a0",
		"länger als 1024 Bytes":            strings.Repeat("a", 1025),
		"nur Leerzeichen, aber lang genug": strings.Repeat(" ", 20),
	}
	for name, pw := range schlecht {
		t.Run(name, func(t *testing.T) {
			code, body := b.lauf(gueltigesProfil(), pw, false)
			msg, _ := body["error"].(string)
			if code != http.StatusBadRequest || !strings.Contains(msg, "Archivpasswort prüfen") {
				t.Fatalf("erwartet 400 mit Passworthinweis, bekam %d %v", code, body)
			}
		})
	}
	if n := b.auftragsAnzahl(); n != 0 {
		t.Fatalf("%d Aufträge trotz ungültiger Passwörter", n)
	}
	if e := b.auditEintrag("backup.run"); e != nil {
		t.Fatalf("abgelehnter Start im Protokoll als gestartet: %+v", e)
	}
	if as := b.aufrufe(); len(as) != 0 {
		t.Fatalf("restic wurde %d-mal aufgerufen", len(as))
	}

	// Gerade noch gültig: genau 12 Bytes, 12 Bytes aus Umlauten, Leerzeichen im Inneren, 1024 Bytes
	for _, pw := range []string{"123456789012", "äöüäöü", "korrektes pferd batterie", strings.Repeat("b", 1024)} {
		id := b.start(gueltigesProfil(), pw, false)
		waitJob(t, b.store, id, store.JobDone)
	}
}

func TestSicherungStartUndAuftrag(t *testing.T) {
	b := newSicherungsEnv(t)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	b.steuer("stdout.backup", `{"message_type":"status","percent_done":0.5,"total_files":2,"files_done":1}`+"\n"+
		`{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":2,"data_added":2048}`+"\n")

	code, data := b.roh("POST", "/api/v1/backups/run", b.admin, map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort})
	var antwort map[string]any
	if err := json.Unmarshal(data, &antwort); err != nil || code != http.StatusAccepted || len(antwort) != 1 {
		t.Fatalf("%d %s", code, data)
	}
	id := int64(antwort["id"].(float64))
	waitJob(t, b.store, id, store.JobDone)

	j := b.auftrag(id)
	_, me, _ := b.do("GET", "/api/v1/me", b.admin, nil)
	if j.Kind != "Sicherung" || j.UserID != int64(me["id"].(float64)) || j.Progress != 100 || j.Error != "" {
		t.Fatalf("Auftrag: %+v", j)
	}
	if !strings.HasPrefix(j.Message, "Snapshot 01234567: 2 neue Dateien, 2,0 KiB neu gespeichert") {
		t.Errorf("Abschlussmeldung: %q", j.Message)
	}
	// über die Schnittstelle sichtbar
	if code, body := b.json("GET", "/api/v1/jobs/"+strconv.FormatInt(id, 10), b.admin, nil); code != http.StatusOK || body["kind"] != "Sicherung" || body["state"] != store.JobDone {
		t.Errorf("GET /jobs/%d: %d %v", id, code, body)
	}

	// Protokoll
	e := b.auditEintrag("backup.run")
	if e == nil || e.Result != "ok" || e.Target != strconv.FormatInt(id, 10) || e.Detail != "Täglich Fotos" || e.Username != "admin" {
		t.Errorf("Protokolleintrag backup.run: %+v", e)
	}

	// Ablauf bei restic: Zugriff prüfen, sichern, Archiv prüfen; das Passwort kam über Stdin
	as := b.aufrufe()
	if want := []string{"cat", "backup", "check"}; !slices.Equal(befehleListe(as), want) {
		t.Fatalf("Aufrufe: %v", befehleListe(as))
	}
	for _, a := range as {
		if a.Stdin != sicherungsPasswort+"\n" {
			t.Errorf("%s: Stdin %q", a.Sub, a.Stdin)
		}
		if !slices.Contains(a.Args, "--no-cache") || !slices.Contains(a.Args, "/dev/stdin") {
			t.Errorf("%s: Argumente %q", a.Sub, a.Args)
		}
	}
	if !slices.Contains(as[1].Args, "profil:Täglich Fotos") {
		t.Errorf("Tag des Profils fehlt: %q", as[1].Args)
	}
}

func TestSicherungFalschesPasswortGibtKlartext(t *testing.T) {
	b := newSicherungsEnv(t)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	b.steuer("passwort", "Das-richtige-Passwort-1\n")

	id := b.start(gueltigesProfil(), "Das-falsche-Passwort-2", false)
	waitJob(t, b.store, id, store.JobFailed)
	j := b.auftrag(id)
	if j.Error != "Archivpasswort falsch" {
		t.Fatalf("Auftrag: %+v", j)
	}
	if want := []string{"cat"}; !slices.Equal(befehleListe(b.aufrufe()), want) {
		t.Fatalf("nach dem falschen Passwort darf nichts mehr folgen: %v", befehleListe(b.aufrufe()))
	}
	// Der Start selbst war „ok“ (der Auftrag wurde angenommen); das Ergebnis steht im Auftrag.
	if e := b.auditEintrag("backup.run"); e == nil || e.Result != "ok" {
		t.Errorf("Protokolleintrag: %+v", e)
	}

	// Mit dem richtigen Passwort geht es durch
	id = b.start(gueltigesProfil(), "Das-richtige-Passwort-1", false)
	waitJob(t, b.store, id, store.JobDone)
}

func TestSicherungFehlerAlsKlartextImAuftrag(t *testing.T) {
	for _, tc := range []struct {
		name, ctl, code, want string
	}{
		{"Archiv gesperrt", "exit.cat", "11", "gesperrt"},
		{"kein Archiv", "exit.cat", "10", "Kein Archiv am Ziel gefunden"},
		{"unvollständig", "exit.backup", "3", "Sicherung unvollständig"},
		{"Sicherung fehlgeschlagen", "exit.backup", "1", "Sicherung fehlgeschlagen"},
		{"Prüfung fehlgeschlagen", "exit.check", "1", "Archivprüfung fehlgeschlagen"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			b := newSicherungsEnv(t)
			if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
				t.Fatal(err)
			}
			b.steuer(tc.ctl, tc.code)
			b.steuer("stderr."+strings.TrimPrefix(tc.ctl, "exit."), "Fatal: interne Einzelheit "+b.targets+"\n")
			id := b.start(gueltigesProfil(), sicherungsPasswort, false)
			waitJob(t, b.store, id, store.JobFailed)
			j := b.auftrag(id)
			if !strings.Contains(j.Error, tc.want) {
				t.Fatalf("Auftrag: %+v", j)
			}
			if strings.Contains(j.Error+j.Message, "interne Einzelheit") || strings.Contains(j.Error+j.Message, b.targets) {
				t.Errorf("Ausgabe von restic gelangt in den Auftrag: %+v", j)
			}
		})
	}
}

func TestSicherungNeuesArchivAnlegen(t *testing.T) {
	b := newSicherungsEnv(t)
	id := b.start(gueltigesProfil(), sicherungsPasswort, true)
	waitJob(t, b.store, id, store.JobDone)
	if want := []string{"init", "cat", "backup", "check"}; !slices.Equal(befehleListe(b.aufrufe()), want) {
		t.Fatalf("Aufrufe: %v", befehleListe(b.aufrufe()))
	}
	// jetzt ist das Archiv da; „neu anlegen“ ist belegt
	n := len(b.aufrufe())
	id = b.start(gueltigesProfil(), sicherungsPasswort, true)
	waitJob(t, b.store, id, store.JobFailed)
	if j := b.auftrag(id); !strings.Contains(j.Error, "Ziel bereits belegt") {
		t.Fatalf("Auftrag: %+v", j)
	}
	if got := len(b.aufrufe()); got != n {
		t.Fatalf("restic wurde trotz belegtem Ziel aufgerufen (%d statt %d Aufrufe)", got, n)
	}
	// ohne Archiv und ohne „neu anlegen“
	_, body := b.json("GET", "/api/v1/backups", b.admin, nil)
	if body["options"].(map[string]any)["targets"].([]any)[0].(map[string]any)["hasArchive"] != true {
		t.Fatalf("Archiv nicht sichtbar: %v", body)
	}
	if err := os.RemoveAll(filepath.Join(b.targets, "lokal", "restic")); err != nil {
		t.Fatal(err)
	}
	id = b.start(gueltigesProfil(), sicherungsPasswort, false)
	waitJob(t, b.store, id, store.JobFailed)
	if j := b.auftrag(id); !strings.Contains(j.Error, "Kein Archiv am Ziel") {
		t.Fatalf("Auftrag: %+v", j)
	}
}

func TestSicherungStartMitUngueltigemProfil(t *testing.T) {
	b := newSicherungsEnv(t)
	p := gueltigesProfil()
	p["name"] = "a,b"
	code, body := b.lauf(p, sicherungsPasswort, false)
	if msg, _ := body["error"].(string); code != http.StatusBadRequest || !strings.Contains(msg, "Profilname prüfen") {
		t.Fatalf("%d %v", code, body)
	}
	p = gueltigesProfil()
	p["target"] = "gibtsnicht"
	if code, _ := b.lauf(p, sicherungsPasswort, false); code != http.StatusBadRequest {
		t.Fatalf("%d", code)
	}
	// unbekannte Felder und kaputter Inhalt
	if code, _ := b.roh("POST", "/api/v1/backups/run", b.admin, map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort, "zeitplan": "täglich"}); code != http.StatusBadRequest {
		t.Fatalf("unbekanntes Feld: %d", code)
	}
	if code, _ := b.roh("POST", "/api/v1/backups/run", b.admin, nil); code != http.StatusBadRequest {
		t.Fatalf("ohne Inhalt: %d", code)
	}
	if n := b.auftragsAnzahl(); n != 0 {
		t.Fatalf("%d Aufträge angelegt", n)
	}
}

func TestSicherungResticFehlt(t *testing.T) {
	b := newSicherungsEnv(t)
	b.svc.Restic = filepath.Join(b.root, "bin", "gibtsnicht")
	_, body := b.json("GET", "/api/v1/backups", b.admin, nil)
	if body["options"].(map[string]any)["available"] != false {
		t.Errorf("available: %v", body["options"])
	}
	code, body := b.lauf(gueltigesProfil(), sicherungsPasswort, true)
	if msg, _ := body["error"].(string); code != http.StatusServiceUnavailable || !strings.Contains(msg, "Restic ist nicht installiert") {
		t.Fatalf("%d %v", code, body)
	}
	if n := b.auftragsAnzahl(); n != 0 {
		t.Fatalf("%d Aufträge angelegt", n)
	}
}

// Ein Benutzer, dem nach dem Start das Adminrecht entzogen wird, darf seinen wartenden Auftrag nicht mehr ausführen.
func TestSicherungAdminrechtWirdBeimStartErneutGeprueft(t *testing.T) {
	b := newSicherungsEnv(t)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	code, body := b.json("POST", "/api/v1/users", b.admin, map[string]any{
		"username": "admin2", "password": "passwort-fuer-admin2", "isAdmin": true, "permissions": []string{},
	})
	if code != http.StatusCreated {
		t.Fatalf("zweiten Admin anlegen: %d %v", code, body)
	}
	id2 := int(body["id"].(float64))
	admin2 := b.login("admin2", "passwort-fuer-admin2")

	// Der einzige Worker ist belegt, der Sicherungsauftrag wartet.
	frei := make(chan struct{})
	b.runner.Register("blockade", func(ctx context.Context, _ jobs.Report) error {
		select {
		case <-frei:
		case <-ctx.Done():
		}
		return nil
	})
	blockiert, err := b.runner.Submit(context.Background(), "blockade", 0)
	if err != nil {
		t.Fatal(err)
	}
	waitJob(t, b.store, blockiert, store.JobRunning)
	code, body = b.json("POST", "/api/v1/backups/run", admin2, map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort})
	if code != http.StatusAccepted {
		t.Fatalf("Start durch zweiten Admin: %d %v", code, body)
	}
	id := int64(body["id"].(float64))
	if j := b.auftrag(id); j.State != store.JobQueued {
		t.Fatalf("Auftrag sollte warten: %+v", j)
	}

	// Rechte entziehen, dann den Worker freigeben
	if code, body := b.json("PUT", "/api/v1/users/"+itoa(id2)+"/access", b.admin, map[string]any{"isAdmin": false, "permissions": []string{}}); code != http.StatusOK {
		t.Fatalf("Rechte entziehen: %d %v", code, body)
	}
	close(frei)
	waitJob(t, b.store, id, store.JobFailed)
	if j := b.auftrag(id); j.Error != "Administratorrecht nicht mehr verfügbar" {
		t.Fatalf("Auftrag: %+v", j)
	}
	if as := b.aufrufe(); len(as) != 0 {
		t.Fatalf("restic wurde trotz fehlendem Recht %d-mal aufgerufen", len(as))
	}
	// Auch ein neuer Start ist ihm jetzt verwehrt.
	if code, _ := b.json("POST", "/api/v1/backups/run", admin2, map[string]any{"profile": gueltigesProfil(), "password": sicherungsPasswort}); code != http.StatusForbidden {
		t.Fatalf("neuer Start ohne Adminrecht: %d", code)
	}
}

// Gegenprobe „Abbruch während der Sicherung“: über die Aufträge abbrechbar, restic bekommt SIGTERM.
func TestSicherungAbbruchWaehrendDerSicherung(t *testing.T) {
	b := newSicherungsEnv(t)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	b.steuer("block.backup", "")
	id := b.start(gueltigesProfil(), sicherungsPasswort, false)
	b.warteAufDatei("gestartet.backup")
	if code, _ := b.roh("POST", "/api/v1/jobs/"+strconv.FormatInt(id, 10)+"/cancel", b.admin, nil); code != http.StatusNoContent {
		t.Fatalf("Abbruch: %d", code)
	}
	waitJob(t, b.store, id, store.JobCanceled)
	if marke, err := os.ReadFile(filepath.Join(b.ctl, "term.marke")); err != nil || strings.TrimSpace(string(marke)) != "backup" {
		t.Fatalf("restic hat kein SIGTERM erhalten: %q %v", marke, err)
	}
	if want := []string{"cat", "backup"}; !slices.Equal(befehleListe(b.aufrufe()), want) {
		t.Fatalf("Aufrufe: %v", befehleListe(b.aufrufe()))
	}
	if _, err := os.Stat(filepath.Join(b.state, "backup-work")); !os.IsNotExist(err) {
		t.Fatalf("Arbeitsordner nach Abbruch noch da: %v", err)
	}
}

// Der Dienst nutzt zwei Arbeiter: Eine zweite Sicherung, die gleichzeitig anläuft, scheitert mit Klartext,
// ohne die laufende zu stören oder restic zu starten.
func TestSicherungZweiteSicherungGleichzeitig(t *testing.T) {
	b := newSicherungsEnvMit(t, 2)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}
	b.steuer("block.cat", "")
	erste := b.start(gueltigesProfil(), sicherungsPasswort, false)
	b.warteAufDatei("gestartet.cat")

	zweite := b.start(profilJSON("Musik", []string{"data/musik"}, []string{}, "lokal"), sicherungsPasswort, false)
	waitJob(t, b.store, zweite, store.JobFailed)
	if j := b.auftrag(zweite); j.Error != "Eine andere Sicherung läuft bereits" {
		t.Fatalf("zweiter Auftrag: %+v", j)
	}
	if j := b.auftrag(erste); j.State != store.JobRunning {
		t.Fatalf("der erste Auftrag darf nicht gestört werden: %+v", j)
	}
	if n := len(b.aufrufe()); n != 1 {
		t.Fatalf("restic wurde %d-mal aufgerufen, erwartet nur vom ersten Auftrag", n)
	}

	// Nach dem Abbruch des ersten ist die Sperre frei.
	if code, _ := b.roh("POST", "/api/v1/jobs/"+strconv.FormatInt(erste, 10)+"/cancel", b.admin, nil); code != http.StatusNoContent {
		t.Fatalf("Abbruch: %d", code)
	}
	waitJob(t, b.store, erste, store.JobCanceled)
	if err := os.Remove(filepath.Join(b.ctl, "block.cat")); err != nil {
		t.Fatal(err)
	}
	dritte := b.start(gueltigesProfil(), sicherungsPasswort, false)
	waitJob(t, b.store, dritte, store.JobDone)
}

// ---------- Das Passwort darf nirgends auftauchen ----------

// fundorte sucht nach needle in allem, was das Passwort sehen könnte, und nennt die Fundorte.
func (b *sicherungsEnv) fundorte(needle string) []string {
	b.t.Helper()
	ctx := context.Background()
	var orte []string
	for _, a := range b.antworten {
		if strings.Contains(a, needle) {
			orte = append(orte, "Antwort der Schnittstelle")
			break
		}
	}
	audit, err := b.store.ListAudit(ctx, 500)
	if err != nil {
		b.t.Fatal(err)
	}
	if j, _ := json.Marshal(audit); strings.Contains(string(j), needle) {
		orte = append(orte, "Tabelle audit")
	}
	list, err := b.store.ListJobs(ctx, 500)
	if err != nil {
		b.t.Fatal(err)
	}
	if j, _ := json.Marshal(list); strings.Contains(string(j), needle) {
		orte = append(orte, "Tabelle jobs")
	}
	db := filepath.Join(filepath.Dir(b.code), "nexos.db")
	for _, datei := range []string{db, db + "-wal"} {
		if raw, err := os.ReadFile(datei); err == nil && bytes.Contains(raw, []byte(needle)) {
			orte = append(orte, "Datenbankdatei "+filepath.Base(datei))
		}
	}
	if strings.Contains(b.logs.String(), needle) {
		orte = append(orte, "Protokoll des Dienstes")
	}
	for _, a := range b.aufrufe() {
		if strings.Contains(strings.Join(a.Args, "\n"), needle) {
			orte = append(orte, fmt.Sprintf("Argumente von restic (%s)", a.Sub))
		}
		if strings.Contains(a.EnvRoh, needle) {
			orte = append(orte, fmt.Sprintf("Umgebung von restic (%s)", a.Sub))
		}
	}
	for _, wurzel := range []string{b.state, b.data, b.targets} {
		filepath.WalkDir(wurzel, func(p string, d os.DirEntry, err error) error {
			if err == nil && !d.IsDir() {
				if raw, err := os.ReadFile(p); err == nil && bytes.Contains(raw, []byte(needle)) {
					orte = append(orte, "Datei "+p)
				}
			}
			return nil
		})
	}
	return orte
}

func TestSicherungPasswortTauchtNirgendsAuf(t *testing.T) {
	b := newSicherungsEnv(t)
	const (
		pw1  = "Geheim-Passwort-4711-aaa"
		pw2  = "Falsches-Passwort-0815-bbb"
		pw3  = "Zu-spaetes-Passwort-2342-ccc"
		kurz = "Kurz-4711" // zu kurz, wird abgelehnt
	)
	if err := os.MkdirAll(filepath.Join(b.targets, "lokal", "restic"), 0o700); err != nil {
		t.Fatal(err)
	}

	// Positivprobe: Die Suche findet etwas, das tatsächlich in der Datenbank steht.
	if err := b.store.AddAudit(context.Background(), store.AuditEntry{Action: "test.marke", Result: "ok", Detail: "Marke-Gesucht-9876"}); err != nil {
		t.Fatal(err)
	}
	if orte := b.fundorte("Marke-Gesucht-9876"); !slices.Contains(orte, "Tabelle audit") || !slices.Contains(orte, "Datenbankdatei nexos.db-wal") && !slices.Contains(orte, "Datenbankdatei nexos.db") {
		t.Fatalf("Die Suche findet die Probemarke nicht (%v), der Test wäre wirkungslos", orte)
	}

	// 1. Erfolgreicher Lauf mit neuem Passwort-Wert
	b.steuer("passwort", pw1+"\n")
	id := b.start(gueltigesProfil(), pw1, false)
	waitJob(t, b.store, id, store.JobDone)
	// 2. falsches Passwort: der Auftrag scheitert mit Klartext
	id = b.start(gueltigesProfil(), pw2, false)
	waitJob(t, b.store, id, store.JobFailed)
	if j := b.auftrag(id); j.Error != "Archivpasswort falsch" {
		t.Fatalf("Auftrag: %+v", j)
	}
	// 3. gültiges Profil, zu kurzes Passwort; ungültiges Profil mit gutem Passwort
	if code, _ := b.lauf(gueltigesProfil(), kurz, false); code != http.StatusBadRequest {
		t.Fatalf("zu kurzes Passwort: %d", code)
	}
	p := gueltigesProfil()
	p["target"] = "gibtsnicht"
	if code, _ := b.lauf(p, pw3, false); code != http.StatusBadRequest {
		t.Fatalf("ungültiges Profil: %d", code)
	}
	// 4. noch ein falsches Passwort, danach „neu anlegen“ bei vorhandenem Archiv (scheitert vor restic)
	id = b.start(gueltigesProfil(), pw3, false)
	waitJob(t, b.store, id, store.JobFailed)
	id = b.start(gueltigesProfil(), pw1, true)
	waitJob(t, b.store, id, store.JobFailed)
	if j := b.auftrag(id); !strings.Contains(j.Error, "Ziel bereits belegt") {
		t.Fatalf("Auftrag: %+v", j)
	}

	// Alles ansehen, was ein Benutzer oder Administrator zu sehen bekommt
	for _, pfad := range []string{"/api/v1/jobs", "/api/v1/audit?limit=500", "/api/v1/backups", "/api/v1/jobs/" + strconv.FormatInt(id, 10)} {
		b.roh("GET", pfad, b.admin, nil)
	}

	// Positivprobe: restic hat das Passwort über Stdin bekommen
	gesehen := map[string]bool{}
	for _, a := range b.aufrufe() {
		for _, pw := range []string{pw1, pw2, pw3} {
			if a.Stdin == pw+"\n" {
				gesehen[pw] = true
			}
		}
	}
	if !gesehen[pw1] || !gesehen[pw2] || !gesehen[pw3] {
		t.Fatalf("restic hat nicht alle Passwörter über Stdin bekommen: %v", gesehen)
	}

	for _, pw := range []string{pw1, pw2, pw3, kurz} {
		teil := pw
		if len(pw) > 14 {
			teil = pw[:len(pw)-5] // auch ein Bruchstück darf nicht auftauchen
		}
		for _, suche := range []string{pw, teil} {
			// Die Stdin-Protokolle des falschen restic enthalten das Passwort bewusst und sind nicht Teil der Suche.
			if orte := b.fundorte(suche); len(orte) > 0 {
				t.Errorf("Passwort %q… taucht auf in: %v", pw[:6], orte)
			}
		}
	}
	// Das Protokoll des Dienstes hat von dem Lauf mit falschem Passwort etwas erfahren, aber ohne Passwort.
	if !strings.Contains(b.logs.String(), "restic fehlgeschlagen") {
		t.Errorf("Protokoll enthält den Fehlschlag nicht: %s", b.logs.String())
	}
}
