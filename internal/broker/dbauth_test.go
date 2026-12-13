package broker

import (
	"database/sql"
	"path/filepath"
	"testing"

	"github.com/gerrit117/nexos/internal/store"
)

func TestDBAuth(t *testing.T) {
	path := filepath.Join(t.TempDir(), "nexos.db")
	st, err := store.Open(path)
	if err != nil {
		t.Fatal(err)
	}
	ctx := t.Context()
	admin, _ := st.CreateUser(ctx, "admin", "x", true, nil)
	user, _ := st.CreateUser(ctx, "anna", "x", false, []string{"system.status.read"})
	none, _ := st.CreateUser(ctx, "bob", "x", false, nil)
	gone, _ := st.CreateUser(ctx, "carl", "x", true, nil)
	st.Close()

	raw, err := sql.Open("sqlite", "file:"+path)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := raw.Exec(`UPDATE users SET disabled = 1 WHERE id = ?`, gone); err != nil {
		t.Fatal(err)
	}
	raw.Close()

	a, err := OpenDBAuth(path)
	if err != nil {
		t.Fatal(err)
	}
	defer a.Close()

	cases := []struct {
		name string
		uid  int64
		want bool
	}{
		{"admin", admin, true},
		{"mit recht", user, true},
		{"ohne recht", none, false},
		{"gesperrter admin", gone, false},
		{"unbekannt", 9999, false},
	}
	for _, c := range cases {
		got, err := a.Can(ctx, c.uid, "system.status.read")
		if err != nil || got != c.want {
			t.Errorf("%s: erwartet %v, bekam %v (%v)", c.name, c.want, got, err)
		}
	}
	if ok, _ := a.Can(ctx, user, "audit.read"); ok {
		t.Error("nicht vergebenes recht erlaubt")
	}
	if _, err := a.db.Exec(`UPDATE users SET is_admin = 1`); err == nil {
		t.Fatal("schreibzugriff war möglich")
	}
}

func TestDBAuthMissingFile(t *testing.T) {
	if _, err := OpenDBAuth(filepath.Join(t.TempDir(), "fehlt.db")); err == nil {
		t.Fatal("fehlende datenbank wurde nicht erkannt (darf nicht neu angelegt werden)")
	}
}
