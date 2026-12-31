package api

import (
	"context"
	"encoding/json"
	"slices"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

func (s *Server) linkImport(ctx context.Context, user, job int64, q pool.Request) error {
	if len(q.Identities) == 0 {
		return nil
	}
	rev, raw, err := s.cfg.Store.ImportDraft(ctx, user)
	if err != nil || raw == "" {
		return err
	}
	var d importDraft
	if err = json.Unmarshal([]byte(raw), &d); err != nil {
		return err
	}
	ids := make([]string, 0, len(q.Identities))
	for _, id := range q.Identities {
		ids = append(ids, id)
	}
	slices.Sort(ids)
	slices.Sort(d.Identities)
	if !slices.Equal(ids, d.Identities) {
		return nil
	}
	return s.cfg.Store.LinkImport(ctx, user, rev, job, q.GUID, q.Confirm)
}

type recovery struct {
	State   string `json:"state"`
	Message string `json:"message"`
	Blocked bool   `json:"blocked"`
}

func reconcile(c store.ImportCheck, active []pool.Status, known []pool.Registration) recovery {
	registered := false
	for _, p := range known {
		if p.GUID == c.GUID && p.Name == c.Name {
			registered = true
		} else if p.GUID == c.GUID || p.Name == c.Name {
			return recovery{"conflict", "Poolname oder Kennung weicht von der Registrierung ab.", true}
		}
	}
	for _, p := range active {
		if p.GUID == c.GUID {
			if p.Name != c.Name || p.ReadOnly || p.Health != "ONLINE" {
				return recovery{"inspect", "Pool ist aktiv. Zustand unter Speicher prüfen.", true}
			}
			if registered {
				return recovery{"managed", "Pool bereits übernommen.", true}
			}
			return recovery{"active", "Pool aktiv, aber nicht registriert.", true}
		}
		if p.Name == c.Name {
			return recovery{"conflict", "Gleichnamiger Pool mit anderer Kennung aktiv.", true}
		}
	}
	if registered {
		return recovery{"registered", "Pool registriert. Über die Poolverwaltung starten.", true}
	}
	if c.State == store.JobDone && c.Kind == "storage.check" {
		return recovery{"checked", "Prüfimport abgeschlossen. Vor Übernahme erneut prüfen.", false}
	}
	if c.State == store.JobDone && c.Kind == "storage.import" {
		return recovery{"inspect", "Registrierung nicht mehr vorhanden. Poolzustand prüfen.", true}
	}
	return recovery{"retry", "Vorgang unterbrochen oder fehlgeschlagen. Prüfung erneut starten.", false}
}

func (s *Server) recoveryStatus(ctx context.Context, u *rbac.Subject, rev int64) *recovery {
	c, err := s.cfg.Store.LastImport(ctx, u.UserID, rev)
	unknown := &recovery{"unknown", "Poolstatus nicht verfügbar. Erneut prüfen.", true}
	if err != nil {
		return unknown
	}
	if c.Job == 0 {
		return nil
	}
	if c.State == store.JobRunning || c.State == store.JobQueued {
		return &recovery{"running", "Vorgang läuft. Fortschritt unter Aufträge.", true}
	}
	if c.GUID == "" {
		if c.State == store.JobDone {
			return &recovery{"scan", "Poolsuche abgeschlossen. Geräte erneut prüfen.", false}
		}
		return &recovery{"retry", "Poolsuche erneut starten.", false}
	}
	if s.cfg.Broker == nil {
		return unknown
	}
	var active []pool.Status
	var known pool.Overview
	client := brokerclient.Client{Socket: pool.Socket, Timeout: 4 * time.Second}
	if client.Call(ctx, "storage.list", u.UserID, u.Username, nil, &active) != nil {
		return unknown
	}
	client.Socket = pool.ManageSocket
	if client.Call(ctx, "storage.options", u.UserID, u.Username, nil, &known) != nil {
		return unknown
	}
	result := reconcile(c, active, known.Pools)
	return &result
}
