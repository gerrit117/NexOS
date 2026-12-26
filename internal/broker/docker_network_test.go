package broker

import (
	"context"
	"encoding/json"
	"github.com/gerrit117/nexos/internal/dockerinstall"
	"strings"
	"testing"
)

func TestDockerNetwork(t *testing.T) {
	old := dockerCommand
	defer func() { dockerCommand = old }()
	id := strings.Repeat("a", 64)
	n := networkInfo{ID: id, Name: "nx-media", Scope: "local", Driver: "bridge", Labels: map[string]string{"nexos.network": "true"}}
	var removed, created bool
	used := "stopped"
	dockerCommand = func(ctx context.Context, input string, args ...string) (string, error) {
		switch args[0] + " " + args[1] {
		case "network create":
			created = true
		case "network inspect":
			b, _ := json.Marshal(n)
			return string(b), nil
		case "ps -aq":
			return used, nil
		case "network rm":
			removed = args[2] == id
		default:
			t.Fatal(args)
		}
		return "", nil
	}
	q := dockerinstall.NetworkRequest{Action: "create", Name: "nx-media"}
	run := func() bool { raw, _ := json.Marshal(q); _, err := networkAction(t.Context(), raw); return err == nil }
	if !run() || !created {
		t.Fatal("create")
	}
	q.Action = "remove"
	q.ID = id
	if run() {
		t.Fatal("Ohne Bestätigung")
	}
	q.Confirm = q.Name
	if run() || removed {
		t.Fatal("Belegt")
	}
	used = ""
	n.Driver = "host"
	if run() {
		t.Fatal("Fremdes Netz")
	}
	n.Driver = "bridge"
	n.ID = strings.Repeat("b", 64)
	if run() {
		t.Fatal("Falsche ID")
	}
	n.ID = id
	if !run() || !removed {
		t.Fatal("Entfernen")
	}
}
