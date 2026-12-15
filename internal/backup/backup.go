// Package backup sichert nur ausdrücklich gewählte Inhalte mit restic. Es gibt
// keine Zeitsteuerung und kein automatisches Löschen alter Sicherungen.
package backup

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"syscall"
	"time"
	"unicode"

	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/store"
)

const defaultRestic = "/usr/bin/restic"

// Service führt Sicherungen aus. State ist das Zustandsverzeichnis von nexos-web,
// Data enthält die freigegebenen Datenordner, Targets die Sicherungsziele.
type Service struct {
	State, Data, Targets string
	Restic               string       // leer = /usr/bin/restic
	Log                  *slog.Logger // leer = slog.Default()
	mu                   sync.Mutex
}

func (s *Service) restic() string {
	if s.Restic != "" {
		return s.Restic
	}
	return defaultRestic
}

func (s *Service) log() *slog.Logger {
	if s.Log != nil {
		return s.Log
	}
	return slog.Default()
}

// targetMarker gibt ein Ziel für neue Archive frei. Ein Admin (root) legt die leere Datei an, wenn das
// Laufwerk eingehängt ist. Fehlt die Datei, wird dort kein Archiv angelegt: Ein gerade nicht eingehängtes
// Laufwerk wäre sonst nur ein leerer Ordner auf der Systemplatte, und die Sicherung würde unbemerkt dort landen.
const targetMarker = ".nexos-target"

// Target beschreibt ein Sicherungsziel (ein Verzeichnis unter Targets).
type Target struct {
	Name         string `json:"name"`
	HasArchive   bool   `json:"hasArchive"`
	Marked       bool   `json:"marked"`       // Markierungsdatei vorhanden: neue Archive sind erlaubt
	Free         uint64 `json:"free"`         // freie Bytes, 0 = unbekannt
	OnSystemDisk bool   `json:"onSystemDisk"` // liegt auf demselben Datenträger wie "/": schützt nicht vor dessen Ausfall
}

func marked(dir string) bool {
	fi, err := os.Lstat(filepath.Join(dir, targetMarker))
	return err == nil && fi.Mode().IsRegular()
}

// configured prüft, dass alle Wurzelordner absolut gesetzt sind. Ein leerer Zustandsordner würde sonst
// den Arbeitsordner relativ zum aktuellen Verzeichnis anlegen und wieder löschen.
func (s *Service) configured() bool {
	for _, p := range []string{s.State, s.Data, s.Targets} {
		if !filepath.IsAbs(p) || filepath.Clean(p) == "/" {
			return false
		}
	}
	return true
}

func (s *Service) workDir() string { return filepath.Join(s.State, "backup-work") }

// Cleanup räumt beim Dienststart ein nach einem Absturz liegengebliebenes Datenbankabbild weg.
func (s *Service) Cleanup() {
	if !s.configured() {
		return
	}
	if err := os.RemoveAll(s.workDir()); err != nil {
		s.log().Warn("sicherung: arbeitsordner nicht aufgeräumt", "err", err)
	}
}

type Options struct {
	Data      []string `json:"data"`
	Targets   []Target `json:"targets"`
	Available bool     `json:"available"`
}

func sameDevice(a, b string) bool {
	var sa, sb syscall.Stat_t
	if syscall.Stat(a, &sa) != nil || syscall.Stat(b, &sb) != nil {
		return false
	}
	return sa.Dev == sb.Dev
}

func directories(root string) []string {
	out := []string{}
	entries, _ := os.ReadDir(root)
	for _, e := range entries {
		if e.IsDir() && !strings.HasPrefix(e.Name(), ".") && !strings.ContainsAny(e.Name(), "*?[]\\\r\n") {
			out = append(out, e.Name())
		}
	}
	return out
}

func (s *Service) Options() Options {
	_, err := exec.LookPath(s.restic())
	o := Options{Data: directories(s.Data), Targets: []Target{}, Available: err == nil}
	for _, name := range directories(s.Targets) {
		t := Target{Name: name}
		dir := filepath.Join(s.Targets, name)
		if info, err := os.Lstat(filepath.Join(dir, "restic")); err == nil && info.IsDir() {
			t.HasArchive = true
		}
		t.Marked = marked(dir)
		var st syscall.Statfs_t
		if syscall.Statfs(dir, &st) == nil {
			t.Free = uint64(st.Bavail) * uint64(st.Bsize)
		}
		t.OnSystemDisk = sameDevice(dir, "/")
		o.Targets = append(o.Targets, t)
	}
	return o
}

