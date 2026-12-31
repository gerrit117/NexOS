package pool

import (
	"errors"
	"golang.org/x/sys/unix"
	"os"
	"strings"
	"testing"
	"time"
)

func TestFreeSpace(t *testing.T) {
	st := unix.Statfs_t{Bsize: 4096, Bavail: 1}
	if !fits(4096, st) || fits(4097, st) || fits(-1, st) {
		t.Fatal("space")
	}
}
func TestTransferSafety(t *testing.T) {
	for _, mode := range []string{"copy", "conflict", "changed", "collision", "cancel", "empty", "symlink", "owner", "folder", "outside"} {
		t.Run(mode, func(t *testing.T) {
			a, b := t.TempDir(), t.TempDir()
			q := CopyRequest{Source: "1", Target: "2", Path: "source", To: "target"}
			value := "nexos-transfer"
			if mode == "empty" {
				value = ""
			}
			if e := os.WriteFile(a+"/source", []byte(value), 0600); e != nil {
				t.Fatal(e)
			}
			switch mode {
			case "symlink":
				if e := os.Symlink("source", a+"/link"); e != nil {
					t.Fatal(e)
				}
				q.Path = "link"
			case "folder":
				if e := os.Mkdir(a+"/folder", 0700); e != nil {
					t.Fatal(e)
				}
				q.Path = "folder"
			case "outside":
				q.To = "../file"
			case "conflict":
				if e := os.WriteFile(b+"/target", []byte("existing"), 0600); e != nil {
					t.Fatal(e)
				}

			}
			tr, e := beginCopy(q, a, b)
			switch mode {
			case "symlink", "folder", "conflict", "outside":
				if e == nil {
					tr.close()
					t.Fatal("unsafe copy")
				}
				return
			}
			if e != nil {
				t.Fatal(e)
			}
			defer tr.close()
			if !tr.sameRoots(a, b) || tr.sameRoots(a, a) {
				t.Fatal("target changed")
			}
			owner := func(*os.File) error {
				if mode == "owner" {
					return errors.New("owner")
				}
				return nil
			}
			p, e := tr.advance(t.Context(), 4, owner)
			if e != nil {
				t.Fatal(e)
			}
			if mode != "empty" {
				if _, e = os.Stat(b + "/target"); !os.IsNotExist(e) || p.Done || p.Bytes != 4 {
					t.Fatal(p, e)
				}
			}
			switch mode {
			case "changed":
				if e = os.WriteFile(a+"/source", []byte("new"), 0600); e != nil {
					t.Fatal(e)
				}
			case "collision":
				if e = os.WriteFile(b+"/target", []byte("existing"), 0600); e != nil {
					t.Fatal(e)
				}
			}
			if mode != "cancel" && !p.Done {
				p, e = tr.advance(t.Context(), 100, owner)
			}
			tr.close()
			data, err := os.ReadFile(b + "/target")
			switch mode {
			case "copy", "empty":
				if !p.Done || err != nil || string(data) != value || e != nil {
					t.Fatal(p, e, err)
				}
			case "collision":
				if e == nil || string(data) != "existing" {
					t.Fatal(e)
				}
			default:
				if !os.IsNotExist(err) || mode != "cancel" && e == nil {
					t.Fatal(e, err)
				}
			}
			entries, _ := os.ReadDir(b)
			for _, f := range entries {
				if strings.HasPrefix(f.Name(), ".nx-upload-") {
					t.Fatal("temp leak")
				}
			}
		})
	}
}
func TestInvalidCopyTargets(t *testing.T) {
	for _, q := range []CopyRequest{{Source: "1", Target: "1", Path: "a", To: "a"}, {Source: "2", Target: "1", Path: ".zfs/snapshot/a", To: "a"}, {Source: "1", Target: "2", Path: "x", To: "/tmp/x"}, {Source: "0", Target: "1", Path: "a", To: "a"}, {Source: "1", Target: "2", Path: "x", To: ".nx-upload-abc"}} {
		if q.Valid() {
			t.Fatal(q)
		}
	}
}

