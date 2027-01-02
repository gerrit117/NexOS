package api

import (
	"github.com/gerrit117/nexos/internal/rbac"
	"testing"
)

func TestDatabaseAccess(t *testing.T) {
	e := newEnv(t)
	admin := e.setupAdmin()
	e.createUser(admin, "reader", rbac.StorageRead)
	reader := e.login("reader", "passwort-fuer-reader")
	for _, cookie := range []string{admin, reader} {
		if code, _, _ := e.do("GET", "/api/v1/databases", cookie, nil); code != 403 {
			t.Fatal(code)
		}
	}
}
