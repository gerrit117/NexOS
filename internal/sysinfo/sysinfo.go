// Package sysinfo liest Systemwerte ohne Sonderrechte aus /proc.
package sysinfo

import (
	"bufio"
	"os"
	"strconv"
	"strings"
	"syscall"
	"time"
)

type Status struct {
	Hostname      string     `json:"hostname"`
	OS            string     `json:"os"`
	Kernel        string     `json:"kernel"`
	UptimeSeconds int64      `json:"uptimeSeconds"`
	CPUCount      int        `json:"cpuCount"`
	CPUPercent    float64    `json:"cpuPercent"`
	Load          [3]float64 `json:"load"`
	MemTotal      uint64     `json:"memTotal"`
	MemAvailable  uint64     `json:"memAvailable"`
	DiskTotal     uint64     `json:"diskTotal"`
	DiskFree      uint64     `json:"diskFree"`
	CollectedAt   time.Time  `json:"collectedAt"`
	Temps         []Temp     `json:"temps"`
	Net           NetStats   `json:"net"`
}

// Read sammelt den aktuellen Systemzustand. Die CPU-Auslastung wird über
// ein kurzes Messfenster ermittelt.
func Read() (*Status, error) {
	st := &Status{CollectedAt: time.Now()}
	st.Hostname, _ = os.Hostname()
	st.OS = osPrettyName()
	st.Kernel = strings.TrimSpace(readFile("/proc/sys/kernel/osrelease"))

	if f := strings.Fields(readFile("/proc/uptime")); len(f) > 0 {
		v, _ := strconv.ParseFloat(f[0], 64)
		st.UptimeSeconds = int64(v)
	}
	if f := strings.Fields(readFile("/proc/loadavg")); len(f) >= 3 {
		for i := 0; i < 3; i++ {
			st.Load[i], _ = strconv.ParseFloat(f[i], 64)
		}
	}
	mem := meminfo()
	st.MemTotal = mem["MemTotal"] * 1024
	st.MemAvailable = mem["MemAvailable"] * 1024

	var fs syscall.Statfs_t
	if err := syscall.Statfs("/", &fs); err == nil {
		st.DiskTotal = fs.Blocks * uint64(fs.Bsize)
		st.DiskFree = fs.Bavail * uint64(fs.Bsize)
	}

	idle1, total1, n := cpuTimes()
	time.Sleep(250 * time.Millisecond)
	idle2, total2, _ := cpuTimes()
	st.CPUCount = n
	if dt := total2 - total1; dt > 0 {
		st.CPUPercent = 100 * float64(dt-(idle2-idle1)) / float64(dt)
	}
	st.Temps = ReadTemps(hwmonDir)
	st.Net = defaultNet.Sample()
	return st, nil
}

func readFile(p string) string {
	b, err := os.ReadFile(p)
	if err != nil {
		return ""
	}
	return string(b)
}

func osPrettyName() string {
	for _, line := range strings.Split(readFile("/etc/os-release"), "\n") {
		if v, ok := strings.CutPrefix(line, "PRETTY_NAME="); ok {
			return strings.Trim(v, `"`)
		}
	}
	return "Linux"
}

func meminfo() map[string]uint64 {
	out := map[string]uint64{}
	f, err := os.Open("/proc/meminfo")
	if err != nil {
		return out
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		fields := strings.Fields(sc.Text())
		if len(fields) >= 2 {
			v, _ := strconv.ParseUint(fields[1], 10, 64)
			out[strings.TrimSuffix(fields[0], ":")] = v
		}
	}
	return out
}

func cpuTimes() (idle, total uint64, cpus int) {
	for _, line := range strings.Split(readFile("/proc/stat"), "\n") {
		fields := strings.Fields(line)
		if len(fields) == 0 {
			continue
		}
		if fields[0] == "cpu" {
			for i, f := range fields[1:] {
				v, _ := strconv.ParseUint(f, 10, 64)
				total += v
				if i == 3 || i == 4 { // idle + iowait
					idle += v
				}
			}
		} else if strings.HasPrefix(fields[0], "cpu") {
			cpus++
		}
	}
	return
}
