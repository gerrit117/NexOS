// Package api stellt die NexOS-API und die eingebettete Weboberfläche bereit.
package api

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"io/fs"
	"log/slog"
	"net"
	"net/http"
	"net/url"
	"os"
	"path"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/gerrit117/nexos/internal/auth"
	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/plugins"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/secret"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/sysinfo"
)

const sessionCookie = "nexos_session"

type Config struct {
	SystemFiles   fs.FS // Wurzel für die Erkennung installierter Systemprogramme
	Backup        *backup.Service
	Store         *store.Store
	SetupCodePath string
	Web           fs.FS // darf nil sein (nur API)
	SessionTTL    time.Duration
	Logger        *slog.Logger
	SystemStatus  func() (*sysinfo.Status, error)
	SecureCookies bool
	Box           *secret.Box          // verschlüsselt 2FA-Schlüssel
	Broker        *brokerclient.Client // nil = Broker nicht eingerichtet
	Jobs          *jobs.Runner         // nil = keine Hintergrundaufträge
	SSEHeartbeat  time.Duration        // 0 = 25 s; Tests verkürzen ihn
	Notify        *notify.Service      // nil = keine Benachrichtigungszentrale
	Plugins       *plugins.Registry    // nil = keine Erweiterungen
}

type Server struct {
	planMu      sync.Mutex
	planRunning bool
	dockerMu    sync.Mutex
	updates     updateWorker
	cfg         Config
	limiter     *limiter
	challenges  *challenges
	setupMu     sync.Mutex
	fritz       fritzCache // ein Client für alle Anfragen
	fritzLogMu  sync.Mutex
	fritzLogAt  map[string]time.Time // Fehlermeldung -> letzte Protokollierung
}

