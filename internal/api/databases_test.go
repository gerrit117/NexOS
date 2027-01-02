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

func TestAppDBReservation(t *testing.T) {
	e := newEnv(t)
	ctx := t.Context()
	st := e.store
	if ok, err := st.ReserveAppDB(ctx, "postgresql", "app", "sealed"); !ok || err != nil {
		t.Fatal(err)
	}
	if ok, err := st.ReserveAppDB(ctx, "postgresql", "app", "other"); ok || err != nil {
		t.Fatal(err)
	}
	if _, err := st.AppDBAccess(ctx, "postgresql", "app"); err == nil {
		t.Fatal("pending")
	}
	if err := st.MarkAppDBReady(ctx, "postgresql", "app"); err != nil {
		t.Fatal(err)
	}
	if got, err := st.AppDBAccess(ctx, "postgresql", "app"); err != nil || got != "sealed" {
		t.Fatal(err)
	}
	if _, err := st.AppDBAccess(ctx, "mariadb", "app"); err == nil {
		t.Fatal("wrong engine")
	}
}
