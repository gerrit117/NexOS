package store

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"errors"
	"image/png"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

type DockerFolder struct {
	Picture string `json:"picture,omitempty"`
	Name    string `json:"name"`
	Icon    string `json:"icon"`
	Closed  bool   `json:"closed"`
}
type DockerCard struct {
	Picture  string   `json:"picture,omitempty"`
	Favorite bool     `json:"favorite,omitempty"`
	Pinned   bool     `json:"pinned,omitempty"`
	Rank     int      `json:"rank,omitempty"`
	Alias    string   `json:"alias"`
	Icon     string   `json:"icon"`
	Folder   string   `json:"folder"`
	Tags     []string `json:"tags"`
}
type DockerLayout struct {
	Mode     string                `json:"mode,omitempty"`
	CPU      bool                  `json:"cpu,omitempty"`
	RAM      bool                  `json:"ram,omitempty"`
	Network  bool                  `json:"network,omitempty"`
	Revision int64                 `json:"revision"`
	Folders  []DockerFolder        `json:"folders"`
	Cards    map[string]DockerCard `json:"cards"`
}

var dockerKey = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,254}$`)

func validPicture(data string) bool {
	if data == "" {
		return true
	}
	if len(data) > 48*1024 {
		return false
	}
	raw, e := base64.StdEncoding.Strict().DecodeString(data)
	if e != nil {
		return false
	}
	config, e := png.DecodeConfig(bytes.NewReader(raw))
	if e != nil || config.Width > 96 || config.Height > 96 {
		return false
	}
	r := bytes.NewReader(raw)
	_, e = png.Decode(r)
	return e == nil && r.Len() == 0
}
func (d DockerLayout) Valid() bool {
	switch d.Mode {
	case "", "tiles", "list", "compact":
	default:
		return false
	}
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
		if f.Name == "" || keys[key] || !text(f.Name, 48) || !text(f.Icon, 8) || !validPicture(f.Picture) {
			return false
		}
		names[f.Name] = true
		keys[key] = true
	}
	for name, c := range d.Cards {
		if c.Rank < 0 || c.Rank > 2000 || !validPicture(c.Picture) || !dockerKey.MatchString(name) || !names[c.Folder] || !text(c.Alias, 64) || !text(c.Icon, 8) || c.Tags == nil || len(c.Tags) > 12 {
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
