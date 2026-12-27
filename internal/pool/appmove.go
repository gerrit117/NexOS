package pool

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"os"
	"path"
	"sort"
	"strings"

	"golang.org/x/sys/unix"
)

// Paths use a Docker share ID and a relative path. Destination denotes the
// parent. The container name is always the final component of the new path.
type AppMove struct {
	Container   string          `json:"container"`
	Name        string          `json:"name"`
	Source      DockerDirectory `json:"source"`
	Destination DockerDirectory `json:"destination"`
	Target      string          `json:"target"`
	Running     bool            `json:"running"`
	Confirm     string          `json:"confirm,omitempty"`
}
type AppEstimate struct {
	Bytes int64 `json:"bytes"`
	Free  int64 `json:"free"`
	Files int   `json:"files"`
}
type appEntry struct {
	Path           string
	Mode, UID, GID uint32
	Modified       unix.Timespec
	Size           int64
	Digest         [32]byte
}

var unsupportedApp = errors.New("Nur normale Dateien und Ordner ohne Links, Spezialrechte oder erweiterte Attribute werden unterstützt.")
var changedApp = errors.New("Appdata wurde verändert oder die Kopie ist unvollständig.")

func appStat(f *os.File, rel string) (appEntry, error) {
	var s unix.Stat_t
	if unix.Fstat(int(f.Fd()), &s) != nil {
		return appEntry{}, changedApp
	}
	e := appEntry{Path: rel, Mode: s.Mode, UID: s.Uid, GID: s.Gid, Modified: s.Mtim}
	if s.Mode&unix.S_IFMT == unix.S_IFREG && s.Nlink == 1 {
		e.Size = s.Size
	} else if s.Mode&unix.S_IFMT != unix.S_IFDIR {
		return e, unsupportedApp
	}
	if s.Mode&07000 != 0 {
		return e, unsupportedApp
	}
	if n, err := unix.Flistxattr(int(f.Fd()), nil); n != 0 || err != nil {
		return e, unsupportedApp
	}
	return e, nil
}

func appWalk(ctx context.Context, root *os.File) ([]appEntry, int64, error) {
	var entries []appEntry
	var bytes int64
	var visit func(*os.File, string, int) error
	visit = func(f *os.File, rel string, depth int) error {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if depth > 64 || len(entries) >= 200000 || len(rel) > 2048 {
			return errors.New("Appdata ist für den Einzelumzug zu groß oder zu tief verschachtelt.")
		}
		st, e := appStat(f, rel)
		if e != nil {
			return e
		}
		entries = append(entries, st)
		if st.Mode&unix.S_IFMT != unix.S_IFDIR {
			bytes += st.Size
			if bytes < 0 {
				return unsupportedApp
			}
			return nil
		}
		d, e := inside(f, "", unix.O_DIRECTORY, 0)
		if e != nil {
			return changedApp
		}
		names, e := d.Readdirnames(200001)
		d.Close()
		if e != nil && e != io.EOF || len(names) > 200000 {
			return changedApp
		}
		sort.Strings(names)
		for _, n := range names {
			var raw unix.Stat_t
			if unix.Fstatat(int(f.Fd()), n, &raw, unix.AT_SYMLINK_NOFOLLOW) != nil {
				return changedApp
			}
			if typ := raw.Mode & unix.S_IFMT; typ != unix.S_IFDIR && typ != unix.S_IFREG {
				return unsupportedApp
			}
			child, e := inside(f, n, unix.O_RDONLY, 0)
			if e != nil {
				return changedApp
			}
			e = visit(child, path.Join(rel, n), depth+1)
			child.Close()
			if e != nil {
				return e
			}
		}
		return nil
	}
	err := visit(root, "", 0)
	return entries, bytes, err
}

func appHash(ctx context.Context, root *os.File, item appEntry, w io.Writer, buf []byte, advance func(int64)) ([32]byte, error) {
	var digest [32]byte
	f, err := inside(root, item.Path, unix.O_RDONLY, 0)
	if err != nil {
		return digest, changedApp
	}
	defer f.Close()
	st, err := appStat(f, item.Path)
	if err != nil || st.Mode&unix.S_IFMT != unix.S_IFREG || st.Size != item.Size {
		return digest, changedApp
	}
	h := sha256.New()
	out := io.MultiWriter(w, h)
	for {
		if ctx.Err() != nil {
			return digest, ctx.Err()
		}
		n, e := f.Read(buf)
		if n > 0 {
			if _, err := out.Write(buf[:n]); err != nil {
				return digest, errors.New("Schreiben fehlgeschlagen. Speicherplatz und Rechte prüfen.")
			}
			advance(int64(n))
		}
		if e == io.EOF {
			break
		}
		if e != nil {
			return digest, changedApp
		}
	}
	copy(digest[:], h.Sum(nil))
	return digest, nil
}

