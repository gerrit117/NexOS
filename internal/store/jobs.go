package store

import (
	"context"
	"database/sql"
	"errors"
	"time"
)

// Zustände eines Auftrags.
const (
	JobQueued    = "queued"
	JobRunning   = "running"
	JobPaused    = "paused"
	JobPausing   = "pausing"
	JobCanceling = "canceling"
	JobDone      = "done"
	JobFailed    = "failed"
	JobCanceled  = "canceled"
)

// Job ist ein Hintergrundauftrag.
type Job struct {
	WaitingRelease bool      `json:"waitingRelease,omitempty"`
	Scheduled      bool      `json:"scheduled,omitempty"`
	NeedsDecision  bool      `json:"needs_decision,omitempty"`
	Resumable      bool      `json:"resumable,omitempty"`
	ID             int64     `json:"id"`
	Kind           string    `json:"kind"`
	State          string    `json:"state"`
	Progress       int       `json:"progress"`
	Message        string    `json:"message"`
	Error          string    `json:"error,omitempty"`
	UserID         int64     `json:"user_id,omitempty"`
	CreatedAt      time.Time `json:"created_at"`
	StartedAt      time.Time `json:"started_at,omitzero"`
	FinishedAt     time.Time `json:"finished_at,omitzero"`
}

const jobCols = `id, kind, state, progress, message, error, COALESCE(user_id, 0), created_at, started_at, finished_at, copy_request IS NOT NULL, CASE WHEN state='paused' AND json_valid(CAST(copy_request AS TEXT)) THEN json_type(CAST(copy_request AS TEXT),'$.Question') IS 'object' ELSE 0 END, CASE WHEN state='paused' AND json_valid(CAST(copy_request AS TEXT)) THEN json_type(CAST(copy_request AS TEXT),'$.schedule') IS 'object' ELSE 0 END, CASE WHEN state='paused' AND json_valid(CAST(copy_request AS TEXT)) THEN json_type(CAST(copy_request AS TEXT),'$.waitingRelease') IS 'true' ELSE 0 END`

func unix(n int64) time.Time {
	if n == 0 {
		return time.Time{}
	}
	return time.Unix(n, 0)
}

func scanJob(sc interface{ Scan(...any) error }) (*Job, error) {
	var j Job
	var c, s, f int64
	if err := sc.Scan(&j.ID, &j.Kind, &j.State, &j.Progress, &j.Message, &j.Error, &j.UserID, &c, &s, &f, &j.Resumable, &j.NeedsDecision, &j.Scheduled, &j.WaitingRelease); err != nil {
		return nil, err
	}
	j.CreatedAt, j.StartedAt, j.FinishedAt = unix(c), unix(s), unix(f)
	return &j, nil
}

