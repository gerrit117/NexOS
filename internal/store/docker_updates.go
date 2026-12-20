package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
)

type DockerSchedule struct {
	Enabled  bool   `json:"enabled"`
	Hour     string `json:"hour"`
	Interval int    `json:"interval"`
	Notify   bool   `json:"notify"`
}
type DockerResult struct {
	Name      string `json:"name"`
	Image     string `json:"image"`
	Installed string `json:"installed"`
	Latest    string `json:"latest"`
	Checked   int64  `json:"checked"`
	Error     string `json:"error,omitempty"`
}
type DockerUpdates struct {
	Schedule DockerSchedule          `json:"schedule"`
	Last     int64                   `json:"last"`
	Retried  bool                    `json:"retried,omitempty"`
	LastAuto int64                   `json:"lastAuto"`
	Results  map[string]DockerResult `json:"results"`
	Error    string                  `json:"error,omitempty"`
}

func (s *Store) DockerUpdates(ctx context.Context) (DockerUpdates, error) {
	d := DockerUpdates{Schedule: DockerSchedule{Enabled: true, Hour: "04:00", Interval: 24, Notify: true}, Results: map[string]DockerResult{}}
	var raw string
	err := s.db.QueryRowContext(ctx, "SELECT data FROM docker_updates WHERE id=1").Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		return d, nil
	}
	if err == nil {
		err = json.Unmarshal([]byte(raw), &d)
	}
	return d, err
}
func (s *Store) SaveDockerUpdates(ctx context.Context, d DockerUpdates) error {
	raw, err := json.Marshal(d)
	if err != nil {
		return err
	}
	_, err = s.db.ExecContext(ctx, "INSERT INTO docker_updates(id,data) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data", string(raw))
	return err
}
