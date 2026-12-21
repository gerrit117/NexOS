package broker

import (
	"context"
	"database/sql"
	"errors"
	"fmt"

	_ "modernc.org/sqlite"
)

// DBAuth prüft Rechte direkt in der Systemdatenbank, ausschließlich lesend.
// Gleiche Regeln wie rbac.Subject.Can: gesperrt = nichts, Admin = alles,
// sonst nur eingetragene Rechte.
type DBAuth struct {
	db *sql.DB
}

// OpenDBAuth öffnet die Datenbank schreibgeschützt (mode=ro + query_only).
// Es wird kein Schema angelegt und keine Migration ausgeführt.
func OpenDBAuth(path string) (*DBAuth, error) {
	dsn := fmt.Sprintf("file:%s?mode=ro&_pragma=query_only(1)&_pragma=busy_timeout(5000)", path)
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(2)
	if err := db.Ping(); err != nil {
		db.Close()
		return nil, err
	}
	return &DBAuth{db: db}, nil
}

func (a *DBAuth) Close() error { return a.db.Close() }

const adminOnly = "@admin"

func (a *DBAuth) Can(ctx context.Context, userID int64, perm string) (bool, error) {
	var isAdmin, disabled int
	err := a.db.QueryRowContext(ctx,
		`SELECT is_admin, disabled FROM users WHERE id = ?`, userID).Scan(&isAdmin, &disabled)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	if disabled != 0 {
		return false, nil
	}
	if isAdmin != 0 {
		return true, nil
	}
	if perm == adminOnly {
		return false, nil
	}
	var one int
	err = a.db.QueryRowContext(ctx,
		`SELECT 1 FROM permissions WHERE user_id = ? AND perm = ?`, userID, perm).Scan(&one)
	if errors.Is(err, sql.ErrNoRows) {
		return false, nil
	}
	return err == nil, err
}
