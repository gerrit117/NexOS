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
	"github.com/gerrit117/nexos/internal/pool"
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
	args := []string{"create", "--pull=never", "--name", p.Name, "--network", p.Network, "--restart", nativePolicy(p), "--security-opt=no-new-privileges", "--label", "nexos.managed=true"}
	if p.ManagedStart {
		args = append(args, "--label", managedLabel+"=true")
	}
	if guarded(p) {
		args = append(args, "--label", policyLabel+"="+p.Restart)
	}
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
		if m.Type == "share" {
			path, e := pool.DockerMountPath(m.Source, m.Subpath)
			if e != nil {
				return nil, "", e
			}
			spec := "type=bind,src=" + path + ",dst=" + m.Target + ",bind-recursive=disabled"
			if m.ReadOnly {
				spec += ",readonly"
			}
			args = append(args, "--mount", spec)
			continue
		}
		if m.Type == "bind" {
			src = dockerinstall.Root + m.Source
			if err := safeFolder(m.Source); err != nil {
				return nil, "", err
			}
		}
		spec := src + ":" + m.Target
		if m.ReadOnly {
			spec += ":ro"
		}
		args = append(args, "--volume", spec)
	}
	keys := []string{}
	for _, v := range p.Env {
		keys = append(keys, v.Key)
	}
	args = append(args, "--label", "nexos.tag="+p.Tag, "--label", "nexos.webui="+p.WebUI, "--label", "nexos.overrides="+strings.Join(keys, ","))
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
		var old dockerinstall.Plan
		var running bool
		if p.Replace != "" {
			old, running, err = loadManaged(ctx, p.Replace)
			if err != nil {
				return nil, err
			}
			if err = preserve(&p, old); err != nil {
				return nil, err
			}
			args, env, err = createArgs(p)
			if err != nil {
				return nil, err
			}
		}
		if dockerinstall.CustomNetwork(p.Network) {
			if _, err := checkedNetwork(ctx, p.Network); err != nil {
				return nil, err
			}
		}
		if pull {
			if _, err := dockerCommand(ctx, "", "container", "inspect", "--format", "{{.Id}}", p.Name); err == nil && p.Replace == "" {
				return nil, errors.New("Der Containername ist bereits vergeben.")
			}
			if _, err := dockerCommand(ctx, "", "pull", "--quiet", p.Image()); err != nil {
				return nil, errors.New("Pull fehlgeschlagen. Image, Tag, Netzwerk und Docker-Hub-Limit prüfen.")
			}
			return true, nil
		}
		if p.Replace != "" && p.Digest == old.Digest {
			args[len(args)-1] = "docker.io/" + p.Repo + "@" + p.Digest
			return swapManaged(ctx, old, running, args, env)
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
		if p.Replace != "" {
			return swapManaged(ctx, old, running, args, env)
		}
		var next *dockerinstall.Rules
		if p.StartRule != nil {
			r, e := loadRules()
			if e != nil {
				return nil, e
			}
			if _, ok := r.Entries[p.Name]; ok {
				return nil, errors.New("Für den Namen existiert bereits eine Startregel.")
			}
			r.Entries[p.Name] = *p.StartRule
			if e = r.Validate(); e != nil {
				return nil, e
			}
			if err := waitRule(ctx, *p.StartRule, true); err != nil {
				return nil, err
			}
			next = &r
		}
		if err := checkRules(ctx, p.Name, "start", true); err != nil {
			return nil, err
		}
		id, err := dockerCommand(ctx, env, args...)
		if err != nil || !idPattern.MatchString(id) {
			return nil, errors.New("Container konnte nicht angelegt werden. Namen, Mounts und Ressourcen prüfen.")
		}
		if next != nil {
			data, _ := json.Marshal(map[string]any{"save": next})
			if _, e := ruleAction(ctx, data); e != nil {
				return nil, errors.New("Container angelegt, Startregel nicht gespeichert. " + e.Error())
			}
			if e := checkRules(ctx, p.Name, "start", true); e != nil {
				return nil, e
			}
		}
		if _, err := dockerCommand(ctx, "", "start", id); err != nil {
			return nil, errors.New("Container angelegt, Start fehlgeschlagen. Portbelegung und Containerdetails prüfen.")
		}
		return true, nil
	}}
}

func safeFolder(rel string) error {
	if rel != "" && !dockerinstall.ValidFolder(rel) {
		return errors.New("Ungültiger Ordnerpfad.")
	}
	dirs := []string{"/nexdata", filepath.Clean(dockerinstall.Root)}
	for _, part := range strings.Split(rel, "/") {
		dirs = append(dirs, filepath.Join(dirs[len(dirs)-1], part))
	}
	for _, dir := range dirs {
		info, err := os.Lstat(dir)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil || !info.IsDir() {
			return errors.New("Unzulässige Mount-Quelle.")
		}
	}
	return nil
}

func folderAction(ctx context.Context, raw json.RawMessage) (any, error) {
	var q struct{ Path string }
	if json.Unmarshal(raw, &q) != nil || safeFolder(q.Path) != nil {
		return nil, errors.New("Unzulässiger Ordnerpfad.")
	}
	names := []string{}
	root, err := os.OpenRoot(dockerinstall.Root)
	if errors.Is(err, os.ErrNotExist) {
		return names, nil
	}
	if err != nil {
		return nil, errors.New("Appdata ist nicht verfügbar.")
	}
	defer root.Close()
	dir, err := root.Open(filepath.Clean(q.Path))
	if err != nil {
		return nil, errors.New("Ordner nicht verfügbar.")
	}
	defer dir.Close()
	entries, err := dir.ReadDir(1001)
	if err != nil && !errors.Is(err, io.EOF) || len(entries) > 1000 {
		return nil, errors.New("Ordner nicht lesbar oder zu groß. Pfad direkt eingeben.")
	}
	for _, e := range entries {
		if e.IsDir() && dockerinstall.ValidFolder(filepath.Join(q.Path, e.Name())) {
			names = append(names, e.Name())
		}
	}
	return names, nil
}
