package pool

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"strconv"
	"strings"
	"syscall"
	"time"

	"github.com/gerrit117/nexos/internal/storage"
	"golang.org/x/sys/unix"
)

type DiskImage struct {
	Archive  string `json:"archive,omitempty"`
	Digest   string `json:"digest,omitempty"`
	Source   string `json:"source"`
	Target   string `json:"target"`
	Confirm  string `json:"confirm"`
	Password []byte `json:"password"`
	Token    string `json:"token,omitempty"`
}
type ImageManifest struct {
	Version int    `json:"version"`
	Size    uint64 `json:"size"`
	Sector  int    `json:"sector"`
	Source  string `json:"source"`
	SHA256  string `json:"sha256"`
}

func (q DiskImage) archiveValid() bool {
	return archivePattern.MatchString(q.Archive) && identityPattern.MatchString(q.Source) && passphrase(q.Password) && bytes.Equal(q.Password, bytes.TrimSpace(q.Password))
}
func (q DiskImage) Valid() bool {
	if q.Archive != "" {
		return q.archiveValid() && identityPattern.MatchString(q.Digest) && (q.Target == "" && q.Confirm == "" || identityPattern.MatchString(q.Target) && kernelName.MatchString(q.Confirm))
	}
	if q.Digest != "" {
		return false
	}
	return identityPattern.MatchString(q.Source) && identityPattern.MatchString(q.Target) && kernelName.MatchString(q.Confirm) && passphrase(q.Password) && bytes.Equal(q.Password, bytes.TrimSpace(q.Password))
}

func imagePair(inv storage.Inventory, q DiskImage) (storage.ImagePlan, storage.ImageTarget, error) {
	var p storage.ImagePlan
	var t storage.ImageTarget
	matches := 0
	for _, plan := range storage.ImagePlans(inv) {
		if plan.Identity != q.Source || plan.Device != q.Confirm || plan.Blocked != "" || !kernelName.MatchString(plan.Device) {
			continue
		}
		for _, target := range plan.Targets {
			if target.Identity == q.Target && target.Blocked == "" && kernelName.MatchString(target.Device) {
				p, t = plan, target
				matches++
			}
		}
	}
	if matches != 1 {
		return p, t, errors.New("Laufwerk oder Ziel geändert. Belegung und freien Platz prüfen.")
	}
	return p, t, nil
}

func openImageTarget(t storage.ImageTarget, required uint64) (*os.File, error) {
	fd, e := unix.Openat2(unix.AT_FDCWD, t.Mount, &unix.OpenHow{Flags: unix.O_DIRECTORY | unix.O_RDONLY | unix.O_CLOEXEC, Resolve: unix.RESOLVE_NO_SYMLINKS})
	if e != nil {
		return nil, errors.New("Sicherungsziel nicht erreichbar.")
	}
	var st, dev unix.Stat_t
	var fs unix.Statfs_t
	if unix.Fstat(fd, &st) != nil || st.Uid != 0 || st.Mode&0022 != 0 || unix.Lstat("/dev/"+t.Device, &dev) != nil || dev.Mode&unix.S_IFMT != unix.S_IFBLK || st.Dev != dev.Rdev || unix.Fstatfs(fd, &fs) != nil || fs.Flags&unix.ST_RDONLY != 0 || fs.Bavail*uint64(fs.Bsize) < required {
		unix.Close(fd)
		return nil, errors.New("Zielgerät, Zugriffsrechte oder freien Platz prüfen.")
	}
	return os.NewFile(uintptr(fd), t.Mount), nil
}

func CreateImage(ctx context.Context, q DiskImage, progress func(int, string)) (string, error) {
	if !q.Valid() {
		return "", invalid
	}
	if q.Archive != "" {
		return recoverImage(ctx, q, progress)
	}
	if _, err := os.Stat("/usr/bin/restic"); err != nil {
		return "", errors.New("Restic fehlt.")
	}
	seq, e := os.ReadFile("/sys/class/block/" + q.Confirm + "/diskseq")
	if e != nil {
		return "", errors.New("Gerätekennung nicht verfügbar.")
	}
	inv, e := storage.Read(ctx)
	if e != nil {
		return "", e
	}
	p, t, e := imagePair(inv, q)
	if e != nil {
		return "", e
	}
	file, e := os.OpenFile("/dev/"+p.Device, os.O_RDONLY|syscall.O_EXCL|syscall.O_NOFOLLOW, 0)
	if e != nil {
		return "", errors.New("Quelle ist belegt oder nicht erreichbar.")
	}
	defer file.Close()
	fd := int(file.Fd())
	nr, e := unix.IoctlGetUint64(fd, unix.BLKGETDISKSEQ)
	if e != nil || strconv.FormatUint(nr, 10) != strings.TrimSpace(string(seq)) {
		return "", errors.New("Laufwerk gewechselt.")
	}
	size, e := unix.IoctlGetUint64(fd, unix.BLKGETSIZE64)
	if e != nil || size != p.Size {
		return "", errors.New("Größe der Quelle geändert.")
	}
	sector, e := unix.IoctlGetInt(fd, unix.BLKSSZGET)
	if e != nil || sector < 512 {
		return "", errors.New("Sektorgröße nicht lesbar.")
	}
	target, e := openImageTarget(t, p.Required)
	if e != nil {
		return "", e
	}
	defer target.Close()
	return writeImage(ctx, file, target, q.Password, ImageManifest{Version: 1, Size: size, Sector: sector, Source: p.Identity}, progress)
}

