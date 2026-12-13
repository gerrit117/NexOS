package broker

import (
	"context"
	"encoding/json"

	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

// DefaultActions ist die feste Liste für Phase 1.
func DefaultActions(version string) map[string]Action {
	return map[string]Action{
		"broker.ping": {
			Run: func(_ context.Context, p json.RawMessage) (any, error) {
				if err := NoParams(p); err != nil {
					return nil, err
				}
				return map[string]string{"version": version}, nil
			},
		},
		"system.info": {
			Perm: rbac.SystemStatusRead,
			Run: func(_ context.Context, p json.RawMessage) (any, error) {
				if err := NoParams(p); err != nil {
					return nil, err
				}
				return sysinfo.Read()
			},
		},
	}
}
