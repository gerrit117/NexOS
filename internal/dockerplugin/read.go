package dockerplugin

import (
	"context"
	"github.com/gerrit117/nexos/internal/dockerinstall"
	"math"
	"net/url"
	"sort"
	"strconv"
	"strings"
	"sync"
	"time"
)

// maxInspectFanout begrenzt, für wie viele Container die Neustartrichtlinie nachgeladen wird.
const maxInspectFanout = 200

var secretWords = []string{
	"PASSWORD", "SECRET", "TOKEN", "KEY", "PASS",
	"CRED", "AUTH", "PRIVATE", "COOKIE", "SESSION", "SIGNATURE", "SALT", "CERT",
}

// urlHasCredentials erkennt URLs mit Zugangsdaten: scheme://nutzer:passwort@host (auch mit "/" im
// Passwort) und scheme://token@host. Ein "@" erst im Pfad (https://host/pfad@x) zählt nicht.
// Ohne Schema zählt benutzer:passwort@host ebenfalls, eine reine E-Mail-Adresse nicht.
func urlHasCredentials(v string) bool {
	_, rest, ok := strings.Cut(v, "://")
	if !ok {
		at := strings.LastIndex(v, "@")
		if at <= 0 {
			return false
		}
		userinfo := v[:at]
		if strings.ContainsAny(userinfo, " \t\r\n") {
			return false
		}
		colon := strings.Index(userinfo, ":")
		if colon <= 0 {
			return false
		}
		// Schemata ohne Authority (mailto:anna@host) tragen kein Passwort.
		switch strings.ToLower(userinfo[:colon]) {
		case "mailto", "sip", "sips", "xmpp", "tel", "urn":
			return false
		}
		slash := strings.Index(userinfo, "/")
		return slash < 0 || colon < slash
	}
	at := strings.LastIndex(rest, "@")
	if at <= 0 {
		return false
	}
	userinfo := rest[:at]
	if strings.ContainsAny(userinfo, " \t\r\n") {
		return false
	}
	slash := strings.Index(userinfo, "/")
	if slash < 0 {
		return true
	}
	colon := strings.Index(userinfo, ":")
	return colon > 0 && colon < slash
}

// MaskEnv ersetzt den Wert von Umgebungsvariablen durch "***", wenn der Name auf ein Geheimnis
// hindeutet oder der Wert eine URL mit Zugangsdaten ist.
func MaskEnv(env []string) []string {
	out := make([]string, 0, len(env))
	for _, e := range env {
		name, value, found := strings.Cut(e, "=")
		if !found {
			out = append(out, e)
			continue
		}
		upper := strings.ToUpper(name)
		masked := value != "" && urlHasCredentials(value)
		for _, w := range secretWords {
			if strings.Contains(upper, w) {
				masked = true
				break
			}
		}
		if masked {
			out = append(out, name+"=***")
		} else {
			out = append(out, e)
		}
	}
	return out
}

func shortID(id string) string {
	id = strings.TrimPrefix(id, "sha256:")
	if len(id) > 12 {
		return id[:12]
	}
	return id
}

func fullID(id string) string { return strings.TrimPrefix(id, "sha256:") }

func unixTime(sec int64) string {
	if sec <= 0 {
		return ""
	}
	return time.Unix(sec, 0).UTC().Format(time.RFC3339)
}

func isoTime(s string) string {
	t, err := time.Parse(time.RFC3339Nano, s)
	if err != nil {
		return s
	}
	return t.UTC().Format(time.RFC3339)
}

func policyString(name string, retries int) string {
	if name == "" {
		return "no"
	}
	if name == "on-failure" && retries > 0 {
		return name + ":" + strconv.Itoa(retries)
	}
	return name
}

func round2(f float64) float64 { return math.Round(f*100) / 100 }

// --- Typen der Antworten ---

type ContainerCounts struct {
	Total   int `json:"total"`
	Running int `json:"running"`
	Paused  int `json:"paused"`
	Stopped int `json:"stopped"`
}

type Info struct {
	Name          string          `json:"name"`
	Version       string          `json:"version"`
	Containers    ContainerCounts `json:"containers"`
	Images        int             `json:"images"`
	StorageDriver string          `json:"storageDriver"`
	RootDir       string          `json:"rootDir"`
}

