package backup

import (
	"bytes"
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"math"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"runtime"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/store"
)

const testPasswort = "korrekt-pferd-batterie-7"

// falschesRestic ersetzt restic. Es protokolliert jeden Aufruf im Steuerordner
// (Argumente, Umgebung, Stdin, Arbeitsordner, Inhalt des Arbeitsordners, Quellen) und
// verhält sich nach den Steuerdateien dort:
//
//	exit.<befehl>    Exitcode (Standard 0)
//	stdout.<befehl>  Ausgabe auf Stdout, stderr.<befehl> auf Stderr
//	block.<befehl>   der Befehl wartet auf SIGTERM (höchstens 2 Minuten) und schreibt dann term.marke
//	passwort         erwartetes Passwort; bei Abweichung Exitcode 12 (außer bei init)
const falschesRestic = `#!/bin/sh
CTL='@CTL@'
n=$(cat "$CTL/zaehler" 2>/dev/null || echo 0)
n=$((n+1))
echo "$n" > "$CTL/zaehler"
printf '%s\n' "$@" > "$CTL/aufruf-$n.args"
env > "$CTL/aufruf-$n.env"
pwd -P > "$CTL/aufruf-$n.cwd"
ls -A > "$CTL/aufruf-$n.ls"
stat -c %a . > "$CTL/aufruf-$n.modus"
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
if [ "$sub" = backup ]; then
	seen=0
	for a in "$@"; do
		if [ "$seen" = 1 ]; then
			if [ -d "$a" ]; then echo "dir $a"; elif [ -f "$a" ]; then echo "file $a"; else echo "missing $a"; fi
			case "$a" in
				*/nexos.db) cp "$a" "$CTL/abzug-$n.db" ;;
				*/packages.tsv) cp "$a" "$CTL/pakete-$n.tsv" ;;
			esac
		fi
		[ "$a" = -- ] && seen=1
	done > "$CTL/aufruf-$n.quellen"
fi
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

// logPuffer sammelt Protokollausgaben aus mehreren Goroutinen.
type logPuffer struct {
	mu sync.Mutex
	b  bytes.Buffer
}

func (l *logPuffer) Write(p []byte) (int, error) {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.b.Write(p)
}

func (l *logPuffer) String() string {
	l.mu.Lock()
	defer l.mu.Unlock()
	return l.b.String()
}

type umgebung struct {
	t                         *testing.T
	root                      string
	state, data, targets, ctl string
	stateReal                 string
	svc                       *Service
	st                        *store.Store
	logs                      *logPuffer
	schluessel                []byte
	script                    string
}

// neueUmgebung legt Zustands-, Daten- und Zielordner samt falschem restic in einem Temp-Ordner an.
func neueUmgebung(t *testing.T) *umgebung {
	t.Helper()
	if runtime.GOOS != "linux" {
		t.Skip("braucht Linux (sh, stat -c, /dev/stdin)")
	}
	root := t.TempDir()
	u := &umgebung{
		t: t, root: root, logs: &logPuffer{},
		state: filepath.Join(root, "zustand"), data: filepath.Join(root, "daten"),
		targets: filepath.Join(root, "ziele"), ctl: filepath.Join(root, "steuerung"),
	}
	for _, d := range []string{
		u.state, u.ctl, filepath.Join(root, "bin"),
		filepath.Join(u.data, "fotos"), filepath.Join(u.data, "musik"),
		filepath.Join(u.targets, "lokal"), filepath.Join(u.state, "tls"),
	} {
		if err := os.MkdirAll(d, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	var err error
	if u.stateReal, err = filepath.EvalSymlinks(u.state); err != nil {
		t.Fatal(err)
	}
	u.script = filepath.Join(root, "bin", "restic")
	if err := os.WriteFile(u.script, []byte(strings.ReplaceAll(falschesRestic, "@CTL@", u.ctl)), 0o755); err != nil {
		t.Fatal(err)
	}
	u.schluessel = make([]byte, 32)
	if _, err := rand.Read(u.schluessel); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(u.state, "secret.key"), u.schluessel, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(u.state, "tls", "cert.pem"), []byte("zertifikat"), 0o600); err != nil {
		t.Fatal(err)
	}
	// Freigabe für neue Archive, wie sie das Paket für „lokal“ anlegt.
	if err := os.WriteFile(filepath.Join(u.targets, "lokal", targetMarker), nil, 0o600); err != nil {
		t.Fatal(err)
	}
	u.st, err = store.Open(filepath.Join(u.state, "nexos.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { u.st.Close() })
	u.svc = &Service{
		State: u.state, Data: u.data, Targets: u.targets, Restic: u.script,
		Log: slog.New(slog.NewTextHandler(u.logs, nil)),
	}
	return u
}

func profil(quellen ...string) store.BackupProfile {
	return store.BackupProfile{Name: "Täglich Fotos", Sources: quellen, Target: "lokal"}
}

func (u *umgebung) archivAnlegen(ziel string) {
	u.t.Helper()
	if err := os.MkdirAll(filepath.Join(u.targets, ziel, "restic"), 0o700); err != nil {
		u.t.Fatal(err)
	}
}

// steuer schreibt eine Steuerdatei für das falsche restic.
func (u *umgebung) steuer(name, inhalt string) {
	u.t.Helper()
	if err := os.WriteFile(filepath.Join(u.ctl, name), []byte(inhalt), 0o600); err != nil {
		u.t.Fatal(err)
	}
}

func (u *umgebung) warteAuf(datei string) {
	u.t.Helper()
	ende := time.Now().Add(10 * time.Second)
	for time.Now().Before(ende) {
		if _, err := os.Stat(filepath.Join(u.ctl, datei)); err == nil {
			return
		}
		time.Sleep(10 * time.Millisecond)
	}
	u.t.Fatalf("%s erscheint nicht im Steuerordner", datei)
}

type meldung struct {
	P    int
	Text string
}

// lauf führt Run mit einer Frist aus und sammelt die Fortschrittsmeldungen.
func (u *umgebung) lauf(p store.BackupProfile, pw string, neu bool) ([]meldung, error) {
	u.t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	var mu sync.Mutex
	var out []meldung
	err := u.svc.Run(ctx, u.st, p, pw, neu, func(prozent int, text string) {
		mu.Lock()
		defer mu.Unlock()
		out = append(out, meldung{prozent, text})
	})
	return out, err
}

// aufruf ist ein protokollierter Aufruf des falschen restic.
type aufruf struct {
	Nr      int
	Args    []string
	Sub     string
	Env     map[string]string
	EnvRoh  string
	Stdin   string
	Cwd     string
	Modus   string
	Ls      []string
	Quellen []string
}

func zeilen(s string) []string {
	if s == "" {
		return nil
	}
	return strings.Split(strings.TrimSuffix(s, "\n"), "\n")
}

func (u *umgebung) aufrufe() []aufruf {
	u.t.Helper()
	b, err := os.ReadFile(filepath.Join(u.ctl, "zaehler"))
	if os.IsNotExist(err) {
		return nil
	}
	if err != nil {
		u.t.Fatal(err)
	}
	n, err := strconv.Atoi(strings.TrimSpace(string(b)))
	if err != nil {
		u.t.Fatal(err)
	}
	var out []aufruf
	for i := 1; i <= n; i++ {
		datei := func(endung string) string {
			b, err := os.ReadFile(filepath.Join(u.ctl, fmt.Sprintf("aufruf-%d.%s", i, endung)))
			if err != nil && !os.IsNotExist(err) {
				u.t.Fatal(err)
			}
			return string(b)
		}
		a := aufruf{
			Nr: i, Args: zeilen(datei("args")), Sub: strings.TrimSpace(datei("sub")),
			EnvRoh: datei("env"), Stdin: datei("stdin"), Cwd: strings.TrimSpace(datei("cwd")),
			Modus: strings.TrimSpace(datei("modus")), Ls: zeilen(datei("ls")), Quellen: zeilen(datei("quellen")),
			Env: map[string]string{},
		}
		for _, z := range zeilen(a.EnvRoh) {
			if k, v, ok := strings.Cut(z, "="); ok {
				a.Env[k] = v
			}
		}
		out = append(out, a)
	}
	return out
}

func befehle(as []aufruf) []string {
	out := []string{}
	for _, a := range as {
		out = append(out, a.Sub)
	}
	return out
}

func hatPaar(args []string, k, v string) bool {
	for i := 0; i+1 < len(args); i++ {
		if args[i] == k && args[i+1] == v {
			return true
		}
	}
	return false
}

func erwarteFehler(t *testing.T, err error, teil string) {
	t.Helper()
	if err == nil {
		t.Fatalf("erwartet Fehler mit %q, bekam keinen", teil)
	}
	if !strings.Contains(err.Error(), teil) {
		t.Fatalf("erwartet Fehler mit %q, bekam %q", teil, err)
	}
}

func arbeitsordnerWeg(t *testing.T, u *umgebung) {
	t.Helper()
	if _, err := os.Stat(filepath.Join(u.state, "backup-work")); !os.IsNotExist(err) {
		t.Fatalf("Arbeitsordner backup-work ist noch da (%v)", err)
	}
}

// ---------- Validate ----------

func TestValidateTabelle(t *testing.T) {
	u := neueUmgebung(t)
	for _, d := range []string{filepath.Join(u.data, ".versteckt"), filepath.Join(u.targets, ".zielversteckt")} {
		if err := os.Mkdir(d, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.Symlink("fotos", filepath.Join(u.data, "link")); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("lokal", filepath.Join(u.targets, "symziel")); err != nil {
		t.Fatal(err)
	}
	for _, f := range []string{filepath.Join(u.data, "datei.txt"), filepath.Join(u.targets, "datei")} {
		if err := os.WriteFile(f, []byte("x"), 0o644); err != nil {
			t.Fatal(err)
		}
	}

	const (
		msgName    = "Profilname prüfen"
		msgZiel    = "Sicherungsziel nicht verfügbar"
		msgAnzahl  = "Quellen und Ausschlüsse prüfen"
		msgDoppelt = "Doppelte Quelle"
		msgQuelle  = "Datenquelle nicht verfügbar"
		msgUnter   = "Ausschluss muss unter einem ausgewählten Datenordner liegen"
		msgMuster  = "Ungültiges Ausschlussmuster"
	)
	gueltig := func() store.BackupProfile {
		return store.BackupProfile{Name: "Täglich", Sources: []string{"system", "data/fotos"}, Exclude: []string{"fotos/*.tmp"}, Target: "lokal"}
	}
	mit := func(f func(p *store.BackupProfile)) store.BackupProfile {
		p := gueltig()
		f(&p)
		return p
	}
	name := func(n string) store.BackupProfile { return mit(func(p *store.BackupProfile) { p.Name = n }) }
	ziel := func(z string) store.BackupProfile { return mit(func(p *store.BackupProfile) { p.Target = z }) }
	quellen := func(q ...string) store.BackupProfile { return mit(func(p *store.BackupProfile) { p.Sources = q }) }
	ausschluss := func(x ...string) store.BackupProfile { return mit(func(p *store.BackupProfile) { p.Exclude = x }) }
	viele := func(n int, was string) []string {
		out := make([]string, n)
		for i := range out {
			out[i] = was
		}
		return out
	}

	tests := []struct {
		name string
		p    store.BackupProfile
		want string // "" = gültig, sonst Teil der Fehlermeldung
	}{
		{"gültiges Profil", gueltig(), ""},
		{"alle Quellenarten", quellen("system", "tls", "packages", "data/fotos", "data/musik"), ""},
		{"ohne Ausschlüsse", ausschluss(), ""},

		{"Name leer", name(""), msgName},
		{"Name mit Komma", name("a,b"), msgName},
		{"Name mit 60 Zeichen", name(strings.Repeat("a", 60)), ""},
		{"Name mit 61 Zeichen", name(strings.Repeat("a", 61)), msgName},
		{"Name mit 60 Umlauten (120 Bytes)", name(strings.Repeat("ä", 60)), ""},
		{"Name mit 61 Umlauten", name(strings.Repeat("ä", 61)), msgName},
		{"Name mit führendem Leerzeichen", name(" Täglich"), msgName},
		{"Name mit Leerzeichen am Ende", name("Täglich "), msgName},
		{"Name mit Tabulator", name("a\tb"), msgName},
		{"Name mit Zeilenumbruch", name("a\nb"), msgName},
		{"Name mit Wagenrücklauf", name("a\rb"), msgName},
		{"Name mit Nullbyte", name("a\x00b"), msgName},
		{"Name mit Schrägstrich", name("a/b"), msgName},
		{"Name mit Doppelpunkt", name("a:b"), msgName},
		{"Name mit Stern", name("a*b"), msgName},
		{"Name mit Umlauten und Sonderzeichen - _ .", name("Größe äöü ß-1_2.3"), ""},
		{"Name nur Ziffern", name("2026"), ""},

		{"Ziel fehlt", ziel(""), msgZiel},
		{"Ziel nicht vorhanden", ziel("gibtsnicht"), msgZiel},
		{"Ziel ist Symlink", ziel("symziel"), msgZiel},
		{"Ziel beginnt mit Punkt", ziel(".zielversteckt"), msgZiel},
		{"Ziel ist ..", ziel(".."), msgZiel},
		{"Ziel ist .", ziel("."), msgZiel},
		{"Ziel mit Schrägstrich", ziel("lokal/unter"), msgZiel},
		{"Ziel mit Schrägstrich am Ende", ziel("lokal/"), msgZiel},
		{"Ziel mit Rückweg", ziel("../ziele/lokal"), msgZiel},
		{"Ziel ist Datei", ziel("datei"), msgZiel},

		{"Quellen nil", quellen(), msgAnzahl},
		{"Quellen leer", mit(func(p *store.BackupProfile) { p.Sources = []string{} }), msgAnzahl},
		{"Quelle doppelt (system)", quellen("system", "system"), msgDoppelt},
		{"Quelle doppelt (Datenordner)", quellen("data/fotos", "data/fotos"), msgDoppelt},
		{"Quelle unbekannt", quellen("foo"), msgQuelle},
		{"Quelle data ohne Ordner", quellen("data"), msgQuelle},
		{"Quelle data/ leer", quellen("data/"), msgQuelle},
		{"Quelle data/..", quellen("data/.."), msgQuelle},
		{"Quelle data/.", quellen("data/."), msgQuelle},
		{"Quelle data/nichtvorhanden", quellen("data/nichtvorhanden"), msgQuelle},
		{"Quelle Datenordner ist Symlink", quellen("data/link"), msgQuelle},
		{"Quelle versteckter Datenordner", quellen("data/.versteckt"), msgQuelle},
		{"Quelle ist Datei", quellen("data/datei.txt"), msgQuelle},
		{"Quelle tiefer als eine Ebene", quellen("data/fotos/unter"), msgQuelle},
		{"Quelle absoluter Pfad", quellen("/etc"), msgQuelle},
		{"Quelle mit Rückweg", quellen("../daten/fotos"), msgQuelle},
		{"Quelle system mit Zusatz", quellen("system/x"), msgQuelle},
		{"101 Quellen", quellen(viele(101, "system")...), msgAnzahl},

		{"Ausschluss mit Muster", ausschluss("fotos/*.tmp", "fotos/cache", "fotos/a/b/c", "fotos/[abc]x", "fotos/ä ö"), ""},
		{"Ausschluss unter nicht gewähltem Ordner", ausschluss("musik/x"), msgUnter},
		{"Ausschluss unter unbekanntem Ordner", ausschluss("nichtda/x"), msgUnter},
		{"Ausschluss unter system", ausschluss("system/x"), msgUnter},
		{"Ausschluss ohne Schrägstrich", ausschluss("fotos"), msgUnter},
		{"Ausschluss ohne Muster", ausschluss("fotos/"), msgUnter},
		{"Ausschluss mit führendem Schrägstrich", ausschluss("/fotos/x"), msgUnter},
		{"Ausschluss mit .. als Ordner", ausschluss("../fotos/x"), msgUnter},
		{"Ausschluss ..", ausschluss("fotos/.."), msgUnter},
		{"Ausschluss ../musik", ausschluss("fotos/../musik"), msgUnter},
		{"Ausschluss a/../b", ausschluss("fotos/a/../b"), msgUnter},
		{"Ausschluss .", ausschluss("fotos/."), msgUnter},
		{"Ausschluss ./a", ausschluss("fotos/./a"), msgUnter},
		{"Ausschluss mit doppeltem Schrägstrich", ausschluss("fotos//a"), msgUnter},
		{"Ausschluss absolut", ausschluss("fotos//etc/passwd"), msgUnter},
		{"Ausschluss mit Schrägstrich am Ende", ausschluss("fotos/a/"), msgUnter},
		{"Ausschluss mit Rückwärtsschrägstrich", ausschluss(`fotos/a\b`), msgUnter},
		{"Ausschluss mit Wagenrücklauf", ausschluss("fotos/a\rb"), msgUnter},
		{"Ausschluss mit Zeilenumbruch", ausschluss("fotos/a\nb"), msgUnter},
		{"Ausschluss mit [", ausschluss("fotos/["), msgMuster},
		{"Ausschluss mit a[", ausschluss("fotos/a["), msgMuster},
		{"Ausschluss mit [a-", ausschluss("fotos/[a-"), msgMuster},
		{"201 Ausschlüsse", ausschluss(viele(201, "fotos/x")...), msgAnzahl},
		{"200 Ausschlüsse", ausschluss(viele(200, "fotos/x")...), ""},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := u.svc.Validate(tc.p)
			if tc.want == "" {
				if err != nil {
					t.Fatalf("gültiges Profil abgelehnt: %v", err)
				}
				return
			}
			erwarteFehler(t, err, tc.want)
		})
	}
}

// FUND 2: Ein Nullbyte im Ausschluss ist ein ungültiges Argument für restic: Der Lauf scheitert erst beim Start von
// „restic backup“ mit der rohen Meldung „fork/exec <Pfad>: invalid argument“. Alle anderen Felder lehnen
// ein Nullbyte schon in Validate ab; der Ausschluss muss es ebenfalls tun.
func TestValidateAusschlussMitNullbyte(t *testing.T) {
	u := neueUmgebung(t)
	p := profil("data/fotos")
	p.Exclude = []string{"fotos/a\x00b"}
	if err := u.svc.Validate(p); err == nil {
		t.Fatal("Ausschluss mit Nullbyte wurde von Validate angenommen")
	}
}

// Die Wurzel von Daten und Zielen darf ein Symlink sein (z. B. /srv/nexos-data); nur die Einträge darunter nicht.
func TestValidateWurzelOrdnerAlsSymlink(t *testing.T) {
	u := neueUmgebung(t)
	datenLink := filepath.Join(u.root, "daten-link")
	zieleLink := filepath.Join(u.root, "ziele-link")
	if err := os.Symlink(u.data, datenLink); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(u.targets, zieleLink); err != nil {
		t.Fatal(err)
	}
	svc := &Service{State: u.state, Data: datenLink, Targets: zieleLink, Restic: u.script}
	if err := svc.Validate(profil("data/fotos")); err != nil {
		t.Fatalf("Wurzel als Symlink abgelehnt: %v", err)
	}
	if err := os.Symlink("fotos", filepath.Join(u.data, "link")); err != nil {
		t.Fatal(err)
	}
	erwarteFehler(t, svc.Validate(profil("data/link")), "Datenquelle nicht verfügbar")
}

// ---------- Options ----------

func TestOptionsOrdnerUndZiele(t *testing.T) {
	u := neueUmgebung(t)
	// Einträge, die nicht erscheinen dürfen
	for _, d := range []string{
		filepath.Join(u.data, ".versteckt"), filepath.Join(u.data, "stern*"), filepath.Join(u.data, "frage?"),
		filepath.Join(u.data, "klammer[1]"), filepath.Join(u.data, `rueck\wärts`),
		filepath.Join(u.targets, ".zielversteckt"),
	} {
		if err := os.Mkdir(d, 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.WriteFile(filepath.Join(u.data, "datei.txt"), []byte("x"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("fotos", filepath.Join(u.data, "link")); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("lokal", filepath.Join(u.targets, "symziel")); err != nil {
		t.Fatal(err)
	}
	// Ziele mit und ohne Archiv
	u.archivAnlegen("mitarchiv")
	for _, d := range []string{"dateiarchiv", "linkarchiv", "leer"} {
		if err := os.Mkdir(filepath.Join(u.targets, d), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.WriteFile(filepath.Join(u.targets, "dateiarchiv", "restic"), []byte("keine Ordner"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(filepath.Join(u.targets, "mitarchiv", "restic"), filepath.Join(u.targets, "linkarchiv", "restic")); err != nil {
		t.Fatal(err)
	}

	o := u.svc.Options()
	if !o.Available {
		t.Error("restic als verfügbar erwartet")
	}
	if !slices.Equal(o.Data, []string{"fotos", "musik"}) {
		t.Errorf("Datenordner: %v", o.Data)
	}
	want := map[string]bool{"dateiarchiv": false, "leer": false, "linkarchiv": false, "lokal": false, "mitarchiv": true}
	got := map[string]bool{}
	var namen []string
	for _, tg := range o.Targets {
		got[tg.Name] = tg.HasArchive
		namen = append(namen, tg.Name)
		if tg.Free == 0 {
			t.Errorf("Ziel %s: freier Platz fehlt (0)", tg.Name)
		}
	}
	if len(got) != len(want) {
		t.Errorf("Ziele: %v", namen)
	}
	for n, archiv := range want {
		if g, ok := got[n]; !ok || g != archiv {
			t.Errorf("Ziel %s: vorhanden=%v, HasArchive=%v, erwartet %v", n, ok, g, archiv)
		}
	}
	if !slices.IsSorted(namen) {
		t.Errorf("Ziele nicht nach Name sortiert: %v", namen)
	}

	b, err := json.Marshal(o)
	if err != nil {
		t.Fatal(err)
	}
	for _, key := range []string{`"data":["fotos","musik"]`, `"hasArchive":true`, `"available":true`, `"free":`} {
		if !strings.Contains(string(b), key) {
			t.Errorf("JSON ohne %s: %s", key, b)
		}
	}
}

func TestOptionsLeereOrdnerSindListenKeinNull(t *testing.T) {
	u := neueUmgebung(t)
	svc := &Service{State: u.state, Data: filepath.Join(u.root, "gibtsnicht"), Targets: filepath.Join(u.root, "auch-nicht"), Restic: u.script}
	o := svc.Options()
	b, err := json.Marshal(o)
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(b), `"data":[]`) || !strings.Contains(string(b), `"targets":[]`) || strings.Contains(string(b), "null") {
		t.Fatalf("leere Listen müssen [] sein: %s", b)
	}
}

func TestOptionsResticVerfuegbarkeit(t *testing.T) {
	u := neueUmgebung(t)
	nichtAusfuehrbar := filepath.Join(u.root, "bin", "nicht-ausfuehrbar")
	if err := os.WriteFile(nichtAusfuehrbar, []byte("#!/bin/sh\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct {
		name, restic string
		want         bool
	}{
		{"vorhandenes Programm", u.script, true},
		{"falscher Pfad", filepath.Join(u.root, "bin", "gibtsnicht"), false},
		{"Datei ohne Ausführungsrecht", nichtAusfuehrbar, false},
		{"Ordner", filepath.Join(u.root, "bin"), false},
		{"Name ohne Pfad, nicht im PATH", "restic-gibt-es-nicht-xyz", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			svc := &Service{State: u.state, Data: u.data, Targets: u.targets, Restic: tc.restic}
			if got := svc.Options().Available; got != tc.want {
				t.Fatalf("Available=%v, erwartet %v", got, tc.want)
			}
		})
	}
}

// ---------- Run mit falschem restic ----------

func TestRunPasswortNurUeberStdin(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	// Die Umgebung des Elternprozesses darf nicht an restic weitergereicht werden.
	t.Setenv("RESTIC_PASSWORD", "aus-dem-elternprozess")
	t.Setenv("RESTIC_REPOSITORY", "/elternprozess/archiv")
	t.Setenv("AWS_SECRET_ACCESS_KEY", "geheim-aus-dem-elternprozess")

	meld, err := u.lauf(profil("system", "data/fotos"), testPasswort, false)
	if err != nil {
		t.Fatal(err)
	}
	as := u.aufrufe()
	if want := []string{"cat", "backup", "check"}; !slices.Equal(befehle(as), want) {
		t.Fatalf("Aufrufe: %v, erwartet %v", befehle(as), want)
	}
	repo := filepath.Join(u.targets, "lokal", "restic")
	work := filepath.Join(u.state, "backup-work")
	for _, a := range as {
		if !slices.Contains(a.Args, "--no-cache") {
			t.Errorf("%s: --no-cache fehlt: %q", a.Sub, a.Args)
		}
		if !hatPaar(a.Args, "--password-file", "/dev/stdin") {
			t.Errorf("%s: --password-file /dev/stdin fehlt: %q", a.Sub, a.Args)
		}
		if !hatPaar(a.Args, "--repo", repo) {
			t.Errorf("%s: --repo %s fehlt: %q", a.Sub, repo, a.Args)
		}
		if strings.Contains(strings.Join(a.Args, "\n"), testPasswort) {
			t.Errorf("%s: Passwort steht in den Argumenten", a.Sub)
		}
		if strings.Contains(a.EnvRoh, testPasswort) {
			t.Errorf("%s: Passwort steht in der Umgebung", a.Sub)
		}
		if a.Stdin != testPasswort+"\n" {
			t.Errorf("%s: Stdin ist %q, erwartet das Passwort mit Zeilenumbruch", a.Sub, a.Stdin)
		}
		for k := range a.Env {
			switch k {
			case "PATH", "HOME", "TMPDIR", "PWD": // PWD setzt die Shell selbst
			default:
				t.Errorf("%s: unerwartete Umgebungsvariable %s", a.Sub, k)
			}
		}
		if a.Env["PATH"] != "/usr/bin:/bin" || a.Env["HOME"] != work || a.Env["TMPDIR"] != work {
			t.Errorf("%s: Umgebung %v", a.Sub, a.Env)
		}
		if a.Cwd != filepath.Join(u.stateReal, "backup-work") {
			t.Errorf("%s: Arbeitsordner %q", a.Sub, a.Cwd)
		}
	}

	// Das Passwort steht nirgends: weder in Meldungen noch im Protokoll noch in Dateien.
	for _, m := range meld {
		if strings.Contains(m.Text, testPasswort) {
			t.Errorf("Passwort in Fortschrittsmeldung: %q", m.Text)
		}
	}
	if strings.Contains(u.logs.String(), testPasswort) {
		t.Error("Passwort steht im Protokoll")
	}
	for _, wurzel := range []string{u.state, u.data, u.targets} {
		filepath.WalkDir(wurzel, func(p string, d os.DirEntry, err error) error {
			if err != nil || d.IsDir() {
				return nil
			}
			if b, err := os.ReadFile(p); err == nil && bytes.Contains(b, []byte(testPasswort)) {
				t.Errorf("Passwort steht in der Datei %s", p)
			}
			return nil
		})
	}
}

func TestRunAblaufUndArgumente(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	p := store.BackupProfile{
		Name: "Täglich Fotos", Target: "lokal",
		Sources: []string{"system", "tls", "data/fotos", "data/musik"},
		Exclude: []string{"fotos/*.tmp", "musik/cache"},
	}
	if _, err := u.lauf(p, testPasswort, false); err != nil {
		t.Fatal(err)
	}
	as := u.aufrufe()
	if want := []string{"cat", "backup", "check"}; !slices.Equal(befehle(as), want) {
		t.Fatalf("Aufrufe: %v, erwartet %v", befehle(as), want)
	}
	if want := []string{"--no-cache", "--repo", filepath.Join(u.targets, "lokal", "restic"), "--password-file", "/dev/stdin", "cat", "config"}; !slices.Equal(as[0].Args, want) {
		t.Errorf("cat: %q", as[0].Args)
	}
	if want := []string{"--no-cache", "--repo", filepath.Join(u.targets, "lokal", "restic"), "--password-file", "/dev/stdin", "check"}; !slices.Equal(as[2].Args, want) {
		t.Errorf("check: %q", as[2].Args)
	}

	b := as[1].Args
	i := slices.Index(b, "backup")
	rest := b[i+1:]
	trenner := slices.Index(rest, "--")
	if trenner < 0 {
		t.Fatalf("Trenner -- vor den Quellen fehlt: %q", rest)
	}
	optionen, quellen := rest[:trenner], rest[trenner+1:]
	for _, o := range []string{"--json", "--one-file-system"} {
		if !slices.Contains(optionen, o) {
			t.Errorf("%s fehlt: %q", o, optionen)
		}
	}
	for _, kv := range [][2]string{
		{"--tag", "nexos"},
		{"--tag", "profil:Täglich Fotos"},
		{"--exclude", filepath.Join(u.data, "fotos", "*.tmp")},
		{"--exclude", filepath.Join(u.data, "musik", "cache")},
	} {
		if !hatPaar(optionen, kv[0], kv[1]) {
			t.Errorf("%s %s fehlt: %q", kv[0], kv[1], optionen)
		}
	}
	wantQuellen := []string{
		filepath.Join(u.state, "backup-work", "nexos.db"), filepath.Join(u.state, "secret.key"),
		filepath.Join(u.state, "tls"), filepath.Join(u.data, "fotos"), filepath.Join(u.data, "musik"),
	}
	if !slices.Equal(quellen, wantQuellen) {
		t.Errorf("Quellen nach --:\n  %q\nerwartet\n  %q", quellen, wantQuellen)
	}
	wantArt := []string{"file " + wantQuellen[0], "file " + wantQuellen[1], "dir " + wantQuellen[2], "dir " + wantQuellen[3], "dir " + wantQuellen[4]}
	if !slices.Equal(as[1].Quellen, wantArt) {
		t.Errorf("Art der Quellen beim Aufruf:\n  %q\nerwartet\n  %q", as[1].Quellen, wantArt)
	}
}

func TestRunNeuesArchivAnlegen(t *testing.T) {
	u := neueUmgebung(t)
	if _, err := u.lauf(profil("data/fotos"), testPasswort, true); err != nil {
		t.Fatal(err)
	}
	as := u.aufrufe()
	if want := []string{"init", "cat", "backup", "check"}; !slices.Equal(befehle(as), want) {
		t.Fatalf("Aufrufe: %v, erwartet %v", befehle(as), want)
	}
	if want := []string{"--no-cache", "--repo", filepath.Join(u.targets, "lokal", "restic"), "--password-file", "/dev/stdin", "init"}; !slices.Equal(as[0].Args, want) {
		t.Errorf("init: %q", as[0].Args)
	}
	for _, a := range as {
		if a.Stdin != testPasswort+"\n" {
			t.Errorf("%s: Stdin %q", a.Sub, a.Stdin)
		}
	}
	// Das Archiv gibt es jetzt: ein zweiter Lauf mit „neu anlegen“ ist verboten, ohne zu starten.
	n := len(as)
	_, err := u.lauf(profil("data/fotos"), testPasswort, true)
	erwarteFehler(t, err, "Ziel bereits belegt")
	if got := len(u.aufrufe()); got != n {
		t.Fatalf("restic wurde trotz belegtem Ziel aufgerufen (%d statt %d Aufrufe)", got, n)
	}
	// Ohne „neu anlegen“ geht es normal weiter.
	if _, err := u.lauf(profil("data/fotos"), testPasswort, false); err != nil {
		t.Fatal(err)
	}
}

func TestRunNeuAnlegenBeiBelegtemZiel(t *testing.T) {
	for _, art := range []string{"ordner", "datei", "symlink"} {
		t.Run(art, func(t *testing.T) {
			u := neueUmgebung(t)
			pfad := filepath.Join(u.targets, "lokal", "restic")
			switch art {
			case "ordner":
				u.archivAnlegen("lokal")
			case "datei":
				if err := os.WriteFile(pfad, []byte("x"), 0o600); err != nil {
					t.Fatal(err)
				}
			case "symlink":
				if err := os.Symlink(u.data, pfad); err != nil {
					t.Fatal(err)
				}
			}
			for _, neu := range []bool{true, false} {
				_, err := u.lauf(profil("data/fotos"), testPasswort, neu)
				if art == "ordner" && !neu {
					if err != nil {
						t.Fatalf("vorhandenes Archiv ohne Neuanlage: %v", err)
					}
					continue
				}
				erwarteFehler(t, err, "Ziel bereits belegt")
			}
			arbeitsordnerWeg(t, u)
		})
	}
}

func TestRunOhneArchivUndOhneNeuanlage(t *testing.T) {
	u := neueUmgebung(t)
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Kein Archiv am Ziel")
	if n := len(u.aufrufe()); n != 0 {
		t.Fatalf("restic wurde %d-mal aufgerufen", n)
	}
	arbeitsordnerWeg(t, u)
}

func TestRunZielNichtLesbar(t *testing.T) {
	if os.Geteuid() == 0 {
		t.Skip("als root gibt es keinen Zugriffsfehler")
	}
	u := neueUmgebung(t)
	ziel := filepath.Join(u.targets, "lokal")
	if err := os.Chmod(ziel, 0); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { os.Chmod(ziel, 0o755) })
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Ziel nicht lesbar")
	if n := len(u.aufrufe()); n != 0 {
		t.Fatalf("restic wurde %d-mal aufgerufen", n)
	}
}

func TestRunUngueltigesProfilStartetNichts(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	p := profil("data/fotos")
	p.Name = "a,b"
	_, err := u.lauf(p, testPasswort, false)
	erwarteFehler(t, err, "Profilname prüfen")
	p = profil("data/gibtsnicht")
	_, err = u.lauf(p, testPasswort, false)
	erwarteFehler(t, err, "Datenquelle nicht verfügbar")
	if n := len(u.aufrufe()); n != 0 {
		t.Fatalf("restic wurde %d-mal aufgerufen", n)
	}
	arbeitsordnerWeg(t, u)
}

func TestRunResticFehlt(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.svc.Restic = filepath.Join(u.root, "bin", "gibtsnicht")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Restic ist nicht installiert")
	arbeitsordnerWeg(t, u)
}

func TestRunArbeitsordnerNichtAnlegbar(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.svc.State = filepath.Join(u.root, "gibtsnicht")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Arbeitsverzeichnis nicht verfügbar")
	if n := len(u.aufrufe()); n != 0 {
		t.Fatalf("restic wurde %d-mal aufgerufen", n)
	}
}

func TestRunOhneMeldefunktion(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	if err := u.svc.Run(context.Background(), u.st, profil("data/fotos"), testPasswort, false, nil); err != nil {
		t.Fatal(err)
	}
}

// Der Arbeitsordner ist fest (gleiche Pfade in jedem Snapshot), privat und leer zu Beginn; danach ist er weg.
func TestRunArbeitsordner(t *testing.T) {
	t.Run("nach Erfolg", func(t *testing.T) {
		u := neueUmgebung(t)
		u.archivAnlegen("lokal")
		// Rest eines abgestürzten Laufs: muss verschwinden
		alt := filepath.Join(u.state, "backup-work")
		if err := os.MkdirAll(alt, 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(alt, "alt.txt"), []byte("alt"), 0o600); err != nil {
			t.Fatal(err)
		}
		if _, err := u.lauf(profil("data/fotos"), testPasswort, false); err != nil {
			t.Fatal(err)
		}
		for _, a := range u.aufrufe() {
			if a.Cwd != filepath.Join(u.stateReal, "backup-work") {
				t.Errorf("%s: Arbeitsordner %q", a.Sub, a.Cwd)
			}
			if a.Modus != "700" {
				t.Errorf("%s: Modus des Arbeitsordners %q, erwartet 700", a.Sub, a.Modus)
			}
			if slices.Contains(a.Ls, "alt.txt") {
				t.Errorf("%s: Rest des früheren Laufs ist noch da: %v", a.Sub, a.Ls)
			}
		}
		arbeitsordnerWeg(t, u)
	})
	t.Run("nach Fehler", func(t *testing.T) {
		u := neueUmgebung(t)
		u.archivAnlegen("lokal")
		u.steuer("exit.cat", "12")
		_, err := u.lauf(profil("system", "data/fotos"), testPasswort, false)
		erwarteFehler(t, err, "Archivpasswort falsch")
		arbeitsordnerWeg(t, u)
	})
	t.Run("nach Fehler beim Sichern", func(t *testing.T) {
		u := neueUmgebung(t)
		u.archivAnlegen("lokal")
		u.steuer("exit.backup", "1")
		if _, err := u.lauf(profil("system"), testPasswort, false); err == nil {
			t.Fatal("Fehler erwartet")
		}
		arbeitsordnerWeg(t, u)
	})
}

func TestRunZugriffsfehlerMeldungen(t *testing.T) {
	for _, tc := range []struct {
		exit string
		want string
	}{
		{"10", "Kein Archiv am Ziel gefunden"},
		{"11", "gesperrt"},
		{"12", "Archivpasswort falsch"},
		{"1", "Archiv nicht zugänglich"},
		{"2", "Archiv nicht zugänglich"},
		{"130", "Archiv nicht zugänglich"},
	} {
		t.Run("Exitcode "+tc.exit, func(t *testing.T) {
			u := neueUmgebung(t)
			u.archivAnlegen("lokal")
			u.steuer("exit.cat", tc.exit)
			u.steuer("stderr.cat", "Fatal: Einzelheit, die nicht in die Oberfläche gehört: "+u.targets+"\n")
			_, err := u.lauf(profil("data/fotos"), testPasswort, false)
			erwarteFehler(t, err, tc.want)
			if strings.Contains(err.Error(), u.targets) || strings.Contains(err.Error(), "Einzelheit") {
				t.Errorf("Ausgabe von restic gelangt in die Meldung: %q", err)
			}
			if want := []string{"cat"}; !slices.Equal(befehle(u.aufrufe()), want) {
				t.Errorf("nach dem Zugriffsfehler dürfen keine weiteren Aufrufe folgen: %v", befehle(u.aufrufe()))
			}
			// Die Einzelheit steht im Protokoll, nicht in der Meldung.
			if !strings.Contains(u.logs.String(), "Einzelheit") {
				t.Errorf("restic-Ausgabe fehlt im Protokoll: %s", u.logs.String())
			}
		})
	}
}

func TestRunPasswortWirdAnResticDurchgereicht(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("passwort", testPasswort+"\n")
	_, err := u.lauf(profil("data/fotos"), "ein-ganz-anderes-passwort", false)
	erwarteFehler(t, err, "Archivpasswort falsch")
	if _, err := u.lauf(profil("data/fotos"), testPasswort, false); err != nil {
		t.Fatalf("richtiges Passwort: %v", err)
	}
}

func TestRunSicherungSchlaegtFehl(t *testing.T) {
	t.Run("init", func(t *testing.T) {
		u := neueUmgebung(t)
		u.steuer("exit.init", "1")
		_, err := u.lauf(profil("data/fotos"), testPasswort, true)
		erwarteFehler(t, err, "Archiv konnte nicht angelegt werden")
		if want := []string{"init"}; !slices.Equal(befehle(u.aufrufe()), want) {
			t.Errorf("Aufrufe: %v", befehle(u.aufrufe()))
		}
	})
	t.Run("backup", func(t *testing.T) {
		u := neueUmgebung(t)
		u.archivAnlegen("lokal")
		u.steuer("exit.backup", "1")
		u.steuer("stderr.backup", "Fatal: unable to save snapshot: disk full\n")
		_, err := u.lauf(profil("data/fotos"), testPasswort, false)
		erwarteFehler(t, err, "Sicherung fehlgeschlagen")
		if strings.Contains(err.Error(), "disk full") {
			t.Errorf("Ausgabe von restic gelangt in die Meldung: %q", err)
		}
		if !strings.Contains(u.logs.String(), "disk full") {
			t.Errorf("restic-Ausgabe fehlt im Protokoll: %s", u.logs.String())
		}
		if want := []string{"cat", "backup"}; !slices.Equal(befehle(u.aufrufe()), want) {
			t.Errorf("Nach einem Fehler beim Sichern darf keine Prüfung folgen: %v", befehle(u.aufrufe()))
		}
	})
	t.Run("check", func(t *testing.T) {
		u := neueUmgebung(t)
		u.archivAnlegen("lokal")
		u.steuer("stdout.backup", `{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":1,"data_added":1}`+"\n")
		u.steuer("exit.check", "1")
		_, err := u.lauf(profil("data/fotos"), testPasswort, false)
		erwarteFehler(t, err, "Archivprüfung fehlgeschlagen")
		erwarteFehler(t, err, "Snapshot 01234567 ist angelegt")
	})
}

