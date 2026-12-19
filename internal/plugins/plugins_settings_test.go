package plugins

import (
	"fmt"
	"strings"
	"testing"
)

// ui.settings: höchstens ein Abschnitt, Beschriftung wie bei ui.nav geprüft, keine fremden Felder
// (ADR 0009, Nachtrag 16. Dezember 2026).
func TestManifestSettingsSection(t *testing.T) {
	manifest := func(settings string) []byte {
		return []byte(fmt.Sprintf(`{"name":"beispiel","title":"Beispiel","version":"1.0.0","apiVersion":1,`+
			`"permissions":[{"id":"beispiel.read","title":"Lesen"}],"socket":%q,`+
			`"ui":{"nav":[{"label":"Beispiel","path":"/beispiel"}]%s,"bundle":"ui/index.js","element":"bsp-seite"}}`,
			testPrefix+"beispiel.sock", settings))
	}

	m, err := ParseManifest(manifest(`,"settings":{"label":"Beispiel"}`), "beispiel", testPrefix)
	if err != nil {
		t.Fatalf("gültiger abschnitt abgelehnt: %v", err)
	}
	if m.UI == nil || m.UI.Settings == nil || m.UI.Settings.Label != "Beispiel" {
		t.Fatalf("abschnitt nicht übernommen: %+v", m.UI)
	}

	m, err = ParseManifest(manifest(""), "beispiel", testPrefix)
	if err != nil {
		t.Fatalf("manifest ohne abschnitt abgelehnt: %v", err)
	}
	if m.UI.Settings != nil {
		t.Errorf("ohne abschnitt: settings sollte nil sein, ist %+v", m.UI.Settings)
	}

	for name, s := range map[string]string{
		"leere beschriftung":    `,"settings":{"label":""}`,
		"zu lang":               `,"settings":{"label":"` + strings.Repeat("x", 41) + `"}`,
		"unbekanntes feld":      `,"settings":{"label":"Beispiel","path":"/x"}`,
		"liste statt abschnitt": `,"settings":[{"label":"Beispiel"}]`,
	} {
		if _, err := ParseManifest(manifest(s), "beispiel", testPrefix); err == nil {
			t.Errorf("%s: erwartet fehler, bekam keinen", name)
		}
	}
}
