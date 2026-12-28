package pool

import (
	"archive/tar"
	"context"
	"errors"
	"os"
	"path"
	"slices"
	"time"

	"golang.org/x/sys/unix"
)

type AppBackup struct {
	Source     DockerDirectory `json:"source"`
	Names      []string        `json:"names"`
	Target     string          `json:"target"`
	Initialize bool            `json:"initialize"`
	Confirm    string          `json:"confirm,omitempty"`
	Password   string          `json:"password,omitempty"`
}

func (q AppBackup) Valid() bool {
	if len(q.Names) == 0 || len(q.Names) > 32 || q.Target == "" || !number.MatchString(q.Source.ID) || !validDockerPath(q.Source.Path) || q.Source.Name != "" {
		return false
	}
	seen := map[string]bool{}
	for _, name := range q.Names {
		if seen[name] || name == "" || path.Base(name) != name || !validDockerPath(name) || !validDockerPath(path.Join(q.Source.Path, name)) {
			return false
		}
		seen[name] = true
	}
	return true
}

func LockAppBackup(q AppBackup) (func(), error) {
	if !q.Valid() {
		return nil, invalid
	}
	done, e := exclusive()
	if e != nil {
		return nil, e
	}
	nas, e := readNAS()
	_, nfs := nas.NFS.Rules[q.Source.ID]
	if e != nil || nfs || nas.Rules[q.Source.ID].SMB {
		done()
		return nil, errors.New("Freigabe zuerst für SMB und NFS schließen.")
	}
	return done, nil
}

// Stream one stopped application's files from a pinned, validated share.
func ArchiveApp(ctx context.Context, source DockerDirectory, name string, tw *tar.Writer, advance func(int64)) (AppEstimate, error) {
	var sum AppEstimate
	if name == "" || path.Base(name) != name || !validDockerPath(name) || !validDockerPath(source.Path) {
		return sum, invalid
	}
	p, e := SharePath(source.ID, true)
	if e != nil {
		return sum, e
	}
	dir, _, e := dockerDirectoryAt(p, path.Join(source.Path, name))
	if e != nil {
		return sum, e
	}
	defer dir.Close()
	return archiveFolder(ctx, dir, name, tw, advance)
}

func archiveFolder(ctx context.Context, dir *os.File, name string, tw *tar.Writer, advance func(int64)) (AppEstimate, error) {
	items, total, e := appWalk(ctx, dir)
	sum := AppEstimate{Bytes: total, Files: len(items)}
	if e != nil || tw == nil {
		return sum, e
	}
	buf := make([]byte, 128*1024)
	for _, item := range items {
		h := tar.Header{Name: path.Join("appdata", name, item.Path), Mode: int64(item.Mode & 0777), Uid: int(item.UID), Gid: int(item.GID), ModTime: time.Unix(item.Modified.Sec, item.Modified.Nsec), Size: item.Size, Typeflag: tar.TypeReg, Format: tar.FormatPAX}
		if item.Mode&unix.S_IFMT == unix.S_IFDIR {
			h.Typeflag = tar.TypeDir
		}
		if e = tw.WriteHeader(&h); e != nil {
			return sum, e
		}
		if h.Typeflag == tar.TypeReg {
			if _, e = appHash(ctx, dir, item, tw, buf, advance); e != nil {
				return sum, e
			}
		}
	}
	after, _, e := appWalk(ctx, dir)
	if e != nil || !slices.Equal(items, after) {
		return sum, changedApp
	}
	return sum, nil
}
