package appdb

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"regexp"
	"time"

	"github.com/gerrit117/nexos/internal/secret"
	"golang.org/x/sys/unix"
)

type Archive struct {
	Name
	ID      string    `json:"id"`
	Target  string    `json:"target"`
	Created time.Time `json:"created"`
	Bytes   int64     `json:"bytes"`
}

type manifest struct {
	Archive
	Digest string
	MAC    string
}

var archiveID = regexp.MustCompile("^db-[a-f0-9]{32}$")
var badArchive = errors.New("Datenbanksicherung nicht verfügbar oder ungültig.")

func (m manifest) sign(box *secret.Box) string {
	m.MAC = ""
	b, _ := json.Marshal(m)
	return box.MAC(string(b), "appdb-archive-v1")
}

func archiveDir(root, target string) (string, error) {
	if !filepath.IsAbs(root) || !filepath.IsLocal(target) || filepath.Base(target) != target || target == "." {
		return "", badArchive
	}
	dir := filepath.Join(root, target)
	info, err := os.Lstat(dir)
	if err != nil || !info.IsDir() {
		return "", badArchive
	}
	mark, err := os.Lstat(filepath.Join(dir, ".nexos-target"))
	if err != nil || !mark.Mode().IsRegular() {
		return "", badArchive
	}
	return dir, nil
}

func readManifest(dir, id string, box *secret.Box) (manifest, error) {
	var m manifest
	if !archiveID.MatchString(id) {
		return m, badArchive
	}
	folder := filepath.Join(dir, id)
	for _, p := range []string{folder, filepath.Join(folder, "restic")} {
		if info, err := os.Lstat(p); err != nil || !info.IsDir() {
			return m, badArchive
		}
	}
	file := filepath.Join(folder, "manifest.json")
	info, err := os.Lstat(file)
	if err != nil || !info.Mode().IsRegular() || info.Size() > 4096 {
		return m, badArchive
	}
	b, err := os.ReadFile(file)
	if err != nil || json.Unmarshal(b, &m) != nil || m.ID != id || !m.Name.Valid() || m.Bytes <= 0 || m.MAC != m.sign(box) {
		return manifest{}, badArchive
	}
	return m, nil
}

func Archives(root, target string, box *secret.Box) []Archive {
	dir, err := archiveDir(root, target)
	if err != nil {
		return nil
	}
	entries, _ := os.ReadDir(dir)
	var result []Archive
	for _, entry := range entries {
		if entry.IsDir() && archiveID.MatchString(entry.Name()) {
			if m, err := readManifest(dir, entry.Name(), box); err == nil {
				m.Target = target
				result = append(result, m.Archive)
			}
		}
	}
	return result
}

func tool(ctx context.Context, n Name, password string, restore bool) *exec.Cmd {
	var cmd *exec.Cmd
	auth := "PGPASSWORD="
	if n.Engine == "postgresql" {
		args := []string{"-w", "-h", "127.0.0.1", "-p", "5432", "-U", n.User(), "-d", n.Database, "--no-owner", "--no-privileges"}
		if restore {
			cmd = exec.CommandContext(ctx, "/usr/bin/pg_restore", append(args, "--exit-on-error", "--single-transaction")...)
		} else {
			cmd = exec.CommandContext(ctx, "/usr/bin/pg_dump", append(args, "--format=custom")...)
		}
	} else {
		auth = "MYSQL_PWD="
		args := []string{"--no-defaults", "--protocol=tcp", "--host=127.0.0.1", "--port=3306", "--user=" + n.User(), "--default-character-set=utf8mb4"}
		if restore {
			cmd = exec.CommandContext(ctx, "/usr/bin/mariadb", append(args, "--binary-mode", "--local-infile=0", n.Database)...)
		} else {
			cmd = exec.CommandContext(ctx, "/usr/bin/mariadb-dump", append(args, "--single-transaction", "--quick", "--no-tablespaces", "--hex-blob", n.Database)...)
		}
	}
	cmd.Env = []string{"LC_ALL=C.UTF-8", "PATH=/usr/bin:/bin", "HOME=/nonexistent", auth + password}
	cmd.Dir = "/"
	return cmd
}

func restic(ctx context.Context, dir, pw string, args ...string) *exec.Cmd {
	cmd := exec.CommandContext(ctx, "/usr/bin/restic", append([]string{"--no-cache", "-r", filepath.Join(dir, "restic")}, args...)...)
	cmd.Env = []string{"RESTIC_PASSWORD=" + pw, "PATH=/usr/bin:/bin", "HOME=/nonexistent"}
	return cmd
}

