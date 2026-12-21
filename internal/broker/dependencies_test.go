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
