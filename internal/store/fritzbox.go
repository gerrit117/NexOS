package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"net"
	"time"
)

// FritzboxConfig ist die gespeicherte Anbindung. Password ist mit secret.Box versiegelt.
type FritzboxConfig struct {
	Kind      string // Router-Art, leer = "fritzbox"
	Addr      string
	Port      int
	Username  string
	Password  string // versiegelt (Zweck "fritzbox.password")
	PinSHA256 string // hex, 64 Zeichen
	UpdatedAt int64
}

// Fritzbox liefert die Anbindung oder nil, wenn noch keine eingerichtet ist.
func (s *Store) Fritzbox(ctx context.Context) (*FritzboxConfig, error) {
	var c FritzboxConfig
	err := s.db.QueryRowContext(ctx,
		`SELECT kind, addr, port, username, password, pin_sha256, updated_at FROM fritzbox WHERE id = 1`).
		Scan(&c.Kind, &c.Addr, &c.Port, &c.Username, &c.Password, &c.PinSHA256, &c.UpdatedAt)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &c, nil
}

// SetFritzbox legt die Anbindung an oder ersetzt sie.
func (s *Store) SetFritzbox(ctx context.Context, c FritzboxConfig) error {
	if net.ParseIP(c.Addr) == nil {
		return fmt.Errorf("%q ist keine ip-adresse", c.Addr)
	}
	if c.Port <= 0 || c.Port > 65535 {
		return fmt.Errorf("ungültiger port %d", c.Port)
	}
	if len(c.PinSHA256) != 64 {
		return errors.New("ungültiger fingerabdruck")
	}
	if c.Kind == "" {
		c.Kind = "fritzbox"
	}
	_, err := s.db.ExecContext(ctx,
		`INSERT INTO fritzbox (id, kind, addr, port, username, password, pin_sha256, updated_at)
		 VALUES (1, ?, ?, ?, ?, ?, ?, ?)
		 ON CONFLICT(id) DO UPDATE SET kind=excluded.kind, addr=excluded.addr, port=excluded.port, username=excluded.username,
		   password=excluded.password, pin_sha256=excluded.pin_sha256, updated_at=excluded.updated_at`,
		c.Kind, c.Addr, c.Port, c.Username, c.Password, c.PinSHA256, time.Now().Unix())
	return err
}

// DeleteFritzbox entfernt die Anbindung.
func (s *Store) DeleteFritzbox(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM fritzbox WHERE id = 1`)
	return err
}
