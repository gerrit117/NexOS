package pool

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"golang.org/x/sys/unix"
)

type Version struct {
	ID      string    `json:"id"`
	Name    string    `json:"name"`
	Created time.Time `json:"created"`
}

func versionFolder(ctx context.Context, list []Folder, id string) (Folder, error) {
	for _, f := range list {
		if f.ID != id {
			continue
		}
		name, _, ok := strings.Cut(f.Dataset, "/")
		if !ok || !validDataset(name, f.Dataset) || !number.MatchString(id) || zID(ctx, run, "zfs", f.Dataset) != id {
			return Folder{}, invalid
		}
		return f, nil
	}
	return Folder{}, errors.New("Freigabe nicht eingebunden.")
}

func parseVersions(dataset, raw string) ([]Version, error) {
	out := []Version{}
	for _, line := range strings.Split(strings.TrimSuffix(raw, "\n"), "\n") {
		if line == "" {
			continue
		}
		fields := strings.Split(line, "\t")
		if len(fields) != 3 {
			return nil, invalid
		}
		ds, name, ok := strings.Cut(fields[0], "@")
		if !ok || ds != dataset {
			continue
		}
		created, e := strconv.ParseInt(fields[2], 10, 64)
		if e != nil || created < 0 || !number.MatchString(fields[1]) || name == "" || strings.ContainsAny(name, "/@\x00\r\n") {
			return nil, invalid
		}
		out = append(out, Version{fields[1], name, time.Unix(created, 0).UTC()})
	}
	return out, nil
}
func versions(ctx context.Context, f Folder) ([]Version, error) {
	raw, e := run(ctx, nil, "zfs", "list", "-Hp", "-d", "1", "-t", "snapshot", "-S", "createtxg", "-o", "name,guid,creation", f.Dataset)
	if e != nil {
		return nil, failure("Snapshots laden")
	}
	return parseVersions(f.Dataset, raw)
}

// Only the GUID comes from the client. Never expose the snapshot namespace as a writable share.
func mountVersion(ctx context.Context, f Folder, id string) (string, func() error, error) {
	rows, e := versions(ctx, f)
	if e != nil {
		return "", nil, e
	}
	var full string
	for _, row := range rows {
		if row.ID == id {
			full = f.Dataset + "@" + row.Name
			break
		}
	}
	if full == "" {
		return "", nil, errors.New("Snapshot nicht mehr verfügbar.")
	}
	root, e := os.MkdirTemp(stateDir, ".version-")
	if e != nil {
		return "", nil, e
	}
	release := func() error {
		if mounted(full, root) {
			if unix.Unmount(root, unix.UMOUNT_NOFOLLOW) != nil {
				return failure("Snapshot aushängen")
			}
		}
		return os.Remove(root)
	}
	// Finish mount and cleanup even if the request disconnects.
	limit, cancel := context.WithTimeout(context.WithoutCancel(ctx), 25*time.Second)
	defer cancel()
	_, e = run(limit, nil, "mount.zfs", "-o", "ro,nodev,nosuid,noexec", full, root)
	var st unix.Statfs_t
	if e != nil || !mounted(full, root) || unix.Statfs(root, &st) != nil || st.Flags&unix.ST_RDONLY == 0 || zID(limit, run, "zfs", full) != id {
		return "", nil, errors.Join(failure("Snapshot schreibgeschützt öffnen"), release())
	}
	return root, release, nil
}

func versionFiles(ctx context.Context, list []Folder, q FileRequest) (result any, err error) {
	f, e := versionFolder(ctx, list, q.ID)
	if e != nil {
		return nil, e
	}
	if q.Op == "versions" {
		return versions(ctx, f)
	}
	if q.Op != "list" && q.Op != "read" || !relative(q.Path) {
		return nil, invalid
	}
	root, release, e := mountVersion(ctx, f, q.Version)
	if e != nil {
		return nil, e
	}
	defer func() { err = errors.Join(err, release()) }()
	return filesAt(ctx, root, FileRequest{Op: q.Op, Path: q.Path, Offset: q.Offset})
}

func versionTransfer(ctx context.Context, q CopyStep) (p CopyProgress, err error) {
	if !sessionName.MatchString(q.Session) || q.Move {
		return p, invalid
	}
	var cleanup func() error
	defer func() {
		if cleanup != nil {
			err = errors.Join(err, cleanup())
		}
	}()
	roots := func(ctx context.Context, req CopyRequest) (string, string, error) {
		_, dst, e := transferRoots(ctx, req)
		if e != nil {
			return "", "", e
		}
		list, e := folders()
		if e != nil {
			return "", "", e
		}
		f, e := versionFolder(ctx, list, req.Source)
		if e != nil {
			return "", "", e
		}
		src, release, e := mountVersion(ctx, f, req.Version)
		if e != nil {
			return "", "", e
		}
		cleanup = release
		if req.Safety && q.Prepare {
			if _, e = os.Stat(filepath.Join(stateDir, "copy-"+q.Session)); os.IsNotExist(e) {
				target, e := versionFolder(ctx, list, req.Target)
				if e != nil {
					return "", "", e
				}
				if _, e = run(ctx, nil, "zfs", "snapshot", target.Dataset+"@vor-restore-"+q.Session); e != nil {
					return "", "", failure("Sicherheits-Snapshot")
				}
			} else if e != nil {
				return "", "", e
			}
		}
		return src, dst, nil
	}
	return checkpointStep(ctx, q, stepSize, own, roots)
}
