package pool

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path"
	"regexp"
	"strings"
	"syscall"

	"golang.org/x/sys/unix"
)

var changedCopy = errors.New("Quelle, Ziel oder Teildatei wurde verändert.")
var sessionName = regexp.MustCompile("^[a-zA-Z0-9]{26,64}$")

type stamp struct {
	Inode                   uint64
	Size, Modified, Changed int64
}

func signature(f os.FileInfo) stamp {
	if f == nil {
		return stamp{}
	}
	st := f.Sys().(*syscall.Stat_t)
	return stamp{st.Ino, f.Size(), f.ModTime().UnixNano(), st.Ctim.Nano()}
}

type partialCopy struct {
	Temp, To                string
	Parent                  uint64
	Source, Output, Replace stamp
}

func (t *transfer) snapshot() (*partialCopy, error) {
	parent, e := t.dir.Stat()
	if e != nil {
		return nil, e
	}
	out, e := t.out.Stat()
	if e != nil {
		return nil, e
	}
	if !t.matches() {
		return nil, changedCopy
	}
	return &partialCopy{t.temp, t.request.To, signature(parent).Inode, signature(t.original), signature(out), signature(t.replace)}, nil
}
func (p *partialCopy) open(dir *os.File, flags int) (*os.File, error) {
	info, e := dir.Stat()
	if e != nil || signature(info).Inode != p.Parent || !strings.HasPrefix(p.Temp, ".nx-upload-") || path.Base(p.Temp) != p.Temp {
		return nil, changedCopy
	}
	f, e := inside(dir, p.Temp, flags, 0)
	if e != nil {
		return nil, e
	}
	info, e = f.Stat()
	if e != nil || !info.Mode().IsRegular() || signature(info).Inode != p.Output.Inode || info.Sys().(*syscall.Stat_t).Nlink != 1 || int(info.Sys().(*syscall.Stat_t).Uid) != os.Geteuid() {
		f.Close()
		return nil, changedCopy
	}
	return f, nil
}
func (t *transfer) reopen(p *partialCopy) error {
	if p.To != t.request.To || signature(t.original) != p.Source || signature(t.replace) != p.Replace {
		return changedCopy
	}
	f, e := p.open(t.dir, unix.O_RDWR|unix.O_APPEND)
	if e != nil {
		return e
	}
	t.out = f
	info, e := f.Stat()
	if e != nil || signature(info) != p.Output || info.Size() > p.Source.Size {
		return changedCopy
	}
	t.copied = info.Size()
	if _, e = t.src.Seek(t.copied, 0); e != nil {
		return e
	}
	t.temp = p.Temp
	return nil
}
func (p *partialCopy) discard(dst string) error {
	root, e := os.Open(dst)
	if e != nil {
		return e
	}
	defer root.Close()
	dir, e := inside(root, path.Dir(p.To), unix.O_DIRECTORY, 0)
	if e != nil {
		return e
	}
	defer dir.Close()
	f, e := p.open(dir, unix.O_PATH)
	if errors.Is(e, unix.ENOENT) {
		return nil
	}
	if e != nil {
		return e
	}
	defer f.Close()
	return unix.Unlinkat(int(dir.Fd()), p.Temp, 0)
}

type copyItemRef struct {
	Rel string
	Dir bool
}
type checkpoint struct {
	Rule, ActiveRule           string
	Renamed                    map[string]string
	CompareOffset              int64
	CompareKey                 string
	MoveRoot                   *stamp
	SourceDigest, TargetDigest string
	Request                    CopyRequest
	Part                       *partialCopy
	Progress                   CopyProgress
	Offset                     int64
	Pending                    bool
}

