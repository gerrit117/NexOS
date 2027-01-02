// nexos-broker ist der privilegierte Helfer von NexOS (siehe docs/adr/0002-nexos-broker.md).
// Er wird von systemd über nexos-broker.socket gestartet und ist nur lokal erreichbar.
package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"github.com/gerrit117/nexos/internal/pool"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"os/user"
	"strconv"
	"syscall"
	"time"

	"github.com/gerrit117/nexos/internal/broker"
)

var version = "dev"
var databaseMode = flag.Bool("databases", false, "Nur App-Datenbanken")
var manageMode = flag.Bool("manage", false, "Nur Speicherverwaltung")
var storageMode = flag.Bool("storage", false, "Nur Speicherprüfung")

func main() {
	task := flag.String("storage-task", "", "Speicheraufgabe für systemd")
	socket := flag.String("socket", "", "eigener Socket statt systemd-Aktivierung (nur für Tests)")
	dbPath := flag.String("db", "/var/lib/nexos/nexos.db", "Systemdatenbank (wird nur gelesen)")
	clientUser := flag.String("client-user", "nexos-web", "einziger erlaubter Aufrufer")
	showVersion := flag.Bool("version", false, "Version anzeigen")
	flag.Parse()
	if *task != "" {
		ctx, cancel := context.WithTimeout(context.Background(), 9*time.Minute)
		defer cancel()
		var err error
		switch *task {
		case "maintain":
			err = pool.Maintain(ctx)
		case "boot":
			err = pool.Boot(ctx)
		case "shutdown":
			err = pool.Shutdown(ctx)
		case "nfs":
			err = pool.NFSReady(ctx)
		case "nfs-listen":
			err = pool.NFSListening(ctx)
		case "smb":
			err = pool.SMBReady(ctx)
		case "containers":
			err = broker.ResumeContainers(ctx)
		default:
			os.Exit(2)
		}
		if err != nil {
			fmt.Fprintln(os.Stderr, "Speicheraufgabe nicht abgeschlossen:", *task)
			os.Exit(1)
		}
		return
	}
	if *showVersion {
		fmt.Println(version)
		return
	}
	log := slog.New(slog.NewJSONHandler(os.Stdout, nil))
	if err := run(log, *socket, *dbPath, *clientUser); err != nil {
		log.Error("beendet mit fehler", "err", err)
		os.Exit(1)
	}
}

func run(log *slog.Logger, socket, dbPath, clientUser string) error {
	u, err := user.Lookup(clientUser)
	if err != nil {
		return fmt.Errorf("benutzer %s: %w", clientUser, err)
	}
	uid, err := strconv.ParseUint(u.Uid, 10, 32)
	if err != nil {
		return err
	}
	auth, err := broker.OpenDBAuth(dbPath)
	if err != nil {
		return fmt.Errorf("datenbank: %w", err)
	}
	defer auth.Close()

	ln, err := listener(socket)
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()
	go func() { <-ctx.Done(); ln.Close() }()

	s := &broker.Server{
		Actions:    broker.DefaultActions(version),
		Auth:       auth,
		AllowedUID: uint32(uid),
		Log:        log,
	}
	if *databaseMode {
		s.Actions = broker.DatabaseActions()
	}
	if *storageMode {
		s.Actions = broker.StorageActions()
		s.MaxRequest = 2 << 20
	}
	if *manageMode {
		s.Actions = broker.ManageActions()
		s.MaxRequest = 2 << 20
	}
	log.Info("nexos-broker gestartet", "version", version, "client_uid", uid)
	return s.Serve(ctx, ln)
}

// listener übernimmt den Socket von systemd (LISTEN_FDS, fd 3) oder legt für Tests einen eigenen an.
func listener(socket string) (net.Listener, error) {
	if socket != "" {
		_ = os.Remove(socket)
		return net.Listen("unix", socket)
	}
	if os.Getenv("LISTEN_PID") != strconv.Itoa(os.Getpid()) || os.Getenv("LISTEN_FDS") != "1" {
		return nil, errors.New("kein socket von systemd übergeben (nexos-broker.socket) und kein --socket angegeben")
	}
	os.Unsetenv("LISTEN_PID")
	os.Unsetenv("LISTEN_FDS")
	os.Unsetenv("LISTEN_FDNAMES")
	f := os.NewFile(3, "nexos-broker.socket")
	defer f.Close()
	return net.FileListener(f)
}
