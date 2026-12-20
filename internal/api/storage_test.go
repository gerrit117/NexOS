package api

import (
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
