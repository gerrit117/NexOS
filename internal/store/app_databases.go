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