// directory lässt nur unmittelbare Unterverzeichnisse von root zu, die kein Symlink sind.
func directory(root, name string) bool {
	if name == "" || strings.HasPrefix(name, ".") || strings.ContainsAny(name, "/*?[]\\\r\n\x00") {
		return false
	}
	realRoot, err := filepath.EvalSymlinks(root)
	if err != nil {
		return false
	}
	path := filepath.Join(realRoot, name)
	real, err := filepath.EvalSymlinks(path)
	if err != nil || real != path {
		return false
	}
	info, err := os.Stat(path)
	return err == nil && info.IsDir()
}

// validName erlaubt Buchstaben, Ziffern, Leerzeichen sowie - _ . (kein Komma: der Name wird als restic-Tag genutzt).
func validName(n string) bool {
	if n == "" || len([]rune(n)) > 60 || strings.TrimSpace(n) != n {
		return false
	}
	for _, r := range n {
		if !unicode.IsLetter(r) && !unicode.IsDigit(r) && !strings.ContainsRune(" -_.", r) {
			return false
		}
	}
	return true
}

// Validate prüft ein Profil gegen die tatsächlich vorhandenen Ordner.
func (s *Service) Validate(p store.BackupProfile) error {
	if !s.configured() {
		return errors.New("Sicherung ist nicht eingerichtet")
	}
	if !validName(p.Name) {
		return errors.New("Profilname prüfen: höchstens 60 Zeichen aus Buchstaben, Ziffern, Leerzeichen sowie - _ .")
	}
	if !directory(s.Targets, p.Target) {
		return errors.New("Sicherungsziel nicht verfügbar")
	}
	if len(p.Sources) == 0 || len(p.Sources) > 100 || len(p.Exclude) > 200 {
		return errors.New("Quellen und Ausschlüsse prüfen")
	}
	selected := map[string]bool{}
	for _, src := range p.Sources {
		if selected[src] {
			return errors.New("Doppelte Quelle")
		}
		selected[src] = true
		switch src {
		case "system", "tls", "packages":
		default:
			if !strings.HasPrefix(src, "data/") || !directory(s.Data, strings.TrimPrefix(src, "data/")) {
				return errors.New("Datenquelle nicht verfügbar")
			}
		}
	}
	for _, x := range p.Exclude {
		root, pattern, ok := strings.Cut(x, "/")
		if !ok || !selected["data/"+root] || pattern == "" || !filepath.IsLocal(pattern) || filepath.Clean(pattern) != pattern || pattern == "." || strings.ContainsAny(pattern, "\\\r\n\x00") {
			return errors.New("Ausschluss muss unter einem ausgewählten Datenordner liegen")
		}
		if _, err := filepath.Match(pattern, ""); err != nil {
			return errors.New("Ungültiges Ausschlussmuster")
		}
	}
	return nil
}

// tail behält nur das Ende der Ausgabe (für das Protokoll, nie für die Oberfläche).
type tail struct{ b []byte }

func (t *tail) Write(p []byte) (int, error) {
	t.b = append(t.b, p...)
	if len(t.b) > 4096 {
		t.b = t.b[len(t.b)-4096:]
	}
	return len(p), nil
}

func (t *tail) String() string { return strings.TrimSpace(string(t.b)) }

func exitCode(err error) int {
	var ee *exec.ExitError
	if errors.As(err, &ee) {
		return ee.ExitCode()
	}
	return -1
}

// event ist eine JSON-Zeile aus der Ausgabe von restic backup --json.
type event struct {
	MessageType string  `json:"message_type"`
	PercentDone float64 `json:"percent_done"`
	FilesDone   int     `json:"files_done"`
	TotalFiles  int     `json:"total_files"`
	SnapshotID  string  `json:"snapshot_id"`
	FilesNew    int     `json:"files_new"`
	DataAdded   int64   `json:"data_added"`
	During      string  `json:"during"`
	Item        string  `json:"item"`
	Error       struct {
		Message string `json:"message"`
	} `json:"error"`
}