type Port struct {
	IP          string `json:"ip,omitempty"`
	PrivatePort int    `json:"privatePort"`
	PublicPort  int    `json:"publicPort,omitempty"`
	Type        string `json:"type"`
}

type NetworkRef struct {
	Name string `json:"name"`
	IP   string `json:"ip,omitempty"`
}

type Mount struct {
	Type        string `json:"type"`
	Name        string `json:"name,omitempty"`
	Source      string `json:"source"`
	Destination string `json:"destination"`
	Mode        string `json:"mode,omitempty"`
	ReadWrite   bool   `json:"rw"`
}

type ContainerSummary struct {
	UpdateRef     string       `json:"updateRef,omitempty"`
	UpdateTag     string       `json:"updateTag,omitempty"`
	UpdateImageID string       `json:"updateImageId,omitempty"`
	WebUI         string       `json:"webUI,omitempty"`
	Managed       bool         `json:"managed,omitempty"`
	Backup        bool         `json:"backup,omitempty"`
	Original      string       `json:"original,omitempty"`
	Policy        string       `json:"originalPolicy,omitempty"`
	Name          string       `json:"name"`
	ID            string       `json:"id"`
	IDFull        string       `json:"idFull"`
	Image         string       `json:"image"`
	State         string       `json:"state"`
	Status        string       `json:"status"`
	Ports         []Port       `json:"ports"`
	Networks      []NetworkRef `json:"networks"`
	Mounts        []Mount      `json:"mounts"`
	Created       string       `json:"created"`
	RestartPolicy string       `json:"restartPolicy,omitempty"`
}

// Limits: 0 bedeutet "keine Grenze".
type Limits struct {
	MemoryBytes int64   `json:"memoryBytes"`
	CPUs        float64 `json:"cpus"`
	CPUShares   int64   `json:"cpuShares"`
	PidsLimit   int64   `json:"pidsLimit"`
	CpusetCpus  string  `json:"cpusetCpus,omitempty"`
}

type ContainerDetail struct {
	Name          string       `json:"name"`
	ID            string       `json:"id"`
	IDFull        string       `json:"idFull"`
	Image         string       `json:"image"`
	State         string       `json:"state"`
	Created       string       `json:"created"`
	Env           []string     `json:"env"`
	Mounts        []Mount      `json:"mounts"`
	Networks      []NetworkRef `json:"networks"`
	Ports         []Port       `json:"ports"`
	Limits        Limits       `json:"limits"`
	RestartPolicy string       `json:"restartPolicy"`
	Privileged    bool         `json:"privileged"`
	NetworkMode   string       `json:"networkMode"`
}

type Stats struct {
	ID               string  `json:"id"`
	CPUPercent       float64 `json:"cpuPercent"`
	MemoryBytes      uint64  `json:"memoryBytes"`
	MemoryLimitBytes uint64  `json:"memoryLimitBytes"`
	MemoryPercent    float64 `json:"memoryPercent"`
	NetworkRxBytes   uint64  `json:"networkRxBytes"`
	NetworkTxBytes   uint64  `json:"networkTxBytes"`
	Pids             uint64  `json:"pids"`
}

type Image struct {
	ID        string   `json:"id"`
	IDFull    string   `json:"idFull"`
	Tags      []string `json:"tags"`
	SizeBytes int64    `json:"sizeBytes"`
	Created   string   `json:"created"`
	InUse     bool     `json:"inUse"`
}

type Subnet struct {
	Subnet  string `json:"subnet"`
	Gateway string `json:"gateway,omitempty"`
}

type Network struct {
	Managed    bool         `json:"managed,omitempty"`
	Name       string       `json:"name"`
	ID         string       `json:"id"`
	IDFull     string       `json:"idFull"`
	Driver     string       `json:"driver"`
	Subnets    []Subnet     `json:"subnets"`
	Containers []NetworkRef `json:"containers"`
}

type Volume struct {
	Name       string `json:"name"`
	Driver     string `json:"driver"`
	Mountpoint string `json:"mountpoint"`
	Scope      string `json:"scope,omitempty"`
	Created    string `json:"created,omitempty"`
	SizeBytes  *int64 `json:"sizeBytes,omitempty"`
}

// --- Rohformate von Docker ---

type rawMount struct {
	Type        string
	Name        string
	Source      string
	Destination string
	Mode        string
	RW          bool
}

