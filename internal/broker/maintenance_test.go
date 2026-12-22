package broker

import (
	"encoding/json"
	"testing"
)

func TestMaintenanceBinds(t *testing.T) {
	paths := []string{"/srv/nexos-volumes/123"}
	for src, expected := range map[string]bool{"/srv/nexos-volumes/123": true, "/srv/nexos-volumes/123/x": true, "/srv/nexos-volumes/1234": false, "/srv": true, "/": true, "/other": false} {
		var c inspected
		if e := json.Unmarshal([]byte(`{"Mounts":[{"Type":"bind","Source":"`+src+`"}]}`), &c); e != nil || touches(c, paths) != expected || ownedContainer(c) {
			t.Fatal(src, e)
		}
		c.Config.Labels = map[string]string{"nexos.managed": "true"}
		if !ownedContainer(c) {
			t.Fatal(src)
		}
		c.Name = "/nx-stage-temp"
		if ownedContainer(c) {
			t.Fatal("staging container")
		}
	}
}
