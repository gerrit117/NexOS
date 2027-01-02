package broker

import (
	"context"
	"encoding/json"

	"github.com/gerrit117/nexos/internal/appdb"
)

func DatabaseActions() map[string]Action {
	return map[string]Action{
		"databases.create": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			defer clear(p)
			var r appdb.CreateRequest
			if json.Unmarshal(p, &r) != nil {
				return nil, appdb.ErrCreate
			}
			if err := appdb.Create(ctx, r); err != nil {
				return nil, err
			}
			return true, nil
		}},
		"databases.list": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if err := NoParams(p); err != nil {
				return nil, err
			}
			return appdb.Inventory(ctx), nil
		}},
	}
}
