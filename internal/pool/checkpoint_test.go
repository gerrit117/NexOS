package pool

import (
	"context"
	"crypto/rand"
	"os"
	"path/filepath"
	"testing"
)

func TestCheckpointRecovery(t *testing.T) {
	old := stateDir
	defer func() { stateDir = old }()
	for _, mode := range []string{"resume", "cancel", "source", "target", "partial", "missing", "binding", "pending"} {
		t.Run(mode, func(t *testing.T) {
			stateDir = t.TempDir()
			src, dst := t.TempDir(), t.TempDir()
			input, output := filepath.Join(src, "file"), filepath.Join(dst, "file")
			write := func(name, value string) {
				if err := os.WriteFile(name, []byte(value), 0600); err != nil {
					t.Fatal(err)
				}
			}
			write(input, "abcdefgh")
			write(output, "old")
			q := CopyStep{Session: rand.Text(), Prepare: true, CopyRequest: CopyRequest{Source: "1", Target: "2", Path: "file", To: "file", Conflict: "replace"}}
			run := func(fail bool) CopyProgress {
				p, e := checkpointStep(t.Context(), q, 4, func(*os.File) error { return nil }, func(context.Context, CopyRequest) (string, string, error) { return src, dst, nil })
				if fail != (e != nil) {
					t.Fatalf("fail=%v result=%+v err=%v", fail, p, e)
				}
				return p
			}
			run(false)
			q.Prepare = false
			if p := run(false); p.Done || p.Bytes != 4 {
				t.Fatal(p)
			}
			files, _ := filepath.Glob(filepath.Join(dst, ".nx-upload-*"))
			if len(files) != 1 {
				t.Fatal(files)
			}
			want := "old"
			switch mode {
			case "resume":
				if !run(false).Done || !run(false).Done {
					t.Fatal("completion replay")
				}
				want = "abcdefgh"
			case "source":
				write(input, "other")
				run(true)
			case "target":
				write(output, "updated")
				want = "updated"
				run(true)
			case "partial":
				write(files[0], "edited")
				run(true)
			case "binding":
				q.To = "different"
				run(true)
				q.To = "file"
			case "missing":
				session := q.Session
				q.Session = rand.Text()
				run(true)
				q.Session = session
			case "pending":
				if e := save("copy-"+q.Session, checkpoint{Request: q.CopyRequest, Pending: true, Part: &partialCopy{Temp: filepath.Base(files[0])}}); e != nil {
					t.Fatal(e)
				}
				run(true)
				return
			}
			if mode != "resume" {
				q.Cancel = true
				if !run(false).Canceled {
					t.Fatal("cancel")
				}
			}
			q.Ack = true
			run(false)
			got, e := os.ReadFile(output)
			entries, _ := os.ReadDir(dst)
			records, _ := os.ReadDir(stateDir)
			if e != nil || string(got) != want || len(entries) != 1 || len(records) != 0 {
				t.Fatal(e, string(got), entries, records)
			}
		})
	}
}

func TestCheckpointManifest(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	src := t.TempDir()
	if e := os.MkdirAll(filepath.Join(src, "tree", "nested"), 0700); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(src, "tree", "nested", "a.jpg"), []byte("x"), 0600); e != nil {
		t.Fatal(e)
	}
	c := checkpoint{Request: CopyRequest{Source: "1", Target: "2", Path: "tree", To: "album", Directory: true, Conflict: "keep"}}
	if e := c.plan(t.Context(), src, "tree"); e != nil {
		t.Fatal(e)
	}
	if c.Progress.Entries != 3 {
		t.Fatal(c.Progress)
	}
	for i, want := range []string{"album", "album (2)/nested", "album (2)/nested/a.jpg"} {
		q, pos, e := c.next("tree")
		if e != nil || q.To != want || q.Directory != (i < 2) || i > 0 && q.Conflict != "" {
			t.Fatal(q, e)
		}
		c.Progress.Completed++
		c.Progress.Destination = "album (2)"
		c.Offset = pos
	}
}
