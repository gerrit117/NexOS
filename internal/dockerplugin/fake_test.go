package dockerplugin

import (
	"encoding/binary"
	"io"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
)

var img1 = strings.Repeat("1", 64)

// fake ist eine Docker-Engine zum Testen: ein echter Unix-Socket, der jede Anfrage mitschreibt.
type fake struct {
	mu   sync.Mutex
	reqs []string
	over http.HandlerFunc
}

func (f *fake) requests() []string {
	f.mu.Lock()
	defer f.mu.Unlock()
	return append([]string(nil), f.reqs...)
}

// newFake startet den Fake. Mit over lässt sich das Standardverhalten ersetzen.
func newFake(t *testing.T, over http.HandlerFunc) (*fake, *Client) {
	t.Helper()
	dir, err := os.MkdirTemp("", "dp")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.RemoveAll(dir) })
	sock := filepath.Join(dir, "d.sock")
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	f := &fake{over: over}
	srv := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		f.mu.Lock()
		f.reqs = append(f.reqs, r.Method+" "+r.URL.RequestURI())
		f.mu.Unlock()
		if f.over != nil {
			f.over(w, r)
			return
		}
		fakeDockerHandler(w, r)
	})}
	go func() { _ = srv.Serve(ln) }()
	t.Cleanup(func() { _ = srv.Close() })
	return f, &Client{Socket: sock}
}

func frame(stream byte, s string) []byte {
	h := make([]byte, 8)
	h[0] = stream
	binary.BigEndian.PutUint32(h[4:], uint32(len(s)))
	return append(h, s...)
}

const inspectJSON = `{"Id":"abcdef0123456789abcdef","Name":"/web","Created":"2024-01-01T10:00:00.123456789Z",
"Config":{"Image":"nginx:1","Env":["PASS\u0057ORD=hunter2","TZ=UTC","API_TOKEN=abc","MY_KEY=def"]},
"State":{"Status":"running"},
"HostConfig":{"RestartPolicy":{"Name":"on-failure","MaximumRetryCount":3},"Memory":536870912,"NanoCpus":1500000000,"CpuShares":512,"PidsLimit":100,"Privileged":true,"NetworkMode":"bridge"},
"NetworkSettings":{"Networks":{"bridge":{"IPAddress":"172.17.0.2"}},"Ports":{"443/tcp":null,"80/tcp":[{"HostIp":"0.0.0.0","HostPort":"8080"}]}},
"Mounts":[{"Type":"volume","Name":"data","Source":"/var/lib/docker/volumes/data/_data","Destination":"/data","RW":true}]}`

const statsJSON = `{"cpu_stats":{"cpu_usage":{"total_usage":200},"system_cpu_usage":2000,"online_cpus":2},
"precpu_stats":{"cpu_usage":{"total_usage":100},"system_cpu_usage":1000,"online_cpus":2},
"memory_stats":{"usage":1000,"limit":4000,"stats":{"inactive_file":200}},
"networks":{"eth0":{"rx_bytes":10,"tx_bytes":5},"eth1":{"rx_bytes":20,"tx_bytes":5}},
"pids_stats":{"current":7}}`

func fakeDockerHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	p := r.URL.Path
	switch {
	case p == "/info":
		_, _ = io.WriteString(w, `{"Name":"host","ServerVersion":"27.0.1","Containers":3,"ContainersRunning":2,"ContainersPaused":0,"ContainersStopped":1,"Images":4,"Driver":"overlay2","DockerRootDir":"/var/lib/docker"}`)
	case p == "/containers/json":
		_, _ = io.WriteString(w, `[{"Id":"aaaa1111aaaa1111aaaa","Names":["/zeta"],"Image":"redis","ImageID":"sha256:2222","State":"exited","Status":"Exited","Created":1700000000,"Ports":[],"NetworkSettings":{"Networks":{}},"Mounts":[]},`+
			`{"Id":"bbbb2222bbbb2222bbbb","Names":["/alpha"],"Labels":{"nexos.managed":"true","nexos.webui":"http:8080"},"Image":"nginx:1","ImageID":"sha256:`+img1+`","State":"running","Status":"Up 1 hour","Created":1700000100,`+
			`"Ports":[{"IP":"0.0.0.0","PrivatePort":80,"PublicPort":8080,"Type":"tcp"}],"NetworkSettings":{"Networks":{"bridge":{"IPAddress":"172.17.0.2"}}},`+
			`"Mounts":[{"Type":"bind","Source":"/srv","Destination":"/usr/share","Mode":"ro","RW":false}]}]`)
	case p == "/images/json":
		_, _ = io.WriteString(w, `[{"Id":"sha256:`+img1+`","RepoTags":["nginx:1"],"Size":100,"Created":1700000000},{"Id":"sha256:`+strings.Repeat("2", 64)+`","RepoTags":["<none>:<none>"],"Size":50,"Created":1700000000}]`)
	case p == "/networks":
		_, _ = io.WriteString(w, `[{"Name":"bridge","Id":"net1234567890abcdef","Driver":"bridge","IPAM":{"Config":[{"Subnet":"172.17.0.0/16","Gateway":"172.17.0.1"}]},"Containers":{"x":{"Name":"web","IPv4Address":"172.17.0.2/16"}}}]`)
	case p == "/volumes":
		_, _ = io.WriteString(w, `{"Volumes":[{"Name":"data","Driver":"local","Mountpoint":"/var/lib/docker/volumes/data/_data","Scope":"local","CreatedAt":"2024-01-01T10:00:00Z"}]}`)
	case p == "/system/df":
		_, _ = io.WriteString(w, `{"Volumes":[{"Name":"data","UsageData":{"Size":4096}}]}`)
	case strings.HasPrefix(p, "/containers/") && strings.HasSuffix(p, "/json"):
		if strings.Contains(p, "/missing/") {
			http.Error(w, `{"message":"No such container"}`, http.StatusNotFound)
			return
		}
		_, _ = io.WriteString(w, inspectJSON)
	case strings.HasSuffix(p, "/logs"):
		w.Header().Set("Content-Type", "application/vnd.docker.multiplexed-stream")
		_, _ = w.Write(frame(1, "2024-01-01T00:00:00Z \x1b[31mhallo\x1b[0m\n"))
		_, _ = w.Write(frame(2, "fehler\n"))
	case strings.HasSuffix(p, "/stats"):
		_, _ = io.WriteString(w, statsJSON)
	default:
		http.NotFound(w, r)
	}
}
