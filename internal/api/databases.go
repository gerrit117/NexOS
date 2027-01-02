package api

import (
	"context"
	"crypto/rand"
	"encoding/base32"
	"errors"
	"net/http"
	"slices"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/rbac"
)

func (s *Server) handleDatabases(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	w.Header().Set("Cache-Control", "no-store")
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return
	}
	var list []appdb.Engine
	client := brokerclient.Client{Socket: appdb.Socket, Timeout: 8 * time.Second}
	if s.cfg.Broker == nil || client.Call(r.Context(), "databases.list", u.UserID, u.Username, nil, &list) != nil {
		writeError(w, 503, "Datenbankverwaltung nicht erreichbar.")
		return
	}
	for i := range list {
		names, err := s.cfg.Store.ManagedDBs(r.Context(), list[i].ID)
		if err != nil {
			s.internal(w, err)
			return
		}
		list[i].Managed = names
		list[i].Pending, err = s.cfg.Store.PendingAppPasswords(r.Context(), list[i].ID)
		if err != nil {
			s.internal(w, err)
			return
		}
	}
	writeJSON(w, 200, list)
}

func (s *Server) databaseInput(w http.ResponseWriter, r *http.Request) (appdb.Name, bool) {
	w.Header().Set("Cache-Control", "no-store")
	var n appdb.Name
	if r.TLS == nil {
		writeError(w, 403, "HTTPS erforderlich.")
		return n, false
	}
	if s.cfg.Box == nil || s.cfg.Broker == nil {
		writeError(w, 503, "Datenbankverwaltung nicht verfügbar.")
		return n, false
	}
	if !readJSON(w, r, &n) {
		return n, false
	}
	if !n.Valid() {
		writeError(w, 400, "Name ungültig oder reserviert.")
		return n, false
	}
	return n, true
}

func appPurpose(n appdb.Name) string { return "appdb:" + n.Engine + ":" + n.Database }

func (s *Server) createDatabase(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	n, ok := s.databaseInput(w, r)
	if !ok {
		return
	}
	_, err := s.provisionDatabase(r.Context(), n, u)
	if err != nil {
		s.audit(r, u, "databases.create", n.Database, "error", n.Engine)
		writeError(w, 409, err.Error())
		return
	}
	s.audit(r, u, "databases.create", n.Database, "ok", n.Engine)
	writeJSON(w, 201, map[string]string{"user": n.User()})
}

func (s *Server) databaseAccess(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	n, ok := s.databaseInput(w, r)
	if !ok {
		return
	}
	sealed, err := s.cfg.Store.AppDBAccess(r.Context(), n.Engine, n.Database)
	if err != nil {
		writeError(w, 404, "Kein verwalteter Zugang.")
		return
	}
	pw, err := s.cfg.Box.Open(sealed, appPurpose(n))
	if err != nil {
		s.internal(w, err)
		return
	}
	defer clear(pw)
	s.audit(r, u, "databases.access", n.Database, "ok", n.Engine)
	writeJSON(w, 200, map[string]string{"user": n.User(), "password": string(pw)})
}

func (s *Server) provisionDatabase(ctx context.Context, n appdb.Name, u *rbac.Subject) (string, error) {

	client := brokerclient.Client{Socket: appdb.Socket, Timeout: 12 * time.Second}
	var engines []appdb.Engine
	if err := client.Call(ctx, "databases.list", u.UserID, u.Username, nil, &engines); err != nil {
		return "", errors.New("Datenbankverwaltung nicht erreichbar.")
	}
	if !slices.ContainsFunc(engines, func(e appdb.Engine) bool {
		return e.ID == n.Engine && e.State == "online" && !slices.Contains(e.Databases, n.Database)
	}) {
		return "", errors.New("Name belegt oder Server nicht verfügbar.")
	}
	pw := newAppPassword()
	sealed, err := s.cfg.Box.Seal([]byte(pw), appPurpose(n))
	if err != nil {
		return "", errors.New("Zugang konnte nicht gespeichert werden.")
	}
	saved, err := s.cfg.Store.ReserveAppDB(ctx, n.Engine, n.Database, sealed)
	if err != nil {
		return "", errors.New("Zugang konnte nicht gespeichert werden.")
	}
	if !saved {
		return "", errors.New("Name bereits reserviert. Einrichtung prüfen.")
	}
	// Finish a provision already accepted by the server even after the tab closes.
	work, cancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
	defer cancel()
	var created bool
	err = client.Call(work, "databases.create", u.UserID, u.Username, appdb.CreateRequest{Name: n, Password: pw}, &created)
	if err != nil || !created || s.cfg.Store.MarkAppDBReady(work, n.Engine, n.Database) != nil {
		return "", appdb.ErrCreate
	}
	return pw, nil
}

