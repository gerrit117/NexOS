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

type ImportCheck struct {
	Job                     int64
	Kind, State, GUID, Name string
}

func (s *Store) LinkImport(ctx context.Context, user, rev, job int64, guid, name string) error {
	_, err := s.db.ExecContext(ctx, `INSERT INTO import_checks
 SELECT user_id,revision,?,?,? FROM import_drafts WHERE user_id=? AND revision=? AND draft<>''
 ON CONFLICT(user_id) DO UPDATE SET revision=excluded.revision,job_id=excluded.job_id,guid=excluded.guid,name=excluded.name
 WHERE excluded.job_id>import_checks.job_id`, job, guid, name, user, rev)
	return err
}
func (s *Store) LastImport(ctx context.Context, user, rev int64) (ImportCheck, error) {
	var c ImportCheck
	err := s.db.QueryRowContext(ctx, `SELECT i.job_id,coalesce(j.kind,''),coalesce(j.state,''),i.guid,i.name
 FROM import_checks i LEFT JOIN jobs j ON i.job_id=j.id AND i.user_id=j.user_id WHERE i.user_id=? AND i.revision=?`, user, rev).Scan(&c.Job, &c.Kind, &c.State, &c.GUID, &c.Name)
	if errors.Is(err, sql.ErrNoRows) {
		return c, nil
	}
	return c, err
}
