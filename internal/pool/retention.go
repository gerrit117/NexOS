package pool

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"syscall"
	"time"

	"golang.org/x/sys/unix"
)

// Only opt-in moves into this share's private trash are eligible. No scan
// infers deletion dates from file timestamps or a user-supplied filename.
type trashRecord struct {
	At     int64
	Digest [32]byte
}
type trashPlan struct {
	Days    int
	Entries map[string]trashRecord
}

var binName = regexp.MustCompile("^[0-9a-f]{12}-.+$")

func validDays(n int) bool { return n == 0 || n == 7 || n == 30 || n == 90 }
func readTrashPlan(id string) (trashPlan, error) {
	p := trashPlan{Entries: make(map[string]trashRecord)}
	if !number.MatchString(id) {
		return p, invalid
	}
	b, e := os.ReadFile(filepath.Join(stateDir, "trash-"+id))
	if errors.Is(e, os.ErrNotExist) {
		return p, nil
	}
	if e != nil || json.Unmarshal(b, &p) != nil || p.Entries == nil || !validDays(p.Days) {
		return p, invalid
	}
	return p, nil
}
func setTrashDays(id string, days int) error {
	if !validDays(days) || !number.MatchString(id) {
		return invalid
	}
	p, e := readTrashPlan(id)
	if e != nil {
		return e
	}
	if days == 0 {
		p.Entries = make(map[string]trashRecord)
	}
	p.Days = days
	return save("trash-"+id, p)
}
func privateBin(bin *os.File) bool {
	st, e := bin.Stat()
	return e == nil && st.IsDir() && st.Mode().Perm()&0077 == 0 && int(st.Sys().(*syscall.Stat_t).Uid) == os.Geteuid()
}

type binNode struct {
	Name     string
	Info     stamp
	Dir      bool
	Children []binNode
}

func snapshotBin(ctx context.Context, parent *os.File, name string, depth int, budget *int) (binNode, error) {
	var n binNode
	if depth > 48 || *budget <= 0 || !relative(name) || name == "" || strings.Contains(name, "/") {
		return n, invalid
	}
	if ctx.Err() != nil {
		return n, ctx.Err()
	}
	*budget--
	f, e := inside(parent, name, unix.O_PATH, 0)
	if e != nil {
		return n, e
	}
	info, e := f.Stat()
	f.Close()
	if e != nil || (!info.IsDir() && !info.Mode().IsRegular()) {
		return n, invalid
	}
	n.Name = name
	n.Info = signature(info)
	n.Dir = info.IsDir()
	if n.Dir {
		dir, e := inside(parent, name, unix.O_DIRECTORY, 0)
		if e != nil {
			return n, e
		}
		defer dir.Close()
		names, e := dir.Readdirnames(10001)
		if (e != nil && e != io.EOF) || len(names) > 10000 {
			return n, invalid
		}
		sort.Strings(names)
		for _, child := range names {
			item, e := snapshotBin(ctx, dir, child, depth+1, budget)
			if e != nil {
				return n, e
			}
			n.Children = append(n.Children, item)
		}
	}
	return n, nil
}
func inspectBin(ctx context.Context, bin *os.File, name string) (binNode, [32]byte, error) {
	budget := 50000
	n, e := snapshotBin(ctx, bin, name, 0, &budget)
	if e != nil {
		return n, [32]byte{}, e
	}
	b, e := json.Marshal(n)
	return n, sha256.Sum256(b), e
}
func rememberTrash(ctx context.Context, id string, bin *os.File, name string, restore bool, now time.Time) error {
	if !number.MatchString(id) {
		return nil
	}
	p, e := readTrashPlan(id)
	if e != nil || p.Days == 0 {
		return e
	}
	if restore {
		delete(p.Entries, name)
	} else {
		if !privateBin(bin) || !binName.MatchString(name) {
			return invalid
		}
		_, digest, e := inspectBin(ctx, bin, name)
		if e != nil {
			return e
		}
		p.Entries[name] = trashRecord{now.Unix(), digest}
	}
	return save("trash-"+id, p)
}
func removeBinNode(ctx context.Context, parent *os.File, n binNode) error {
	if ctx.Err() != nil {
		return ctx.Err()
	}
	flags := unix.O_PATH
	if n.Dir {
		flags = unix.O_DIRECTORY
	}
	f, e := inside(parent, n.Name, flags, 0)
	if e != nil {
		return e
	}
	defer f.Close()
	info, e := f.Stat()
	if e != nil || signature(info) != n.Info || info.IsDir() != n.Dir {
		return changedCopy
	}
	unlinkFlags := 0
	if n.Dir {
		for _, child := range n.Children {
			if e = removeBinNode(ctx, f, child); e != nil {
				return e
			}
		}
		unlinkFlags = unix.AT_REMOVEDIR
	}
	// A directory's timestamps change when its children are removed.
	probe, e := inside(parent, n.Name, unix.O_PATH, 0)
	if e != nil {
		return e
	}
	current, e := probe.Stat()
	probe.Close()
	if e != nil || !os.SameFile(info, current) || (!n.Dir && signature(current) != n.Info) {
		return changedCopy
	}
	if ctx.Err() != nil {
		return ctx.Err()
	}
	return unix.Unlinkat(int(parent.Fd()), n.Name, unlinkFlags)
}
func expireTrash(ctx context.Context, root, id string, p trashPlan, now time.Time) error {
	if p.Days == 0 || !validDays(p.Days) || len(p.Entries) == 0 {
		return nil
	}
	base, e := os.Open(root)
	if e != nil {
		return e
	}
	defer base.Close()
	bin, e := inside(base, trash, unix.O_DIRECTORY, 0)
	if e != nil {
		return e
	}
	defer bin.Close()
	if !privateBin(bin) {
		return invalid
	}
	changed := false
	var problems []error
	for name, r := range p.Entries {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		if !binName.MatchString(name) || r.At <= 0 || r.At > now.AddDate(0, 0, -p.Days).Unix() {
			continue
		}
		n, digest, err := inspectBin(ctx, bin, name)
		if err != nil || digest != r.Digest {
			problems = append(problems, errors.New("Papierkorbeintrag geändert oder nicht verfügbar."))
			continue
		}
		if err = removeBinNode(ctx, bin, n); err != nil {
			problems = append(problems, errors.New("Papierkorb konnte nicht bereinigt werden."))
			continue
		}
		delete(p.Entries, name)
		changed = true
	}
	if changed {
		if e = save("trash-"+id, p); e != nil {
			return e
		}
	}
	return errors.Join(problems...)
}
func maintainTrash(ctx context.Context, call command, now time.Time) error {
	list, e := folders()
	if e != nil {
		return e
	}
	var problems []error
	for _, f := range list {
		p, e := readTrashPlan(f.ID)
		if e != nil {
			problems = append(problems, e)
			continue
		}
		if p.Days == 0 || len(p.Entries) == 0 {
			continue
		}
		if zID(ctx, call, "zfs", f.Dataset) != f.ID {
			problems = append(problems, invalid)
			continue
		}
		if e = expireTrash(ctx, f.Path, f.ID, p, now); e != nil {
			problems = append(problems, fmt.Errorf("Papierkorb %s: %w", f.ID, e))
		}
	}
	return errors.Join(problems...)
}
