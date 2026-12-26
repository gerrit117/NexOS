package pool

import (
	"context"
	"errors"
	"golang.org/x/sys/unix"
	"io"
	"os"
	"path/filepath"
)

// Limit work across all shares in one overview. Never follow links or cross mounts.
func trashUsage(ctx context.Context, id string, budget *int) *int64 {
	if !number.MatchString(id) {
		return nil
	}
	root, e := os.Open(filepath.Join(volumeDir, id))
	if e != nil {
		return nil
	}
	defer root.Close()
	var total int64
	var scan func(*os.File, string, int) bool
	scan = func(parent *os.File, name string, depth int) bool {
		if depth > 64 || ctx.Err() != nil {
			return false
		}
		dir, e := inside(parent, name, unix.O_DIRECTORY, 0)
		if e != nil {
			return depth == 0 && errors.Is(e, unix.ENOENT)
		}
		defer dir.Close()
		for {
			names, e := dir.Readdirnames(128)
			if e == io.EOF {
				return true
			}
			if e != nil || ctx.Err() != nil {
				return false
			}
			for _, n := range names {
				*budget--
				if *budget < 0 {
					return false
				}
				f, e := inside(dir, n, unix.O_PATH, 0)
				if e != nil {
					return false
				}
				st, e := f.Stat()
				f.Close()
				if e != nil {
					return false
				}
				if st.Mode().IsRegular() {
					total += st.Size()
				} else if st.IsDir() && !scan(dir, n, depth+1) {
					return false
				}
			}
		}
	}
	if !scan(root, trash, 0) {
		return nil
	}
	return &total
}