func New(cfg Config) *Server {
	if cfg.SessionTTL == 0 {
		cfg.SessionTTL = 12 * time.Hour
	}
	if cfg.Logger == nil {
		cfg.Logger = slog.Default()
	}
	if cfg.SystemStatus == nil {
		cfg.SystemStatus = sysinfo.Read
	}
	return &Server{updates: updateWorker{requests: make(chan string, 1)}, cfg: cfg, limiter: newLimiter(), challenges: newChallenges()}
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()

	mux.HandleFunc("GET /api/v1/setup/status", s.handleSetupStatus)
	mux.HandleFunc("POST /api/v1/setup", s.handleSetup)
	mux.HandleFunc("POST /api/v1/auth/login", s.handleLogin)
	mux.HandleFunc("POST /api/v1/auth/login/2fa", s.handleLogin2FA)
	mux.HandleFunc("POST /api/v1/auth/logout", s.handleLogout)

	mux.Handle("GET /api/v1/me", s.authed(s.handleMe))
	mux.Handle("PATCH /api/v1/me/settings", s.authed(s.handleMeSettings))
	mux.Handle("POST /api/v1/me/2fa/setup", s.authed(s.handle2FASetup))
	mux.Handle("POST /api/v1/me/2fa/enable", s.authed(s.handle2FAEnable))
	mux.Handle("POST /api/v1/me/2fa/disable", s.authed(s.handle2FADisable))

	mux.Handle("POST /api/v1/storage/transfers", s.admin(s.handleTransfer))
	mux.Handle("POST /api/v1/storage/files", s.admin(s.handleFiles))
	mux.Handle("POST /api/v1/storage/manage", s.admin(s.handleManage))
	mux.Handle("GET /api/v1/storage/options", s.admin(s.handleOptions))
	mux.Handle("POST /api/v1/storage/unraid", s.admin(s.handleUnraid))
	mux.Handle("GET /api/v1/storage/import-draft", s.admin(s.handleImportDraft))
	mux.Handle("PUT /api/v1/storage/import-draft", s.admin(s.handleImportDraft))
	mux.Handle("POST /api/v1/storage/archives", s.admin(s.handleArchives))
	mux.Handle("POST /api/v1/storage/images", s.admin(s.handleCreateImage))
	mux.Handle("GET /api/v1/storage/archives", s.admin(s.handleArchives))
	mux.Handle("GET /api/v1/storage/images", s.admin(s.handleImagePlans))
	mux.Handle("GET /api/v1/storage/roles", s.admin(s.handleStorageRoles))
	mux.Handle("GET /api/v1/databases", s.admin(s.handleDatabases))
	mux.Handle("GET /api/v1/databases/archives", s.admin(s.databaseArchives))
	mux.Handle("GET /api/v1/databases/apps", s.admin(s.databaseApps))
	mux.Handle("PUT /api/v1/databases/apps", s.admin(s.databaseApps))
	mux.Handle("POST /api/v1/databases/archives", s.admin(s.runDatabaseArchive))
	mux.Handle("PUT /api/v1/databases/plan", s.admin(s.saveDatabasePlan))
	mux.Handle("POST /api/v1/databases", s.admin(s.createDatabase))
	mux.Handle("POST /api/v1/databases/access", s.admin(s.databaseAccess))
	mux.Handle("POST /api/v1/databases/check", s.admin(s.databaseCheck))
	mux.Handle("POST /api/v1/databases/password", s.admin(s.databasePassword))
	mux.Handle("GET /api/v1/storage/rules", s.admin(s.handleStorageRules))
	mux.Handle("PUT /api/v1/storage/roles", s.admin(s.handleStorageRoles))
	mux.Handle("PUT /api/v1/storage/rules", s.admin(s.handleStorageRules))
	mux.Handle("POST /api/v1/storage/rules/apply", s.admin(s.handleStorageRules))
	mux.Handle("GET /api/v1/storage/progress", s.admin(s.handleProgress))
	mux.Handle("POST /api/v1/storage/check", s.admin(s.handlePoolCheck))
	mux.Handle("GET /api/v1/storage/history", s.perm(rbac.StorageRead, s.handleHistory))
	mux.Handle("GET /api/v1/storage", s.perm(rbac.StorageRead, s.handleStorage))
	mux.Handle("GET /api/v1/system/status", s.perm(rbac.SystemStatusRead, s.handleSystemStatus))
	mux.Handle("GET /api/v1/audit", s.perm(rbac.AuditRead, s.handleAudit))
	mux.Handle("GET /api/v1/system/docker/managed", s.perm("docker.admin", s.handleDockerBrowse))
	mux.Handle("GET /api/v1/system/docker/timers", s.perm("docker.admin", s.handleDockerTimers))
	mux.Handle("POST /api/v1/system/docker/timers", s.perm("docker.admin", s.handleDockerTimers))
	mux.Handle("PUT /api/v1/system/docker/timers", s.perm("docker.admin", s.handleDockerTimers))
	mux.Handle("GET /api/v1/system/docker/transfer", s.perm("docker.admin", s.handleDockerTransfer))
	mux.Handle("POST /api/v1/system/docker/transfer", s.perm("docker.admin", s.handleDockerTransfer))
	mux.Handle("GET /api/v1/system/docker/group", s.perm("docker.admin", s.handleDockerGroup))
	mux.Handle("PUT /api/v1/system/docker/group", s.perm("docker.admin", s.handleDockerGroup))
	mux.Handle("POST /api/v1/system/docker/group", s.perm("docker.admin", s.handleDockerGroup))
	mux.Handle("GET /api/v1/system/docker/updates", s.perm("docker.admin", s.handleDockerUpdates))
	mux.Handle("GET /api/v1/system/docker/layout", s.perm("docker.read", s.handleDockerLayout))
	mux.Handle("POST /api/v1/system/docker/updates", s.perm("docker.admin", s.handleDockerUpdates))
	mux.Handle("POST /api/v1/system/docker/network", s.perm("docker.admin", s.handleDockerNetwork))
	mux.Handle("PUT /api/v1/system/docker/updates", s.perm("docker.admin", s.handleDockerUpdates))
	mux.Handle("PUT /api/v1/system/docker/layout", s.perm("docker.read", s.handleDockerLayout))
	mux.Handle("GET /api/v1/system/docker/catalog", s.perm("docker.admin", s.handleDockerCatalog))
	mux.Handle("GET /api/v1/system/docker/templates", s.perm("docker.admin", s.handleDockerTemplates))
	mux.Handle("POST /api/v1/system/docker/templates", s.perm("docker.admin", s.handleDockerTemplates))
	mux.Handle("GET /api/v1/system/docker/target", s.admin(s.handleDockerTarget))
	mux.Handle("POST /api/v1/system/docker/engine", s.admin(s.handleEngineMove))
	mux.Handle("POST /api/v1/system/docker/target", s.admin(s.handleDockerTarget))
	mux.Handle("POST /api/v1/system/docker/appdata/restore", s.admin(s.handleAppRestore))
	mux.Handle("POST /api/v1/system/docker/appdata/backup", s.admin(s.handleAppBackup))
	mux.Handle("POST /api/v1/system/docker/appdata/plans", s.admin(s.handleAppPlans))
	mux.Handle("GET /api/v1/system/docker/appdata/batch", s.admin(s.handleAppBatch))
	mux.Handle("POST /api/v1/system/docker/appdata/batch", s.admin(s.handleAppBatch))
	mux.Handle("POST /api/v1/system/docker/appdata/move", s.admin(s.handleAppMove))
	mux.Handle("GET /api/v1/system/docker/appdata", s.perm("docker.admin", s.handleAppdata))
	mux.Handle("POST /api/v1/system/docker/appdata", s.perm("docker.admin", s.handleAppdata))
	mux.Handle("GET /api/v1/system/docker/directory", s.perm("docker.admin", s.handleDockerDirectory))
	mux.Handle("POST /api/v1/system/docker/directory", s.perm("docker.admin", s.handleDockerDirectory))
	mux.Handle("GET /api/v1/system/docker/shares", s.perm("docker.admin", s.handleDockerBrowse))
	mux.Handle("GET /api/v1/system/docker/folders", s.perm("docker.admin", s.handleDockerBrowse))
	mux.Handle("GET /api/v1/system/docker/hub", s.perm("docker.admin", s.handleHub))
	mux.Handle("POST /api/v1/system/docker/install", s.perm("docker.admin", s.handleDockerInstall))
	mux.Handle("POST /api/v1/system/docker/container", s.perm("docker.admin", s.handleDockerLifecycle))
	mux.Handle("GET /api/v1/system/docker/install/{id}", s.perm("docker.admin", s.handleInstallProgress))
	mux.Handle("GET /api/v1/system/docker", s.perm("docker.admin", s.handleDockerService))
	mux.Handle("POST /api/v1/system/docker", s.perm("docker.admin", s.handleDockerService))
	mux.Handle("POST /api/v1/system/services/restart", s.perm(rbac.SystemServicesManage, s.handleServiceRestart))
	mux.Handle("GET /api/v1/fritzbox/status", s.perm(rbac.FritzboxRead, s.handleFritzboxStatus))
	mux.Handle("GET /api/v1/fritzbox/hosts", s.perm(rbac.FritzboxRead, s.handleFritzboxHosts))
	mux.Handle("GET /api/v1/fritzbox/traffic", s.perm(rbac.FritzboxRead, s.handleFritzboxTraffic))
	mux.Handle("GET /api/v1/fritzbox/ports", s.perm(rbac.FritzboxRead, s.handleFritzboxPorts))
	mux.Handle("POST /api/v1/fritzbox/hosts/{mac}/ack", s.perm(rbac.FritzboxRead, s.handleFritzboxHostAck))
	mux.Handle("POST /api/v1/fritzbox/probe", s.admin(s.handleFritzboxProbe))
	mux.Handle("PUT /api/v1/fritzbox", s.admin(s.handleFritzboxSet))
	mux.Handle("DELETE /api/v1/fritzbox", s.admin(s.handleFritzboxDelete))
	mux.Handle("GET /api/v1/backups", s.admin(s.handleBackups))
	mux.Handle("PUT /api/v1/backups/profile", s.admin(s.handleBackupSave))
	mux.Handle("DELETE /api/v1/backups/profile", s.admin(s.handleBackupDelete))
	mux.Handle("POST /api/v1/backups/run", s.admin(s.handleBackupRun))
	mux.Handle("GET /api/v1/jobs", s.perm(rbac.JobsRead, s.handleJobs))
	mux.Handle("GET /api/v1/jobs/events", s.perm(rbac.JobsRead, s.handleJobEvents))
	mux.Handle("GET /api/v1/jobs/{id}", s.perm(rbac.JobsRead, s.handleJob))
	mux.Handle("POST /api/v1/jobs/{id}/pause", s.admin(s.handleCopyControl))
	mux.Handle("POST /api/v1/jobs/{id}/resume", s.admin(s.handleCopyControl))
	mux.Handle("POST /api/v1/jobs/{id}/release", s.admin(s.handleCopyControl))
	mux.Handle("POST /api/v1/jobs/{id}/resolve", s.admin(s.handleCopyControl))
	mux.Handle("GET /api/v1/jobs/{id}/conflict", s.admin(s.handleCopyControl))
	mux.Handle("GET /api/v1/jobs/{id}/transfer", s.admin(s.handleCopyControl))
	mux.Handle("POST /api/v1/jobs/{id}/cancel", s.perm(rbac.JobsManage, s.handleJobCancel))
	mux.Handle("GET /api/v1/notifications", s.perm(rbac.NotificationsRead, s.handleNotifications))
	mux.Handle("GET /api/v1/notifications/summary", s.perm(rbac.NotificationsRead, s.handleNotificationSummary))
	mux.Handle("GET /api/v1/notifications/events", s.perm(rbac.NotificationsRead, s.handleNotificationEvents))
	mux.Handle("POST /api/v1/notifications/{id}/ack", s.perm(rbac.NotificationsManage, s.handleNotificationAck))
	mux.Handle("GET /api/v1/plugins", s.perm(rbac.PluginsRead, s.handlePlugins))
	mux.Handle("GET /api/v1/extensions/catalog", s.perm(rbac.PluginsRead, s.handleExtensionCatalog))
	mux.Handle("POST /api/v1/plugins/scan", s.perm(rbac.PluginsManage, s.handlePluginScan))
	mux.Handle("POST /api/v1/plugins/{name}/enable", s.perm(rbac.PluginsManage, s.handlePluginEnable(true)))
	mux.Handle("POST /api/v1/plugins/{name}/disable", s.perm(rbac.PluginsManage, s.handlePluginEnable(false)))
	// enable und disable gehören dem Kern für alle Methoden: außer POST gilt 405 mit Allow: POST,
	// nie die Weiterleitung. Muster ohne Methode wären mit den Weiterleitungen darunter
	// mehrdeutig, deshalb je Methode eine Zeile (HEAD läuft über GET).
	mux.Handle("GET /api/v1/plugins/{name}/enable", reservedPOST())
	mux.Handle("PUT /api/v1/plugins/{name}/enable", reservedPOST())
	mux.Handle("PATCH /api/v1/plugins/{name}/enable", reservedPOST())
	mux.Handle("DELETE /api/v1/plugins/{name}/enable", reservedPOST())
	mux.Handle("OPTIONS /api/v1/plugins/{name}/enable", reservedPOST())
	mux.Handle("GET /api/v1/plugins/{name}/disable", reservedPOST())
	mux.Handle("PUT /api/v1/plugins/{name}/disable", reservedPOST())
	mux.Handle("PATCH /api/v1/plugins/{name}/disable", reservedPOST())
	mux.Handle("DELETE /api/v1/plugins/{name}/disable", reservedPOST())
	mux.Handle("OPTIONS /api/v1/plugins/{name}/disable", reservedPOST())
	mux.Handle("GET /api/v1/navigation", s.authed(s.handleNavigation))
	mux.Handle("GET /plugins/{name}/ui/{file...}", s.authed(s.handlePluginUI))
	mux.Handle("GET /api/v1/plugins/{name}/{rest...}", s.authed(s.handlePluginForward))
	mux.Handle("POST /api/v1/plugins/{name}/{rest...}", s.authed(s.handlePluginForward))
	mux.Handle("PUT /api/v1/plugins/{name}/{rest...}", s.authed(s.handlePluginForward))
	mux.Handle("PATCH /api/v1/plugins/{name}/{rest...}", s.authed(s.handlePluginForward))
	mux.Handle("DELETE /api/v1/plugins/{name}/{rest...}", s.authed(s.handlePluginForward))

	mux.Handle("GET /api/v1/permissions", s.admin(s.handlePermissions))
	mux.Handle("GET /api/v1/users", s.admin(s.handleListUsers))
	mux.Handle("POST /api/v1/users", s.admin(s.handleCreateUser))
	mux.Handle("PUT /api/v1/users/{id}/access", s.admin(s.handleSetAccess))
	mux.Handle("POST /api/v1/users/{id}/2fa/reset", s.admin(s.handle2FAReset))

	mux.HandleFunc("/api/", func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "unbekannter endpunkt")
	})
	if s.cfg.Web != nil {
		mux.Handle("/", s.static())
	}
	return securityHeaders(sameOrigin(mux))
}

