// Package plugins erkennt Erweiterungen (ADR 0009), prüft ihre Manifeste streng,
// verwaltet ihren Zustand und reicht Anfragen an ihre Unix-Sockets weiter.
// Ein Manifest ist rein beschreibend und enthält keinen ausführbaren Code.
package plugins

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/gerrit117/nexos/internal/rbac"
)

const (
	// APIVersion ist die einzige Version der Plugin-Schnittstelle, die dieser Kern versteht.
	APIVersion = 1
	// DefaultDir ist der Ort der Manifeste: <DefaultDir>/<name>/manifest.json.
	DefaultDir = "/usr/share/nexos/plugins"
	// DefaultSocketPrefix ist das Verzeichnis der Plugin-Sockets.
	DefaultSocketPrefix = "/run/nexos/plugins/"
	// MaxManifestBytes begrenzt die Größe eines Manifests.
	MaxManifestBytes = 64 << 10

	maxSocketPath  = 107 // sun_path ist unter Linux 108 Bytes lang, mit abschließendem Nullbyte
	maxPermissions = 32
	maxNavItems    = 16
)

var (
	nameRe       = regexp.MustCompile(`^[a-z][a-z0-9-]{1,31}$`)
	versionRe    = regexp.MustCompile(`^[0-9]+\.[0-9]+\.[0-9]+([-+][0-9A-Za-z.+-]{1,32})?$`)
	permSuffixRe = regexp.MustCompile(`^[a-z][a-z0-9_-]{0,31}$`)
	navPathRe    = regexp.MustCompile(`^/[a-zA-Z0-9/_-]{0,127}$`)
	elementRe    = regexp.MustCompile(`^[a-z][a-z0-9]*(-[a-z0-9]+)+$`)
	bundleRe     = regexp.MustCompile(`^ui/[a-zA-Z0-9_./-]{1,124}\.js$`)
)

// Permission ist ein vom Plugin deklariertes Recht.
type Permission struct {
	ID    string `json:"id"`
	Title string `json:"title"`
}

// NavItem ist ein Navigationseintrag der Oberfläche.
type NavItem struct {
	Label string `json:"label"`
	Path  string `json:"path"`
}

// SettingsSection ist der Abschnitt eines Plugins in „Einstellungen“ (ADR 0009, Nachtrag 16. Dezember 2026).
// Es gibt höchstens einen je Plugin. Bundle und Element sind dieselben wie für den Menüpunkt.
type SettingsSection struct {
	Label string `json:"label"`
}

// UI beschreibt die Einhängepunkte der Oberfläche. Bundle ist relativ zum Plugin-Ordner
// (z. B. "ui/index.js") und wird unter /plugins/<name>/<bundle> ausgeliefert.
type UI struct {
	Nav      []NavItem        `json:"nav"`
	Settings *SettingsSection `json:"settings,omitempty"`
	Bundle   string           `json:"bundle"`
	Element  string           `json:"element"`
}

// Manifest ist der Inhalt von manifest.json. Unbekannte Felder werden abgelehnt;
// insbesondere kann ein Plugin sich nicht selbst als verifiziert bezeichnen.
type Manifest struct {
	Name        string       `json:"name"`
	Title       string       `json:"title"`
	Version     string       `json:"version"`
	APIVersion  int          `json:"apiVersion"`
	Permissions []Permission `json:"permissions"`
	Socket      string       `json:"socket"`
	UI          *UI          `json:"ui"`
}

// IncompatibleError meldet eine Schnittstellenversion, die dieser Kern nicht versteht.
type IncompatibleError struct{ Got int }

func (e *IncompatibleError) Error() string {
	return fmt.Sprintf("plugin-schnittstelle %d wird nicht unterstützt, diese nexos-web-version versteht Version %d", e.Got, APIVersion)
}

// ReadManifest liest <dir>/<name>/manifest.json. Fehlt die Datei, ist der Fehler
// fs.ErrNotExist (Ordner ohne Manifest ignoriert NexOS, ADR 0009).
func ReadManifest(dir, name, socketPrefix string) (*Manifest, error) {
	// os.Root: Ein Symlink, der aus dem Plugin-Ordner hinausführt, wird nicht gelesen.
	root, err := os.OpenRoot(filepath.Join(dir, name))
	if err != nil {
		return nil, err
	}
	defer root.Close()
	f, err := root.Open("manifest.json")
	if err != nil {
		if errors.Is(err, fs.ErrNotExist) {
			return nil, err
		}
		return nil, errors.New("manifest.json ist nicht lesbar oder liegt außerhalb des plugin-ordners")
	}
	defer f.Close()
	st, err := f.Stat()
	if err != nil {
		return nil, err
	}
	if !st.Mode().IsRegular() {
		return nil, errors.New("manifest.json ist keine reguläre datei")
	}
	data, err := io.ReadAll(io.LimitReader(f, MaxManifestBytes+1))
	if err != nil {
		return nil, fmt.Errorf("manifest nicht lesbar: %w", err)
	}
	return ParseManifest(data, name, socketPrefix)
}

