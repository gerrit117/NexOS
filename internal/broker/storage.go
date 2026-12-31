package broker

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
)

// Separate Socket-Unit. Keine allgemeinen Dienst- oder Docker-Aktionen.
func StorageActions() map[string]Action {
	return map[string]Action{
		"storage.progress": progressAction(),
		"storage.alerts": {Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if e := NoParams(p); e != nil {
				return nil, e
			}
			return pool.Alerts(ctx)
		}},
		"storage.list": {Perm: rbac.StorageRead, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if err := NoParams(p); err != nil {
				return nil, err
			}
			return pool.List(ctx)
		}},
		"storage.check": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			defer clear(p)
			var q pool.Request
			if json.Unmarshal(p, &q) != nil {
				return nil, errors.New("Ungültige Prüfanfrage.")
			}
			defer clear(q.Key)
			return pool.Check(ctx, q)
		}},
	}
}

func progressAction() Action {
	return Action{Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
		var id string
		if json.Unmarshal(p, &id) != nil {
			return nil, errors.New("Anfrage ungültig.")
		}
		return pool.Progress(id), nil
	}}
}
func ManageActions() map[string]Action {
	return map[string]Action{
		"storage.archives": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if e := NoParams(p); e != nil {
				return nil, e
			}
			return pool.ListArchives(ctx)
		}},
		"storage.manifest": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			defer clear(p)
			var q pool.DiskImage
			defer func() { clear(q.Password) }()
			if json.Unmarshal(p, &q) != nil {
				return nil, errManaged
			}
			return pool.InspectArchive(ctx, q)
		}},
		"storage.image":         {Perm: adminOnly, Run: imageBackup},
		"storage.imagecontrol":  {Perm: adminOnly, Run: imageControl},
		"docker.apprestore":     {Perm: adminOnly, Run: appRestoreAction},
		"docker.appplan":        {Perm: adminOnly, Run: appPlanAction},
		"docker.appbackup":      {Perm: adminOnly, Run: appBackupAction},
		"docker.backupprogress": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) { return backupProgress.Load(), NoParams(p) }},
		"docker.engineprogress": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) { return pool.EngineProgress(), NoParams(p) }},
		"docker.engine": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			var q pool.EngineMove
			if json.Unmarshal(p, &q) != nil {
				return nil, errManaged
			}
			return pool.MoveEngine(ctx, q)
		}},
		"docker.access":      {Perm: "docker.admin", Run: dockerAccessAction},
		"docker.apppreview":  {Perm: adminOnly, Run: appMoveAction(false)},
		"docker.appmove":     {Perm: adminOnly, Run: appMoveAction(true)},
		"docker.appprogress": {Perm: adminOnly, Run: appProgress},
		"docker.appdata":     {Perm: adminOnly, Run: dockerAppdataAction},
		"docker.directory":   {Perm: "docker.admin", Run: dockerDirectoryAction},
		"docker.mkdir":       {Perm: adminOnly, Run: dockerMkdirAction},
		"storage.progress":   progressAction(),
		"storage.move": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			var q pool.CopyStep
			if json.Unmarshal(p, &q) != nil || q.Session == "" || !q.Move {
				return nil, errors.New("Ungültiger Verschiebeauftrag.")
			}
			return pool.Transfer(ctx, q)
		}},
		"storage.copy": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			var q pool.CopyStep
			if json.Unmarshal(p, &q) != nil || q.Session == "" || q.Move {
				return nil, errors.New("Ungültiger Kopierauftrag.")
			}
			return pool.Transfer(ctx, q)
		}},
		"storage.transfer": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			var q pool.CopyStep
			if json.Unmarshal(p, &q) != nil || q.Move {
				return nil, errors.New("Ungültiger Kopierauftrag.")
			}
			return pool.Transfer(ctx, q)
		}},
		"storage.files": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			defer clear(p)
			var q pool.FileRequest
			if json.Unmarshal(p, &q) != nil {
				return nil, errors.New("Anfrage ungültig.")
			}
			return pool.Files(ctx, q)
		}},
		"storage.options": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if err := NoParams(p); err != nil {
				return nil, err
			}
			return options(ctx)
		}},
		"storage.manage": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			defer clear(p)
			var c pool.Change
			if json.Unmarshal(p, &c) != nil {
				return nil, errors.New("Anfrage ungültig.")
			}
			switch c.Op {
			case "impact", "detach", "reconnect":
				lock, err := containerLock()
				if err != nil {
					return nil, errors.New("Containerverwaltung belegt.")
				}
				defer lock.Close()
				return pool.Maintenance(ctx, c, dockerMaintenance{})
			}
			return pool.Manage(ctx, c)
		}},
	}
}
