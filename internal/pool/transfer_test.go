package pool

import (
	"errors"
	"golang.org/x/sys/unix"
	"os"
	"strings"
	"testing"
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
			q := CopyRequest{"1", "2", "source", "target"}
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
	for _, q := range []CopyRequest{{"1", "1", "a", "a"}, {"2", "1", ".zfs/snapshot/a", "a"}, {"1", "2", "x", "/tmp/x"}, {"0", "1", "a", "a"}, {"1", "2", "x", ".nx-upload-abc"}} {
		if q.Valid() {
			t.Fatal(q)
		}
	}
}
