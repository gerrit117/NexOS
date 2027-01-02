// Package store kapselt die interne NexOS-Systemdatenbank (SQLite).
package store

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"path/filepath"
	"strings"
	"time"

	_ "modernc.org/sqlite"
)

var ErrNotFound = errors.New("nicht gefunden")

type Store struct {
	db   *sql.DB
	path string // absoluter Pfad der Datenbankdatei
}

type User struct {
	ID           int64
	Username     string
	PasswordHash string
	IsAdmin      bool
	Advanced     bool
	Disabled     bool
	CreatedAt    time.Time
	TOTPSecret   string // verschlüsselt; leer = 2FA aus
	TOTPPending  string // verschlüsselt; Schlüssel während der Einrichtung
	TOTPLast     uint64 // zuletzt verwendetes Zeitfenster (Schutz vor Wiederverwendung)
}

func (u *User) TwoFactor() bool { return u.TOTPSecret != "" }

type Session struct {
	TokenHash string
	UserID    int64
	CreatedAt time.Time
	ExpiresAt time.Time
}

type AuditEntry struct {
	ID       int64     `json:"id"`
	Time     time.Time `json:"time"`
	UserID   *int64    `json:"userId,omitempty"`
	Username string    `json:"username"`
	Action   string    `json:"action"`
	Target   string    `json:"target"`
	Result   string    `json:"result"`
	IP       string    `json:"ip"`
	Detail   string    `json:"detail"`
}

const schema = `
CREATE TABLE IF NOT EXISTS users (
	id            INTEGER PRIMARY KEY AUTOINCREMENT,
	username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
	password_hash TEXT NOT NULL,
	is_admin      INTEGER NOT NULL DEFAULT 0,
	advanced      INTEGER NOT NULL DEFAULT 0,
	disabled      INTEGER NOT NULL DEFAULT 0,
	created_at    INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS app_database_plans (
 engine TEXT NOT NULL, db_name TEXT NOT NULL, target TEXT NOT NULL, clock TEXT NOT NULL, owner INTEGER NOT NULL,
 sealed TEXT NOT NULL, next_run INTEGER NOT NULL, revision TEXT NOT NULL, last_job INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(engine,db_name)
);
CREATE TABLE IF NOT EXISTS app_database_links (
 engine TEXT NOT NULL, db_name TEXT NOT NULL, app_id TEXT NOT NULL, app_name TEXT NOT NULL,
 PRIMARY KEY(engine,db_name,app_id)
);
CREATE TABLE IF NOT EXISTS app_database_rotations (
 engine TEXT NOT NULL, db_name TEXT NOT NULL, candidate TEXT NOT NULL,
 PRIMARY KEY(engine,db_name)
);
CREATE TABLE IF NOT EXISTS app_databases (
 engine TEXT NOT NULL, db_name TEXT NOT NULL, sealed TEXT NOT NULL, ready INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(engine,db_name)
);
CREATE TABLE IF NOT EXISTS smart_samples (
 device TEXT NOT NULL, stamp INTEGER NOT NULL, reading TEXT NOT NULL,
 PRIMARY KEY(device,stamp)
);
CREATE INDEX IF NOT EXISTS smart_age ON smart_samples(stamp);
CREATE TABLE IF NOT EXISTS import_drafts (
 user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL, draft TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS import_checks (
 user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL, job_id INTEGER NOT NULL, guid TEXT NOT NULL, name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS storage_roles (
 id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, assignments TEXT NOT NULL
);
INSERT OR IGNORE INTO storage_roles VALUES (1,0,'{}');
CREATE TABLE IF NOT EXISTS storage_rules (
 id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, assignments TEXT NOT NULL
);
INSERT OR IGNORE INTO storage_rules VALUES (1,0,'{}');
CREATE TABLE IF NOT EXISTS docker_target (
 id INTEGER PRIMARY KEY CHECK(id=1),
 guid TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS docker_app_pending (id INTEGER PRIMARY KEY CHECK(id=1), plan TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS docker_appdata (
 id INTEGER PRIMARY KEY CHECK(id=1),
 share_id TEXT NOT NULL,
 subpath TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS docker_layout (
 user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL,
 data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS docker_timers (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 owner INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 data TEXT NOT NULL,
 enabled INTEGER NOT NULL DEFAULT 1,
 last_day TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS app_plans(id TEXT PRIMARY KEY,data TEXT NOT NULL,secret TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS docker_updates (
 id INTEGER PRIMARY KEY CHECK(id=1),
 data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS docker_templates (
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name TEXT NOT NULL COLLATE NOCASE,
 plan TEXT NOT NULL,
 PRIMARY KEY (user_id,name)
);
CREATE TABLE IF NOT EXISTS permissions (
	user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	perm    TEXT NOT NULL,
	PRIMARY KEY (user_id, perm)
);
CREATE TABLE IF NOT EXISTS sessions (
	token_hash TEXT PRIMARY KEY,
	user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
	created_at INTEGER NOT NULL,
	expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS audit (
	id       INTEGER PRIMARY KEY AUTOINCREMENT,
	ts       INTEGER NOT NULL,
	user_id  INTEGER,
	username TEXT NOT NULL DEFAULT '',
	action   TEXT NOT NULL,
	target   TEXT NOT NULL DEFAULT '',
	result   TEXT NOT NULL,
	ip       TEXT NOT NULL DEFAULT '',
	detail   TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS audit_ts ON audit(ts);
`

