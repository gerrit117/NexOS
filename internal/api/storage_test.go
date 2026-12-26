package api

import (
	"github.com/gerrit117/nexos/internal/pool"
	"os"
	"testing"

	"github.com/gerrit117/nexos/internal/rbac"
)

func TestStorageReader(t *testing.T) {
	if _, err := os.Stat("/usr/bin/lsblk"); err != nil {
		t.Skip("Linux mit lsblk erforderlich")
	}
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "inventar", rbac.StorageRead)
	reader := e.login("inventar", "passwort-fuer-inventar")
	code, body, _ := e.do("GET", "/api/v1/storage", reader, nil)
	if code != 200 || body["disks"] == nil || body["pools"] == nil || body["at"] == nil {
		t.Fatalf("Speicherübersicht fehlt, HTTP %d", code)
	}
	if status, _, _ := e.do("POST", "/api/v1/storage", admin, map[string]string{}); status >= 200 && status < 300 {
		t.Fatal("Schreibzugriff")
	}
}

func TestProtectionNotifications(t *testing.T) {
	if len(protectionWarnings(pool.ProtectionAlerts{})) != 0 {
		t.Fatal("healthy")
	}
	f := protectionWarnings(pool.ProtectionAlerts{Schedule: true, Scrub: true})
	if len(f) != 2 || f[0].Key != "zfs.schedule" || f[1].Key != "zfs.scrub" || f[1].Preserve {
		t.Fatal(f)
	}
	f = protectionWarnings(pool.ProtectionAlerts{Unknown: true})
	if len(f) != 1 || !f[0].Preserve {
		t.Fatal("lost scrub warning")
	}
}
