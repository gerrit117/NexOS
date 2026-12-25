package store

import (
	"context"
	"encoding/json"
	"errors"
)

type TimerTarget struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}
type TimerSpec struct {
	Action  string        `json:"action"`
	Clock   string        `json:"clock"`
	Days    []int         `json:"days"`
	Targets []TimerTarget `json:"targets"`
}
type DockerTimer struct {
	TimerSpec
	ID      int64  `json:"id"`
	Owner   int64  `json:"owner"`
	Enabled bool   `json:"enabled"`
	Last    string `json:"last"`
}

func (s *Store) DockerTimers(ctx context.Context) ([]DockerTimer, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT id,owner,data,enabled,last_day FROM docker_timers ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []DockerTimer{}
	for rows.Next() {
		var t DockerTimer
		var b string
		if err := rows.Scan(&t.ID, &t.Owner, &b, &t.Enabled, &t.Last); err != nil {
			return nil, err
		}
		if err := json.Unmarshal([]byte(b), &t.TimerSpec); err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	return list, rows.Err()
}
func (s *Store) SaveTimer(ctx context.Context, owner int64, spec TimerSpec, replace int64) error {
	data, e := json.Marshal(spec)
	if e != nil {
		return e
	}
	tx, e := s.db.BeginTx(ctx, nil)
	if e != nil {
		return e
	}
	defer tx.Rollback()
	// A revision gets a fresh ID so a queued job cannot run with superseded targets.
	var last string
	enabled := true
	if replace != 0 {
		if e = tx.QueryRowContext(ctx, "DELETE FROM docker_timers WHERE id=? RETURNING enabled,last_day", replace).Scan(&enabled, &last); e != nil {
			return e
		}
	}
	res, e := tx.ExecContext(ctx, "INSERT INTO docker_timers(owner,data,enabled,last_day) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM docker_timers)<64", owner, string(data), enabled, last)
	if e != nil {
		return e
	}
	if n, _ := res.RowsAffected(); n != 1 {
		return errors.New("Maximal 64 Zeitpläne.")
	}
	return tx.Commit()
}
func (s *Store) ChangeTimer(ctx context.Context, id int64, enabled *bool) error {
	q := "DELETE FROM docker_timers WHERE id=?"
	args := []any{id}
	if enabled != nil {
		q = "UPDATE docker_timers SET enabled=? WHERE id=?"
		args = []any{*enabled, id}
	}
	res, e := s.db.ExecContext(ctx, q, args...)
	if e != nil {
		return e
	}
	if n, _ := res.RowsAffected(); n != 1 {
		return errors.New("Zeitplan fehlt.")
	}
	return nil
}
func (s *Store) ClaimTimer(ctx context.Context, id int64, day string) (bool, error) {
	res, e := s.db.ExecContext(ctx, "UPDATE docker_timers SET last_day=? WHERE id=? AND enabled=1 AND last_day<?", day, id, day)
	if e != nil {
		return false, e
	}
	n, e := res.RowsAffected()
	return n == 1, e
}
