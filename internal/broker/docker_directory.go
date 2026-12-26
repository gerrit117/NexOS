package broker

import (
	"context"
	"encoding/json"
	"errors"
	"path"
	"sort"
	"strings"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/pool"
)

func mountUsers(cs []inspected, dir string) []string {
	names := []string{}
	for _, c := range cs {
		if strings.HasPrefix(c.Name, "/nx-backup-") || strings.HasPrefix(c.Name, "/nx-stage-") {
			continue
		}
		if touches(c, []string{dir}) {
			names = append(names, strings.TrimPrefix(c.Name, "/"))
		}
	}
	sort.Strings(names)
	return names
}

func dockerDirectoryAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q pool.DockerDirectory
	if json.Unmarshal(raw, &q) != nil {
		return nil, errManaged
	}
	info, e := pool.BrowseDockerDirectory(q, false)
	if e != nil {
		return nil, e
	}
	cs, e := listContainers(ctx, false)
	return struct {
		pool.DirectoryInfo
		Users   []string `json:"users"`
		Unknown bool     `json:"unknown"`
	}{info, mountUsers(cs, path.Join(di.Shares, q.ID, q.Path)), e != nil}, nil
}

func dockerMkdirAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q pool.DockerDirectory
	if json.Unmarshal(raw, &q) != nil {
		return nil, errManaged
	}
	_, e := pool.BrowseDockerDirectory(q, true)
	return true, e
}

func dockerAccessAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var mounts []di.Mount
	if json.Unmarshal(raw, &mounts) != nil || len(mounts) > 32 {
		return nil, errManaged
	}
	for _, m := range mounts {
		if m.Type != "share" {
			return nil, errManaged
		}
		if e := pool.CheckDockerAccess(m.Source, m.Subpath, !m.ReadOnly); e != nil {
			return nil, errors.New(m.Target + " – " + e.Error())
		}
	}
	return true, nil
}
