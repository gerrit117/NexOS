package broker

import (
	"testing"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

func TestSingleAppMount(t *testing.T) {
	q := pool.AppMove{Name: "xyz", Source: pool.DockerDirectory{ID: "42", Path: "Apps/xyz"}, Destination: pool.DockerDirectory{ID: "43", Path: "Neu"}, Target: "/config"}
	p := di.Plan{Mounts: []di.Mount{{Type: "share", Source: "42", Subpath: "Apps/xyz", Target: "/config"}}}
	if i, e := appMount(p, q); e != nil || i != 0 {
		t.Fatal(i, e)
	}
	p.Mounts[0].ReadOnly = true
	if _, e := appMount(p, q); e == nil {
		t.Fatal("readonly")
	}
	p.Mounts[0].ReadOnly = false
	for _, m := range []di.Mount{{Type: "share", Source: "42", Subpath: "Apps", Target: "/parent"}, {Type: "share", Source: "43", Subpath: "Neu/xyz/DB", Target: "/db"}} {
		p.Mounts = append(p.Mounts[:1], m)
		if _, e := appMount(p, q); e == nil {
			t.Fatal("overlap")
		}
	}
	for _, action := range []string{"docker.appmove", "docker.apppreview", "docker.appprogress"} {
		if ManageActions()[action].Perm != adminOnly {
			t.Fatal(action)
		}
	}
}
