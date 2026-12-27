package dockerplugin

import (
	"context"
	"sort"
	"strings"
)

// Only expose accounting fields. Engine responses also contain commands,
// labels and build descriptions that do not belong in the dashboard.
type DiskItem struct {
	Name   string   `json:"name"`
	Bytes  *int64   `json:"bytes"`
	Users  []string `json:"users,omitempty"`
	Unused bool     `json:"unused,omitempty"`
	Shared *int64   `json:"shared,omitempty"`
	State  string   `json:"state,omitempty"`
}
type DiskGroup struct {
	Bytes       *int64     `json:"bytes"`
	Reclaimable *int64     `json:"reclaimable"`
	Items       []DiskItem `json:"items"`
}
type DiskReport struct {
	Root       string    `json:"root"`
	Driver     string    `json:"driver"`
	Images     DiskGroup `json:"images"`
	Containers DiskGroup `json:"containers"`
	Volumes    DiskGroup `json:"volumes"`
	Cache      DiskGroup `json:"cache"`
}

type dfImage struct {
	ID                           string
	RepoTags                     []string
	Size, SharedSize, Containers *int64
}
type dfContainer struct {
	ID, ImageID, State string
	Names              []string
	SizeRw             *int64
	Mounts             []struct{ Type, Name string }
}
type dfVolume struct {
	Name      string
	UsageData *struct{ Size, RefCount *int64 }
}
type dfCache struct {
	ID            string
	Size          *int64
	InUse, Shared *bool
}
type dfUsage[T any] struct {
	TotalSize, Reclaimable *int64
	Items                  []T
}
type diskResponse struct {
	LayersSize      *int64
	Images          []dfImage
	Containers      []dfContainer
	Volumes         []dfVolume
	BuildCache      []dfCache
	ImageUsage      dfUsage[dfImage]
	ContainerUsage  dfUsage[dfContainer]
	VolumeUsage     dfUsage[dfVolume]
	BuildCacheUsage dfUsage[dfCache]
}

func known(n *int64) *int64 {
	if n != nil && *n >= 0 {
		return n
	}
	return nil
}
func group[T any](u dfUsage[T]) DiskGroup {
	return DiskGroup{Bytes: known(u.TotalSize), Reclaimable: known(u.Reclaimable), Items: []DiskItem{}}
}
func (g *DiskGroup) finish(sum bool, complete bool) {
	sort.Slice(g.Items, func(i, j int) bool {
		a, b := g.Items[i], g.Items[j]
		if a.Bytes == nil {
			return b.Bytes == nil && a.Name < b.Name
		}
		if b.Bytes == nil {
			return true
		}
		if *a.Bytes == *b.Bytes {
			return a.Name < b.Name
		}
		return *a.Bytes > *b.Bytes
	})
	if g.Bytes != nil || !complete || (!sum && len(g.Items) > 0) {
		return
	}
	var total int64
	for _, r := range g.Items {
		if r.Bytes == nil {
			return
		}
		total += *r.Bytes
		if total < 0 {
			return
		}
	}
	g.Bytes = &total
}
func references(m map[string][]string, id, name string) {
	if id == "" {
		return
	}
	users := m[id]
	if len(users) == 0 || users[len(users)-1] != name {
		m[id] = append(users, name)
	}
}
func (d diskResponse) report() DiskReport {
	if d.Images == nil {
		d.Images = d.ImageUsage.Items
	}
	if d.Containers == nil {
		d.Containers = d.ContainerUsage.Items
	}
	if d.Volumes == nil {
		d.Volumes = d.VolumeUsage.Items
	}
	if d.BuildCache == nil {
		d.BuildCache = d.BuildCacheUsage.Items
	}
	r := DiskReport{Images: group(d.ImageUsage), Volumes: group(d.VolumeUsage), Containers: group(d.ContainerUsage), Cache: group(d.BuildCacheUsage)}
	if r.Images.Bytes == nil {
		r.Images.Bytes = known(d.LayersSize)
	}
	images, volumes := map[string][]string{}, map[string][]string{}
	for _, c := range d.Containers {
		name := shortID(c.ID)
		if len(c.Names) > 0 {
			name = strings.TrimPrefix(c.Names[0], "/")
		}
		references(images, fullID(c.ImageID), name)
		for _, m := range c.Mounts {
			if m.Type == "volume" {
				references(volumes, m.Name, name)
			}
		}
		r.Containers.Items = append(r.Containers.Items, DiskItem{Name: name, Bytes: known(c.SizeRw), State: c.State})
	}
	for _, i := range d.Images {
		name := shortID(i.ID)
		if len(i.RepoTags) > 0 && i.RepoTags[0] != "<none>:<none>" {
			name = strings.Join(i.RepoTags, ", ")
		}
		users := images[fullID(i.ID)]
		r.Images.Items = append(r.Images.Items, DiskItem{Name: name, Bytes: known(i.Size), Shared: known(i.SharedSize), Users: users, Unused: len(users) == 0 && i.Containers != nil && *i.Containers == 0})
	}
	for _, v := range d.Volumes {
		row := DiskItem{Name: v.Name, Users: volumes[v.Name]}
		if u := v.UsageData; u != nil {
			row.Bytes = known(u.Size)
			row.Unused = len(row.Users) == 0 && u.RefCount != nil && *u.RefCount == 0
		}
		r.Volumes.Items = append(r.Volumes.Items, row)
	}
	for _, b := range d.BuildCache {
		r.Cache.Items = append(r.Cache.Items, DiskItem{Name: shortID(b.ID), Bytes: known(b.Size), Unused: b.InUse != nil && !*b.InUse && b.Shared != nil && !*b.Shared})
	}
	r.Images.finish(false, d.Images != nil)
	r.Containers.finish(true, d.Containers != nil)
	r.Volumes.finish(true, d.Volumes != nil)
	r.Cache.finish(false, d.BuildCache != nil)
	return r
}

func (c *Client) Disk(ctx context.Context) (DiskReport, error) {
	info, err := c.Info(ctx)
	if err != nil {
		return DiskReport{}, err
	}
	var raw diskResponse
	if err = c.getJSON(ctx, "/system/df", nil, &raw); err != nil {
		return DiskReport{}, err
	}
	report := raw.report()
	report.Root, report.Driver = info.RootDir, info.StorageDriver
	return report, nil
}
