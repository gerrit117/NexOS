package pool

import (
	"context"
	"errors"
	"fmt"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/storage"
)

func TestCheck(t *testing.T) {
	const id = "00000000-0000-4000-8000-000000000001"
	for _, mode := range []string{"scan", "check", "adopt", "wrong key", "wrong name", "active", "degraded", "blocked", "open", "dataset error", "changed guid", "duplicate", "mixed", "cancel"} {
		t.Run(mode, func(t *testing.T) {
			q := Request{Devices: []Choice{{"sdb1", id}}, Key: []byte("test"), GUID: "42", Confirm: "daten"}
			inv := storage.Inventory{Candidates: []storage.Candidate{{Device: "sdb1", UUID: id, Layer: "LUKS", Open: mode == "open"}}}
			if mode == "adopt" {
				q.adopt = true
				old := stateDir
				stateDir = t.TempDir()
				defer func() { stateDir = old }()
			}
			if mode == "blocked" {
				inv.Candidates[0].Blocked = "System"
			}
			if mode == "scan" {
				q.GUID = ""
				q.Confirm = ""
			}
			if mode == "wrong name" {
				q.Confirm = "anderer"
			}
			if mode == "duplicate" || mode == "mixed" {
				q.Devices = append(q.Devices, Choice{"sdc1", id})
				q.Devices[1].UUID = strings.Replace(id, "4000", "4001", 1)
				inv.Candidates = append(inv.Candidates, storage.Candidate{Device: "sdc1", UUID: q.Devices[1].UUID, Layer: "LUKS"})
			}
			var alias string
			guards, opened, exports, index := 0, 0, 0, -1
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			call := func(c context.Context, key []byte, tool string, a ...string) (string, error) {
				if mode == "blocked" || mode == "open" {
					t.Fatal("unexpected access")
				}
				if c.Err() != nil {
					return "", c.Err()
				}
				switch tool + " " + a[0] {
				case "blkid -p":
					index++
					return q.Devices[index].UUID, nil
				case "blockdev --getsz":
					return "1024", nil
				case "dmsetup create":
					if a[2] != "--readonly" {
						t.Fatal(a)
					}
					guards++
				case "dmsetup remove":
					guards--
				case "cryptsetup luksUUID":
					return q.Devices[index].UUID, nil
				case "cryptsetup open":
					if (a[3] == "--readonly") == q.adopt || string(key) != "test" {
						t.Fatal("unlock")
					}
					if mode == "wrong key" {
						return "", errors.New("bad key")
					}
					opened++
					if mode == "cancel" {
						cancel()
					}
				case "cryptsetup close":
					opened--
				case "zdb -l":
					state, guid, member := 1, 42, 45
					if mode == "active" {
						state = 0
					}
					if mode == "mixed" && index > 0 {
						guid++
						member++
					}
					return fmt.Sprintf("LABEL 0\n    state: %d\n    name: 'daten'\n    pool_guid: %d\n    guid: %d\n", state, guid, member), nil
				case "zpool list":
					if alias != "" && q.adopt {
						return "daten\t42\tONLINE\t1000\t20\t980\toff", nil
					}
					if alias != "" {
						return alias + "\t42\tONLINE\t1000\t20\t980\ton", nil
					}
				case "zpool status":
					return fmt.Sprintf(`{"pools":{"%s":{"pool_guid":"42","state":"ONLINE","vdevs":{"root":{"vdevs":{"disk":{"vdev_type":"disk","guid":"45"}}}}}}}`, alias), nil
				case "zpool import":
					if a[1] == "-d" {
						state := "ONLINE"
						if mode == "degraded" {
							state = "DEGRADED"
						}
						return "pool: daten\n id: 42\n state: " + state, nil
					}
					if q.adopt {
						if !strings.HasPrefix(strings.Join(a, " "), "import -N -R /srv/nexos/42 -d /dev/mapper/nexos-") || a[len(a)-1] != "42" {
							t.Fatal(a)
						}
						alias = "daten"
						break
					}
					if !strings.HasPrefix(strings.Join(a, " "), "import -N -o readonly=on -R /run/nexos-pool-check -t -d /dev/mapper/nxcheck-") {
						t.Fatal(a)
					}
					alias = a[len(a)-1]
				case "zpool get":
					if mode == "changed guid" {
						return "43", nil
					}
					return "42", nil
				case "zpool export":
					if a[1] != alias {
						t.Fatal(a)
					}
					exports++
				case "zfs list":
					if mode == "dataset error" {
						return "", errors.New("error")
					}
					return "foo\toff\tno", nil
				default:
					t.Fatal(tool, a)
				}
				return "", nil
			}
			r, err := inspect(ctx, q, inv, call)
			if q.adopt {
				if err != nil || !r.Checked || !registered("daten", "42") || exports != 0 || opened != 1 || guards != 0 {
					t.Fatal(err, r)
				}
				return
			}
			if (err == nil) != (mode == "scan" || mode == "check") {
				t.Fatal(err)
			}
			if mode == "changed guid" {
				if exports != 0 || opened != 1 || guards != 1 {
					t.Fatal("foreign pool")
				}
				return
			}
			if opened != 0 || guards != 0 {
				t.Fatal("leak")
			}
			if mode == "check" || mode == "dataset error" {
				if exports != 1 {
					t.Fatal("export")
				}
			} else if alias != "" {
				t.Fatal("unexpected import")
			}
			if mode == "check" && (!r.Checked || r.Datasets != 1) {
				t.Fatal(r)
			}
		})
	}
}
func TestSelection(t *testing.T) {
	d := Choice{"sdb1", "42"}
	if !(Request{Devices: []Choice{d}}).Valid() {
		t.Fatal("valid selection rejected")
	}
	for _, q := range []Request{{}, {Devices: []Choice{d, d}}, {Devices: []Choice{{"../sda", "42"}}}, {Devices: []Choice{{"loop0", "42"}}}, {Devices: []Choice{d}, GUID: "42"}, {Devices: []Choice{d}, Confirm: "foo"}} {
		if q.Valid() {
			t.Fatal(q)
		}
	}
}

func TestGuardSelectionBeforeOpening(t *testing.T) {
	a, b := strings.Repeat("a", 64), strings.Repeat("b", 64)
	q := Request{Devices: []Choice{{"sdb1", "42"}, {"sdc1", "42"}}, Identities: map[string]string{"sdb1": a, "sdc1": b}}
	inv := storage.Inventory{Candidates: []storage.Candidate{{Device: "sdb1", UUID: "42", Identity: a}, {Device: "sdc1", UUID: "42", Identity: b}}}
	if !q.Valid() || !q.current(inv) {
		t.Fatal("valid selection")
	}
	fail := func() {
		t.Helper()
		if _, err := inspect(t.Context(), q, inv, func(context.Context, []byte, string, ...string) (string, error) {
			t.Fatal("access before validation")
			return "", nil
		}); err == nil {
			t.Fatal("changed selection")
		}
	}
	inv.Candidates[1].Identity = a
	fail()
	inv.Candidates[1].Identity = b
	inv.Candidates[1].Open = true
	fail()
	inv.Candidates[1].Open = false
	q.Identities["sdc1"] = strings.Repeat("d", 64)
	fail()
	delete(q.Identities, "sdc1")
	if q.Valid() {
		t.Fatal("partial selection")
	}
}
