package store

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

type DockerFolder struct {
	Name   string `json:"name"`
	Icon   string `json:"icon"`
	Closed bool   `json:"closed"`
}
type DockerCard struct {
	Alias  string   `json:"alias"`
	Icon   string   `json:"icon"`
	Folder string   `json:"folder"`
	Tags   []string `json:"tags"`
}
type DockerLayout struct {
	Revision int64                 `json:"revision"`
	Folders  []DockerFolder        `json:"folders"`
	Cards    map[string]DockerCard `json:"cards"`
}

var dockerKey = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,254}$`)

func (d DockerLayout) Valid() bool {
	text := func(s string, n int) bool {
		return s == strings.TrimSpace(s) && utf8.RuneCountInString(s) <= n && strings.IndexFunc(s, unicode.IsControl) < 0
	}
	if d.Revision < 0 || d.Folders == nil || d.Cards == nil || len(d.Folders) > 128 || len(d.Cards) > 2000 {
		return false
	}
	names := map[string]bool{"": true}
	keys := map[string]bool{}
	for _, f := range d.Folders {
		key := strings.ToLower(f.Name)
		if f.Name == "" || keys[key] || !text(f.Name, 48) || !text(f.Icon, 8) {
			return false
		}
		names[f.Name] = true
		keys[key] = true
	}
	for name, c := range d.Cards {
		if !dockerKey.MatchString(name) || !names[c.Folder] || !text(c.Alias, 64) || !text(c.Icon, 8) || c.Tags == nil || len(c.Tags) > 12 {
			return false
		}
		for _, t := range c.Tags {
			if t == "" || !text(t, 32) {
				return false
			}
		}
	}
	return true
}
func (s *Store) DockerLayout(ctx context.Context, user int64) (DockerLayout, error) {
	d := DockerLayout{Folders: []DockerFolder{}, Cards: map[string]DockerCard{}}
	var raw string
	err := s.db.QueryRowContext(ctx, "SELECT data FROM docker_layout WHERE user_id=?", user).Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		return d, nil
	}
	if err != nil {
		return d, err
	}
	err = json.Unmarshal([]byte(raw), &d)
	return d, err
}
func (s *Store) SaveDockerLayout(ctx context.Context, user int64, d DockerLayout) (bool, error) {
	if !d.Valid() {
		return false, errors.New("Ungültige Ansicht.")
	}
	d.Revision++
	raw, err := json.Marshal(d)
	if err != nil {
		return false, err
	}
	var res sql.Result
	if d.Revision == 1 {
		res, err = s.db.ExecContext(ctx, "INSERT INTO docker_layout(user_id,revision,data) VALUES(?,1,?) ON CONFLICT(user_id) DO NOTHING", user, string(raw))
	} else {
		res, err = s.db.ExecContext(ctx, "UPDATE docker_layout SET revision=?, data=? WHERE user_id=? AND revision=?", d.Revision, string(raw), user, d.Revision-1)
	}
	if err != nil {
		return false, err
	}
	n, err := res.RowsAffected()
	return n == 1, err
}
