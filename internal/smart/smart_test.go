package smart

import (
	"strings"
	"testing"
	"time"
)

func TestDrivers(t *testing.T) {
	for _, d := range []struct{ name, tran, want string }{
		{"sda", "sata", "sat"}, {"sdaz", "ata", "sat"}, {"nvme1n1", "nvme", "nvme"}, {"sda", "usb", ""}, {"vda", "virtio", ""}, {"sda1", "sata", ""}, {"../sda", "ata", ""}, {"nvme0n1p2", "nvme", ""}, {"sda", "sas", ""},
	} {
		if Driver(d.name, d.tran) != d.want {
			t.Fatal(d)
		}
	}
	if strings.Join(args("sat", "sdb"), " ") != "-j -d sat -n standby,3,5 -H -A -i /dev/sdb" {
		t.Fatal("Standby")
	}
}
func TestSMART(t *testing.T) {
	now := time.Now()
	for _, tc := range []struct {
		json string
		exit int
		want string
	}{
		{"", 3, "standby"}, {"", 5, "unsupported"}, {"", 2, "unknown"}, {"{}", 0, "unknown"}, {"bad", 0, "unknown"},
		{`{"smart_status":{"passed":true}}`, 0, "passed"},
		{`{"smart_status":{"passed":true}}`, 4, "unknown"},
		{`{"smart_status":{"passed":true}}`, 64, "warning"},
		{`{"smart_status":{"passed":false}}`, 8, "failed"},
		{`{"nvme_smart_health_information_log":{"critical_warning":1}}`, 0, "warning"},
		{`{"smart_status":{"passed":true},"nvme_smart_health_information_log":{"percentage_used":103}}`, 0, "warning"},
	} {
		if got := parse([]byte(tc.json), tc.exit, now); got.State != tc.want {
			t.Fatal(tc, got)
		}
	}
	ata := parse([]byte(`{"smart_status":{"passed":true},"temperature":{"current":34},"power_on_time":{"hours":234},"power_cycle_count":10,"ata_smart_attributes":{"table":[{"id":197,"name":"Current_Pending_Sector","raw":{"value":3}},{"id":5,"name":"Reallocated_Sector_Ct","raw":{"value":0}},{"id":198,"name":"Offline_Uncorrectable","raw":{"value":0}}]}}`), 0, now)
	if ata.State != "warning" || *ata.Pending != 3 || *ata.Hours != 234 || *ata.Temperature != 34 || *ata.Reallocated != 0 || *ata.Offline != 0 || *ata.Cycles != 10 {
		t.Fatal(ata)
	}
	nv := parse([]byte(`{"smart_status":{"passed":true},"nvme_smart_health_information_log":{"percentage_used":22,"available_spare":100,"media_errors":0}}`), 0, now)
	if nv.State != "passed" || *nv.Used != 22 || *nv.Spare != 100 || *nv.MediaErrors != 0 {
		t.Fatal(nv)
	}
	s := Snapshot{"sda": {Seq: "20", Reading: ata}}
	if s.Lookup("sda", "21", now) != nil || s.Lookup("sda", "20", now.Add(21*time.Minute)).State != "stale" || s.Lookup("sda", "20", now).State != "warning" {
		t.Fatal("Messwertzuordnung")
	}
}

func TestNoFalseOK(t *testing.T) {
	now := time.Now()
	for _, tc := range []struct {
		input    string
		code     int
		expected string
	}{
		{`{"smart_status":{"passed":true},"temperature":{"current":25}}`, 2, "unknown"},
		{`{"smart_status":{"passed":true},"nvme_smart_health_information_log":{"media_errors":4}}`, 0, "warning"},
		{`{"smart_status":{"passed":false},"nvme_smart_health_information_log":{"media_errors":4}}`, 8, "failed"},
		{`{"smart_status":{"passed":true},"ata_smart_attributes":{"table":[{"id":5,"name":"Vendor_Specific","raw":{"value":15}}]}}`, 0, "passed"},
		{`{"smart_status":{"passed":false}}`, 0, "failed"},
		{`{"temperature":{"current":42}}`, 0, "unknown"},
	} {
		r := parse([]byte(tc.input), tc.code, now)
		if r.State != tc.expected || r.Reallocated != nil {
			t.Fatal(tc, r)
		}
	}
	if Sequence("../sda") != "" {
		t.Fatal("Gerätename")
	}
}
