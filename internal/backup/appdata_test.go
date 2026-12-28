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