// reservedPOST antwortet auf einem Pfad, der dem Kern gehört und nur POST kennt, mit 405.
func reservedPOST() http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Allow", "POST")
		writeError(w, http.StatusMethodNotAllowed, "methode nicht erlaubt")
	})
}

// ---------- Middleware ----------

func securityHeaders(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("X-Frame-Options", "DENY")
		h.Set("Referrer-Policy", "no-referrer")
		h.Set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
		if strings.HasPrefix(r.URL.Path, "/api/") {
			h.Set("Cache-Control", "no-store")
		}
		next.ServeHTTP(w, r)
	})
}

// sameOrigin lehnt verändernde Anfragen von fremden Webseiten ab (Schutz vor CSRF).
func sameOrigin(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet, http.MethodHead, http.MethodOptions:
			next.ServeHTTP(w, r)
			return
		}
		if site := r.Header.Get("Sec-Fetch-Site"); site != "" && site != "same-origin" && site != "none" {
			writeError(w, http.StatusForbidden, "fremde herkunft abgelehnt")
			return
		}
		if o := r.Header.Get("Origin"); o != "" {
			u, err := url.Parse(o)
			if err != nil || u.Host != r.Host {
				writeError(w, http.StatusForbidden, "fremde herkunft abgelehnt")
				return
			}
		}
		if r.ContentLength != 0 && !strings.HasPrefix(r.Header.Get("Content-Type"), "application/json") {
			writeError(w, http.StatusUnsupportedMediaType, "nur application/json erlaubt")
			return
		}
		next.ServeHTTP(w, r)
	})
}

