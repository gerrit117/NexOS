package store

import (
	"context"
	"encoding/json"
	"time"
)

type StorageRule struct {
	Release    bool     `json:"release,omitempty"`
	Until      string   `json:"until,omitempty"`
	ReserveMiB int64    `json:"reserveMiB,omitempty"`
	RateMiB    int64    `json:"rateMiB,omitempty"`
	At         string   `json:"at,omitempty"`
	Hours      int      `json:"hours,omitempty"`
	Fill       int      `json:"fill,omitempty"`
	Source     string   `json:"source"`
	Target     string   `json:"target"`
	Conflict   string   `json:"conflict"`
	Exclude    []string `json:"exclude"`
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

type WaitingCopy struct {
	ID, User int64
	Request  []byte
}

func (s *Store) ScheduleCopy(ctx context.Context, user int64, request []byte, message string, move bool) (int64, error) {
	kind := "files.copy"
	if move {
		kind = "files.move"
	}
	res, err := s.db.ExecContext(ctx, `INSERT INTO jobs(kind,user_id,created_at,state,copy_request,message) VALUES(?,?,?,'paused',?,?)`, kind, user, time.Now().Unix(), request, message)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (s *Store) WaitingCopies(ctx context.Context) ([]WaitingCopy, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT id,user_id,copy_request FROM jobs WHERE state='paused' AND kind IN ('files.copy','files.move') AND CASE WHEN json_valid(CAST(copy_request AS TEXT)) THEN json_type(CAST(copy_request AS TEXT),'$.schedule')='object' END ORDER BY id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var list []WaitingCopy
	for rows.Next() {
		var item WaitingCopy
		if err := rows.Scan(&item.ID, &item.User, &item.Request); err != nil {
			return nil, err
		}
		list = append(list, item)
	}
	return list, rows.Err()
}
