// nexos-web liefert die NexOS-Weboberfläche und -API aus.
// Läuft als eigener Benutzer ohne Sonderrechte (siehe docs/SICHERHEIT.md).
package main

import (
	"context"
	"crypto/tls"
	"errors"
	"flag"
	"fmt"
	"io/fs"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"sync"
	"syscall"
	"time"

	"github.com/gerrit117/nexos/internal/api"
	"github.com/gerrit117/nexos/internal/auth"
	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/jobs"
	"github.com/gerrit117/nexos/internal/notify"
	"github.com/gerrit117/nexos/internal/plugins"
	"github.com/gerrit117/nexos/internal/secret"
	"github.com/gerrit117/nexos/internal/store"
	"github.com/gerrit117/nexos/internal/tlsutil"
	"github.com/gerrit117/nexos/web"
)

// jobRetention: so lange bleiben beendete Aufträge in der Datenbank.
const jobRetention = 30 * 24 * time.Hour

var (
	version    = "dev"
	brokerSock = brokerclient.DefaultSocket
)

func main() {
	listen := flag.String("listen", ":8443", "Adresse für HTTPS")
	stateDir := flag.String("state-dir", defaultStateDir(), "Verzeichnis für Datenbank, Zertifikat und Einrichtungscode")
	brokerSocket := flag.String("broker-socket", brokerclient.DefaultSocket, "Socket von nexos-broker")
	showVersion := flag.Bool("version", false, "Version anzeigen")
	flag.Parse()
	brokerSock = *brokerSocket

	if *showVersion {
		fmt.Println(version)
		return
	}

	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(log, *listen, *stateDir); err != nil {
		log.Error("beendet mit fehler", "err", err)
		os.Exit(1)
	}
}

func defaultStateDir() string {
	if d := os.Getenv("STATE_DIRECTORY"); d != "" {
		return d
	}
	return "/var/lib/nexos"
}

