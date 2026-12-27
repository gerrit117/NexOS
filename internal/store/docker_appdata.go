package store

import (
	"context"
	"database/sql"
)

type Appdata struct {
	ID   string `json:"id"`
	Path string `json:"path"`
}

func (s *Store) Appdata(ctx context.Context) (Appdata, error) {
	var a Appdata
	err := s.db.QueryRowContext(ctx, "SELECT share_id,subpath FROM docker_appdata WHERE id=1").Scan(&a.ID, &a.Path)
	if err == sql.ErrNoRows {
		return a, nil
	}
	return a, err
}

func (s *Store) SetAppdata(ctx context.Context, a Appdata) error {
	_, err := s.db.ExecContext(ctx, "INSERT INTO docker_appdata(id,share_id,subpath) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET share_id=excluded.share_id,subpath=excluded.subpath", a.ID, a.Path)
	return err
}
