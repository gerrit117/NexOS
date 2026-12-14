package api

import (
	"context"
	"crypto/sha256"
	"crypto/tls"
	"encoding/hex"
	"errors"
	"net"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/fritzbox"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/router"
	"github.com/gerrit117/nexos/internal/store"
)

const fritzPurpose = "fritzbox.password"

var errNoFritzbox = errors.New("keine fritzbox eingerichtet")

func fritzPort(p int) int {
	if p == 0 {
		return 49443
	}
	return p
}

// handleFritzboxProbe liest nur den Fingerabdruck, damit der Admin ihn bestätigen kann.
func (s *Server) handleFritzboxProbe(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Addr string `json:"addr"`
		Port int    `json:"port"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if net.ParseIP(in.Addr) == nil {
		writeError(w, http.StatusBadRequest, "adresse muss eine ip-adresse sein")
		return
	}
	d := &net.Dialer{Timeout: 5 * time.Second}
	// Nur zum Auslesen des Zertifikats; es werden keine Daten gesendet.
	conn, err := tls.DialWithDialer(d, "tcp", net.JoinHostPort(in.Addr, strconv.Itoa(fritzPort(in.Port))),
		&tls.Config{InsecureSkipVerify: true, MinVersion: tls.VersionTLS12})
	if err != nil {
		writeError(w, http.StatusBadGateway, "fritzbox nicht erreichbar")
		return
	}
	defer conn.Close()
	certs := conn.ConnectionState().PeerCertificates
	if len(certs) == 0 {
		writeError(w, http.StatusBadGateway, "kein zertifikat")
		return
	}
	sum := sha256.Sum256(certs[0].Raw)
	writeJSON(w, http.StatusOK, map[string]any{
		"pin_sha256": hex.EncodeToString(sum[:]),
		"subject":    certs[0].Subject.String(),
		"not_after":  certs[0].NotAfter.Unix(),
	})
}

func (s *Server) handleFritzboxSet(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Addr      string `json:"addr"`
		Port      int    `json:"port"`
		Username  string `json:"username"`
		Password  string `json:"password"`
		PinSHA256 string `json:"pin_sha256"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	in.PinSHA256 = strings.ToLower(strings.ReplaceAll(in.PinSHA256, ":", ""))
	pin, err := hex.DecodeString(in.PinSHA256)
	if net.ParseIP(in.Addr) == nil || err != nil || len(pin) != 32 || in.Username == "" || in.Password == "" {
		writeError(w, http.StatusBadRequest, "ungültige parameter")
		return
	}
	s.audit(r, sub, "fritzbox.set", in.Addr, "angefordert", "")
	cfg := fritzbox.Config{Addr: in.Addr, Port: fritzPort(in.Port), User: in.Username, Password: in.Password}
	copy(cfg.Pin[:], pin)
	c, err := fritzbox.New(cfg)
	if err == nil {
		_, err = c.Status(r.Context())
	}
	if err != nil {
		s.audit(r, sub, "fritzbox.set", in.Addr, "fehler", fritzMsg(err))
		writeError(w, http.StatusBadGateway, fritzMsg(err))
		return
	}
	sealed, err := s.cfg.Box.Seal([]byte(in.Password), fritzPurpose)
	if err == nil {
		err = s.cfg.Store.SetFritzbox(r.Context(), store.FritzboxConfig{Addr: in.Addr, Port: cfg.Port,
			Username: in.Username, Password: sealed, PinSHA256: in.PinSHA256})
	}
	if err != nil {
		s.cfg.Logger.Error("fritzbox speichern", "err", err)
		s.audit(r, sub, "fritzbox.set", in.Addr, "fehler", "speichern fehlgeschlagen")
		writeError(w, http.StatusInternalServerError, "speichern fehlgeschlagen")
		return
	}
	s.resetFritz()
	s.audit(r, sub, "fritzbox.set", in.Addr, "ok", "")
	writeJSON(w, http.StatusOK, map[string]string{"addr": in.Addr, "username": in.Username})
}

func (s *Server) handleFritzboxDelete(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if err := s.cfg.Store.DeleteFritzbox(r.Context()); err != nil {
		writeError(w, http.StatusInternalServerError, "löschen fehlgeschlagen")
		return
	}
	s.resetFritz()
	s.audit(r, sub, "fritzbox.delete", "", "ok", "")
	w.WriteHeader(http.StatusNoContent)
}

// fritzClient baut den Client aus der gespeicherten Anbindung.
func (s *Server) fritzClient(ctx context.Context) (*fritzbox.Client, error) {
	fc, err := s.cfg.Store.Fritzbox(ctx)
	if err != nil {
		return nil, err
	}
	if fc == nil {
		return nil, errNoFritzbox
	}
	pw, err := s.cfg.Box.Open(fc.Password, fritzPurpose)
	if err != nil {
		return nil, err
	}
	pin, err := hex.DecodeString(fc.PinSHA256)
	if err != nil || len(pin) != 32 {
		return nil, errors.New("gespeicherter fingerabdruck ungültig")
	}
	pwSum := sha256.Sum256([]byte(pw))
	key := strings.Join([]string{fc.Addr, strconv.Itoa(fc.Port), fc.Username, fc.PinSHA256, hex.EncodeToString(pwSum[:])}, "|")

	s.fritz.mu.Lock()
	defer s.fritz.mu.Unlock()
	if s.fritz.c != nil && s.fritz.key == key {
		return s.fritz.c, nil
	}
	cfg := fritzbox.Config{Addr: fc.Addr, Port: fc.Port, User: fc.Username, Password: string(pw)}
	copy(cfg.Pin[:], pin)
	c, err := fritzbox.New(cfg)
	if err != nil {
		return nil, err
	}
	if s.fritz.c != nil {
		s.fritz.c.CloseIdleConnections()
	}
	s.fritz.c, s.fritz.key = c, key
	return c, nil
}

