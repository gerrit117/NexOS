package pool

import (
	"bytes"
	"context"
	"github.com/gerrit117/nexos/internal/storage"
	"os"
	"strings"
	"testing"
)

func TestImagePair(t *testing.T) {
	free := uint64(1 << 32)
	inv := storage.Inventory{Disks: []storage.Device{{Kname: "sdb", Type: "disk", Size: 1 << 30, Serial: "origin"}, {Kname: "sdc", Type: "disk", Serial: "backup", Size: 1 << 33, UUID: "other", Available: &free, Fstype: "xfs", Mountpoint: "/mnt/archive"}}}
	p := storage.ImagePlans(inv)[0]
	q := DiskImage{Source: p.Identity, Target: p.Targets[0].Identity, Confirm: "sdb", Password: []byte("synthetic-demo")}
	if _, _, e := imagePair(inv, q); e != nil || !q.Valid() {
		t.Fatal(e)
	}
	inv.Disks[1].UUID = "changed"
	if _, _, e := imagePair(inv, q); e == nil {
		t.Fatal("replacement")
	}
	q.Password = []byte("short")
	if q.Valid() {
		t.Fatal("password")
	}
}
func TestResticDiskImage(t *testing.T) {
	if _, e := os.Stat("/usr/bin/restic"); e != nil {
		t.Skip("restic")
	}
	dst, e := os.Open(t.TempDir())
	if e != nil {
		t.Fatal(e)
	}
	defer dst.Close()
	data := bytes.Repeat([]byte("image"), 4096)
	key := []byte("synthetic-archive")
	m := ImageManifest{Version: 1, Size: uint64(len(data)), Sector: 512, Source: strings.Repeat("a", 64)}
	report := func(int, string) {}
	name, e := writeImage(t.Context(), bytes.NewReader(data), dst, key, m, report)
	if e != nil {
		t.Fatal(e)
	}
	repo, e := os.Open(dst.Name() + "/" + name)
	if e != nil {
		t.Fatal(e)
	}
	defer repo.Close()
	var out bytes.Buffer
	if e = imageCommand(t.Context(), repo, key, nil, &out, "dump", "latest", "--path", "/disk.img", "/disk.img"); e != nil || !bytes.Equal(data, out.Bytes()) {
		t.Fatal("round trip", e)
	}
	if e = imageCommand(t.Context(), repo, []byte("wrong-password"), nil, nil, "snapshots"); e == nil {
		t.Fatal("wrong password")
	}
	if _, e = writeImage(t.Context(), bytes.NewReader(data[:4]), dst, key, m, report); e == nil {
		t.Fatal("short input")
	}
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if _, e = writeImage(ctx, bytes.NewReader(data), dst, key, m, report); e == nil {
		t.Fatal("canceled")
	}
	dirs, e := os.ReadDir(dst.Name())
	if e != nil {
		t.Fatal(e)
	}
	for _, d := range dirs {
		if d.Name() != name && !strings.HasSuffix(d.Name(), ".partial") {
			t.Fatal("unexpected archive")
		}
	}
}

func TestArchiveExtract(t *testing.T) {
	if _, e := os.Stat("/usr/bin/restic"); e != nil {
		t.Skip("restic")
	}
	root, e := os.Open(t.TempDir())
	if e != nil {
		t.Fatal(e)
	}
	defer root.Close()
	dst, e := os.Open(t.TempDir())
	if e != nil {
		t.Fatal(e)
	}
	defer dst.Close()
	ctx := t.Context()
	data := bytes.Repeat([]byte("ABCD"), 4096)
	key := []byte("synthetic-demo-archive")
	m := ImageManifest{Version: 1, Size: uint64(len(data)), Sector: 512, Source: strings.Repeat("a", 64)}
	report := func(int, string) {}
	name, e := writeImage(ctx, bytes.NewReader(data), root, key, m, report)
	if e != nil {
		t.Fatal(e)
	}
	if e = os.Mkdir(root.Name()+"/."+name+".partial", 0700); e != nil {
		t.Fatal(e)
	}
	list, e := listArchiveNames(root)
	if e != nil || len(list.Names) != 1 || list.Partial != 1 {
		t.Fatal(list, e)
	}
	repo, e := os.Open(root.Name() + "/" + name)
	if e != nil {
		t.Fatal(e)
	}
	defer repo.Close()
	meta, e := readManifest(ctx, repo, key)
	if e != nil || meta.Size != m.Size || meta.Source != m.Source {
		t.Fatal(meta, e)
	}
	if _, e = extractImage(ctx, repo, nil, key, meta, report); e != nil {
		t.Fatal(e)
	}
	result, e := extractImage(ctx, repo, dst, key, meta, report)
	if e != nil {
		t.Fatal(e)
	}
	raw, e := os.ReadFile(dst.Name() + "/" + result)
	if e != nil || !bytes.Equal(raw, data) {
		t.Fatal("restore", e)
	}
	meta.SHA256 = strings.Repeat("0", 64)
	if _, e = extractImage(ctx, repo, dst, key, meta, report); e == nil {
		t.Fatal("digest mismatch")
	}
	if (DiskImage{Archive: "../" + name, Source: m.Source, Digest: meta.SHA256, Password: key}).Valid() {
		t.Fatal("path traversal")
	}
}