type rawContainer struct {
	Labels  map[string]string
	ID      string `json:"Id"`
	Names   []string
	Image   string
	ImageID string
	State   string
	Status  string
	Created int64
	Ports   []struct {
		IP          string
		PrivatePort int
		PublicPort  int
		Type        string
	}
	NetworkSettings struct {
		Networks map[string]struct{ IPAddress string }
	}
	Mounts []rawMount
}

type rawInspect struct {
	ID      string `json:"Id"`
	Name    string
	Created string
	Config  struct {
		Image string
		Env   []string
	}
	State      struct{ Status string }
	HostConfig struct {
		RestartPolicy struct {
			Name              string
			MaximumRetryCount int
		}
		Memory      int64
		NanoCpus    int64
		CpuShares   int64
		CpuQuota    int64
		CpuPeriod   int64
		CpusetCpus  string
		PidsLimit   *int64
		Privileged  bool
		NetworkMode string
	}
	NetworkSettings struct {
		Networks map[string]struct {
			IPAddress string
		}
		Ports map[string][]struct {
			HostIp   string
			HostPort string
		}
	}
	Mounts []rawMount
}

func convMounts(in []rawMount) []Mount {
	out := make([]Mount, 0, len(in))
	for _, m := range in {
		out = append(out, Mount{Type: m.Type, Name: m.Name, Source: m.Source, Destination: m.Destination, Mode: m.Mode, ReadWrite: m.RW})
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Destination < out[j].Destination })
	return out
}

func sortPorts(p []Port) {
	sort.SliceStable(p, func(i, j int) bool {
		if p[i].PrivatePort != p[j].PrivatePort {
			return p[i].PrivatePort < p[j].PrivatePort
		}
		if p[i].Type != p[j].Type {
			return p[i].Type < p[j].Type
		}
		if p[i].PublicPort != p[j].PublicPort {
			return p[i].PublicPort < p[j].PublicPort
		}
		return p[i].IP < p[j].IP
	})
}

// --- Abfragen ---

func (c *Client) Info(ctx context.Context) (*Info, error) {
	var raw struct {
		Name              string
		ServerVersion     string
		Containers        int
		ContainersRunning int
		ContainersPaused  int
		ContainersStopped int
		Images            int
		Driver            string
		DockerRootDir     string
	}
	if err := c.getJSON(ctx, "/info", nil, &raw); err != nil {
		return nil, err
	}
	return &Info{
		Name:    raw.Name,
		Version: raw.ServerVersion,
		Containers: ContainerCounts{
			Total: raw.Containers, Running: raw.ContainersRunning,
			Paused: raw.ContainersPaused, Stopped: raw.ContainersStopped,
		},
		Images:        raw.Images,
		StorageDriver: raw.Driver,
		RootDir:       raw.DockerRootDir,
	}, nil
}

func (c *Client) rawContainers(ctx context.Context) ([]rawContainer, error) {
	var list []rawContainer
	if err := c.getJSON(ctx, "/containers/json", url.Values{"all": {"1"}}, &list); err != nil {
		return nil, err
	}
	return list, nil
}

func (c *Client) inspect(ctx context.Context, id string) (*rawInspect, error) {
	if !ValidRef(id) {
		return nil, ErrInvalidRef
	}
	var in rawInspect
	if err := c.getJSON(ctx, "/containers/"+id+"/json", nil, &in); err != nil {
		return nil, err
	}
	return &in, nil
}

// restartPolicies holt die Neustartrichtlinie je Container (die Liste enthält sie nicht).
// Fehler einzelner Container werden übergangen; es werden höchstens maxInspectFanout abgefragt.
func (c *Client) restartPolicies(ctx context.Context, ids []string) (map[string]string, map[string]string) {
	refs := map[string]string{}
	out := map[string]string{}
	if len(ids) > maxInspectFanout {
		ids = ids[:maxInspectFanout]
	}
	var mu sync.Mutex
	var wg sync.WaitGroup
	sem := make(chan struct{}, 8)
	for _, id := range ids {
		wg.Add(1)
		sem <- struct{}{}
		go func(id string) {
			defer wg.Done()
			defer func() { <-sem }()
			in, err := c.inspect(ctx, id)
			if err != nil {
				return
			}
			mu.Lock()
			refs[id] = in.Config.Image
			out[id] = policyString(in.HostConfig.RestartPolicy.Name, in.HostConfig.RestartPolicy.MaximumRetryCount)
			mu.Unlock()
		}(id)
	}
	wg.Wait()
	return out, refs
}

