package backup

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"io"
	"os"
	"os/exec"
	"os/user"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"time"
)

// AppArchive runs Restic under the same unprivileged account as system backups.
// Only the broker reads application files. The archive password travels on a pipe.
type AppArchive struct {
	repo     string
	cred     *syscall.Credential
	password string
	identity [2]uint64
}

func OpenAppArchive(root, name, password string, initialize bool) (*AppArchive, Target, error) {
	var target Target
	if !directory(root, name) {
		return nil, target, errors.New("Sicherungsziel nicht verfügbar.")
	}
	for _, t := range (&Service{Targets: root}).Options().Targets {
		if t.Name == name {
			target = t
		}
	}
	repo := filepath.Join(root, name, "restic")
	_, statErr := os.Lstat(repo)
	if target.Name == "" || initialize && (!target.Marked || !os.IsNotExist(statErr)) || !initialize && !target.HasArchive {
		return nil, target, errors.New("Archiv oder Freigabe am Sicherungsziel prüfen.")
	}
	web, e := user.Lookup("nexos-web")
	if e != nil {
		return nil, target, e
	}
	uid, e := strconv.ParseUint(web.Uid, 10, 32)
	if e != nil || uid == 0 {
		return nil, target, errors.New("Sicherungskonto ungültig.")
	}
	gid, e := strconv.ParseUint(web.Gid, 10, 32)
	if e != nil {
		return nil, target, e
	}
	var st syscall.Stat_t
	if syscall.Lstat(filepath.Join(root, name), &st) != nil || st.Mode&syscall.S_IFMT != syscall.S_IFDIR {
		return nil, target, errors.New("Sicherungsziel geändert.")
	}
	return &AppArchive{repo, &syscall.Credential{Uid: uint32(uid), Gid: uint32(gid)}, password, [2]uint64{uint64(st.Dev), st.Ino}}, target, nil
}

func (a *AppArchive) Identity() [2]uint64 { return a.identity }

func ValidArchivePassword(p string) bool {
	return len(p) >= 12 && len(p) <= 1024 && strings.TrimSpace(p) == p && !strings.ContainsAny(p, "\r\n\x00")
}

func (a *AppArchive) run(ctx context.Context, in io.Reader, out io.Writer, args ...string) error {
	var st syscall.Stat_t
	if syscall.Lstat(filepath.Dir(a.repo), &st) != nil || [2]uint64{uint64(st.Dev), st.Ino} != a.identity {
		return errors.New("Sicherungsziel geändert.")
	}
	if !ValidArchivePassword(a.password) {
		return errors.New("Archivpasswort prüfen.")
	}
	r, w, e := os.Pipe()
	if e != nil {
		return e
	}
	defer r.Close()
	if e = r.Chown(int(a.cred.Uid), int(a.cred.Gid)); e == nil {
		_, e = io.WriteString(w, a.password+"\n")
	}
	w.Close()
	if e != nil {
		return errors.New("Passwortübergabe fehlgeschlagen.")
	}
	cmd := exec.CommandContext(ctx, defaultRestic, append([]string{"--repo", a.repo, "--password-file", "/proc/self/fd/3", "--no-cache"}, args...)...)
	cmd.Env = []string{"PATH=/usr/bin:/bin", "HOME=/nonexistent"}
	cmd.Dir = "/"
	cmd.SysProcAttr = &syscall.SysProcAttr{Credential: a.cred}
	cmd.ExtraFiles = []*os.File{r}
	cmd.Stdin = in
	cmd.Stdout = out
	cmd.Cancel = func() error { return cmd.Process.Signal(syscall.SIGTERM) }
	cmd.WaitDelay = 10 * time.Second
	if e = cmd.Run(); e != nil {
		return accessError(ctx, e)
	}
	return nil
}

func (a *AppArchive) Prepare(ctx context.Context, initialize bool) error {
	if initialize {
		if e := a.run(ctx, nil, nil, "init"); e != nil {
			return e
		}
	}
	return a.run(ctx, nil, nil, "cat", "config")
}

// A pending stream is only promoted after reading the complete snapshot back.
func (a *AppArchive) Save(ctx context.Context, write func(io.Writer) error, verify func()) error {
	reader, writer, pipeErr := os.Pipe()
	if pipeErr != nil {
		return pipeErr
	}
	defer reader.Close()
	work, cancel := context.WithCancel(ctx)
	defer cancel()
	var out bytes.Buffer
	done := make(chan error, 1)
	go func() {
		e := a.run(work, reader, &out, "backup", "--json", "--quiet", "--stdin", "--stdin-filename", "appdata.tar", "--tag", "nexos-appdata-pending")
		reader.Close()
		done <- e
	}()
	hash := sha256.New()
	e := write(io.MultiWriter(writer, hash))
	if e != nil {
		cancel()
	}
	writer.Close()
	runErr := <-done
	if e != nil {
		return e
	}
	if runErr != nil {
		return runErr
	}
	var id string
	for _, line := range bytes.Split(out.Bytes(), []byte("\n")) {
		var ev event
		if json.Unmarshal(line, &ev) == nil && ev.MessageType == "summary" {
			id = ev.SnapshotID
		}
	}
	if len(id) != 64 || strings.Trim(id, "0123456789abcdef") != "" {
		return errors.New("Snapshot nicht bestätigt.")
	}
	verify()
	check := sha256.New()
	if e = a.run(ctx, nil, check, "dump", id, "/appdata.tar"); e != nil || !bytes.Equal(hash.Sum(nil), check.Sum(nil)) {
		return errors.New("Prüfsumme der Sicherung nicht bestätigt.")
	}
	return a.run(ctx, nil, nil, "tag", "--set", "nexos-appdata-v1", id)
}