// Save the tree once, before creating the destination. Offset points to the
// opening bracket or the comma immediately before the next JSON element.
func (c *checkpoint) plan(ctx context.Context, src, file string) error {
	items := []copyItemRef{{"", true}}
	for i := 0; i < len(items); i++ {
		if !items[i].Dir {
			continue
		}
		if ctx.Err() != nil {
			return ctx.Err()
		}
		v, e := filesAt(ctx, src, FileRequest{Op: "tree", Path: path.Join(c.Request.Path, items[i].Rel)})
		if e != nil {
			return e
		}
		for _, f := range v.([]Entry) {
			rel := path.Join(items[i].Rel, f.Name)
			if len(items) >= 50000 || strings.Count(rel, "/") >= 48 || path.Base(f.Name) != f.Name || !relative(f.Name) || !relative(path.Join(c.Request.Path, rel)) {
				return errors.New("Ordner zu groß oder ungültiger Eintrag.")
			}
			if !f.Directory && f.Size > 0 {
				c.Progress.Planned += f.Size
			}
			items = append(items, copyItemRef{rel, f.Directory})
		}
	}
	c.Progress.Entries = len(items)
	return save(file, items)
}
func (c *checkpoint) next(file string) (CopyRequest, int64, error) {
	q := c.Request
	if !q.Directory {
		return q, 0, nil
	}
	f, e := os.Open(path.Join(stateDir, file))
	if e != nil {
		return q, 0, e
	}
	defer f.Close()
	pos := c.Offset + 1
	if _, e = f.Seek(pos, 0); e != nil {
		return q, 0, e
	}
	dec := json.NewDecoder(f)
	var item copyItemRef
	if e = dec.Decode(&item); e != nil {
		return q, 0, e
	}
	if c.Progress.Completed > 0 {
		if c.Progress.Destination == "" || item.Rel == "" {
			return q, 0, invalid
		}
		q.Move = false // Only the root is sent to the source trash.
		q.Path = path.Join(q.Path, item.Rel)
		q.To = path.Join(c.Progress.Destination, item.Rel)
		q.Directory = item.Dir
		q.FileConflict = ""
		q.Conflict = ""
		if c.Request.Conflict == "merge" {
			if q.Directory {
				q.Conflict = "merge"
				q.FileConflict = c.Request.FileConflict
			} else {
				q.Conflict = c.Request.FileConflict
			}
		}
	}
	if !q.Valid() {
		return q, 0, invalid
	}
	return q, pos + dec.InputOffset(), nil
}

// Concurrent copies take turns at block boundaries instead of treating
// another copy's storage lock as an unavailable destination.
var copyGate = make(chan struct{}, 1)

func savedTransfer(ctx context.Context, q CopyStep) (CopyProgress, error) {
	select {
	case copyGate <- struct{}{}:
		defer func() { <-copyGate }()
	case <-ctx.Done():
		return CopyProgress{}, ctx.Err()
	}
	release, e := exclusive()
	if e != nil {
		return CopyProgress{}, e
	}
	defer release()
	if q.Version == "" || q.Cancel || q.Ack {
		return checkpointStep(ctx, q, q.BlockSize(), own, transferRoots)
	}
	return versionTransfer(ctx, q)
}

type rootsFunc func(context.Context, CopyRequest) (string, string, error)

