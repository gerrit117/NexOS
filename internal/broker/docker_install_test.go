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
