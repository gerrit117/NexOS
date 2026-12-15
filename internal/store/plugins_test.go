package store

import (
	"context"
	"path/filepath"
	"testing"
)

func TestPluginStatePersistence(t *testing.T) {
	ctx := context.Background()
	path := filepath.Join(t.TempDir(), "p.db")
	st, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	m, err := st.PluginStates(ctx)
	if err != nil || len(m) != 0 {
		t.Fatalf("neue datenbank muss leer sein: %v %v", m, err)
	}
	for _, c := range []struct {
		name string
		on   bool
	}{{"docker", true}, {"foo", false}, {"docker", false}, {"bar", true}} {
		if err := st.SetPluginEnabled(ctx, c.name, c.on); err != nil {
			t.Fatal(err)
		}
	}
	if err := st.Close(); err != nil {
		t.Fatal(err)
	}

	// Neustart: derselbe Stand muss wieder da sein, auch der Wert false.
	st, err = Open(path)
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	m, err = st.PluginStates(ctx)
	if err != nil {
		t.Fatal(err)
	}
	if len(m) != 3 {
		t.Fatalf("erwartet 3 einträge, bekam %v", m)
	}
	if v, ok := m["docker"]; !ok || v {
		t.Fatalf("docker: letzter wert false erwartet: %v %v", v, ok)
	}
	if v, ok := m["foo"]; !ok || v {
		t.Fatalf("foo: false erwartet: %v %v", v, ok)
	}
	if !m["bar"] {
		t.Fatalf("bar: true erwartet")
	}
	if _, ok := m["unbekannt"]; ok {
		t.Fatal("ohne eintrag darf nichts gemeldet werden")
	}
}
