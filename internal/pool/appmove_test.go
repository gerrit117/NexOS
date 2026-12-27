package pool

import (
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestAppMovePaths(t *testing.T) {
	q := AppMove{Name: "web", Source: DockerDirectory{ID: "42", Path: "Apps/web"}, Destination: DockerDirectory{ID: "43", Path: "Apps"}}
	if _, _, e := AppPaths(q); e != nil {
		t.Fatal(e)
	}
	q.Destination.ID = "42"
	for _, p := range []string{"Apps", "Apps/web/other", "../X", "/X", "a//b", ".zfs", "a,src=foo"} {
		q.Destination.Path = p
		if _, _, e := AppPaths(q); e == nil {
			t.Fatal(p)
		}
	}
	q.Destination.Path = "Apps2"
	if _, _, e := AppPaths(q); e != nil {
		t.Fatal(e)
	}
}

func TestCopyAppTree(t *testing.T) {
	dir := func() *os.File {
		f, e := os.Open(t.TempDir())
		if e != nil {
			t.Fatal(e)
		}
		t.Cleanup(func() { f.Close() })
		return f
	}
	src, dst := dir(), dir()
	if e := os.Mkdir(filepath.Join(src.Name(), "Daten"), 0750); e != nil {
		t.Fatal(e)
	}
	file := filepath.Join(src.Name(), "Daten", "Größe")
	if e := os.WriteFile(file, []byte("123456"), 0640); e != nil {
		t.Fatal(e)
	}
	ctx := t.Context()
	entries, n, e := appWalk(ctx, src)
	if e != nil || n != 6 || len(entries) != 3 {
		t.Fatal(entries, n, e)
	}
	var total int64
	if e = copyAppTree(ctx, src, dst, entries, func(n int64) { total += n }); e != nil || total != 18 {
		t.Fatal(e, total)
	}
	b, e := os.ReadFile(filepath.Join(dst.Name(), "Daten", "Größe"))
	if e != nil || string(b) != "123456" {
		t.Fatal(e)
	}
	bad := dir()
	if e = copyAppTree(ctx, src, bad, entries, func(n int64) {
		if e := os.WriteFile(file, []byte("654321"), 0640); e != nil {
			t.Fatal(e)
		}
	}); e == nil {
		t.Fatal("change not detected")
	}
	if e = os.Symlink("/etc", filepath.Join(src.Name(), "link")); e != nil {
		t.Fatal(e)
	}
	if _, _, e = appWalk(ctx, src); e == nil {
		t.Fatal("link accepted")
	}
	canceled, cancel := context.WithCancel(ctx)
	cancel()
	if _, _, e = appWalk(canceled, src); e == nil {
		t.Fatal("cancel")
	}
}
