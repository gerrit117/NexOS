package broker

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestRuleGuards(t *testing.T) {
	old, dir := dockerCommand, stopDir
	t.Cleanup(func() { dockerCommand = old; stopDir = dir })
	stopDir = t.TempDir()
	path := filepath.Join(stopDir, "rules.json")
	if e := os.WriteFile(path, []byte(`{"revision":3,"entries":{"app":{"after":{"db":true}}}}`), 0600); e != nil {
		t.Fatal(e)
	}
	if _, e := ruleAction(t.Context(), []byte(`{"save":{"revision":2,"entries":{}}}`)); e == nil {
		t.Fatal("stale")
	}
	state := ""
	dockerCommand = func(ctx context.Context, in string, args ...string) (string, error) {
		if args[len(args)-1] != "db" {
			t.Fatal(args)
		}
		return state, nil
	}
	for _, raw := range []string{`false {"Status":"running"}`, `true {"Status":"exited"}`, `true {"Status":"running"}`, `true {"Status":"running","Health":{"Status":"unhealthy"}}`, `true {"Status":"running","Health":{"Status":"healthy"}}`} {
		state = raw
		e := checkRules(t.Context(), "app", "start", false)
		if (e == nil) != strings.Contains(raw, `"healthy"`) {
			t.Fatal(raw, e)
		}
	}
	if e := os.WriteFile(path, []byte("{"), 0600); e != nil {
		t.Fatal(e)
	}
	if checkRules(t.Context(), "app", "start", false) == nil {
		t.Fatal("corrupt")
	}
}
