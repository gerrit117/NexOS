package api

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gerrit117/nexos/internal/sysinfo"
)

func statusBody(t *testing.T, st *sysinfo.Status) map[string]any {
	t.Helper()
	e := newEnv(t)
	s := New(Config{
		Store: e.store, SetupCodePath: e.code,
		Logger:       slog.New(slog.NewTextHandler(io.Discard, nil)),
		SystemStatus: func() (*sysinfo.Status, error) { return st, nil },
	})
	e.srv.Close()
	e.srv = httptest.NewServer(s.Handler())
	t.Cleanup(e.srv.Close)
	admin := e.setupAdmin()
	code, body, _ := e.do("GET", "/api/v1/system/status", admin, nil)
	if code != http.StatusOK {
		t.Fatalf("status: %d %v", code, body)
	}
	return body
}

// Keine Sensoren und keine Schnittstellen: Listen sind leer, nie null.
func TestStatusEmptyMetricsAreEmptyLists(t *testing.T) {
	body := statusBody(t, &sysinfo.Status{Hostname: "test"})

	temps, ok := body["temps"].([]any)
	if !ok || len(temps) != 0 {
		t.Fatalf("temps = %#v, want []", body["temps"])
	}
	net, ok := body["net"].(map[string]any)
	if !ok {
		t.Fatalf("net = %#v", body["net"])
	}
	if net["rates_known"] != false {
		t.Errorf("rates_known = %#v, want false", net["rates_known"])
	}
	if ifaces, ok := net["ifaces"].([]any); !ok || len(ifaces) != 0 {
		t.Fatalf("ifaces = %#v, want []", net["ifaces"])
	}
}

// Der Vertrag mit dem Frontend: exakte Feldnamen.
func TestStatusMetricsContractFields(t *testing.T) {
	body := statusBody(t, &sysinfo.Status{
		Hostname: "test",
		Temps:    []sysinfo.Temp{{Name: "coretemp Package id 0", Celsius: 45.5}},
		Net: sysinfo.NetStats{RatesKnown: true, Ifaces: []sysinfo.IfaceRate{
			{Name: "eth0", RxRate: 1000, TxRate: 2000, RxTotal: 10, TxTotal: 20},
		}},
	})

	temps := body["temps"].([]any)
	t0 := temps[0].(map[string]any)
	if t0["name"] != "coretemp Package id 0" || t0["celsius"] != 45.5 || len(t0) != 2 {
		t.Errorf("temps[0] = %v", t0)
	}
	net := body["net"].(map[string]any)
	if net["rates_known"] != true {
		t.Errorf("rates_known = %v", net["rates_known"])
	}
	i0 := net["ifaces"].([]any)[0].(map[string]any)
	want := map[string]any{"name": "eth0", "rx_rate": 1000.0, "tx_rate": 2000.0, "rx_total": 10.0, "tx_total": 20.0}
	if len(i0) != len(want) {
		t.Fatalf("ifaces[0] = %v", i0)
	}
	for k, v := range want {
		if i0[k] != v {
			t.Errorf("ifaces[0][%s] = %v, want %v", k, i0[k], v)
		}
	}
}
