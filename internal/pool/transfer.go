package pool

import (
	"bytes"
	"context"
	"crypto/rand"
	"errors"
	"fmt"
	"io"
	"math"
	"os"
	"path"
	"strings"
	"sync"
	"syscall"
	"time"

	"golang.org/x/sys/unix"
)

type CopyRequest struct {
	HoldSource       bool   `json:"holdSource,omitempty"`
	ReserveMiB       int64  `json:"reserveMiB,omitempty"`
	RateMiB          int64  `json:"rateMiB,omitempty"`
	Verify           bool   `json:"verify,omitempty"`
	ExpectedModified string `json:"expectedModified,omitempty"`
	ExpectedSize     int64  `json:"expectedSize,omitempty"`
	Version          string `json:"version,omitempty"`
	Safety           bool   `json:"safety,omitempty"`
	Batch            string `json:"batch,omitempty"`
	FileConflict     string `json:"fileConflict,omitempty"`
	Move             bool   `json:"move,omitempty"`
	Conflict         string `json:"conflict,omitempty"`
	Directory        bool   `json:"directory,omitempty"`
	Source           string `json:"source"`
	Target           string `json:"target"`
	Path             string `json:"path"`
	To               string `json:"to"`
}

func (q CopyRequest) Valid() bool {
	if q.ReserveMiB < 0 || q.ReserveMiB > 1<<30 || q.RateMiB < 0 || q.RateMiB > 4096 || q.ExpectedSize < 0 {
		return false
	}
	if q.HoldSource && (!q.Move || q.Directory || !q.Verify) {
		return false
	}
	if q.RateMiB != 0 && (q.Directory || q.Move && !q.HoldSource || q.ExpectedModified == "") {
		return false
	}
	if q.Version != "" && (!number.MatchString(q.Version) || q.Move) || q.Safety && q.Version == "" {
		return false
	}
	if q.Batch != "" && !jobID.MatchString(q.Batch) {
		return false
	}
	if q.Move && (q.Source == q.Target || q.Conflict == "replace" || len(path.Base(q.Path)) > 242) {
		return false
	}
	if q.Conflict == "merge" {
		if !q.Directory || !FileRule(q.FileConflict, q.Move) || q.Source == q.Target && strings.HasPrefix(q.Path, q.To+"/") {
			return false
		}
	} else if q.FileConflict != "" || q.Conflict != "" && !(q.Directory && (q.Conflict == "keep" || q.Conflict == "skip") || !q.Directory && FileRule(q.Conflict, q.Move)) {
		return false
	}
	if q.Source == q.Target && q.Directory && strings.HasPrefix(q.To, q.Path+"/") {
		return false
	}
	return number.MatchString(q.Source) && number.MatchString(q.Target) && relative(q.Path) && relative(q.To) && q.Path != "" && q.To != "" && (q.Version != "" || q.Source != q.Target || q.Path != q.To || q.Conflict == "keep")
}

type CopyStep struct {
	WaitingRelease bool `json:"waitingRelease,omitempty"`
	Released       bool `json:"released,omitempty"`
	Question       *FileCollision
	Answer         *Resolution
	Prepare        bool
	Session        string
	Ack            bool
	CopyRequest
	Token  string
	Cancel bool
}
type CopyProgress struct {
	Question           *FileCollision
	Omitted            int
	Comparing          bool
	Verifying          bool
	Canceled           bool
	Entries, Completed int
	Skipped            bool
	Destination        string
	Token              string
	Total, Bytes       int64
	Planned, Processed int64
	Done               bool
}

const stepSize = 16 << 20

type transfer struct {
	sync.Mutex
	destination   string
	request       CopyRequest
	src, dir, out *os.File
	original      os.FileInfo
	replace       os.FileInfo
	temp          string
	copied        int64
	timer         *time.Timer
	closed        bool
}

var copies sync.Map

func (t *transfer) matches() bool {
	f, e := inside(t.dir, t.temp, unix.O_PATH, 0)
	if e != nil {
		return false
	}
	defer f.Close()
	a, e := f.Stat()
	if e != nil {
		return false
	}
	b, e := t.out.Stat()
	return e == nil && os.SameFile(a, b) && a.Sys().(*syscall.Stat_t).Nlink == 1 && a.Size() == t.copied
}
func (t *transfer) close() {
	if t.closed {
		return
	}
	t.closed = true
	if t.timer != nil {
		t.timer.Stop()
	}
	if t.out != nil {
		if t.temp != "" && t.matches() {
			_ = unix.Unlinkat(int(t.dir.Fd()), t.temp, 0)
		}
		t.out.Close()
	}
	if t.dir != nil {
		t.dir.Close()
	}
	if t.src != nil {
		t.src.Close()
	}
}
func fits(size int64, st unix.Statfs_t) bool {
	if size < 0 || st.Bsize <= 0 {
		return false
	}
	blocks := uint64(size) / uint64(st.Bsize)
	if size%int64(st.Bsize) != 0 {
		blocks++
	}
	return blocks <= st.Bavail
}
func (q CopyRequest) fitsTarget(size int64, st unix.Statfs_t) bool {
	reserve := q.ReserveMiB << 20
	if size < 0 || reserve < 0 || size > math.MaxInt64-reserve {
		return false
	}
	return fits(size+reserve, st)
}

