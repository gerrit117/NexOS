package pool

import (
	"archive/tar"
	"bytes"
	"io"
	"os"
	"path/filepath"
	"testing"
)

func restoreFixture(t *testing.T, entry string, kind byte, manifest string) *bytes.Buffer {
	t.Helper()
	buf := new(bytes.Buffer)
	w := tar.NewWriter(buf)
	for _, h := range []*tar.Header{
		{Name: "appdata/alpha", Mode: 0700, Typeflag: tar.TypeDir},
		{Name: entry, Mode: 0600, Typeflag: kind},
		{Name: "manifest.json", Typeflag: tar.TypeReg, Size: int64(len(manifest))},
	} {
		if h.Typeflag == tar.TypeSymlink {
			h.Linkname = "/etc"
		}
		if e := w.WriteHeader(h); e != nil {
			t.Fatal(e)
		}
	}
	if _, e := io.WriteString(w, manifest); e != nil {
		t.Fatal(e)
	}
	if e := w.Close(); e != nil {
		t.Fatal(e)
	}
	return buf
}

func TestReadAppTar(t *testing.T) {
	const manifest = `{"version":1,"source":{"id":"42","path":"Apps"},"containers":[{"plan":{"name":"alpha","repo":"library/nginx","tag":"alpine","env":[{"key":"TEST"}]}}]}`
	read := func(name string, kind byte, meta string) (AppContents, error) {
		return ReadAppTar(t.Context(), restoreFixture(t, name, kind, meta), nil, nil, nil)
	}
	v, e := read("appdata/alpha/test", tar.TypeReg, manifest)
	if e != nil || len(v.Apps) != 1 || v.Apps[0].Variables != 1 || v.Apps[0].Image != "library/nginx:alpine" {
		t.Fatal(v, e)
	}
	for _, x := range []struct {
		name string
		kind byte
		meta string
	}{
		{"appdata/alpha/../beta", tar.TypeReg, manifest},
		{"appdata/alpha/sub", tar.TypeSymlink, manifest},
		{"/outside", tar.TypeReg, manifest},
		{"appdata/alpha", tar.TypeDir, manifest},
		{"appdata/beta/file", tar.TypeReg, manifest},
		{"appdata/alpha/test", tar.TypeReg, "{}"},
	} {
		if _, e = read(x.name, x.kind, x.meta); e == nil {
			t.Fatal("accepted", x.name)
		}
	}
}

func TestRestorePublishRollback(t *testing.T) {
	p := t.TempDir()
	f, e := os.Open(p)
	if e != nil {
		t.Fatal(e)
	}
	d := &RestoreDir{Parent: f}
	defer d.Close()
	if e = d.Begin(); e != nil {
		t.Fatal(e)
	}
	for _, name := range []string{"alpha", "beta"} {
		if e = os.Mkdir(filepath.Join(p, d.Keep, name), 0700); e != nil {
			t.Fatal(e)
		}
	}
	if e = os.Mkdir(filepath.Join(p, "alpha"), 0700); e != nil {
		t.Fatal(e)
	}
	original, e := d.Identity("alpha")
	if e != nil {
		t.Fatal(e)
	}
	if d.Publish("alpha", [2]uint64{}) == nil {
		t.Fatal("collision")
	}
	if e = d.Publish("alpha", original); e != nil {
		t.Fatal(e)
	}
	if now, _ := d.Identity("alpha"); now == original {
		t.Fatal("exchange failed")
	}
	if !d.Rollback("alpha", original) {
		t.Fatal("rollback")
	}
	if now, _ := d.Identity("alpha"); now != original {
		t.Fatal("wrong original")
	}
	if e = d.Publish("beta", [2]uint64{}); e != nil {
		t.Fatal(e)
	}
	if e = os.Symlink(p, filepath.Join(p, "link")); e != nil {
		t.Fatal(e)
	}
	if _, e = d.Identity("link"); e == nil {
		t.Fatal("symlink accepted")
	}
}

func TestRestoreRejectsChangedStage(t *testing.T) {
	p := t.TempDir()
	f, e := os.Open(p)
	if e != nil {
		t.Fatal(e)
	}
	d := &RestoreDir{Parent: f, Path: p}
	defer d.Close()
	if e = d.Begin(); e != nil {
		t.Fatal(e)
	}
	original := filepath.Join(p, d.Keep)
	if e = os.Mkdir(filepath.Join(original, "sample"), 0700); e != nil {
		t.Fatal(e)
	}
	if e = os.Rename(original, original+"-moved"); e != nil {
		t.Fatal(e)
	}
	if e = os.Mkdir(original, 0700); e != nil {
		t.Fatal(e)
	}
	if d.Publish("sample", [2]uint64{}) == nil {
		t.Fatal("stale staging directory")
	}
}
