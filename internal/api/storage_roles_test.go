package api

import (
	"slices"
	"testing"

	"github.com/gerrit117/nexos/internal/pool"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/storage"
	"github.com/gerrit117/nexos/internal/store"
)

func TestRoleTargets(t *testing.T) {
	system := storage.Device{Fstype: "ext4", UUID: "ABCD", Mountpoint: "/", Name: "vda1"}
	other := storage.Device{Fstype: "btrfs", UUID: "1234", Name: "vdb1", Mountpoint: "/mnt/data"}
	inv := storage.Inventory{Disks: []storage.Device{{Children: []storage.Device{system, other}}}}
	plan := store.StorageRoles{Assignments: map[string]store.RoleAssignment{
		"fs:abcd":       {Name: "Old", Roles: []string{"appdata", "vm"}},
		"dataset:42:11": {Name: "Old dataset", Roles: []string{"library"}},
	}}
	pools := []pool.Status{{GUID: "42", Name: "new", Health: "ONLINE", Filesystems: []pool.Dataset{
		{ID: "11", Name: "new/photos", Mounted: true}, {ID: "13", Name: "new/private", KeyState: "unavailable"},
		{ID: "15", Name: "new/readonly", ReadOnly: true, Mounted: true}, {ID: "16", Name: "new/nexos-engine-docker", Mounted: true},
	}}}
	find := func(id string) roleTarget {
		rows := roleTargets(inv, pools, plan)
		for _, r := range rows {
			if r.ID == id {
				return r
			}
		}
		t.Fatal(id)
		return roleTarget{}
	}
	root := find("fs:abcd")
	if !root.System || len(root.Roles) != 2 || root.Name != "/" {
		t.Fatal(root)
	}
	if d := find("dataset:42:11"); d.Name != "new/photos" || !slices.Equal(d.Roles, []string{"library"}) || d.Blocked != "" {
		t.Fatal(d)
	}
	for _, id := range []string{"13", "15", "16"} {
		if find("dataset:42:"+id).Blocked == "" {
			t.Fatal(id)
		}
	}
	inv.Disks = append(inv.Disks, other)
	if find("fs:1234").Blocked == "" {
		t.Fatal("duplicate")
	}
	pools[0].GUID = "57"
	if find("dataset:42:11").Blocked == "" || len(find("dataset:57:11").Roles) > 0 {
		t.Fatal("replaced pool")
	}
}

func TestRoleChanges(t *testing.T) {
	var rev int64
	for _, roles := range [][]string{nil, {"system"}, {"bad"}, {"vm", "vm"}} {
		if (roleChange{ID: "pool:42", Revision: &rev, Roles: roles}).valid() {
			t.Fatal(roles)
		}
	}
	if !(roleChange{ID: "pool:42", Revision: &rev, Roles: roleKeys}).valid() {
		t.Fatal("multiple roles")
	}
	e := newEnv(t)
	ctx := t.Context()
	a, err := e.store.StorageRoles(ctx)
	if err != nil {
		t.Fatal(err)
	}
	a.Assignments["pool:42"] = store.RoleAssignment{Name: "Apps", Roles: []string{"vm", "download"}}
	if ok, err := e.store.SaveStorageRoles(ctx, a); err != nil || !ok {
		t.Fatal(err)
	}
	if ok, err := e.store.SaveStorageRoles(ctx, a); err != nil || ok {
		t.Fatal("stale revision", err)
	}
	b, err := e.store.StorageRoles(ctx)
	if err != nil || b.Revision != 1 || len(b.Assignments["pool:42"].Roles) != 2 {
		t.Fatal(b, err)
	}
	admin := e.setupAdmin()
	e.createUser(admin, "reader", rbac.StorageRead)
	reader := e.login("reader", "passwort-fuer-reader")
	for _, method := range []string{"GET", "PUT"} {
		if code, _, _ := e.do(method, "/api/v1/storage/roles", reader, map[string]any{}); code != 403 {
			t.Fatal(code)
		}
		if code, _, _ := e.do(method, "/api/v1/storage/roles", admin, map[string]any{}); code != 403 {
			t.Fatal("unencrypted", code)
		}
	}
}

func TestRoleBootAndClones(t *testing.T) {
	inv := storage.Inventory{Disks: []storage.Device{
		{Children: []storage.Device{{UUID: "1", Mountpoint: "/run/live/medium", Fstype: "ext4"}}},
		{Conflict: true, Children: []storage.Device{{UUID: "2", Mountpoint: "/media", Fstype: "xfs"}}},
	}}
	list := roleTargets(inv, nil, store.StorageRoles{})
	if len(list) != 2 || list[0].Blocked == "" || list[1].Blocked == "" {
		t.Fatal(list)
	}
}