func (q CopyRequest) BlockSize() int64 {
	if q.RateMiB > 0 {
		return min(stepSize, q.RateMiB<<20)
	}
	return stepSize
}

func beginCopy(q CopyRequest, source, target string) (*transfer, error) {
	return openCopy(q, source, target, nil)
}
func openCopy(q CopyRequest, source, target string, part *partialCopy) (*transfer, error) {
	if !q.Valid() {
		return nil, invalid
	}
	a, e := os.Open(source)
	if e != nil {
		return nil, e
	}
	defer a.Close()
	b, e := os.Open(target)
	if e != nil {
		return nil, e
	}
	defer b.Close()
	t := &transfer{request: q}
	ok := false
	defer func() {
		if !ok {
			t.close()
		}
	}()
	probe, e := inside(a, q.Path, unix.O_PATH, 0)
	if e != nil {
		return nil, e
	}
	defer probe.Close()
	info, e := probe.Stat()
	if e != nil || !info.Mode().IsRegular() {
		return nil, errors.New("Nur einzelne Dateien können im Hintergrund kopiert werden.")
	}
	t.src, e = inside(a, q.Path, unix.O_RDONLY, 0)
	if e != nil {
		return nil, e
	}
	t.original, e = t.src.Stat()
	if e != nil || !os.SameFile(info, t.original) {
		return nil, invalid
	}
	if q.ExpectedModified != "" {
		expected, err := time.Parse(time.RFC3339Nano, q.ExpectedModified)
		if err != nil || !expected.Equal(t.original.ModTime()) || q.ExpectedSize != t.original.Size() {
			return nil, errors.New("Quelldatei geändert. Bitte neu auswählen.")
		}
	}
	t.dir, e = inside(b, path.Dir(q.To), unix.O_DIRECTORY, 0)
	if e != nil {
		return nil, e
	}
	if f, e := inside(t.dir, path.Base(q.To), unix.O_PATH, 0); e == nil {
		info, err := f.Stat()
		f.Close()
		if err != nil {
			return nil, err
		}
		switch q.Conflict {
		case "skip":
			if part != nil {
				return nil, changedCopy
			}
			return nil, skipped
		case "keep":
		case "replace":
			if !info.Mode().IsRegular() || os.SameFile(info, t.original) {
				return nil, invalid
			}
			t.replace = info
		default:
			return nil, errors.New("Zieldatei bereits vorhanden.")
		}
	} else if !errors.Is(e, unix.ENOENT) {
		return nil, e
	}
	var st unix.Statfs_t
	if e = unix.Fstatfs(int(t.dir.Fd()), &st); e != nil {
		return nil, e
	}
	if part != nil {
		if !q.fitsTarget(t.original.Size()-part.Output.Size, st) {
			return nil, errors.New("Zu wenig Speicherplatz am Ziel.")
		}
		if e = t.reopen(part); e != nil {
			return nil, e
		}
		ok = true
		return t, nil
	}
	if !q.fitsTarget(t.original.Size(), st) {
		return nil, errors.New("Zu wenig Speicherplatz am Ziel.")
	}
	t.temp = fmt.Sprintf(".nx-upload-%x", rand.Text())
	t.out, e = inside(t.dir, t.temp, unix.O_RDWR|unix.O_CREAT|unix.O_EXCL, 0600)
	if e != nil {
		return nil, e
	}
	ok = true
	return t, nil
}
func (t *transfer) sameRoots(src, dst string) bool {
	for _, x := range []struct {
		root, name string
		held       *os.File
	}{{src, t.request.Path, t.src}, {dst, path.Dir(t.request.To), t.dir}} {
		f, e := os.Open(x.root)
		if e != nil {
			return false
		}
		check, e := inside(f, x.name, unix.O_PATH, 0)
		f.Close()
		if e != nil {
			return false
		}
		cur, e := check.Stat()
		check.Close()
		if e != nil {
			return false
		}
		old, e := x.held.Stat()
		if e != nil || !os.SameFile(old, cur) {
			return false
		}
	}
	return true
}

// Check only the current block. Resuming requires the same source and partial-file stamps.
func verifyBlock(ctx context.Context, src, dst io.ReaderAt, offset, n int64) error {
	a, b := make([]byte, 128<<10), make([]byte, 128<<10)
	for n > 0 {
		if err := ctx.Err(); err != nil {
			return err
		}
		size := min(n, int64(len(a)))
		if _, err := src.ReadAt(a[:size], offset); err != nil {
			return err
		}
		if _, err := dst.ReadAt(b[:size], offset); err != nil {
			return err
		}
		if !bytes.Equal(a[:size], b[:size]) {
			return errors.New("Kopie stimmt nicht mit der Quelle überein.")
		}
		offset += size
		n -= size
	}
	return nil
}

