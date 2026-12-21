package api

import (
	"context"
	"github.com/gerrit117/nexos/internal/pool"
	"testing"
)

func TestCopyJob(t *testing.T) {
	for _, cancelled := range []bool{false, true} {
		ctx, cancel := context.WithCancel(t.Context())
		calls, progress := 0, 0
		q := pool.CopyRequest{Source: "1", Target: "2", Path: "data", To: "data"}
		e := copyJob(q, func(ctx context.Context, s pool.CopyStep) (pool.CopyProgress, error) {
			calls++
			if s.CopyRequest != q || calls > 2 {
				t.Fatal(s)
			}
			if calls == 1 {
				if cancelled {
					cancel()
				}
				return pool.CopyProgress{Token: "test", Bytes: 50, Total: 100}, nil
			}
			if s.Token != "test" || s.Cancel != cancelled || ctx.Err() != nil {
				t.Fatal(s)
			}
			return pool.CopyProgress{Done: true}, nil
		})(ctx, func(p int, msg string) { progress = p })
		cancel()
		if calls != 2 || (e != nil) != cancelled || cancelled && progress != 50 || !cancelled && progress != 100 {
			t.Fatal(calls, e, progress)
		}
	}
}

func TestTreeCopy(t *testing.T) {
	q := pool.CopyRequest{Source: "1", Target: "2", Path: "photos", To: "album", Directory: true, Conflict: "keep"}
	var visited []string
	list := func(ctx context.Context, p string) ([]pool.Entry, error) {
		if p == "photos" {
			return []pool.Entry{{Name: "empty", Directory: true}, {Name: "nested", Directory: true}}, nil
		}
		if p == "photos/nested" {
			return []pool.Entry{{Name: "a.jpg"}}, nil
		}
		return nil, nil
	}
	step := func(ctx context.Context, s pool.CopyStep) (pool.CopyProgress, error) {
		visited = append(visited, s.To)
		return pool.CopyProgress{Done: true, Destination: "album (2)"}, nil
	}
	end := 0
	if err := folderJob(q, step, list)(t.Context(), func(n int, _ string) { end = n }); err != nil {
		t.Fatal(err)
	}
	if len(visited) != 4 || visited[1] != "album (2)/empty" || visited[3] != "album (2)/nested/a.jpg" || end != 100 {
		t.Fatal(visited, end)
	}
}
