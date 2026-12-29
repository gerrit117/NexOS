package pool

import (
	"archive/tar"
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path"
	"regexp"
	"strings"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"golang.org/x/sys/unix"
)

type AppRestore struct {
	Action      string          `json:"action"`
	Target      string          `json:"target"`
	Password    string          `json:"password"`
	Snapshot    string          `json:"snapshot"`
	Names       []string        `json:"names"`
	Destination DockerDirectory `json:"destination"`
	Replace     bool            `json:"replace"`
	Confirm     string          `json:"confirm"`
}
type RestoredApp struct {
	Migration *AppMigration `json:"migration,omitempty"`
	Name      string        `json:"name"`
	Bytes     int64         `json:"bytes"`
	Entries   int           `json:"entries"`
	Image     string        `json:"image"`
	Variables int           `json:"variables"`
	Mounts    int           `json:"mounts"`
}
type AppContents struct {
	Source DockerDirectory `json:"source"`
	Apps   []RestoredApp   `json:"apps"`
}

var badArchive = errors.New("Ungültiges oder unvollständiges Appdata-Archiv.")
var restoreName = regexp.MustCompile("^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,62}$")

// The manifest follows the payload. Nothing is published before validating both.
func ReadAppTar(ctx context.Context, r io.Reader, stage *os.File, selected map[string]bool, advance func(int64)) (AppContents, error) {
	var out AppContents
	tr := tar.NewReader(r)
	entries := map[string]*RestoredApp{}
	var manifest struct {
		Version    int
		Source     DockerDirectory
		Containers []struct {
			Plan    di.Plan
			Running bool
			Rule    *di.Rule
		}
	}
	var dirs []tar.Header
	buf := make([]byte, 128<<10)
	for {
		if ctx.Err() != nil {
			return out, ctx.Err()
		}
		h, e := tr.Next()
		if e == io.EOF {
			break
		}
		if e != nil || manifest.Version != 0 {
			return out, badArchive
		}
		if h.Name == "manifest.json" {
			if h.Typeflag != tar.TypeReg || h.Size > 8<<20 {
				return out, badArchive
			}
			data, e := io.ReadAll(tr)
			if e != nil || json.Unmarshal(data, &manifest) != nil || manifest.Version != 1 {
				return out, badArchive
			}
			continue
		}
		rel, ok := strings.CutPrefix(h.Name, "appdata/")
		name, _, _ := strings.Cut(rel, "/")
		if !ok || !relative(rel) || !restoreName.MatchString(name) || h.Typeflag != tar.TypeDir && h.Typeflag != tar.TypeReg || h.Mode < 0 || h.Mode > 0777 || h.Uid < 0 || h.Gid < 0 || h.Uid >= 1<<32-1 || h.Gid >= 1<<32-1 || h.Linkname != "" || h.Size < 0 || h.Size > 1<<52 {
			return out, badArchive
		}
		if rel == name {
			if entries[name] != nil || len(entries) >= 32 || h.Typeflag != tar.TypeDir {
				return out, badArchive
			}
			entries[name] = &RestoredApp{Name: name}
		}
		item := entries[name]
		if item == nil || item.Entries >= 200000 || item.Bytes > 1<<53-h.Size {
			return out, badArchive
		}
		item.Entries++
		item.Bytes += h.Size
		if stage == nil || !selected[name] {
			continue
		}
		h.Name = rel
		if h.Typeflag == tar.TypeDir {
			parent, e := inside(stage, path.Dir(rel), unix.O_DIRECTORY, 0)
			if e != nil {
				return out, badArchive
			}
			e = unix.Mkdirat(int(parent.Fd()), path.Base(rel), 0700)
			parent.Close()
			if e != nil {
				return out, badArchive
			}
			dirs = append(dirs, tar.Header{Name: rel, Mode: h.Mode, Uid: h.Uid, Gid: h.Gid, ModTime: h.ModTime})
		} else {
			if e = restoreFile(stage, h, tr, buf); e != nil {
				return out, e
			}
			advance(h.Size)
		}
	}
	if n, e := io.Copy(io.Discard, r); n != 0 || e != nil {
		return out, badArchive
	}
	if manifest.Version != 1 || len(entries) == 0 || len(entries) != len(manifest.Containers) || !number.MatchString(manifest.Source.ID) || !validDockerPath(manifest.Source.Path) || manifest.Source.Name != "" {
		return out, badArchive
	}
	out.Source = manifest.Source
	for _, c := range manifest.Containers {
		p := c.Plan
		v := entries[p.Name]
		if v == nil {
			return out, badArchive
		}
		v.Migration = migrationInfo(manifest.Source, p, c.Running, c.Rule)
		v.Image = p.Repo + ":" + p.Tag
		v.Variables = len(p.Env)
		v.Mounts = len(p.Mounts)
		out.Apps = append(out.Apps, *v)
		delete(entries, p.Name)
	}
	for i := len(dirs) - 1; i >= 0; i-- {
		h := dirs[i]
		f, e := inside(stage, h.Name, unix.O_DIRECTORY, 0)
		if e != nil {
			return out, changedApp
		}
		e = restoreAttrs(f, &h)
		f.Close()
		if e != nil {
			return out, e
		}
	}
	return out, nil
}

func restoreAttrs(f *os.File, h *tar.Header) error {
	t := unix.Timespec{Sec: h.ModTime.Unix(), Nsec: int64(h.ModTime.Nanosecond())}
	if f.Chown(h.Uid, h.Gid) != nil || f.Chmod(os.FileMode(h.Mode)) != nil || unix.UtimesNanoAt(int(f.Fd()), "", []unix.Timespec{t, t}, unix.AT_EMPTY_PATH) != nil || f.Sync() != nil {
		return changedApp
	}
	return nil
}