func TestRunFortschrittWirdUebersetzt(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("stdout.backup", strings.Join([]string{
		`{"message_type":"status","percent_done":0,"total_files":10,"files_done":0}`,
		`{"message_type":"status","percent_done":0.1,"total_files":10,"files_done":1}`,
		`{"message_type":"status","percent_done":0.5,"total_files":10,"files_done":5,"current_files":["/x"]}`,
		`{"message_type":"status","percent_done":0.5,"total_files":10,"files_done":5}`,
		`das ist keine JSON-Zeile`,
		`{"message_type":"verbose_status","action":"new","item":"/x"}`,
		`{"message_type":"status","percent_done":0.99999,"total_files":10,"files_done":9}`,
		`{"message_type":"status","percent_done":1,"total_files":10,"files_done":10}`,
		`{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":10,"data_added":2048}`,
	}, "\n")+"\n")

	meld, err := u.lauf(profil("data/fotos"), testPasswort, false)
	if err != nil {
		t.Fatal(err)
	}
	if len(meld) < 4 || meld[0].P != 5 || !strings.Contains(meld[0].Text, "Täglich Fotos") {
		t.Fatalf("erste Meldung: %+v", meld)
	}
	letzte := meld[len(meld)-1]
	if letzte.P != 100 || letzte.Text != "Snapshot 01234567: 10 neue Dateien, 2,0 KiB neu gespeichert, Archivstruktur geprüft" {
		t.Errorf("letzte Meldung: %+v", letzte)
	}
	var status []meldung
	for i, m := range meld {
		if i > 0 && m.P < meld[i-1].P {
			t.Errorf("Fortschritt geht zurück: %d (%q) nach %d (%q)", m.P, m.Text, meld[i-1].P, meld[i-1].Text)
		}
		if strings.HasSuffix(m.Text, "Dateien gesichert") {
			status = append(status, m)
		}
	}
	// 6 Statuszeilen mit gültigem JSON; die Zeile ohne JSON und die verbose_status-Zeile zählen nicht.
	if len(status) != 6 {
		t.Fatalf("Statusmeldungen: %d, erwartet 6: %+v", len(status), status)
	}
	for i, p := range []float64{0, 0.1, 0.5, 0.5, 0.99999, 1} {
		erwartet := 30 + 55*p
		if math.Abs(float64(status[i].P)-erwartet) > 1 { // ganze Prozent; ob ab- oder gerundet wird, ist offen
			t.Errorf("percent_done %v ergibt %d, erwartet etwa %.2f", p, status[i].P, erwartet)
		}
	}
	if status[0].P != 30 || status[len(status)-1].P != 85 {
		t.Errorf("Grenzen: %d..%d, erwartet 30..85", status[0].P, status[len(status)-1].P)
	}
	if status[0].Text != "0 von 10 Dateien gesichert" || status[2].Text != "5 von 10 Dateien gesichert" || status[5].Text != "10 von 10 Dateien gesichert" {
		t.Errorf("Texte: %+v", status)
	}
}

