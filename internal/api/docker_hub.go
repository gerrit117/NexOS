package api

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"runtime"
	"sort"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/rbac"
)

var hubQuery = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,99}$`)
var hubClient = &http.Client{Timeout: 12 * time.Second, CheckRedirect: func(req *http.Request, via []*http.Request) error {
	req.Header.Del("Authorization")
	host := req.URL.Hostname()
	if len(via) > 3 || req.URL.Scheme != "https" || (!strings.HasSuffix(host, ".docker.com") && !strings.HasSuffix(host, ".docker.io") && !strings.HasSuffix(host, ".cloudflarestorage.com")) {
		return errors.New("Weiterleitung abgelehnt")
	}
	return nil
}}

func hubJSON(ctx context.Context, address, token, digest string, out any) error {
	req, err := http.NewRequestWithContext(ctx, "GET", address, nil)
	if err != nil {
		return errors.New("Ungültige Adresse.")
	}
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
		req.Header.Set("Accept", "application/vnd.oci.image.index.v1+json, application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.list.v2+json, application/vnd.docker.distribution.manifest.v2+json")
	}
	res, err := hubClient.Do(req)
	if err != nil {
		return errors.New("Docker Hub ist nicht erreichbar.")
	}
	defer res.Body.Close()
	switch res.StatusCode {
	case 200:
	case 429:
		return errors.New("Docker-Hub-Limit erreicht. Bitte später erneut versuchen.")
	case 401, 403, 404:
		return errors.New("Kein öffentliches Image mit diesem Namen und Tag gefunden.")
	default:
		return errors.New("Docker Hub konnte die Anfrage nicht beantworten.")
	}
	data, err := io.ReadAll(io.LimitReader(res.Body, 4<<20))
	if err != nil || digest != "" && fmt.Sprintf("sha256:%x", sha256.Sum256(data)) != digest || json.Unmarshal(data, out) != nil {
		return errors.New("Ungültige Antwort von Docker Hub.")
	}
	if m, ok := out.(*manifest); ok {
		m.rawDigest = fmt.Sprintf("sha256:%x", sha256.Sum256(data))
	}
	return nil
}

type descriptor struct {
	Digest   string
	Platform struct{ OS, Architecture string }
}
type manifest struct {
	rawDigest string
	Manifests []descriptor
	Config    descriptor
}

func hubPreview(ctx context.Context, repo, tag string) (any, error) {
	var auth struct{ Token string }
	if err := hubJSON(ctx, "https://auth.docker.io/token?service=registry.docker.io&scope=repository:"+repo+":pull", "", "", &auth); err != nil {
		return nil, err
	}
	base := "https://registry-1.docker.io/v2/" + repo + "/"
	var m manifest
	if err := hubJSON(ctx, base+"manifests/"+tag, auth.Token, "", &m); err != nil {
		return nil, err
	}
	indexDigest := m.rawDigest
	if len(m.Manifests) > 0 {
		digest := ""
		for _, part := range m.Manifests {
			if part.Platform.OS == "linux" && part.Platform.Architecture == runtime.GOARCH {
				digest = part.Digest
				break
			}
		}
		if !dockerinstall.ValidDigest(digest) {
			return nil, errors.New("Kein passendes Linux-Image für diesen Server.")
		}
		m = manifest{}
		if err := hubJSON(ctx, base+"manifests/"+digest, auth.Token, digest, &m); err != nil {
			return nil, err
		}
	}
	if !dockerinstall.ValidDigest(m.Config.Digest) {
		return nil, errors.New("Image-Konfiguration fehlt.")
	}
	var cfg struct {
		Architecture, OS string
		Config           struct {
			Env                   []string
			ExposedPorts, Volumes map[string]any
		}
	}
	if err := hubJSON(ctx, base+"blobs/"+m.Config.Digest, auth.Token, m.Config.Digest, &cfg); err != nil {
		return nil, err
	}
	if cfg.Architecture != runtime.GOARCH || cfg.OS != "linux" {
		return nil, errors.New("Image passt nicht zur Serverplattform.")
	}
	ports, volumes, keys := []string{}, []string{}, []string{}
	for port := range cfg.Config.ExposedPorts {
		if len(port) < 12 {
			ports = append(ports, port)
		}
	}
	for target := range cfg.Config.Volumes {
		if len(target) <= 240 {
			volumes = append(volumes, target)
		}
	}
	for _, line := range cfg.Config.Env {
		k, _, _ := strings.Cut(line, "=")
		if k != "PATH" && len(k) <= 128 {
			keys = append(keys, k)
		}
	}
	sort.Strings(ports)
	sort.Strings(volumes)
	sort.Strings(keys)
	return map[string]any{"digest": indexDigest, "ports": ports, "volumes": volumes, "keys": keys}, nil
}

func (s *Server) dockerReady(sub *rbac.Subject) bool {
	if !sub.Can("docker.read") || !sub.Can("docker.admin") || s.cfg.Plugins == nil || !dockerInstalled(s.cfg.SystemFiles) {
		return false
	}
	_, ok := s.cfg.Plugins.Active("docker")
	return ok
}

func (s *Server) handleHub(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 25*time.Second)
	defer cancel()
	q := r.URL.Query()
	repo, tag := q.Get("repo"), q.Get("tag")
	if term := q.Get("q"); term != "" {
		if !hubQuery.MatchString(term) {
			writeError(w, 400, "Bitte einen Image-Namen eingeben.")
			return
		}
		var out struct {
			Results []struct {
				Name        string `json:"repo_name"`
				Description string `json:"short_description"`
				Official    bool   `json:"is_official"`
				Stars       int    `json:"star_count"`
			} `json:"results"`
		}
		if err := hubJSON(ctx, "https://hub.docker.com/v2/search/repositories/?page_size=12&query="+url.QueryEscape(term), "", "", &out); err != nil {
			writeError(w, 502, err.Error())
			return
		}
		writeJSON(w, 200, out)
		return
	}
	if !dockerinstall.ValidRepo(repo) {
		writeError(w, 400, "Ungültiges Docker-Hub-Repository.")
		return
	}
	if tag == "" {
		var tags struct{ Results []struct{ Name string } }
		if err := hubJSON(ctx, "https://hub.docker.com/v2/repositories/"+repo+"/tags?page_size=60", "", "", &tags); err != nil {
			writeError(w, 502, err.Error())
			return
		}
		names := []string{}
		for _, v := range tags.Results {
			if dockerinstall.ValidTag(v.Name) {
				names = append(names, v.Name)
			}
		}
		writeJSON(w, 200, names)
		return
	}
	if !dockerinstall.ValidTag(tag) {
		writeError(w, 400, "Ungültiger Tag.")
		return
	}
	preview, err := hubPreview(ctx, repo, tag)
	if err != nil {
		writeError(w, 502, err.Error())
		return
	}
	writeJSON(w, 200, preview)
}
