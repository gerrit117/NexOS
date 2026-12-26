// Package smart wertet ausschließlich lesende smartctl-Abfragen aus.
package smart

import (
	"encoding/json"
	"regexp"
	"strings"
	"time"
)

const Cache = "/run/nexos-smart/status.json"

type Reading struct {
	ID          string    `json:"id,omitempty"`
	State       string    `json:"state"`
	At          time.Time `json:"at"`
	Temperature *int      `json:"temperature,omitempty"`
	Hours       *uint64   `json:"hours,omitempty"`
	Cycles      *uint64   `json:"cycles,omitempty"`
	Reallocated *uint64   `json:"reallocated,omitempty"`
	Pending     *uint64   `json:"pending,omitempty"`
	Offline     *uint64   `json:"offline,omitempty"`
	MediaErrors *uint64   `json:"mediaErrors,omitempty"`
	Used        *uint64   `json:"used,omitempty"`
	Critical    *uint64   `json:"critical,omitempty"`
	Spare       *uint64   `json:"spare,omitempty"`
}
type Entry struct {
	Seq     string  `json:"seq"`
	Reading Reading `json:"reading"`
}
type Snapshot map[string]Entry

var sata = regexp.MustCompile(`^sd[a-z]+$`)
var nvme = regexp.MustCompile(`^nvme[0-9]+n[1-9][0-9]*$`)

func Driver(name, tran string) string {
	switch {
	case sata.MatchString(name) && (tran == "ata" || tran == "sata"):
		return "sat"
	case nvme.MatchString(name) && tran == "nvme":
		return "nvme"
	default:
		return ""
	}
}

func (s Snapshot) Lookup(name, seq string, now time.Time) *Reading {
	e, ok := s[name]
	if !ok || seq == "" || seq != e.Seq {
		return nil
	}
	age := now.Sub(e.Reading.At)
	if age < 0 || age > 20*time.Minute {
		return &Reading{State: "stale", At: e.Reading.At}
	}
	return &e.Reading
}

func parse(raw []byte, exit int, now time.Time) Reading {
	r := Reading{State: "unknown", At: now}
	if exit == 3 {
		r.State = "standby"
		return r
	}
	if exit == 5 {
		r.State = "unsupported"
		return r
	}
	var d struct {
		Health      struct{ Passed *bool } `json:"smart_status"`
		Temperature struct{ Current *int }
		Hours       struct{ Hours *uint64 } `json:"power_on_time"`
		Cycles      *uint64                 `json:"power_cycle_count"`
		ATA         struct {
			Table []struct {
				ID   int
				Name string
				Raw  struct{ Value *uint64 }
			}
		} `json:"ata_smart_attributes"`
		NV struct {
			Used     *uint64 `json:"percentage_used"`
			Media    *uint64 `json:"media_errors"`
			Critical *uint64 `json:"critical_warning"`
			Spare    *uint64 `json:"available_spare"`
		} `json:"nvme_smart_health_information_log"`
	}
	if exit < 0 || exit&3 != 0 || json.Unmarshal(raw, &d) != nil {
		return r
	}
	r.Temperature = d.Temperature.Current
	if r.Temperature != nil && (*r.Temperature < -50 || *r.Temperature > 150) {
		r.Temperature = nil
	}
	r.Hours = d.Hours.Hours
	r.Cycles = d.Cycles
	r.Used = d.NV.Used
	r.MediaErrors = d.NV.Media
	r.Critical = d.NV.Critical
	r.Spare = d.NV.Spare
	for _, a := range d.ATA.Table {
		name := strings.ToLower(a.Name)
		switch {
		case a.ID == 5 && strings.Contains(name, "reallocated_sector"):
			r.Reallocated = a.Raw.Value
		case a.ID == 197 && strings.Contains(name, "pending_sector"):
			r.Pending = a.Raw.Value
		case a.ID == 198 && strings.Contains(name, "offline_uncorrect"):
			r.Offline = a.Raw.Value
		}
	}
	if d.Health.Passed != nil && *d.Health.Passed && exit == 0 {
		r.State = "passed"
	}
	if exit&0xe0 != 0 {
		r.State = "warning"
	}
	for _, v := range []*uint64{r.Pending, r.Offline, r.Reallocated, r.MediaErrors, r.Critical} {
		if v != nil && *v > 0 {
			r.State = "warning"
		}
	}
	if r.Used != nil && *r.Used >= 100 {
		r.State = "warning"
	}
	if exit&0x18 != 0 || d.Health.Passed != nil && !*d.Health.Passed {
		r.State = "failed"
	}
	return r
}