// CreateJob legt einen Auftrag im Zustand queued an. userID 0 = System.
func (s *Store) CreateJob(ctx context.Context, kind string, userID int64) (int64, error) {
	var uid any
	if userID > 0 {
		uid = userID
	}
	res, err := s.db.ExecContext(ctx, `INSERT INTO jobs (kind, user_id, created_at) VALUES (?, ?, ?)`, kind, uid, time.Now().Unix())
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

// StartJob setzt queued -> running. Liefert ErrNotFound, wenn der Auftrag nicht mehr wartet.
func (s *Store) StartJob(ctx context.Context, id int64) error {
	return s.jobExec(ctx, `UPDATE jobs SET state = CASE WHEN state='queued' THEN 'running' ELSE state END, started_at = ? WHERE id = ? AND (state='queued' OR (copy_request IS NOT NULL AND state IN ('pausing','canceling')))`, time.Now().Unix(), id)
}

// JobProgress meldet Fortschritt (0..100) und Meldung eines laufenden Auftrags.
func (s *Store) JobProgress(ctx context.Context, id int64, progress int, msg string) error {
	progress = min(max(progress, 0), 100)
	return s.jobExec(ctx, `UPDATE jobs SET progress = ?, message = ? WHERE id = ? AND (state='running' OR (copy_request IS NOT NULL AND state='pausing'))`, progress, msg, id)
}

// FinishJob schließt einen wartenden oder laufenden Auftrag ab (done, failed, canceled).
// Endzustände werden nicht überschrieben.
func (s *Store) FinishJob(ctx context.Context, id int64, state, errMsg string) error {
	if state != JobDone && state != JobFailed && state != JobCanceled {
		return errors.New("ungültiger endzustand")
	}
	q := `UPDATE jobs SET copy_request=NULL,state = ?, error = ?, finished_at = ?, progress = CASE WHEN ? = 'done' THEN 100 ELSE progress END
	      WHERE id = ? AND state IN ('queued', 'running','pausing','canceling')`
	return s.jobExec(ctx, q, state, errMsg, time.Now().Unix(), state, id)
}

func (s *Store) jobExec(ctx context.Context, q string, args ...any) error {
	res, err := s.db.ExecContext(ctx, q, args...)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

// JobByID liefert einen Auftrag.
func (s *Store) JobByID(ctx context.Context, id int64) (*Job, error) {
	j, err := scanJob(s.db.QueryRowContext(ctx, `SELECT `+jobCols+` FROM jobs WHERE id = ?`, id))
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	return j, err
}

// ListJobs liefert die neuesten Aufträge zuerst (höchstens limit, 1..500).
func (s *Store) ListJobs(ctx context.Context, limit int) ([]Job, error) {
	return s.JobHistory(ctx, limit, false)
}
func (s *Store) JobHistory(ctx context.Context, limit int, includeActive bool) ([]Job, error) {
	if limit <= 0 || limit > 500 {
		limit = 100
	}
	query := `SELECT ` + jobCols + ` FROM jobs ORDER BY id DESC LIMIT ?`
	if includeActive {
		query = `SELECT ` + jobCols + ` FROM jobs WHERE state IN ('running','queued','pausing','paused','canceling') OR id IN (SELECT id FROM jobs ORDER BY id DESC LIMIT ?) ORDER BY id DESC`
	}
	rows, err := s.db.QueryContext(ctx, query, limit)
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

// PurgeJobs löscht beendete Aufträge, die vor before beendet wurden.
// Wartende und laufende Aufträge bleiben immer erhalten.
func (s *Store) PurgeJobs(ctx context.Context, before time.Time) (int64, error) {
	res, err := s.db.ExecContext(ctx, `DELETE FROM jobs WHERE state IN ('done', 'failed', 'canceled')
		AND finished_at > 0 AND finished_at < ?`, before.Unix())
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

// Wiederaufnehmbare Kopien warten nach einem Neustart auf Freigabe.
func (s *Store) RecoverJobs(ctx context.Context) (int64, error) {
	if _, err := s.db.ExecContext(ctx, `UPDATE jobs SET state='paused', message='Unterbrochen', error='' WHERE copy_request IS NOT NULL AND state IN ('queued','running','pausing','canceling')`); err != nil {
		return 0, err
	}
	res, err := s.db.ExecContext(ctx, `UPDATE jobs SET state = 'failed', error = 'Durch Neustart unterbrochen', finished_at = ?
		WHERE state IN ('queued', 'running')`, time.Now().Unix())
	if err != nil {
		return 0, err
	}
	return res.RowsAffected()
}

func (s *Store) CreateTransfer(ctx context.Context, user int64, kind string, request []byte) (int64, error) {
	if kind != "files.copy" && kind != "files.move" {
		return 0, errors.New("Unbekannte Dateiaktion.")
	}
	res, e := s.db.ExecContext(ctx, `INSERT INTO jobs(kind,user_id,created_at,state,copy_request) VALUES(?,?,?,'paused',?)`, kind, user, time.Now().Unix(), request)
	if e != nil {
		return 0, e
	}
	return res.LastInsertId()
}
func (s *Store) CopyRequest(ctx context.Context, id, user int64) ([]byte, error) {
	var data []byte
	e := s.db.QueryRowContext(ctx, `SELECT copy_request FROM jobs WHERE id=? AND user_id=? AND kind IN ('files.copy','files.move') AND copy_request IS NOT NULL`, id, user).Scan(&data)
	return data, e
}
func (s *Store) CopyState(ctx context.Context, id int64, from, to, msg string) error {
	return s.jobExec(ctx, `UPDATE jobs SET state=?,message=?,error='' WHERE id=? AND state=? AND copy_request IS NOT NULL`, to, msg, id, from)
}
func (s *Store) ParkCopy(ctx context.Context, id int64, msg string) error {
	return s.jobExec(ctx, `UPDATE jobs SET state='paused',message=?,error='' WHERE id=? AND state IN ('running','queued','pausing','canceling') AND copy_request IS NOT NULL`, msg, id)
}

func (s *Store) PreparedCopy(ctx context.Context, id int64, data []byte) error {
	return s.jobExec(ctx, `UPDATE jobs SET copy_request=? WHERE id=? AND copy_request IS NOT NULL AND state IN ('running','pausing','canceling')`, data, id)
}

// Reject a stale dialog or a second answer from another browser tab.
func (s *Store) ResolveCopy(ctx context.Context, id int64, previous, updated []byte) error {
	return s.jobExec(ctx, `UPDATE jobs SET state='queued',message='',copy_request=? WHERE id=? AND state='paused' AND copy_request=?`, updated, id, previous)
}