type summary struct {
	SnapshotID string
	FilesNew   int
	DataAdded  int64
	Unreadable int
}

// collector sammelt Fehler- und Abschlusszeilen. Restic 0.18 schreibt die Fehlerzeilen
// auf stderr, Status und Zusammenfassung auf stdout; beide Ströme laufen gleichzeitig.
type collector struct {
	mu  sync.Mutex
	sum summary
	log *slog.Logger
}

func (c *collector) event(m event) {
	c.mu.Lock()
	defer c.mu.Unlock()
	switch m.MessageType {
	case "error":
		c.sum.Unreadable++
		if c.sum.Unreadable <= 5 {
			c.log.Warn("sicherung: element nicht lesbar", "ort", m.During, "element", m.Item, "fehler", m.Error.Message)
		}
	case "summary":
		c.sum.SnapshotID, c.sum.FilesNew, c.sum.DataAdded = m.SnapshotID, m.FilesNew, m.DataAdded
	}
}

func (c *collector) result() summary {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.sum
}

// stderrSink liest stderr zeilenweise (Fehlerzeilen zählen) und behält das Ende für das Protokoll.
type stderrSink struct {
	tail tail
	line []byte
	c    *collector
}

func (w *stderrSink) Write(p []byte) (int, error) {
	w.tail.Write(p)
	w.line = append(w.line, p...)
	for {
		i := bytes.IndexByte(w.line, '\n')
		if i < 0 {
			break
		}
		w.handle(w.line[:i])
		w.line = w.line[i+1:]
	}
	if len(w.line) > 1<<20 {
		w.line = nil
	}
	return len(p), nil
}

func (w *stderrSink) flush() {
	if len(w.line) > 0 {
		w.handle(w.line)
		w.line = nil
	}
}

func (w *stderrSink) handle(b []byte) {
	var m event
	if json.Unmarshal(b, &m) == nil && m.MessageType == "error" {
		w.c.event(m)
	}
}

// command baut einen restic-Aufruf. Das Archivpasswort geht nur über stdin hinein:
// nicht in Argumente, nicht in die Umgebung, nie in eine Datei.
func (s *Service) command(ctx context.Context, repo, password, work string, args ...string) *exec.Cmd {
	cmd := exec.CommandContext(ctx, s.restic(), append([]string{"--no-cache", "--repo", repo, "--password-file", "/dev/stdin"}, args...)...)
	cmd.Dir = work
	cmd.Env = []string{"PATH=/usr/bin:/bin", "HOME=" + work, "TMPDIR=" + work}
	cmd.Stdin = strings.NewReader(password + "\n")
	// Sanft beenden, damit restic seine Sperre im Archiv selbst aufräumt.
	cmd.Cancel = func() error { return cmd.Process.Signal(syscall.SIGTERM) }
	cmd.WaitDelay = 20 * time.Second
	return cmd
}

func (s *Service) simple(ctx context.Context, repo, password, work, step string, args ...string) error {
	cmd := s.command(ctx, repo, password, work, args...)
	var errOut tail
	cmd.Stderr = &errOut
	err := cmd.Run()
	if err != nil && ctx.Err() == nil {
		s.log().Warn("restic fehlgeschlagen", "schritt", step, "err", err, "ausgabe", errOut.String())
	}
	return err
}

func accessError(ctx context.Context, err error) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	switch exitCode(err) {
	case 10:
		return errors.New("Kein Archiv am Ziel gefunden")
	case 11:
		return errors.New("Archiv ist gesperrt – läuft gerade eine andere Sicherung?")
	case 12:
		return errors.New("Archivpasswort falsch")
	}
	return errors.New("Archiv nicht zugänglich – Ziel und Passwort prüfen")
}

// readLines ruft fn für jede Zeile auf. Eine Zeile über 64 KiB wird übersprungen, statt wie bufio.Scanner
// das Lesen abzubrechen: sonst ginge die abschließende Zusammenfassung verloren.
func readLines(r io.Reader, fn func([]byte)) {
	br := bufio.NewReaderSize(r, 64<<10)
	for {
		line, err := br.ReadSlice('\n')
		if errors.Is(err, bufio.ErrBufferFull) {
			for errors.Is(err, bufio.ErrBufferFull) {
				_, err = br.ReadSlice('\n')
			}
			if err != nil {
				return
			}
			continue
		}
		if len(line) > 0 {
			fn(line)
		}
		if err != nil {
			return
		}
	}
}

