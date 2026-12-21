package store

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

// Schweregrade einer Meldung.
const (
	SeverityInfo     = "info"
	SeverityWarning  = "warning"
	SeverityCritical = "critical"
)

// ErrAlreadyAcked: die Meldung ist schon bestätigt.
var ErrAlreadyAcked = errors.New("bereits bestätigt")

// Notification ist eine Meldung der Benachrichtigungszentrale (ADR 0003).
type Notification struct {
	ID             int64     `json:"id"`
	Key            string    `json:"key"`
	Severity       string    `json:"severity"`
	Resource       string    `json:"resource"`
	Title          string    `json:"title"`
	Diagnosis      string    `json:"diagnosis"`
	Recommendation string    `json:"recommendation"`
	Count          int       `json:"count"`
	FirstSeen      time.Time `json:"first_seen"`
	LastSeen       time.Time `json:"last_seen"`
	AckedAt        time.Time `json:"acked_at,omitzero"`
	AckedBy        string    `json:"acked_by,omitempty"`
	ResolvedAt     time.Time `json:"resolved_at,omitzero"`
}

// NewNotification beschreibt ein festgestelltes Problem.
// Once: einmaliges Ereignis, das nicht von selbst verschwindet; die Bestätigung schließt es.
type NewNotification struct {
	Key, Severity, Resource, Title, Diagnosis, Recommendation string
	Once, Renew                                               bool
}

// NotificationSummary sind die Zähler für Glocke und Cockpit.
type NotificationSummary struct {
	Active          int `json:"active"`
	UnackedCritical int `json:"unacked_critical"`
	Warnings        int `json:"warnings"`
}

// SeverityRank ordnet Schweregrade; 0 = unbekannt.
func SeverityRank(s string) int {
	switch s {
	case SeverityInfo:
		return 1
	case SeverityWarning:
		return 2
	case SeverityCritical:
		return 3
	}
	return 0
}

const notifCols = `id, key, severity, resource, title, diagnosis, recommendation, count, first_seen, last_seen, acked_at, acked_by, resolved_at`

// notifActive: nicht behoben ODER (kritisch und unbestätigt).
const notifActive = `(resolved_at = 0 OR (severity = 'critical' AND acked_at = 0))`

type rowQuerier interface {
	QueryRowContext(ctx context.Context, q string, args ...any) *sql.Row
}

func scanNotification(sc scanner) (*Notification, error) {
	var n Notification
	var f, l, a, r int64
	if err := sc.Scan(&n.ID, &n.Key, &n.Severity, &n.Resource, &n.Title, &n.Diagnosis, &n.Recommendation,
		&n.Count, &f, &l, &a, &n.AckedBy, &r); err != nil {
		return nil, err
	}
	n.FirstSeen, n.LastSeen, n.AckedAt, n.ResolvedAt = unix(f), unix(l), unix(a), unix(r)
	return &n, nil
}

func notificationByID(ctx context.Context, q rowQuerier, id int64) (*Notification, error) {
	n, err := scanNotification(q.QueryRowContext(ctx, `SELECT `+notifCols+` FROM notifications WHERE id = ?`, id))
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	return n, err
}

// NotificationByID liefert eine Meldung.
func (s *Store) NotificationByID(ctx context.Context, id int64) (*Notification, error) {
	return notificationByID(ctx, s.db, id)
}