// migrations bringen eine bestehende Datenbank schrittweise auf den aktuellen Stand.
// Die Nummer steht in PRAGMA user_version. Neue Schritte nur anhängen, nie ändern.
var migrations = []string{
	// 1: Zwei-Faktor-Anmeldung
	`ALTER TABLE users ADD COLUMN totp_secret TEXT NOT NULL DEFAULT '';
	 ALTER TABLE users ADD COLUMN totp_pending TEXT NOT NULL DEFAULT '';
	 ALTER TABLE users ADD COLUMN totp_last INTEGER NOT NULL DEFAULT 0;
	 CREATE TABLE IF NOT EXISTS recovery_codes (
		user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
		code_hash TEXT NOT NULL,
		used_at   INTEGER,
		PRIMARY KEY (user_id, code_hash)
	 );`,
	// 2: FRITZ!Box-Anbindung (eine Box, Passwort mit secret.Box versiegelt)
	`CREATE TABLE IF NOT EXISTS fritzbox (
		id         INTEGER PRIMARY KEY CHECK (id = 1),
		addr       TEXT NOT NULL,
		port       INTEGER NOT NULL DEFAULT 49443,
		username   TEXT NOT NULL,
		password   TEXT NOT NULL,
		pin_sha256 TEXT NOT NULL,
		updated_at INTEGER NOT NULL
	 );`,
	// 3: Router-Art, damit später andere Router als die FRITZ!Box möglich sind
	`ALTER TABLE fritzbox ADD COLUMN kind TEXT NOT NULL DEFAULT 'fritzbox';`,
	// 4: IP-Verlauf der Geräte im Heimnetz (Hinweis bei IP-Wechsel)
	`CREATE TABLE IF NOT EXISTS host_ips (
		mac        TEXT PRIMARY KEY,
		ip         TEXT NOT NULL,
		prev_ip    TEXT NOT NULL DEFAULT '',
		changed_at INTEGER NOT NULL DEFAULT 0,
		acked      INTEGER NOT NULL DEFAULT 0
	 );`,
	// 5: Hintergrundaufträge (Jobs) mit Fortschritt
	`CREATE TABLE IF NOT EXISTS jobs (
		id          INTEGER PRIMARY KEY AUTOINCREMENT,
		kind        TEXT NOT NULL,
		state       TEXT NOT NULL DEFAULT 'queued',
		progress    INTEGER NOT NULL DEFAULT 0,
		message     TEXT NOT NULL DEFAULT '',
		error       TEXT NOT NULL DEFAULT '',
		user_id     INTEGER,
		created_at  INTEGER NOT NULL,
		started_at  INTEGER NOT NULL DEFAULT 0,
		finished_at INTEGER NOT NULL DEFAULT 0
	 );
	 CREATE INDEX IF NOT EXISTS jobs_state ON jobs(state);`,
	// 6: Benachrichtigungszentrale (ADR 0003); höchstens eine aktive Meldung je Schlüssel
	`CREATE TABLE IF NOT EXISTS notifications (
		id             INTEGER PRIMARY KEY AUTOINCREMENT,
		key            TEXT NOT NULL,
		severity       TEXT NOT NULL,
		resource       TEXT NOT NULL DEFAULT '',
		title          TEXT NOT NULL,
		diagnosis      TEXT NOT NULL DEFAULT '',
		recommendation TEXT NOT NULL DEFAULT '',
		count          INTEGER NOT NULL DEFAULT 1,
		once           INTEGER NOT NULL DEFAULT 0,
		first_seen     INTEGER NOT NULL,
		last_seen      INTEGER NOT NULL,
		acked_at       INTEGER NOT NULL DEFAULT 0,
		acked_by       TEXT NOT NULL DEFAULT '',
		resolved_at    INTEGER NOT NULL DEFAULT 0
	 );
	 CREATE UNIQUE INDEX IF NOT EXISTS notifications_active_key ON notifications(key) WHERE resolved_at = 0;
	 CREATE INDEX IF NOT EXISTS notifications_resolved ON notifications(resolved_at);`,
	// 7: Nur die Auswahl, niemals das Archivpasswort oder einen Zeitplan.
	`CREATE TABLE backup_profiles (name TEXT PRIMARY KEY, selection TEXT NOT NULL);`,
	// 8: Aktivierung der Plugins (ADR 0009). Kein Eintrag = Standard aus dem Code.
	`CREATE TABLE plugin_state (
		name       TEXT PRIMARY KEY,
		enabled    INTEGER NOT NULL,
		updated_at INTEGER NOT NULL
	 );`,
	// 9: Private Fortsetzungsdaten. Kein Bestandteil der öffentlichen Job-Antwort.
	`ALTER TABLE jobs ADD COLUMN copy_request BLOB;`,
}

