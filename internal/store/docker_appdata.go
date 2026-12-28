package store

import (
	"context"
	"database/sql"
)

func (s *Store) DockerTarget(ctx context.Context) (string, error) {
	var guid string
	err := s.db.QueryRowContext(ctx, "SELECT guid FROM docker_target WHERE id=1").Scan(&guid)
	if err == sql.ErrNoRows {
		return "", nil
	}
	return guid, err
}

func (s *Store) SetDockerTarget(ctx context.Context, guid string) error {
	_, err := s.db.ExecContext(ctx, "INSERT INTO docker_target(id,guid) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET guid=excluded.guid", guid)
	return err
}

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

// PendingAppMove stores only the remaining mount instructions, never a session.
func (s *Store) PendingAppMove(ctx context.Context) (string, error) {
	var plan string
	err := s.db.QueryRowContext(ctx, "SELECT plan FROM docker_app_pending WHERE id=1").Scan(&plan)
	if err == sql.ErrNoRows {
		return "", nil
	}
	return plan, err
}

func (s *Store) SavePendingAppMove(ctx context.Context, plan string) error {
	_, err := s.db.ExecContext(ctx, "INSERT INTO docker_app_pending(id,plan) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET plan=excluded.plan", plan)
	return err
}
