package pool

import (
	"errors"
	"fmt"
	"os"
	"path"
	"sort"
	"strings"
	"unicode"
	"unicode/utf8"

	"golang.org/x/sys/unix"
)

type DockerDirectory struct {
	ID   string `json:"id"`
	Path string `json:"path"`
	Name string `json:"name,omitempty"`
}
type DirectoryInfo struct {
	Folders  []string `json:"folders"`
	Writable bool     `json:"writable"`
	Mode     string   `json:"mode"`
	UID      uint32   `json:"uid"`
	GID      uint32   `json:"gid"`
}

func hasDirBits(mode, want uint32) bool {
	for _, shift := range []uint{0, 3, 6} {
		if (mode>>shift)&want == want {
			return true
		}
	}
	return false
}

func validDockerPath(p string) bool {
	return relative(p) && utf8.ValidString(p) && !strings.ContainsAny(p, ",\"") && strings.IndexFunc(p, unicode.IsControl) < 0
}

// The daemon receives the canonical share path only after a Linux openat2 walk.
func dockerDirectoryAt(root, sub string) (*os.File, DirectoryInfo, error) {
	var info DirectoryInfo
	if !validDockerPath(sub) {
		return nil, info, invalid
	}
	base, e := os.Open(root)
	if e != nil {
		return nil, info, errors.New("Freigabe nicht erreichbar.")
	}
	defer base.Close()
	dir, e := inside(base, sub, unix.O_DIRECTORY, 0)
	if e != nil {
		return nil, info, errors.New("Ordner fehlt, ist gesperrt oder verweist auf ein anderes Ziel.")
	}
	var st unix.Stat_t
	var fs unix.Statfs_t
	if unix.Fstat(int(dir.Fd()), &st) != nil || unix.Fstatfs(int(dir.Fd()), &fs) != nil || !hasDirBits(st.Mode, 5) {
		dir.Close()
		return nil, info, errors.New("Ordnerrechte erlauben keinen Lesezugriff.")
	}
	info.UID = st.Uid
	info.GID = st.Gid
	info.Mode = fmt.Sprintf("%04o", st.Mode&0777)
	info.Writable = hasDirBits(st.Mode, 7) && fs.Flags&unix.ST_RDONLY == 0
	return dir, info, nil
}

// The regular broker runs with ProtectSystem=strict. Host write access is
// checked separately by the storage service outside this read-only namespace.
func DockerMountPath(id, sub string) (string, error) {
	root, e := SharePath(id, true)
	if e != nil {
		return "", e
	}
	dir, _, e := dockerDirectoryAt(root, sub)
	if e != nil {
		return "", e
	}
	dir.Close()
	return path.Join(root, sub), nil
}

func BrowseDockerDirectory(q DockerDirectory, create bool) (DirectoryInfo, error) {
	var info DirectoryInfo
	if !number.MatchString(q.ID) || !validDockerPath(q.Path) || create != (q.Name != "") {
		return info, invalid
	}
	if create && (strings.Contains(q.Name, "/") || !validDockerPath(q.Name) || strings.TrimSpace(q.Name) != q.Name || !validDockerPath(path.Join(q.Path, q.Name))) {
		return info, invalid
	}
	done, e := exclusive()
	if e != nil {
		return info, e
	}
	defer done()
	root, e := SharePath(q.ID, true)
	if e != nil {
		return info, e
	}
	dir, info, e := dockerDirectoryAt(root, q.Path)
	if e != nil {
		return info, e
	}
	defer dir.Close()
	if create {
		if !info.Writable {
			return info, errors.New("Der Ordner ist schreibgeschützt.")
		}
		if e = mkdir(dir, q.Name); e != nil {
			if errors.Is(e, unix.EEXIST) {
				return info, errors.New("Name bereits vorhanden.")
			}
			return info, errors.New("Ordner konnte nicht angelegt werden.")
		}
		return info, nil
	}
	entries, e := listDir(dir, false)
	if e != nil {
		return info, e
	}
	info.Folders = []string{}
	for _, v := range entries {
		if v.Directory && validDockerPath(path.Join(q.Path, v.Name)) {
			info.Folders = append(info.Folders, v.Name)
		}
	}
	sort.Strings(info.Folders)
	return info, nil
}

func CheckDockerAccess(id, sub string, write bool) error {
	root, e := SharePath(id, true)
	if e != nil {
		return e
	}
	dir, info, e := dockerDirectoryAt(root, sub)
	if e != nil {
		return e
	}
	dir.Close()
	if write && !info.Writable {
		return errors.New("Ordner ist schreibgeschützt.")
	}
	return nil
}
