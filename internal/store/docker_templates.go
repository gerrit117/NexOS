package store

import (
	"context"
	"encoding/json"
)

func (s *Store) DockerTemplates(ctx context.Context, user int64) (map[string]json.RawMessage, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT name,plan FROM docker_templates WHERE user_id=? ORDER BY name", user)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := map[string]json.RawMessage{}
	for rows.Next() {
		var name, plan string
		if err := rows.Scan(&name, &plan); err != nil {
			return nil, err
		}
		result[name] = json.RawMessage(plan)
	}
	return result, rows.Err()
}

func (s *Store) SaveDockerTemplate(ctx context.Context, user int64, name string, plan []byte) error {
	_, err := s.db.ExecContext(ctx, "INSERT INTO docker_templates(user_id,name,plan) VALUES(?,?,?)", user, name, string(plan))
	return err
}
func (s *Store) RemoveDockerTemplate(ctx context.Context, user int64, name string) error {
	_, err := s.db.ExecContext(ctx, "DELETE FROM docker_templates WHERE user_id=? AND name=?", user, name)
	return err
}
