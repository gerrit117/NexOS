package pool

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"io"
	"os/exec"
	"regexp"
	"strconv"
	"strings"
	"sync/atomic"
)

type EngineMove struct {
	GUID    string `json:"guid"`
	Confirm string `json:"confirm,omitempty"`
}

var engineToken = regexp.MustCompile("^[0-9a-f]{64}$")

func engineTarget(o Overview, q EngineMove) (string, error) {
	if !number.MatchString(q.GUID) || q.Confirm != "" && !engineToken.MatchString(q.Confirm) {
		return "", invalid
	}
	for _, p := range o.Startup {
		if p.GUID == q.GUID && safeName.MatchString(p.Name) && p.State == "ready" && !p.Maintenance && p.Problem == "" {
			return p.Name, nil
		}
	}
	return "", errors.New("Zielpool ist nicht bereit.")
}

var enginePercent atomic.Int32

func EngineProgress() int32 { return enginePercent.Load() }

func engineDataset(pool, dataset string) bool {
	return dataset == pool+"/nexos-engine-docker" || dataset == pool+"/nexos-engine-containerd"
}

func MoveEngine(ctx context.Context, q EngineMove) (any, error) {
	unlock, e := exclusive()
	if e != nil {
		return nil, e
	}
	defer unlock()
	o, e := Options(ctx)
	if e != nil {
		return nil, e
	}
	name, e := engineTarget(o, q)
	if e != nil {
		return nil, e
	}
	args := []string{"-I", "/usr/lib/nexos/docker_engine.py", "preview", name, q.GUID}
	if q.Confirm != "" {
		args[2] = "move"
		args = append(args, q.Confirm)
		// Once stopped, recovery must outlive a disconnected API client.
		ctx = context.WithoutCancel(ctx)
	}
	cmd := exec.CommandContext(ctx, "/usr/bin/python3", args...)
	cmd.Env = []string{"PATH=/usr/sbin:/usr/bin:/sbin:/bin", "LC_ALL=C"}
	if q.Confirm != "" {
		enginePercent.Store(1)
		defer enginePercent.Store(0)
		r, w := io.Pipe()
		cmd.Stderr = w
		done := make(chan struct{})
		go func() {
			defer close(done)
			defer r.Close()
			lines := bufio.NewScanner(r)
			for lines.Scan() {
				if p, err := strconv.Atoi(lines.Text()); err == nil && p > 0 && p < 100 {
					enginePercent.Store(int32(p))
				}
			}
		}()
		defer func() { w.Close(); <-done }()
	}
	out, e := cmd.Output()
	if e != nil {
		if len(out) > 0 && len(out) < 400 {
			return nil, errors.New(strings.TrimSpace(string(out)))
		}
		return nil, errors.New("Docker-Speicherprüfung nicht verfügbar.")
	}
	if !json.Valid(out) {
		return nil, invalid
	}
	return json.RawMessage(out), nil
}