func checkpointStep(ctx context.Context, q CopyStep, block int64, owner func(*os.File) error, roots rootsFunc) (CopyProgress, error) {
	var zero CopyProgress
	if !q.Valid() || !sessionName.MatchString(q.Session) || q.Token != "" {
		return zero, invalid
	}
	name := "copy-" + q.Session
	file := path.Join(stateDir, name)
	tree := name + ".tree"
	c := checkpoint{Request: q.CopyRequest}
	data, e := os.ReadFile(file)
	fresh := errors.Is(e, os.ErrNotExist)
	if !fresh {
		if e != nil || json.Unmarshal(data, &c) != nil || c.Request != q.CopyRequest {
			return zero, invalid
		}
	}
	if q.Ack {
		if !c.Progress.Done {
			return zero, invalid
		}
		if c.Request.Directory {
			if e = os.Remove(path.Join(stateDir, tree)); e != nil && !errors.Is(e, os.ErrNotExist) {
				return zero, e
			}
		}
		return c.Progress, os.Remove(file)
	}
	if c.Progress.Done {
		return c.Progress, nil
	}
	if q.Cancel {
		if c.Part != nil {
			target := c.Request
			target.Source = target.Target
			target.Version = ""
			target.Safety = false
			_, dst, e := roots(ctx, target)
			if e != nil {
				return zero, e
			}
			if e = c.Part.discard(dst); e != nil {
				return zero, e
			}
		}
		c.Part = nil
		c.Progress.Done = true
		c.Progress.Canceled = true
		return c.Progress, save(name, c)
	}
	if fresh && !q.Prepare {
		return zero, errors.New("Kopierstand fehlt. Ziel prüfen.")
	}
	if c.Pending {
		return zero, errors.New("Abschluss unterbrochen. Ziel prüfen und Auftrag abbrechen.")
	}
	src, dst, e := roots(ctx, c.Request)
	if e != nil {
		return zero, e
	}
	if fresh {
		if q.Directory {
			if e = c.plan(ctx, src, tree); e != nil {
				return zero, e
			}
		}
		if q.Move {
			c.SourceDigest, e = c.inventory(ctx, src, q.Path, tree)
			if e != nil {
				return zero, e
			}
		}
		if e = save(name, c); e != nil {
			return zero, e
		}
	}
	if q.Prepare {
		return c.Progress, nil
	}
	if c.Progress.Verifying {
		if q.HoldSource && !q.Released {
			return c.Progress, nil
		}
		return c.verifyMove(ctx, src, dst, name, tree, block)
	}
	req, next, e := c.next(tree)
	if e != nil {
		return zero, e
	}
	var p CopyProgress
	var decision *decisionState
	if !req.Directory && q.Advanced() {
		var wait *CopyProgress
		decision, wait, e = c.decide(ctx, q, &req, src, dst, block)
		if e != nil {
			return zero, e
		}
		if wait != nil {
			return *wait, save(name, c)
		}
	}
	if req.Directory {
		c.Pending = true
		if e = save(name, c); e != nil {
			return zero, e
		}
		p, e = copyDirectory(dst, req)
		if e != nil {
			return zero, e
		}
	} else {
		var t *transfer
		var err error
		if decision != nil && decision.skip {
			err = skipped
		} else {
			t, err = openCopy(req, src, dst, c.Part)
		}
		if err == nil && decision != nil && decision.replace && (signature(t.original) != decision.source || signature(t.replace) != decision.target) {
			t.close()
			return zero, changedCopy
		}
		if errors.Is(err, skipped) {
			p = CopyProgress{Skipped: true, Done: true}
		} else {
			if err != nil {
				return zero, err
			}
			defer t.close()
			if c.Part == nil {
				c.Part, e = t.snapshot()
				if e != nil {
					return zero, e
				}
				if e = save(name, c); e != nil {
					return zero, e
				}
			}
			// A failed or interrupted final rename must never create a second copy.
			if t.original.Size()-t.copied <= block {
				c.Pending = true
				if e = save(name, c); e != nil {
					t.temp = ""
					return zero, e
				}
			}
			previous := t.copied
			p, e = t.advance(ctx, block, owner)
			if e == nil && q.Directory {
				c.Progress.Processed += p.Bytes - previous
			}
			if e != nil {
				// Before publication the private partial must remain owned by the broker.
				if t.temp != "" && t.matches() {
					_ = t.out.Chown(os.Geteuid(), os.Getegid())
				}
				t.temp = ""
				return zero, e
			}
			if !p.Done {
				defer func() { t.temp = "" }()
				if e = t.out.Sync(); e != nil {
					return zero, e
				}
				c.Part, e = t.snapshot()
				if e != nil {
					return zero, e
				}
			}
		}
	}
	c.Pending = false
	if p.Done {
		c.ActiveRule = ""
		c.CompareKey = ""
		c.CompareOffset = 0
		if q.Directory && p.Skipped && c.Progress.Completed > 0 {
			if decision == nil || !decision.identical {
				c.Progress.Omitted++
			}
			p.Skipped = false
		}
		if q.Move && q.Conflict == "merge" && !req.Directory && p.Destination != "" && p.Destination != req.To {
			if c.Renamed == nil {
				c.Renamed = map[string]string{}
			}
			c.Renamed[req.To] = p.Destination
		}
	}
	if !q.Directory {
		c.Progress = p
	} else {
		if c.Progress.Completed == 0 {
			c.Progress.Destination = p.Destination
			c.Progress.Skipped = p.Skipped
		}
		if p.Done {
			c.Progress.Completed++
			c.Offset = next
		}
		c.Progress.Bytes, c.Progress.Total = p.Bytes, p.Total
		c.Progress.Done = p.Skipped || c.Progress.Completed == c.Progress.Entries
	}
	if p.Done {
		c.Part = nil
	}
	if q.Move && c.Progress.Done && !c.Progress.Skipped && c.Progress.Omitted == 0 {
		if !q.Directory {
			c.Progress.Planned = c.Progress.Total
		}
		c.Progress.Processed = 0
		c.Progress.Verifying = true
		c.Progress.Done = false
		c.Progress.Completed = 0
		c.Progress.Bytes, c.Progress.Total = 0, 0
		c.Offset = 0
		if !q.Directory {
			c.Progress.Entries = 1
		}
	}
	return c.Progress, save(name, c)
}
