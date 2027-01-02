package api

import (
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/store"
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

func TestDatabaseLinks(t *testing.T) {
	st := newEnv(t).store
	ctx := t.Context()
	link := store.DatabaseLink{Engine: "mariadb", Database: "app", ID: "first", Name: "example"}
	if st.ChangeDatabaseLink(ctx, link, false) == nil {
		t.Fatal("unmanaged")
	}
	if ok, err := st.ReserveAppDB(ctx, "mariadb", "app", "sealed"); !ok || err != nil {
		t.Fatal(err)
	}
	if st.ChangeDatabaseLink(ctx, link, false) == nil {
		t.Fatal("pending")
	}
	if err := st.MarkAppDBReady(ctx, "mariadb", "app"); err != nil {
		t.Fatal(err)
	}
	if err := st.ChangeDatabaseLink(ctx, link, false); err != nil {
		t.Fatal(err)
	}
	if st.ChangeDatabaseLink(ctx, link, false) == nil {
		t.Fatal("duplicate")
	}
	other := link
	other.ID = "replacement"
	if st.ChangeDatabaseLink(ctx, other, true) == nil {
		t.Fatal("stale")
	}
	if links, err := st.DatabaseLinks(ctx); err != nil || len(links) != 1 || links[0] != link {
		t.Fatal(links, err)
	}
	if err := st.ChangeDatabaseLink(ctx, link, true); err != nil {
		t.Fatal(err)
	}
	if _, err := st.AppDBAccess(ctx, link.Engine, link.Database); err != nil {
		t.Fatal(err)
	}
}
