package broker

import (
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"os"
	"strings"
	"testing"
)

func TestGuard(t *testing.T) {
	old := stopDir
	stopDir = t.TempDir()
	defer func() { stopDir = old }()
	l, e := containerLock()
	if e != nil {
		t.Fatal(e)
	}
	defer l.Close()
	if _, e = containerLock(); e == nil {
		t.Fatal("parallel")
	}
	p := di.Plan{Restart: "always"}
	if nativePolicy(p) != "always" {
		t.Fatal()
	}
	p.Mounts = []di.Mount{{Type: "share"}}
	if nativePolicy(p) != "no" {
		t.Fatal()
	}
	id := strings.Repeat("a", 64)
	if markStop(id, true) != nil || !suppressed(id, "always") {
		t.Fatal()
	}
	if os.WriteFile(stopDir+"/"+id, []byte("previous"), 0600) != nil || suppressed(id, "always") || !suppressed(id, "unless-stopped") {
		t.Fatal()
	}
	if markStop(id, false) != nil || suppressed(id, "unless-stopped") {
		t.Fatal()
	}
}

func TestManagedAutostart(t *testing.T) {
	p := samplePlan()
	p.Restart = "unless-stopped"
	p.ManagedStart = true
	args, _, e := createArgs(p)
	opts := strings.Join(args, " ")
	if e != nil || !strings.Contains(opts, "--restart no") || !strings.Contains(opts, managedLabel+"=true") || !strings.Contains(opts, policyLabel+"=unless-stopped") {
		t.Fatal(args, e)
	}
	p.ManagedStart = false
	if nativePolicy(p) != "unless-stopped" {
		t.Fatal("native policy")
	}
	p.StartRule = &di.Rule{After: map[string]bool{"db": true}}
	if p.Validate() == nil {
		t.Fatal("automatic start bypass")
	}
	p.ManagedStart = true
	p.StartRule.After[p.Name] = true
	if p.Validate() == nil {
		t.Fatal("cycle")
	}
}
