package pool

import (
	"os"
	"path/filepath"
	"testing"
)

func TestDockerPath(t *testing.T) {
	base := t.TempDir()
	if e := os.MkdirAll(filepath.Join(base, "Filme", "Ältere Filme"), 0755); e != nil {
		t.Fatal(e)
	}
	if e := os.Symlink(t.TempDir(), filepath.Join(base, "Filme", "link")); e != nil {
		t.Fatal(e)
	}
	if e := os.WriteFile(filepath.Join(base, "datei"), nil, 0600); e != nil {
		t.Fatal(e)
	}
	for _, p := range []string{"../test", "/etc", "Filme/../Filme", "Filme/", "Filme//A", "Filme/link", ".zfs/snapshot", ".nexos-trash", ".nx-upload-123", "a,b", "datei"} {
		if d, _, e := dockerDirectoryAt(base, p); e == nil {
			d.Close()
			t.Fatal(p)
		}
	}
	name := "Filme/Ältere Filme"
	if !validDockerPath(name) {
		t.Fatal(name)
	}
	if e := os.Chmod(filepath.Join(base, name), 0555); e != nil {
		t.Fatal(e)
	}
	dir, info, e := dockerDirectoryAt(base, name)
	if e != nil {
		t.Fatal(e)
	}
	dir.Close()
	if info.Writable || info.Mode != "0555" {
		t.Fatal(info)
	}
	if e = os.Chmod(filepath.Join(base, name), 0000); e != nil {
		t.Fatal(e)
	}
	if d, _, e := dockerDirectoryAt(base, name); e == nil {
		d.Close()
		t.Fatal("unreadable")
	}
}
func TestDockerDirectoryValidation(t *testing.T) {
	for _, n := range []string{"", "..", "/etc", "a/b", " name", ".zfs", ".nexos-trash", "a,b", "x\n"} {
		if _, e := BrowseDockerDirectory(DockerDirectory{ID: "42", Name: n}, true); e != invalid {
			t.Fatal(n, e)
		}
	}
}

func TestDockerOffline(t *testing.T) {
	old, oldVolumes := stateDir, volumeDir
	stateDir = t.TempDir()
	volumeDir = t.TempDir()
	t.Cleanup(func() { stateDir = old; volumeDir = oldVolumes })
	for _, id := range []string{"42", "43"} {
		f := Folder{ID: id, Path: filepath.Join(volumeDir, id), Name: "Fotos", Docker: id == "42", Dataset: "test/photos", Icon: "Fotos"}
		if e := save("folder-"+id, f); e != nil {
			t.Fatal(e)
		}
	}
	list, e := DockerFolders()
	if e != nil || len(list) != 1 || !list[0].Offline || list[0].ID != "42" {
		t.Fatal(list, e)
	}
	if _, e := DockerMountPath("42", ""); e == nil {
		t.Fatal("offline access")
	}
	if hasDirBits(0410, 5) || hasDirBits(0520, 7) || !hasDirBits(0750, 7) {
		t.Fatal("permission bits")
	}
}
