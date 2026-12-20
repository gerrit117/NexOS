package broker

import (
	"context"
	"os"
	"strings"
	"testing"
)

func TestDockerActions(t *testing.T) {
	oldInspect, oldRun, oldBus := inspectDocker, runSystemctl, runDockerBus
	t.Cleanup(func() { inspectDocker, runSystemctl = oldInspect, oldRun; runDockerBus = oldBus })
	st := dockerState{Active: true, Socket: true, Autostart: true}
	inspectDocker = func(context.Context) (dockerState, error) { return st, nil }
	var got string
	runSystemctl = func(_ context.Context, args ...string) error {
		got = strings.Join(args, " ")
		switch args[0] {
		case "start", "stop":
			st.Active = args[0] == "start"
			st.Socket = st.Active
		}
		return nil
	}
	runDockerBus = func(_ context.Context, args ...string) error {
		add := strings.Join(args, " ")
		switch add {
		case "EnableUnitFiles asbb 2 docker.service docker.socket false false":
			st.Autostart, got = true, "enable"
		case "DisableUnitFiles asb 2 docker.service docker.socket false":
			st.Autostart, got = false, "disable"
		case "Reload":
			got += " reload"
		default:
			t.Fatal(add)
		}
		return nil
	}
	acts := DefaultActions("test")
	for _, op := range []string{"state", "restart", "stop", "start", "disable", "enable"} {
		a := acts["docker."+op]
		if a.Perm != "docker.admin" {
			t.Fatal(op)
		}
		got = ""
		if _, err := a.Run(t.Context(), []byte(`{"unit":"other.service"}`)); err == nil || got != "" {
			t.Fatal("Parameter akzeptiert")
		}
		if _, err := a.Run(t.Context(), nil); err != nil {
			t.Fatal(err)
		}
		want := op + " -- docker.service docker.socket"
		if op == "enable" || op == "disable" {
			want = op + " reload"
		}
		if op == "restart" {
			want = "restart -- docker.service"
		}
		if op == "state" {
			want = ""
		}
		if got != want {
			t.Fatalf("%s: %q", op, got)
		}
	}
	sock := start(t, uint32(os.Getuid()))
	if err := client(sock).Call(t.Context(), "docker.stop", 1, "test", nil, nil); err == nil || err.Error() != "keine berechtigung" {
		t.Fatal(err)
	}
}

func TestDockerUnitStates(t *testing.T) {
	out := "Id=docker.service\nLoadState=loaded\nActiveState=inactive\nUnitFileState=disabled\n\nId=docker.socket\nLoadState=loaded\nActiveState=active\nUnitFileState=enabled\n"
	st, err := parseDockerState(out)
	if err != nil || st.Active || !st.Socket || !st.Mixed || st.Autostart {
		t.Fatal(st, err)
	}
	for _, bad := range []string{"", strings.Replace(out, "inactive", "activating", 1), strings.Replace(out, "loaded", "masked", 1)} {
		if _, err := parseDockerState(bad); err == nil {
			t.Fatal(bad)
		}
	}
}
