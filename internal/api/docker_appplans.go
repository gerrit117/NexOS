package api

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

type planConfig struct {
	Name     string               `json:"name"`
	Source   pool.DockerDirectory `json:"source"`
	Names    []string             `json:"names"`
	Target   string               `json:"target"`
	Hour     string               `json:"hour"`
	Interval string               `json:"interval"`
	Day      int                  `json:"day"`
	Keep     int                  `json:"keep"`
	Before   bool                 `json:"before"`
}
type appPlan struct {
	planConfig
	ID     string `json:"id"`
	Owner  int64  `json:"owner"`
	Next   int64  `json:"next"`
	Last   int64  `json:"last"`
	Failed bool   `json:"failed"`
	Paused bool   `json:"paused"`
	secret string
}

func (p planConfig) request() pool.AppBackup {
	return pool.AppBackup{Source: p.Source, Names: p.Names, Target: p.Target}
}
func (p planConfig) valid() bool {
	t, e := time.Parse("15:04", p.Hour)
	return e == nil && t.Format("15:04") == p.Hour && p.request().Valid() && len(p.Name) <= 80 && strings.TrimSpace(p.Name) != "" && !strings.ContainsAny(p.Name, "\r\n\x00") && p.Keep >= 0 && p.Keep <= 365 &&
		(p.Interval == "daily" || p.Interval == "weekly" && p.Day >= 1 && p.Day <= 7 || p.Interval == "monthly" && p.Day >= 1 && p.Day <= 31)
}
func (p planConfig) next(now time.Time) int64 {
	t, _ := time.Parse("15:04", p.Hour)
	for i := 0; i <= 32; i++ {
		d := now.AddDate(0, 0, i)
		at := time.Date(d.Year(), d.Month(), d.Day(), t.Hour(), t.Minute(), 0, 0, now.Location())
		last := d.AddDate(0, 0, 1).Day() == 1
		if at.After(now) && (p.Interval == "daily" || p.Interval == "weekly" && int(d.Weekday()+6)%7+1 == p.Day || p.Interval == "monthly" && (d.Day() == p.Day || last && p.Day > d.Day())) {
			return at.Unix()
		}
	}
	return 0
}
func (s *Server) plans(ctx context.Context) ([]appPlan, error) {
	rows, e := s.cfg.Store.AppPlans(ctx)
	if e != nil {
		return nil, e
	}
	out := []appPlan{}
	for _, r := range rows {
		var p appPlan
		if json.Unmarshal([]byte(r.Data), &p) != nil || p.ID != r.ID || !backup.ProfileID.MatchString(p.ID) || !p.valid() {
			return nil, errors.New("Sicherungsprofil prüfen.")
		}
		p.secret = r.Secret
		out = append(out, p)
	}
	return out, nil
}
func (s *Server) savePlan(ctx context.Context, p appPlan) error {
	data, e := json.Marshal(p)
	if e != nil {
		return e
	}
	return s.cfg.Store.WriteAppPlan(ctx, store.AppPlanRow{ID: p.ID, Data: string(data), Secret: p.secret})
}
func (s *Server) handleAppPlans(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	if !u.IsAdmin || !s.dockerReady(u) || r.TLS == nil || s.cfg.Box == nil || s.cfg.Jobs == nil || s.cfg.Backup == nil || s.cfg.Broker == nil {
		writeError(w, 403, "Zeitpläne nicht verfügbar.")
		return
	}
	w.Header().Set("Cache-Control", "no-store")
	var q struct {
		Action, ID, Password string
		Config               planConfig
	}
	if !readJSON(w, r, &q) {
		return
	}
	ctx := r.Context()
	if q.Action == "run" {
		if !backup.ProfileID.MatchString(q.ID) {
			writeError(w, 400, "Profil fehlt.")
			return
		}
		id := s.queuePlan(ctx, q.ID)
		if id == 0 || q.ID == "" {
			writeError(w, 409, "Profil nicht verfügbar oder Auftrag läuft.")
			return
		}
		s.audit(r, u, "docker.plan.run", q.ID, "angefordert", "")
		writeJSON(w, 202, map[string]int64{"id": id})
		return
	}
	plans, e := s.plans(ctx)
	if e != nil {
		writeError(w, 500, "Profile nicht lesbar.")
		return
	}
	if q.Action == "list" {
		writeJSON(w, 200, map[string]any{"plans": plans, "zone": time.Now().Format("MST")})
		return
	}
	if !s.dockerMu.TryLock() {
		writeError(w, 409, "Docker ist beschäftigt.")
		return
	}
	defer s.dockerMu.Unlock()
	plans, e = s.plans(ctx)
	if e != nil {
		writeError(w, 500, "Profile nicht lesbar.")
		return
	}
	if q.Action == "create" {
		if !q.Config.valid() || !backup.ValidArchivePassword(q.Password) || len(plans) >= 64 {
			writeError(w, 400, "Profil und Passwort prüfen.")
			return
		}
		for _, old := range plans {
			if strings.EqualFold(old.Name, q.Config.Name) {
				writeError(w, 409, "Name bereits vergeben.")
				return
			}
		}
		p := appPlan{planConfig: q.Config, Owner: u.UserID, ID: hex.EncodeToString(randomID()), Next: q.Config.next(time.Now())}
		p.secret, e = s.cfg.Box.Seal([]byte(q.Password), "app-plan:"+p.ID)
		if e == nil {
			e = s.executePlan(ctx, p, "", "", nil)
		}
		if e != nil {
			writeError(w, 409, e.Error())
			return
		}
		q.ID = p.ID
		e = s.savePlan(ctx, p)
	} else {
		i := slices.IndexFunc(plans, func(p appPlan) bool { return p.ID == q.ID })
		if i < 0 {
			writeError(w, 404, "Profil fehlt.")
			return
		}
		p := plans[i]
		switch q.Action {
		case "delete":
			e = s.cfg.Store.DeleteAppPlan(ctx, p.ID)
		case "pause", "resume":
			p.Paused = q.Action == "pause"
			if !p.Paused {
				p.Next = p.next(time.Now())
			}
			e = s.savePlan(ctx, p)
		default:
			writeError(w, 400, "Aktion prüfen.")
			return
		}
	}
	if e != nil {
		writeError(w, 500, "Profil nicht gespeichert.")
		return
	}
	s.audit(r, u, "docker.plan."+q.Action, q.ID, "ok", "")
	writeJSON(w, 200, map[string]string{"id": q.ID})
}
func randomID() []byte { var b [16]byte; rand.Read(b[:]); return b[:] }

