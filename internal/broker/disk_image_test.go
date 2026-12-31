package broker

import (
	"context"
	"encoding/json"
	"testing"
)

func TestImageCancel(t *testing.T) {
	actions := ManageActions()
	for _, key := range []string{"storage.image", "storage.imagecontrol"} {
		if actions[key].Perm != adminOnly {
			t.Fatal(key)
		}
		if _, err := actions[key].Run(t.Context(), json.RawMessage("{}")); err == nil {
			t.Fatal("empty request")
		}
	}
	ctx, stop := context.WithCancel(t.Context())
	defer stop()
	imageRun.Lock()
	imageRun.stop = stop
	imageRun.token = "01234567890123456789012345678901"
	imageRun.Unlock()
	defer func() { imageRun.Lock(); imageRun.stop = nil; imageRun.token = ""; imageRun.Unlock() }()
	if _, err := imageControl(ctx, json.RawMessage(`{"token":"01234567890123456789012345678900","cancel":true}`)); err == nil || ctx.Err() != nil {
		t.Fatal("wrong job")
	}
	if _, err := imageControl(ctx, json.RawMessage(`{"token":"01234567890123456789012345678901","cancel":true}`)); err != nil || ctx.Err() == nil {
		t.Fatal("cancel")
	}
}