func copyAppTree(ctx context.Context, src, dst *os.File, items []appEntry, advance func(int64)) error {
	buf := make([]byte, 128<<10)
	for i, it := range items {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if it.Path == "" {
			continue
		}
		if it.Mode&unix.S_IFMT == unix.S_IFDIR {
			parent, e := inside(dst, path.Dir(it.Path), unix.O_DIRECTORY, 0)
			if e != nil {
				return changedApp
			}
			e = unix.Mkdirat(int(parent.Fd()), path.Base(it.Path), 0700)
			parent.Close()
			if e != nil {
				return errors.New("Zielordner konnte nicht erstellt werden.")
			}
			continue
		}
		f, e := inside(dst, it.Path, unix.O_WRONLY|unix.O_CREAT|unix.O_EXCL, 0600)
		if e != nil {
			return errors.New("Zieldatei konnte nicht erstellt werden.")
		}
		items[i].Digest, e = appHash(ctx, src, it, f, buf, advance)
		if e == nil {
			e = f.Sync()
		}
		f.Close()
		if e != nil {
			return errors.New("Datei konnte nicht vollständig kopiert werden.")
		}
	}
	for i := len(items) - 1; i >= 0; i-- {
		it := items[i]
		f, e := inside(dst, it.Path, unix.O_RDONLY, 0)
		if e != nil {
			return changedApp
		}
		if e = f.Chown(int(it.UID), int(it.GID)); e == nil {
			e = f.Chmod(os.FileMode(it.Mode & 0777))
		}
		if e == nil {
			e = unix.UtimesNanoAt(int(f.Fd()), "", []unix.Timespec{it.Modified, it.Modified}, unix.AT_EMPTY_PATH)
		}
		f.Close()
		if e != nil {
			return errors.New("Dateirechte oder Zeitstempel konnten nicht übernommen werden.")
		}
	}
	for _, root := range []*os.File{src, dst} {
		actual, _, e := appWalk(ctx, root)
		if e != nil || len(actual) != len(items) {
			return changedApp
		}
		for i, it := range actual {
			if it.Mode&unix.S_IFMT == unix.S_IFREG {
				it.Digest, e = appHash(ctx, root, it, io.Discard, buf, advance)
			}
			if e != nil || it != items[i] {
				return changedApp
			}
		}
	}
	return nil
}

func AppPaths(q AppMove) (string, string, error) {
	if !number.MatchString(q.Source.ID) || !number.MatchString(q.Destination.ID) || q.Name == "" || strings.Contains(q.Name, "/") || !validDockerPath(q.Name) || path.Base(q.Source.Path) != q.Name || !validDockerPath(q.Source.Path) || !validDockerPath(q.Destination.Path) || !validDockerPath(path.Join(q.Destination.Path, q.Name)) {
		return "", "", invalid
	}
	a := path.Join(volumeDir, q.Source.ID, q.Source.Path)
	b := path.Join(volumeDir, q.Destination.ID, q.Destination.Path, q.Name)
	if strings.HasPrefix(a+"/", b+"/") || strings.HasPrefix(b+"/", a+"/") {
		return "", "", errors.New("Quelle und Ziel überschneiden sich.")
	}
	return a, b, nil
}

