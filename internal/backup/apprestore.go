package backup

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"regexp"
	"slices"
	"strings"
	"time"
)

var ProfileID = regexp.MustCompile("^[0-9a-f]{32}$")

type AppSnapshot struct {
	Profile string    `json:"profile,omitempty"`
	Frozen  bool      `json:"frozen,omitempty"`
	ID      string    `json:"id"`
	Time    time.Time `json:"time"`
}

var snapshotID = regexp.MustCompile("^[a-f0-9]{64}$")

func (a *AppArchive) AppSnapshots(ctx context.Context) ([]AppSnapshot, error) {
	var buf bytes.Buffer
	if e := a.run(ctx, nil, &buf, "snapshots", "--json", "--tag", "nexos-appdata-v1"); e != nil {
		return nil, e
	}
	var rows []struct {
		AppSnapshot
		Tags  []string `json:"tags"`
		Paths []string `json:"paths"`
	}
	if json.Unmarshal(buf.Bytes(), &rows) != nil {
		return nil, errors.New("Sicherungsstände nicht lesbar.")
	}
	out := []AppSnapshot{}
	for _, row := range rows {
		if snapshotID.MatchString(row.ID) && slices.Equal(row.Paths, []string{"/appdata.tar"}) {
			row.Profile = ""
			row.Frozen = false
			if !slices.Contains(row.Tags, "nexos-appdata-v1") {
				continue
			}
			if len(row.Tags) != 1 {
				if len(row.Tags) != 2 {
					continue
				}
				for _, tag := range row.Tags {
					for _, prefix := range []string{"nx-plan-", "nx-frozen-"} {
						if id, ok := strings.CutPrefix(tag, prefix); ok && ProfileID.MatchString(id) {
							row.Profile = id
							row.Frozen = prefix == "nx-frozen-"
						}
					}
				}
				if row.Profile == "" {
					continue
				}
			}
			out = append(out, row.AppSnapshot)
		}
	}
	slices.SortFunc(out, func(a, b AppSnapshot) int { return b.Time.Compare(a.Time) })
	return out, nil
}

func (a *AppArchive) ReadApp(ctx context.Context, id string, read func(io.Reader) error) error {
	rows, e := a.AppSnapshots(ctx)
	if e != nil {
		return e
	}
	if !slices.ContainsFunc(rows, func(row AppSnapshot) bool { return row.ID == id }) {
		return errors.New("Kein geprüfter Appdata-Stand mit dieser Kennung.")
	}
	r, w := io.Pipe()
	work, cancel := context.WithCancel(ctx)
	defer cancel()
	done := make(chan error, 1)
	go func() {
		err := a.run(work, nil, w, "dump", id, "/appdata.tar")
		w.CloseWithError(err)
		done <- err
	}()
	e = read(r)
	if e != nil {
		cancel()
	}
	r.Close()
	err := <-done
	if e != nil {
		return e
	}
	return err
}