type subjectHandler func(http.ResponseWriter, *http.Request, *rbac.Subject)

func (s *Server) authed(h subjectHandler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		sub, err := s.subject(r)
		if err != nil {
			writeError(w, http.StatusUnauthorized, "nicht angemeldet")
			return
		}
		h(w, r, sub)
	})
}

func (s *Server) perm(p string, h subjectHandler) http.Handler {
	return s.authed(func(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
		if !sub.Can(p) {
			s.deny(r, sub, p)
			writeError(w, http.StatusForbidden, "keine berechtigung")
			return
		}
		h(w, r, sub)
	})
}

func (s *Server) admin(h subjectHandler) http.Handler {
	return s.authed(func(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
		if !sub.IsAdmin {
			s.deny(r, sub, "admin")
			writeError(w, http.StatusForbidden, "nur für admins")
			return
		}
		h(w, r, sub)
	})
}

func (s *Server) deny(r *http.Request, sub *rbac.Subject, need string) {
	s.audit(r, sub, "authz.denied", r.Method+" "+r.URL.Path, "abgelehnt", "benötigt: "+need)
}

func (s *Server) subject(r *http.Request) (*rbac.Subject, error) {
	c, err := r.Cookie(sessionCookie)
	if err != nil || c.Value == "" {
		return nil, errors.New("kein cookie")
	}
	ctx := r.Context()
	sess, err := s.cfg.Store.SessionByHash(ctx, auth.HashToken(c.Value))
	if err != nil {
		return nil, err
	}
	if time.Now().After(sess.ExpiresAt) {
		_ = s.cfg.Store.DeleteSession(ctx, sess.TokenHash)
		return nil, errors.New("abgelaufen")
	}
	return s.userSubject(ctx, sess.UserID)
}
func (s *Server) userSubject(ctx context.Context, id int64) (*rbac.Subject, error) {
	u, err := s.cfg.Store.UserByID(ctx, id)
	if err != nil || u.Disabled {
		return nil, errors.New("benutzer ungültig")
	}
	perms, err := s.cfg.Store.Permissions(ctx, u.ID)
	if err != nil {
		return nil, err
	}
	m := make(map[string]bool, len(perms))
	for _, p := range perms {
		m[p] = true
	}
	return &rbac.Subject{UserID: u.ID, Username: u.Username, IsAdmin: u.IsAdmin, Perms: m}, nil
}

