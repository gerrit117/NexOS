package pool

import (
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"os"
	"time"

	"golang.org/x/sys/unix"
)

func FileRule(rule string, move bool) bool {
	switch rule {
	case "ask", "skip", "keep", "identical":
		return true
	case "newer", "replace":
		return !move
	}
	return false
}
func (q CopyRequest) Advanced() bool {
	switch q.Conflict {
	case "merge", "ask", "newer", "identical":
		return true
	}
	return false
}

type FileCollision struct {
	Key         string    `json:"key"`
	Path        string    `json:"path"`
	To          string    `json:"to"`
	SourceBytes int64     `json:"sourceBytes"`
	TargetBytes int64     `json:"targetBytes"`
	SourceTime  time.Time `json:"sourceTime"`
	TargetTime  time.Time `json:"targetTime"`
	Move        bool      `json:"move"`
}
type Resolution struct {
	Key  string `json:"key"`
	Rule string `json:"rule"`
	All  bool   `json:"all"`
}
type decisionState struct {
	source, target           stamp
	skip, identical, replace bool
}

func conflictInfo(root, name string) (os.FileInfo, error) {
	base, e := os.Open(root)
	if e != nil {
		return nil, e
	}
	defer base.Close()
	f, e := inside(base, name, unix.O_PATH, 0)
	if e != nil {
		return nil, e
	}
	defer f.Close()
	info, e := f.Stat()
	if e != nil {
		return nil, e
	}
	if !info.Mode().IsRegular() {
		return nil, errors.New("Dateitypen am Ziel stimmen nicht überein.")
	}
	return info, nil
}

// An answer applies only to the exact pair shown. The underlying checkpoint
// stores the concrete publish policy for all later blocks of this file.
func (c *checkpoint) decide(ctx context.Context, step CopyStep, q *CopyRequest, src, dst string, block int64) (*decisionState, *CopyProgress, error) {
	if c.Part != nil {
		q.Conflict = c.ActiveRule
		return nil, nil, nil
	}
	a, e := conflictInfo(src, q.Path)
	if e != nil {
		return nil, nil, e
	}
	b, e := conflictInfo(dst, q.To)
	if errors.Is(e, unix.ENOENT) {
		q.Conflict = ""
		c.ActiveRule = ""
		return nil, nil, nil
	}
	if e != nil {
		return nil, nil, e
	}
	if os.SameFile(a, b) {
		return nil, nil, changedCopy
	}
	d := &decisionState{source: signature(a), target: signature(b)}
	key := fmt.Sprintf("%x", sha256.Sum256([]byte(fmt.Sprintf("%s:%d:%v:%v", step.Session, c.Progress.Completed, d.source, d.target))))
	rule := q.Conflict
	if c.Rule != "" {
		rule = c.Rule
	}
	if rule == "ask" {
		answer := step.Answer
		if answer == nil || answer.Key != key || answer.Rule == "ask" || !FileRule(answer.Rule, step.Move) {
			p := c.Progress
			p.Question = &FileCollision{key, q.Path, q.To, a.Size(), b.Size(), a.ModTime(), b.ModTime(), step.Move}
			return nil, &p, nil
		}
		rule = answer.Rule
		if answer.All {
			c.Rule = rule
		}
	}
	switch rule {
	case "newer":
		if !a.ModTime().After(b.ModTime()) {
			rule = "skip"
		} else {
			rule = "replace"
		}
	case "identical":
		rule = "keep"
		if a.Size() == b.Size() {
			if c.CompareKey != key {
				c.CompareKey = key
				c.CompareOffset = 0
			}
			pos, total, err := compareMoveBlock(ctx, src, dst, *q, c.CompareOffset, block)
			if err != nil && !errors.Is(err, differentBytes) {
				return nil, nil, err
			}
			if err == nil {
				if pos < total {
					c.CompareOffset = pos
					p := c.Progress
					p.Comparing = true
					return nil, &p, nil
				}
				for _, v := range []struct {
					root, name string
					want       stamp
				}{{src, q.Path, d.source}, {dst, q.To, d.target}} {
					cur, err := conflictInfo(v.root, v.name)
					if err != nil || signature(cur) != v.want {
						return nil, nil, changedCopy
					}
				}
				rule = "skip"
				d.identical = true
			}
		}
	}
	d.skip = rule == "skip"
	d.replace = rule == "replace"
	q.Conflict = rule
	c.ActiveRule = rule
	return d, nil, nil
}
