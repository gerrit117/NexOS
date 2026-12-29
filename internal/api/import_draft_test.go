package api

import (
	"encoding/json"
	"github.com/gerrit117/nexos/internal/storage"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestDraftMatches(t *testing.T) {
	d := importDraft{Source: "unraid", Identities: []string{"one"}, Unraid: &storage.UnraidPool{Name: "archive", Type: "luks:zfs", Profile: "single", Width: 1, Groups: 1, IDs: []string{"model_demo"}}}
	inv := storage.Inventory{Disks: []storage.Device{{Serial: "demo", Kname: "sdb"}}, Candidates: []storage.Candidate{{Device: "sdb1", Disk: "sdb", Identity: "one", UUID: "00000000-0000-4000-8000-000000000001", Layer: "LUKS"}}}
	if !d.matches(inv) {
		t.Fatal("valid selection")
	}
	inv.Candidates[0].Device = "sdc1"
	inv.Candidates[0].Disk = "sdc"
	inv.Disks[0].Kname = "sdc"
	if !d.matches(inv) {
		t.Fatal("renumbered")
	}
	inv.Disks[0].Serial = "other"
	if d.matches(inv) {
		t.Fatal("serial changed")
	}
	d.Unraid = nil
	inv.Candidates[0].Blocked = "occupied"
	if d.matches(inv) {
		t.Fatal("occupied")
	}
	inv.Candidates[0].Blocked = ""
	inv.Candidates = append(inv.Candidates, inv.Candidates[0])
	if d.matches(inv) {
		t.Fatal("ambiguous")
	}
}
func TestDraftAPI(t *testing.T) {
	e := newEnv(t)
	user := e.setupAdmin()
	path := "/api/v1/storage/import-draft"
	request := func(method, body string, want int) {
		req := httptest.NewRequest(method, "https://localhost"+path, strings.NewReader(body))
		req.AddCookie(&http.Cookie{Name: sessionCookie, Value: user})
		req.Header.Set("Content-Type", "application/json")
		w := httptest.NewRecorder()
		e.srv.Config.Handler.ServeHTTP(w, req)
		if w.Code != want {
			t.Fatal(w.Code, w.Body.String())
		}
		if want == 200 && !json.Valid(w.Body.Bytes()) {
			t.Fatal("invalid JSON")
		}
	}
	request("GET", "", 200)
	request("PUT", `{"revision":0,"draft":{"key":"invalid"}}`, 400)
	request("PUT", `{"revision":0}`, 400)
	request("PUT", `{"revision":0,"clear":true}`, 200)
	request("PUT", `{"revision":0,"clear":true}`, 409)
	if code, _, _ := e.do("GET", path, user, nil); code != 403 {
		t.Fatal(code)
	}
}
