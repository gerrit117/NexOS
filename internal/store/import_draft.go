package store

import (
	"context"
	"database/sql"
	"errors"
)

func (s *Store) ImportDraft(ctx context.Context, user int64) (int64, string, error) {
	var rev int64
	var data string
	err := s.db.QueryRowContext(ctx, "SELECT revision,draft FROM import_drafts WHERE user_id=?", user).Scan(&rev, &data)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, "", nil
	}
	return rev, data, err
}

func (s *Store) SaveImportDraft(ctx context.Context, user, rev int64, data string) (bool, error) {
	var r sql.Result
	var err error
	if rev == 0 {
		r, err = s.db.ExecContext(ctx, "INSERT INTO import_drafts VALUES(?,1,?) ON CONFLICT(user_id) DO NOTHING", user, data)
	} else {
		r, err = s.db.ExecContext(ctx, "UPDATE import_drafts SET revision=revision+1,draft=? WHERE user_id=? AND revision=?", data, user, rev)
	}
	if err != nil {
		return false, err
	}
	n, err := r.RowsAffected()
	return n == 1, err
}