func TestRunFortschrittWirdBegrenzt(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("stdout.backup", strings.Join([]string{
		`{"message_type":"status","percent_done":-0.4,"total_files":1,"files_done":0}`,
		`{"message_type":"status","percent_done":7,"total_files":1,"files_done":1}`,
		`{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":1,"data_added":1}`,
	}, "\n")+"\n")
	meld, err := u.lauf(profil("data/fotos"), testPasswort, false)
	if err != nil {
		t.Fatal(err)
	}
	var ps []int
	for _, m := range meld {
		if strings.HasSuffix(m.Text, "Dateien gesichert") {
			ps = append(ps, m.P)
		}
	}
	if !slices.Equal(ps, []int{30, 85}) {
		t.Fatalf("Werte außerhalb von 0..1 müssen auf 30..85 begrenzt werden: %v", ps)
	}
}

func TestRunUnvollstaendigBeiExitcode3(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	var z []string
	for i := 0; i < 8; i++ {
		z = append(z, fmt.Sprintf(`{"message_type":"error","error":{"message":"open /x%d: permission denied"},"during":"archival","item":"/x%d"}`, i, i))
	}
	z = append(z, `{"message_type":"summary","snapshot_id":"abcdef0123456789","files_new":1,"data_added":1}`)
	u.steuer("stdout.backup", strings.Join(z, "\n")+"\n")
	u.steuer("exit.backup", "3")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Sicherung unvollständig: 8 Elemente nicht lesbar")
	erwarteFehler(t, err, "Snapshot abcdef01 wurde trotzdem angelegt")
	if strings.Contains(err.Error(), "/x0") {
		t.Errorf("Pfad aus restic gelangt in die Meldung: %q", err)
	}
	if want := []string{"cat", "backup"}; !slices.Equal(befehle(u.aufrufe()), want) {
		t.Errorf("Nach Exitcode 3 darf keine Prüfung folgen: %v", befehle(u.aufrufe()))
	}
	// Ins Protokoll kommen höchstens fünf Einzelfälle.
	if n := strings.Count(u.logs.String(), "element nicht lesbar"); n != 5 {
		t.Errorf("%d Einzelfälle im Protokoll, erwartet 5", n)
	}
	arbeitsordnerWeg(t, u)
}

