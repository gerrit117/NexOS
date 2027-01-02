package broker

import (
	"encoding/json"
	"testing"
)

func TestDatabaseBoundaries(t *testing.T) {
	a := DatabaseActions()["databases.list"]
	if a.Perm != adminOnly {
		t.Fatal(a.Perm)
	}
	if _, err := a.Run(t.Context(), json.RawMessage(`{"sql":"SELECT 1"}`)); err == nil {
		t.Fatal("unexpected parameters")
	}
	for _, other := range []map[string]Action{DefaultActions("test"), ManageActions(), StorageActions()} {
		if _, ok := other["databases.list"]; ok {
			t.Fatal("wrong socket")
		}
	}
}
