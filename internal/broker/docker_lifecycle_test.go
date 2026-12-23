package broker

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"testing"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
)

func TestDockerLifecycle(t *testing.T) {
	oldDir := stopDir
	stopDir = t.TempDir()
	t.Cleanup(func() { stopDir = oldDir })
	id := strings.Repeat("a", 64)
	old := dockerCommand
	t.Cleanup(func() { dockerCommand = old })
	calls := []string{}
	managed := "true"
	state := "running"
	dockerCommand = func(ctx context.Context, in string, args ...string) (string, error) {
		if args[0] == "container" {
			return fmt.Sprintf(`{"Id":%q,"Name":"/web","State":{"Status":%q},"Config":{"Labels":{"nexos.managed":%q}}}`, id, state, managed), nil
		}
		calls = append(calls, strings.Join(args, " "))
		return "", nil
	}
	action := DefaultActions("test")["docker.lifecycle"]
	if action.Perm != "docker.admin" {
		t.Fatal("Recht fehlt")
	}
	invoke := func(q di.Command) error { b, _ := json.Marshal(q); _, err := action.Run(t.Context(), b); return err }
	q := di.Command{ID: id, Name: "web", Action: "stop", State: "running"}
	if invoke(q) == nil {
		t.Fatal("fehlende Bestätigung")
	}
	q.Confirm = "web"
	managed = "false"
	if invoke(q) == nil {
		t.Fatal("fremder Container")
	}
	managed = "true"
	for _, op := range []string{"stop", "restart", "start", "remove"} {
		q.Action = op
		if op == "start" {
			state = "exited"
			q.State = state
		}
		if err := invoke(q); err != nil {
			t.Fatal(err)
		}
	}
	if calls[3] != "rm "+id || len(calls) != 4 {
		t.Fatal(calls)
	}
	state = "running"
	if invoke(q) == nil {
		t.Fatal("Zustand nicht geprüft")
	}
	q.Action = "discard"
	if invoke(q) == nil {
		t.Fatal("Sicherung erwartet")
	}
	q.Name = "nx-backup-" + id[:12]
	q.Confirm = q.Name
	q.Action = "restore"
	q.Target = "new"
	if q.Validate() != nil {
		t.Fatal("Alte Sicherung")
	}
	q.Current = id
	if q.Validate() == nil {
		t.Fatal("Alte Sicherung darf nichts ersetzen")
	}
}

func TestDockerRestore(t *testing.T) {
	old := dockerCommand
	t.Cleanup(func() { dockerCommand = old })
	id, current := strings.Repeat("a", 64), strings.Repeat("b", 64)
	name := di.BackupName(id, "media-server", "unless-stopped")
	q := di.Command{ID: id, Name: name, State: "exited", Action: "restore", Confirm: name, Target: "media-server", Current: current, CurrentState: "running"}
	if q.Validate() != nil {
		t.Fatal("Validierung")
	}
	for _, fail := range []bool{false, true} {
		calls := []string{}
		dockerCommand = func(ctx context.Context, in string, a ...string) (string, error) {
			if a[0] == "container" {
				n, s := "/"+name, "exited"
				if a[len(a)-1] == current {
					n = "/media-server"
					s = "running"
				}
				return fmt.Sprintf(`{"Id":%q,"Name":%q,"State":{"Status":%q},"Config":{"Labels":{"nexos.managed":"true"}},"HostConfig":{"RestartPolicy":{"Name":"always"}}}`, a[len(a)-1], n, s), nil
			}
			calls = append(calls, strings.Join(a, " "))
			if a[0] == "start" && a[1] == id && fail {
				return "", context.Canceled
			}
			return "", nil
		}
		b, _ := json.Marshal(q)
		_, err := lifecycleAction(t.Context(), b)
		if (err != nil) != fail || !strings.Contains(calls[2], di.BackupName(current, q.Target, "always")) || calls[4] != "update --restart=unless-stopped "+id {
			t.Fatal(calls, err)
		}
		if fail && calls[len(calls)-1] != "start "+current {
			t.Fatal("Original nicht neu gestartet", calls)
		}
		for _, call := range calls {
			if strings.HasPrefix(call, "rm ") {
				t.Fatal(call)
			}
		}
	}
	q.Target = "wrong"
	if q.Validate() == nil {
		t.Fatal("falscher Zielname")
	}
}
func TestDockerWebUI(t *testing.T) {
	p := samplePlan()
	p.WebUI = "https:18081"
	if p.Validate() != nil {
		t.Fatal("Port fehlt")
	}
	for _, bad := range []string{"http:80", "javascript:18081", "https://external.test", "http:018081"} {
		p.WebUI = bad
		if p.Validate() == nil {
			t.Fatal(bad)
		}
	}
}