// ParseManifest prüft ein Manifest streng. Bei einer fremden Schnittstellenversion
// liefert es die Kopfdaten (Name, Titel, Version) und einen *IncompatibleError, ohne
// den Rest zu prüfen: Eine neuere Version darf neue Felder haben.
func ParseManifest(data []byte, dirName, socketPrefix string) (*Manifest, error) {
	if len(data) > MaxManifestBytes {
		return nil, fmt.Errorf("manifest ist größer als %d KiB", MaxManifestBytes>>10)
	}
	var head struct {
		Name       string `json:"name"`
		Title      string `json:"title"`
		Version    string `json:"version"`
		APIVersion *int   `json:"apiVersion"`
	}
	if err := json.Unmarshal(data, &head); err != nil {
		return nil, fmt.Errorf("manifest nicht lesbar: %v", err)
	}
	if head.APIVersion == nil {
		return nil, errors.New("manifest ungültig: apiVersion fehlt")
	}
	if *head.APIVersion != APIVersion {
		return &Manifest{Name: head.Name, Title: head.Title, Version: head.Version, APIVersion: *head.APIVersion},
			&IncompatibleError{Got: *head.APIVersion}
	}

	dec := json.NewDecoder(bytes.NewReader(data))
	dec.DisallowUnknownFields()
	var m Manifest
	if err := dec.Decode(&m); err != nil {
		return nil, fmt.Errorf("manifest ungültig: %v", err)
	}
	if _, err := dec.Token(); err != io.EOF {
		return nil, errors.New("manifest ungültig: unerwartete daten nach dem json-objekt")
	}
	if err := m.validate(dirName, socketPrefix); err != nil {
		return nil, fmt.Errorf("manifest ungültig: %w", err)
	}
	return &m, nil
}

// unsafeRune: Steuerzeichen, unsichtbare Formatzeichen (Kategorie Cf, etwa Bidi-Umkehr
// U+202E oder Nullbreite U+200B) sowie Zeilen- und Absatztrenner U+2028 und U+2029.
func unsafeRune(c rune) bool {
	return unicode.IsControl(c) || unicode.Is(unicode.Cf, c) || c == 0x2028 || c == 0x2029
}

// plainText: nicht leer, höchstens max Zeichen, keine Steuerzeichen und keine
// unsichtbaren Formatzeichen.
func plainText(s string, max int) bool {
	if strings.TrimSpace(s) == "" || utf8.RuneCountInString(s) > max {
		return false
	}
	for _, c := range s {
		if unsafeRune(c) {
			return false
		}
	}
	return true
}

func (m *Manifest) validate(dirName, socketPrefix string) error {
	if !nameRe.MatchString(m.Name) {
		return fmt.Errorf("name %q ist ungültig (erlaubt: Kleinbuchstaben, Ziffern und Minus, 2–32 Zeichen, mit Buchstabe am Anfang)", m.Name)
	}
	if m.Name != dirName {
		return fmt.Errorf("name %q passt nicht zum ordner %q", m.Name, dirName)
	}
	if rbac.CoreNamespace(m.Name) {
		return fmt.Errorf("der name %q gehört dem kern", m.Name)
	}
	if !plainText(m.Title, 64) {
		return errors.New("titel fehlt oder ist länger als 64 zeichen")
	}
	if !versionRe.MatchString(m.Version) {
		return fmt.Errorf("version %q ist ungültig (erwartet: 1.2.3)", m.Version)
	}

	if len(m.Permissions) > maxPermissions {
		return fmt.Errorf("mehr als %d rechte", maxPermissions)
	}
	prefix := m.Name + "."
	seen := map[string]bool{}
	for _, p := range m.Permissions {
		if !strings.HasPrefix(p.ID, prefix) {
			return fmt.Errorf("recht %q liegt nicht im namensraum %q", p.ID, prefix+"*")
		}
		if !permSuffixRe.MatchString(strings.TrimPrefix(p.ID, prefix)) {
			return fmt.Errorf("recht %q hat einen ungültigen namen", p.ID)
		}
		if seen[p.ID] {
			return fmt.Errorf("recht %q ist doppelt", p.ID)
		}
		seen[p.ID] = true
		if !plainText(p.Title, 80) {
			return fmt.Errorf("recht %q: titel fehlt oder ist länger als 80 zeichen", p.ID)
		}
	}

	// Der Socket ist festgelegt: <Präfix><name>.sock. So kann ein Plugin nicht auf den
	// Socket eines anderen Plugins zeigen und dessen Rechteprüfung umgehen.
	want := socketPrefix + m.Name + ".sock"
	if m.Socket != want {
		return fmt.Errorf("socket %q ist nicht erlaubt, erwartet: %s", m.Socket, want)
	}
	if len(m.Socket) > maxSocketPath || filepath.Clean(m.Socket) != m.Socket {
		return fmt.Errorf("socket %q ist ungültig", m.Socket)
	}

	if m.UI != nil {
		if err := m.UI.validate(); err != nil {
			return fmt.Errorf("ui: %w", err)
		}
	}
	return nil
}

func (u *UI) validate() error {
	if len(u.Nav) > maxNavItems {
		return fmt.Errorf("mehr als %d navigationseinträge", maxNavItems)
	}
	for _, n := range u.Nav {
		if !plainText(n.Label, 40) {
			return errors.New("navigationseintrag: beschriftung fehlt oder ist länger als 40 zeichen")
		}
		if !navPathRe.MatchString(n.Path) || path.Clean(n.Path) != n.Path {
			return fmt.Errorf("navigationspfad %q ist ungültig", n.Path)
		}
	}
	if u.Settings != nil && !plainText(u.Settings.Label, 40) {
		return errors.New("einstellungen: beschriftung fehlt oder ist länger als 40 zeichen")
	}
	if !bundleRe.MatchString(u.Bundle) || path.Clean(u.Bundle) != u.Bundle {
		return fmt.Errorf("bundle %q ist ungültig (erwartet: ui/<datei>.js)", u.Bundle)
	}
	for _, seg := range strings.Split(u.Bundle, "/") {
		if strings.HasPrefix(seg, ".") {
			return fmt.Errorf("bundle %q ist ungültig", u.Bundle)
		}
	}
	if !elementRe.MatchString(u.Element) {
		return fmt.Errorf("element %q ist kein gültiger name eines benutzerdefinierten elements", u.Element)
	}
	return nil
}
