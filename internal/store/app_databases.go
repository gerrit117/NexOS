package store

import "context"

func (s *Store) ReserveAppDB(ctx context.Context, engine, name, sealed string) (bool, error) {
	res, err := s.db.ExecContext(ctx, "INSERT INTO app_databases(engine,db_name,sealed) VALUES(?,?,?) ON CONFLICT DO NOTHING", engine, name, sealed)
	if err != nil {
		return false, err
	}
	n, err := res.RowsAffected()
	return n == 1, err
}

func (s *Store) MarkAppDBReady(ctx context.Context, engine, name string) error {
	res, err := s.db.ExecContext(ctx, "UPDATE app_databases SET ready=1 WHERE engine=? AND db_name=? AND ready=0", engine, name)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err == nil && n != 1 {
		return ErrNotFound
	}
	return err
}

func (s *Store) AppDBAccess(ctx context.Context, engine, name string) (string, error) {
	var secret string
	err := s.db.QueryRowContext(ctx, "SELECT sealed FROM app_databases WHERE engine=? AND db_name=? AND ready=1", engine, name).Scan(&secret)
	return secret, err
}

func (s *Store) ManagedDBs(ctx context.Context, engine string) ([]string, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT db_name FROM app_databases WHERE engine=? AND ready=1 ORDER BY db_name", engine)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []string{}
	for rows.Next() {
		var name string
		if err := rows.Scan(&name); err != nil {
			return nil, err
		}
		list = append(list, name)
	}
	return list, rows.Err()
}

type DatabaseLink struct {
	Engine   string `json:"engine"`
	Database string `json:"database"`
	ID       string `json:"id"`
	Name     string `json:"name"`
}

func (s *Store) DatabaseLinks(ctx context.Context) ([]DatabaseLink, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT engine,db_name,app_id,app_name FROM app_database_links ORDER BY app_name")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := []DatabaseLink{}
	for rows.Next() {
		var link DatabaseLink
		if err := rows.Scan(&link.Engine, &link.Database, &link.ID, &link.Name); err != nil {
			return nil, err
		}
		list = append(list, link)
	}
	return list, rows.Err()
}

func (s *Store) ChangeDatabaseLink(ctx context.Context, link DatabaseLink, remove bool) error {
	if remove {
		return s.jobExec(ctx, "DELETE FROM app_database_links WHERE engine=? AND db_name=? AND app_id=? AND app_name=?", link.Engine, link.Database, link.ID, link.Name)
	}
	return s.jobExec(ctx, `INSERT INTO app_database_links(engine,db_name,app_id,app_name)
 SELECT engine,db_name,?,? FROM app_databases WHERE engine=? AND db_name=? AND ready=1
 ON CONFLICT DO NOTHING`, link.ID, link.Name, link.Engine, link.Database)
}

// StageAppPassword keeps the current and proposed encrypted credentials until
// the SQL server confirms which one works. Reuse an interrupted change.
func (s *Store) StageAppPassword(ctx context.Context, engine, name, old, candidate string) (string, error) {
	_, err := s.db.ExecContext(ctx, "INSERT INTO app_database_rotations(engine,db_name,candidate) SELECT engine,db_name,? FROM app_databases WHERE engine=? AND db_name=? AND sealed=? AND ready=1 ON CONFLICT DO NOTHING", candidate, engine, name, old)
	if err != nil {
		return "", err
	}
	var value string
	err = s.db.QueryRowContext(ctx, "SELECT candidate FROM app_database_rotations JOIN app_databases USING(engine,db_name) WHERE engine=? AND db_name=? AND sealed=? AND ready=1", engine, name, old).Scan(&value)
	return value, err
}

func (s *Store) ConfirmAppPassword(ctx context.Context, engine, name, old, candidate string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	for _, stmt := range []struct {
		q    string
		args []any
	}{
		{"DELETE FROM app_database_rotations WHERE engine=? AND db_name=? AND candidate=?", []any{engine, name, candidate}},
		{"UPDATE app_databases SET sealed=? WHERE engine=? AND db_name=? AND sealed=? AND ready=1", []any{candidate, engine, name, old}},
	} {
		res, err := tx.ExecContext(ctx, stmt.q, stmt.args...)
		if err != nil {
			return err
		}
		if count, err := res.RowsAffected(); err != nil || count != 1 {
			return ErrNotFound
		}
	}
	return tx.Commit()
}

func (s *Store) PendingAppPasswords(ctx context.Context, engine string) ([]string, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT db_name FROM app_database_rotations WHERE engine=? ORDER BY db_name", engine)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var pending []string
	for rows.Next() {
		var name string
		if err := rows.Scan(&name); err != nil {
			return nil, err
		}
		pending = append(pending, name)
	}
	return pending, rows.Err()
}
