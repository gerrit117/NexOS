package store

import (
	"bytes"
	"encoding/base64"
	"image"
	"image/png"
	"testing"
)

func TestDockerLayout(t *testing.T) {
	s := openTest(t)
	ctx := t.Context()
	uid, err := s.CreateUser(ctx, "Anna", "hash", false, nil)
	if err != nil {
		t.Fatal(err)
	}
	d, err := s.DockerLayout(ctx, uid)
	if err != nil || !d.Valid() {
		t.Fatal(err)
	}
	d.Folders = append(d.Folders, DockerFolder{Name: "Medien", Icon: "🎬"})
	d.Mode = "compact"
	d.CPU = true
	d.RAM = true
	d.Network = true
	d.Cards["web"] = DockerCard{Pinned: true, Favorite: true, Rank: 12, Alias: "Filme", Folder: "Medien", Tags: []string{"LAN"}}
	if ok, err := s.SaveDockerLayout(ctx, uid, d); !ok || err != nil {
		t.Fatal(err)
	}
	if ok, _ := s.SaveDockerLayout(ctx, uid, d); ok {
		t.Fatal("Überschrieben")
	}
	loaded, err := s.DockerLayout(ctx, uid)
	if err != nil || loaded.Revision != 1 || loaded.Cards["web"].Alias != "Filme" || !loaded.Cards["web"].Pinned || !loaded.Cards["web"].Favorite || loaded.Cards["web"].Rank != 12 || loaded.Mode != "compact" || !loaded.CPU || !loaded.RAM || !loaded.Network {
		t.Fatal(loaded, err)
	}
	if other, _ := s.DockerLayout(ctx, uid+1); len(other.Cards) != 0 {
		t.Fatal("Fremde Karten")
	}
	loaded.Folders = nil
	if loaded.Valid() {
		t.Fatal("Verwaister Ordner")
	}
	d.Folders = append(d.Folders, DockerFolder{Name: "medien"})
	if d.Valid() {
		t.Fatal("Doppelter Ordner")
	}
}

func TestDockerPictures(t *testing.T) {
	var buf bytes.Buffer
	for _, n := range []int{80, 97} {
		buf.Reset()
		if e := png.Encode(&buf, image.NewRGBA(image.Rect(0, 0, n, n))); e != nil {
			t.Fatal(e)
		}
		if validPicture(base64.StdEncoding.EncodeToString(buf.Bytes())) != (n == 80) {
			t.Fatal(n)
		}
	}
	for _, raw := range []string{"<svg/>", "https://example.com", "data:image/png;base64,AA==", base64.StdEncoding.EncodeToString([]byte("<svg/>"))} {
		if validPicture(raw) {
			t.Fatal("not PNG")
		}
	}
	d := DockerLayout{Folders: []DockerFolder{}, Cards: map[string]DockerCard{}, Mode: "bad"}
	if d.Valid() {
		t.Fatal("bad mode")
	}
	d.Mode = "list"
	d.Cards["web"] = DockerCard{Rank: -1, Tags: []string{}}
	if d.Valid() {
		t.Fatal("negative rank")
	}
}
