package api

import (
	"encoding/json"
	"fmt"
	"net"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/gerrit117/nexos/internal/brokerclient"
	di "github.com/gerrit117/nexos/internal/dockerinstall"
	"github.com/gerrit117/nexos/internal/jobs"
)

func TestDockerGroupJob(t *testing.T) {
	e, admin, reg, dir, prefix := pluginEnvFull(t)
	folder := filepath.Join(dir, "docker")
	if err := os.Mkdir(folder, 0755); err != nil {
		t.Fatal(err)
	}
	manifest := fmt.Sprintf(`{"name":"docker","title":"Docker","version":"1.0.0","apiVersion":1,"permissions":[{"id":"docker.read","title":"Lesen"},{"id":"docker.admin","title":"Verwalten"}],"socket":%q}`, prefix+"docker.sock")
	if err := os.WriteFile(filepath.Join(folder, "manifest.json"), []byte(manifest), 0644); err != nil {
		t.Fatal(err)
	}
	if err := reg.Scan(t.Context()); err != nil {
		t.Fatal(err)
	}
	sock := prefix + "group.sock"
	ln, err := net.Listen("unix", sock)
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	calls := make(chan string, 10)
	go func() {
		for {
			conn, err := ln.Accept()
			if err != nil {
				return
			}
			var req struct {
				Action string
				Params di.Command
			}
			if json.NewDecoder(conn).Decode(&req) != nil {
				conn.Close()
				return
			}
			switch req.Action {
			case "docker.managed":
				fmt.Fprintf(conn, `{"ok":true,"result":[{"id":%q,"name":"db","state":"exited"}]}`, strings.Repeat("b", 64))
			case "docker.rules":
				fmt.Fprint(conn, `{"ok":true,"result":{"revision":1,"entries":{"app":{"after":{"db":true}}}}}`)
			case "docker.lifecycle":
				calls <- req.Params.Action + " " + req.Params.Name
				if req.Params.Name == "app" {
					fmt.Fprint(conn, `{"ok":false,"error":"Testfehler"}`)
				} else {
					fmt.Fprint(conn, `{"ok":true}`)
				}
			}
			conn.Close()
		}
	}()
	runner := jobs.New(e.store, nil, 1)
	defer runner.Close()
	s := New(Config{Store: e.store, Jobs: runner, Plugins: reg, Broker: &brokerclient.Client{Socket: sock}})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	g := di.Group{Revision: 1, Action: "start"}
	for i, n := range []string{"app", "db", "other"} {
		g.Members = append(g.Members, di.Command{Action: "start", Name: n, State: "exited", ID: strings.Repeat(string(rune('a'+i)), 64)})
	}
	code, data, _ := e.do("POST", "/api/v1/system/docker/group", admin, g)
	if code != 202 {
		t.Fatal(code, data)
	}
	id := int64(data["id"].(float64))
	for i := 0; i < 100; i++ {
		j, err := e.store.JobByID(t.Context(), id)
		if err != nil {
			t.Fatal(err)
		}
		if j.State == "failed" {
			if len(calls) != 3 || <-calls != "start db" || <-calls != "start app" || <-calls != "start other" || !strings.Contains(j.Message, "2 von 3") || !strings.Contains(j.Error, "app") {
				t.Fatal(j)
			}
			exerciseTimers(t, s, e, admin, calls)
			return
		}
		time.Sleep(20 * time.Millisecond)
	}
	t.Fatal("job incomplete")
}