func run(log *slog.Logger, listen, stateDir string) error {
	if err := os.MkdirAll(stateDir, 0o750); err != nil {
		return err
	}
	st, err := store.Open(filepath.Join(stateDir, "nexos.db"))
	if err != nil {
		return err
	}
	defer st.Close()

	if n, err := st.RecoverJobs(context.Background()); err != nil {
		return fmt.Errorf("aufträge aufräumen: %w", err)
	} else if n > 0 {
		log.Warn("unterbrochene aufträge als fehlgeschlagen markiert", "anzahl", n)
	}
	runner := jobs.New(st, log, 2)
	defer runner.Close() // läuft vor st.Close
	notifier := notify.New(st, log)

	// Erweiterungen (ADR 0009): Manifeste lesen, Zustand aus der Datenbank. Ein fehlerhaftes
	// Plugin darf den Start des Kerns nie verhindern.
	registry := plugins.New(plugins.Config{Store: st, Log: log})
	defer registry.Close() // läuft vor st.Close
	if err := registry.Scan(context.Background()); err != nil {
		log.Warn("plugins nicht eingelesen", "err", err)
	}

	codePath := filepath.Join(stateDir, "setup-code")
	if err := ensureSetupCode(log, st, codePath); err != nil {
		return err
	}

	box, err := secret.LoadOrCreate(filepath.Join(stateDir, "secret.key"))
	if err != nil {
		return fmt.Errorf("schlüsseldatei: %w", err)
	}

	cert, err := tlsutil.LoadOrCreate(filepath.Join(stateDir, "tls"))
	if err != nil {
		return fmt.Errorf("zertifikat: %w", err)
	}

	ui, err := fs.Sub(web.Dist, "dist")
	if err != nil {
		return err
	}
	if _, err := fs.Stat(ui, "index.html"); err != nil {
		log.Warn("weboberfläche nicht eingebettet, nur api verfügbar")
		ui = nil
	}

	stateAbs, err := filepath.Abs(stateDir)
	if err != nil {
		return err
	}
	backups := &backup.Service{State: stateAbs, Data: "/srv/nexos-data", Targets: "/var/lib/nexos-backups", Log: log}
	backups.Cleanup() // Abbild nach hartem Abbruch (Absturz, Stromausfall) entfernen

	srv := api.New(api.Config{
		SystemFiles: os.DirFS("/"),
		Backup:      backups,
		Store:       st, SetupCodePath: codePath, Web: ui, Logger: log, SecureCookies: true, Box: box,
		Broker: &brokerclient.Client{Socket: brokerSock}, Jobs: runner, Notify: notifier, Plugins: registry,
	})

	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	// SIGHUP: Plugin-Ordner neu einlesen (installiert, aktualisiert oder entfernt), ohne Neustart.
	hup := make(chan os.Signal, 1)
	signal.Notify(hup, syscall.SIGHUP)
	defer signal.Stop(hup)
	hupDone := make(chan struct{})
	// Läuft vor registry.Close und st.Close (defer-Reihenfolge): Ein laufender Scan endet vorher.
	defer func() { stop(); <-hupDone }()
	go func() {
		defer close(hupDone)
		for {
			select {
			case <-ctx.Done():
				return
			case <-hup:
				if err := registry.Scan(ctx); err != nil {
					log.Warn("plugins nicht neu eingelesen", "err", err)
				} else {
					log.Info("plugins neu eingelesen")
				}
			}
		}
	}()

	// Prüfungen und Auftragsüberwachung laufen eigenständig und enden vor st.Close (defer-Reihenfolge).
	for _, c := range srv.NotifyChecks() {
		notifier.AddCheck(c)
	}
	jobEvents, unsubJobs := runner.Subscribe()
	notifyCtx, stopNotify := context.WithCancel(context.Background())
	var notifyWG sync.WaitGroup
	notifyWG.Add(6)
	go func() { defer notifyWG.Done(); srv.RunDatabasePlans(notifyCtx) }()
	go func() { defer notifyWG.Done(); srv.RunStorageRules(notifyCtx) }()
	go func() { defer notifyWG.Done(); srv.RunDockerTimers(notifyCtx) }()
	go func() { defer notifyWG.Done(); srv.RunDockerUpdates(notifyCtx) }()
	go func() { defer notifyWG.Done(); notifier.Run(notifyCtx) }()
	go func() { defer notifyWG.Done(); notifier.WatchJobs(notifyCtx, jobEvents) }()
	defer func() {
		unsubJobs()
		stopNotify()
		notifyWG.Wait()
	}()

	httpSrv := &http.Server{
		Addr:              listen,
		Handler:           srv.Handler(),
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
		TLSConfig:         &tls.Config{MinVersion: tls.VersionTLS12, Certificates: []tls.Certificate{cert}},
	}

	// Beim Herunterfahren nur die Ereignisströme beenden; alle anderen Anfragen
	// dürfen in Shutdown sauber zu Ende laufen.
	httpSrv.RegisterOnShutdown(runner.CloseSubscribers)
	httpSrv.RegisterOnShutdown(notifier.CloseSubscribers)

	go func() {
		t := time.NewTicker(time.Hour)
		defer t.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-t.C:
				_ = st.PurgeExpiredSessions(ctx)
				if n, err := st.PurgeJobs(ctx, time.Now().Add(-jobRetention)); err != nil {
					log.Warn("alte aufträge nicht gelöscht", "err", err)
				} else if n > 0 {
					log.Info("alte aufträge gelöscht", "anzahl", n)
				}
			}
		}
	}()

	errCh := make(chan error, 1)
	go func() {
		log.Info("nexos-web gestartet", "version", version, "listen", listen)
		errCh <- httpSrv.ListenAndServeTLS("", "")
	}()

	select {
	case err := <-errCh:
		if errors.Is(err, http.ErrServerClosed) {
			return nil
		}
		return err
	case <-ctx.Done():
		log.Info("wird beendet")
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		err := httpSrv.Shutdown(shutdownCtx)
		if err != nil {
			// Zeit abgelaufen: Reste hart schließen, bevor die Datenbank zugeht.
			log.Warn("herunterfahren erzwungen", "err", err)
			_ = httpSrv.Close()
		}
		// Erst jetzt laufende Aufträge unterbrechen; die Datenbank schließt danach (defer).
		runner.Close()
		return err
	}
}

// ensureSetupCode legt beim allerersten Start einen Einrichtungscode an.
// Nur wer Zugriff auf den Server hat, kann ihn lesen und den ersten Admin anlegen.
func ensureSetupCode(log *slog.Logger, st *store.Store, path string) error {
	n, err := st.CountUsers(context.Background())
	if err != nil {
		return err
	}
	if n > 0 {
		_ = os.Remove(path)
		return nil
	}
	if _, err := os.Stat(path); err == nil {
		log.Info("einrichtung ausstehend", "einrichtungscode", path)
		return nil
	}
	code, err := auth.NewSetupCode()
	if err != nil {
		return err
	}
	if err := os.WriteFile(path, []byte(code+"\n"), 0o600); err != nil {
		return err
	}
	log.Info("einrichtung ausstehend: einrichtungscode erzeugt", "einrichtungscode", path)
	return nil
}