var passwordChange sync.Mutex

func (s *Server) databasePassword(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	n, ok := s.databaseInput(w, r)
	if !ok {
		return
	}
	if !passwordChange.TryLock() {
		writeError(w, 409, "Passwortwechsel läuft.")
		return
	}
	defer passwordChange.Unlock()
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 20*time.Second)
	defer cancel()
	if !s.rotateDatabasePassword(ctx, n) {
		s.audit(r, u, "databases.password", n.Database, "error", n.Engine)
		writeError(w, 409, "Passwortwechsel nicht bestätigt. Server prüfen und Wechsel erneut starten.")
		return
	}
	s.audit(r, u, "databases.password", n.Database, "ok", n.Engine)
	w.WriteHeader(204)
}

func (s *Server) rotateDatabasePassword(ctx context.Context, n appdb.Name) bool {
	st := s.cfg.Store
	sealed, err := st.AppDBAccess(ctx, n.Engine, n.Database)
	if err != nil {
		return false
	}
	old, err := s.cfg.Box.Open(sealed, appPurpose(n))
	if err != nil {
		return false
	}
	defer clear(old)
	proposed, err := s.cfg.Box.Seal([]byte(newAppPassword()), appPurpose(n))
	if err != nil {
		return false
	}
	staged, err := st.StageAppPassword(ctx, n.Engine, n.Database, sealed, proposed)
	if err != nil {
		return false
	}
	next, err := s.cfg.Box.Open(staged, appPurpose(n))
	if err != nil {
		return false
	}
	defer clear(next)
	if staged == proposed || !appdb.Login(ctx, n, string(next)) {
		if !appdb.Login(ctx, n, string(old)) || !appdb.ChangePassword(ctx, n, string(old), string(next)) || !appdb.Login(ctx, n, string(next)) {
			return false
		}
	}
	return st.ConfirmAppPassword(ctx, n.Engine, n.Database, sealed, staged) == nil
}

func newAppPassword() string {
	var raw [32]byte
	rand.Read(raw[:])
	return base32.StdEncoding.WithPadding(base32.NoPadding).EncodeToString(raw[:])
}

// A successful check confirms a fresh login with the stored app credential.
func (s *Server) databaseCheck(w http.ResponseWriter, r *http.Request, u *rbac.Subject) {
	n, ok := s.databaseInput(w, r)
	if !ok {
		return
	}
	ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
	defer cancel()
	sealed, err := s.cfg.Store.AppDBAccess(ctx, n.Engine, n.Database)
	if err != nil {
		writeError(w, 404, "Kein verwalteter Zugang.")
		return
	}
	pw, err := s.cfg.Box.Open(sealed, appPurpose(n))
	if err != nil {
		s.internal(w, err)
		return
	}
	defer clear(pw)
	if !appdb.Login(ctx, n, string(pw)) {
		s.audit(r, u, "databases.check", n.Database, "error", n.Engine)
		writeError(w, 409, "Anmeldung fehlgeschlagen. Server und Zugang prüfen.")
		return
	}
	s.audit(r, u, "databases.check", n.Database, "ok", n.Engine)
	w.WriteHeader(204)
}
