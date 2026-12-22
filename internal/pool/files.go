package pool

import (
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io"
	"os"
	"os/user"
	"path"
	"strconv"
	"strings"
	"syscall"
	"time"

	"golang.org/x/sys/unix"
)

const trash = ".nexos-trash"
const chunk = 512 << 10

type Entry struct {
	Name      string    `json:"name"`
	Directory bool      `json:"directory"`
	Size      int64     `json:"size"`
	Modified  time.Time `json:"modified"`
	Mode      string    `json:"mode"`
}

func relative(p string) bool {
	if p == "" {
		return true
	}
	if len(p) > 2048 || strings.ContainsAny(p, "\\\r\n\x00") || path.Clean(p) != p || strings.HasPrefix(p, "/") {
		return false
	}
	for _, part := range strings.Split(p, "/") {
		if part == "." || part == ".." || part == ".zfs" || part == trash || strings.HasPrefix(part, ".nx-upload-") || len(part) > 255 {
			return false
		}
	}
	return true
}
func inside(parent *os.File, p string, flags int, mode uint64) (*os.File, error) {
	if p == "" {
		p = "."
	}
	if flags&unix.O_PATH == 0 {
		flags |= unix.O_NONBLOCK
	}
	fd, e := unix.Openat2(int(parent.Fd()), p, &unix.OpenHow{Flags: uint64(flags | unix.O_CLOEXEC), Mode: mode, Resolve: unix.RESOLVE_BENEATH | unix.RESOLVE_NO_SYMLINKS | unix.RESOLVE_NO_XDEV})
	if e != nil {
		return nil, e
	}
	return os.NewFile(uintptr(fd), p), nil
}
func own(f *os.File) error {
	u, e := user.Lookup("nexos-files")
	if e != nil {
		return e
	}
	id, e := strconv.Atoi(u.Uid)
	if e != nil || id < 1 {
		return invalid
	}
	gid, e := strconv.Atoi(u.Gid)
	if e != nil {
		return invalid
	}
	return f.Chown(id, gid)
}
func prepare(p string) error {
	f, e := os.Open(p)
	if e != nil {
		return e
	}
	defer f.Close()
	if _, e = f.ReadDir(1); e != io.EOF {
		return errors.New("Nur leere Ordner lassen sich für den Dateidienst vorbereiten.")
	}
	if e = own(f); e != nil {
		return e
	}
	return f.Chmod(0700)
}
func entry(f *os.File, name string) (Entry, error) {
	i, e := f.Stat()
	if e != nil || (!i.Mode().IsRegular() && !i.IsDir()) {
		return Entry{}, invalid
	}
	return Entry{name, i.IsDir(), i.Size(), i.ModTime(), i.Mode().String()}, nil
}
func listDir(f *os.File, strict bool) ([]Entry, error) {
	out := []Entry{}
	names, e := f.Readdirnames(10001)
	if e != nil && e != io.EOF {
		return nil, e
	}
	if len(names) > 10000 {
		return nil, errors.New("Mehr als 10.000 Einträge.")
	}
	for _, name := range names {
		if !relative(name) {
			if strict {
				return nil, invalid
			}
			continue
		}
		a, e := inside(f, name, unix.O_PATH, 0)
		if e != nil {
			if strict {
				return nil, e
			}
			continue
		}
		item, e := entry(a, name)
		a.Close()
		if e != nil && strict {
			return nil, e
		}
		if e == nil {
			out = append(out, item)
		}
	}
	return out, nil
}
func mkdir(parent *os.File, name string) error {
	if e := unix.Mkdirat(int(parent.Fd()), name, 0700); e != nil {
		return e
	}
	d, e := inside(parent, name, unix.O_DIRECTORY, 0)
	if e != nil {
		return e
	}
	defer d.Close()
	return own(d)
}
func copyItem(ctx context.Context, src, dst *os.File, from, to string, depth int) error {
	if ctx.Err() != nil || depth > 48 {
		return errors.New("Kopie abgebrochen. Ziel prüfen.")
	}
	probe, e := inside(src, from, unix.O_PATH, 0)
	if e != nil {
		return e
	}
	info, e := entry(probe, from)
	probe.Close()
	if e != nil {
		return e
	}
	a, e := inside(src, from, unix.O_RDONLY, 0)
	if e != nil {
		return e
	}
	defer a.Close()
	if info.Directory {
		if e = mkdir(dst, to); e != nil {
			return e
		}
		b, e := inside(dst, to, unix.O_DIRECTORY, 0)
		if e != nil {
			return e
		}
		defer b.Close()
		names, e := a.Readdirnames(-1)
		if e != nil {
			return e
		}
		for _, name := range names {
			if !relative(name) {
				return invalid
			}
			if e = copyItem(ctx, a, b, name, name, depth+1); e != nil {
				return e
			}
		}
		return nil
	}
	b, e := inside(dst, to, unix.O_CREAT|unix.O_EXCL|unix.O_WRONLY, 0600)
	if e != nil {
		return e
	}
	defer b.Close()
	if e = own(b); e != nil {
		return e
	}
	if _, e = io.Copy(b, a); e != nil {
		return e
	}
	return b.Sync()
}
func filesAt(ctx context.Context, root string, q FileRequest) (any, error) {
	return filesAtChecked(ctx, root, q, nil)
}
func filesAtChecked(ctx context.Context, root string, q FileRequest, expected *stamp) (result any, err error) {
	defer func() {
		if errors.Is(err, unix.EEXIST) {
			err = errors.New("Name bereits vorhanden.")
		}
		if errors.Is(err, unix.ENOENT) {
			err = errors.New("Eintrag nicht mehr verfügbar.")
		}
	}()
	if !relative(q.Path) || !relative(q.To) || q.Offset < 0 || len(q.Data) > chunk {
		return nil, invalid
	}
	base, e := os.Open(root)
	if e != nil {
		return nil, e
	}
	defer base.Close()
	if q.Op == "prepare" {
		return true, prepare(root)
	}
	if q.Op == "bin" || q.Op == "trash" || q.Op == "restore" {
		if e = unix.Mkdirat(int(base.Fd()), trash, 0700); e != nil && !errors.Is(e, unix.EEXIST) {
			return nil, e
		}
		if q.Op == "bin" {
			q.Path = trash
		}
	}
	if q.Op == "list" || q.Op == "bin" || q.Op == "tree" {
		d, e := inside(base, q.Path, unix.O_DIRECTORY, 0)
		if e != nil {
			return nil, e
		}
		defer d.Close()
		return listDir(d, q.Op == "tree")
	}
	if q.Path == "" {
		return nil, invalid
	}
	if q.Op == "restore" {
		if path.Base(q.Path) != q.Path || q.To == "" {
			return nil, invalid
		}
		q.Path = trash + "/" + q.Path
	}
	parent, e := inside(base, path.Dir(q.Path), unix.O_DIRECTORY, 0)
	if e != nil {
		return nil, e
	}
	defer parent.Close()
	name := path.Base(q.Path)
	switch q.Op {
	case "mkdir":
		return true, mkdir(parent, name)
	case "upload":
		if !jobID.MatchString(q.Token) {
			return nil, invalid
		}
		temp := ".nx-upload-" + q.Token
		flags := unix.O_WRONLY | unix.O_APPEND
		mode := uint64(0)
		if q.Offset == 0 {
			flags |= unix.O_CREAT | unix.O_EXCL
			mode = 0600
		}
		b, e := inside(parent, temp, flags, mode)
		if e != nil {
			return nil, e
		}
		defer b.Close()
		st, e := b.Stat()
		if e != nil || !st.Mode().IsRegular() || st.Size() != q.Offset || st.Sys().(*syscall.Stat_t).Nlink != 1 || st.Sys().(*syscall.Stat_t).Uid != 0 {
			return nil, invalid
		}
		if _, e = b.Write(q.Data); e != nil {
			return nil, e
		}
		if q.Final {
			if e = b.Sync(); e != nil {
				return nil, e
			}
			if e = own(b); e != nil {
				return nil, e
			}
			fd := int(parent.Fd())
			if e = unix.Renameat2(fd, temp, fd, name, unix.RENAME_NOREPLACE); e != nil {
				_ = unix.Unlinkat(fd, temp, 0)
				return nil, e
			}
		}
		return true, nil
	}
	probe, e := inside(parent, name, unix.O_PATH, 0)
	if e != nil {
		return nil, e
	}
	defer probe.Close()
	info, e := entry(probe, name)
	if e != nil {
		return nil, e
	}
	switch q.Op {
	case "read":
		if info.Directory {
			return nil, invalid
		}
		a, e := inside(parent, name, unix.O_RDONLY, 0)
		if e != nil {
			return nil, e
		}
		defer a.Close()
		b := make([]byte, chunk)
		n, e := a.ReadAt(b, q.Offset)
		if e != nil && e != io.EOF {
			return nil, e
		}
		return b[:n], nil
	case "trash", "restore", "move", "copy":
		if q.Op == "trash" {
			suffix := fmt.Sprintf("%x-", rand.Text()[:6])
			if len(name)+len(suffix) > 255 {
				return nil, errors.New("Name für Papierkorb zu lang.")
			}
			q.To = trash + "/" + suffix + name
		}
		if q.To == "" || q.To == q.Path || strings.HasPrefix(q.To, q.Path+"/") {
			return nil, invalid
		}
		dest, e := inside(base, path.Dir(q.To), unix.O_DIRECTORY, 0)
		if e != nil {
			return nil, e
		}
		defer dest.Close()
		if q.Op == "copy" {
			return true, copyItem(ctx, parent, dest, name, path.Base(q.To), 0)
		}
		if expected != nil {
			if ctx.Err() != nil {
				return nil, ctx.Err()
			}
			check, e := inside(parent, name, unix.O_PATH, 0)
			if e != nil {
				return nil, e
			}
			current, e := check.Stat()
			check.Close()
			if e != nil || signature(current) != *expected {
				return nil, moveChanged
			}
		}
		for i := 0; i < 10000; i++ {
			dst := nextName(path.Base(q.To), i, info.Directory)
			e = unix.Renameat2(int(parent.Fd()), name, int(dest.Fd()), dst, unix.RENAME_NOREPLACE)
			if e == nil && (q.Op == "trash" || q.Op == "restore") {
				var err error
				if q.Op == "trash" {
					err = rememberTrash(ctx, q.ID, dest, dst, false, time.Now())
				} else {
					err = rememberTrash(ctx, q.ID, parent, name, true, time.Now())
				}
				// The rename is committed. Never retry it if enrollment failed.
				if err != nil {
					fmt.Fprintln(os.Stderr, "Papierkorbfrist konnte nicht aktualisiert werden.")
				}
			}
			if errors.Is(e, unix.EEXIST) && (q.Op == "move" || q.Op == "restore") {
				switch q.Conflict {
				case "keep":
					continue
				case "skip":
					return false, nil
				}
			}
			return true, e
		}
		return nil, invalid
	}
	return nil, invalid
}
