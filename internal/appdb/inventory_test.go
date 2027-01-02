package appdb

import "testing"

func TestFixedClients(t *testing.T) {
	if _, err := localClient(t.Context(), "unknown", "mysql"); err == nil {
		t.Fatal("unknown")
	}
	cmd, err := localClient(t.Context(), "mariadb", "mysql")
	if err != nil || cmd.Path != "/usr/bin/mariadb" || cmd.Args[1] != "--no-defaults" {
		t.Fatal(cmd, err)
	}
	if got := inspect(t.Context(), "postgresql", "/no/such/nexos/binary", "postgres", postgresList); got.State != "missing" || got.Databases == nil {
		t.Fatal(got)
	}
}
