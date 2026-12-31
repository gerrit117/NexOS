package store

import (
	"context"
	"encoding/json"
)

type StorageRule struct {
	Source   string   `json:"source"`
	Target   string   `json:"target"`
	Conflict string   `json:"conflict"`
	Exclude  []string `json:"exclude"`
}

type StorageRules struct {
	Revision    int64                  `json:"revision"`
	Assignments map[string]StorageRule `json:"rules"`
}

func (s *Store) StorageRules(ctx context.Context) (StorageRules, error) {
	var plan StorageRules
	var data string
	err := s.db.QueryRowContext(ctx, "SELECT revision, assignments FROM storage_rules WHERE id=1").Scan(&plan.Revision, &data)
	if err == nil {
		err = json.Unmarshal([]byte(data), &plan.Assignments)
	}
	return plan, err
}

func (s *Store) SaveStorageRules(ctx context.Context, plan StorageRules) (bool, error) {
	raw, e := json.Marshal(plan.Assignments)
	if e != nil {
		return false, e
	}
	result, e := s.db.ExecContext(ctx, "UPDATE storage_rules SET revision=revision+1, assignments=? WHERE id=1 AND revision=?", string(raw), plan.Revision)
	if e != nil {
		return false, e
	}
	n, e := result.RowsAffected()
	return n == 1, e
}
