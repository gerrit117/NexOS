package secret

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func newBox(t *testing.T) *Box {
	t.Helper()
	b, err := LoadOrCreate(filepath.Join(t.TempDir(), "secret.key"))
	if err != nil {
		t.Fatal(err)
	}
	return b
}

func TestSealOpen(t *testing.T) {
	b := newBox(t)
	plain := []byte("geheimer-totp-schluessel")
	sealed, err := b.Seal(plain, "totp:1")
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains([]byte(sealed), plain) {
		t.Fatal("klartext im verschlüsselten wert sichtbar")
	}
	got, err := b.Open(sealed, "totp:1")
	if err != nil || !bytes.Equal(got, plain) {
		t.Fatalf("entschlüsseln fehlgeschlagen: %v", err)
	}
	other, _ := b.Seal(plain, "totp:1")
	if other == sealed {
		t.Fatal("gleicher klartext ergibt gleichen wert (nonce wird nicht erneuert)")
	}
}

func TestPurposeBinding(t *testing.T) {
	b := newBox(t)
	sealed, _ := b.Seal([]byte("x"), "totp:1")
	if _, err := b.Open(sealed, "totp:2"); err == nil {
		t.Fatal("wert eines anderen benutzers ließ sich öffnen")
	}
}

func TestTamperDetected(t *testing.T) {
	b := newBox(t)
	sealed, _ := b.Seal([]byte("geheim"), "p")
	raw := []byte(sealed)
	if raw[len(raw)-2] == 'A' {
		raw[len(raw)-2] = 'B'
	} else {
		raw[len(raw)-2] = 'A'
	}
	if _, err := b.Open(string(raw), "p"); err == nil {
		t.Fatal("veränderter wert wurde nicht erkannt")
	}
	if _, err := b.Open("kurz", "p"); err == nil {
		t.Fatal("zu kurzer wert akzeptiert")
	}
}

func TestKeyFilePersistsAndIsPrivate(t *testing.T) {
	path := filepath.Join(t.TempDir(), "secret.key")
	b1, err := LoadOrCreate(path)
	if err != nil {
		t.Fatal(err)
	}
	st, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	if st.Mode().Perm() != 0o600 {
		t.Fatalf("rechte der schlüsseldatei: %o, erwartet 600", st.Mode().Perm())
	}
	sealed, _ := b1.Seal([]byte("bleibt"), "p")
	b2, err := LoadOrCreate(path)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := b2.Open(sealed, "p"); err != nil {
		t.Fatal("nach neustart nicht mehr lesbar")
	}
	if b1.MAC("ABCD-EFGH", "recovery:1") != b2.MAC("ABCD-EFGH", "recovery:1") {
		t.Fatal("mac nach neustart anders")
	}
	if b1.MAC("ABCD-EFGH", "recovery:1") == b1.MAC("ABCD-EFGH", "recovery:2") {
		t.Fatal("mac nicht an benutzer gebunden")
	}
	if err := os.WriteFile(path, []byte("zu-kurz"), 0o600); err != nil {
		t.Fatal(err)
	}
	if _, err := LoadOrCreate(path); err == nil {
		t.Fatal("beschädigte schlüsseldatei akzeptiert")
	}
}
