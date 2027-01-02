package appdb

import (
	"context"
	"os/exec"
	"strings"
)

// Use the app's own login. No privileged SQL connection is needed.
func loginCommand(ctx context.Context, n Name, password string) *exec.Cmd {
	if n.Engine == "mariadb" {
		cmd := tool(ctx, n, password, true)
		cmd.Args = append(cmd.Args[:len(cmd.Args)-1], "-NB", n.Database)
		return cmd
	}
	cmd := exec.CommandContext(ctx, "/usr/bin/psql", "-XAtw", "-v", "ON_ERROR_STOP=1", "-h", "127.0.0.1", "-p", "5432", "-U", n.User(), "-d", n.Database)
	cmd.Env = []string{"LC_ALL=C.UTF-8", "PATH=/usr/bin:/bin", "HOME=/nonexistent", "PGPASSWORD=" + password}
	cmd.Dir = "/"
	return cmd
}

func Login(ctx context.Context, n Name, password string) bool {
	if !n.Valid() || !passwordPattern.MatchString(password) {
		return false
	}
	cmd := loginCommand(ctx, n, password)
	cmd.Stdin = strings.NewReader("SELECT current_user;\n")
	expected := n.User()
	if n.Engine == "mariadb" {
		cmd.Stdin = strings.NewReader("SELECT CURRENT_USER();\n")
		expected += "@127.0.0.1"
	}
	b, err := cmd.Output()
	return err == nil && strings.TrimSpace(string(b)) == expected
}

func ChangePassword(ctx context.Context, n Name, old, next string) bool {
	if !n.Valid() || !passwordPattern.MatchString(old) || !passwordPattern.MatchString(next) || next == old {
		return false
	}
	cmd := loginCommand(ctx, n, old)
	if n.Engine == "postgresql" {
		cmd.Args = append(cmd.Args, "-c", "\\password")
		cmd.Stdin = strings.NewReader(next + "\n" + next + "\n")
	} else {
		cmd.Stdin = strings.NewReader("SET PASSWORD = PASSWORD('" + next + "');\n")
	}
	return cmd.Run() == nil
}