func migrate(db *sql.DB) error {
	var v int
	if err := db.QueryRow(`PRAGMA user_version`).Scan(&v); err != nil {
		return err
	}
	for i := v; i < len(migrations); i++ {
		tx, err := db.Begin()
		if err != nil {
			return err
		}
		if _, err := tx.Exec(migrations[i]); err != nil {
			tx.Rollback()
			return fmt.Errorf("migration %d: %w", i+1, err)
		}
		if _, err := tx.Exec(fmt.Sprintf(`PRAGMA user_version = %d`, i+1)); err != nil {
			tx.Rollback()
			return err
		}
		if err := tx.Commit(); err != nil {
			return err
		}
	}
	return nil
}

// Open öffnet (bzw. erstellt) die Datenbankdatei und legt das Schema an.
func Open(path string) (*Store, error) {
	dsn := fmt.Sprintf("file:%s?_pragma=foreign_keys(1)&_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)&_pragma=synchronous(NORMAL)", path)
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(schema); err != nil {
		db.Close()
		return nil, fmt.Errorf("schema: %w", err)
	}
	if err := migrate(db); err != nil {
		db.Close()
		return nil, err
	}
	abs, err := filepath.Abs(path)
	if err != nil {
		db.Close()
		return nil, err
	}
	return &Store{db: db, path: abs}, nil
}

func (s *Store) Close() error { return s.db.Close() }

