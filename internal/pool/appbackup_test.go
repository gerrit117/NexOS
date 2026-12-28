package pool

import (
	"archive/tar"
	"bytes"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func TestAppBackupSelection(t *testing.T) {
	q := AppBackup{Source: DockerDirectory{ID: "42"}, Target: "archive", Names: []string{"files", "photos"}}
	if !q.Valid() {
		t.Fatal("valid selection rejected")
	}
	for _, bad := range [][]string{nil, {".."}, {"."}, {"a/b"}, {"same", "same"}, {"../escape"}, {""}} {
		q.Names = bad
		if q.Valid() {
			t.Fatalf("invalid names %q", bad)
		}
	}
}

func TestAppArchiveStream(t *testing.T) {
	p := t.TempDir()
	if e := os.WriteFile(filepath.Join(p, "Ä.txt"), []byte("hello"), 0600); e != nil {
		t.Fatal(e)
	}
	f, e := os.Open(p)
	if e != nil {
		t.Fatal(e)
	}
	defer f.Close()
	var buf bytes.Buffer
	tw := tar.NewWriter(&buf)
	var count int64
	sum, e := archiveFolder(t.Context(), f, "photos", tw, func(n int64) { count += n })
	if e != nil || tw.Close() != nil || sum.Bytes != 5 || count != 5 {
		t.Fatal(sum, e)
	}
	tr := tar.NewReader(&buf)
	dir, e := tr.Next()
	if e != nil || dir.Name != "appdata/photos" || dir.Typeflag != tar.TypeDir {
		t.Fatal(dir, e)
	}
	file, e := tr.Next()
	if e != nil || file.Name != "appdata/photos/Ä.txt" || file.Mode != 0600 {
		t.Fatal(file, e)
	}
	data, e := io.ReadAll(tr)
	if e != nil || string(data) != "hello" {
		t.Fatal(e)
	}
	if e = os.Symlink("../other", filepath.Join(p, "link")); e != nil {
		t.Fatal(e)
	}
	if _, e = archiveFolder(t.Context(), f, "photos", nil, nil); e == nil {
		t.Fatal("link accepted")
	}
}
