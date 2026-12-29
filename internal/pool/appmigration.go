package pool

import (
	"path"

	di "github.com/gerrit117/nexos/internal/dockerinstall"
)

// AppMigration describes the source. It is never executed as a Docker request.
type AppMigration struct {
	Version      int              `json:"version"`
	Reference    string           `json:"reference"`
	Local        bool             `json:"local"`
	Running      bool             `json:"running"`
	Network      string           `json:"network"`
	Restart      string           `json:"restart"`
	ManagedStart bool             `json:"managedStart"`
	WebUI        string           `json:"webUI,omitempty"`
	CPUs         float64          `json:"cpus"`
	Memory       int              `json:"memory"`
	Ports        []di.Port        `json:"ports"`
	Keys         []string         `json:"keys"`
	Storage      []MigrationMount `json:"storage"`
	Rule         *di.Rule         `json:"rule,omitempty"`
}

type MigrationMount struct {
	di.Mount
	Purpose  string `json:"purpose"`
	Included bool   `json:"included"`
}

func migrationInfo(src DockerDirectory, p di.Plan, running bool, rule *di.Rule) *AppMigration {
	// Older manifests include a local container ID. Never propagate it or any variable values.
	p.Replace = ""
	p.StartRule = nil
	m := &AppMigration{Version: 1, Reference: p.Repo + "@" + p.Digest, Running: running, Network: p.Network, Restart: p.Restart, ManagedStart: p.ManagedStart, WebUI: p.WebUI, CPUs: p.CPUs, Memory: p.Memory, Ports: p.Ports, Keys: []string{}, Rule: rule}
	for i, v := range p.Env {
		if v.Value != "" {
			return nil
		}
		m.Keys = append(m.Keys, v.Key)
		p.Env[i].Keep = false
	}
	if p.Validate() != nil {
		return nil
	}
	if rule != nil {
		if _, e := (di.Rules{Entries: map[string]di.Rule{p.Name: *rule}}).Order([]string{p.Name}); e != nil {
			return nil
		}
	}
	covered := false
	for _, v := range p.Mounts {
		item := MigrationMount{Mount: v, Purpose: v.Type}
		if v.Type == "share" && v.Source == src.ID && v.Subpath == path.Join(src.Path, p.Name) {
			item.Purpose = "appdata"
			item.Included = true
			covered = true
		}
		m.Storage = append(m.Storage, item)
	}
	if !covered {
		return nil
	}
	return m
}