// ---------- Einrichtung ----------

func (s *Server) needsSetup(ctx context.Context) (bool, error) {
	n, err := s.cfg.Store.CountUsers(ctx)
	return n == 0, err
}

func (s *Server) handleSetupStatus(w http.ResponseWriter, r *http.Request) {
	need, err := s.needsSetup(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"needsSetup": need})
}

var usernameRe = regexp.MustCompile(`^[a-zA-Z0-9._-]{3,32}$`)

func (s *Server) handleSetup(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Code     string `json:"code"`
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	ip := clientIP(r)
	if !s.limiter.allow("setup|" + ip) {
		writeError(w, http.StatusTooManyRequests, "zu viele versuche, bitte kurz warten")
		return
	}

	s.setupMu.Lock()
	defer s.setupMu.Unlock()

	need, err := s.needsSetup(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	if !need {
		writeError(w, http.StatusConflict, "nexos ist bereits eingerichtet")
		return
	}
	want, err := os.ReadFile(s.cfg.SetupCodePath)
	if err != nil {
		s.internal(w, err)
		return
	}
	if !auth.ConstantTimeEqual(normalizeCode(in.Code), normalizeCode(string(want))) {
		s.limiter.fail("setup|" + ip)
		s.audit(r, nil, "setup.complete", in.Username, "abgelehnt", "falscher einrichtungscode")
		writeError(w, http.StatusForbidden, "einrichtungscode ist falsch")
		return
	}
	if !usernameRe.MatchString(in.Username) {
		writeError(w, http.StatusBadRequest, "benutzername: 3–32 zeichen, nur buchstaben, ziffern, punkt, minus, unterstrich")
		return
	}
	if err := auth.CheckPasswordPolicy(in.Password); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	hash, err := auth.HashPassword(in.Password)
	if err != nil {
		s.internal(w, err)
		return
	}
	id, err := s.cfg.Store.CreateUser(r.Context(), in.Username, hash, true, nil)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	_ = os.Remove(s.cfg.SetupCodePath)
	s.limiter.reset("setup|" + ip)
	sub := &rbac.Subject{UserID: id, Username: in.Username, IsAdmin: true}
	s.audit(r, sub, "setup.complete", in.Username, "ok", "erster admin angelegt")
	if err := s.startSession(w, r, id); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "auth.login", in.Username, "ok", "nach ersteinrichtung")
	writeJSON(w, http.StatusCreated, map[string]any{"ok": true})
}

