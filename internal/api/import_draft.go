package api

import (
	"context"
	"encoding/json"
	"net/http"
	"time"

	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
)

type importDraft struct {
	Source     string              `json:"source"`
	Identities []string            `json:"identities"`
	Unraid     *storage.UnraidPool `json:"unraid,omitempty"`
}

func (d importDraft) matches(inv storage.Inventory) bool {
	if d.Source != "unraid" && d.Source != "zfs" || d.Unraid != nil && d.Source != "unraid" || len(d.Identities) == 0 || len(d.Identities) > 32 {
		return false
	}
	choices := []pool.Choice{}
	for _, id := range d.Identities {
		if id == "" {
			return false
		}
		n := 0
		for _, c := range inv.Candidates {
			if c.Identity != id {
				continue
			}
			if c.Open || c.Blocked != "" {
				return false
			}
			n++
			choices = append(choices, pool.Choice{Device: c.Device, UUID: c.UUID})
		}
		if n != 1 {
			return false
		}
	}
	return (pool.Request{Devices: choices, Unraid: d.Unraid}).Valid() && (d.Unraid == nil || pool.MatchesSelection(*d.Unraid, choices, inv))
}

func (s *Server) handleImportDraft(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 12*time.Second)
	defer cancel()
	rev, raw, err := s.cfg.Store.ImportDraft(ctx, u.UserID)
	if err != nil {
		s.internal(w, err)
		return
	}
	var draft *importDraft
	if r.Method == "PUT" {
		var change struct {
			Revision *int64       `json:"revision"`
			Draft    *importDraft `json:"draft"`
			Clear    bool         `json:"clear"`
		}
		if !readJSON(w, r, &change) {
			return
		}
		if change.Revision == nil || change.Clear != (change.Draft == nil) {
			writeError(w, 400, "Auswahl prüfen.")
			return
		}
		if *change.Revision != rev {
			writeError(w, 409, "Entwurf wurde geändert. Erneut öffnen.")
			return
		}
		draft = change.Draft
		raw = ""
		if draft != nil {
			inv, e := storage.Read(ctx)
			if e != nil {
				writeError(w, 503, "Speicherbestand nicht erreichbar.")
				return
			}
			if !draft.matches(inv) {
				writeError(w, 409, "Gerätebestand oder Auswahl geändert. Bitte aktualisieren.")
				return
			}
			b, e := json.Marshal(draft)
			if e != nil {
				s.internal(w, e)
				return
			}
			raw = string(b)
		}
		ok, e := s.cfg.Store.SaveImportDraft(ctx, u.UserID, rev, raw)
		if e != nil {
			s.internal(w, e)
			return
		}
		if !ok {
			writeError(w, 409, "Entwurf wurde geändert. Erneut öffnen.")
			return
		}
		rev++
		op := "storage.draft.save"
		if change.Clear {
			op = "storage.draft.clear"
		}
		s.audit(r, u, op, "", "ok", "")
	} else if raw != "" {
		if e := json.Unmarshal([]byte(raw), &draft); e != nil {
			s.internal(w, e)
			return
		}
	}
	var status *recovery
	if draft != nil && r.Method == "GET" {
		status = s.recoveryStatus(ctx, u, rev)
	}
	writeJSON(w, 200, map[string]any{"revision": rev, "draft": draft, "recovery": status})
}
