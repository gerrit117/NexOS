// Package appdb accesses the local application engines through their Unix sockets.
package appdb

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"os/exec"
	"os/user"
	"strconv"
	"strings"
	"syscall"
	"time"
)

const Socket = "/run/nexos/databases.sock"

type Engine struct {
	Pending   []string `json:"pending,omitempty"`
	Managed   []string `json:"managed,omitempty"`
	ID        string   `json:"id"`
	State     string   `json:"state"`
	Version   string   `json:"version,omitempty"`
	Port      int      `json:"port,omitempty"`
	Databases []string `json:"databases"`
}

const postgresList = `SELECT json_build_object('version',current_setting('server_version'),'port',current_setting('port')::int,'databases',COALESCE(json_agg(datname ORDER BY datname),'[]'::json)) FROM pg_catalog.pg_database WHERE NOT datistemplate AND datname <> 'postgres';`
const mariaList = `SELECT JSON_OBJECT('version',VERSION(),'port',@@port,'databases',COALESCE(JSON_ARRAYAGG(SCHEMA_NAME ORDER BY SCHEMA_NAME),JSON_ARRAY())) FROM information_schema.SCHEMATA WHERE SCHEMA_NAME NOT IN ('information_schema','mysql','performance_schema','sys');`

func localClient(ctx context.Context, id, db string) (*exec.Cmd, error) {
	var cmd *exec.Cmd
	switch id {
	case "postgresql":
		u, err := user.Lookup("postgres")
		if err != nil {
			return nil, err
		}
		uid, e1 := strconv.ParseUint(u.Uid, 10, 32)
		gid, e2 := strconv.ParseUint(u.Gid, 10, 32)
		if e1 != nil || e2 != nil || uid == 0 || gid == 0 {
			return nil, errors.New("postgres account unavailable")
		}
		cmd = exec.CommandContext(ctx, "/usr/bin/psql", "-X", "-qAtw", "-v", "ON_ERROR_STOP=1", "-h", "/run/postgresql", "-p", "5432", "-U", "postgres", "-d", db)
		cmd.SysProcAttr = &syscall.SysProcAttr{Credential: &syscall.Credential{Uid: uint32(uid), Gid: uint32(gid)}}
	case "mariadb":
		cmd = exec.CommandContext(ctx, "/usr/bin/mariadb", "--no-defaults", "--protocol=socket", "--socket=/run/mysqld/mysqld.sock", "--user=root", "--batch", "--skip-column-names", "--raw", "--binary-mode", "--default-character-set=utf8mb4", db)
	default:
		return nil, errors.New("unknown engine")
	}
	cmd.Dir = "/"
	cmd.Env = []string{"LC_ALL=C.UTF-8", "PATH=/usr/bin:/bin", "HOME=/nonexistent", "PGCONNECT_TIMEOUT=2"}
	return cmd, nil
}

func inspect(ctx context.Context, id, binary, db, query string) Engine {
	e := Engine{ID: id, State: "unavailable", Databases: []string{}}
	if _, err := os.Stat(binary); os.IsNotExist(err) {
		e.State = "missing"
		return e
	}
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()
	cmd, err := localClient(ctx, id, db)
	if err != nil {
		return e
	}
	cmd.Stdin = strings.NewReader(query + "\n")
	raw, err := cmd.Output()
	var result Engine
	if err != nil || json.Unmarshal(raw, &result) != nil || result.Version == "" || result.Databases == nil {
		return e
	}
	result.ID = id
	result.State = "online"
	return result
}

func Inventory(ctx context.Context) []Engine {
	return []Engine{
		inspect(ctx, "postgresql", "/usr/bin/pg_lsclusters", "postgres", postgresList),
		inspect(ctx, "mariadb", "/usr/sbin/mariadbd", "mysql", mariaList),
	}
}
