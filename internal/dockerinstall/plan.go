// Package dockerinstall beschreibt ausschließlich die im Assistenten erlaubten Optionen.
package dockerinstall

import (
	"errors"
	"fmt"
	"path"
	"regexp"
	"strconv"
	"strings"
)

const Shares = "/srv/nexos-volumes/"

var shareID = regexp.MustCompile("^[1-9][0-9]{0,19}$")

const Root = "/nexdata/appdata/"

var (
	repoRE   = regexp.MustCompile(`^[a-z0-9]+(?:[._-][a-z0-9]+)*/[a-z0-9]+(?:(?:[._]|__|-+)[a-z0-9]+)*$`)
	tagRE    = regexp.MustCompile(`^[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,127}$`)
	nameRE   = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,62}$`)
	envRE    = regexp.MustCompile(`^[a-zA-Z_][a-zA-Z0-9_]*$`)
	digestRE = regexp.MustCompile(`^sha256:[0-9a-f]{64}$`)
	targetRE = regexp.MustCompile(`^/[a-zA-Z0-9_. /-]{1,240}$`)
)

type Port struct {
	Host      int    `json:"host"`
	Container int    `json:"container"`
	Protocol  string `json:"protocol"`
	IP        string `json:"ip"`
}
type Mount struct {
	Subpath  string `json:"subpath,omitempty"`
	Type     string `json:"type"`
	Source   string `json:"source"`
	Target   string `json:"target"`
	ReadOnly bool   `json:"readOnly"`
}
type Variable struct {
	Keep  bool   `json:"keep,omitempty"`
	Key   string `json:"key"`
	Value string `json:"value"`
}
type Plan struct {
	ManagedStart bool       `json:"managedStart,omitempty"`
	StartRule    *Rule      `json:"startRule,omitempty"`
	WebUI        string     `json:"webUI,omitempty"`
	Replace      string     `json:"replace,omitempty"`
	Repo         string     `json:"repo"`
	Tag          string     `json:"tag"`
	Digest       string     `json:"digest"`
	Name         string     `json:"name"`
	Env          []Variable `json:"env"`
	Ports        []Port     `json:"ports"`
	Mounts       []Mount    `json:"mounts"`
	Network      string     `json:"network"`
	Restart      string     `json:"restart"`
	CPUs         float64    `json:"cpus"`
	Memory       int        `json:"memory"`
}

func ValidFolder(s string) bool {
	if len(s) > 240 || strings.Count(s, "/") > 7 {
		return false
	}
	for _, part := range strings.Split(s, "/") {
		if !nameRE.MatchString(part) {
			return false
		}
	}
	return true
}
func ValidRepo(s string) bool {
	return len(s) <= 200 && repoRE.MatchString(s) && !strings.Contains(strings.SplitN(s, "/", 2)[0], ".")
}
func ValidTag(s string) bool    { return tagRE.MatchString(s) }
func ValidDigest(s string) bool { return digestRE.MatchString(s) }
func (p Plan) Image() string    { return "docker.io/" + p.Repo + ":" + p.Tag }
func (p Plan) Validate() error {
	if !ValidRepo(p.Repo) || !ValidTag(p.Tag) || !ValidDigest(p.Digest) {
		return errors.New("Bitte ein geprüftes Docker-Hub-Image wählen.")
	}
	if p.Replace != "" && !ValidDigest("sha256:"+p.Replace) {
		return errors.New("Ungültige Container-ID.")
	}
	if strings.HasPrefix(p.Name, "nx-backup-") || strings.HasPrefix(p.Name, "nx-stage-") {
		return errors.New("Reservierter Containername.")
	}
	if !nameRE.MatchString(p.Name) {
		return errors.New("Ungültiger Containername. Erlaubt sind bis zu 63 Zeichen, beginnend mit Buchstabe oder Ziffer.")
	}
	if p.Network != "bridge" && p.Network != "none" && !CustomNetwork(p.Network) {
		return errors.New("Unzulässiges Netzwerk.")
	}
	if p.Network == "none" && len(p.Ports) > 0 {
		return errors.New("Ohne Netzwerk sind keine Portbindungen möglich.")
	}
	if p.ManagedStart && p.Restart != "always" && p.Restart != "unless-stopped" {
		return errors.New("NexOS-Autostart braucht eine automatische Neustartregel.")
	}
	if p.StartRule != nil {
		if p.Replace != "" || len(p.StartRule.After) == 0 {
			return errors.New("Startregel nur für neue Container.")
		}
		if err := (Rules{Entries: map[string]Rule{p.Name: *p.StartRule}}).Validate(); err != nil {
			return err
		}
		if (p.Restart == "always" || p.Restart == "unless-stopped") && !p.ManagedStart {
			return errors.New("Startregel benötigt NexOS-Autostart.")
		}
	}
	switch p.Restart {
	case "no", "unless-stopped", "always", "on-failure":
	default:
		return errors.New("Ungültige Neustartrichtlinie.")
	}
	if p.CPUs < 0 || p.CPUs > 128 || p.CPUs > 0 && p.CPUs < 0.1 || p.Memory < 0 || p.Memory > 1048576 || p.Memory > 0 && p.Memory < 16 {
		return errors.New("CPU- oder Speichergrenze ungültig.")
	}
	if len(p.Env) > 128 || len(p.Mounts) > 32 || len(p.Ports) > 64 {
		return errors.New("Zu viele Einträge.")
	}
	seen := map[string]bool{}
	for _, v := range p.Env {
		if v.Keep && (p.Replace == "" || v.Value != "") || len(v.Key) > 128 || !envRE.MatchString(v.Key) || seen[v.Key] || strings.ContainsAny(v.Value, "\r\n\x00") {
			return errors.New("Variablen brauchen eindeutige Namen und einzeilige Werte.")
		}
		seen[v.Key] = true
	}
	for _, v := range p.Ports {
		key := fmt.Sprintf("%d/%s", v.Host, v.Protocol)
		if v.Host < 1024 || v.Host > 65535 || v.Container < 1 || v.Container > 65535 || seen[key] || (v.Protocol != "tcp" && v.Protocol != "udp") || (v.IP != "127.0.0.1" && v.IP != "0.0.0.0") {
			return errors.New("Portbindung ungültig oder doppelt. Host-Ports von 1024 bis 65535 verwenden.")
		}
		seen[key] = true
	}
	if p.WebUI != "" && p.WebUI != "none" {
		scheme, host, ok := strings.Cut(p.WebUI, ":")
		n, e := strconv.Atoi(host)
		if !ok || e != nil || strconv.Itoa(n) != host || (scheme != "http" && scheme != "https") || !seen[host+"/tcp"] {
			return errors.New("WebUI benötigt einen veröffentlichten TCP-Port.")
		}
	}
	for _, v := range p.Mounts {
		if v.Subpath != "" {
			if v.Type != "share" || len(v.Subpath) > 2048 || path.Clean(v.Subpath) != v.Subpath || strings.HasPrefix(v.Subpath, "/") || strings.ContainsAny(v.Subpath, "\\\r\n\x00,\"") {
				return errors.New("Ungültiger Unterordner.")
			}
			for _, n := range strings.Split(v.Subpath, "/") {
				if n == "." || n == ".." || n == ".zfs" || n == ".nexos-trash" || strings.HasPrefix(n, ".nx-upload-") || len(n) > 255 {
					return errors.New("Ungültiger Unterordner.")
				}
			}
		}
		if !(v.Type == "share" && shareID.MatchString(v.Source) || v.Type == "bind" && ValidFolder(v.Source) || v.Type == "volume" && nameRE.MatchString(v.Source)) {
			return errors.New("Als Quelle einen relativen Ordnerpfad oder einen Volume-Namen angeben.")
		}
		if !targetRE.MatchString(v.Target) || v.Target != path.Clean(v.Target) || seen[v.Target] || strings.HasSuffix(v.Target, ".sock") {
			return errors.New("Mount-Ziele müssen eindeutige absolute Verzeichnisse sein.")
		}
		seen[v.Target] = true
	}
	return nil
}

var networkRE = regexp.MustCompile(`^nx-[a-z0-9][a-z0-9_-]{0,43}$`)

func CustomNetwork(name string) bool { return networkRE.MatchString(name) }

type NetworkRequest struct {
	Action  string `json:"action"`
	Name    string `json:"name"`
	ID      string `json:"id"`
	Confirm string `json:"confirm"`
}

func (q NetworkRequest) Valid() bool {
	return CustomNetwork(q.Name) && ((q.Action == "create" && q.ID == "" && q.Confirm == "") || (q.Action == "remove" && q.Confirm == q.Name && ValidDigest("sha256:"+q.ID)))
}
