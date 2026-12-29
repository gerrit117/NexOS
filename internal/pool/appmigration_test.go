package pool

import (
	"archive/tar"
	"encoding/json"
	"strings"
	"testing"
)

func TestMigrationManifest(t *testing.T) {
	digest := "sha256:" + strings.Repeat("b", 64)
	oldID := strings.Repeat("a", 64)
	plan := `{"name":"alpha","repo":"library/nginx","tag":"alpine","digest":"` + digest + `","replace":"` + oldID + `","env":[{"key":"TOKEN","keep":true}],"restart":"no","network":"none","mounts":[{"type":"share","source":"42","subpath":"Apps/alpha","target":"/config"},{"type":"share","source":"44","subpath":"Apps/alpha","target":"/media"},{"type":"volume","source":"extra","target":"/db"}]}`
	read := func(p, extra string) *AppMigration {
		manifest := `{"version":1,"source":{"id":"42","path":"Apps"},"containers":[{"plan":` + p + extra + `}]}`
		v, e := ReadAppTar(t.Context(), restoreFixture(t, "appdata/alpha/file", tar.TypeReg, manifest), nil, nil, nil)
		if e != nil || len(v.Apps) != 1 {
			t.Fatal(v, e)
		}
		b, _ := json.Marshal(v)
		if strings.Contains(string(b), oldID) || strings.Contains(string(b), "sensitive") {
			t.Fatal("unexpected metadata")
		}
		return v.Apps[0].Migration
	}
	legacy := read(plan, "")
	if legacy == nil || legacy.Rule != nil || legacy.Reference != "library/nginx@"+digest || len(legacy.Keys) != 1 {
		t.Fatal(legacy)
	}
	m := read(plan, `,"rule":{"after":{"postgres":true},"delay":2}`)
	if m == nil || !m.Rule.After["postgres"] || len(m.Storage) != 3 || !m.Storage[0].Included || m.Storage[1].Included || m.Storage[2].Included {
		t.Fatal(m)
	}
	if read(plan, `,"rule":{"after":{"alpha":true}}`) != nil {
		t.Fatal("cyclic dependency")
	}
	for _, bad := range []string{strings.Replace(plan, "Apps/alpha", "Apps/beta", 1), strings.Replace(plan, digest, "latest", 1), strings.Replace(plan, `"keep":true`, `"value":"sensitive"`, 1)} {
		if read(bad, "") != nil {
			t.Fatal("unsafe migration")
		}
	}
}