// Caller holds dockerMu. A nil report validates an archive without stopping containers.
func (s *Server) executePlan(ctx context.Context, p appPlan, name, container string, report jobs.Report) error {
	u, e := s.userSubject(ctx, p.Owner)
	if e != nil || !u.IsAdmin || !s.dockerReady(u) || s.cfg.Box == nil {
		return errors.New("Profilinhaber oder Docker nicht verfügbar.")
	}
	a, e := s.cfg.Store.Appdata(ctx)
	if e != nil || a.ID != p.Source.ID || a.Path != p.Source.Path {
		return errors.New("Appdata-Speicherort geändert. Profil prüfen.")
	}
	pw, e := s.cfg.Box.Open(p.secret, "app-plan:"+p.ID)
	if e != nil {
		return errors.New("Archivpasswort nicht lesbar.")
	}
	defer clear(pw)
	q := p.request()
	q.Password = string(pw)
	if container != "" {
		q.Names = []string{name}
	}
	req := struct {
		Backup    pool.AppBackup
		Policy    backup.Policy
		Container string
	}{q, backup.Policy{ID: p.ID, Keep: p.Keep, Frozen: container != ""}, container}
	c := brokerclient.Client{Socket: pool.ManageSocket, Timeout: 4*time.Hour + 2*time.Minute}
	var preview struct{ Confirm string }
	if e = c.Call(ctx, "docker.appplan", u.UserID, u.Username, req, &preview); e != nil {
		return e
	}
	if len(preview.Confirm) != 64 {
		return errors.New("Sicherung nicht bestätigt.")
	}
	if report == nil {
		return nil
	}
	req.Backup.Confirm = preview.Confirm
	return archiveJob(ctx, report, c, "docker.appplan", u, req, appBackupJob)
}

func (s *Server) beforeUpdate(ctx context.Context, name, container string, report jobs.Report) error {
	plans, e := s.plans(ctx)
	if e != nil {
		return e
	}
	for _, p := range plans {
		if !p.Paused && p.Before && slices.Contains(p.Names, name) {
			if container == "" {
				return errors.New("Containerzuordnung fehlt.")
			}
			if e = s.executePlan(ctx, p, name, container, func(n int, m string) { report(15+n/2, "Vor Update · "+m) }); e != nil {
				return errors.New("Update gestoppt · " + e.Error())
			}
		}
	}
	return nil
}

func (s *Server) queuePlan(ctx context.Context, id string) int64 {
	if s.cfg.Jobs == nil || s.cfg.Box == nil || s.cfg.Store == nil {
		return 0
	}
	s.planMu.Lock()
	defer s.planMu.Unlock()
	if s.planRunning {
		return 0
	}
	plans, e := s.plans(ctx)
	if e != nil {
		return 0
	}
	now := time.Now().Unix()
	for _, p := range plans {
		if p.Paused || id != "" && id != p.ID || id == "" && p.Next > now {
			continue
		}
		s.planRunning = true
		job, e := s.cfg.Jobs.SubmitFunc(ctx, appBackupJob, p.Owner, func(ctx context.Context, report jobs.Report) error {
			defer func() { s.planMu.Lock(); s.planRunning = false; s.planMu.Unlock() }()
			if !s.dockerMu.TryLock() {
				return errors.New("Andere Docker-Aktion läuft.")
			}
			defer s.dockerMu.Unlock()
			current, e := s.plans(ctx)
			if e != nil {
				return e
			}
			i := slices.IndexFunc(current, func(v appPlan) bool { return v.ID == p.ID && !v.Paused && v.Next == p.Next })
			if i < 0 {
				return errors.New("Zeitplan geändert.")
			}
			report(1, p.Name+" · Archiv prüfen")
			e = s.executePlan(ctx, p, "", "", report)
			end := time.Now()
			p.Failed = e != nil
			if e == nil {
				p.Last = end.Unix()
			}
			if p.Next <= end.Unix() {
				p.Next = p.next(end)
			}
			if err := s.savePlan(context.Background(), p); err != nil {
				return err
			}
			return e
		})
		if e != nil {
			s.planRunning = false
			return 0
		}
		return job
	}
	return 0
}
func (s *Server) planFindings(ctx context.Context) ([]notify.Finding, error) {
	plans, e := s.plans(ctx)
	if e != nil {
		return nil, e
	}
	var out []notify.Finding
	for _, p := range plans {
		if p.Paused || !p.Failed && p.Next > time.Now().Add(-time.Hour).Unix() {
			continue
		}
		title := "Appdata-Sicherung überfällig"
		if p.Failed {
			title = "Appdata-Sicherung fehlgeschlagen"
		}
		out = append(out, notify.Finding{Key: "docker.appplan." + p.ID, Resource: p.Name, Severity: store.SeverityWarning, Title: title, Diagnosis: p.Name, Recommendation: "Aufträge und Sicherungsziel prüfen."})
	}
	return out, nil
}
