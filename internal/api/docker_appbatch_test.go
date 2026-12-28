package api

import (
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/store"
	"testing"
)

func TestAppBatch(t *testing.T) {
	a := store.Appdata{ID: "42", Path: "Apps"}
	var b appBatch
	for _, name := range []string{"photos", "files"} {
		b.Moves = append(b.Moves, pool.AppMove{Name: name, Container: name, Target: "/config", Source: pool.DockerDirectory{ID: "42", Path: "Apps/" + name}, Destination: pool.DockerDirectory{ID: "43"}})
	}
	if e := b.validate(a); e != nil {
		t.Fatal(e)
	}
	b.Confirm = b.fingerprint("")
	if b.Confirm != b.fingerprint("") {
		t.Fatal("unstable preview")
	}
	if b.Confirm == b.fingerprint("new plan") {
		t.Fatal("stale confirmation")
	}
	b.Default = true
	if b.Confirm == b.fingerprint("") {
		t.Fatal("changed default accepted")
	}
	for _, edit := range []func(*pool.AppMove){
		func(q *pool.AppMove) { q.Container = "photos" },
		func(q *pool.AppMove) { q.Source.ID = "45" },
		func(q *pool.AppMove) { q.Destination.Path = "different" },
		func(q *pool.AppMove) { q.Confirm = q.Name },
	} {
		c := b
		c.Moves = append([]pool.AppMove(nil), b.Moves...)
		edit(&c.Moves[1])
		if c.validate(a) == nil {
			t.Fatal(c)
		}
	}
	for i := range b.Moves {
		b.Moves[i].Destination = pool.DockerDirectory{ID: "42", Path: "Apps/photos/nested"}
	}
	if b.validate(a) == nil {
		t.Fatal("nested destination accepted")
	}
}

func TestAppBatchCapacity(t *testing.T) {
	b := appBatch{Moves: make([]pool.AppMove, 2)}
	free := int64(3 << 20)
	check := func(q pool.AppMove) (pool.AppEstimate, error) {
		return pool.AppEstimate{Free: free, Bytes: 1 << 20, Files: 2}, nil
	}
	sum, e := b.estimate(check)
	if e != nil || sum.Files != 4 || sum.Bytes != 2<<20 {
		t.Fatal(sum, e)
	}
	free--
	if _, e = b.estimate(check); e == nil {
		t.Fatal("combined size ignored")
	}
}
