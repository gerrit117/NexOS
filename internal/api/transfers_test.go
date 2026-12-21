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
