package api

import (
	"github.com/gerrit117/nexos/internal/rbac"
	"testing"
)

func TestUnraidAccess(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "reader", rbac.StorageRead)
	reader := e.login("reader", "passwort-fuer-reader")
	for _, user := range []string{admin, reader} {
		if code, _, _ := e.do("POST", "/api/v1/storage/unraid", user, map[string]any{}); code != 403 {
			t.Fatal(code)
		}
	}
}