// FUND 1: Restic 0.18 schreibt die JSON-Zeilen „error“ auf Stderr, nicht auf Stdout (siehe
// TestEchtesResticUnlesbareDatei). Der Dienst liest nur Stdout und meldet deshalb immer „0 Elemente“.
func TestRunUnvollstaendigFehlerzeilenAufStderr(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	var z []string
	for i := 0; i < 3; i++ {
		z = append(z, fmt.Sprintf(`{"message_type":"error","error":{"message":"open /x%d: permission denied"},"during":"archival","item":"/x%d"}`, i, i))
	}
	z = append(z, `{"message_type":"exit_error","code":3,"message":"Warning: at least one source file could not be read"}`)
	u.steuer("stderr.backup", strings.Join(z, "\n")+"\n")
	u.steuer("stdout.backup", `{"message_type":"summary","snapshot_id":"abcdef0123456789","files_new":1,"data_added":1}`+"\n")
	u.steuer("exit.backup", "3")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Sicherung unvollständig: 3 Elemente nicht lesbar")
}

func TestRunUnvollstaendigOhneZusammenfassung(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("exit.backup", "3")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	// Ohne gezählte Fehlerzeilen darf die Meldung keine „0 Elemente“ behaupten.
	erwarteFehler(t, err, "Sicherung unvollständig: nicht alle Elemente konnten gesichert werden (Snapshot wurde trotzdem angelegt)")
	if strings.Contains(err.Error(), "0 Elemente") {
		t.Errorf("Meldung behauptet 0 Elemente: %q", err)
	}
}

