package dockerplugin

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func TestDockerDisk(t *testing.T) {
	f, c := newFake(t, func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/system/df" {
			fakeDockerHandler(w, r)
			return
		}
		w.Write([]byte(`{
   "LayersSize":125,"Images":[{"Id":"sha256:abc","RepoTags":["web:1"],"Size":100,"Containers":0,"SharedSize":75},{"Id":"ef","Size":100,"Containers":0,"SharedSize":75}],
   "Containers":[{"Names":["/web"],"State":"exited","ImageID":"abc","SizeRw":12,"SizeRootFs":500,"Command":"hidden","Mounts":[{"Type":"volume","Name":"x"},{"Type":"volume","Name":"x"}]}],
   "Volumes":[{"Name":"x","UsageData":{"RefCount":0,"Size":12}},{"Name":"z","UsageData":{"RefCount":0,"Size":-1}},{"Name":"external"}],
   "BuildCache":[{"ID":"123","Description":"hidden","InUse":false,"Shared":true,"Size":9}],
   "BuildCacheUsage":{"TotalSize":9,"Reclaimable":0}
  }`))
	})
	s := &Server{Docker: c}
	if do(s, "GET", "/disk", "").Code != 403 || do(s, "POST", "/disk", PermRead).Code != 405 || len(f.requests()) != 0 {
		t.Fatal("route guard")
	}
	rec := do(s, "GET", "/disk", PermRead)
	var d DiskReport
	if rec.Code != 200 || strings.Contains(rec.Body.String(), "hidden") || json.Unmarshal(rec.Body.Bytes(), &d) != nil {
		t.Fatal(rec.Body)
	}
	if d.Root != "/var/lib/docker" || *d.Images.Bytes != 125 || *d.Containers.Bytes != 12 || d.Volumes.Bytes != nil || *d.Cache.Bytes != 9 || d.Cache.Items[0].Unused {
		t.Fatal(d)
	}
	if d.Volumes.Items[0].Unused || len(d.Volumes.Items[0].Users) != 1 || !d.Volumes.Items[2].Unused || d.Volumes.Items[1].Unused {
		t.Fatal(d.Volumes)
	}
	for _, i := range d.Images.Items {
		if i.Unused != (i.Name == "ef") {
			t.Fatal(i)
		}
	}
}

func TestDiskSummaryOnly(t *testing.T) {
	var raw diskResponse
	if e := json.Unmarshal([]byte(`{"ImageUsage":{"TotalSize":42,"Reclaimable":9,"Items":[{"Id":"abc","Size":123,"Containers":0}]},"Volumes":[],"Containers":[{"SizeRw":-1}]}`), &raw); e != nil {
		t.Fatal(e)
	}
	r := raw.report()
	if *r.Images.Bytes != 42 || *r.Images.Reclaimable != 9 || len(r.Images.Items) != 1 || *r.Volumes.Bytes != 0 || r.Containers.Bytes != nil || r.Cache.Bytes != nil {
		t.Fatal(r)
	}
}
