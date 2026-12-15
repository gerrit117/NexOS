package plugins

import (
	"testing"
	"unicode"
)

// Unsichtbare Formatzeichen (Kategorie Cf) und die Zeilen- und Absatztrenner U+2028 und
// U+2029 sind keine Steuerzeichen im Sinne von unicode.IsControl. Sie können aber die
// Darstellung umdrehen oder Text verstecken (Bidi-Umkehr, Nullbreite).
var invisibleRunes = []struct {
	name string
	r    rune
}{
	{"U+202E rechts-nach-links-Überschreibung", '\u202e'},
	{"U+200B Nullbreiten-Leerzeichen", '\u200b'},
	{"U+2066 links-nach-rechts-Isolierung", '\u2066'},
	{"U+2028 Zeilentrenner", '\u2028'},
	{"U+2029 Absatztrenner", '\u2029'},
}

// plainText gilt für Titel, Beschriftung der Navigation und Titel der Rechte.
func TestPlainTextRejectsInvisibleFormatting(t *testing.T) {
	if !plainText("Beispiel", 64) {
		t.Fatal("gewöhnlicher Text muss gültig bleiben")
	}
	for _, tc := range invisibleRunes {
		for _, s := range []string{
			"Bei" + string(tc.r) + "spiel",
			string(tc.r) + "Beispiel",
			"Beispiel" + string(tc.r),
		} {
			if plainText(s, 64) {
				t.Errorf("%s: plainText(%q) hat den Text angenommen", tc.name, s)
			}
		}
	}
}

// clean gilt für die Meldung, shorten für Titel und Version des inkompatiblen Kopfes.
func TestCleanStripsInvisibleFormatting(t *testing.T) {
	for _, tc := range invisibleRunes {
		in := "Mel" + string(tc.r) + "dung"
		if got := clean(in, maxMessage); got != "Meldung" {
			t.Errorf("%s: clean(%q) = %q, erwartet %q", tc.name, in, got, "Meldung")
		}
		v := "2." + string(tc.r) + "0.0"
		got := shorten(v, "?")
		if got != "2.0.0" {
			t.Errorf("%s: shorten(%q) = %q, erwartet %q", tc.name, v, got, "2.0.0")
		}
		for _, c := range got {
			if unicode.Is(unicode.Cf, c) || c == '\u2028' || c == '\u2029' {
				t.Errorf("%s: Zeichen %U im Ergebnis %q", tc.name, c, got)
			}
		}
	}
}

// Über die Registry: Titel und Version des inkompatiblen Kopfes sowie die Meldung.
func TestIncompatibleHeadStripsInvisibleFormatting(t *testing.T) {
	dir := t.TempDir()
	writePlugin(t, dir, "neu-v3", `{"name":"neu-v3","title":"b\u202e\u00f6se\u200b\u2066\u2028x","version":"3.\u202e0.\u200b0","apiVersion":99}`)
	reg := newReg(t, Config{Dir: dir, SocketPrefix: testPrefix})
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	p, ok := reg.Get("neu-v3")
	if !ok || p.State != StateIncompatible {
		t.Fatalf("erwartet inkompatibel: %+v", p)
	}
	for _, s := range []string{p.Title, p.Version, p.Message} {
		for _, c := range s {
			if unicode.Is(unicode.Cf, c) || c == '\u2028' || c == '\u2029' {
				t.Errorf("unsichtbares Zeichen %U in %q", c, s)
			}
		}
	}
}