// Hold the same storage lock as folder management through the Docker switch.
func MoveApp(ctx context.Context, q AppMove, stop func() error, switchMount func() error, progress func(int, string)) (AppEstimate, error) {
	var estimate AppEstimate
	if _, _, e := AppPaths(q); e != nil {
		return estimate, e
	}
	unlock, e := exclusive()
	if e != nil {
		return estimate, e
	}
	defer unlock()
	nas, e := readNAS()
	if e != nil {
		return estimate, e
	}
	for _, id := range []string{q.Source.ID, q.Destination.ID} {
		_, nfs := nas.NFS.Rules[id]
		if nas.Rules[id].SMB || nfs {
			return estimate, errors.New("SMB oder NFS für Quelle und Ziel zuerst deaktivieren.")
		}
	}
	open := func(q DockerDirectory) (*os.File, error) {
		root, e := SharePath(q.ID, true)
		if e != nil {
			return nil, e
		}
		d, info, e := dockerDirectoryAt(root, q.Path)
		if e != nil {
			return nil, e
		}
		if !info.Writable {
			d.Close()
			return nil, errors.New("Ordner ist schreibgeschützt.")
		}
		return d, nil
	}
	src, e := open(q.Source)
	if e != nil {
		return estimate, e
	}
	defer src.Close()
	parent, e := open(q.Destination)
	if e != nil {
		return estimate, e
	}
	defer parent.Close()
	fd := int(parent.Fd())
	var stat unix.Stat_t
	if unix.Fstatat(fd, q.Name, &stat, unix.AT_SYMLINK_NOFOLLOW) != unix.ENOENT {
		return estimate, errors.New("Ziel existiert bereits oder ist nicht zugänglich.")
	}
	scan := func() ([]appEntry, error) {
		items, total, e := appWalk(ctx, src)
		if e != nil {
			return nil, e
		}
		var fs unix.Statfs_t
		if unix.Fstatfs(fd, &fs) != nil {
			return nil, errors.New("Freier Speicher unbekannt.")
		}
		estimate = AppEstimate{Bytes: total, Free: int64(fs.Bavail) * int64(fs.Bsize)}
		for _, it := range items {
			if it.Mode&unix.S_IFMT == unix.S_IFREG {
				estimate.Files++
			}
		}
		if total > estimate.Free || estimate.Free-total < 1<<20 {
			return nil, errors.New("Zu wenig Speicherplatz am Ziel.")
		}
		return items, nil
	}
	if _, e = scan(); e != nil || stop == nil {
		return estimate, e
	}
	if e = stop(); e != nil {
		return estimate, e
	}
	items, e := scan()
	if e != nil {
		return estimate, e
	}
	var rnd [6]byte
	if _, e = rand.Read(rnd[:]); e != nil {
		return estimate, invalid
	}
	tmp := q.Name + ".partial-" + hex.EncodeToString(rnd[:])
	if unix.Mkdirat(fd, tmp, 0700) != nil {
		return estimate, errors.New("Temporärer Zielordner konnte nicht erstellt werden.")
	}
	dst, e := inside(parent, tmp, unix.O_DIRECTORY, 0)
	if e != nil {
		return estimate, changedApp
	}
	defer dst.Close()
	var done int64
	progress(12, "Appdata kopieren")
	e = copyAppTree(ctx, src, dst, items, func(n int64) {
		done += n
		phase := "Appdata kopieren"
		if done > estimate.Bytes {
			phase = "Prüfsummen vergleichen"
		}
		progress(12+int(70*float64(done)/(3*float64(estimate.Bytes)+1)), phase)
	})
	if e != nil {
		return estimate, fmt.Errorf("%w Teilkopie im Ziel: %s", e, tmp)
	}
	for qdir, original := range map[DockerDirectory]*os.File{q.Source: src, q.Destination: parent} {
		again, e := open(qdir)
		if e != nil {
			return estimate, e
		}
		a, e1 := again.Stat()
		again.Close()
		b, e2 := original.Stat()
		if e1 != nil || e2 != nil || !os.SameFile(a, b) {
			return estimate, changedApp
		}
	}
	current, e := inside(parent, tmp, unix.O_DIRECTORY, 0)
	if e != nil {
		return estimate, changedApp
	}
	a, e1 := current.Stat()
	current.Close()
	b, e2 := dst.Stat()
	if e1 != nil || e2 != nil || !os.SameFile(a, b) {
		return estimate, changedApp
	}
	if ctx.Err() != nil || unix.Renameat2(fd, tmp, fd, q.Name, unix.RENAME_NOREPLACE) != nil {
		return estimate, errors.New("Ziel konnte nicht übernommen werden.")
	}
	if e = parent.Sync(); e != nil {
		return estimate, errors.New("Ziel konnte nicht synchronisiert werden.")
	}
	progress(86, "Einbindung wechseln")
	return estimate, switchMount()
}
