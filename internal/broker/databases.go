package broker

import (
	"context"
	"encoding/json"

	"github.com/gerrit117/nexos/internal/appdb"
)

func DatabaseActions() map[string]Action {
	return map[string]Action{
		"databases.list": {Perm: adminOnly, Run: func(ctx context.Context, p json.RawMessage) (any, error) {
			if err := NoParams(p); err != nil {
				return nil, err
			}
			return appdb.Inventory(ctx), nil
		}},
	}
}
