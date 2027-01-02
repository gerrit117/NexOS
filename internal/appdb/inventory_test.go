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

func TestUsage(t *testing.T) {
	result := decodeUsage(`{"name":"fotos","bytes":12345678901,"connections":2}
{"name":"leer","bytes":0,"connections":0}
{"name":"fehlt","connections":0}
{"name":"ungueltig","bytes":1,"connections":-1}
broken`)
	if len(result) != 2 || result["fotos"] != (Usage{12345678901, 2}) {
		t.Fatal(result)
	}
}
