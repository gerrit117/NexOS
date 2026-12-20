package api

import (
	"context"
	"crypto/sha256"
	"fmt"
	"io"
	"net"
	"net/http"
	"runtime"
	"strings"
	"testing"

	"github.com/gerrit117/nexos/internal/dockerinstall"
)

type hubTransport func(*http.Request) (*http.Response, error)

func (f hubTransport) RoundTrip(req *http.Request) (*http.Response, error) { return f(req) }

func TestHubPreview(t *testing.T) {
	original := hubClient
	t.Cleanup(func() { hubClient = original })
	blob := fmt.Sprintf(`{"os":"linux","architecture":%q,"config":{"Env":["TZ=Europe/Berlin","PATH=/bin"],"Volumes":{"/data":{}},"ExposedPorts":{"80/tcp":{}}}}`, runtime.GOARCH)
	digest := fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(blob)))
	child := fmt.Sprintf(`{"config":{"digest":%q}}`, digest)
	childDigest := fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(child)))
	index := fmt.Sprintf(`{"manifests":[{"digest":%q,"platform":{"os":"linux","architecture":"other"}},{"digest":%q,"platform":{"os":"linux","architecture":%q}}]}`, digest, childDigest, runtime.GOARCH)
	hubClient = &http.Client{Transport: hubTransport(func(req *http.Request) (*http.Response, error) {
		var body string
		switch req.URL.Path {
		case "/token":
			body = `{"token":"test"}`
		case "/v2/library/nginx/manifests/alpine":
			body = index
		case "/v2/library/nginx/manifests/" + childDigest:
			body = child
		case "/v2/library/nginx/blobs/" + digest:
			body = blob
		default:
			t.Fatal(req.URL.Path)
		}
		return &http.Response{StatusCode: 200, Body: io.NopCloser(strings.NewReader(body))}, nil
	})}
	result, err := hubPreview(t.Context(), "library/nginx", "alpine")
	if err != nil {
		t.Fatal(err)
	}
	values := result.(map[string]any)
	if values["digest"] != fmt.Sprintf("sha256:%x", sha256.Sum256([]byte(index))) {
		t.Fatal("falscher Index-Digest")
	}
	if fmt.Sprint(values["keys"]) != "[TZ]" || fmt.Sprint(values["ports"]) != "[80/tcp]" || fmt.Sprint(values["volumes"]) != "[/data]" {
		t.Fatal(result)
	}
	blob += " "
	if _, err := hubPreview(t.Context(), "library/nginx", "alpine"); err == nil {
		t.Fatal("geänderte Metadaten akzeptiert")
	}
}

func TestWizardOccupiedPort(t *testing.T) {
	ln, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	if checkPorts(context.Background(), []dockerinstall.Port{{IP: "127.0.0.1", Host: ln.Addr().(*net.TCPAddr).Port, Protocol: "tcp"}}) == nil {
		t.Fatal("belegter Port akzeptiert")
	}
}

func TestCatalogTemplates(t *testing.T) {
	if catalogError != nil || len(catalog) < 4 {
		t.Fatal("Katalog unvollständig", catalogError)
	}
	for _, a := range catalog {
		p := dockerinstall.Plan{Name: "test", Repo: a.Repo, Tag: a.Tag, Digest: "sha256:" + strings.Repeat("a", 64), Network: "bridge", Restart: "no", Env: []dockerinstall.Variable{{Key: "TZ", Value: "Europe/Berlin"}}, Ports: []dockerinstall.Port{{IP: "127.0.0.1", Host: a.Host, Container: a.Container, Protocol: "tcp"}}, Mounts: []dockerinstall.Mount{{Type: "volume", Source: "data", Target: a.Target}}}
		b, err := templatePlan(p)
		if err != nil || strings.Contains(string(b), "Europe/Berlin") || !strings.Contains(string(b), "TZ") {
			t.Fatal(a.Title, err)
		}
	}
}