// Restic receives the repository directory and password through separate descriptors.
func imageCommand(ctx context.Context, repo *os.File, password []byte, in io.Reader, out io.Writer, args ...string) error {
	r, w, e := os.Pipe()
	if e != nil {
		return e
	}
	defer r.Close()
	_, e = w.Write(password)
	w.Close()
	if e != nil {
		return e
	}
	cmd := exec.CommandContext(ctx, "/usr/bin/restic", append([]string{"--no-cache", "-r", "/proc/self/fd/3", "--password-file", "/proc/self/fd/4"}, args...)...)
	cmd.Env = []string{"PATH=/usr/bin:/bin", "HOME=/nonexistent", "GOMAXPROCS=2"}
	cmd.ExtraFiles = []*os.File{repo, r}
	cmd.Stdin = in
	cmd.Stdout = out
	cmd.WaitDelay = 5 * time.Second
	return cmd.Run()
}

type meter struct {
	written  uint64
	total    uint64
	start    int
	progress func(int, string)
	phase    string
}

func (m *meter) Write(p []byte) (int, error) {
	m.written += uint64(len(p))
	m.progress(m.start+int(float64(m.written)/float64(m.total)*48), m.phase)
	return len(p), nil
}

func writeImage(ctx context.Context, src io.Reader, target *os.File, password []byte, meta ImageManifest, progress func(int, string)) (string, error) {
	token := make([]byte, 8)
	if _, e := rand.Read(token); e != nil {
		return "", e
	}
	name := fmt.Sprintf("NexOS-%s-%x", time.Now().UTC().Format("20060102-150405"), token)
	tmp := "." + name + ".partial"
	fd := int(target.Fd())
	if e := unix.Mkdirat(fd, tmp, 0700); e != nil {
		return "", errors.New("Zielordner nicht beschreibbar.")
	}
	repo, e := inside(target, tmp, unix.O_DIRECTORY|unix.O_RDONLY, 0)
	if e != nil {
		return "", errors.New("Archivordner nicht erreichbar.")
	}
	defer repo.Close()
	progress(1, "Archiv einrichten")
	if imageCommand(ctx, repo, password, nil, nil, "init") != nil {
		return "", errors.New("Restic-Archiv konnte nicht angelegt werden.")
	}
	hash := sha256.New()
	m := &meter{total: meta.Size, start: 1, phase: "Laufwerk sichern", progress: progress}
	stream := io.TeeReader(io.LimitReader(src, int64(meta.Size)), io.MultiWriter(hash, m))
	if imageCommand(ctx, repo, password, stream, nil, "backup", "--stdin", "--stdin-filename", "disk.img") != nil || m.written != meta.Size {
		return "", errors.New("Abbild unvollständig. Quelle und freien Platz prüfen.")
	}
	meta.SHA256 = fmt.Sprintf("%x", hash.Sum(nil))
	hash.Reset()
	m.written = 0
	m.start = 50
	m.phase = "Abbild prüfen"
	if imageCommand(ctx, repo, password, nil, io.MultiWriter(hash, m), "dump", "latest", "/disk.img") != nil || m.written != meta.Size || fmt.Sprintf("%x", hash.Sum(nil)) != meta.SHA256 {
		return "", errors.New("Abbildprüfung fehlgeschlagen.")
	}
	manifest, e := json.Marshal(meta)
	if e != nil || imageCommand(ctx, repo, password, bytes.NewReader(manifest), nil, "backup", "--stdin", "--stdin-filename", "manifest.json") != nil {
		return "", errors.New("Prüfdaten konnten nicht gesichert werden.")
	}
	if ctx.Err() != nil || repo.Sync() != nil || unix.Renameat2(fd, tmp, fd, name, unix.RENAME_NOREPLACE) != nil || target.Sync() != nil {
		return "", errors.New("Abschluss des Archivs nicht bestätigt.")
	}
	return name, nil
}
