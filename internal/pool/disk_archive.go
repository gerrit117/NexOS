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
	"regexp"
	"sort"
	"strings"

	"github.com/gerrit117/nexos/internal/storage"
	"golang.org/x/sys/unix"
)

var archivePattern = regexp.MustCompile(`^NexOS-[0-9]{8}-[0-9]{6}-[0-9a-f]{16}$`)

type ArchiveLocation struct {
	Device   string   `json:"device"`
	Mount    string   `json:"mount"`
	Identity string   `json:"identity"`
	Names    []string `json:"names"`
	Partial  int      `json:"partial"`
}
type ArchiveInfo struct {
	Manifest ImageManifest         `json:"manifest"`
	Targets  []storage.ImageTarget `json:"targets"`
}

func archiveVolumes(ctx context.Context) ([]storage.ImageVolume, error) {
	inv, err := storage.Read(ctx)
	if err != nil {
		return nil, err
	}
	volumes := []storage.ImageVolume{}
	for _, v := range storage.ImageVolumes(inv) {
		if v.Blocked == "" && kernelName.MatchString(v.Device) {
			volumes = append(volumes, v)
		}
	}
	return volumes, nil
}
func ListArchives(ctx context.Context) ([]ArchiveLocation, error) {
	volumes, e := archiveVolumes(ctx)
	if e != nil {
		return nil, e
	}
	list := []ArchiveLocation{}
	for _, v := range volumes {
		dir, err := openImageTarget(v.ImageTarget, 0)
		if err != nil {
			continue
		}
		a, err := listArchiveNames(dir)
		dir.Close()
		if err != nil {
			return nil, err
		}
		a.Device = v.Device
		a.Mount = v.Mount
		a.Identity = v.Identity
		if len(a.Names) > 0 || a.Partial > 0 {
			list = append(list, a)
		}
	}
	return list, nil
}
func listArchiveNames(dir *os.File) (ArchiveLocation, error) {
	a := ArchiveLocation{Names: []string{}}
	for {
		entries, e := dir.ReadDir(256)
		for _, entry := range entries {
			if !entry.IsDir() {
				continue
			}
			n := entry.Name()
			if archivePattern.MatchString(n) {
				if len(a.Names) >= 1024 {
					return a, errors.New("Zu viele Archive auf dem Laufwerk.")
				}
				a.Names = append(a.Names, n)
			} else if strings.HasPrefix(n, ".") && strings.HasSuffix(n, ".partial") && archivePattern.MatchString(strings.TrimSuffix(n[1:], ".partial")) {
				a.Partial++
			}
		}
		if e == io.EOF {
			break
		}
		if e != nil {
			return a, errors.New("Archivordner nicht lesbar.")
		}
	}
	sort.Sort(sort.Reverse(sort.StringSlice(a.Names)))
	return a, nil
}

type limitedBuffer struct{ buffer bytes.Buffer }

func (b *limitedBuffer) Write(p []byte) (int, error) {
	if b.buffer.Len()+len(p) > 4096 {
		return 0, errors.New("Prüfdaten zu groß")
	}
	return b.buffer.Write(p)
}
func readManifest(ctx context.Context, repo *os.File, key []byte) (ImageManifest, error) {
	var buf limitedBuffer
	var m ImageManifest
	if imageCommand(ctx, repo, key, nil, &buf, "--no-lock", "dump", "latest", "/manifest.json") != nil || json.Unmarshal(buf.buffer.Bytes(), &m) != nil || m.Version != 1 || !identityPattern.MatchString(m.Source) || !identityPattern.MatchString(m.SHA256) || m.Size == 0 || m.Size > 1<<62 || (m.Sector != 512 && m.Sector != 4096) || m.Size%uint64(m.Sector) != 0 {
		return m, errors.New("Archiv oder Passwort ungültig.")
	}
	return m, nil
}
func openArchive(ctx context.Context, q DiskImage) (*os.File, ArchiveInfo, error) {
	var info ArchiveInfo
	if !q.archiveValid() {
		return nil, info, invalid
	}
	volumes, e := archiveVolumes(ctx)
	if e != nil {
		return nil, info, e
	}
	var src storage.ImageVolume
	for _, v := range volumes {
		if v.Identity == q.Source {
			if src.Identity != "" {
				return nil, info, invalid
			}
			src = v
		}
	}
	if src.Identity == "" {
		return nil, info, errors.New("Archivlaufwerk nicht verfügbar.")
	}
	root, e := openImageTarget(src.ImageTarget, 0)
	if e != nil {
		return nil, info, e
	}
	defer root.Close()
	repo, e := inside(root, q.Archive, unix.O_DIRECTORY|unix.O_RDONLY, 0)
	if e != nil {
		return nil, info, errors.New("Archiv nicht gefunden.")
	}
	m, e := readManifest(ctx, repo, q.Password)
	if e != nil {
		repo.Close()
		return nil, info, e
	}
	info.Manifest = m
	info.Targets = []storage.ImageTarget{}
	for _, v := range volumes {
		if v.SameDisk(src.Disk, src.Serial, src.WWN) {
			continue
		}
		t := v.ImageTarget
		if t.Free < m.Size+256<<20 {
			t.Blocked = "Zu wenig Platz"
		}
		info.Targets = append(info.Targets, t)
	}
	return repo, info, nil
}
func InspectArchive(ctx context.Context, q DiskImage) (ArchiveInfo, error) {
	repo, info, e := openArchive(ctx, q)
	if repo != nil {
		repo.Close()
	}
	return info, e
}
func recoverImage(ctx context.Context, q DiskImage, progress func(int, string)) (string, error) {
	repo, info, e := openArchive(ctx, q)
	if e != nil {
		return "", e
	}
	defer repo.Close()
	if info.Manifest.SHA256 != q.Digest {
		return "", errors.New("Archiv geändert. Vorschau erneut öffnen.")
	}
	if q.Target == "" {
		return extractImage(ctx, repo, nil, q.Password, info.Manifest, progress)
	}
	for _, t := range info.Targets {
		if t.Identity == q.Target && t.Blocked == "" && t.Device == q.Confirm {
			dir, err := openImageTarget(t, info.Manifest.Size+256<<20)
			if err != nil {
				return "", err
			}
			defer dir.Close()
			return extractImage(ctx, repo, dir, q.Password, info.Manifest, progress)
		}
	}
	return "", errors.New("Zielgerät oder freier Platz geändert.")
}