func (s *Store) CountUsers(ctx context.Context) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM users`).Scan(&n)
	return n, err
}

func (s *Store) CreateUser(ctx context.Context, username, hash string, isAdmin bool, perms []string) (int64, error) {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()
	res, err := tx.ExecContext(ctx,
		`INSERT INTO users (username, password_hash, is_admin, created_at) VALUES (?, ?, ?, ?)`,
		username, hash, boolInt(isAdmin), time.Now().Unix())
	if err != nil {
		if strings.Contains(err.Error(), "UNIQUE") {
			return 0, fmt.Errorf("benutzername bereits vergeben")
		}
		return 0, err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return 0, err
	}
	for _, p := range perms {
		if _, err := tx.ExecContext(ctx, `INSERT OR IGNORE INTO permissions (user_id, perm) VALUES (?, ?)`, id, p); err != nil {
			return 0, err
		}
	}
	return id, tx.Commit()
}

type scanner interface{ Scan(dest ...any) error }

func scanUser(row scanner) (*User, error) {
	var u User
	var admin, adv, dis int
	var created, last int64
	err := row.Scan(&u.ID, &u.Username, &u.PasswordHash, &admin, &adv, &dis, &created,
		&u.TOTPSecret, &u.TOTPPending, &last)
	if err != nil {
		return nil, err
	}
	u.IsAdmin, u.Advanced, u.Disabled = admin == 1, adv == 1, dis == 1
	u.CreatedAt = time.Unix(created, 0)
	u.TOTPLast = uint64(last)
	return &u, nil
}

func (s *Store) userFrom(row *sql.Row) (*User, error) {
	u, err := scanUser(row)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	return u, err
}

const userCols = `id, username, password_hash, is_admin, advanced, disabled, created_at, totp_secret, totp_pending, totp_last`

func (s *Store) UserByName(ctx context.Context, name string) (*User, error) {
	return s.userFrom(s.db.QueryRowContext(ctx, `SELECT `+userCols+` FROM users WHERE username = ?`, name))
}

func (s *Store) UserByID(ctx context.Context, id int64) (*User, error) {
	return s.userFrom(s.db.QueryRowContext(ctx, `SELECT `+userCols+` FROM users WHERE id = ?`, id))
}

func (s *Store) ListUsers(ctx context.Context) ([]User, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT `+userCols+` FROM users ORDER BY id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []User
	for rows.Next() {
		u, err := scanUser(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *u)
	}
	return out, rows.Err()
}

// ---------- Zwei-Faktor-Anmeldung ----------

func (s *Store) SetTOTPPending(ctx context.Context, userID int64, sealed string) error {
	_, err := s.db.ExecContext(ctx, `UPDATE users SET totp_pending = ? WHERE id = ?`, sealed, userID)
	return err
}

// EnableTOTP übernimmt den Schlüssel aus der Einrichtung und ersetzt alle Wiederherstellungscodes.
func (s *Store) EnableTOTP(ctx context.Context, userID int64, sealed string, counter uint64, recoveryHashes []string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.ExecContext(ctx,
		`UPDATE users SET totp_secret = ?, totp_pending = '', totp_last = ? WHERE id = ?`,
		sealed, int64(counter), userID); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM recovery_codes WHERE user_id = ?`, userID); err != nil {
		return err
	}
	for _, h := range recoveryHashes {
		if _, err := tx.ExecContext(ctx, `INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)`, userID, h); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *Store) DisableTOTP(ctx context.Context, userID int64) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.ExecContext(ctx,
		`UPDATE users SET totp_secret = '', totp_pending = '', totp_last = 0 WHERE id = ?`, userID); err != nil {
		return err
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM recovery_codes WHERE user_id = ?`, userID); err != nil {
		return err
	}
	return tx.Commit()
}

// UseTOTPCounter merkt sich das verwendete Zeitfenster. Liefert false, wenn es bereits
// verbraucht war (gleichzeitige Anmeldung mit demselben Code).
func (s *Store) UseTOTPCounter(ctx context.Context, userID int64, counter uint64) (bool, error) {
	res, err := s.db.ExecContext(ctx,
		`UPDATE users SET totp_last = ? WHERE id = ? AND totp_last < ?`, int64(counter), userID, int64(counter))
	if err != nil {
		return false, err
	}
	n, _ := res.RowsAffected()
	return n == 1, nil
}

// UseRecoveryCode verbraucht einen Wiederherstellungscode. Liefert false, wenn er unbekannt
// oder schon benutzt ist.
func (s *Store) UseRecoveryCode(ctx context.Context, userID int64, hash string) (bool, error) {
	res, err := s.db.ExecContext(ctx,
		`UPDATE recovery_codes SET used_at = ? WHERE user_id = ? AND code_hash = ? AND used_at IS NULL`,
		time.Now().Unix(), userID, hash)
	if err != nil {
		return false, err
	}
	n, _ := res.RowsAffected()
	return n == 1, nil
}

func (s *Store) RemainingRecoveryCodes(ctx context.Context, userID int64) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx,
		`SELECT COUNT(*) FROM recovery_codes WHERE user_id = ? AND used_at IS NULL`, userID).Scan(&n)
	return n, err
}

func (s *Store) Permissions(ctx context.Context, userID int64) ([]string, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT perm FROM permissions WHERE user_id = ? ORDER BY perm`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []string{}
	for rows.Next() {
		var p string
		if err := rows.Scan(&p); err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

// SetAccess ersetzt Admin-Status und Einzelrechte eines Benutzers.
func (s *Store) SetAccess(ctx context.Context, userID int64, isAdmin bool, perms []string) error {
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	res, err := tx.ExecContext(ctx, `UPDATE users SET is_admin = ? WHERE id = ?`, boolInt(isAdmin), userID)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	if _, err := tx.ExecContext(ctx, `DELETE FROM permissions WHERE user_id = ?`, userID); err != nil {
		return err
	}
	for _, p := range perms {
		if _, err := tx.ExecContext(ctx, `INSERT INTO permissions (user_id, perm) VALUES (?, ?)`, userID, p); err != nil {
			return err
		}
	}
	return tx.Commit()
}

func (s *Store) CountAdmins(ctx context.Context) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx, `SELECT COUNT(*) FROM users WHERE is_admin = 1 AND disabled = 0`).Scan(&n)
	return n, err
}

