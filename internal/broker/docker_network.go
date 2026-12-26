package broker

import (
	"context"
	"encoding/json"
	"errors"
	"github.com/gerrit117/nexos/internal/dockerinstall"
)

type networkInfo struct {
	ID, Name, Scope, Driver string
	Labels                  map[string]string
	Containers              map[string]json.RawMessage
	Internal                bool
}

func checkedNetwork(ctx context.Context, name string) (networkInfo, error) {
	var n networkInfo
	raw, err := dockerCommand(ctx, "", "network", "inspect", "--format", "{{json .}}", name)
	if err != nil || json.Unmarshal([]byte(raw), &n) != nil || n.Name != name || !idPattern.MatchString(n.ID) || n.Scope != "local" || n.Driver != "bridge" || n.Internal || n.Labels["nexos.network"] != "true" {
		return n, errors.New("Das NexOS-Netzwerk ist nicht verfügbar.")
	}
	return n, nil
}
func networkAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q dockerinstall.NetworkRequest
	if json.Unmarshal(raw, &q) != nil || !q.Valid() {
		return nil, errors.New("Ungültiges Netzwerk.")
	}
	if q.Action == "create" {
		if _, err := dockerCommand(ctx, "", "network", "create", "--driver", "bridge", "--label", "nexos.network=true", q.Name); err != nil {
			return nil, errors.New("Netzwerk konnte nicht erstellt werden. Namen und verfügbare Subnetze prüfen.")
		}
		return true, nil
	}
	n, err := checkedNetwork(ctx, q.Name)
	if err != nil || n.ID != q.ID || len(n.Containers) != 0 {
		return nil, errors.New("Das Netzwerk ist belegt oder wurde geändert.")
	}
	// Auch gestoppte Container und Sicherungen können das Netzwerk noch benötigen.
	ids, err := dockerCommand(ctx, "", "ps", "-aq", "--filter", "network="+n.ID)
	if err != nil || ids != "" {
		return nil, errors.New("Das Netzwerk wird noch verwendet oder lässt sich nicht prüfen.")
	}
	if _, err = dockerCommand(ctx, "", "network", "rm", n.ID); err != nil {
		return nil, errors.New("Netzwerk konnte nicht entfernt werden.")
	}
	return true, nil
}
