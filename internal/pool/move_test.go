package pool

import (
	"context"
	"crypto/rand"
	"os"
	"path/filepath"
	"testing"
)

func TestVerifiedMove(t *testing.T) {
	old := stateDir
	defer func() { stateDir = old }()
	for _, mode := range []string{"release", "keep", "skip", "cancel", "source", "target", "late", "empty", "offline"} {
		t.Run(mode, func(t *testing.T) {
			stateDir = t.TempDir()
			src, dst := t.TempDir(), t.TempDir()
			input, output := filepath.Join(src, "file"), filepath.Join(dst, "file")
			write := func(name, value string) {
				if err := os.WriteFile(name, []byte(value), 0600); err != nil {
					t.Fatal(err)
				}
			}
			data := "abcdefgh"
			if mode == "empty" {
				data = ""
			}
			write(input, data)
			write(output, "old")
			offline := false
			q := CopyStep{Session: rand.Text(), Prepare: true, CopyRequest: CopyRequest{Move: true, Source: "1", Target: "2", Path: "file", To: "file", Conflict: "keep"}}
			if mode == "release" {
				q.HoldSource = true
				q.Verify = true
			}
			if mode == "skip" {
				q.Conflict = "skip"
			}
			step := func(fail bool) CopyProgress {
				p, e := checkpointStep(t.Context(), q, 4, func(*os.File) error { return nil }, func(context.Context, CopyRequest) (string, string, error) {
					if offline {
						return "", "", invalid
					}
					return src, dst, nil
				})
				if fail != (e != nil) {
					t.Fatalf("fail=%v result=%+v err=%v", fail, p, e)
				}
				return p
			}
			step(false)
			q.Prepare = false
			p := step(false)
			if !p.Done && !p.Verifying {
				p = step(false)
			}
			if mode == "skip" {
				if !p.Done || !p.Skipped {
					t.Fatal(p)
				}
			} else {
				if !p.Verifying || p.Done || p.Destination != "file (2)" {
					t.Fatal(p)
				}
				dest := filepath.Join(dst, p.Destination)
				if mode == "release" {
					for i := 0; i < 5; i++ {
						held := step(false)
						if !held.Verifying || held.Done || held.Completed != 0 {
							t.Fatal(held)
						}
					}
					if _, err := os.Stat(input); err != nil {
						t.Fatal(err)
					}
					q.Released = true
				}
				switch mode {
				case "cancel":
				case "target":
					write(dest, "abXdefgh")
					step(true)
				case "source":
					write(input, "abcdefgh!")
					step(true)
				case "late":
					step(false)
					step(false)
					write(dest, "abcdefgh!")
					step(true)
				case "offline":
					offline = true
					step(true)
					offline = false
				default:
					for i := 0; i < 4 && !p.Done; i++ {
						p = step(false)
					}
					if !p.Done || !step(false).Done {
						t.Fatal(p)
					}
					if _, e := os.Stat(input); !os.IsNotExist(e) {
						t.Fatal(e)
					}
					list, e := os.ReadDir(filepath.Join(src, trash))
					if e != nil || len(list) != 1 {
						t.Fatal(e, list)
					}
					if _, e = filesAt(t.Context(), src, FileRequest{Op: "restore", Path: list[0].Name(), To: "file"}); e != nil {
						t.Fatal(e)
					}
					if b, e := os.ReadFile(dest); e != nil || string(b) != data {
						t.Fatal(e, string(b))
					}
				}
				if !p.Done {
					q.Cancel = true
					if !step(false).Canceled {
						t.Fatal("cancel")
					}
				}
			}
			q.Ack = true
			step(false)
			if _, e := os.Stat(input); e != nil {
				t.Fatal(e)
			}
			if b, e := os.ReadFile(output); e != nil || string(b) != "old" {
				t.Fatal(e, string(b))
			}
		})
	}
}

func TestMoveTreeInventory(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	src := t.TempDir()
	dir := filepath.Join(src, "tree", "nested")
	if e := os.MkdirAll(dir, 0700); e != nil {
		t.Fatal(e)
	}
	c := checkpoint{Request: CopyRequest{Source: "1", Target: "2", Path: "tree", To: "album", Directory: true, Move: true}}
	if e := c.plan(t.Context(), src, "tree"); e != nil {
		t.Fatal(e)
	}
	if _, e := c.inventory(t.Context(), src, "tree", "tree"); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(dir, "late"), []byte("x"), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := c.inventory(t.Context(), src, "tree", "tree"); e == nil {
		t.Fatal("unplanned file accepted")
	}
	q := c.Request
	q.Target = q.Source
	if q.Valid() {
		t.Fatal("same share")
	}
	q.Target = "2"
	q.Directory = false
	q.Conflict = "replace"
	if q.Valid() {
		t.Fatal("replace")
	}
}

func TestVerifyEntireTreeBeforeMovingRoot(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	for _, change := range []bool{false, true} {
		src, dst := t.TempDir(), t.TempDir()
		for _, root := range []string{filepath.Join(src, "photos"), filepath.Join(dst, "album (2)")} {
			for _, dir := range []string{"empty", "nested"} {
				if err := os.MkdirAll(filepath.Join(root, dir), 0700); err != nil {
					t.Fatal(err)
				}
			}
			if err := os.WriteFile(filepath.Join(root, "nested", "a.jpg"), []byte("123456"), 0600); err != nil {
				t.Fatal(err)
			}
		}
		q := CopyStep{Session: rand.Text(), CopyRequest: CopyRequest{Move: true, Directory: true, Source: "1", Target: "2", Path: "photos", To: "album", Conflict: "keep"}}
		name := "copy-" + q.Session
		c := checkpoint{Request: q.CopyRequest}
		if err := c.plan(t.Context(), src, name+".tree"); err != nil {
			t.Fatal(err)
		}
		var err error
		c.SourceDigest, err = c.inventory(t.Context(), src, q.Path, name+".tree")
		if err != nil {
			t.Fatal(err)
		}
		c.Progress.Verifying = true
		c.Progress.Destination = "album (2)"
		if err = save(name, c); err != nil {
			t.Fatal(err)
		}
		step := func() (CopyProgress, error) {
			return checkpointStep(t.Context(), q, 4, nil, func(context.Context, CopyRequest) (string, string, error) { return src, dst, nil })
		}
		for i := 0; i < 5; i++ {
			p, e := step()
			if e != nil || p.Done || !p.Verifying {
				t.Fatal(p, e)
			}
		}
		if change {
			if err = os.WriteFile(filepath.Join(src, "photos", "nested", "new.jpg"), []byte("late"), 0600); err != nil {
				t.Fatal(err)
			}
		}
		p, e := step()
		if change != (e != nil) || p.Done == change {
			t.Fatal(p, e)
		}
		if _, err = os.Stat(filepath.Join(src, "photos")); os.IsNotExist(err) == change {
			t.Fatal("unexpected source state", err)
		}
	}
}
