package rbac

import "testing"

func TestPluginPermsRejectForeignNamespace(t *testing.T) {
	core := len(All)
	bad := []struct {
		name  string
		perms []Perm
	}{
		{"rbact1", []Perm{{ID: "rbacx.read"}}},                 // fremder Namensraum
		{"rbact1", []Perm{{ID: "jobs.read"}}},                  // Kernrecht
		{"rbact1", []Perm{{ID: "rbact1."}}},                    // leerer Rechtename
		{"rbact1", []Perm{{ID: "rbact1x.read"}}},               // nur Präfix gleich
		{"rbact1", []Perm{{ID: "rbact1.a"}, {ID: "rbact1.a"}}}, // doppelt
		{"jobs", []Perm{{ID: "jobs.extra"}}},                   // Namensraum des Kerns
		{"plugins", []Perm{{ID: "plugins.extra"}}},             // Namensraum des Kerns
		{"", []Perm{{ID: ".read"}}},                            // leerer Name
	}
	for _, c := range bad {
		if err := SetPlugin(c.name, c.perms); err == nil {
			t.Errorf("SetPlugin(%q, %v) muss scheitern", c.name, c.perms)
		}
	}
	if Known("rbact1.a") || Known("rbacx.read") {
		t.Fatal("abgelehnte rechte dürfen nicht bekannt sein")
	}
	if len(All) != core {
		t.Fatal("die kernrechte dürfen sich nie ändern")
	}
}

func TestPluginPermsLifecycle(t *testing.T) {
	if !Known(PluginsRead) || !Known(PluginsManage) {
		t.Fatal("plugins.read und plugins.manage müssen Kernrechte sein")
	}
	if Known("rbact2.read") {
		t.Fatal("vor der Anmeldung unbekannt")
	}
	if err := SetPlugin("rbact2", []Perm{{ID: "rbact2.read", Label: "Lesen"}}); err != nil {
		t.Fatal(err)
	}
	if !Known("rbact2.read") || Known("rbact2.write") {
		t.Fatal("nur das deklarierte recht ist bekannt")
	}
	found := false
	for i, p := range List() {
		if p.ID == "rbact2.read" {
			found = true
			if i < len(All) {
				t.Fatal("plugin-rechte stehen nach den kernrechten")
			}
		}
	}
	if !found {
		t.Fatal("List muss plugin-rechte enthalten")
	}

	// Standard: nur Administratoren. Ein Benutzer ohne Freigabe darf nichts.
	user := &Subject{Perms: map[string]bool{}}
	admin := &Subject{IsAdmin: true}
	if user.Can("rbact2.read") || !admin.Can("rbact2.read") {
		t.Fatal("standard: nur admins")
	}

	RemovePlugin("rbact2")
	if Known("rbact2.read") {
		t.Fatal("nach RemovePlugin unbekannt")
	}
}
