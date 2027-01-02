package appdb

import "testing"

func TestNames(t *testing.T) {
	for _, name := range []string{"", "_abc", "test'", "a b", "a-b", "a%", "pg_test", "postgres", "mysql", "sys", "template1", "nexos", "x\n", "x;", "a.b", "DATABASE", "1test"} {
		if (Name{"postgresql", name}).Valid() {
			t.Fatal(name)
		}
	}
	for _, engine := range []string{"postgresql", "mariadb"} {
		n := Name{engine, "app_1"}
		if !n.Valid() || n.User() != "nx_app_1" {
			t.Fatal(n)
		}
		if Create(t.Context(), CreateRequest{n, "invalid"}) == nil {
			t.Fatal("password")
		}
	}
	if (Name{"external", "app"}).Valid() {
		t.Fatal("engine")
	}
}
