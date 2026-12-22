package pool

import (
	"context"
	"crypto/rand"
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestMergeRules(t *testing.T) {
	old := stateDir
	defer func() { stateDir = old }()
	for _, mode := range []string{"keep", "skip", "newer", "older", "equal", "different", "ask", "all", "move", "retain", "moveEqual", "link"} {
		t.Run(mode, func(t *testing.T) {
			stateDir = t.TempDir()
			src, dst := t.TempDir(), t.TempDir()
			in, out := filepath.Join(src, "photos", "sub"), filepath.Join(dst, "album", "sub")
			for _, d := range []string{in, out} {
				if e := os.MkdirAll(d, 0700); e != nil {
					t.Fatal(e)
				}
			}
			write := func(name, value string) {
				if err := os.WriteFile(name, []byte(value), 0600); err != nil {
					t.Fatal(err)
				}
			}
			read := func(name string) string {
				b, e := os.ReadFile(name)
				if e != nil {
					t.Fatal(e)
				}
				return string(b)
			}
			const data = "abcdefgh"
			existing := "abcdefgX"
			if mode == "equal" || mode == "moveEqual" {
				existing = data
			}
			write(out+"/extra", "keep")
			for _, file := range []string{"/a", "/b"} {
				write(in+file, data)
				write(out+file, existing)
				ts := time.Unix(100, 0)
				if mode == "older" {
					ts = time.Now().Add(time.Hour)
				}
				if e := os.Chtimes(out+file, ts, ts); e != nil {
					t.Fatal(e)
				}
			}
			write(in+"/fresh", data)
			rule := map[string]string{"older": "newer", "equal": "identical", "different": "identical", "all": "ask", "move": "keep", "retain": "skip", "moveEqual": "identical", "link": "keep"}[mode]
			if rule == "" {
				rule = mode
			}
			move := mode == "move" || mode == "retain" || mode == "moveEqual"
			q := CopyStep{Session: rand.Text(), Prepare: true, CopyRequest: CopyRequest{Source: "1", Target: "2", Path: "photos", To: "album", Directory: true, Move: move, Conflict: "merge", FileConflict: rule}}
			if mode == "link" {
				if e := os.Rename(out, out+"-other"); e != nil {
					t.Fatal(e)
				}
				if e := os.Symlink(out+"-other", out); e != nil {
					t.Fatal(e)
				}
			}
			var p CopyProgress
			questions := 0
			for i := 0; i < 60; i++ {
				var e error
				p, e = checkpointStep(t.Context(), q, 3, func(*os.File) error { return nil }, func(context.Context, CopyRequest) (string, string, error) { return src, dst, nil })
				if e != nil {
					if mode == "link" && i == 2 {
						return
					}
					t.Fatal(i, e)
				}
				q.Prepare = false
				if p.Question != nil {
					questions++
					if questions == 1 && mode == "ask" {
						write(filepath.Join(dst, p.Question.To), "changed")
					}
					q.Answer = &Resolution{Key: p.Question.Key, Rule: "replace", All: mode == "all"}
				}
				if p.Done {
					break
				}
			}
			if !p.Done || read(out+"/extra") != "keep" || read(out+"/fresh") != data {
				t.Fatal(p)
			}
			if mode == "ask" && questions != 3 || mode == "all" && questions != 1 {
				t.Fatal(questions)
			}
			for _, file := range []string{"/a", "/b"} {
				want := existing
				if mode == "newer" || mode == "ask" || mode == "all" {
					want = data
				}
				if read(out+file) != want {
					t.Fatal(file, mode)
				}
				_, e := os.Stat(out + file + " (2)")
				if mode == "different" || mode == "keep" || mode == "move" {
					if e != nil || read(out+file+" (2)") != data {
						t.Fatal(e)
					}
				} else if !os.IsNotExist(e) {
					t.Fatal("unexpected duplicate")
				}
			}
			if _, e := os.Stat(in); os.IsNotExist(e) != (move && mode != "retain") {
				t.Fatal(mode, e)
			}
			if mode == "retain" && p.Omitted != 2 {
				t.Fatal(p)
			}
			q.Ack = true
			if _, e := checkpointStep(t.Context(), q, 3, nil, nil); e != nil {
				t.Fatal(e)
			}
		})
	}
}
func TestMergeValidation(t *testing.T) {
	q := CopyRequest{Source: "1", Target: "2", Path: "a", To: "b", Conflict: "merge", Directory: true, Move: true}
	for _, rule := range []string{"", "replace", "newer", "merge", "unknown"} {
		q.FileConflict = rule
		if q.Valid() {
			t.Fatal(rule)
		}
	}
	q.Move = false
	q.FileConflict = "ask"
	q.Target = "1"
	q.Path = "b/inside"
	if q.Valid() {
		t.Fatal("ancestor destination")
	}
}