func (s *Store) SetAdvanced(ctx context.Context, userID int64, on bool) error {
	_, err := s.db.ExecContext(ctx, `UPDATE users SET advanced = ? WHERE id = ?`, boolInt(on), userID)
	return err
}

func (s *Store) CreateSession(ctx context.Context, sess Session) error {
	_, err := s.db.ExecContext(ctx,
		`INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`,
		sess.TokenHash, sess.UserID, sess.CreatedAt.Unix(), sess.ExpiresAt.Unix())
	return err
}

func (s *Store) SessionByHash(ctx context.Context, hash string) (*Session, error) {
	var sess Session
	var c, e int64
	err := s.db.QueryRowContext(ctx,
		`SELECT token_hash, user_id, created_at, expires_at FROM sessions WHERE token_hash = ?`, hash).
		Scan(&sess.TokenHash, &sess.UserID, &c, &e)
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}
	sess.CreatedAt, sess.ExpiresAt = time.Unix(c, 0), time.Unix(e, 0)
	return &sess, nil
}

func (s *Store) DeleteSession(ctx context.Context, hash string) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE token_hash = ?`, hash)
	return err
}

func (s *Store) DeleteUserSessions(ctx context.Context, userID int64) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE user_id = ?`, userID)
	return err
}

func (s *Store) PurgeExpiredSessions(ctx context.Context) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM sessions WHERE expires_at < ?`, time.Now().Unix())
	return err
}

func (s *Store) AddAudit(ctx context.Context, e AuditEntry) error {
	_, err := s.db.ExecContext(ctx,
		`INSERT INTO audit (ts, user_id, username, action, target, result, ip, detail) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		time.Now().Unix(), e.UserID, e.Username, e.Action, e.Target, e.Result, e.IP, e.Detail)
	return err
}

func (s *Store) ListAudit(ctx context.Context, limit int) ([]AuditEntry, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	rows, err := s.db.QueryContext(ctx,
		`SELECT id, ts, user_id, username, action, target, result, ip, detail FROM audit ORDER BY id DESC LIMIT ?`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []AuditEntry{}
	for rows.Next() {
		var e AuditEntry
		var ts int64
		var uid sql.NullInt64
		if err := rows.Scan(&e.ID, &ts, &uid, &e.Username, &e.Action, &e.Target, &e.Result, &e.IP, &e.Detail); err != nil {
			return nil, err
		}
		e.Time = time.Unix(ts, 0)
		if uid.Valid {
			v := uid.Int64
			e.UserID = &v
		}
		out = append(out, e)
	}
	return out, rows.Err()
}

func boolInt(b bool) int {
	if b {
		return 1
	}
	return 0
}
