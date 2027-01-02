package appdb

import (
	"context"
	"errors"
	"fmt"
	"regexp"
	"strings"
	"sync"
)

var (
	namePattern     = regexp.MustCompile("^[a-z][a-z0-9_]{0,39}$")
	passwordPattern = regexp.MustCompile("^[A-Z2-7]{52}$")
	provision       sync.Mutex
	ErrCreate       = errors.New("Einrichtung unvollständig. Datenbank und Benutzer prüfen.")
)

type Name struct {
	Engine   string `json:"engine"`
	Database string `json:"database"`
}

func (n Name) Valid() bool {
	if n.Engine != "postgresql" && n.Engine != "mariadb" || !namePattern.MatchString(n.Database) || strings.HasPrefix(n.Database, "pg_") {
		return false
	}
	switch n.Database {
	case "postgres", "template0", "template1", "mysql", "information_schema", "performance_schema", "sys", "nexos":
		return false
	}
	return true
}

func (n Name) User() string { return "nx_" + n.Database }

type CreateRequest struct {
	Name
	Password string `json:"password"`
}

// Only fixed statements with constrained identifiers are accepted. Passwords
// travel on stdin, never as process arguments or in a returned command error.
func Create(ctx context.Context, r CreateRequest) error {
	if !r.Valid() || !passwordPattern.MatchString(r.Password) {
		return ErrCreate
	}
	if !provision.TryLock() {
		return ErrCreate
	}
	defer provision.Unlock()
	name, role := r.Database, r.User()
	db, query := "postgres", fmt.Sprintf("SELECT 1 WHERE NOT EXISTS (SELECT FROM pg_catalog.pg_database WHERE datname='%s') AND NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname='%s');", name, role)
	if r.Engine == "mariadb" {
		db = "mysql"
		query = fmt.Sprintf("SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM information_schema.SCHEMATA WHERE SCHEMA_NAME='%s') AND NOT EXISTS (SELECT 1 FROM mysql.user WHERE User='%s');", name, role)
	}
	check, err := localClient(ctx, r.Engine, db)
	if err != nil {
		return ErrCreate
	}
	check.Stdin = strings.NewReader(query + "\n")
	out, err := check.Output()
	if err != nil || strings.TrimSpace(string(out)) != "1" {
		return ErrCreate
	}
	run := func(db, sql string, args ...string) bool {
		cmd, err := localClient(ctx, r.Engine, db)
		if err != nil {
			return false
		}
		cmd.Args = append(cmd.Args, args...)
		cmd.Stdin = strings.NewReader(sql + "\n")
		return cmd.Run() == nil
	}
	if r.Engine == "postgresql" {
		// The account remains disabled until its database is ready.
		sql := fmt.Sprintf(`CREATE ROLE "%s" NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION;
 CREATE DATABASE "%s";
 REVOKE ALL ON DATABASE "%s" FROM PUBLIC;
 GRANT CONNECT, TEMPORARY, CREATE ON DATABASE "%s" TO "%s";`, role, name, name, name, role)
		if !run("postgres", sql) || !run(name, fmt.Sprintf(`GRANT USAGE,CREATE ON SCHEMA public TO "%s";`, role)) ||
			!run("postgres", r.Password+"\n"+r.Password, "-c", "\\password "+role) ||
			!run("postgres", fmt.Sprintf(`ALTER ROLE "%s" LOGIN;`, role)) {
			return ErrCreate
		}
		return nil
	}
	// MariaDB interprets underscores in database-level GRANTs as wildcards.
	scope := strings.ReplaceAll(name, "_", "\\_")
	sql := fmt.Sprintf("CREATE DATABASE `%s` CHARACTER SET utf8mb4;\nCREATE USER '%s'@'127.0.0.1' IDENTIFIED BY '%s' ACCOUNT LOCK;\nGRANT ALL PRIVILEGES ON `%s`.* TO '%s'@'127.0.0.1';\nALTER USER '%s'@'127.0.0.1' ACCOUNT UNLOCK;", name, role, r.Password, scope, role, role)
	if !run("mysql", sql) {
		return ErrCreate
	}
	return nil
}
