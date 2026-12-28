package store

import "testing"

func TestDockerTarget(t *testing.T) {
	s := openTest(t)
	ctx := t.Context()
	if value, e := s.DockerTarget(ctx); e != nil || value != "" {
		t.Fatal(value, e)
	}
	for _, id := range []string{"18446744073709551614", "42", ""} {
		if e := s.SetDockerTarget(ctx, id); e != nil {
			t.Fatal(e)
		}
		if got, e := s.DockerTarget(ctx); e != nil || got != id {
			t.Fatal(got, e)
		}
	}
}

func TestAppdata(t *testing.T) {
	s := openTest(t)
	ctx := t.Context()
	if a, e := s.Appdata(ctx); e != nil || a != (Appdata{}) {
		t.Fatal(a, e)
	}
	for _, a := range []Appdata{{ID: "42", Path: "Ordner/Ä"}, {ID: "44"}, {}} {
		if e := s.SetAppdata(ctx, a); e != nil {
			t.Fatal(e)
		}
		if b, e := s.Appdata(ctx); e != nil || a != b {
			t.Fatal(b, e)
		}
	}
}

func TestPendingAppMove(t *testing.T) {
	s := openTest(t)
	for _, want := range []string{"", "two", "one", ""} {
		if err := s.SavePendingAppMove(t.Context(), want); err != nil {
			t.Fatal(err)
		}
		if got, err := s.PendingAppMove(t.Context()); err != nil || got != want {
			t.Fatal(got, err)
		}
	}
}