func normalizeCode(c string) string {
	return strings.ToUpper(strings.ReplaceAll(strings.TrimSpace(c), " ", ""))
}

// ---------- Anmeldung ----------

func (s *Server) handleLogin(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	ip := clientIP(r)
	keyUser := "login|" + ip + "|" + strings.ToLower(in.Username)
	keyIP := "loginip|" + ip
	if !s.limiter.allow(keyUser) || !s.limiter.allowN(keyIP, 20) {
		s.audit(r, nil, "auth.login", in.Username, "gesperrt", "zu viele fehlversuche")
		writeError(w, http.StatusTooManyRequests, "zu viele fehlversuche, bitte kurz warten")
		return
	}
	u, err := s.cfg.Store.UserByName(r.Context(), in.Username)
	ok := false
	if err == nil && !u.Disabled {
		ok, _ = auth.VerifyPassword(in.Password, u.PasswordHash)
	} else {
		auth.DummyVerify(in.Password)
	}
	if !ok {
		s.limiter.fail(keyUser)
		s.limiter.fail(keyIP)
		s.audit(r, nil, "auth.login", in.Username, "abgelehnt", "falsche zugangsdaten")
		writeError(w, http.StatusUnauthorized, "benutzername oder passwort falsch")
		return
	}
	s.limiter.reset(keyUser)
	if u.TwoFactor() {
		token, err := s.challenges.create(u.ID)
		if err != nil {
			s.internal(w, err)
			return
		}
		writeJSON(w, http.StatusOK, map[string]any{"twoFactorRequired": true, "challenge": token})
		return
	}
	if err := s.startSession(w, r, u.ID); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, &rbac.Subject{UserID: u.ID, Username: u.Username}, "auth.login", u.Username, "ok", "")
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

func (s *Server) startSession(w http.ResponseWriter, r *http.Request, userID int64) error {
	token, hash, err := auth.NewToken()
	if err != nil {
		return err
	}
	now := time.Now()
	if err := s.cfg.Store.CreateSession(r.Context(), store.Session{
		TokenHash: hash, UserID: userID, CreatedAt: now, ExpiresAt: now.Add(s.cfg.SessionTTL),
	}); err != nil {
		return err
	}
	http.SetCookie(w, &http.Cookie{
		Name:     sessionCookie,
		Value:    token,
		Path:     "/",
		HttpOnly: true,
		Secure:   s.cfg.SecureCookies,
		SameSite: http.SameSiteStrictMode,
		MaxAge:   int(s.cfg.SessionTTL.Seconds()),
	})
	return nil
}

