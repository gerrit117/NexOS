package api

import (
	"encoding/base64"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/skip2/go-qrcode"

	"github.com/gerrit117/nexos/internal/auth"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
)

const (
	challengeTTL      = 5 * time.Minute
	challengeAttempts = 5
	recoveryCodeCount = 10
)

// challenges merkt sich Anmeldungen, bei denen das Passwort stimmte und der 2FA-Code noch fehlt.
type challenges struct {
	mu sync.Mutex
	m  map[string]*challenge
}

type challenge struct {
	userID   int64
	expires  time.Time
	attempts int
}

func newChallenges() *challenges { return &challenges{m: map[string]*challenge{}} }

func (c *challenges) create(userID int64) (string, error) {
	token, _, err := auth.NewToken()
	if err != nil {
		return "", err
	}
	c.mu.Lock()
	defer c.mu.Unlock()
	now := time.Now()
	for k, v := range c.m {
		if now.After(v.expires) {
			delete(c.m, k)
		}
	}
	c.m[token] = &challenge{userID: userID, expires: now.Add(challengeTTL)}
	return token, nil
}

func (c *challenges) get(token string) (*challenge, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	ch, ok := c.m[token]
	if !ok || time.Now().After(ch.expires) {
		delete(c.m, token)
		return nil, false
	}
	return ch, true
}

// fail zählt einen Fehlversuch; nach zu vielen ist die Anmeldung ungültig.
func (c *challenges) fail(token string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if ch, ok := c.m[token]; ok {
		ch.attempts++
		if ch.attempts >= challengeAttempts {
			delete(c.m, token)
		}
	}
}

func (c *challenges) done(token string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	delete(c.m, token)
}

func totpPurpose(id int64) string        { return "totp:" + strconv.FormatInt(id, 10) }
func totpPendingPurpose(id int64) string { return "totp-pending:" + strconv.FormatInt(id, 10) }
func recoveryPurpose(id int64) string    { return "recovery:" + strconv.FormatInt(id, 10) }

// checkSecondFactor prüft einen Authenticator-Code oder einen Wiederherstellungscode
// und verbraucht ihn. method ist "totp" oder "wiederherstellungscode".
func (s *Server) checkSecondFactor(r *http.Request, u *store.User, code string) (method string, ok bool, err error) {
	ctx := r.Context()
	digits := strings.ReplaceAll(strings.TrimSpace(code), " ", "")
	if len(digits) == 6 && strings.Trim(digits, "0123456789") == "" {
		secret, err := s.cfg.Box.Open(u.TOTPSecret, totpPurpose(u.ID))
		if err != nil {
			return "", false, err
		}
		counter, valid := auth.VerifyTOTP(secret, digits, time.Now(), u.TOTPLast)
		if !valid {
			return "totp", false, nil
		}
		fresh, err := s.cfg.Store.UseTOTPCounter(ctx, u.ID, counter)
		return "totp", fresh, err
	}
	hash := s.cfg.Box.MAC(auth.NormalizeRecoveryCode(code), recoveryPurpose(u.ID))
	used, err := s.cfg.Store.UseRecoveryCode(ctx, u.ID, hash)
	return "wiederherstellungscode", used, err
}

// ---------- Anmeldung, Schritt 2 ----------

