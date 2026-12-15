package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/url"
)

type BackupProfile struct {
	Name    string   `json:"name"`
	Sources []string `json:"sources"`
	Exclude []string `json:"exclude"`
	Target  string   `json:"target"`
}

func (s *Store) SaveBackupProfile(ctx context.Context, p BackupProfile) error {
	b, err := json.Marshal(p)
	if err != nil {
		return err
	}
	_, err = s.db.ExecContext(ctx, `INSERT INTO backup_profiles (name, selection) VALUES (?, ?) ON CONFLICT(name) DO UPDATE SET selection=excluded.selection`, p.Name, string(b))
	return err
}

func (s *Store) BackupProfiles(ctx context.Context) ([]BackupProfile, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT selection FROM backup_profiles ORDER BY name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []BackupProfile{}
	for rows.Next() {
		var b string
		var p BackupProfile
		if err := rows.Scan(&b); err != nil {
			return nil, err
		}
		if err := json.Unmarshal([]byte(b), &p); err != nil {
			return nil, err
		}
		out = append(out, p)
	}
	return out, rows.Err()
}

func (s *Store) DeleteBackupProfile(ctx context.Context, name string) error {
	_, err := s.db.ExecContext(ctx, `DELETE FROM backup_profiles WHERE name=?`, name)
	return err
}

// fileURI baut eine SQLite-URI mit maskierten Sonderzeichen im Pfad.
func fileURI(path, query string) string {
	return (&url.URL{Scheme: "file", Path: path, RawQuery: query}).String()
}

// BackupSnapshot erzeugt ein konsistentes Einzeldatei-Abbild einschließlich WAL.
// dest stammt ausschließlich aus dem privaten temporären Arbeitsverzeichnis.
//
// Das Abbild entsteht über eine eigene, schreibgeschützte Verbindung. Die einzige
// Hauptverbindung des Stores bleibt frei, sonst stünde bei großer Datenbank die
// ganze Weboberfläche (auch die Sitzungsprüfung) für die Dauer still. Im WAL-Modus
// blockieren sich Leser und Schreiber nicht.
func (s *Store) BackupSnapshot(ctx context.Context, dest string) error {
	if s.path == "" {
		return errors.New("kein Datenbankpfad")
	}
	src, err := sql.Open("sqlite", fileURI(s.path, "mode=ro&_pragma=busy_timeout(5000)"))
	if err != nil {
		return err
	}
	defer src.Close()
	src.SetMaxOpenConns(1)
	if _, err := src.ExecContext(ctx, `VACUUM INTO ?`, dest); err != nil {
		return err
	}
	db, err := sql.Open("sqlite", fileURI(dest, "mode=ro"))
	if err != nil {
		return err
	}
	defer db.Close()
	var result string
	if err := db.QueryRowContext(ctx, `PRAGMA integrity_check`).Scan(&result); err != nil {
		return err
	}
	if result != "ok" {
		return errors.New("Datenbankabbild beschädigt")
	}
	return nil
}