func TestConflictPolicies(t *testing.T) {
	for _, policy := range []string{"keep", "skip", "replace", "changed", "late", "unknown"} {
		t.Run(policy, func(t *testing.T) {
			a, b := t.TempDir(), t.TempDir()
			q := CopyRequest{Source: "1", Target: "2", Path: "foto.jpg", To: "foto.jpg", Conflict: policy}
			if policy == "changed" || policy == "late" {
				q.Conflict = "replace"
			}
			write := func(file, val string) {
				if e := os.WriteFile(file, []byte(val), 0600); e != nil {
					t.Fatal(e)
				}
			}
			write(a+"/foto.jpg", "new")
			if policy != "late" {
				write(b+"/foto.jpg", "original")
			}
			tr, e := beginCopy(q, a, b)
			if policy == "unknown" {
				if e == nil {
					t.Fatal("invalid conflict")
				}
				return
			}
			if policy == "skip" {
				if !errors.Is(e, skipped) {
					t.Fatal(e)
				}
				return
			}
			if e != nil {
				t.Fatal(e)
			}
			defer tr.close()
			if policy == "changed" || policy == "late" {
				write(b+"/foto.jpg", "changed value")
			}
			p, e := tr.advance(t.Context(), 20, func(*os.File) error { return nil })
			tr.close()
			read := func(name string) string {
				s, e := os.ReadFile(b + "/" + name)
				if e != nil {
					t.Fatal(e)
				}
				return string(s)
			}
			if policy == "changed" || policy == "late" {
				if e == nil || read("foto.jpg") != "changed value" {
					t.Fatal(e)
				}
				return
			}
			if e != nil || !p.Done {
				t.Fatal(p, e)
			}
			if policy == "keep" && (read("foto.jpg") != "original" || read("foto (2).jpg") != "new") {
				t.Fatal("rename")
			}
			if policy == "replace" && read("foto.jpg") != "new" {
				t.Fatal("replace")
			}
		})
	}
	if nextName(".env", 1, false) != ".env (2)" || nextName("ord.ner", 1, true) != "ord.ner (2)" {
		t.Fatal("extension")
	}
	q := CopyRequest{Source: "1", Target: "1", Path: "dir", To: "dir/sub", Directory: true, Conflict: "keep"}
	if q.Valid() {
		t.Fatal("recursive target")
	}
	q.To = "dir"
	if !q.Valid() {
		t.Fatal("same folder duplicate")
	}
	q.Conflict = "replace"
	if q.Valid() {
		t.Fatal("folder overwrite")
	}
}

func TestScheduledSourceChanged(t *testing.T) {
	a, b := t.TempDir(), t.TempDir()
	if e := os.WriteFile(a+"/file", []byte("test"), 0600); e != nil {
		t.Fatal(e)
	}
	f, e := os.Stat(a + "/file")
	if e != nil {
		t.Fatal(e)
	}
	q := CopyRequest{Source: "1", Target: "2", Path: "file", To: "file", ExpectedSize: 4, ExpectedModified: f.ModTime().UTC().Format(time.RFC3339Nano)}
	tr, e := beginCopy(q, a, b)
	if e != nil {
		t.Fatal(e)
	}
	tr.close()
	q.ExpectedSize = 3
	if _, e := beginCopy(q, a, b); e == nil {
		t.Fatal("size")
	}
	q.ExpectedSize = 4
	q.ExpectedModified = f.ModTime().Add(-time.Second).UTC().Format(time.RFC3339Nano)
	if _, e := beginCopy(q, a, b); e == nil {
		t.Fatal("mtime")
	}
}

func TestRuleLimits(t *testing.T) {
	q := CopyRequest{Source: "1", Target: "2", Path: "x", To: "x", ReserveMiB: 1}
	fs := unix.Statfs_t{Bsize: 4096, Bavail: 257}
	if !q.fitsTarget(4096, fs) || q.fitsTarget(4097, fs) || q.fitsTarget(1<<63-1, fs) {
		t.Fatal("reserve")
	}
	q.RateMiB = 4
	if q.Valid() {
		t.Fatal("missing source identity")
	}
	q.ExpectedModified = "2026-01-01T00:00:00Z"
	if !q.Valid() || q.BlockSize() != 4<<20 {
		t.Fatal("rate")
	}
	q.RateMiB = 4097
	if q.Valid() {
		t.Fatal("limit")
	}
	text := strings.Repeat("x", 130<<10)
	if e := verifyBlock(t.Context(), strings.NewReader(text), strings.NewReader(text), 1, int64(len(text))-1); e != nil {
		t.Fatal(e)
	}
	if e := verifyBlock(t.Context(), strings.NewReader(text), strings.NewReader(text[:len(text)-1]+"y"), 0, int64(len(text))); e == nil {
		t.Fatal("corrupt")
	}
}
