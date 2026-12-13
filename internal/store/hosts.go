package store

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"
)

// HostIPChange beschreibt einen noch nicht bestätigten IP-Wechsel.
type HostIPChange struct {
	PrevIP    string
	ChangedAt time.Time
}

func normMAC(m string) string { return strings.ToUpper(strings.TrimSpace(m)) }

// ObserveHostIPs gleicht die aktuellen IPs (MAC -> IP) mit dem gespeicherten
// Stand ab und liefert alle Wechsel, die jünger als window und unbestätigt sind.
// Geräte ohne MAC oder IP werden übersprungen. Erstes Auftauchen ist kein Wechsel.
func (s *Store) ObserveHostIPs(ctx context.Context, cur map[string]string, now time.Time, window time.Duration) (map[string]HostIPChange, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer tx.Rollback()
	out := map[string]HostIPChange{}
	for mac, ip := range cur {
		mac, ip = normMAC(mac), strings.TrimSpace(ip)
		if mac == "" || ip == "" {
			continue
		}
		var old, prev string
		var changed int64
		var acked int
		err := tx.QueryRowContext(ctx, `SELECT ip, prev_ip, changed_at, acked FROM host_ips WHERE mac = ?`, mac).Scan(&old, &prev, &changed, &acked)
		switch {
		case errors.Is(err, sql.ErrNoRows):
			if _, err := tx.ExecContext(ctx, `INSERT INTO host_ips (mac, ip) VALUES (?, ?)`, mac, ip); err != nil {
				return nil, err
			}
			continue
		case err != nil:
			return nil, err
		}
		if old != ip {
			prev, changed, acked = old, now.Unix(), 0
			if _, err := tx.ExecContext(ctx, `UPDATE host_ips SET ip = ?, prev_ip = ?, changed_at = ?, acked = 0 WHERE mac = ?`, ip, prev, changed, mac); err != nil {
				return nil, err
			}
		}
		if prev != "" && acked == 0 && now.Sub(time.Unix(changed, 0)) < window {
			out[mac] = HostIPChange{PrevIP: prev, ChangedAt: time.Unix(changed, 0)}
		}
	}
	return out, tx.Commit()
}

// AckHostIP bestätigt den Hinweis für ein Gerät.
func (s *Store) AckHostIP(ctx context.Context, mac string) error {
	res, err := s.db.ExecContext(ctx, `UPDATE host_ips SET acked = 1 WHERE mac = ?`, normMAC(mac))
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}
