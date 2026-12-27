package api

import (
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/store"
	"testing"
)

func TestAppdataParent(t *testing.T) {
	a := store.Appdata{ID: "42", Path: "Apps/Öffentlich"}
	p := di.Plan{Name: "abc", Mounts: []di.Mount{{Type: "share", Source: "42", Target: "/config", Subpath: a.Path + "/abc"}, {Type: "share", Source: "43", Target: "/media", ReadOnly: true}}}
	q, e := appdataParent(p, "/config", a)
	if e != nil || q.Mounts[0].Subpath != a.Path || p.Mounts[0].Subpath != a.Path+"/abc" || p.Mounts[1] != q.Mounts[1] {
		t.Fatal(q, e)
	}
	for _, bad := range []store.Appdata{{}, {ID: "1", Path: a.Path}, {ID: "42", Path: "Elsewhere"}} {
		if _, e = appdataParent(p, "/config", bad); e == nil {
			t.Fatal(bad)
		}
	}
	if _, e = appdataParent(p, "/media", a); e == nil {
		t.Fatal("wrong mount")
	}
	p.Replace = "old"
	if _, e = appdataParent(p, "/config", a); e == nil {
		t.Fatal("replace")
	}
	p.Replace = ""
	p.Mounts[0].ReadOnly = true
	if _, e = appdataParent(p, "/config", a); e == nil {
		t.Fatal("readonly")
	}
}
