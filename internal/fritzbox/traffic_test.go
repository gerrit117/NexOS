package fritzbox

import (
	"context"
	"testing"
)

func TestTraffic64(t *testing.T) {
	tr, err := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos": `<NewByteSendRate>1000</NewByteSendRate><NewByteReceiveRate>5000</NewByteReceiveRate><NewTotalBytesSent>1</NewTotalBytesSent><NewTotalBytesReceived>2</NewTotalBytesReceived><NewX_AVM_DE_TotalBytesSent64>10000000000</NewX_AVM_DE_TotalBytesSent64><NewX_AVM_DE_TotalBytesReceived64>20000000000</NewX_AVM_DE_TotalBytesReceived64>`,
	}).Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if *tr != (Traffic{SendRate: 1000, ReceiveRate: 5000, TotalSent: 10000000000, TotalReceive: 20000000000}) {
		t.Fatalf("%+v", tr)
	}
}

func TestTraffic32Fallback(t *testing.T) {
	tr, err := fakeRouter(t, map[string]string{
		svcCommon + "#GetAddonInfos": `<NewByteSendRate>1</NewByteSendRate><NewByteReceiveRate>2</NewByteReceiveRate><NewTotalBytesSent>300</NewTotalBytesSent><NewTotalBytesReceived>400</NewTotalBytesReceived>`,
	}).Traffic(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if tr.TotalSent != 300 || tr.TotalReceive != 400 {
		t.Fatalf("%+v", tr)
	}
}

// Fehlt die Aktion, muss jeder Aufruf den Fehler melden (nie nil, nil).
func TestTrafficErrorEveryTime(t *testing.T) {
	c := fakeRouter(t)
	for i := 0; i < 3; i++ {
		if tr, err := c.Traffic(context.Background()); err == nil || tr != nil {
			t.Fatalf("aufruf %d: %+v %v", i, tr, err)
		}
	}
}

func TestPortMappings(t *testing.T) {
	pm, err := fakeRouter(t, map[string]string{
		svcIP + "#GetPortMappingNumberOfEntries": `<NewPortMappingNumberOfEntries>1</NewPortMappingNumberOfEntries>`,
		svcIP + "#GetGenericPortMappingEntry":    `<NewRemoteHost></NewRemoteHost><NewExternalPort>443</NewExternalPort><NewProtocol>TCP</NewProtocol><NewInternalPort>8443</NewInternalPort><NewInternalClient>192.168.1.10</NewInternalClient><NewEnabled>1</NewEnabled><NewPortMappingDescription>nexos</NewPortMappingDescription>`,
	}).PortMappings(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	want := PortMapping{Description: "nexos", Protocol: "TCP", ExternalPort: 443, InternalPort: 8443, InternalHost: "192.168.1.10", Enabled: true}
	if len(pm) != 1 || pm[0] != want {
		t.Fatalf("%+v", pm)
	}
}

// Box ohne Portfreigabe-Aktion: leere Liste, kein Fehler.
func TestPortMappingsMissing(t *testing.T) {
	pm, err := fakeRouter(t).PortMappings(context.Background())
	if err != nil || pm == nil || len(pm) != 0 {
		t.Fatalf("%+v %v", pm, err)
	}
}
