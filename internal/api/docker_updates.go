package api

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"strings"
	"sync"
	"time"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type updateWorker struct {
	sync.Mutex
	requests   chan string
	busy       bool
	only       string
	ignored    map[string]bool
	installing string
	failed     map[string]bool
}

type updateTarget struct {
	IDFull, Name, UpdateRef, UpdateTag, UpdateImageID string
	Managed, Backup                                   bool
}

func validSchedule(p store.DockerSchedule) bool {
	h, err := time.Parse("15:04", p.Hour)
	return err == nil && h.Format("15:04") == p.Hour && (p.Interval == 6 || p.Interval == 12 || p.Interval == 24)
}

// Feste Termine in Serverzeit. Auch nach einem Neustart pro Termin höchstens ein Lauf.
func due(d store.DockerUpdates, now time.Time) bool {
	p := d.Schedule
	if !p.Enabled || !validSchedule(p) {
		return false
	}
	clock, _ := time.Parse("15:04", p.Hour)
	for i := 0; i < 24; i += p.Interval {
		hour := (clock.Hour() + i) % 24
		slot := time.Date(now.Year(), now.Month(), now.Day(), hour, clock.Minute(), 0, 0, now.Location())
		if !slot.After(now) && d.LastAuto < slot.Unix() {
			return true
		}
	}
	return false
}

func retryDue(d store.DockerUpdates, now time.Time) bool {
	if !d.Schedule.Enabled || !validSchedule(d.Schedule) || d.Retried || d.LastAuto == 0 || now.Unix() < d.LastAuto+120 || d.Last > d.LastAuto {
		return false
	}
	if d.Error != "" {
		return true
	}
	if d.Last == d.LastAuto {
		for _, r := range d.Results {
			if r.Error != "" {
				return true
			}
		}
	}
	return false
}

func (s *Server) handleDockerUpdates(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var plan store.DockerSchedule
	var q struct {
		ID  string   `json:"id"`
		IDs []string `json:"ids"`
	}
	if r.Method == "PUT" {
		if !readJSON(w, r, &plan) {
			return
		}
		if !validSchedule(plan) {
			writeError(w, 400, "Ungültige Prüfzeit oder ungültiges Intervall.")
			return
		}
	}
	if r.Method == "POST" {
		if !readJSON(w, r, &q) {
			return
		}
		if q.IDs != nil {
			if len(q.IDs) == 0 || len(q.IDs) > 100 || q.ID != "" {
				writeError(w, 400, "Ungültige Auswahl.")
				return
			}
			for _, id := range q.IDs {
				if !di.ValidDigest("sha256:" + id) {
					writeError(w, 400, "Ungültige Container-ID.")
					return
				}
			}
			q.ID = strings.Join(q.IDs, ",")
		} else if q.ID != "" && !di.ValidDigest("sha256:"+q.ID) {
			writeError(w, 400, "Ungültige Container-ID.")
			return
		}
	}
	u := &s.updates
	u.Lock()
	defer u.Unlock()
	d, err := s.cfg.Store.DockerUpdates(r.Context())
	if err != nil {
		writeError(w, 500, "Prüfstatus nicht lesbar.")
		return
	}
	status := 200
	switch r.Method {
	case "PUT":
		if d.Schedule.Hour != plan.Hour || d.Schedule.Interval != plan.Interval || d.Schedule.Enabled != plan.Enabled {
			d.LastAuto = time.Now().Unix()
			d.Retried = true
		}
		d.Schedule = plan
		if s.cfg.Store.SaveDockerUpdates(r.Context(), d) != nil {
			writeError(w, 500, "Zeitplan nicht gespeichert.")
			return
		}
		s.audit(r, sub, "docker.updates.schedule", "docker", "ok", plan.Hour)
	case "POST":
		if u.busy {
			writeError(w, 409, "Eine Update-Prüfung läuft bereits.")
			return
		}
		u.busy = true
		u.only = q.ID
		u.ignored = map[string]bool{}
		u.requests <- q.ID
		s.audit(r, sub, "docker.updates.check", strings.Split(q.ID, ",")[0], "angefordert", fmt.Sprint(len(q.IDs)))
		status = 202
	}
	writeJSON(w, status, struct {
		store.DockerUpdates
		Busy       bool            `json:"busy"`
		Only       string          `json:"only"`
		Zone       string          `json:"zone"`
		Installing string          `json:"installing"`
		Failed     map[string]bool `json:"failed"`
	}{d, u.busy, u.only, time.Now().Format("MST"), u.installing, u.failed})
}

