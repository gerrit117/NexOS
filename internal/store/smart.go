package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"time"

	"github.com/gerrit117/nexos/internal/smart"
)

const SMARTWindow = 30 * 24 * time.Hour

func (s *Store) TrimSMART(ctx context.Context, now time.Time) error {
	_, err := s.db.ExecContext(ctx, "DELETE FROM smart_samples WHERE stamp<?", now.Add(-SMARTWindow).UnixNano())
	return err
}
func (s *Store) RecordSMART(ctx context.Context, r smart.Reading) (smart.Reading, bool, error) {
	var prev smart.Reading
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return prev, false, err
	}
	defer tx.Rollback()
	var raw string
	err = tx.QueryRowContext(ctx, "SELECT reading FROM smart_samples WHERE device=? ORDER BY stamp DESC LIMIT 1", r.ID).Scan(&raw)
	if err == nil {
		if err = json.Unmarshal([]byte(raw), &prev); err != nil {
			return prev, false, err
		}
		if !r.At.After(prev.At) {
			return prev, false, nil
		}
	} else if !errors.Is(err, sql.ErrNoRows) {
		return prev, false, err
	}
	b, err := json.Marshal(r)
	if err != nil {
		return prev, false, err
	}
	if _, err = tx.ExecContext(ctx, "INSERT INTO smart_samples VALUES(?,?,?)", r.ID, r.At.UnixNano(), string(b)); err != nil {
		return prev, false, err
	}
	return prev, true, tx.Commit()
}
func (s *Store) SMARTSamples(ctx context.Context, id string, since time.Time) ([]smart.Reading, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT reading FROM smart_samples WHERE device=? AND stamp>=? ORDER BY stamp DESC LIMIT 4500", id, since.UnixNano())
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []smart.Reading{}
	for rows.Next() {
		var raw string
		var r smart.Reading
		if err = rows.Scan(&raw); err != nil {
			return nil, err
		}
		if err = json.Unmarshal([]byte(raw), &r); err != nil {
			return nil, err
		}
		r.ID = ""
		list = append(list, r)
	}
	return list, rows.Err()
}