// RaiseNotification meldet ein Problem. Besteht für den Schlüssel schon eine aktive
// (unbehobene) Meldung, steigen nur count und last_seen; es entsteht keine Dublette.
// Steigt der Schweregrad, wird die Bestätigung aufgehoben. Ein behobenes Problem,
// das wiederkehrt, bekommt eine neue Meldung. changed ist true bei neuer Meldung oder
// geändertem Schweregrad.
func (s *Store) RaiseNotification(ctx context.Context, in NewNotification) (*Notification, bool, error) {
	if in.Key == "" || SeverityRank(in.Severity) == 0 {
		return nil, false, errors.New("ungültige meldung")
	}
	now := time.Now().Unix()
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, false, err
	}
	defer tx.Rollback()

	var id int64
	var changed bool
	cur, err := scanNotification(tx.QueryRowContext(ctx, `SELECT `+notifCols+` FROM notifications WHERE key = ? AND resolved_at = 0`, in.Key))
	switch {
	case errors.Is(err, sql.ErrNoRows):
		res, err := tx.ExecContext(ctx, `INSERT INTO notifications (key, severity, resource, title, diagnosis, recommendation, once, first_seen, last_seen)
			VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			in.Key, in.Severity, in.Resource, in.Title, in.Diagnosis, in.Recommendation, boolInt(in.Once), now, now)
		if err != nil {
			return nil, false, err
		}
		if id, err = res.LastInsertId(); err != nil {
			return nil, false, err
		}
		changed = true
	case err != nil:
		return nil, false, err
	default:
		id = cur.ID
		changed = cur.Severity != in.Severity || in.Renew
		q := `UPDATE notifications SET severity = ?, resource = ?, title = ?, diagnosis = ?, recommendation = ?, count = count + 1, last_seen = ?`
		if in.Renew || SeverityRank(in.Severity) > SeverityRank(cur.Severity) {
			q += `, acked_at = 0, acked_by = ''`
		}
		if _, err := tx.ExecContext(ctx, q+` WHERE id = ?`, in.Severity, in.Resource, in.Title, in.Diagnosis, in.Recommendation, now, id); err != nil {
			return nil, false, err
		}
	}
	n, err := notificationByID(ctx, tx, id)
	if err != nil {
		return nil, false, err
	}
	return n, changed, tx.Commit()
}

// ResolveNotification schließt die aktive Meldung zum Schlüssel (Ursache verschwunden).
// Liefert nil, nil, wenn es keine aktive Meldung gab.
func (s *Store) ResolveNotification(ctx context.Context, key string) (*Notification, error) {
	res, err := s.db.ExecContext(ctx, `UPDATE notifications SET resolved_at = ? WHERE key = ? AND resolved_at = 0`, time.Now().Unix(), key)
	if err != nil {
		return nil, err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return nil, nil
	}
	return scanNotification(s.db.QueryRowContext(ctx, `SELECT `+notifCols+` FROM notifications WHERE key = ? ORDER BY id DESC LIMIT 1`, key))
}

// AckNotification bestätigt eine Meldung. ErrNotFound: unbekannt; ErrAlreadyAcked: schon bestätigt.
// Einmalige Meldungen (Once) gelten mit der Bestätigung als erledigt.
func (s *Store) AckNotification(ctx context.Context, id int64, by string) (*Notification, error) {
	now := time.Now().Unix()
	res, err := s.db.ExecContext(ctx, `UPDATE notifications SET acked_at = ?, acked_by = ?,
		resolved_at = CASE WHEN once = 1 AND resolved_at = 0 THEN ? ELSE resolved_at END
		WHERE id = ? AND acked_at = 0`, now, by, now, id)
	if err != nil {
		return nil, err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		if _, err := notificationByID(ctx, s.db, id); err != nil {
			return nil, err
		}
		return nil, ErrAlreadyAcked
	}
	return notificationByID(ctx, s.db, id)
}

// ListNotifications liefert die neuesten Meldungen zuerst (höchstens limit, 1..500).
// activeOnly: nur aktive Meldungen (nicht behoben oder kritisch und unbestätigt).
func (s *Store) ListNotifications(ctx context.Context, activeOnly bool, limit int) ([]Notification, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	q := `SELECT ` + notifCols + ` FROM notifications`
	if activeOnly {
		q += ` WHERE ` + notifActive
	}
	rows, err := s.db.QueryContext(ctx, q+` ORDER BY id DESC LIMIT ?`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Notification{}
	for rows.Next() {
		n, err := scanNotification(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *n)
	}
	return out, rows.Err()
}

// NotificationCounts liefert die Zähler: aktive Meldungen, unbestätigte kritische, unbehobene Warnungen.
func (s *Store) NotificationCounts(ctx context.Context) (NotificationSummary, error) {
	var c NotificationSummary
	err := s.db.QueryRowContext(ctx, `SELECT COUNT(*),
		COALESCE(SUM(CASE WHEN severity = 'critical' AND acked_at = 0 THEN 1 ELSE 0 END), 0),
		COALESCE(SUM(CASE WHEN severity = 'warning' AND resolved_at = 0 THEN 1 ELSE 0 END), 0)
		FROM notifications WHERE `+notifActive).Scan(&c.Active, &c.UnackedCritical, &c.Warnings)
	return c, err
}

// OpenNotificationKeys liefert die Schlüssel aller unbehobenen Meldungen.
func (s *Store) OpenNotificationKeys(ctx context.Context) ([]string, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT key FROM notifications WHERE resolved_at = 0`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []string{}
	for rows.Next() {
		var k string
		if err := rows.Scan(&k); err != nil {
			return nil, err
		}
		out = append(out, k)
	}
	return out, rows.Err()
}

// PurgeNotifications löscht behobene Meldungen, die vor before behoben wurden.
// Unbehobene Meldungen und kritische, noch unbestätigte bleiben immer erhalten.
func (s *Store) PurgeNotifications(ctx context.Context, before time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, `DELETE FROM notifications WHERE resolved_at > 0 AND resolved_at < ?
		AND (acked_at > 0 OR severity <> 'critical')`, before.Unix())
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// RaiseNotificationIfAbsent legt eine Meldung nur an, wenn es zum Schlüssel noch gar keine
// gibt, auch keine behobene oder bestätigte. Eine vorhandene Meldung bleibt unberührt, auch
// count und last_seen. created ist true, wenn die Meldung neu entstanden ist. Gedacht für
// einmalige Ereignisse (zum Beispiel fehlgeschlagene Aufträge), die höchstens einmal
// gemeldet werden dürfen.
func (s *Store) RaiseNotificationIfAbsent(ctx context.Context, in NewNotification) (*Notification, bool, error) {
	if in.Key == "" || SeverityRank(in.Severity) == 0 {
		return nil, false, errors.New("ungültige meldung")
	}
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, false, err
	}
	defer tx.Rollback()

	var one int
	err = tx.QueryRowContext(ctx, `SELECT 1 FROM notifications WHERE key = ? LIMIT 1`, in.Key).Scan(&one)
	switch {
	case err == nil:
		return nil, false, nil
	case !errors.Is(err, sql.ErrNoRows):
		return nil, false, err
	}
	now := time.Now().Unix()
	res, err := tx.ExecContext(ctx, `INSERT INTO notifications (key, severity, resource, title, diagnosis, recommendation, once, first_seen, last_seen)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		in.Key, in.Severity, in.Resource, in.Title, in.Diagnosis, in.Recommendation, boolInt(in.Once), now, now)
	if err != nil {
		return nil, false, err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return nil, false, err
	}
	n, err := notificationByID(ctx, tx, id)
	if err != nil {
		return nil, false, err
	}
	return n, true, tx.Commit()
}

// FailedJobsWithoutNotification liefert fehlgeschlagene Aufträge, zu denen es keine Meldung
// mit dem Schlüssel keyPrefix+<id> gibt (auch keine behobene). Aufträge, die vor since
// endeten, bleiben außen vor (ohne Endzeit zählt die Anlagezeit). Älteste zuerst, höchstens limit.
func (s *Store) FailedJobsWithoutNotification(ctx context.Context, since time.Time, keyPrefix string, limit int) ([]Job, error) {
	if limit <= 0 {
		limit = 100
	}
	rows, err := s.db.QueryContext(ctx, `SELECT `+jobCols+` FROM jobs
		WHERE state = 'failed'
		AND (CASE WHEN finished_at > 0 THEN finished_at ELSE created_at END) >= ?
		AND NOT EXISTS (SELECT 1 FROM notifications WHERE notifications.key = ? || jobs.id)
		ORDER BY id LIMIT ?`, since.Unix(), keyPrefix, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Job{}
	for rows.Next() {
		j, err := scanJob(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *j)
	}
	return out, rows.Err()
}