func restoreFile(root *os.File, h *tar.Header, r io.Reader, buf []byte) error {
	f, e := inside(root, h.Name, unix.O_RDWR|unix.O_CREAT|unix.O_EXCL, 0600)
	if e != nil {
		return changedApp
	}
	defer f.Close()
	digest := sha256.New()
	if n, e := io.CopyBuffer(io.MultiWriter(f, digest), r, buf); e != nil || n != h.Size || f.Sync() != nil {
		return changedApp
	}
	if _, e = f.Seek(0, 0); e != nil {
		return changedApp
	}
	check := sha256.New()
	if _, e = io.CopyBuffer(check, f, buf); e != nil || !bytes.Equal(digest.Sum(nil), check.Sum(nil)) {
		return changedApp
	}
	return restoreAttrs(f, h)
}

type RestoreDir struct {
	Parent, Stage *os.File
	Path, Keep    string
	Free          int64
	published     map[string][2]uint64
}

func OpenRestoreDir(dest DockerDirectory) (*RestoreDir, error) {
	if !number.MatchString(dest.ID) || !validDockerPath(dest.Path) || dest.Name != "" {
		return nil, invalid
	}
	base, e := SharePath(dest.ID, true)
	if e != nil {
		return nil, e
	}
	f, info, e := dockerDirectoryAt(base, dest.Path)
	if e != nil {
		return nil, e
	}
	var fs unix.Statfs_t
	if !info.Writable || unix.Fstatfs(int(f.Fd()), &fs) != nil {
		f.Close()
		return nil, errors.New("Zielordner nicht beschreibbar.")
	}
	return &RestoreDir{Parent: f, Path: path.Join(base, dest.Path), Free: int64(fs.Bavail) * int64(fs.Bsize)}, nil
}

func (d *RestoreDir) Identity(name string) ([2]uint64, error) {
	var id [2]uint64
	if name != "" && !restoreName.MatchString(name) {
		return id, invalid
	}
	f, e := inside(d.Parent, name, unix.O_DIRECTORY, 0)
	if e == unix.ENOENT {
		return id, nil
	}
	if e != nil {
		return id, errors.New("Ziel ist kein lokaler Ordner.")
	}
	defer f.Close()
	var s unix.Stat_t
	if unix.Fstat(int(f.Fd()), &s) != nil {
		return id, changedApp
	}
	return [2]uint64{s.Dev, s.Ino}, nil
}

func (d *RestoreDir) Begin() error {
	var nonce [8]byte
	if _, e := rand.Read(nonce[:]); e != nil {
		return e
	}
	d.Keep = "Wiederherstellung-" + time.Now().Format("20060102") + "-" + hex.EncodeToString(nonce[:])
	if unix.Mkdirat(int(d.Parent.Fd()), d.Keep, 0700) != nil {
		return changedApp
	}
	f, e := inside(d.Parent, d.Keep, unix.O_DIRECTORY, 0)
	if e != nil {
		return changedApp
	}
	d.Stage = f
	d.published = make(map[string][2]uint64)
	if !d.intact() {
		return changedApp
	}
	return nil
}

// Do not publish from (or clean up) a directory moved during extraction.
func (d *RestoreDir) intact() bool {
	if d.Stage == nil {
		return false
	}
	var st unix.Stat_t
	if unix.Fstat(int(d.Stage.Fd()), &st) != nil || st.Uid != uint32(os.Geteuid()) || st.Mode&0077 != 0 {
		return false
	}
	id, e := d.Identity(d.Keep)
	if e != nil || id != [2]uint64{st.Dev, st.Ino} {
		return false
	}
	if d.Path != "" {
		info, err := os.Stat(d.Path)
		pinned, err2 := d.Parent.Stat()
		if err != nil || err2 != nil || !os.SameFile(info, pinned) {
			return false
		}
	}
	return true
}

func (d *RestoreDir) Close() {
	if d.Stage != nil {
		if d.intact() {
			_ = unix.Unlinkat(int(d.Parent.Fd()), d.Keep, unix.AT_REMOVEDIR)
		}
		d.Stage.Close()
	}
	d.Parent.Close()
}
func (d *RestoreDir) Publish(name string, expected [2]uint64) error {
	id, e := d.Identity(name)
	if e != nil || id != expected {
		return changedApp
	}
	if !d.intact() {
		return changedApp
	}
	staged := RestoreDir{Parent: d.Stage}
	fresh, e := staged.Identity(name)
	if e != nil || fresh == [2]uint64{} {
		return changedApp
	}
	flags := uint(unix.RENAME_NOREPLACE)
	if id != [2]uint64{} {
		flags = unix.RENAME_EXCHANGE
	}
	if unix.Renameat2(int(d.Stage.Fd()), name, int(d.Parent.Fd()), name, flags) != nil {
		return errors.New("Zielordner konnte nicht gewechselt werden.")
	}
	d.published[name] = fresh
	return nil
}

// Both directories must still exist. Only exchange the retained original.
func (d *RestoreDir) Rollback(name string, expected [2]uint64) bool {
	if !restoreName.MatchString(name) || expected == [2]uint64{} {
		return false
	}
	current, e := d.Identity(name)
	if e != nil || current == [2]uint64{} || current != d.published[name] || !d.intact() {
		return false
	}
	old := RestoreDir{Parent: d.Stage}
	id, e := old.Identity(name)
	return e == nil && id == expected && unix.Renameat2(int(d.Stage.Fd()), name, int(d.Parent.Fd()), name, unix.RENAME_EXCHANGE) == nil
}
