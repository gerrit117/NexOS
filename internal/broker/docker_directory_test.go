package broker

import (
	"encoding/json"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"testing"
)

func TestMountScope(t *testing.T) {
	var cs []inspected
	if e := json.Unmarshal([]byte(`[
 {"Name":"/photos","Mounts":[{"Type":"bind","Source":"/srv/nexos-volumes/42/Fotos/Alt"}]},
 {"Name":"/media","Mounts":[{"Type":"bind","Source":"/srv/nexos-volumes/42"}]},
 {"Name":"/other","Mounts":[{"Type":"bind","Source":"/srv/nexos-volumes/42/Fotos2"}]},
 {"Name":"/nx-backup-test","Mounts":[{"Type":"bind","Source":"/srv/nexos-volumes/42"}]}
 ]`), &cs); e != nil {
		t.Fatal(e)
	}
	v := mountUsers(cs, di.Shares+"42/Fotos")
	if len(v) != 2 || v[0] != "media" || v[1] != "photos" {
		t.Fatal(v)
	}
	ids := dependencies(cs[0])
	if len(ids) != 1 || ids[0] != "42" {
		t.Fatal(ids)
	}
	if ManageActions()["docker.mkdir"].Perm != adminOnly || ManageActions()["docker.directory"].Perm != "docker.admin" || ManageActions()["docker.access"].Perm != "docker.admin" {
		t.Fatal("permissions")
	}
}
func TestDockerSharePlan(t *testing.T) {
	p := samplePlan()
	p.Mounts = []di.Mount{{Type: "share", Source: "42", Subpath: "Filme/Ältere Filme", ReadOnly: true, Target: "/media"}}
	if e := p.Validate(); e != nil {
		t.Fatal(e)
	}
	for _, s := range []string{"/root", "a/../b", "a//b", "a,b", ".zfs/old", "..", "a/.nexos-trash"} {
		p.Mounts[0].Subpath = s
		if p.Validate() == nil {
			t.Fatal(s)
		}
	}
	p.Mounts[0].Type = "volume"
	p.Mounts[0].Subpath = "valid"
	if p.Validate() == nil {
		t.Fatal("non-share")
	}
}