// backup führt restic backup aus und gibt den Fortschritt über report weiter (30 bis 85 Prozent, nie rückwärts).
func (s *Service) backup(ctx context.Context, repo, password, work string, args []string, report jobs.Report) (summary, error) {
	col := &collector{log: s.log()}
	cmd := s.command(ctx, repo, password, work, args...)
	errOut := &stderrSink{c: col}
	cmd.Stderr = errOut
	out, err := cmd.StdoutPipe()
	if err != nil {
		return summary{}, err
	}
	if err := cmd.Start(); err != nil {
		return summary{}, err
	}
	last := 30
	readLines(out, func(line []byte) {
		var m event
		if json.Unmarshal(line, &m) != nil {
			return
		}
		if m.MessageType == "status" {
			if p := 30 + int(min(max(m.PercentDone, 0), 1)*55); p >= last {
				last = p
				report(p, fmt.Sprintf("%d von %d Dateien gesichert", m.FilesDone, m.TotalFiles))
			}
			return
		}
		col.event(m)
	})
	_, _ = io.Copy(io.Discard, out) // Rest leeren, sonst blockiert restic bei vollem Pipe-Puffer
	err = cmd.Wait()
	errOut.flush()
	sum := col.result()
	if err == nil {
		if sum.SnapshotID == "" {
			return sum, errors.New("Sicherung nicht bestätigt – Restic hat keinen Snapshot gemeldet")
		}
		return sum, nil
	}
	if ctx.Err() != nil {
		return sum, ctx.Err()
	}
	s.log().Warn("restic backup fehlgeschlagen", "err", err, "ausgabe", errOut.tail.String())
	if exitCode(err) == 3 {
		snap := "Snapshot wurde trotzdem angelegt"
		if sum.SnapshotID != "" {
			snap = "Snapshot " + short(sum.SnapshotID) + " wurde trotzdem angelegt"
		}
		if sum.Unreadable == 0 {
			return sum, fmt.Errorf("Sicherung unvollständig: nicht alle Elemente konnten gesichert werden (%s) – Details im Systemprotokoll", snap)
		}
		return sum, fmt.Errorf("Sicherung unvollständig: %d Elemente nicht lesbar (%s) – Leserechte des Dienstes prüfen", sum.Unreadable, snap)
	}
	return sum, errors.New("Sicherung fehlgeschlagen – Speicherplatz und Zugriffsrechte prüfen")
}

func short(id string) string {
	if len(id) > 8 {
		return id[:8]
	}
	return id
}

func humanBytes(n int64) string {
	const unit = 1024
	if n < unit {
		return fmt.Sprintf("%d B", n)
	}
	div, exp := int64(unit), 0
	for m := n / unit; m >= unit; m /= unit {
		div *= unit
		exp++
	}
	return strings.ReplaceAll(fmt.Sprintf("%.1f %ciB", float64(n)/float64(div), "KMGTPE"[exp]), ".", ",")
}

// isDir prüft unmittelbar vor dem Lauf, ob eine Quelle noch da ist: Restic überspringt eine fehlende Quelle
// stillschweigend (Exit 0), solange eine andere existiert.
func isDir(path string) bool {
	fi, err := os.Stat(path)
	return err == nil && fi.IsDir()
}

