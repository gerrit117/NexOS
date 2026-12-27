package store

import "testing"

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
