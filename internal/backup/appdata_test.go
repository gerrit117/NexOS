package backup

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestArchiveInput(t *testing.T) {
	if !ValidArchivePassword(strings.Repeat("x", 12)) {
		t.Fatal("valid password")
	}
	for _, s := range []string{"", strings.Repeat("x", 11), strings.Repeat("x", 1025), "123456789012\n", " 123456789012", "123456789012\x00"} {
		if ValidArchivePassword(s) {
			t.Fatal("invalid password")
		}
	}
	root := t.TempDir()
	d := filepath.Join(root, "unmarked")
	if e := os.Mkdir(d, 0700); e != nil {
		t.Fatal(e)
	}
	if e := os.Symlink(t.TempDir(), filepath.Join(d, "restic")); e != nil {
		t.Fatal(e)
	}
	for _, name := range []string{"../other", "unmarked", "absent"} {
		for _, init := range []bool{false, true} {
			if _, _, e := OpenAppArchive(root, name, "", init); e == nil {
				t.Fatal("unexpected target", name)
			}
		}
	}
}

func TestRetentionScope(t *testing.T) {
	id := strings.Repeat("b", 32)
	rows := []AppSnapshot{{ID: "manual"}, {ID: "new", Profile: id}, {ID: "protected", Profile: id, Frozen: true}, {ID: "other", Profile: strings.Repeat("c", 32)}, {ID: "old", Profile: id}}
	p := Policy{ID: id, Keep: 1}
	if v := p.expired(rows); len(v) != 1 || v[0] != "old" {
		t.Fatal(v)
	}
	for _, policy := range []Policy{{ID: id}, {ID: id, Frozen: true, Keep: 1}, {ID: id, Keep: -1}, {ID: "bad", Keep: 1}} {
		if len(policy.expired(rows)) != 0 {
			t.Fatal(policy)
		}
	}
}