// Erfolg gilt erst mit bestätigtem Snapshot (ADR 0008): Exit 0 ohne „summary“ ist kein Erfolg.
func TestRunErfolgOhneZusammenfassungIstKeinErfolg(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("stdout.backup", `{"message_type":"status","percent_done":1,"total_files":1,"files_done":1}`+"\n")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Sicherung nicht bestätigt")
	if want := []string{"cat", "backup"}; !slices.Equal(befehle(u.aufrufe()), want) {
		t.Errorf("Ohne bestätigten Snapshot darf keine Prüfung folgen: %v", befehle(u.aufrufe()))
	}
}

// Restic überspringt eine fehlende Quelle stillschweigend, solange eine andere existiert.
// Der Dienst prüft deshalb vor dem Lauf, ob die Quellen noch da sind.
func TestRunFehlendeQuelleBrichtVorDemLaufAb(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	if err := os.RemoveAll(filepath.Join(u.state, "tls")); err != nil {
		t.Fatal(err)
	}
	_, err := u.lauf(profil("tls", "data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "TLS-Ordner nicht verfügbar")
	if n := len(befehle(u.aufrufe())); n != 0 {
		t.Errorf("restic wurde trotz fehlender Quelle gestartet: %v", befehle(u.aufrufe()))
	}
}

// Ein nicht eingehängtes Laufwerk ist nur ein leerer Ordner auf der Systemplatte. Ohne Freigabe-Markierung
// darf dort kein neues Archiv entstehen, sonst landen alle Sicherungen unbemerkt auf dem falschen Datenträger.
func TestRunNeuesArchivOhneMarkierung(t *testing.T) {
	u := neueUmgebung(t)
	if err := os.Remove(filepath.Join(u.targets, "lokal", targetMarker)); err != nil {
		t.Fatal(err)
	}
	_, err := u.lauf(profil("data/fotos"), testPasswort, true)
	erwarteFehler(t, err, "Ziel nicht freigegeben")
	if n := len(befehle(u.aufrufe())); n != 0 {
		t.Errorf("restic wurde trotz fehlender Freigabe gestartet: %v", befehle(u.aufrufe()))
	}
	if _, err := os.Stat(filepath.Join(u.targets, "lokal", "restic")); err == nil {
		t.Error("am nicht freigegebenen Ziel wurde ein Archiv angelegt")
	}
	// Nur das Anlegen ist gesperrt: Ein vorhandenes Archiv bleibt benutzbar.
	u.archivAnlegen("lokal")
	if _, err := u.lauf(profil("data/fotos"), testPasswort, false); err != nil {
		t.Errorf("vorhandenes Archiv ohne Markierung: %v", err)
	}
}

func TestOptionsMarkierung(t *testing.T) {
	u := neueUmgebung(t)
	if err := os.MkdirAll(filepath.Join(u.targets, "usb"), 0o755); err != nil {
		t.Fatal(err)
	}
	ziel := func() map[string]Target {
		m := map[string]Target{}
		for _, tg := range u.svc.Options().Targets {
			m[tg.Name] = tg
		}
		return m
	}
	if z := ziel(); !z["lokal"].Marked || z["usb"].Marked {
		t.Errorf("Markierung: lokal=%v (erwartet true), usb=%v (erwartet false)", z["lokal"].Marked, z["usb"].Marked)
	}
	// Ein Ordner gleichen Namens und ein Symlink sind keine Markierung, nur eine reguläre Datei.
	if err := os.Mkdir(filepath.Join(u.targets, "usb", targetMarker), 0o755); err != nil {
		t.Fatal(err)
	}
	if ziel()["usb"].Marked {
		t.Error("ein Ordner „.nexos-target“ gilt als Markierung")
	}
	if err := os.Remove(filepath.Join(u.targets, "usb", targetMarker)); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(filepath.Join(u.targets, "lokal", targetMarker), filepath.Join(u.targets, "usb", targetMarker)); err != nil {
		t.Fatal(err)
	}
	if ziel()["usb"].Marked {
		t.Error("ein Symlink „.nexos-target“ gilt als Markierung")
	}
}

// Ein leerer oder relativer Zustandsordner würde den Arbeitsordner relativ zum aktuellen Verzeichnis
// anlegen und wieder löschen. Deshalb muss der Dienst dann gar nicht erst arbeiten.
func TestServiceOhneAbsolutePfade(t *testing.T) {
	u := neueUmgebung(t)
	faelle := map[string]func(s *Service){
		"State leer":      func(s *Service) { s.State = "" },
		"State relativ":   func(s *Service) { s.State = "zustand" },
		"State Wurzel":    func(s *Service) { s.State = "/" },
		"Data leer":       func(s *Service) { s.Data = "" },
		"Targets relativ": func(s *Service) { s.Targets = "ziele" },
	}
	for name, aendern := range faelle {
		t.Run(name, func(t *testing.T) {
			svc := &Service{State: u.state, Data: u.data, Targets: u.targets, Restic: u.script, Log: u.svc.Log}
			aendern(svc)
			erwarteFehler(t, svc.Validate(profil("system")), "nicht eingerichtet")
			erwarteFehler(t, svc.Run(context.Background(), u.st, profil("system"), testPasswort, false, nil), "nicht eingerichtet")
			if _, err := os.Stat("backup-work"); err == nil {
				t.Error("relativer Arbeitsordner im aktuellen Verzeichnis angelegt")
			}
			svc.Cleanup() // darf nichts löschen und nicht abstürzen
		})
	}
}

func TestCleanupRaeumtLiegengebliebenenArbeitsordnerAuf(t *testing.T) {
	u := neueUmgebung(t)
	work := filepath.Join(u.state, "backup-work")
	if err := os.MkdirAll(work, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(work, "nexos.db"), []byte("rest eines Absturzes"), 0o600); err != nil {
		t.Fatal(err)
	}
	u.svc.Cleanup()
	if _, err := os.Stat(work); !os.IsNotExist(err) {
		t.Errorf("Arbeitsordner nach Cleanup noch da (%v)", err)
	}
	if _, err := os.Stat(filepath.Join(u.state, "secret.key")); err != nil {
		t.Errorf("Cleanup hat mehr als den Arbeitsordner entfernt: %v", err)
	}
}

// bufio.Scanner bräche bei einer sehr langen Zeile ab und verlöre die abschließende Zusammenfassung.
func TestRunSehrLangeZeileVorDerZusammenfassung(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	lang := `{"message_type":"verbose_status","item":"` + strings.Repeat("x", 1536<<10) + `"}`
	u.steuer("stdout.backup", lang+"\n"+`{"message_type":"summary","snapshot_id":"0123456789abcdef","files_new":1,"data_added":1}`+"\n")
	if _, err := u.lauf(profil("data/fotos"), testPasswort, false); err != nil {
		t.Fatalf("Lauf mit sehr langer Zeile: %v", err)
	}
}

func TestSameDevice(t *testing.T) {
	if !sameDevice("/", "/") {
		t.Error(`"/" liegt auf demselben Gerät wie "/"`)
	}
	if sameDevice("/nicht/vorhanden", "/") {
		t.Error("ein nicht vorhandener Pfad liegt auf keinem Gerät")
	}
}

func TestRunAbbruchSendetSigterm(t *testing.T) {
	for _, schritt := range []string{"cat", "backup", "check", "init"} {
		t.Run(schritt, func(t *testing.T) {
			u := neueUmgebung(t)
			if schritt != "init" {
				u.archivAnlegen("lokal")
			}
			u.steuer("block."+schritt, "")
			ctx, cancel := context.WithCancel(context.Background())
			defer cancel()
			fertig := make(chan error, 1)
			go func() {
				fertig <- u.svc.Run(ctx, u.st, profil("system", "data/fotos"), testPasswort, schritt == "init", nil)
			}()
			u.warteAuf("gestartet." + schritt)
			cancel()
			var err error
			select {
			case err = <-fertig:
			case <-time.After(15 * time.Second):
				t.Fatal("Run kehrt nach dem Abbruch nicht zurück")
			}
			marke, merr := os.ReadFile(filepath.Join(u.ctl, "term.marke"))
			if merr != nil || strings.TrimSpace(string(marke)) != schritt {
				t.Fatalf("restic hat kein SIGTERM erhalten (Marke %q, %v)", marke, merr)
			}
			if err == nil {
				t.Fatal("abgebrochener Lauf meldet Erfolg")
			}
			if schritt == "init" {
				// Nur Beobachtung: init meldet den Abbruch anders als die übrigen Schritte.
				t.Logf("Fehler bei Abbruch während init: %v", err)
			} else if !errors.Is(err, context.Canceled) {
				t.Errorf("erwartet context.Canceled, bekam %v", err)
			}
			arbeitsordnerWeg(t, u)
		})
	}
}

func TestRunZweiterLaufParallel(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.steuer("block.cat", "")
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	fertig := make(chan error, 1)
	go func() { fertig <- u.svc.Run(ctx, u.st, profil("data/fotos"), testPasswort, false, nil) }()
	u.warteAuf("gestartet.cat")

	_, err := u.lauf(profil("data/musik"), testPasswort, false)
	erwarteFehler(t, err, "Eine andere Sicherung läuft bereits")
	// Der zweite Lauf darf den Arbeitsordner des ersten nicht anfassen.
	if _, err := os.Stat(filepath.Join(u.state, "backup-work")); err != nil {
		t.Errorf("Arbeitsordner des laufenden Auftrags fehlt: %v", err)
	}
	if n := len(u.aufrufe()); n != 1 {
		t.Errorf("%d Aufrufe, erwartet nur den des ersten Laufs", n)
	}

	cancel()
	select {
	case err := <-fertig:
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("erster Lauf: %v", err)
		}
	case <-time.After(15 * time.Second):
		t.Fatal("erster Lauf endet nicht")
	}
	// Danach ist die Sperre wieder frei.
	if err := os.Remove(filepath.Join(u.ctl, "block.cat")); err != nil {
		t.Fatal(err)
	}
	if _, err := u.lauf(profil("data/musik"), testPasswort, false); err != nil {
		t.Fatalf("Lauf nach Freigabe: %v", err)
	}
}

func TestRunQuelleSystem(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	ctx := context.Background()
	if err := u.st.SaveBackupProfile(ctx, profil("system")); err != nil {
		t.Fatal(err)
	}
	if _, err := u.st.CreateUser(ctx, "anna", "hash-von-anna", true, nil); err != nil {
		t.Fatal(err)
	}
	if _, err := u.lauf(profil("system"), testPasswort, false); err != nil {
		t.Fatal(err)
	}
	as := u.aufrufe()
	b := as[1]
	dump := filepath.Join(u.state, "backup-work", "nexos.db")
	key := filepath.Join(u.state, "secret.key")
	if i := slices.Index(b.Args, "--"); i < 0 || !slices.Equal(b.Args[i+1:], []string{dump, key}) {
		t.Fatalf("Quellen: %q", b.Args)
	}
	if want := []string{"file " + dump, "file " + key}; !slices.Equal(b.Quellen, want) {
		t.Fatalf("beim Aufruf vorhanden: %q, erwartet %q", b.Quellen, want)
	}
	if got, err := os.ReadFile(key); err != nil || !bytes.Equal(got, u.schluessel) || len(got) != 32 {
		t.Errorf("secret.key wurde verändert (%d Bytes, %v)", len(got), err)
	}

	// Der Abzug (vom falschen restic zum Zeitpunkt des Aufrufs kopiert) ist eine brauchbare Datenbank mit den Daten.
	kopie := filepath.Join(u.ctl, fmt.Sprintf("abzug-%d.db", b.Nr))
	abzug, err := store.Open(kopie)
	if err != nil {
		t.Fatalf("Abzug nicht zu öffnen: %v", err)
	}
	defer abzug.Close()
	if n, err := abzug.CountUsers(ctx); err != nil || n != 1 {
		t.Errorf("Benutzer im Abzug: %d %v", n, err)
	}
	if ps, err := abzug.BackupProfiles(ctx); err != nil || len(ps) != 1 || ps[0].Name != "Täglich Fotos" {
		t.Errorf("Profile im Abzug: %+v %v", ps, err)
	}
	arbeitsordnerWeg(t, u)
}

func TestRunQuelleSystemOhneSchluessel(t *testing.T) {
	for _, art := range []string{"fehlt", "symlink", "ordner"} {
		t.Run(art, func(t *testing.T) {
			u := neueUmgebung(t)
			u.archivAnlegen("lokal")
			key := filepath.Join(u.state, "secret.key")
			os.Remove(key)
			switch art {
			case "symlink":
				if err := os.Symlink(filepath.Join(u.state, "nexos.db"), key); err != nil {
					t.Fatal(err)
				}
			case "ordner":
				if err := os.Mkdir(key, 0o700); err != nil {
					t.Fatal(err)
				}
			}
			_, err := u.lauf(profil("system"), testPasswort, false)
			erwarteFehler(t, err, "Systemschlüssel nicht verfügbar")
			if n := len(u.aufrufe()); n != 0 {
				t.Fatalf("restic wurde %d-mal aufgerufen", n)
			}
			arbeitsordnerWeg(t, u)
		})
	}
}

func TestRunQuelleTls(t *testing.T) {
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	if _, err := u.lauf(profil("tls"), testPasswort, false); err != nil {
		t.Fatal(err)
	}
	b := u.aufrufe()[1]
	tls := filepath.Join(u.state, "tls")
	if i := slices.Index(b.Args, "--"); i < 0 || !slices.Equal(b.Args[i+1:], []string{tls}) {
		t.Fatalf("Quellen: %q", b.Args)
	}
	if want := []string{"dir " + tls}; !slices.Equal(b.Quellen, want) {
		t.Fatalf("beim Aufruf vorhanden: %q", b.Quellen)
	}
}

func TestRunQuellePakete(t *testing.T) {
	if _, err := os.Stat("/usr/bin/dpkg-query"); err != nil {
		t.Skip("dpkg-query fehlt")
	}
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	if _, err := u.lauf(profil("packages"), testPasswort, false); err != nil {
		t.Fatal(err)
	}
	b := u.aufrufe()[1]
	liste := filepath.Join(u.state, "backup-work", "packages.tsv")
	if i := slices.Index(b.Args, "--"); i < 0 || !slices.Equal(b.Args[i+1:], []string{liste}) {
		t.Fatalf("Quellen: %q", b.Args)
	}
	inhalt, err := os.ReadFile(filepath.Join(u.ctl, fmt.Sprintf("pakete-%d.tsv", b.Nr)))
	if err != nil {
		t.Fatal(err)
	}
	zeile := regexp.MustCompile(`^[^\t]+\t[^\t]+\t[^\t]+$`)
	installiert := 0
	for _, z := range zeilen(string(inhalt)) {
		if !zeile.MatchString(z) {
			t.Fatalf("Zeile ist nicht Paket<TAB>Version<TAB>Status: %q", z)
		}
		if strings.HasSuffix(z, "\tinstalled") {
			installiert++
		}
	}
	if installiert == 0 {
		t.Errorf("keine installierten Pakete in der Liste (%d Bytes)", len(inhalt))
	}
	arbeitsordnerWeg(t, u)
}

// ---------- Hilfsfunktionen ----------

func TestStandardwerteOhneResticPfadUndProtokoll(t *testing.T) {
	if got := (&Service{}).restic(); got != "/usr/bin/restic" {
		t.Errorf("Standardpfad: %q", got)
	}
	if (&Service{}).log() == nil {
		t.Error("ohne Logger muss der Standard-Logger genutzt werden")
	}
	// Ohne eigenen Logger läuft Run auch im Fehlerfall durch.
	u := neueUmgebung(t)
	u.archivAnlegen("lokal")
	u.svc.Log = nil
	u.steuer("exit.cat", "12")
	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	erwarteFehler(t, err, "Archivpasswort falsch")
}

func TestHumanBytes(t *testing.T) {
	for _, tc := range []struct {
		n    int64
		want string
	}{
		{0, "0 B"}, {1, "1 B"}, {1023, "1023 B"}, {1024, "1,0 KiB"}, {1536, "1,5 KiB"},
		{1 << 20, "1,0 MiB"}, {5 << 30, "5,0 GiB"}, {3 << 40, "3,0 TiB"}, {1 << 50, "1,0 PiB"}, {1 << 60, "1,0 EiB"},
		{1<<63 - 1, "8,0 EiB"},
	} {
		if got := humanBytes(tc.n); got != tc.want {
			t.Errorf("humanBytes(%d) = %q, erwartet %q", tc.n, got, tc.want)
		}
	}
}

func TestShortKuerztSnapshotKennung(t *testing.T) {
	for in, want := range map[string]string{"": "", "abc": "abc", "12345678": "12345678", "123456789": "12345678", "0123456789abcdef": "01234567"} {
		if got := short(in); got != want {
			t.Errorf("short(%q) = %q, erwartet %q", in, got, want)
		}
	}
}

func TestTailBehaeltNurDasEnde(t *testing.T) {
	var tl tail
	for i := 0; i < 100; i++ {
		fmt.Fprintf(&tl, "Zeile %03d ........................................\n", i)
	}
	s := tl.String()
	if len(s) > 4096 {
		t.Fatalf("%d Bytes, erwartet höchstens 4096", len(s))
	}
	if !strings.HasSuffix(s, fmt.Sprintf("Zeile %03d %s", 99, strings.Repeat(".", 40))) || strings.Contains(s, "Zeile 000") {
		t.Fatalf("nicht das Ende behalten: ...%q", s[max(0, len(s)-60):])
	}
	if n, err := tl.Write(make([]byte, 10000)); n != 10000 || err != nil {
		t.Fatalf("Write meldet %d %v", n, err)
	}
}

func TestExitCodeAusFehlern(t *testing.T) {
	if got := exitCode(nil); got != -1 {
		t.Errorf("nil: %d", got)
	}
	if got := exitCode(errors.New("irgendwas")); got != -1 {
		t.Errorf("fremder Fehler: %d", got)
	}
	err := exec.Command("/bin/sh", "-c", "exit 7").Run()
	if got := exitCode(err); got != 7 {
		t.Errorf("exit 7: %d", got)
	}
	if got := exitCode(fmt.Errorf("verpackt: %w", err)); got != 7 {
		t.Errorf("verpackter Fehler: %d", got)
	}
	ctx, cancel := context.WithCancel(context.Background())
	cancel()
	if got := accessError(ctx, errors.New("egal")); !errors.Is(got, context.Canceled) {
		t.Errorf("accessError bei Abbruch: %v", got)
	}
}

// ---------- echtes restic ----------

const echtesRestic = "/usr/bin/restic"

func echtesResticOderUeberspringen(t *testing.T) {
	t.Helper()
	if testing.Short() {
		t.Skip("echtes restic ist langsam (Schlüsselableitung je Aufruf), mit -short übersprungen")
	}
	if fi, err := os.Stat(echtesRestic); err != nil || fi.IsDir() {
		t.Skip(echtesRestic + " fehlt")
	}
}

// neueEchteUmgebung benutzt das Standard-restic des Dienstes (Service.Restic leer).
func neueEchteUmgebung(t *testing.T) *umgebung {
	t.Helper()
	echtesResticOderUeberspringen(t)
	u := neueUmgebung(t)
	u.svc.Restic = ""
	return u
}

func resticEnv(home string) []string {
	return []string{"PATH=/usr/bin:/bin", "HOME=" + home, "TMPDIR=" + home}
}

// resticDirekt ruft das echte restic wie der Dienst auf (Passwort über Stdin) und liefert Stdout, Stderr und Exitcode.
func resticDirekt(t *testing.T, repo, pw string, args ...string) (string, string, int) {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	home := t.TempDir()
	cmd := exec.CommandContext(ctx, echtesRestic, append([]string{"--no-cache", "--repo", repo, "--password-file", "/dev/stdin"}, args...)...)
	cmd.Env = resticEnv(home)
	cmd.Stdin = strings.NewReader(pw + "\n")
	var out, errOut bytes.Buffer
	cmd.Stdout, cmd.Stderr = &out, &errOut
	err := cmd.Run()
	code := 0
	if err != nil {
		var ee *exec.ExitError
		if !errors.As(err, &ee) {
			t.Fatalf("restic %v nicht startbar: %v", args, err)
		}
		code = ee.ExitCode()
	}
	return out.String(), errOut.String(), code
}

type schnappschuss struct {
	ID     string    `json:"id"`
	Parent string    `json:"parent"`
	Time   time.Time `json:"time"`
	Tags   []string  `json:"tags"`
	Paths  []string  `json:"paths"`
}

func schnappschuesse(t *testing.T, repo, pw string) []schnappschuss {
	t.Helper()
	out, errOut, code := resticDirekt(t, repo, pw, "snapshots", "--json")
	if code != 0 {
		t.Fatalf("restic snapshots: Exitcode %d: %s", code, errOut)
	}
	var s []schnappschuss
	if err := json.Unmarshal([]byte(out), &s); err != nil {
		t.Fatalf("snapshots --json: %v: %s", err, out)
	}
	slices.SortFunc(s, func(a, b schnappschuss) int { return a.Time.Compare(b.Time) })
	return s
}

func zufallsdatei(t *testing.T, pfad string, mib int) {
	t.Helper()
	f, err := os.Create(pfad)
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	buf := make([]byte, 1<<20)
	for i := 0; i < mib; i++ {
		if _, err := rand.Read(buf); err != nil {
			t.Fatal(err)
		}
		if _, err := f.Write(buf); err != nil {
			t.Fatal(err)
		}
	}
}

func schreibe(t *testing.T, pfad, inhalt string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(pfad), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(pfad, []byte(inhalt), 0o644); err != nil {
		t.Fatal(err)
	}
}

func rohOeffnen(t *testing.T, pfad string) *sql.DB {
	t.Helper()
	uri := url.URL{Scheme: "file", Path: pfad, RawQuery: "mode=ro"}
	db, err := sql.Open("sqlite", uri.String())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })
	return db
}