func (s *Server) handleLogin2FA(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Challenge string `json:"challenge"`
		Code      string `json:"code"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	ch, ok := s.challenges.get(in.Challenge)
	if !ok {
		writeError(w, http.StatusUnauthorized, "anmeldung abgelaufen, bitte neu anmelden")
		return
	}
	key := "2fa|" + strconv.FormatInt(ch.userID, 10)
	if !s.limiter.allow(key) {
		writeError(w, http.StatusTooManyRequests, "zu viele fehlversuche, bitte kurz warten")
		return
	}
	u, err := s.cfg.Store.UserByID(r.Context(), ch.userID)
	if err != nil || u.Disabled || !u.TwoFactor() {
		s.challenges.done(in.Challenge)
		writeError(w, http.StatusUnauthorized, "anmeldung abgelaufen, bitte neu anmelden")
		return
	}
	sub := &rbac.Subject{UserID: u.ID, Username: u.Username}
	method, ok, err := s.checkSecondFactor(r, u, in.Code)
	if err != nil {
		s.internal(w, err)
		return
	}
	if !ok {
		s.challenges.fail(in.Challenge)
		s.limiter.fail(key)
		s.audit(r, sub, "auth.2fa", u.Username, "abgelehnt", "falscher code ("+method+")")
		writeError(w, http.StatusUnauthorized, "code ist falsch oder wurde schon verwendet")
		return
	}
	s.challenges.done(in.Challenge)
	s.limiter.reset(key)
	if err := s.startSession(w, r, u.ID); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "auth.login", u.Username, "ok", "mit zwei-faktor ("+method+")")
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

// ---------- Einrichten und Abschalten im eigenen Profil ----------

func (s *Server) handle2FASetup(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	u, err := s.cfg.Store.UserByID(r.Context(), sub.UserID)
	if err != nil {
		s.internal(w, err)
		return
	}
	if u.TwoFactor() {
		writeError(w, http.StatusConflict, "zwei-faktor-anmeldung ist bereits eingeschaltet")
		return
	}
	secret, err := auth.NewTOTPSecret()
	if err != nil {
		s.internal(w, err)
		return
	}
	sealed, err := s.cfg.Box.Seal(secret, totpPendingPurpose(u.ID))
	if err != nil {
		s.internal(w, err)
		return
	}
	if err := s.cfg.Store.SetTOTPPending(r.Context(), u.ID, sealed); err != nil {
		s.internal(w, err)
		return
	}
	uri := auth.TOTPURI(secret, "NexOS", u.Username)
	png, err := qrcode.Encode(uri, qrcode.Medium, 240)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"secret": auth.TOTPSecretString(secret),
		"uri":    uri,
		"qr":     "data:image/png;base64," + base64.StdEncoding.EncodeToString(png),
	})
}

func (s *Server) handle2FAEnable(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Code string `json:"code"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	u, err := s.cfg.Store.UserByID(r.Context(), sub.UserID)
	if err != nil {
		s.internal(w, err)
		return
	}
	if u.TwoFactor() {
		writeError(w, http.StatusConflict, "zwei-faktor-anmeldung ist bereits eingeschaltet")
		return
	}
	if u.TOTPPending == "" {
		writeError(w, http.StatusBadRequest, "bitte zuerst die einrichtung starten")
		return
	}
	secret, err := s.cfg.Box.Open(u.TOTPPending, totpPendingPurpose(u.ID))
	if err != nil {
		s.internal(w, err)
		return
	}
	counter, ok := auth.VerifyTOTP(secret, in.Code, time.Now(), 0)
	if !ok {
		s.audit(r, sub, "2fa.enable", u.Username, "abgelehnt", "falscher bestätigungscode")
		writeError(w, http.StatusBadRequest, "code stimmt nicht. prüfe die uhrzeit auf dem handy und versuche es erneut")
		return
	}
	codes, err := auth.NewRecoveryCodes(recoveryCodeCount)
	if err != nil {
		s.internal(w, err)
		return
	}
	hashes := make([]string, len(codes))
	for i, c := range codes {
		hashes[i] = s.cfg.Box.MAC(c, recoveryPurpose(u.ID))
	}
	sealed, err := s.cfg.Box.Seal(secret, totpPurpose(u.ID))
	if err != nil {
		s.internal(w, err)
		return
	}
	if err := s.cfg.Store.EnableTOTP(r.Context(), u.ID, sealed, counter, hashes); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "2fa.enable", u.Username, "ok", "")
	writeJSON(w, http.StatusOK, map[string]any{"recoveryCodes": codes})
}

func (s *Server) handle2FADisable(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Password string `json:"password"`
		Code     string `json:"code"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	key := "2fa|" + strconv.FormatInt(sub.UserID, 10)
	if !s.limiter.allow(key) {
		writeError(w, http.StatusTooManyRequests, "zu viele fehlversuche, bitte kurz warten")
		return
	}
	u, err := s.cfg.Store.UserByID(r.Context(), sub.UserID)
	if err != nil {
		s.internal(w, err)
		return
	}
	if !u.TwoFactor() {
		writeError(w, http.StatusConflict, "zwei-faktor-anmeldung ist nicht eingeschaltet")
		return
	}
	pwOK, _ := auth.VerifyPassword(in.Password, u.PasswordHash)
	codeOK := false
	if pwOK {
		_, codeOK, err = s.checkSecondFactor(r, u, in.Code)
		if err != nil {
			s.internal(w, err)
			return
		}
	}
	if !pwOK || !codeOK {
		s.limiter.fail(key)
		s.audit(r, sub, "2fa.disable", u.Username, "abgelehnt", "passwort oder code falsch")
		writeError(w, http.StatusForbidden, "passwort oder code ist falsch")
		return
	}
	if err := s.cfg.Store.DisableTOTP(r.Context(), u.ID); err != nil {
		s.internal(w, err)
		return
	}
	s.limiter.reset(key)
	s.audit(r, sub, "2fa.disable", u.Username, "ok", "")
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

// ---------- Zurücksetzen durch einen Admin (z. B. Handy verloren) ----------

func (s *Server) handle2FAReset(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ungültige id")
		return
	}
	if id == sub.UserID {
		writeError(w, http.StatusBadRequest, "die eigene zwei-faktor-anmeldung bitte im profil abschalten")
		return
	}
	target, err := s.cfg.Store.UserByID(r.Context(), id)
	if errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "benutzer nicht gefunden")
		return
	} else if err != nil {
		s.internal(w, err)
		return
	}
	if err := s.cfg.Store.DisableTOTP(r.Context(), id); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "2fa.reset", target.Username, "ok", "durch admin zurückgesetzt")
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}
