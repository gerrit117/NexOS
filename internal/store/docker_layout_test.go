package store

import "testing"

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
	d.Cards["web"] = DockerCard{Alias: "Filme", Folder: "Medien", Tags: []string{"LAN"}}
	if ok, err := s.SaveDockerLayout(ctx, uid, d); !ok || err != nil {
		t.Fatal(err)
	}
	if ok, _ := s.SaveDockerLayout(ctx, uid, d); ok {
		t.Fatal("Überschrieben")
	}
	loaded, err := s.DockerLayout(ctx, uid)
	if err != nil || loaded.Revision != 1 || loaded.Cards["web"].Alias != "Filme" {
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