func (s *Server) handleLogout(w http.ResponseWriter, r *http.Request) {
	if c, err := r.Cookie(sessionCookie); err == nil {
		sub, _ := s.subject(r)
		_ = s.cfg.Store.DeleteSession(r.Context(), auth.HashToken(c.Value))
		if sub != nil {
			s.audit(r, sub, "auth.logout", sub.Username, "ok", "")
		}
	}
	http.SetCookie(w, &http.Cookie{Name: sessionCookie, Value: "", Path: "/", MaxAge: -1,
		HttpOnly: true, Secure: s.cfg.SecureCookies, SameSite: http.SameSiteStrictMode})
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

// ---------- Eigenes Profil ----------

func (s *Server) handleMe(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	u, err := s.cfg.Store.UserByID(r.Context(), sub.UserID)
	if err != nil {
		s.internal(w, err)
		return
	}
	perms := []string{}
	for _, p := range rbac.List() {
		if sub.Can(p.ID) {
			perms = append(perms, p.ID)
		}
	}
	left := 0
	if u.TwoFactor() {
		if left, err = s.cfg.Store.RemainingRecoveryCodes(r.Context(), u.ID); err != nil {
			s.internal(w, err)
			return
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"id": u.ID, "username": u.Username, "isAdmin": u.IsAdmin,
		"advanced": u.Advanced, "permissions": perms,
		"twoFactor": u.TwoFactor(), "recoveryCodesLeft": left,
	})
}

func (s *Server) handleMeSettings(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Advanced *bool `json:"advanced"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if in.Advanced != nil {
		if err := s.cfg.Store.SetAdvanced(r.Context(), sub.UserID, *in.Advanced); err != nil {
			s.internal(w, err)
			return
		}
		s.audit(r, sub, "settings.advanced", sub.Username, "ok", strconv.FormatBool(*in.Advanced))
	}
	s.handleMe(w, r, sub)
}

// ---------- System und Protokoll ----------

func (s *Server) handleSystemStatus(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	st, err := s.cfg.SystemStatus()
	if err != nil {
		s.internal(w, err)
		return
	}
	// Vertrag: temps und net.ifaces sind immer Listen, nie null.
	out := *st
	if out.Temps == nil {
		out.Temps = []sysinfo.Temp{}
	}
	if out.Net.Ifaces == nil {
		out.Net.Ifaces = []sysinfo.IfaceRate{}
	}
	writeJSON(w, http.StatusOK, struct {
		*sysinfo.Status
		Broker brokerState `json:"broker"`
	}{&out, s.brokerState(r.Context())})
}

type brokerState struct {
	Reachable bool   `json:"reachable"`
	Version   string `json:"version,omitempty"`
	Error     string `json:"error,omitempty"`
}

// brokerState fragt den Broker kurz per broker.ping ab. Fehler sind kein Fehler der Statusseite.
func (s *Server) brokerState(ctx context.Context) brokerState {
	if s.cfg.Broker == nil {
		return brokerState{Error: "nicht eingerichtet"}
	}
	ctx, cancel := context.WithTimeout(ctx, time.Second)
	defer cancel()
	var pong struct {
		Version string `json:"version"`
	}
	if err := s.cfg.Broker.Call(ctx, "broker.ping", 0, "", nil, &pong); err != nil {
		s.cfg.Logger.Warn("broker nicht erreichbar", "err", err)
		return brokerState{Error: "systemaktionen sind gerade nicht verfügbar"}
	}
	return brokerState{Reachable: true, Version: pong.Version}
}

func (s *Server) handleAudit(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	entries, err := s.cfg.Store.ListAudit(r.Context(), limit)
	if err != nil {
		s.internal(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"entries": entries})
}

// ---------- Benutzerverwaltung (nur Admins) ----------

func (s *Server) handlePermissions(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	writeJSON(w, http.StatusOK, map[string]any{"permissions": rbac.List()})
}

func (s *Server) handleListUsers(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	users, err := s.cfg.Store.ListUsers(r.Context())
	if err != nil {
		s.internal(w, err)
		return
	}
	out := []map[string]any{}
	for _, u := range users {
		perms, err := s.cfg.Store.Permissions(r.Context(), u.ID)
		if err != nil {
			s.internal(w, err)
			return
		}
		out = append(out, map[string]any{
			"id": u.ID, "username": u.Username, "isAdmin": u.IsAdmin,
			"disabled": u.Disabled, "permissions": perms, "createdAt": u.CreatedAt,
			"twoFactor": u.TwoFactor(),
		})
	}
	writeJSON(w, http.StatusOK, map[string]any{"users": out})
}

func validPerms(perms []string) bool {
	for _, p := range perms {
		if !rbac.Known(p) {
			return false
		}
	}
	return true
}

func (s *Server) handleCreateUser(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	var in struct {
		Username    string   `json:"username"`
		Password    string   `json:"password"`
		IsAdmin     bool     `json:"isAdmin"`
		Permissions []string `json:"permissions"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if !usernameRe.MatchString(in.Username) {
		writeError(w, http.StatusBadRequest, "benutzername: 3–32 zeichen, nur buchstaben, ziffern, punkt, minus, unterstrich")
		return
	}
	if err := auth.CheckPasswordPolicy(in.Password); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if !validPerms(in.Permissions) {
		writeError(w, http.StatusBadRequest, "unbekanntes recht")
		return
	}
	hash, err := auth.HashPassword(in.Password)
	if err != nil {
		s.internal(w, err)
		return
	}
	id, err := s.cfg.Store.CreateUser(r.Context(), in.Username, hash, in.IsAdmin, in.Permissions)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	s.audit(r, sub, "user.create", in.Username, "ok",
		"admin="+strconv.FormatBool(in.IsAdmin)+" rechte="+strings.Join(in.Permissions, ","))
	writeJSON(w, http.StatusCreated, map[string]any{"id": id})
}

func (s *Server) handleSetAccess(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ungültige id")
		return
	}
	var in struct {
		IsAdmin     bool     `json:"isAdmin"`
		Permissions []string `json:"permissions"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	if !validPerms(in.Permissions) {
		writeError(w, http.StatusBadRequest, "unbekanntes recht")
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
	if target.IsAdmin && !in.IsAdmin {
		n, err := s.cfg.Store.CountAdmins(r.Context())
		if err != nil {
			s.internal(w, err)
			return
		}
		if n <= 1 {
			writeError(w, http.StatusConflict, "der letzte admin kann nicht herabgestuft werden")
			return
		}
	}
	if err := s.cfg.Store.SetAccess(r.Context(), id, in.IsAdmin, in.Permissions); err != nil {
		s.internal(w, err)
		return
	}
	s.audit(r, sub, "user.access", target.Username, "ok",
		"admin="+strconv.FormatBool(in.IsAdmin)+" rechte="+strings.Join(in.Permissions, ","))
	writeJSON(w, http.StatusOK, map[string]any{"ok": true})
}

// ---------- Weboberfläche ----------

func (s *Server) static() http.Handler {
	files := http.FileServerFS(s.cfg.Web)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p := strings.TrimPrefix(path.Clean(r.URL.Path), "/")
		if p == "" {
			p = "index.html"
		}
		if _, err := fs.Stat(s.cfg.Web, p); err != nil {
			// Unbekannte Pfade gehören zur Oberfläche selbst.
			r = r.Clone(r.Context())
			r.URL.Path = "/"
			p = "index.html"
		}
		if strings.HasPrefix(p, "assets/") {
			w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		} else {
			w.Header().Set("Cache-Control", "no-cache")
		}
		files.ServeHTTP(w, r)
	})
}

// ---------- Hilfsfunktionen ----------

func (s *Server) audit(r *http.Request, sub *rbac.Subject, action, target, result, detail string) {
	e := store.AuditEntry{Action: action, Target: target, Result: result, IP: clientIP(r), Detail: detail}
	if sub != nil {
		id := sub.UserID
		e.UserID, e.Username = &id, sub.Username
	}
	if err := s.cfg.Store.AddAudit(r.Context(), e); err != nil {
		s.cfg.Logger.Error("audit schreiben fehlgeschlagen", "err", err)
	}
}

func (s *Server) internal(w http.ResponseWriter, err error) {
	s.cfg.Logger.Error("interner fehler", "err", err)
	writeError(w, http.StatusInternalServerError, "interner fehler")
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func readJSON(w http.ResponseWriter, r *http.Request, v any) bool {
	dec := json.NewDecoder(io.LimitReader(r.Body, 64<<10))
	dec.DisallowUnknownFields()
	if err := dec.Decode(v); err != nil {
		writeError(w, http.StatusBadRequest, "ungültige anfrage")
		return false
	}
	return true
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, code int, msg string) {
	writeJSON(w, code, map[string]string{"error": msg})
}
