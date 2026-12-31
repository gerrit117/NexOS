package pool

import (
	"context"
	"os"
	"strings"
	"testing"
)

func TestPlans(t *testing.T) {
	a := Drive{"sda", "AAA", "5", 1 << 30}
	b := Drive{"sdb", "BBB", "7", 1 << 30}
	x := b
	x.Seq = "8"
	list := []Drive{a, b}
	c := Change{Name: "archiv", Op: "create", Confirm: "create archiv", Level: "mirror", Drives: list, Key: []byte(strings.Repeat("x", 14))}
	args, e := creation(c, list)
	if !ValidAction(c) || e != nil || !strings.HasSuffix(strings.Join(args, " "), "archiv mirror /dev/sda /dev/sdb") || strings.Contains(strings.Join(args, " "), string(c.Key)) {
		t.Fatal(e)
	}
	for _, drives := range [][]Drive{{a, a}, {a, x}, {a}, {}} {
		c.Drives = drives
		if _, e := creation(c, list); e == nil {
			t.Fatal(drives)
		}
	}
	c.Drives = list
	c.Level = "raidz1"
	if _, e := creation(c, list); e == nil {
		t.Fatal("missing member")
	}
	c.Confirm = "create falsch"
	if ValidAction(c) {
		t.Fatal("wrong confirmation")
	}
	for _, name := range []string{"archiv/..", "archiv//x", "archiv/a@b", "fremd", "archiv/-x", "archiv/../boot"} {
		if validDataset("archiv", name) {
			t.Fatal(name)
		}
	}
}
func TestChanges(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	var commandLine string
	call := func(ctx context.Context, key []byte, tool string, args ...string) (string, error) {
		if tool != "zfs" {
			t.Fatal(tool)
		}
		if args[0] == "list" {
			if args[2] == "-o" && args[3] == "name,guid" {
				return "archiv@vorher\t555", nil
			}
			return "archiv\t123\t800\t2000\t0\tlz4\t-\t-\tnone\tno\t123\toff\narchiv/privat\t456\t0\t1000\t0\tzstd\tarchiv/privat\tunavailable\tpassphrase\tno\t0\ton", nil
		}
		commandLine = strings.Join(args, " ")
		return "", nil
	}
	ctx := t.Context()
	items, e := datasets(ctx, call, "archiv")
	if e != nil || len(items) != 2 || items[0].ReadOnly || !items[1].ReadOnly || len(items[0].Snapshots) != 1 || items[0].Snapshots[0] != "vorher" {
		t.Fatal(items, e)
	}
	c := Change{Name: "archiv", GUID: "42", Dataset: "archiv", DatasetID: "123", Compression: "lz4", Limit: 1024, Child: "Fotos"}
	for op, want := range map[string]string{"settings": "set quota=1024 compression=lz4 archiv", "snapshot": "snapshot archiv@Fotos", "dataset": "create -u -o mountpoint=legacy -o acltype=posix -o quota=1024 -o compression=lz4 archiv/Fotos"} {
		c.Op = op
		c.Confirm = op + " archiv"
		if !ValidAction(c) {
			t.Fatal(op)
		}
		if _, e := modify(ctx, c, call); e != nil || commandLine != want {
			t.Fatal(e, commandLine)
		}
	}
	c.Op = "settings"
	c.Limit = 1
	if _, e := modify(ctx, c, call); e == nil {
		t.Fatal("quota")
	}
	c.Op = "unlock"
	c.DatasetID = "456"
	c.Dataset = "archiv/privat"
	c.Key = []byte("example")
	if _, e := modify(ctx, c, call); e != nil || commandLine != "load-key -L prompt archiv/privat" {
		t.Fatal(e, commandLine)
	}
	c.DatasetID = "123"
	if _, e := modify(ctx, c, call); e == nil {
		t.Fatal("stale ID")
	}
	f := Folder{Name: "Fotos", ID: "456", Dataset: "archiv/privat", Icon: "Fotos"}
	if !validFolder(f) || save("folder-456", f) != nil {
		t.Fatal("folder")
	}
	c.Op = "unshare"
	c.DatasetID = "456"
	commandLine = ""
	if _, e := modify(ctx, c, call); e != nil || commandLine != "" {
		t.Fatal(e, commandLine)
	}
	if _, e := os.Stat(stateDir + "/folder-456"); !os.IsNotExist(e) {
		t.Fatal("registration retained")
	}
}
func TestProgress(t *testing.T) {
	q := tracking(Request{Job: strings.Repeat("b", 36)})
	q.progress("sdb1", "OK")
	if Progress(q.Job)["sdb1"] != "OK" || len(Progress("other")) != 0 {
		t.Fatal("job isolation")
	}
}

func TestImportRegistration(t *testing.T) {
	old := stateDir
	stateDir = t.TempDir()
	defer func() { stateDir = old }()
	if err := register("archive", "42", nil); err != nil {
		t.Fatal(err)
	}
	if checkRegistration("renamed", "42") == nil || checkRegistration("archive", "99") == nil || checkRegistration("new", "100") != nil {
		t.Fatal("registration conflict")
	}
}
