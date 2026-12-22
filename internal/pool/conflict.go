package pool

import (
	"errors"
	"fmt"
	"golang.org/x/sys/unix"
	"os"
	"path"
	"strings"
)

var skipped = errors.New("Übersprungen")

func nextName(name string, i int, dir bool) string {
	if i == 0 {
		return name
	}
	ext := path.Ext(name)
	if dir || ext == name {
		ext = ""
	}
	return fmt.Sprintf("%s (%d)%s", strings.TrimSuffix(name, ext), i+1, ext)
}

// Reserve each new candidate atomically. Only merge into a real directory.
func copyDirectory(root string, q CopyRequest) (CopyProgress, error) {
	p := CopyProgress{Done: true}
	f, e := os.Open(root)
	if e != nil {
		return p, e
	}
	defer f.Close()
	parent, e := inside(f, path.Dir(q.To), unix.O_DIRECTORY, 0)
	if e != nil {
		return p, e
	}
	defer parent.Close()
	for i := 0; i < 10000; i++ {
		name := nextName(path.Base(q.To), i, true)
		e = mkdir(parent, name)
		if e == nil {
			p.Destination = path.Join(path.Dir(q.To), name)
			return p, nil
		}
		if !errors.Is(e, unix.EEXIST) {
			return p, e
		}
		switch q.Conflict {
		case "merge":
			dir, err := inside(parent, name, unix.O_DIRECTORY, 0)
			if err != nil {
				return p, errors.New("Am Ziel liegt eine Datei statt eines Ordners.")
			}
			dir.Close()
			p.Destination = q.To
			return p, nil
		case "keep":
			continue
		case "skip":
			p.Skipped = true
			return p, nil
		default:
			return p, errors.New("Zielordner bereits vorhanden.")
		}
	}
	return p, invalid
}

func (t *transfer) publish() error {
	fd := int(t.dir.Fd())
	base := path.Base(t.request.To)
	for i := 0; i < 10000; i++ {
		name := nextName(base, i, false)
		flags := uint(unix.RENAME_NOREPLACE)
		if t.replace != nil {
			f, e := inside(t.dir, name, unix.O_PATH, 0)
			if e != nil {
				return errors.New("Ziel wurde verschoben.")
			}
			cur, e := f.Stat()
			f.Close()
			if e != nil || !os.SameFile(t.replace, cur) || signature(t.replace) != signature(cur) {
				return errors.New("Zieldatei wurde verändert.")
			}
			flags = 0
		}
		e := unix.Renameat2(fd, t.temp, fd, name, flags)
		if e == nil {
			t.destination = path.Join(path.Dir(t.request.To), name)
			t.temp = ""
			return nil
		}
		if errors.Is(e, unix.EEXIST) {
			if t.request.Conflict == "keep" {
				continue
			}
			if t.request.Conflict == "skip" {
				return skipped
			}
		}
		return errors.New("Ziel konnte nicht angelegt werden. Namen und Platz prüfen.")
	}
	return invalid
}