func (c *Client) Containers(ctx context.Context) ([]ContainerSummary, error) {
	raw, err := c.rawContainers(ctx)
	if err != nil {
		return nil, err
	}
	ids := make([]string, 0, len(raw))
	for _, r := range raw {
		ids = append(ids, r.ID)
	}
	policies, refs := c.restartPolicies(ctx, ids)
	out := make([]ContainerSummary, 0, len(raw))
	for _, r := range raw {
		name := ""
		if len(r.Names) > 0 {
			name = strings.TrimPrefix(r.Names[0], "/")
		}
		cs := ContainerSummary{
			Name: name, ID: shortID(r.ID), IDFull: r.ID, Image: r.Image,
			State: r.State, Status: r.Status, Created: unixTime(r.Created),
			Ports: []Port{}, Networks: []NetworkRef{}, Mounts: convMounts(r.Mounts),
			RestartPolicy: policies[r.ID],
		}
		if r.Labels["nexos.managed"] == "true" && !strings.HasPrefix(name, "nx-stage-") {
			cs.Managed = true
			cs.UpdateRef = refs[r.ID]
			cs.UpdateTag = r.Labels["nexos.tag"]
			cs.UpdateImageID = fullID(r.ImageID)
			cs.WebUI = r.Labels["nexos.webui"]
			cs.Original, cs.Policy, cs.Backup = dockerinstall.Backup(r.ID, name)
		}
		for _, p := range r.Ports {
			cs.Ports = append(cs.Ports, Port{IP: p.IP, PrivatePort: p.PrivatePort, PublicPort: p.PublicPort, Type: p.Type})
		}
		sortPorts(cs.Ports)
		for n, nw := range r.NetworkSettings.Networks {
			cs.Networks = append(cs.Networks, NetworkRef{Name: n, IP: nw.IPAddress})
		}
		sort.Slice(cs.Networks, func(i, j int) bool { return cs.Networks[i].Name < cs.Networks[j].Name })
		out = append(out, cs)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out, nil
}

func (c *Client) Container(ctx context.Context, id string) (*ContainerDetail, error) {
	in, err := c.inspect(ctx, id)
	if err != nil {
		return nil, err
	}
	hc := in.HostConfig
	d := &ContainerDetail{
		Name: strings.TrimPrefix(in.Name, "/"), ID: shortID(in.ID), IDFull: in.ID,
		Image: in.Config.Image, State: in.State.Status, Created: isoTime(in.Created),
		Env: MaskEnv(in.Config.Env), Mounts: convMounts(in.Mounts),
		Networks: []NetworkRef{}, Ports: []Port{},
		RestartPolicy: policyString(hc.RestartPolicy.Name, hc.RestartPolicy.MaximumRetryCount),
		Privileged:    hc.Privileged, NetworkMode: hc.NetworkMode,
		Limits: Limits{MemoryBytes: hc.Memory, CPUShares: hc.CpuShares, CpusetCpus: hc.CpusetCpus},
	}
	switch {
	case hc.NanoCpus > 0:
		d.Limits.CPUs = round2(float64(hc.NanoCpus) / 1e9)
	case hc.CpuQuota > 0 && hc.CpuPeriod > 0:
		d.Limits.CPUs = round2(float64(hc.CpuQuota) / float64(hc.CpuPeriod))
	}
	if hc.PidsLimit != nil && *hc.PidsLimit > 0 {
		d.Limits.PidsLimit = *hc.PidsLimit
	}
	for n, nw := range in.NetworkSettings.Networks {
		d.Networks = append(d.Networks, NetworkRef{Name: n, IP: nw.IPAddress})
	}
	sort.Slice(d.Networks, func(i, j int) bool { return d.Networks[i].Name < d.Networks[j].Name })
	for key, binds := range in.NetworkSettings.Ports {
		portStr, typ, _ := strings.Cut(key, "/")
		priv, err := strconv.Atoi(portStr)
		if err != nil {
			continue
		}
		if len(binds) == 0 {
			d.Ports = append(d.Ports, Port{PrivatePort: priv, Type: typ})
			continue
		}
		for _, b := range binds {
			pub, _ := strconv.Atoi(b.HostPort)
			d.Ports = append(d.Ports, Port{IP: b.HostIp, PrivatePort: priv, PublicPort: pub, Type: typ})
		}
	}
	sortPorts(d.Ports)
	return d, nil
}

type rawCPU struct {
	CPUUsage struct {
		TotalUsage uint64 `json:"total_usage"`
	} `json:"cpu_usage"`
	SystemCPUUsage uint64 `json:"system_cpu_usage"`
	OnlineCPUs     uint32 `json:"online_cpus"`
}

// Stats liefert eine einmalige Messung. Mit stream=false misst Docker zweimal kurz
// hintereinander, damit die CPU-Auslastung berechenbar ist (das dauert etwa eine Sekunde).
func (c *Client) Stats(ctx context.Context, id string) (*Stats, error) {
	if !ValidRef(id) {
		return nil, ErrInvalidRef
	}
	var raw struct {
		CPUStats    rawCPU `json:"cpu_stats"`
		PreCPUStats rawCPU `json:"precpu_stats"`
		MemoryStats struct {
			Usage uint64            `json:"usage"`
			Limit uint64            `json:"limit"`
			Stats map[string]uint64 `json:"stats"`
		} `json:"memory_stats"`
		Networks map[string]struct {
			RxBytes uint64 `json:"rx_bytes"`
			TxBytes uint64 `json:"tx_bytes"`
		} `json:"networks"`
		PidsStats struct {
			Current uint64 `json:"current"`
		} `json:"pids_stats"`
	}
	if err := c.getJSON(ctx, "/containers/"+id+"/stats", url.Values{"stream": {"false"}}, &raw); err != nil {
		return nil, err
	}
	s := &Stats{ID: id, Pids: raw.PidsStats.Current, MemoryLimitBytes: raw.MemoryStats.Limit}
	cpuDelta := float64(raw.CPUStats.CPUUsage.TotalUsage) - float64(raw.PreCPUStats.CPUUsage.TotalUsage)
	sysDelta := float64(raw.CPUStats.SystemCPUUsage) - float64(raw.PreCPUStats.SystemCPUUsage)
	if cpuDelta >= 0 && sysDelta > 0 {
		cpus := float64(raw.CPUStats.OnlineCPUs)
		if cpus == 0 {
			cpus = 1
		}
		s.CPUPercent = round2(cpuDelta / sysDelta * cpus * 100)
	}
	used := raw.MemoryStats.Usage
	inactive := raw.MemoryStats.Stats["inactive_file"]
	if inactive == 0 {
		inactive = raw.MemoryStats.Stats["total_inactive_file"]
	}
	if inactive <= used {
		used -= inactive
	}
	s.MemoryBytes = used
	if raw.MemoryStats.Limit > 0 {
		s.MemoryPercent = round2(float64(used) / float64(raw.MemoryStats.Limit) * 100)
	}
	for _, n := range raw.Networks {
		s.NetworkRxBytes += n.RxBytes
		s.NetworkTxBytes += n.TxBytes
	}
	return s, nil
}

type LogsResult struct {
	ID        string `json:"id"`
	Tail      int    `json:"tail"`
	Text      string `json:"text"`
	Truncated bool   `json:"truncated"`
}

func (c *Client) Logs(ctx context.Context, id string, tail int) (*LogsResult, error) {
	if !ValidRef(id) {
		return nil, ErrInvalidRef
	}
	q := url.Values{"stdout": {"1"}, "stderr": {"1"}, "tail": {strconv.Itoa(tail)}, "timestamps": {"1"}}
	data, rawTruncated, err := c.get(ctx, "/containers/"+id+"/logs", q, maxLogRaw)
	if err != nil {
		return nil, err
	}
	text, truncated := prepareLog(data, rawTruncated)
	return &LogsResult{ID: id, Tail: tail, Text: text, Truncated: truncated}, nil
}

func (c *Client) Images(ctx context.Context) ([]Image, error) {
	var raw []struct {
		ID       string `json:"Id"`
		RepoTags []string
		Size     int64
		Created  int64
	}
	if err := c.getJSON(ctx, "/images/json", nil, &raw); err != nil {
		return nil, err
	}
	containers, err := c.rawContainers(ctx)
	if err != nil {
		return nil, err
	}
	used := map[string]bool{}
	for _, ct := range containers {
		used[fullID(ct.ImageID)] = true
	}
	out := make([]Image, 0, len(raw))
	for _, r := range raw {
		tags := make([]string, 0, len(r.RepoTags))
		for _, t := range r.RepoTags {
			if t != "<none>:<none>" {
				tags = append(tags, t)
			}
		}
		sort.Strings(tags)
		out = append(out, Image{
			ID: shortID(r.ID), IDFull: fullID(r.ID), Tags: tags,
			SizeBytes: r.Size, Created: unixTime(r.Created), InUse: used[fullID(r.ID)],
		})
	}
	sort.SliceStable(out, func(i, j int) bool {
		ki, kj := out[i].IDFull, out[j].IDFull
		if len(out[i].Tags) > 0 {
			ki = out[i].Tags[0]
		}
		if len(out[j].Tags) > 0 {
			kj = out[j].Tags[0]
		}
		return ki < kj
	})
	return out, nil
}

func (c *Client) Networks(ctx context.Context) ([]Network, error) {
	var raw []struct {
		Name     string
		ID       string `json:"Id"`
		Driver   string
		Labels   map[string]string
		Scope    string
		Internal bool
		IPAM     struct {
			Config []struct {
				Subnet  string
				Gateway string
			}
		}
		Containers map[string]struct {
			Name        string
			IPv4Address string
		}
	}
	if err := c.getJSON(ctx, "/networks", nil, &raw); err != nil {
		return nil, err
	}
	out := make([]Network, 0, len(raw))
	for _, r := range raw {
		n := Network{Managed: r.Driver == "bridge" && r.Scope == "local" && !r.Internal && r.Labels["nexos.network"] == "true" && strings.HasPrefix(r.Name, "nx-"), Name: r.Name, ID: shortID(r.ID), IDFull: r.ID, Driver: r.Driver, Subnets: []Subnet{}, Containers: []NetworkRef{}}
		for _, cfg := range r.IPAM.Config {
			n.Subnets = append(n.Subnets, Subnet{Subnet: cfg.Subnet, Gateway: cfg.Gateway})
		}
		for _, ct := range r.Containers {
			n.Containers = append(n.Containers, NetworkRef{Name: ct.Name, IP: ct.IPv4Address})
		}
		sort.Slice(n.Containers, func(i, j int) bool { return n.Containers[i].Name < n.Containers[j].Name })
		out = append(out, n)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out, nil
}

type rawVolumeItem struct {
	Name       string
	Driver     string
	Mountpoint string
	Scope      string
	CreatedAt  string
	UsageData  *struct{ Size int64 }
}

// volumeSizes liest die Größen aus /system/df. Das ist nur ein Versuch: Fehlt die Angabe
// oder hat Docker das Format geändert, bleibt die Größe leer.
func (c *Client) volumeSizes(ctx context.Context) map[string]int64 {
	var df struct {
		Volumes     []rawVolumeItem
		VolumeUsage struct {
			Items []rawVolumeItem
		}
	}
	if err := c.getJSON(ctx, "/system/df", nil, &df); err != nil {
		return nil
	}
	sizes := map[string]int64{}
	for _, v := range append(df.Volumes, df.VolumeUsage.Items...) {
		if v.UsageData != nil && v.UsageData.Size >= 0 {
			sizes[v.Name] = v.UsageData.Size
		}
	}
	return sizes
}

func (c *Client) Volumes(ctx context.Context) ([]Volume, error) {
	var raw struct {
		Volumes []rawVolumeItem
	}
	if err := c.getJSON(ctx, "/volumes", nil, &raw); err != nil {
		return nil, err
	}
	sizes := c.volumeSizes(ctx)
	out := make([]Volume, 0, len(raw.Volumes))
	for _, r := range raw.Volumes {
		v := Volume{Name: r.Name, Driver: r.Driver, Mountpoint: r.Mountpoint, Scope: r.Scope, Created: isoTime(r.CreatedAt)}
		if r.UsageData != nil && r.UsageData.Size >= 0 {
			sz := r.UsageData.Size
			v.SizeBytes = &sz
		} else if sz, ok := sizes[r.Name]; ok {
			v.SizeBytes = &sz
		}
		out = append(out, v)
	}
	sort.SliceStable(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out, nil
}
