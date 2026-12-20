// Command nexos-plugin-docker ist der Dienst hinter dem Docker-Plugin von NexOS
// (ADR 0009, Schritt 1: nur lesend).
package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net"
	"os"
	"os/signal"
	"os/user"
	"path/filepath"
	"strconv"
	"syscall"

	"github.com/gerrit117/nexos/internal/dockerplugin"
)

var version = "dev"

func lookupUID(name string) (uint32, error) {
	u, err := user.Lookup(name)
	if err != nil {
		return 0, err
	}
	n, err := strconv.ParseUint(u.Uid, 10, 32)
	return uint32(n), err
}

func run() error {
	socket := flag.String("socket", "/run/nexos/plugins/docker.sock", "Unix-Socket dieses Plugins")
	dockerSock := flag.String("docker-socket", dockerplugin.DefaultDockerSocket, "Unix-Socket der Docker-Engine")
	webUID := flag.Int("web-uid", -1, "UID, die sich verbinden darf (Standard: Benutzer aus -web-user)")
	webUser := flag.String("web-user", "nexos-web", "Benutzer, der sich verbinden darf, wenn -web-uid fehlt")
	socketGroup := flag.String("socket-group", "", "Gruppe des Sockets (leer: unverändert)")
	showVersion := flag.Bool("version", false, "Version ausgeben")
	flag.Parse()
	if *showVersion {
		fmt.Println(version)
		return nil
	}

	uid := uint32(0)
	if *webUID >= 0 {
		uid = uint32(*webUID)
	} else {
		var err error
		if uid, err = lookupUID(*webUser); err != nil {
			return fmt.Errorf("benutzer %q nicht gefunden: %w", *webUser, err)
		}
	}

	if err := os.MkdirAll(filepath.Dir(*socket), 0o755); err != nil {
		return err
	}
	_ = os.Remove(*socket)
	ln, err := net.Listen("unix", *socket)
	if err != nil {
		return err
	}
	defer os.Remove(*socket)
	if *socketGroup != "" {
		g, err := user.LookupGroup(*socketGroup)
		if err != nil {
			return fmt.Errorf("gruppe %q nicht gefunden: %w", *socketGroup, err)
		}
		gid, _ := strconv.Atoi(g.Gid)
		if err := os.Chown(*socket, -1, gid); err != nil {
			return err
		}
		if err := os.Chmod(*socket, 0o660); err != nil {
			return err
		}
	}

	srv := &dockerplugin.Server{Docker: &dockerplugin.Client{Socket: *dockerSock}, AllowedUID: uid, Version: version}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	log.Printf("nexos-plugin-docker %s lauscht auf %s (erlaubte uid %d)", version, *socket, uid)
	return srv.Serve(ctx, ln)
}

func main() {
	log.SetFlags(0)
	if err := run(); err != nil {
		log.Fatalf("nexos-plugin-docker: %v", err)
	}
}
