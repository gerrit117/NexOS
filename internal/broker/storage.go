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