// Run sichert das Profil. initialize legt ein neues Archiv an (nur wenn das Ziel noch keins hat);
// sonst muss am Ziel schon ein Archiv liegen. Das Passwort bleibt nur im Arbeitsspeicher.
func (s *Service) Run(ctx context.Context, st *store.Store, p store.BackupProfile, password string, initialize bool, report jobs.Report) error {
	if report == nil {
		report = func(int, string) {}
	}
	if !s.mu.TryLock() {
		return errors.New("Eine andere Sicherung läuft bereits")
	}
	defer s.mu.Unlock()
	if err := s.Validate(p); err != nil {
		return err
	}
	if !s.Options().Available {
		return errors.New("Restic ist nicht installiert")
	}
	repo := filepath.Join(s.Targets, p.Target, "restic")
	info, err := os.Lstat(repo)
	switch {
	case err == nil && (initialize || !info.IsDir()):
		return errors.New("Ziel bereits belegt – bestehendes Archiv verwenden")
	case err != nil && !os.IsNotExist(err):
		return errors.New("Ziel nicht lesbar – Einbindung und Rechte prüfen")
	case err != nil && !initialize:
		return errors.New("Kein Archiv am Ziel – neues Archiv anlegen oder Ziel prüfen")
	case initialize && !marked(filepath.Join(s.Targets, p.Target)):
		return errors.New("Ziel nicht freigegeben: Die Datei „" + targetMarker + "“ fehlt. Ist das Laufwerk eingehängt?")
	}

	// Fester Arbeitsordner: gleiche Pfade in jedem Snapshot, damit restic den Vorgänger erkennt.
	work := s.workDir()
	if err := os.RemoveAll(work); err != nil || os.Mkdir(work, 0o700) != nil {
		return errors.New("Arbeitsverzeichnis nicht verfügbar")
	}
	defer os.RemoveAll(work)

	report(5, "Profil „"+p.Name+"“: Quellen vorbereiten")
	args := []string{"backup", "--json", "--one-file-system", "--tag", "nexos", "--tag", "profil:" + p.Name}
	for _, x := range p.Exclude {
		args = append(args, "--exclude", filepath.Join(s.Data, x))
	}
	args = append(args, "--")
	for _, src := range p.Sources {
		switch src {
		case "system":
			dump := filepath.Join(work, "nexos.db")
			if err := st.BackupSnapshot(ctx, dump); err != nil {
				if ctx.Err() != nil {
					return ctx.Err()
				}
				return errors.New("Konsistentes Datenbankabbild fehlgeschlagen")
			}
			key := filepath.Join(s.State, "secret.key")
			if fi, err := os.Lstat(key); err != nil || !fi.Mode().IsRegular() {
				return errors.New("Systemschlüssel nicht verfügbar")
			}
			args = append(args, dump, key)
		case "tls":
			dir := filepath.Join(s.State, "tls")
			if !isDir(dir) {
				return errors.New("TLS-Ordner nicht verfügbar")
			}
			args = append(args, dir)
		case "packages":
			out, err := exec.CommandContext(ctx, "/usr/bin/dpkg-query", "-W", "-f=${binary:Package}\t${Version}\t${db:Status-Status}\n").Output()
			list := filepath.Join(work, "packages.tsv")
			if err != nil || os.WriteFile(list, out, 0o600) != nil {
				return errors.New("Paketliste nicht lesbar")
			}
			args = append(args, list)
		default:
			dir := filepath.Join(s.Data, strings.TrimPrefix(src, "data/"))
			if !isDir(dir) {
				return errors.New("Datenordner „" + strings.TrimPrefix(src, "data/") + "“ ist nicht mehr verfügbar")
			}
			args = append(args, dir)
		}
	}

	if initialize {
		if err := s.simple(ctx, repo, password, work, "init", "init"); err != nil {
			if ctx.Err() != nil {
				return ctx.Err()
			}
			return errors.New("Archiv konnte nicht angelegt werden – Ziel und Schreibrechte prüfen")
		}
	}
	if err := s.simple(ctx, repo, password, work, "zugriff", "cat", "config"); err != nil {
		return accessError(ctx, err)
	}
	report(30, "Daten verschlüsseln und sichern")
	sum, err := s.backup(ctx, repo, password, work, args, report)
	if err != nil {
		return err
	}
	report(85, "Archivstruktur prüfen")
	if err := s.simple(ctx, repo, password, work, "check", "check"); err != nil {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		return errors.New("Archivprüfung fehlgeschlagen – Snapshot " + short(sum.SnapshotID) + " ist angelegt, aber das Archiv sollte geprüft werden")
	}
	s.log().Info("sicherung abgeschlossen", "profil", p.Name, "snapshot", sum.SnapshotID, "neue_dateien", sum.FilesNew, "hinzugefuegt_bytes", sum.DataAdded)
	report(100, fmt.Sprintf("Snapshot %s: %d neue Dateien, %s neu gespeichert, Archivstruktur geprüft", short(sum.SnapshotID), sum.FilesNew, humanBytes(sum.DataAdded)))
	return nil
}
