package api

import (
	"context"
	"net/http"
	"os/exec"
	"regexp"
	"strings"
	"time"

	"github.com/gerrit117/nexos/internal/plugins"
	"github.com/gerrit117/nexos/internal/rbac"
)

const extensionPrefix = "nexos-plugin-"

var extensionPackageName = regexp.MustCompile("^nexos-plugin-[a-z0-9][a-z0-9-]{0,63}$")

type extensionPackage struct {
	Name      string `json:"name"`
	Installed string `json:"installed"`
	Candidate string `json:"candidate"`
	Depends   string `json:"depends"`
	Update    bool   `json:"update"`
	Service   string `json:"service,omitempty"`
}

func packageQuery(ctx context.Context, tool string, args ...string) (string, error) {
	cmd := exec.CommandContext(ctx, "/usr/bin/"+tool, args...)
	cmd.Env = []string{"LC_ALL=C", "PATH=/usr/bin:/bin"}
	out, err := cmd.Output()
	return strings.TrimSpace(string(out)), err
}

func parsePolicy(data string) []extensionPackage {
	result := []extensionPackage{}
	var current *extensionPackage
	for _, line := range strings.Split(data, "\n") {
		if !strings.HasPrefix(line, " ") {
			current = nil
			name := strings.TrimSuffix(line, ":")
			if extensionPackageName.MatchString(name) {
				result = append(result, extensionPackage{Name: strings.TrimPrefix(name, extensionPrefix)})
				current = &result[len(result)-1]
			}
			continue
		}
		if current == nil {
			continue
		}
		key, value, _ := strings.Cut(strings.TrimSpace(line), ": ")
		if value == "(none)" {
			continue
		}
		switch key {
		case "Installed":
			current.Installed = value
		case "Candidate":
			current.Candidate = value
		}
	}
	return result
}

// Only the local APT index is queried. No request parameter reaches a command.
func localCatalog(ctx context.Context) ([]extensionPackage, error) {
	raw, e := packageQuery(ctx, "apt-cache", "pkgnames", extensionPrefix)
	if e != nil {
		return nil, e
	}
	args := []string{"policy"}
	for _, name := range strings.Fields(raw) {
		if extensionPackageName.MatchString(name) {
			args = append(args, name)
		}
	}
	if len(args) == 1 {
		return []extensionPackage{}, nil
	}
	policy, e := packageQuery(ctx, "apt-cache", args...)
	if e != nil {
		return nil, e
	}
	list := parsePolicy(policy)
	out := []extensionPackage{}
	for _, p := range list {
		if p.Installed == "" && p.Candidate == "" {
			continue
		}
		name := extensionPrefix + p.Name
		if p.Candidate != "" {
			info, err := packageQuery(ctx, "apt-cache", "--no-all-versions", "show", name)
			if err != nil {
				return nil, err
			}
			for _, line := range strings.Split(info, "\n") {
				if value, ok := strings.CutPrefix(line, "Depends: "); ok {
					p.Depends = value
					break
				}
			}
			if p.Installed != "" && p.Candidate != p.Installed {
				_, err = packageQuery(ctx, "dpkg", "--compare-versions", p.Candidate, "gt", p.Installed)
				p.Update = err == nil
			}
		}
		if p.Installed != "" {
			state, err := packageQuery(ctx, "systemctl", "show", "--property=ActiveState", "--value", name+".service")
			if err == nil {
				p.Service = state
			}
		}
		out = append(out, p)
	}
	return out, ctx.Err()
}

func systemComponents(ctx context.Context) map[string]string {
	data, err := packageQuery(ctx, "dpkg-query", "-W", "-f=${Package} ${db:Status-Status} ${Version}\n", "nexos-web", "nexos-broker")
	if err != nil && data == "" {
		return nil
	}
	result := map[string]string{}
	for _, line := range strings.Split(data, "\n") {
		fields := strings.Fields(line)
		if len(fields) == 3 && fields[1] == "installed" {
			result[fields[0]] = fields[2]
		}
	}
	return result
}

func (s *Server) handleExtensionCatalog(w http.ResponseWriter, r *http.Request, _ *rbac.Subject) {
	ctx, cancel := context.WithTimeout(r.Context(), 8*time.Second)
	defer cancel()
	list, err := localCatalog(ctx)
	if err != nil {
		writeError(w, 503, "Paketinformationen nicht verfügbar.")
		return
	}
	writeJSON(w, 200, map[string]any{"packages": list, "apiVersion": plugins.APIVersion, "core": systemComponents(ctx)})
}
