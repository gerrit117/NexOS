package broker

import (
	"context"
	"encoding/json"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/rbac"
)

func TestServiceRestart(t *testing.T) {
	var got []string
	orig := runSystemctl
	runSystemctl = func(_ context.Context, args ...string) error { got = args; return nil }
	t.Cleanup(func() { runSystemctl = orig })

	a := DefaultActions("t")["service.restart"]
	if a.Perm != rbac.SystemServicesManage {
		t.Fatalf("falsches recht: %q", a.Perm)
	}
	if _, err := a.Run(t.Context(), json.RawMessage(`{"unit":"nexos-web.service"}`)); err != nil {
		t.Fatal(err)
	}
	if strings.Join(got, " ") != "restart --no-block -- nexos-web.service" {
		t.Fatalf("aufruf: %v", got)
	}

	for _, p := range []string{
		`{"unit":"ssh.service"}`,
		`{"unit":"nexos-web.service","x":1}`,
		`{"unit":"nexos-web.service"}{}`,
		`{}`,
		``,
		`["nexos-web.service"]`,
	} {
		got = nil
		if _, err := a.Run(t.Context(), json.RawMessage(p)); err == nil {
			t.Errorf("%s: nicht abgelehnt", p)
		}
		if got != nil {
			t.Errorf("%s: systemctl trotzdem aufgerufen", p)
		}
	}
}