func Export(ctx context.Context, root, target string, n Name, login, pw string, box *secret.Box, report func(int, string)) error {
	if !n.Valid() || !passwordPattern.MatchString(login) || pw == "" {
		return badArchive
	}
	dir, err := archiveDir(root, target)
	if err != nil {
		return err
	}
	var nonce [16]byte
	rand.Read(nonce[:])
	id := "db-" + hex.EncodeToString(nonce[:])
	tmp := filepath.Join(dir, "."+id+".partial")
	if err = os.Mkdir(tmp, 0700); err != nil {
		return errors.New("Sicherungsziel nicht beschreibbar.")
	}
	defer os.RemoveAll(tmp)
	report(5, "Archiv vorbereiten")
	if restic(ctx, tmp, pw, "init", "-q").Run() != nil {
		return errors.New("Archiv konnte nicht angelegt werden.")
	}
	dump := tool(ctx, n, login, false)
	src, err := dump.StdoutPipe()
	if err != nil || dump.Start() != nil {
		return errors.New("Exportwerkzeug nicht verfügbar.")
	}
	report(15, "Datenbank exportieren")
	hash := sha256.New()
	save := restic(ctx, tmp, pw, "backup", "--stdin", "--stdin-filename", "database.dump", "-q")
	dst, err := save.StdinPipe()
	if err != nil || save.Start() != nil {
		src.Close()
		dump.Wait()
		return badArchive
	}
	size, copyErr := io.Copy(io.MultiWriter(dst, hash), src)
	src.Close()
	dst.Close()
	dumpErr, saveErr := dump.Wait(), save.Wait()
	if copyErr != nil || dumpErr != nil || saveErr != nil || size == 0 {
		return errors.New("Datenbankexport fehlgeschlagen.")
	}
	report(80, "Archiv prüfen")
	m := manifest{Archive: Archive{Name: n, Target: target, ID: id, Bytes: size, Created: time.Now().UTC()}, Digest: hex.EncodeToString(hash.Sum(nil))}
	if err = readDump(ctx, tmp, pw, m, io.Discard); err != nil {
		return err
	}
	m.MAC = m.sign(box)
	data, err := json.Marshal(m)
	if err != nil || os.WriteFile(filepath.Join(tmp, "manifest.json"), data, 0600) != nil || ctx.Err() != nil {
		return badArchive
	}
	if unix.Renameat2(unix.AT_FDCWD, tmp, unix.AT_FDCWD, filepath.Join(dir, id), unix.RENAME_NOREPLACE) != nil {
		return badArchive
	}
	report(100, "Gesichert")
	return nil
}

func readDump(ctx context.Context, dir, pw string, m manifest, out io.Writer) error {
	hash := sha256.New()
	cmd := restic(ctx, dir, pw, "dump", "latest", "/database.dump")
	src, err := cmd.StdoutPipe()
	if err != nil || cmd.Start() != nil {
		return badArchive
	}
	count, err := io.Copy(io.MultiWriter(hash, out), io.LimitReader(src, m.Bytes+1))
	src.Close()
	if cmd.Wait() != nil || err != nil || count != m.Bytes || hex.EncodeToString(hash.Sum(nil)) != m.Digest {
		return errors.New("Archivpasswort oder Inhalt prüfen.")
	}
	return nil
}

// Validate and pin the complete input before allocating a new database.
func Restore(ctx context.Context, root, target, id, pw string, source, dest Name, box *secret.Box, provision func() (string, error), report func(int, string)) error {
	if !dest.Valid() || source.Engine != dest.Engine || dest == source {
		return badArchive
	}
	dir, err := archiveDir(root, target)
	if err != nil {
		return err
	}
	m, err := readManifest(dir, id, box)
	if err != nil || m.Name != source {
		return badArchive
	}
	report(5, "Archiv prüfen")
	f, err := os.CreateTemp("", "nx-database-*")
	if err != nil {
		return badArchive
	}
	defer f.Close()
	if os.Remove(f.Name()) != nil {
		return badArchive
	}
	if err = readDump(ctx, filepath.Join(dir, id), pw, m, f); err != nil {
		return err
	}
	if _, err = f.Seek(0, 0); err != nil || ctx.Err() != nil {
		return badArchive
	}
	report(45, "Neue Datenbank anlegen")
	login, err := provision()
	if err != nil {
		return err
	}
	report(65, "Daten importieren")
	cmd := tool(ctx, dest, login, true)
	cmd.Stdin = f
	if cmd.Run() != nil {
		return fmt.Errorf("Import unvollständig. Neue Datenbank %s prüfen.", dest.Database)
	}
	report(100, "Wiederhergestellt")
	return nil
}