func (s *Server) RunDockerUpdates(ctx context.Context) {
	// Bei Paket-Upgrades startet der Webdienst oft vor dem neuen Plugin.
	startup := time.NewTimer(10 * time.Second)
	defer startup.Stop()
	select {
	case <-ctx.Done():
		return
	case id := <-s.updates.requests:
		s.scanUpdates(ctx, id, false)
	case <-startup.C:
	}
	tick := time.NewTicker(time.Minute)
	defer tick.Stop()
	for {
		if s.cfg.Plugins != nil && dockerInstalled(s.cfg.SystemFiles) {
			if _, active := s.cfg.Plugins.Active("docker"); active {
				s.queuePlan(ctx, "")
				u := &s.updates
				u.Lock()
				d, err := s.cfg.Store.DockerUpdates(ctx)
				start := err == nil && !u.busy && (due(d, time.Now()) || retryDue(d, time.Now()))
				if start {
					u.busy = true
					u.ignored = map[string]bool{}
				}
				u.Unlock()
				if start {
					s.scanUpdates(ctx, "", true)
				}
			}
		}
		select {
		case <-ctx.Done():
			return
		case id := <-s.updates.requests:
			s.scanUpdates(ctx, id, false)
		case <-tick.C:
		}
	}
}

func readPlugin(ctx context.Context, socket, path string, out any) error {
	tr := &http.Transport{DisableKeepAlives: true, DialContext: func(ctx context.Context, _, _ string) (net.Conn, error) {
		return (&net.Dialer{}).DialContext(ctx, "unix", socket)
	}}
	ctx, cancel := context.WithTimeout(ctx, 12*time.Second)
	defer cancel()
	req, _ := http.NewRequestWithContext(ctx, "GET", "http://plugin/"+path, nil)
	req.Header.Set("X-Nexos-Permissions", "docker.read")
	res, err := tr.RoundTrip(req)
	if err != nil {
		return errors.New("Docker-Plugin nicht erreichbar.")
	}
	defer res.Body.Close()
	if res.StatusCode != 200 || json.NewDecoder(io.LimitReader(res.Body, 16<<20)).Decode(out) != nil {
		return errors.New("Docker nicht erreichbar. Dienst prüfen.")
	}
	return nil
}

func lookupDigest(ctx context.Context, repo, tag string) (string, error) {
	var auth struct{ Token string }
	if err := hubJSON(ctx, "https://auth.docker.io/token?service=registry.docker.io&scope=repository:"+repo+":pull", "", "", &auth); err != nil {
		return "", err
	}
	var m manifest
	if err := hubJSON(ctx, "https://registry-1.docker.io/v2/"+repo+"/manifests/"+tag, auth.Token, "", &m); err != nil {
		return "", err
	}
	if len(m.Manifests) == 0 && !di.ValidDigest(m.Config.Digest) {
		return "", errors.New("Unvollständige Image-Metadaten.")
	}
	return m.rawDigest, nil
}

func imageRef(c updateTarget, tags map[string][]string) (string, string, string) {
	repo, digest, _ := strings.Cut(strings.TrimPrefix(c.UpdateRef, "docker.io/"), "@")
	if !strings.Contains(repo, "/") {
		repo = "library/" + repo
	}
	tag := c.UpdateTag
	if tag == "" {
		for _, ref := range tags[c.UpdateImageID] {
			r, t, _ := strings.Cut(strings.TrimPrefix(ref, "docker.io/"), ":")
			if r == repo || "library/"+r == repo {
				if tag != "" && tag != t {
					return repo, "", digest
				}
				tag = t
			}
		}
	}
	return repo, tag, digest
}

