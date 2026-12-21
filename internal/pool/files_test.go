package pool

import (
	"os"
	"strings"
	"testing"
)

func TestShareRights(t *testing.T) {
	p := Policy{SMB: true, Rights: map[string]string{"g:team": "ro", "g:block": "deny", "u:anna": "rw"}}
	for _, tc := range []struct {
		u        Account
		expected string
	}{
		{Account{"anna", []string{"team"}, false}, "rw"},
		{Account{"anna", []string{"team", "block"}, false}, "deny"},
		{Account{"anna", nil, true}, "deny"},
		{Account{"max", nil, false}, "deny"},
		{Account{"max", []string{"team"}, false}, "ro"},
	} {
		if effective(tc.u, p) != tc.expected {
			t.Fatal(tc)
		}
	}
	n := NAS{Network: Network{Server: "NEXOS", Workgroup: "WORKGROUP"}, Users: map[string]Account{"anna": {"anna", nil, false}, "max": {"max", []string{"team"}, false}}, Groups: []string{"team", "block"}, Rules: map[string]Policy{"42": p}}
	f := Folder{Name: "Fotos", ID: "42", Path: volumeDir + "/42"}
	s, e := smbConfig(n, []Folder{f})
	if e != nil || !checkPolicy(n, p) || !strings.Contains(s, "valid users = nx_anna nx_max\n") || !strings.Contains(s, "write list = nx_anna\n") {
		t.Fatal(e)
	}
	if _, e = smbConfig(n, []Folder{f, f}); e == nil {
		t.Fatal("duplicate")
	}
	n.Network.Workgroup = "BAD\npath=/"
	if _, e = smbConfig(n, nil); e == nil {
		t.Fatal("invalid group")
	}
}
func TestFilesConfined(t *testing.T) {
	ctx := t.Context()
	root := t.TempDir()
	if os.WriteFile(root+"/original", []byte("contents"), 0600) != nil || os.Symlink("/etc", root+"/outside") != nil {
		t.Fatal("fixture")
	}
	for _, p := range []string{"../etc/passwd", "/etc/passwd", "outside/passwd", ".zfs/snapshot/a", ".nexos-trash/a", ".nx-upload-a", "a/../original", "original/."} {
		if _, e := filesAt(ctx, root, FileRequest{Op: "read", Path: p}); e == nil {
			t.Fatal(p)
		}
	}
	call := func(q FileRequest) any {
		v, e := filesAt(ctx, root, q)
		if e != nil {
			t.Fatal(q.Op, e)
		}
		return v
	}
	if len(call(FileRequest{Op: "list"}).([]Entry)) != 1 {
		t.Fatal("link exposed")
	}
	call(FileRequest{Op: "trash", Path: "original"})
	bin := call(FileRequest{Op: "bin"}).([]Entry)
	if len(bin) != 1 {
		t.Fatal(bin)
	}
	call(FileRequest{Op: "restore", Path: bin[0].Name, To: "new"})
	if string(call(FileRequest{Op: "read", Path: "new"}).([]byte)) != "contents" {
		t.Fatal("data changed")
	}
	if e := os.WriteFile(root+"/other", []byte("other"), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := filesAt(ctx, root, FileRequest{Op: "move", Path: "new", To: "other"}); e == nil {
		t.Fatal("overwritten")
	}
}
func TestMoveConflicts(t *testing.T) {
	root := t.TempDir()
	for _, file := range []string{"a", "b"} {
		if e := os.WriteFile(root+"/"+file, []byte(file), 0600); e != nil {
			t.Fatal(e)
		}
	}
	q := FileRequest{Op: "move", Path: "a", To: "b", Conflict: "skip"}
	if changed, e := filesAt(t.Context(), root, q); e != nil || changed != false {
		t.Fatal(changed, e)
	}
	q.Conflict = "keep"
	if _, e := filesAt(t.Context(), root, q); e != nil {
		t.Fatal(e)
	}
	for name, want := range map[string]string{"b": "b", "b (2)": "a"} {
		if data, e := os.ReadFile(root + "/" + name); e != nil || string(data) != want {
			t.Fatal(name, e)
		}
	}
}
