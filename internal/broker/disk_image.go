package broker

import (
	"context"
	"encoding/json"
	"errors"
	"sync"

	"github.com/gerrit117/nexos/internal/pool"
)

var imageRun struct {
	sync.Mutex
	token   string
	percent int
	phase   string
	stop    context.CancelFunc
}

func imageBackup(ctx context.Context, raw json.RawMessage) (any, error) {
	defer clear(raw)
	var q pool.DiskImage
	defer func() { clear(q.Password) }()
	if json.Unmarshal(raw, &q) != nil || !q.Valid() || len(q.Token) != 32 {
		return nil, errors.New("Laufwerksauswahl ungültig.")
	}
	imageRun.Lock()
	if imageRun.stop != nil {
		imageRun.Unlock()
		return nil, errors.New("Ein Laufwerksabbild läuft bereits.")
	}
	ctx, cancel := context.WithCancel(ctx)
	imageRun.token = q.Token
	imageRun.stop = cancel
	imageRun.percent = 0
	imageRun.phase = ""
	imageRun.Unlock()
	defer func() {
		cancel()
		imageRun.Lock()
		imageRun.stop = nil
		imageRun.token = ""
		imageRun.Unlock()
	}()
	return pool.CreateImage(ctx, q, func(percent int, phase string) {
		imageRun.Lock()
		imageRun.percent = percent
		imageRun.phase = phase
		imageRun.Unlock()
	})
}
func imageControl(_ context.Context, raw json.RawMessage) (any, error) {
	var q struct {
		Token  string
		Cancel bool
	}
	if json.Unmarshal(raw, &q) != nil || len(q.Token) != 32 {
		return nil, errors.New("Auftragskennung ungültig.")
	}
	imageRun.Lock()
	defer imageRun.Unlock()
	if q.Token != imageRun.token || imageRun.stop == nil {
		return nil, errors.New("Kein aktives Abbild.")
	}
	if q.Cancel {
		imageRun.stop()
	}
	return map[string]any{"percent": imageRun.percent, "phase": imageRun.phase}, nil
}