func TestEchtesResticSicherungMitZweitemLauf(t *testing.T) {
	u := neueEchteUmgebung(t)
	ctx := context.Background()
	// Namen mit Leerzeichen und Umlauten bei Ziel und Datenordner
	const zielName, bilder = "Externe Platte ä", "Meine Bilder ä"
	if err := os.Mkdir(filepath.Join(u.targets, zielName), 0o755); err != nil {
		t.Fatal(err)
	}
	// Freigabe für neue Archive: legt ein Admin an, nachdem das Laufwerk eingehängt ist.
	if err := os.WriteFile(filepath.Join(u.targets, zielName, targetMarker), nil, 0o600); err != nil {
		t.Fatal(err)
	}
	repo := filepath.Join(u.targets, zielName, "restic")
	schreibe(t, filepath.Join(u.data, "fotos", "bild1.jpg"), "Bild 1")
	schreibe(t, filepath.Join(u.data, "fotos", "bild2.tmp"), "nur temporär")
	schreibe(t, filepath.Join(u.data, "fotos", "unter", "bild3.jpg"), "Bild 3")
	schreibe(t, filepath.Join(u.data, bilder, "scan.png"), "Scan")
	schreibe(t, filepath.Join(u.data, bilder, "skizze.tmp"), "Skizze")
	schreibe(t, filepath.Join(u.data, "musik", "lied.mp3"), "Lied")
	schreibe(t, filepath.Join(u.data, "musik", "cache", "zwischen.bin"), "Zwischenspeicher")
	zufallsdatei(t, filepath.Join(u.data, "musik", "gross.bin"), 24) // genug für Statusmeldungen
	if err := u.st.SaveBackupProfile(ctx, profil("system")); err != nil {
		t.Fatal(err)
	}
	if _, err := u.st.CreateUser(ctx, "anna", "hash-von-anna", true, nil); err != nil {
		t.Fatal(err)
	}
	p := store.BackupProfile{
		Name: "Täglich Fotos", Target: zielName,
		Sources: []string{"system", "tls", "data/fotos", "data/" + bilder, "data/musik"},
		Exclude: []string{"fotos/*.tmp", bilder + "/*.tmp", "musik/cache"},
	}

	// 1. Lauf: neues Archiv
	meld, err := u.lauf(p, testPasswort, true)
	if err != nil {
		t.Fatalf("erster Lauf: %v", err)
	}
	statusmeldungen := 0
	for i, m := range meld {
		if i > 0 && m.P < meld[i-1].P {
			t.Errorf("Fortschritt geht zurück: %d (%q) nach %d (%q)", m.P, m.Text, meld[i-1].P, meld[i-1].Text)
		}
		if strings.HasSuffix(m.Text, "Dateien gesichert") {
			statusmeldungen++
			if m.P < 30 || m.P > 85 {
				t.Errorf("Statusmeldung außerhalb von 30..85: %+v", m)
			}
		}
	}
	if statusmeldungen == 0 {
		t.Errorf("keine Statusmeldung von restic angekommen: %+v", meld)
	}
	if letzte := meld[len(meld)-1]; letzte.P != 100 || !strings.HasPrefix(letzte.Text, "Snapshot ") {
		t.Errorf("letzte Meldung: %+v", letzte)
	}
	arbeitsordnerWeg(t, u)

	// 2. Lauf: gleiches Archiv, gleiche Pfade
	if _, err := u.lauf(p, testPasswort, false); err != nil {
		t.Fatalf("zweiter Lauf: %v", err)
	}
	snaps := schnappschuesse(t, repo, testPasswort)
	if len(snaps) != 2 {
		t.Fatalf("%d Snapshots, erwartet 2", len(snaps))
	}
	if snaps[0].Parent != "" {
		t.Errorf("erster Snapshot hat einen Vorgänger: %s", snaps[0].Parent)
	}
	if snaps[1].Parent != snaps[0].ID {
		t.Errorf("zweiter Snapshot hat Vorgänger %q, erwartet %q (der feste Arbeitsordner soll gleiche Pfade liefern)", snaps[1].Parent, snaps[0].ID)
	}
	wantPfade := []string{
		filepath.Join(u.state, "backup-work", "nexos.db"), filepath.Join(u.state, "secret.key"), filepath.Join(u.state, "tls"),
		filepath.Join(u.data, "fotos"), filepath.Join(u.data, bilder), filepath.Join(u.data, "musik"),
	}
	slices.Sort(wantPfade)
	for _, s := range snaps {
		if !slices.Contains(s.Tags, "nexos") || !slices.Contains(s.Tags, "profil:Täglich Fotos") || len(s.Tags) != 2 {
			t.Errorf("Tags: %v", s.Tags)
		}
		pfade := slices.Clone(s.Paths)
		slices.Sort(pfade)
		if !slices.Equal(pfade, wantPfade) {
			t.Errorf("Pfade im Snapshot:\n  %q\nerwartet\n  %q", pfade, wantPfade)
		}
	}

	// Ausschluss wirkt
	out, errOut, code := resticDirekt(t, repo, testPasswort, "ls", snaps[1].ID)
	if code != 0 {
		t.Fatalf("ls: %d %s", code, errOut)
	}
	inhalt := zeilen(out)
	for _, soll := range []string{
		filepath.Join(u.data, "fotos", "bild1.jpg"), filepath.Join(u.data, "fotos", "unter", "bild3.jpg"),
		filepath.Join(u.data, bilder, "scan.png"), filepath.Join(u.data, "musik", "lied.mp3"), filepath.Join(u.state, "tls", "cert.pem"),
		filepath.Join(u.state, "secret.key"), filepath.Join(u.state, "backup-work", "nexos.db"),
	} {
		if !slices.Contains(inhalt, soll) {
			t.Errorf("fehlt im Snapshot: %s", soll)
		}
	}
	for _, nicht := range []string{"bild2.tmp", "skizze.tmp", "zwischen.bin", filepath.Join(u.data, "musik", "cache")} {
		if slices.ContainsFunc(inhalt, func(z string) bool { return strings.Contains(z, nicht) }) {
			t.Errorf("ausgeschlossen, aber im Snapshot: %s", nicht)
		}
	}

	// Archivstruktur ist in Ordnung
	if _, errOut, code := resticDirekt(t, repo, testPasswort, "check"); code != 0 {
		t.Errorf("restic check: Exitcode %d: %s", code, errOut)
	}

	// Wiederherstellung von Datenbankabzug und Schlüssel aus demselben Snapshot
	wiederherstellung := t.TempDir()
	dump := filepath.Join(u.state, "backup-work", "nexos.db")
	key := filepath.Join(u.state, "secret.key")
	if _, errOut, code := resticDirekt(t, repo, testPasswort, "restore", snaps[1].ID, "--target", wiederherstellung, "--include", dump, "--include", key); code != 0 {
		t.Fatalf("restic restore: Exitcode %d: %s", code, errOut)
	}
	if got, err := os.ReadFile(filepath.Join(wiederherstellung, key)); err != nil || !bytes.Equal(got, u.schluessel) {
		t.Errorf("secret.key nicht unverändert wiederhergestellt (%d Bytes, %v)", len(got), err)
	}
	wiederhergestellt := filepath.Join(wiederherstellung, dump)
	roh := rohOeffnen(t, wiederhergestellt)
	var ergebnis string
	if err := roh.QueryRow(`PRAGMA integrity_check`).Scan(&ergebnis); err != nil || ergebnis != "ok" {
		t.Errorf("integrity_check der wiederhergestellten Datenbank: %q %v", ergebnis, err)
	}
	var vWieder, vOrig int
	if err := roh.QueryRow(`PRAGMA user_version`).Scan(&vWieder); err != nil {
		t.Fatal(err)
	}
	if err := rohOeffnen(t, filepath.Join(u.state, "nexos.db")).QueryRow(`PRAGMA user_version`).Scan(&vOrig); err != nil {
		t.Fatal(err)
	}
	if vWieder != vOrig || vWieder == 0 {
		t.Errorf("Schemaversion wiederhergestellt %d, Original %d", vWieder, vOrig)
	}
	roh.Close()
	neu, err := store.Open(wiederhergestellt)
	if err != nil {
		t.Fatalf("wiederhergestellte Datenbank nicht zu öffnen: %v", err)
	}
	defer neu.Close()
	if anna, err := neu.UserByName(ctx, "anna"); err != nil || anna.PasswordHash != "hash-von-anna" || !anna.IsAdmin {
		t.Errorf("Benutzer anna in der wiederhergestellten Datenbank: %+v %v", anna, err)
	}
	if ps, err := neu.BackupProfiles(ctx); err != nil || len(ps) != 1 || ps[0].Name != "Täglich Fotos" {
		t.Errorf("Profile in der wiederhergestellten Datenbank: %+v %v", ps, err)
	}

	// Das Passwort liegt nirgends als Datei.
	for _, wurzel := range []string{u.state, u.data, u.targets} {
		filepath.WalkDir(wurzel, func(p string, d os.DirEntry, err error) error {
			if err != nil || d.IsDir() {
				return nil
			}
			if b, err := os.ReadFile(p); err == nil && bytes.Contains(b, []byte(testPasswort)) {
				t.Errorf("Passwort steht in der Datei %s", p)
			}
			return nil
		})
	}
	if strings.Contains(u.logs.String(), testPasswort) {
		t.Error("Passwort steht im Protokoll")
	}
}

