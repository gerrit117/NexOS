package pool

import (
	"context"
	"os"
	"testing"
)

func TestAppdataScan(t *testing.T) {
	base := t.TempDir()
	for _, n := range []string{"abc/sub", "abc/.zfs", "xyz", ".nexos-trash"} {
		if e := os.MkdirAll(base+"/"+n, 0700); e != nil {
			t.Fatal(e)
		}
	}
	for _, n := range []string{"abc/sub/file", "abc/.zfs/old", "abc/data"} {
		if e := os.WriteFile(base+"/"+n, []byte("test"), 0600); e != nil {
			t.Fatal(e)
		}
	}
	if e := os.Symlink(base, base+"/abc/loop"); e != nil {
		t.Fatal(e)
	}
	if e := os.Symlink(base, base+"/link"); e != nil {
		t.Fatal(e)
	}
	scan := func(ctx context.Context) []AppFolder {
		d, e := os.Open(base)
		if e != nil {
			t.Fatal(e)
		}
		defer d.Close()
		rows, e := scanApps(ctx, d)
		if e != nil || len(rows) != 2 {
			t.Fatal(rows, e)
		}
		return rows
	}
	r := scan(t.Context())
	if r[0].Name != "abc" || r[0].Partial || r[0].Bytes != 8 || r[1].Name != "xyz" || r[1].Bytes != 0 {
		t.Fatal(r)
	}
	c, cancel := context.WithCancel(t.Context())
	cancel()
	if !scan(c)[0].Partial {
		t.Fatal("missing partial")
	}
}