// fritzCache hält einen Client, damit Verbindungen und tr64desc.xml
// wiederverwendet werden statt bei jeder Anfrage neu aufgebaut.
type fritzCache struct {
	mu  sync.Mutex
	key string
	c   *fritzbox.Client
}

// resetFritz verwirft den gemerkten Client (nach Speichern oder Löschen).
func (s *Server) resetFritz() {
	s.fritz.mu.Lock()
	defer s.fritz.mu.Unlock()
	if s.fritz.c != nil {
		s.fritz.c.CloseIdleConnections()
	}
	s.fritz.c, s.fritz.key = nil, ""
}

func fritzMsg(err error) string {
	switch {
	case errors.Is(err, fritzbox.ErrPin):
		return fritzbox.ErrPin.Error()
	case errors.Is(err, fritzbox.ErrAuth):
		return fritzbox.ErrAuth.Error()
	default:
		return "fritzbox nicht erreichbar oder fehler"
	}
}

var fritzDigits = regexp.MustCompile(`\d+`)

// fritzLogEvery: gleiche Fehlermeldung höchstens alle 10 Minuten ins Log.
const fritzLogEvery = 10 * time.Minute

// logFritzOnce entprellt die Warnung: Das Dashboard fragt alle 30 s ab, und
// ein dauerhaft fehlender Dienst würde sonst das Log füllen.
func (s *Server) logFritzOnce(err error) {
	// Zahlen im Schlüssel vereinheitlichen: sonst gilt dieselbe Meldung mit wechselnden Werten als neu.
	msg := fritzDigits.ReplaceAllString(err.Error(), "#")
	now := time.Now()
	s.fritzLogMu.Lock()
	last, seen := s.fritzLogAt[msg]
	if !seen || now.Sub(last) >= fritzLogEvery {
		if s.fritzLogAt == nil || len(s.fritzLogAt) > 50 {
			s.fritzLogAt = map[string]time.Time{}
		}
		s.fritzLogAt[msg] = now
		s.fritzLogMu.Unlock()
		s.cfg.Logger.Warn("fritzbox abfrage", "err", err)
		return
	}
	s.fritzLogMu.Unlock()
}

func (s *Server) fritzRead(w http.ResponseWriter, r *http.Request, f func(context.Context, router.Provider) (any, error)) {
	c, err := s.fritzClient(r.Context())
	if errors.Is(err, errNoFritzbox) {
		writeError(w, http.StatusNotFound, err.Error())
		return
	}
	if err != nil {
		s.cfg.Logger.Error("fritzbox client", "err", err)
		writeError(w, http.StatusInternalServerError, "fritzbox-anbindung fehlerhaft")
		return
	}
	out, err := f(r.Context(), c)
	if err != nil {
		s.logFritzOnce(err)
		writeError(w, http.StatusBadGateway, fritzMsg(err))
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *Server) handleFritzboxStatus(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	s.fritzRead(w, r, func(ctx context.Context, p router.Provider) (any, error) { return p.Status(ctx) })
}

func (s *Server) handleFritzboxHosts(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	s.fritzRead(w, r, func(ctx context.Context, p router.Provider) (any, error) {
		hosts, err := p.Hosts(ctx)
		if err != nil {
			return nil, err
		}
		cur := make(map[string]string, len(hosts))
		for _, h := range hosts {
			if h.MAC != "" && h.IP != "" {
				cur[h.MAC] = h.IP
			}
		}
		ch, err := s.cfg.Store.ObserveHostIPs(ctx, cur, time.Now(), hostIPWindow)
		if err != nil {
			s.cfg.Logger.Warn("ip-verlauf", "err", err)
			return hosts, nil
		}
		for i := range hosts {
			if c, ok := ch[strings.ToUpper(strings.TrimSpace(hosts[i].MAC))]; ok {
				hosts[i].PrevIP, hosts[i].IPChangedAt = c.PrevIP, c.ChangedAt.Unix()
			}
		}
		return hosts, nil
	})
}

// hostIPWindow: so lange bleibt ein IP-Wechsel-Hinweis ohne Bestätigung sichtbar.
const hostIPWindow = 7 * 24 * time.Hour

var macRe = regexp.MustCompile(`^[0-9A-Fa-f]{2}(:[0-9A-Fa-f]{2}){5}$`)

func (s *Server) handleFritzboxHostAck(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	mac := r.PathValue("mac")
	if !macRe.MatchString(mac) {
		writeError(w, http.StatusBadRequest, "ungültige mac")
		return
	}
	err := s.cfg.Store.AckHostIP(r.Context(), mac)
	if errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "gerät unbekannt")
		return
	}
	if err != nil {
		s.cfg.Logger.Error("ip-hinweis bestätigen", "err", err)
		writeError(w, http.StatusInternalServerError, "speichern fehlgeschlagen")
		return
	}
	s.audit(r, sub, "fritzbox.host.ack", strings.ToUpper(mac), "ok", "")
	w.WriteHeader(http.StatusNoContent)
}

func (s *Server) handleFritzboxTraffic(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	s.fritzRead(w, r, func(ctx context.Context, p router.Provider) (any, error) { return p.Traffic(ctx) })
}

func (s *Server) handleFritzboxPorts(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	s.fritzRead(w, r, func(ctx context.Context, p router.Provider) (any, error) { return p.PortMappings(ctx) })
}
