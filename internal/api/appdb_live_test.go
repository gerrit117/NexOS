//go:build linux && nexos_db_live

// Run only on a dedicated test VM. See ADR 0041.
package api

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"github.com/gerrit117/nexos/internal/appdb"
	"github.com/gerrit117/nexos/internal/backup"
	"github.com/gerrit117/nexos/internal/broker"
	"github.com/gerrit117/nexos/internal/brokerclient"
	"github.com/gerrit117/nexos/internal/rbac"
	"github.com/gerrit117/nexos/internal/secret"
	"net"
	"net/http/httptest"
	"os"
	"os/exec"
	"strings"
	"syscall"
	"testing"
	"time"
)

func TestAppDBLive(t *testing.T) {
	if os.Getenv("NX_LIVE") != "1" {
		t.Skip()
	}
	if os.Geteuid() != 0 {
		t.Fatal("requires isolated test VM")
	}
	self, err := os.Readlink("/proc/self/ns/mnt")
	initNS, errInit := os.Readlink("/proc/1/ns/mnt")
	if err != nil || errInit != nil || self == initNS {
		t.Fatal("requires private mount namespace")
	}
	var fs syscall.Statfs_t
	if syscall.Statfs("/run/nexos", &fs) != nil || fs.Type != 0x01021994 {
		t.Fatal("missing temporary socket directory")
	}
	if entries, err := os.ReadDir("/run/nexos"); err != nil || len(entries) != 0 {
		t.Fatal("socket directory must be empty")
	}
	l, err := net.Listen("unix", appdb.Socket)
	if err != nil {
		t.Fatal(err)
	}
	defer l.Close()
	e, runner, _ := jobsEnv(t)
	key := make([]byte, 32)
	rand.Read(key)
	box, _ := secret.New(key)
	s := New(Config{Store: e.store, Jobs: runner, Box: box, Broker: &brokerclient.Client{}})
	admin, _ := e.store.UserByName(t.Context(), "admin")
	u := &rbac.Subject{UserID: admin.ID, IsAdmin: true, Username: admin.Username}
	go func() {
		for {
			c, err := l.Accept()
			if err != nil {
				return
			}
			var q broker.Request
			if json.NewDecoder(c).Decode(&q) != nil {
				c.Close()
				continue
			}
			a, known := broker.DatabaseActions()[q.Action]
			if !known {
				c.Close()
				continue
			}
			result, err := a.Run(context.Background(), q.Params)
			json.NewEncoder(c).Encode(map[string]any{"ok": err == nil, "result": result})
			c.Close()
		}
	}()
	nonce := make([]byte, 12)
	rand.Read(nonce)
	base := "test" + hex.EncodeToString(nonce)
	for _, engine := range []string{"postgresql", "mariadb"} {
		t.Run(engine, func(t *testing.T) {
			cleanup := func(db string) {
				t.Cleanup(func() {
					if engine == "postgresql" {
						if err := exec.Command("runuser", "-u", "postgres", "--", "dropdb", "--if-exists", db).Run(); err != nil {
							t.Error(err)
						}
						if err := exec.Command("runuser", "-u", "postgres", "--", "psql", "-X", "-c", "DROP ROLE IF EXISTS nx_"+db).Run(); err != nil {
							t.Error(err)
						}
					} else {
						if err := exec.Command("mariadb", "--no-defaults", "-e", "DROP DATABASE IF EXISTS "+db+"; DROP USER IF EXISTS 'nx_"+db+"'@'127.0.0.1';").Run(); err != nil {
							t.Error(err)
						}
					}
				})
			}
			name := base + "_a"
			other := base + "xa"
			var appPassword string
			role := "nx_" + name
			for _, db := range []string{name, other} {
				n := appdb.Name{Engine: engine, Database: db}
				data, _ := json.Marshal(n)
				call := func(access bool, status int) *httptest.ResponseRecorder {
					r := httptest.NewRequest("POST", "https://localhost/api/v1/databases", strings.NewReader(string(data)))
					w := httptest.NewRecorder()
					if access {
						s.databaseAccess(w, r, u)
					} else {
						s.createDatabase(w, r, u)
					}
					if w.Code != status {
						t.Fatal(db, "status", w.Code)
					}
					return w
				}
				w := call(false, 201)
				cleanup(db)
				if strings.Contains(w.Body.String(), "password") {
					t.Fatal("secret in create response")
				}
				call(false, 409)
				access := call(true, 200)
				var a struct{ User, Password string }
				if json.Unmarshal(access.Body.Bytes(), &a) != nil || len(a.Password) != 52 {
					t.Fatal("access")
				}
				sealed, err := e.store.AppDBAccess(t.Context(), engine, db)
				if err != nil || strings.Contains(sealed, a.Password) {
					t.Fatal("secret")
				}
				if db == name {
					appPassword = a.Password
				}
			}
			run := func(db, sql string) bool {
				var cmd *exec.Cmd
				if engine == "postgresql" {
					cmd = exec.Command("psql", "-X", "-w", "-h", "127.0.0.1", "-U", role, "-d", db, "-v", "ON_ERROR_STOP=1", "-c", sql)
					cmd.Env = []string{"PGPASSWORD=" + appPassword}
				} else {
					cmd = exec.Command("mariadb", "--no-defaults", "-h", "127.0.0.1", "-u", role, db, "-e", sql)
					cmd.Env = []string{"MYSQL_PWD=" + appPassword}
				}
				return cmd.Run() == nil
			}
			if !run(name, "CREATE TABLE sample(id integer); INSERT INTO sample VALUES(42);") {
				t.Fatal("own write")
			}
			waitConnections := func(count int) {
				t.Helper()
				deadline := time.Now().Add(4 * time.Second)
				for {
					for _, inventory := range appdb.Inventory(t.Context()) {
						if inventory.ID == engine {
							usage, ok := inventory.Usage[name]
							if ok && usage.Bytes > 0 && usage.Connections == count {
								t.Log("database usage OK", usage.Bytes, count)
								return
							}
						}
					}
					if time.Now().After(deadline) {
						t.Fatal("expected connections", count)
					}
					time.Sleep(100 * time.Millisecond)
				}
			}
			waitConnections(0)
			func() {
				cmd := exec.CommandContext(t.Context(), "psql", "-X", "-w", "-h", "127.0.0.1", "-U", role, "-d", name)
				cmd.Env = []string{"PGPASSWORD=" + appPassword}
				if engine == "mariadb" {
					cmd = exec.CommandContext(t.Context(), "mariadb", "--no-defaults", "-h", "127.0.0.1", "-u", role, name)
					cmd.Env = []string{"MYSQL_PWD=" + appPassword}
				}
				in, err := cmd.StdinPipe()
				if err != nil {
					t.Fatal(err)
				}
				if err = cmd.Start(); err != nil {
					t.Fatal(err)
				}
				defer func() {
					in.Close()
					if err := cmd.Wait(); err != nil {
						t.Error(err)
					}
				}()
				if _, err = in.Write([]byte("SELECT 1;\n")); err != nil {
					t.Fatal(err)
				}
				waitConnections(1)
			}()
			waitConnections(0)
			if run(other, "CREATE TABLE sample(id integer);") {
				t.Fatal("cross write")
			}
			if run(name, "SELECT * FROM mysql.user") || run(name, "SELECT * FROM pg_authid") {
				t.Fatal("global access")
			}
			root := t.TempDir()
			if os.Mkdir(root+"/target", 0700) != nil || os.WriteFile(root+"/target/.nexos-target", nil, 0600) != nil {
				t.Fatal("target")
			}
			ctx := t.Context()
			source := appdb.Name{Engine: engine, Database: name}
			destination := appdb.Name{Engine: engine, Database: base + "_copy"}
			readLogin := func() (string, string) {
				sealed, err := e.store.AppDBAccess(ctx, engine, name)
				if err != nil {
					t.Fatal(err)
				}
				pass, err := box.Open(sealed, appPurpose(source))
				if err != nil {
					t.Fatal(err)
				}
				return sealed, string(pass)
			}
			verify := func(status int, expected int) {
				data, _ := json.Marshal(source)
				rec := httptest.NewRecorder()
				s.databaseCheck(rec, httptest.NewRequest("POST", "https://localhost/", strings.NewReader(string(data))), u)
				if rec.Code != status || strings.Contains(rec.Body.String(), "password") {
					t.Fatal("check status", rec.Code)
				}
				pending, err := e.store.PendingAppPasswords(ctx, engine)
				if err != nil || len(pending) != expected {
					t.Fatal("pending mismatch")
				}
			}
			verify(204, 0)
			_, first := readLogin()
			if !s.rotateDatabasePassword(ctx, source) {
				t.Fatal("change failed")
			}
			current, second := readLogin()
			if first == second || appdb.Login(ctx, source, first) || !appdb.Login(ctx, source, second) {
				t.Fatal("change verification")
			}
			third := newAppPassword()
			enc, err := box.Seal([]byte(third), appPurpose(source))
			if err != nil {
				t.Fatal(err)
			}
			if got, err := e.store.StageAppPassword(ctx, engine, name, current, enc); err != nil || got != enc {
				t.Fatal("stage")
			}
			if !appdb.ChangePassword(ctx, source, second, third) {
				t.Fatal("server change")
			}
			verify(409, 1)
			if !s.rotateDatabasePassword(ctx, source) {
				t.Fatal("resume")
			}
			verify(204, 0)
			t.Log("login API and pending indicator OK")
			_, final := readLogin()
			if final != third || appdb.Login(ctx, source, second) || !appdb.Login(ctx, source, final) {
				t.Fatal("resume verification")
			}
			t.Log("password changed, old login rejected, interrupted confirmation recovered")
			pw := rand.Text()
			report := func(n int, s string) { t.Log(n, s) }
			s.cfg.Backup = &backup.Service{Targets: root, State: root, Data: root}
			body, _ := json.Marshal(map[string]string{"engine": engine, "database": name, "target": "target", "clock": "03:00", "password": pw})
			rec := httptest.NewRecorder()
			s.saveDatabasePlan(rec, httptest.NewRequest("PUT", "https://localhost/", strings.NewReader(string(body))), u)
			if rec.Code != 204 {
				t.Fatal(rec.Code)
			}
			plans, err := e.store.DBPlans(ctx)
			if err != nil || len(plans) != 1 {
				t.Fatal(err)
			}
			plan := plans[0]
			if strings.Contains(plan.Sealed, pw) {
				t.Fatal("plaintext")
			}
			now := time.Unix(plan.Next, 0)
			s.runDBPlans(ctx, now.Add(-time.Minute))
			s.runDBPlans(ctx, now)
			s.runDBPlans(ctx, now)
			plans, err = e.store.DBPlans(ctx)
			if err != nil || len(plans) != 1 || plans[0].Last == 0 || plans[0].Next <= plan.Next {
				t.Fatal("next")
			}
			deadline := time.Now().Add(60 * time.Second)
			for {
				j, err := e.store.JobByID(ctx, plans[0].Last)
				if err != nil || j.State == "failed" || time.Now().After(deadline) {
					t.Fatal("job", err, j.State)
				}
				if j.State == "done" {
					break
				}
				time.Sleep(100 * time.Millisecond)
			}
			checkWarning := func(count int) {
				findings, err := s.dbPlanFindings(ctx)
				if err != nil || len(findings) != count {
					t.Fatal("warning", err, len(findings))
				}
			}
			checkWarning(0)
			if err = os.Rename(root+"/target", root+"/missing"); err != nil {
				t.Fatal(err)
			}
			checkWarning(1)
			if err = os.Rename(root+"/missing", root+"/target"); err != nil {
				t.Fatal(err)
			}
			checkWarning(0)
			t.Log("target missing and returned OK")
			if err = e.store.SaveDBPlan(ctx, plans[0], true); err != nil {
				t.Fatal(err)
			}
			t.Log("Daily schedule ran once, next date advanced, schedule removed")
			found := appdb.Archives(root, "target", box)
			if len(found) != 1 {
				t.Fatal("archives")
			}
			create := func() (string, error) {
				pw, err := s.provisionDatabase(ctx, destination, u)
				if err == nil {
					cleanup(destination.Database)
				}
				return pw, err
			}
			if err := appdb.Restore(ctx, root, "target", found[0].ID, rand.Text(), source, destination, box, func() (string, error) { t.Fatal("created before checking password"); return "", nil }, report); err == nil {
				t.Fatal("wrong password")
			}
			if err := appdb.Restore(ctx, root, "target", found[0].ID, pw, source, destination, box, create, report); err != nil {
				t.Fatal(err)
			}
			for _, db := range []string{name, destination.Database} {
				var cmd *exec.Cmd
				if engine == "postgresql" {
					cmd = exec.Command("runuser", "-u", "postgres", "--", "psql", "-XAt", "-d", db, "-c", "SELECT id FROM sample")
				} else {
					cmd = exec.Command("mariadb", "--no-defaults", "-NB", db, "-e", "SELECT id FROM sample")
				}
				b, err := cmd.Output()
				if err != nil || strings.TrimSpace(string(b)) != "42" {
					t.Fatal("value")
				}
			}
			t.Log("two databases, encrypted credential, duplicate rejected, own write, cross access denied")
		})
	}
}
