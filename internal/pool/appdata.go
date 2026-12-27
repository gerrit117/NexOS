package pool

import (
	"context"
	"errors"
	"io"
	"os"
	"sort"
	"time"

	"golang.org/x/sys/unix"
)

type AppFolder struct {
	Name    string   `json:"name"`
	Bytes   int64    `json:"bytes"`
	Partial bool     `json:"partial"`
	Users   []string `json:"users"`
}

// Sum logical file sizes. Never follow links, cross mounts or enumerate snapshots.
func measureAppdata(ctx context.Context, d *os.File, depth int, left *int) (int64, bool) {
	var size int64
	partial := false
	if depth > 40 {
		return 0, true
	}
	for {
		if ctx.Err() != nil || *left <= 0 {
			return size, true
		}
		entries, e := d.ReadDir(128)
		if e == io.EOF {
			return size, partial
		}
		if e != nil {
			return size, true
		}
		for _, entry := range entries {
			*left--
			if *left < 0 || ctx.Err() != nil {
				return size, true
			}
			n := entry.Name()
			if n == ".zfs" || n == trash {
				continue
			}
			var st unix.Stat_t
			if unix.Fstatat(int(d.Fd()), n, &st, unix.AT_SYMLINK_NOFOLLOW) != nil {
				partial = true
				continue
			}
			switch st.Mode & unix.S_IFMT {
			case unix.S_IFREG:
				size += st.Size
			case unix.S_IFDIR:
				child, err := inside(d, n, unix.O_DIRECTORY, 0)
				if err != nil {
					partial = true
					continue
				}
				b, p := measureAppdata(ctx, child, depth+1, left)
				child.Close()
				size += b
				partial = partial || p
			}
		}
	}
}

func AppFolders(ctx context.Context, q DockerDirectory) ([]AppFolder, error) {
	root, e := SharePath(q.ID, true)
	if e != nil {
		return nil, e
	}
	d, _, e := dockerDirectoryAt(root, q.Path)
	if e != nil {
		return nil, e
	}
	defer d.Close()
	return scanApps(ctx, d)
}

func scanApps(ctx context.Context, d *os.File) ([]AppFolder, error) {
	entries, e := d.ReadDir(1001)
	if e != nil && e != io.EOF || len(entries) > 1000 {
		return nil, errors.New("Appdata-Ordner nicht lesbar oder mehr als 1000 Einträge.")
	}
	ctx, cancel := context.WithTimeout(ctx, 4*time.Second)
	defer cancel()
	left := 200000
	out := []AppFolder{}
	for _, v := range entries {
		if !v.IsDir() || !validDockerPath(v.Name()) {
			continue
		}
		row := AppFolder{Name: v.Name(), Partial: true}
		child, err := inside(d, v.Name(), unix.O_DIRECTORY, 0)
		if err == nil {
			row.Bytes, row.Partial = measureAppdata(ctx, child, 0, &left)
			child.Close()
		}
		out = append(out, row)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out, nil
}
