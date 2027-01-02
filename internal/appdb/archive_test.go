package appdb

import (
	"encoding/json"
	"github.com/gerrit117/nexos/internal/secret"
	"os"
	"path/filepath"
	"testing"
)

func TestArchiveValidation(t *testing.T) {
	base := t.TempDir()
	dir := filepath.Join(base, "data")
	os.Mkdir(dir, 0700)
	if _, err := archiveDir(base, "data"); err == nil {
		t.Fatal("unmarked")
	}
	os.WriteFile(filepath.Join(dir, ".nexos-target"), nil, 0600)
	os.Symlink(dir, filepath.Join(base, "link"))
	for _, target := range []string{"link", ".", "../data", "/tmp", "data/sub"} {
		if _, err := archiveDir(base, target); err == nil {
			t.Fatal(target)
		}
	}
	m := manifest{Archive: Archive{ID: "db-00000000000000000000000000000000", Name: Name{"postgresql", "example"}, Bytes: 12}}
	box, _ := secret.New(make([]byte, 32))
	m.MAC = m.sign(box)
	os.MkdirAll(filepath.Join(dir, m.ID, "restic"), 0700)
	write := func() { raw, _ := json.Marshal(m); os.WriteFile(filepath.Join(dir, m.ID, "manifest.json"), raw, 0600) }
	write()
	if len(Archives(base, "data", box)) != 1 {
		t.Fatal("missing")
	}
	m.Database = "forged"
	write()
	if len(Archives(base, "data", box)) != 0 {
		t.Fatal("modified")
	}
}