func (t *transfer) advance(ctx context.Context, block int64, owner func(*os.File) error) (CopyProgress, error) {
	p := CopyProgress{Total: t.original.Size(), Bytes: t.copied}
	if ctx.Err() != nil {
		return p, ctx.Err()
	}
	n, e := io.CopyN(t.out, t.src, min(block, p.Total-t.copied))
	t.copied += n
	p.Bytes = t.copied
	if e != nil {
		return p, e
	}
	if t.request.Verify {
		if e = t.out.Sync(); e != nil {
			return p, e
		}
		if e = verifyBlock(ctx, t.src, t.out, t.copied-n, n); e != nil {
			return p, e
		}
	}
	cur, e := t.src.Stat()
	if e != nil || cur.Size() != p.Total || !cur.ModTime().Equal(t.original.ModTime()) || cur.Sys().(*syscall.Stat_t).Ctim != t.original.Sys().(*syscall.Stat_t).Ctim {
		return p, errors.New("Quelle wurde während der Kopie verändert.")
	}
	if p.Bytes < p.Total {
		return p, nil
	}
	if e = t.out.Sync(); e != nil {
		return p, e
	}
	if e = owner(t.out); e != nil {
		return p, e
	}
	if !t.matches() || ctx.Err() != nil {
		return p, invalid
	}
	if e = t.publish(); errors.Is(e, skipped) {
		p.Skipped = true
	} else if e != nil {
		return p, e
	}
	p.Destination = t.destination
	p.Done = true
	return p, nil
}
func transferRoots(ctx context.Context, q CopyRequest) (string, string, error) {
	list, e := folders()
	if e != nil {
		return "", "", e
	}
	var src, dst string
	for _, f := range list {
		if f.ID != q.Source && f.ID != q.Target {
			continue
		}
		if !strings.Contains(f.Dataset, "/") || !validDataset(strings.SplitN(f.Dataset, "/", 2)[0], f.Dataset) || zID(ctx, run, "zfs", f.Dataset) != f.ID {
			return "", "", invalid
		}
		if f.ID == q.Source {
			src = f.Path
		}
		if f.ID == q.Target {
			dst = f.Path
		}
	}
	if src == "" || dst == "" {
		return "", "", errors.New("Quelle oder Ziel nicht eingehängt.")
	}
	return src, dst, nil
}

// The privileged broker holds the descriptors. Each bounded step requires a new authorized request.
func Transfer(ctx context.Context, q CopyStep) (CopyProgress, error) {
	var p CopyProgress
	if !q.Valid() {
		return p, invalid
	}
	if (q.Version != "" || q.Move || q.Advanced()) && q.Session == "" {
		return p, invalid
	}
	if q.Session != "" {
		return savedTransfer(ctx, q)
	}
	var t *transfer
	if q.Token == "" {
		if q.Cancel {
			return p, invalid
		}
		done, e := exclusive()
		if e != nil {
			return p, e
		}
		defer done()
		src, dst, e := transferRoots(ctx, q.CopyRequest)
		if e != nil {
			return p, e
		}
		if q.Directory {
			root, err := os.Open(src)
			if err != nil {
				return p, err
			}
			defer root.Close()
			dir, err := inside(root, q.Path, unix.O_DIRECTORY, 0)
			if err != nil {
				return p, err
			}
			dir.Close()
			return copyDirectory(dst, q.CopyRequest)
		}
		t, e = beginCopy(q.CopyRequest, src, dst)
		if errors.Is(e, skipped) {
			return CopyProgress{Skipped: true, Done: true}, nil
		}
		if e != nil {
			return p, e
		}
		q.Token = rand.Text()
		copies.Store(q.Token, t)
	} else {
		v, ok := copies.Load(q.Token)
		if !ok {
			return p, errors.New("Kopierauftrag abgelaufen.")
		}
		t = v.(*transfer)
	}
	t.Lock()
	defer t.Unlock()
	if t.closed || t.request != q.CopyRequest {
		return p, invalid
	}
	finish := func() { copies.Delete(q.Token); t.close() }
	if q.Cancel {
		finish()
		return p, nil
	}
	if t.timer == nil {
		t.timer = time.AfterFunc(90*time.Second, func() { t.Lock(); defer t.Unlock(); finish() })
	} else {
		t.timer.Reset(90 * time.Second)
		src, dst, e := transferRoots(ctx, q.CopyRequest)
		if e != nil {
			finish()
			return p, e
		}
		if !t.sameRoots(src, dst) {
			finish()
			return p, errors.New("Quelle oder Ziel wurde verschoben.")
		}
	}
	p, e := t.advance(ctx, stepSize, own)
	if e != nil || p.Done {
		finish()
	} else {
		p.Token = q.Token
	}
	return p, e
}
