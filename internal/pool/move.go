package pool

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"os"
	"path"

	"golang.org/x/sys/unix"
)

var differentBytes = errors.New("Dateiinhalte weichen ab.")
var moveChanged = errors.New("Quelle oder Ziel geändert. Verschieben gestoppt.")

// Bind verification to the exact names and metadata of the planned tree.
// Counting all children rejects additions, including hidden or unsupported files.
func (c *checkpoint) inventory(ctx context.Context, root, base, tree string) (string, error) {
	return c.scanInventory(ctx, root, base, tree, false)
}
func (c *checkpoint) scanInventory(ctx context.Context, root, base, tree string, target bool) (string, error) {
	if base == "" || !relative(base) {
		return "", invalid
	}
	mergedTarget := target && c.Request.Conflict == "merge"
	dir, e := os.Open(root)
	if e != nil {
		return "", e
	}
	defer dir.Close()
	items := []copyItemRef{{"", false}}
	if c.Request.Directory {
		data, e := os.ReadFile(path.Join(stateDir, tree))
		if e != nil || json.Unmarshal(data, &items) != nil || len(items) != c.Progress.Entries {
			return "", invalid
		}
	}
	sum := sha256.New()
	enc := json.NewEncoder(sum)
	count := 1
	for _, item := range items {
		if ctx.Err() != nil {
			return "", ctx.Err()
		}
		name := path.Join(base, item.Rel)
		if mergedTarget && c.Renamed[name] != "" {
			name = c.Renamed[name]
		}
		if !relative(name) {
			return "", invalid
		}
		flags := unix.O_PATH
		if item.Dir {
			flags = unix.O_DIRECTORY
		}
		f, e := inside(dir, name, flags, 0)
		if e != nil {
			return "", moveChanged
		}
		info, e := f.Stat()
		if e != nil || info.IsDir() != item.Dir || !item.Dir && !info.Mode().IsRegular() {
			f.Close()
			return "", moveChanged
		}
		if item.Dir && !mergedTarget {
			names, err := f.Readdirnames(10001)
			if (err != nil && err != io.EOF) || len(names) > 10000 {
				f.Close()
				return "", moveChanged
			}
			count += len(names)
		}
		f.Close()
		if e = enc.Encode(name); e != nil {
			return "", e
		}
		sig := signature(info)
		if c.MoveRoot == nil && item.Rel == "" && base == c.Request.Path {
			c.MoveRoot = &sig
		}
		if e = enc.Encode(sig); e != nil {
			return "", e
		}
	}
	if !mergedTarget && count != len(items) {
		return "", moveChanged
	}
	return hex.EncodeToString(sum.Sum(nil)), nil
}

func readMoveFile(root, name string) (*os.File, int64, error) {
	base, e := os.Open(root)
	if e != nil {
		return nil, 0, e
	}
	defer base.Close()
	probe, e := inside(base, name, unix.O_PATH, 0)
	if e != nil {
		return nil, 0, e
	}
	defer probe.Close()
	info, e := probe.Stat()
	if e != nil || !info.Mode().IsRegular() {
		return nil, 0, moveChanged
	}
	f, e := inside(base, name, unix.O_RDONLY, 0)
	if e != nil {
		return nil, 0, e
	}
	current, e := f.Stat()
	if e != nil || !os.SameFile(info, current) {
		f.Close()
		return nil, 0, moveChanged
	}
	return f, info.Size(), nil
}

// Re-read from both datasets. A persisted offset is valid only while both
// inventories still match at the final check. No source entry is removed early.
func compareMoveBlock(ctx context.Context, src, dst string, q CopyRequest, offset, block int64) (int64, int64, error) {
	a, size, e := readMoveFile(src, q.Path)
	if e != nil {
		return 0, 0, e
	}
	defer a.Close()
	b, total, e := readMoveFile(dst, q.To)
	if e != nil {
		return 0, 0, e
	}
	defer b.Close()
	if size != total || offset < 0 || offset > size {
		return 0, 0, moveChanged
	}
	end := offset + min(block, size-offset)
	var x, y [65536]byte
	for offset < end {
		if ctx.Err() != nil {
			return 0, 0, ctx.Err()
		}
		n := min(int64(len(x)), end-offset)
		if _, e = a.ReadAt(x[:n], offset); e != nil {
			return 0, 0, e
		}
		if _, e = b.ReadAt(y[:n], offset); e != nil {
			return 0, 0, e
		}
		if !bytes.Equal(x[:n], y[:n]) {
			return 0, 0, differentBytes
		}
		offset += n
	}
	return offset, size, nil
}

func (c *checkpoint) verifyMove(ctx context.Context, src, dst, name, tree string, block int64) (CopyProgress, error) {
	p := &c.Progress
	var e error
	if c.TargetDigest == "" {
		c.TargetDigest, e = c.scanInventory(ctx, dst, p.Destination, tree, true)
		if e != nil {
			return *p, e
		}
	}
	if p.Completed < p.Entries {
		q, next, e := c.next(tree)
		if e != nil {
			return *p, e
		}
		if c.Renamed[q.To] != "" {
			q.To = c.Renamed[q.To]
		}
		if !c.Request.Directory {
			q.To = p.Destination
		}
		if !q.Directory {
			previous := p.Bytes
			p.Bytes, p.Total, e = compareMoveBlock(ctx, src, dst, q, p.Bytes, block)
			if e == nil {
				p.Processed += p.Bytes - previous
			}
			if e != nil {
				return *p, e
			}
		}
		if p.Bytes == p.Total {
			p.Completed++
			c.Offset = next
			p.Bytes, p.Total = 0, 0
		}
		return *p, save(name, c)
	}
	// Recheck the whole tree even when resuming immediately before commit.
	target, e := c.scanInventory(ctx, dst, p.Destination, tree, true)
	if e != nil || target != c.TargetDigest {
		return *p, moveChanged
	}
	source, e := c.inventory(ctx, src, c.Request.Path, tree)
	if e != nil || source != c.SourceDigest || c.MoveRoot == nil {
		return *p, moveChanged
	}
	if ctx.Err() != nil {
		return *p, ctx.Err()
	}
	c.Pending = true
	if e = save(name, c); e != nil {
		return *p, e
	}
	if _, e = filesAtChecked(ctx, src, FileRequest{Op: "trash", Path: c.Request.Path, ID: c.Request.Source}, c.MoveRoot); e != nil {
		return *p, e
	}
	c.Pending = false
	p.Done = true
	p.Verifying = false
	return *p, save(name, c)
}
