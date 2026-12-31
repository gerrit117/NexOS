package store

import (
	"context"
	"encoding/json"
)

type RoleAssignment struct {
	ReserveMiB int64    `json:"reserveMiB,omitempty"`
	Name       string   `json:"name"`
	Roles      []string `json:"roles"`
}

type StorageRoles struct {
	Revision    int64
	Assignments map[string]RoleAssignment
}

func (s *Store) StorageRoles(ctx context.Context) (StorageRoles, error) {
	var plan StorageRoles
	var data string
	err := s.db.QueryRowContext(ctx, "SELECT revision, assignments FROM storage_roles WHERE id=1").Scan(&plan.Revision, &data)
	if err == nil {
		err = json.Unmarshal([]byte(data), &plan.Assignments)
	}
	return plan, err
}

func (s *Store) SaveStorageRoles(ctx context.Context, plan StorageRoles) (bool, error) {
	raw, e := json.Marshal(plan.Assignments)
	if e != nil {
		return false, e
	}
	result, e := s.db.ExecContext(ctx, "UPDATE storage_roles SET revision=revision+1, assignments=? WHERE id=1 AND revision=?", string(raw), plan.Revision)
	if e != nil {
		return false, e
	}
	n, e := result.RowsAffected()
	return n == 1, e
}