type boundedImage struct {
	out  io.Writer
	left uint64
}

func (b *boundedImage) Write(p []byte) (int, error) {
	if uint64(len(p)) > b.left {
		return 0, errors.New("Abbild größer als erwartet")
	}
	n, e := b.out.Write(p)
	b.left -= uint64(n)
	return n, e
}

func extractImage(ctx context.Context, repo, dir *os.File, key []byte, m ImageManifest, progress func(int, string)) (string, error) {
	var f *os.File
	var tmp, name string
	hash := sha256.New()
	count := &meter{total: m.Size, start: 1, phase: "Archiv prüfen", progress: progress}
	writers := []io.Writer{hash, count}
	if dir != nil {
		buf := make([]byte, 12)
		if _, e := rand.Read(buf); e != nil {
			return "", e
		}
		name = fmt.Sprintf("NexOS-%x.img", buf)
		tmp = "." + name + ".partial"
		var e error
		f, e = inside(dir, tmp, unix.O_RDWR|unix.O_CREAT|unix.O_EXCL, 0600)
		if e != nil {
			return "", errors.New("Abbilddatei nicht beschreibbar.")
		}
		defer f.Close()
		count.phase = "Abbild wiederherstellen"
		writers = append(writers, f)
	} else {
		count.total = (m.Size + 1) / 2
	}
	stream := &boundedImage{out: io.MultiWriter(writers...), left: m.Size}
	if imageCommand(ctx, repo, key, nil, stream, "--no-lock", "dump", "latest", "--path", "/disk.img", "/disk.img") != nil || stream.left != 0 || fmt.Sprintf("%x", hash.Sum(nil)) != m.SHA256 {
		return "", errors.New("Abbild unvollständig oder Prüfsumme abweichend.")
	}
	if f == nil {
		return "Archiv vollständig geprüft", nil
	}
	if e := f.Sync(); e != nil {
		return "", errors.New("Abbild nicht vollständig geschrieben.")
	}
	hash.Reset()
	count.start = 50
	count.written = 0
	count.phase = "Zieldatei prüfen"
	r := io.NewSectionReader(f, 0, int64(m.Size))
	block := make([]byte, 1<<20)
	for ctx.Err() == nil {
		n, e := r.Read(block)
		if n > 0 {
			hash.Write(block[:n])
			count.Write(block[:n])
		}
		if e == io.EOF {
			break
		}
		if e != nil {
			return "", errors.New("Zieldatei nicht lesbar.")
		}
	}
	if ctx.Err() != nil || count.written != m.Size || fmt.Sprintf("%x", hash.Sum(nil)) != m.SHA256 {
		return "", errors.New("Zieldatei nicht bestätigt.")
	}
	fd := int(dir.Fd())
	if unix.Renameat2(fd, tmp, fd, name, unix.RENAME_NOREPLACE) != nil || dir.Sync() != nil {
		return "", errors.New("Abschluss des Abbilds nicht bestätigt.")
	}
	return name, nil
}
