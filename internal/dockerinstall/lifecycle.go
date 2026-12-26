package dockerinstall

import (
	"errors"
	"strings"
)

type Command struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	State        string `json:"state"`
	Action       string `json:"action"`
	Confirm      string `json:"confirm,omitempty"`
	Target       string `json:"target,omitempty"`
	Current      string `json:"current,omitempty"`
	CurrentState string `json:"currentState,omitempty"`
}

var policies = map[string]string{"n": "no", "a": "always", "u": "unless-stopped", "f": "on-failure"}

func BackupName(id, name, policy string) string {
	if !ValidDigest("sha256:"+id) || !validName(name) {
		return ""
	}
	for code, p := range policies {
		if p == policy {
			return "nx-backup-" + id[:12] + "-" + code + "-" + name
		}
	}
	return ""
}
func Backup(id, name string) (original, policy string, ok bool) {
	if !ValidDigest("sha256:" + id) {
		return
	}
	prefix := "nx-backup-" + id[:12]
	if name == prefix {
		return "", "no", true
	}
	rest, found := strings.CutPrefix(name, prefix+"-")
	code, n, sep := strings.Cut(rest, "-")
	if !found || !sep || policies[code] == "" || !validName(n) {
		return
	}
	return n, policies[code], true
}
func validName(s string) bool {
	return nameRE.MatchString(s) && !strings.HasPrefix(s, "nx-backup-") && !strings.HasPrefix(s, "nx-stage-")
}
func stopped(s string) bool { return s == "exited" || s == "created" }
func (q Command) Validate() error {
	bad := errors.New("Ungültige Aktion oder Bestätigung. Liste aktualisieren.")
	if !ValidDigest("sha256:" + q.ID) {
		return bad
	}
	original, _, backup := Backup(q.ID, q.Name)
	if !backup && !validName(q.Name) {
		return bad
	}
	if q.Action != "restore" && (q.Target != "" || q.Current != "" || q.CurrentState != "") {
		return bad
	}
	if q.Action != "start" && q.Confirm != q.Name {
		return bad
	}
	switch q.Action {
	case "start":
		if !backup && stopped(q.State) {
			return nil
		}
	case "stop", "restart":
		if !backup && q.State == "running" {
			return nil
		}
	case "remove":
		if !backup && stopped(q.State) {
			return nil
		}
	case "discard":
		if backup && stopped(q.State) {
			return nil
		}
	case "restore":
		if !backup || !stopped(q.State) || !validName(q.Target) || original != "" && original != q.Target {
			return bad
		}
		if q.Current == "" && q.CurrentState == "" {
			return nil
		}
		if original != "" && ValidDigest("sha256:"+q.Current) && q.Current != q.ID && (q.CurrentState == "running" || stopped(q.CurrentState)) {
			return nil
		}
	}
	return bad
}