func TestEchtesResticZugriffsfehler(t *testing.T) {
	u := neueEchteUmgebung(t)
	repo := filepath.Join(u.targets, "lokal", "restic")
	if _, errOut, code := resticDirekt(t, repo, testPasswort, "init"); code != 0 {
		t.Fatalf("restic init: %d %s", code, errOut)
	}
	if out, _, _ := resticDirekt(t, repo, testPasswort, "version"); out != "" {
		t.Logf("restic: %s", strings.TrimSpace(out))
	}
	p := profil("data/fotos")

	t.Run("falsches Passwort", func(t *testing.T) {
		_, _, code := resticDirekt(t, repo, "falsches-passwort-xyz", "cat", "config")
		t.Logf("beobachtet: restic cat config mit falschem Passwort endet mit Exitcode %d", code)
		if code != 12 {
			t.Errorf("Exitcode %d, der Dienst rechnet mit 12", code)
		}
		_, err := u.lauf(p, "falsches-passwort-xyz", false)
		erwarteFehler(t, err, "Archivpasswort falsch")
		arbeitsordnerWeg(t, u)
	})

	t.Run("Ordner ist kein Archiv", func(t *testing.T) {
		leer := filepath.Join(u.targets, "leer", "restic")
		if err := os.MkdirAll(leer, 0o700); err != nil {
			t.Fatal(err)
		}
		_, _, code := resticDirekt(t, leer, testPasswort, "cat", "config")
		t.Logf("beobachtet: restic cat config in leerem Ordner endet mit Exitcode %d", code)
		if code != 10 {
			t.Errorf("Exitcode %d, der Dienst rechnet mit 10", code)
		}
		q := p
		q.Target = "leer"
		_, err := u.lauf(q, testPasswort, false)
		erwarteFehler(t, err, "Kein Archiv am Ziel gefunden")
	})

	t.Run("Ziel ohne Archivordner", func(t *testing.T) {
		_, _, code := resticDirekt(t, filepath.Join(u.targets, "nirgends", "restic"), testPasswort, "cat", "config")
		t.Logf("beobachtet: restic cat config ohne Archivordner endet mit Exitcode %d", code)
		if code != 10 {
			t.Errorf("Exitcode %d, erwartet 10", code)
		}
		if err := os.Mkdir(filepath.Join(u.targets, "nirgends"), 0o755); err != nil {
			t.Fatal(err)
		}
		q := p
		q.Target = "nirgends"
		_, err := u.lauf(q, testPasswort, false)
		erwarteFehler(t, err, "Kein Archiv am Ziel")
	})

	t.Run("gesperrtes Archiv", func(t *testing.T) {
		// key passwd sperrt das Archiv ausschließlich und wartet dann auf das neue Passwort,
		// das nie kommt (Pipe ohne Daten). So bleibt die Sperre deterministisch bestehen.
		pwDatei := filepath.Join(t.TempDir(), "pw")
		if err := os.WriteFile(pwDatei, []byte(testPasswort+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		pr, pw, err := os.Pipe()
		if err != nil {
			t.Fatal(err)
		}
		home := t.TempDir()
		cmd := exec.Command(echtesRestic, "--no-cache", "--repo", repo, "--password-file", pwDatei, "key", "passwd", "--new-password-file", "/dev/stdin")
		cmd.Env = resticEnv(home)
		cmd.Stdin = pr
		if err := cmd.Start(); err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() {
			cmd.Process.Kill()
			cmd.Wait()
			pr.Close()
			pw.Close()
		})
		pr.Close()
		ende := time.Now().Add(15 * time.Second)
		for {
			if es, _ := os.ReadDir(filepath.Join(repo, "locks")); len(es) > 0 {
				break
			}
			if time.Now().After(ende) {
				t.Fatal("restic sperrt das Archiv nicht")
			}
			time.Sleep(20 * time.Millisecond)
		}
		_, errOut, code := resticDirekt(t, repo, testPasswort, "cat", "config")
		t.Logf("beobachtet: restic cat config bei ausschließlich gesperrtem Archiv endet mit Exitcode %d", code)
		if code != 11 {
			t.Errorf("Exitcode %d, der Dienst rechnet mit 11 (%s)", code, strings.TrimSpace(errOut))
		}
		_, err = u.lauf(p, testPasswort, false)
		erwarteFehler(t, err, "gesperrt")
	})
}

// Gegenprobe „beschädigtes Archiv“ (ADR 0008): fehlt im Archiv ein Datenpaket, legt restic noch einen
// Snapshot an (die Datei ist unverändert), aber die Prüfung schlägt fehl. Der Lauf darf dann nicht
// als Erfolg gelten.
func TestEchtesResticBeschaedigtesArchiv(t *testing.T) {
	u := neueEchteUmgebung(t)
	repo := filepath.Join(u.targets, "lokal", "restic")
	zufallsdatei(t, filepath.Join(u.data, "musik", "gross.bin"), 3)
	p := profil("data/musik")
	if _, err := u.lauf(p, testPasswort, true); err != nil {
		t.Fatalf("erster Lauf: %v", err)
	}

	var pack string
	var groesse int64
	filepath.WalkDir(filepath.Join(repo, "data"), func(pfad string, d os.DirEntry, err error) error {
		if err == nil && !d.IsDir() {
			if fi, err := d.Info(); err == nil && fi.Size() > groesse {
				pack, groesse = pfad, fi.Size()
			}
		}
		return nil
	})
	if pack == "" {
		t.Fatal("kein Datenpaket im Archiv gefunden")
	}
	if err := os.Remove(pack); err != nil {
		t.Fatal(err)
	}

	_, err := u.lauf(p, testPasswort, false)
	if err == nil {
		t.Fatal("Lauf auf beschädigtem Archiv meldet Erfolg")
	}
	t.Logf("Meldung des Dienstes: %v", err)
	if !regexp.MustCompile(`^Archivprüfung fehlgeschlagen – Snapshot [0-9a-f]{8} ist angelegt`).MatchString(err.Error()) {
		t.Errorf("unerwartete Meldung: %q", err)
	}
	arbeitsordnerWeg(t, u)
}

// Das Passwort geht unverändert durch: Anführungszeichen, Dollar, Rückwärtsschrägstrich, Umlaute, Tabulator, # und %.
func TestEchtesResticPasswortMitSonderzeichen(t *testing.T) {
	u := neueEchteUmgebung(t)
	repo := filepath.Join(u.targets, "lokal", "restic")
	schreibe(t, filepath.Join(u.data, "fotos", "bild1.jpg"), "Bild 1")
	pw := "p@ss \"wörd\" $HOME `x` 'y' \\ # % ü\tEnde"
	if _, err := u.lauf(profil("data/fotos"), pw, true); err != nil {
		t.Fatalf("Lauf mit Sonderzeichen im Passwort: %v", err)
	}
	if _, err := u.lauf(profil("data/fotos"), pw, false); err != nil {
		t.Fatalf("zweiter Lauf: %v", err)
	}
	if n := len(schnappschuesse(t, repo, pw)); n != 2 {
		t.Fatalf("%d Snapshots, erwartet 2", n)
	}
	// Ein Passwort, das sich nur im Sonderzeichen unterscheidet, wird abgelehnt.
	_, err := u.lauf(profil("data/fotos"), strings.Replace(pw, "ü", "u", 1), false)
	erwarteFehler(t, err, "Archivpasswort falsch")
}

// FUND 1: Die Anzahl der nicht lesbaren Elemente ist mit echtem restic immer 0, weil restic die
// Fehlerzeilen auf Stderr schreibt (hier am Exitcode 3 und an der Ausgabe beobachtet).
func TestEchtesResticUnlesbareDatei(t *testing.T) {
	if os.Geteuid() == 0 {
		t.Skip("root kann auch Dateien ohne Leserecht lesen")
	}
	u := neueEchteUmgebung(t)
	repo := filepath.Join(u.targets, "lokal", "restic")
	schreibe(t, filepath.Join(u.data, "fotos", "bild1.jpg"), "Bild 1")
	gesperrt := filepath.Join(u.data, "fotos", "gesperrt.txt")
	schreibe(t, gesperrt, "nicht lesbar")
	if err := os.Chmod(gesperrt, 0); err != nil {
		t.Fatal(err)
	}

	// Beobachtung direkt am restic: Exitcode 3, und wohin die Fehlerzeile geschrieben wird.
	if _, errOut, code := resticDirekt(t, repo, testPasswort, "init"); code != 0 {
		t.Fatalf("restic init: %d %s", code, errOut)
	}
	out, errOut, code := resticDirekt(t, repo, testPasswort, "backup", "--json", "--one-file-system", "--", filepath.Join(u.data, "fotos"))
	t.Logf("beobachtet: restic backup mit unlesbarer Datei endet mit Exitcode %d", code)
	t.Logf("beobachtet: Fehlerzeile auf Stdout: %v, auf Stderr: %v", strings.Contains(out, `"message_type":"error"`), strings.Contains(errOut, `"message_type":"error"`))
	if code != 3 {
		t.Errorf("Exitcode %d, der Dienst rechnet mit 3", code)
	}

	_, err := u.lauf(profil("data/fotos"), testPasswort, false)
	if err == nil {
		t.Fatal("unvollständige Sicherung meldet Erfolg")
	}
	t.Logf("Meldung des Dienstes: %v", err)
	if !regexp.MustCompile(`^Sicherung unvollständig: 1 Element(e)? nicht lesbar \(Snapshot [0-9a-f]{8} wurde trotzdem angelegt\)`).MatchString(err.Error()) {
		t.Errorf("Anzahl der nicht lesbaren Elemente stimmt nicht mit der Wirklichkeit überein (1 Datei ist unlesbar): %q", err)
	}
	arbeitsordnerWeg(t, u)
}

func TestEchtesResticAbbruchLaesstKeineSperreZurueck(t *testing.T) {
	u := neueEchteUmgebung(t)
	repo := filepath.Join(u.targets, "lokal", "restic")
	zufallsdatei(t, filepath.Join(u.data, "musik", "gross.bin"), 96)

	ctx, cancel := context.WithTimeout(context.Background(), 90*time.Second)
	defer cancel()
	abgebrochen := false
	err := u.svc.Run(ctx, u.st, profil("data/musik"), testPasswort, true, func(p int, text string) {
		if !abgebrochen && strings.HasSuffix(text, "Dateien gesichert") {
			abgebrochen = true
			cancel()
		}
	})
	if !abgebrochen {
		t.Fatalf("Lauf endete, bevor restic eine Statusmeldung geliefert hat: %v", err)
	}
	if !errors.Is(err, context.Canceled) {
		t.Fatalf("erwartet context.Canceled, bekam %v", err)
	}
	arbeitsordnerWeg(t, u)
	if es, err := os.ReadDir(filepath.Join(repo, "locks")); err != nil || len(es) != 0 {
		t.Errorf("nach dem Abbruch liegt noch eine Sperre im Archiv (%d Einträge, %v)", len(es), err)
	}
	if _, errOut, code := resticDirekt(t, repo, testPasswort, "cat", "config"); code != 0 {
		t.Errorf("Archiv nach Abbruch nicht zugänglich: %d %s", code, errOut)
	}
}
