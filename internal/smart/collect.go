package smart

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"time"
)

func Sequence(name string) string {
	if !sata.MatchString(name) && !nvme.MatchString(name) {
		return ""
	}
	b, err := os.ReadFile("/sys/class/block/" + name + "/diskseq")
	seq := strings.TrimSpace(string(b))
	if _, e := strconv.ParseUint(seq, 10, 64); e != nil || err != nil {
		return ""
	}
	return seq
}
func args(driver, name string) []string {
	a := []string{"-j", "-d", driver}
	if driver == "sat" {
		a = append(a, "-n", "standby,3,5")
	}
	return append(a, "-H", "-A", "-i", "/dev/"+name)
}
func collectOne(ctx context.Context, driver, name string) Reading {
	limit, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	cmd := exec.CommandContext(limit, "/usr/sbin/smartctl", args(driver, name)...)
	cmd.Env = []string{"LC_ALL=C"}
	raw, err := cmd.Output()
	exit := 0
	if err != nil {
		var e *exec.ExitError
		if errors.As(err, &e) {
			exit = e.ExitCode()
		} else {
			exit = -1
		}
	}
	return parse(raw, exit, time.Now().UTC())
}
func Collect(ctx context.Context) (Snapshot, error) {
	var d struct {
		Blockdevices []struct{ Kname, Type, Tran, Model, Serial, WWN string }
	}
	raw, err := exec.CommandContext(ctx, "/usr/bin/lsblk", "-Jd", "-o", "KNAME,TYPE,TRAN,MODEL,SERIAL,WWN").Output()
	if err != nil || json.Unmarshal(raw, &d) != nil {
		return nil, errors.New("Geräteliste nicht lesbar")
	}
	out := Snapshot{}
	boot, _ := os.ReadFile("/proc/sys/kernel/random/boot_id")
	identities := map[string]int{}
	ids := map[string]string{}
	for _, d := range d.Blockdevices {
		if Driver(d.Kname, d.Tran) == "" {
			continue
		}
		key := strings.TrimSpace(d.WWN)
		if key == "" && strings.TrimSpace(d.Serial) != "" {
			key = d.Model + "|" + d.Serial
		}
		identities[key]++
		ids[d.Kname] = key
	}
	for _, disk := range d.Blockdevices {
		name := disk.Kname
		driver := Driver(name, disk.Tran)
		if disk.Type != "disk" || driver == "" {
			continue
		}
		seq := Sequence(name)
		if seq == "" {
			continue
		}
		r := collectOne(ctx, driver, name)
		key := ids[name]
		if key == "" || identities[key] != 1 {
			if len(boot) == 0 {
				continue
			}
			key = string(boot) + ":" + seq
		}
		r.ID = fmt.Sprintf("%x", sha256.Sum256([]byte("nexos/smart/"+key)))
		if Sequence(name) == seq {
			out[name] = Entry{Seq: seq, Reading: r}
		}
		if ctx.Err() != nil {
			return nil, ctx.Err()
		}
	}
	return out, nil
}
func Load() Snapshot {
	b, err := os.ReadFile(Cache)
	var s Snapshot
	if err != nil || json.Unmarshal(b, &s) != nil {
		return nil
	}
	return s
}
