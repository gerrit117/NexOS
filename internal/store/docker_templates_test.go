package store

import "testing"

func TestDockerTemplates(t *testing.T) {
	s := openTest(t)
	ctx := t.Context()
	uid, err := s.CreateUser(ctx, "user", "test", false, nil)
	if err != nil {
		t.Fatal(err)
	}
	if err = s.SaveDockerTemplate(ctx, uid, "Web", []byte("{}")); err != nil {
		t.Fatal(err)
	}
	if s.SaveDockerTemplate(ctx, uid, "web", []byte("{}")) == nil {
		t.Fatal("Überschrieben")
	}
	if list, err := s.DockerTemplates(ctx, uid+1); err != nil || len(list) != 0 {
		t.Fatal("Fremde Vorlagen sichtbar")
	}
	if err = s.RemoveDockerTemplate(ctx, uid+1, "Web"); err != nil {
		t.Fatal(err)
	}
	if list, err := s.DockerTemplates(ctx, uid); err != nil || len(list) != 1 {
		t.Fatal("Fremdlöschung")
	}
	if err = s.RemoveDockerTemplate(ctx, uid, "Web"); err != nil {
		t.Fatal(err)
	}
	if list, err := s.DockerTemplates(ctx, uid); err != nil || len(list) != 0 {
		t.Fatal("Nicht entfernt")
	}
}
