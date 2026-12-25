package broker

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/dockerinstall"
)

func samplePlan() dockerinstall.Plan {
	return dockerinstall.Plan{Repo: "library/nginx", Tag: "alpine", Digest: "sha256:" + strings.Repeat("a", 64), Name: "web", Network: "bridge", Restart: "no", Ports: []dockerinstall.Port{{IP: "127.0.0.1", Host: 18081, Container: 80, Protocol: "tcp"}}, Env: []dockerinstall.Variable{{Key: "TZ", Value: "Europe/Berlin"}}, Mounts: []dockerinstall.Mount{{Type: "volume", Source: "web", Target: "/data", ReadOnly: true}}}
}

func TestWizardValidation(t *testing.T) {
	for _, change := range []func(*dockerinstall.Plan){
		func(p *dockerinstall.Plan) { p.Repo = "bad.example/nginx" },
		func(p *dockerinstall.Plan) { p.Tag = "--help" },
		func(p *dockerinstall.Plan) { p.Mounts[0].Source = "/var/run/docker.sock" },
		func(p *dockerinstall.Plan) { p.Mounts[0].Source = "../etc" },
		func(p *dockerinstall.Plan) { p.Mounts[0].Target = "/" },
		func(p *dockerinstall.Plan) { p.Ports[0].Host = 22 },
		func(p *dockerinstall.Plan) { p.Ports = append(p.Ports, p.Ports[0]) },
		func(p *dockerinstall.Plan) { p.Env[0].Value = "a\nB=2" },
		func(p *dockerinstall.Plan) { p.Network = "host" },
		func(p *dockerinstall.Plan) { p.Name = "-bad" },
	} {
		p := samplePlan()
		change(&p)
		if _, _, err := createArgs(p); err == nil {
			t.Fatal("ungültiger Plan akzeptiert")
		}
	}
	args, env, err := createArgs(samplePlan())
	if err != nil || env != "TZ=Europe/Berlin\n" || strings.Contains(strings.Join(args, " "), "Berlin") || !strings.Contains(strings.Join(args, " "), "127.0.0.1:18081:80/tcp --volume nexos-web-web:/data:ro") {
		t.Fatal(args, err)
	}
}

func TestWizardCreate(t *testing.T) {
	oldDir := stopDir
	stopDir = t.TempDir()
	t.Cleanup(func() { stopDir = oldDir })
	original := dockerCommand
	t.Cleanup(func() { dockerCommand = original })
	p := samplePlan()
	b, _ := json.Marshal(p)
	id := strings.Repeat("b", 64)
	calls := []string{}
	dockerCommand = func(_ context.Context, input string, args ...string) (string, error) {
		calls = append(calls, args[0])
		switch args[0] {
		case "image":
			return "nginx@" + p.Digest, nil
		case "create":
			if input == "" || args[len(args)-1] != "docker.io/library/nginx@"+p.Digest {
				t.Fatal(args)
			}
			return id, nil
		case "start":
			if args[1] != id {
				t.Fatal(args)
			}
		}
		return "", nil
	}
	action := DefaultActions("test")["docker.create"]
	if action.Perm != "docker.admin" {
		t.Fatal(action.Perm)
	}
	if _, err := action.Run(t.Context(), b); err != nil || strings.Join(calls, ",") != "image,create,start" {
		t.Fatal(err, calls)
	}
	p.Digest = "sha256:" + strings.Repeat("d", 64)
	if _, err := action.Run(t.Context(), b); err == nil || len(calls) != 4 {
		t.Fatal("geändertes Image gestartet")
	}
	if _, err := action.Run(t.Context(), append(b[:len(b)-1], []byte(`,"privileged":true}`)...)); err == nil {
		t.Fatal("unbekanntes Feld akzeptiert")
	}
}

func TestManagedSwap(t *testing.T) {
	oldDir := stopDir
	stopDir = t.TempDir()
	t.Cleanup(func() { stopDir = oldDir })
	original := dockerCommand
	t.Cleanup(func() { dockerCommand = original })
	p := samplePlan()
	p.Replace = strings.Repeat("b", 64)
	candidate := strings.Repeat("c", 64)
	args, env, _ := createArgs(p)
	for _, fail := range []bool{false, true} {
		calls := []string{}
		dockerCommand = func(ctx context.Context, in string, a ...string) (string, error) {
			calls = append(calls, strings.Join(a, " "))
			if a[0] == "create" {
				if a[3] != "nx-stage-"+p.Replace[:12] || in != env {
					t.Fatal("Staging")
				}
				return candidate, nil
			}
			if a[0] == "start" && a[1] == candidate && fail {
				return "", context.Canceled
			}
			if a[0] == "inspect" {
				return "/nx-backup-test", nil
			}
			return "", nil
		}
		_, err := swapManaged(t.Context(), p, true, args, env)
		if (err != nil) != fail || !strings.HasPrefix(calls[0], "create ") || !strings.Contains(calls[3], "nx-backup-") {
			t.Fatal(calls, err)
		}
		if fail && (calls[len(calls)-1] != "start "+p.Replace || !strings.Contains(err.Error(), "wiederhergestellt")) {
			t.Fatal(calls)
		}
	}
}

func TestManagedPrivacy(t *testing.T) {
	original := dockerCommand
	t.Cleanup(func() { dockerCommand = original })
	p := samplePlan()
	id := strings.Repeat("b", 64)
	dockerCommand = func(ctx context.Context, in string, a ...string) (string, error) {
		return `{"Id":"` + id + `","Name":"/web","State":{"Status":"running"},"Config":{"Image":"docker.io/library/nginx@` + p.Digest + `","Labels":{"nexos.managed":"true","nexos.tag":"alpine","nexos.overrides":"TZ"},"Env":["TZ=Europe/Berlin","OTHER=test"]},"HostConfig":{"NetworkMode":"bridge","RestartPolicy":{"Name":"no"},"PortBindings":{"80/tcp":[{"HostIp":"127.0.0.1","HostPort":"18081"}]}}}`, nil
	}
	out, err := managedAction(t.Context(), json.RawMessage(`{"id":"`+id+`"}`))
	b, _ := json.Marshal(out)
	if err != nil || strings.Contains(string(b), "Berlin") || strings.Contains(string(b), "OTHER") || !strings.Contains(string(b), `"keep":true`) {
		t.Fatal(err, string(b))
	}
	next := samplePlan()
	next.Env[0] = dockerinstall.Variable{Key: "TZ", Keep: true}
	if preserve(&next, p) != nil || next.Env[0].Value != "Europe/Berlin" {
		t.Fatal("Wert verloren")
	}
	next.Env[0] = dockerinstall.Variable{Key: "OTHER", Keep: true}
	if preserve(&next, p) == nil {
		t.Fatal("Unbekannte Variable")
	}
	for _, bad := range []string{"../etc", "abc/../../etc", "/var/run", "data//test", "abc/."} {
		if dockerinstall.ValidFolder(bad) {
			t.Fatal(bad)
		}
	}
	if !dockerinstall.ValidFolder("webtest/site") {
		t.Fatal("Unterordner")
	}
}
