package broker

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"

	"github.com/gerrit117/nexos/internal/dockerinstall"
)

var idPattern = regexp.MustCompile(`^[a-f0-9]{64}$`)

// Keine Shell, keine vom Benutzer gelieferten CLI-Optionen oder Zugangsdaten.
// stdout und stderr werden nie an das Journal oder an den Aufrufer durchgereicht.
var dockerCommand = func(ctx context.Context, input string, args ...string) (string, error) {
	cmd := exec.CommandContext(ctx, "/usr/bin/docker", args...)
	cmd.Env = []string{"PATH=/usr/bin:/bin", "HOME=/nonexistent", "DOCKER_CONFIG=/nonexistent"}
	if input != "" {
		cmd.Stdin = strings.NewReader(input)
	}
	if args[0] == "pull" {
		cmd.Stdout = io.Discard
		return "", cmd.Run()
	}
	out, err := cmd.Output()
	return strings.TrimSpace(string(out)), err
}

func createArgs(p dockerinstall.Plan) ([]string, string, error) {
	if err := p.Validate(); err != nil {
		return nil, "", err
	}
	args := []string{"create", "--pull=never", "--name", p.Name, "--network", p.Network, "--restart", p.Restart, "--security-opt=no-new-privileges", "--label", "nexos.managed=true"}
	if p.Memory > 0 {
		args = append(args, "--memory", strconv.Itoa(p.Memory)+"m")
	}
	if p.CPUs > 0 {
		args = append(args, "--cpus", strconv.FormatFloat(p.CPUs, 'f', -1, 64))
	}
	for _, v := range p.Ports {
		args = append(args, "--publish", fmt.Sprintf("%s:%d:%d/%s", v.IP, v.Host, v.Container, v.Protocol))
	}
	for _, m := range p.Mounts {
		src := "nexos-" + p.Name + "-" + m.Source
		if m.Type == "bind" {
			src = dockerinstall.Root + m.Source
			// Ein einzelnes Verzeichnis unter der von root verwalteten Freigabe.
			for _, dir := range []string{"/nexdata", filepath.Clean(dockerinstall.Root), src} {
				stat, err := os.Lstat(dir)
				if errors.Is(err, os.ErrNotExist) {
					continue
				}
				if err != nil || !stat.IsDir() {
					return nil, "", errors.New("Unzulässige Mount-Quelle.")
				}
			}
		}
		spec := src + ":" + m.Target
		if m.ReadOnly {
			spec += ":ro"
		}
		args = append(args, "--volume", spec)
	}
	var env strings.Builder
	if len(p.Env) > 0 {
		args = append(args, "--env-file", "/dev/stdin")
		for _, v := range p.Env {
			env.WriteString(v.Key + "=" + v.Value + "\n")
		}
	}
	return append(args, p.Image()), env.String(), nil
}

func installAction(pull bool) Action {
	return Action{Perm: "docker.admin", Run: func(ctx context.Context, raw json.RawMessage) (any, error) {
		var p dockerinstall.Plan
		d := json.NewDecoder(bytes.NewReader(raw))
		d.DisallowUnknownFields()
		if d.Decode(&p) != nil || d.Decode(new(any)) != io.EOF {
			return nil, errors.New("Ungültige Container-Konfiguration.")
		}
		args, env, err := createArgs(p)
		if err != nil {
			return nil, err
		}
		if pull {
			if _, err := dockerCommand(ctx, "", "container", "inspect", "--format", "{{.Id}}", p.Name); err == nil {
				return nil, errors.New("Der Containername ist bereits vergeben.")
			}
			if _, err := dockerCommand(ctx, "", "pull", "--quiet", p.Image()); err != nil {
				return nil, errors.New("Pull fehlgeschlagen. Image, Tag, Netzwerk und Docker-Hub-Limit prüfen.")
			}
			return true, nil
		}
		refs, err := dockerCommand(ctx, "", "image", "inspect", "--format", "{{range .RepoDigests}}{{println .}}{{end}}", p.Image())
		matched := false
		for _, ref := range strings.Fields(refs) {
			if strings.HasSuffix(ref, "@"+p.Digest) {
				matched = true
				break
			}
		}
		if err != nil || !matched {
			return nil, errors.New("Das Image hat sich geändert. Bitte den Tag erneut prüfen.")
		}
		// Der geprüfte Manifest-Digest verhindert einen Austausch des Tags zwischen Prüfung und Create.
		args[len(args)-1] = "docker.io/" + p.Repo + "@" + p.Digest
		id, err := dockerCommand(ctx, env, args...)
		if err != nil || !idPattern.MatchString(id) {
			return nil, errors.New("Container konnte nicht angelegt werden. Namen, Mounts und Ressourcen prüfen.")
		}
		if _, err := dockerCommand(ctx, "", "start", id); err != nil {
			return nil, errors.New("Container angelegt, Start fehlgeschlagen. Portbelegung und Containerdetails prüfen.")
		}
		return true, nil
	}}
}
