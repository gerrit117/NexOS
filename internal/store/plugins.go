package store

import (
	"context"
	"time"
)

// PluginStates liefert die gespeicherte Aktivierung je Plugin. Plugins ohne Eintrag
// fehlen in der Karte; für sie gilt der Standard aus dem Code.
func (s *Store) PluginStates(ctx context.Context) (map[string]bool, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT name, enabled FROM plugin_state`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]bool{}
	for rows.Next() {
		var name string
		var on int
		if err := rows.Scan(&name, &on); err != nil {
			return nil, err
		}
		out[name] = on == 1
	}
	return out, rows.Err()
}

// SetPluginEnabled speichert, ob ein Plugin aktiviert ist.
func (s *Store) SetPluginEnabled(ctx context.Context, name string, enabled bool) error {
	_, err := s.db.ExecContext(ctx,
		`INSERT INTO plugin_state (name, enabled, updated_at) VALUES (?, ?, ?)
		 ON CONFLICT(name) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at`,
		name, boolInt(enabled), time.Now().Unix())
	return err
}
