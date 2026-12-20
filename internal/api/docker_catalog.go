package api

import (
	"bytes"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"strings"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/rbac"
)

type catalogApp struct {
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Icon        string   `json:"icon"`
	Repo        string   `json:"repo"`
	Tag         string   `json:"tag"`
	Host        int      `json:"host"`
	Container   int      `json:"container"`
	Target      string   `json:"target"`
	Keys        []string `json:"keys"`
}

//go:embed catalog/*.json
var catalogFiles embed.FS

func loadCatalog(files fs.FS) ([]catalogApp, error) {
	paths, err := fs.Glob(files, "catalog/*.json")
	if err != nil || len(paths) == 0 {
		return nil, errors.New("Keine App-Vorlagen gefunden.")
	}
	apps := []catalogApp{}
	seen := map[string]bool{}
	for _, path := range paths {
		raw, err := fs.ReadFile(files, path)
		if err != nil {
			return nil, err
		}
		var a catalogApp
		d := json.NewDecoder(bytes.NewReader(raw))
		d.DisallowUnknownFields()
		if d.Decode(&a) != nil || d.Decode(new(any)) != io.EOF || a.Title == "" || len(a.Title) > 80 || a.Description == "" || len(a.Description) > 400 || (a.Icon != "web" && a.Icon != "db") || a.Keys == nil || seen[a.Repo+":"+a.Tag] {
			return nil, fmt.Errorf("Ungültige Vorlage %s", path)
		}
		p := di.Plan{Repo: a.Repo, Tag: a.Tag, Name: "test", Network: "bridge", Restart: "no", Digest: "sha256:" + strings.Repeat("0", 64), Ports: []di.Port{{IP: "127.0.0.1", Host: a.Host, Container: a.Container, Protocol: "tcp"}}, Mounts: []di.Mount{{Type: "volume", Source: "data", Target: a.Target}}}
		for _, key := range a.Keys {
			p.Env = append(p.Env, di.Variable{Key: key})
		}
		if err := p.Validate(); err != nil {
			return nil, fmt.Errorf("%s %w", path, err)
		}
		seen[a.Repo+":"+a.Tag] = true
		apps = append(apps, a)
	}
	return apps, nil
}

var catalog, catalogError = loadCatalog(catalogFiles)

func (s *Server) handleDockerCatalog(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	if catalogError != nil {
		writeError(w, 503, "App-Katalog nicht verfügbar.")
		return
	}
	writeJSON(w, 200, catalog)
}
