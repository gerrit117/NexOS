package api

import (
	"context"
	"encoding/hex"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/smart"
	"github.com/gerrit117/nexos/internal/store"
)

func (s *Server) handleHistory(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	id := r.URL.Query().Get("id")
	if b, err := hex.DecodeString(id); err != nil || len(b) != 32 {
		writeError(w, 400, "Ungültige Gerätekennung.")
		return
	}
	rows, err := s.cfg.Store.SMARTSamples(r.Context(), id, time.Now().Add(-store.SMARTWindow))
	if err != nil {
		writeError(w, 500, "Verlauf nicht verfügbar.")
		return
	}
	writeJSON(w, 200, rows)
}
func (s *Server) smartFindings(ctx context.Context) ([]notify.Finding, error) {
	snap := smart.Load()
	for name, e := range snap {
		if smart.Sequence(name) != e.Seq {
			delete(snap, name)
		}
	}
	return collectFindings(ctx, s.cfg.Store, snap, time.Now())
}
func collectFindings(ctx context.Context, st *store.Store, snap smart.Snapshot, now time.Time) ([]notify.Finding, error) {
	if err := st.TrimSMART(ctx, now); err != nil {
		return nil, err
	}
	keys, err := st.OpenNotificationKeys(ctx)
	if err != nil {
		return nil, err
	}
	open := map[string]bool{}
	for _, k := range keys {
		if strings.HasPrefix(k, "smart.") {
			open[k] = true
		}
	}
	var findings []notify.Finding
	for name, e := range snap {
		r := e.Reading
		if r.ID == "" || r.At.After(now) || now.Sub(r.At) > 20*time.Minute {
			continue
		}
		if r.State != "passed" && r.State != "warning" && r.State != "failed" {
			continue
		}
		prev, fresh, err := st.RecordSMART(ctx, r)
		if err != nil {
			return nil, err
		}
		key := "smart." + r.ID
		if !fresh && r.At.Before(prev.At) {
			continue
		}
		if !fresh && open[key] {
			continue
		}
		delete(open, key)
		if r.State == "passed" {
			continue
		}
		f := notify.Finding{Key: key, Resource: "/dev/" + name, Severity: store.SeverityWarning, Title: "SMART-Warnung · " + name, Recommendation: "Messwerte und Sicherung prüfen."}
		if r.State == "failed" {
			f.Title = "SMART kritisch · " + name
			f.Severity = store.SeverityCritical
			f.Recommendation = "Daten sichern und Laufwerk prüfen."
		}
		var info []string
		for _, v := range []struct {
			label        string
			old, current *uint64
		}{
			{"Neu zugewiesene Sektoren", prev.Reallocated, r.Reallocated}, {"Schwebende Sektoren", prev.Pending, r.Pending}, {"Nicht korrigierbar", prev.Offline, r.Offline}, {"Medienfehler", prev.MediaErrors, r.MediaErrors}, {"NVMe-Warnbits", prev.Critical, r.Critical},
		} {
			if v.current == nil || *v.current == 0 {
				continue
			}
			text := fmt.Sprintf("%s %d", v.label, *v.current)
			if v.old != nil && *v.current > *v.old {
				text += fmt.Sprintf(" (+%d)", *v.current-*v.old)
				f.Renew = true
			}
			info = append(info, text)
		}
		if r.Used != nil && *r.Used >= 100 {
			info = append(info, fmt.Sprintf("Verschleiß %d %%", *r.Used))
			if prev.Used != nil && *prev.Used < 100 {
				f.Renew = true
			}
		}
		if len(info) == 0 {
			info = append(info, "Das Laufwerk meldet einen SMART-Fehler.")
		}
		f.Diagnosis = strings.Join(info, " · ")
		findings = append(findings, f)
	}
	for k := range open {
		findings = append(findings, notify.Finding{Key: k, Preserve: true})
	}
	return findings, nil
}