func (s *Server) collectUpdates(ctx context.Context, only string) (map[string]store.DockerResult, error) {
	plugin, ok := s.cfg.Plugins.Active("docker")
	if !ok || !dockerInstalled(s.cfg.SystemFiles) {
		return nil, errors.New("Docker-Plugin nicht aktiv.")
	}
	var list []updateTarget
	if err := readPlugin(ctx, plugin.Socket, "containers", &list); err != nil {
		return nil, err
	}
	selected := map[string]bool{}
	for _, id := range strings.Split(only, ",") {
		selected[id] = true
	}
	tags := map[string][]string{}
	for _, c := range list {
		if c.Managed && !c.Backup && c.UpdateTag == "" && (only == "" || selected[c.IDFull]) {
			var images []struct {
				IDFull string
				Tags   []string
			}
			if err := readPlugin(ctx, plugin.Socket, "images", &images); err == nil {
				for _, im := range images {
					tags[im.IDFull] = im.Tags
				}
			}
			break
		}
	}
	results := map[string]store.DockerResult{}
	type answer struct {
		digest string
		err    error
	}
	cache := map[string]answer{}
	for _, c := range list {
		if !c.Managed || c.Backup || !di.ValidDigest("sha256:"+c.IDFull) || (only != "" && !selected[c.IDFull]) {
			continue
		}
		if ctx.Err() != nil {
			return nil, errors.New("Zeitlimit der Update-Prüfung erreicht.")
		}
		repo, tag, digest := imageRef(c, tags)
		r := store.DockerResult{Name: c.Name, Installed: digest, Checked: time.Now().Unix()}
		if !di.ValidRepo(repo) || !di.ValidTag(tag) || !di.ValidDigest(digest) {
			r.Error = "Image oder ursprünglicher Tag nicht eindeutig."
		} else {
			r.Image = repo + ":" + tag
			a, found := cache[r.Image]
			if !found {
				if _, active := s.cfg.Plugins.Active("docker"); !active {
					return nil, errors.New("Docker-Plugin nicht aktiv.")
				}
				a.digest, a.err = lookupDigest(ctx, repo, tag)
				cache[r.Image] = a
			}
			if a.err != nil {
				r.Error = a.err.Error()
			} else {
				r.Latest = a.digest
			}
		}
		results[c.IDFull] = r
	}
	if only != "" && len(results) == 0 {
		return nil, errors.New("Container nicht mehr vorhanden oder extern verwaltet.")
	}
	return results, nil
}

func (s *Server) scanUpdates(parent context.Context, only string, auto bool) {
	ctx, cancel := context.WithTimeout(parent, 10*time.Minute)
	defer cancel()
	results, problem := s.collectUpdates(ctx, only)
	u := &s.updates
	u.Lock()
	defer func() { u.busy = false; u.only = ""; u.ignored = nil; u.Unlock() }()
	d, err := s.cfg.Store.DockerUpdates(parent)
	if err != nil {
		return
	}
	now := time.Now().Unix()
	if auto {
		d.Retried = !due(d, time.Unix(now, 0))
		d.LastAuto = now
	}
	d.Error = ""
	if problem != nil {
		d.Error = problem.Error()
	} else {
		if only == "" {
			d.Last = now
			for id := range d.Results {
				if _, found := results[id]; !found {
					delete(d.Results, id)
					delete(u.failed, id)
				}
			}
		}
		for id, r := range results {
			if u.ignored[id] {
				continue
			}
			if r.Error != "" {
				old := d.Results[id]
				r.Latest = old.Latest
				r.Installed = old.Installed
				r.Image = old.Image
			}
			d.Results[id] = r
		}
	}
	if err := s.cfg.Store.SaveDockerUpdates(parent, d); err != nil && parent.Err() == nil {
		s.cfg.Logger.Warn("Docker-Prüfung nicht gespeichert", "fehler", err)
	}
}

func (s *Server) updateProgress(id string, running, failed bool) {
	u := &s.updates
	u.Lock()
	defer u.Unlock()
	u.installing = ""
	if running {
		u.installing = id
	}
	if u.failed == nil {
		u.failed = map[string]bool{}
	}
	if failed {
		u.failed[id] = true
	} else {
		delete(u.failed, id)
	}
}

func (s *Server) forgetUpdate(ctx context.Context, id string) {
	u := &s.updates
	u.Lock()
	defer u.Unlock()
	delete(u.failed, id)
	if u.busy {
		u.ignored[id] = true
	}
	d, err := s.cfg.Store.DockerUpdates(ctx)
	if err == nil {
		delete(d.Results, id)
		err = s.cfg.Store.SaveDockerUpdates(ctx, d)
	}
	if err != nil {
		s.cfg.Logger.Warn("Docker-Prüfstatus nicht bereinigt", "fehler", err)
	}
}

func (s *Server) dockerFindings(ctx context.Context) ([]notify.Finding, error) {
	if s.cfg.Plugins == nil || !dockerInstalled(s.cfg.SystemFiles) {
		return nil, nil
	}
	if _, ok := s.cfg.Plugins.Active("docker"); !ok {
		return nil, nil
	}
	d, err := s.cfg.Store.DockerUpdates(ctx)
	if err != nil || !d.Schedule.Notify {
		return nil, err
	}
	var found []notify.Finding
	for id, r := range d.Results {
		if r.Latest != "" && r.Latest != r.Installed {
			found = append(found, notify.Finding{Key: "docker.update." + id, Resource: r.Name, Severity: store.SeverityInfo, Title: "Docker-Update für " + r.Name, Diagnosis: fmt.Sprintf("Für %s ist ein neuer Image-Stand verfügbar.", r.Image), Recommendation: "Unter Docker → Container das Update prüfen und bestätigen."})
		}
	}
	return found, nil
}
