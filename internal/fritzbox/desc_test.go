package fritzbox

import (
	"context"
	"errors"
	"strings"
	"testing"
)

const sampleDesc = `<?xml version="1.0"?>
<root xmlns="urn:dslforum-org:device-1-0"><device>
 <serviceList>
  <service><serviceType>urn:dslforum-org:service:DeviceInfo:1</serviceType><controlURL>/upnp/control/deviceinfo</controlURL></service>
  <service><serviceType>urn:dslforum-org:service:Böse:1</serviceType><controlURL>/../etc</controlURL></service>
  <service><serviceType>urn:dslforum-org:service:Extern:1</serviceType><controlURL>https://evil/x</controlURL></service>
 </serviceList>
 <deviceList><device><deviceList><device><serviceList>
  <service><serviceType>urn:dslforum-org:service:WANIPConnection:1</serviceType><controlURL>/upnp/control/wanipconnection1</controlURL></service>
 </serviceList></device></deviceList></device></deviceList>
</device></root>`

func TestParseDesc(t *testing.T) {
	m, err := parseDesc(strings.NewReader(sampleDesc))
	if err != nil {
		t.Fatal(err)
	}
	if m[svcDevice] != "/upnp/control/deviceinfo" {
		t.Fatalf("deviceinfo: %q", m[svcDevice])
	}
	if m[svcIP] != "/upnp/control/wanipconnection1" {
		t.Fatalf("verschachtelter dienst fehlt: %v", m)
	}
	if len(m) != 2 {
		t.Fatalf("ungültige pfade dürfen nicht übernommen werden: %v", m)
	}
}

func TestParseDescEmpty(t *testing.T) {
	if _, err := parseDesc(strings.NewReader(`<root/>`)); err == nil {
		t.Fatal("leere beschreibung muss fehler liefern")
	}
}

func TestControlMissingService(t *testing.T) {
	// igdOK: Beschreibungen gelten als geladen, es wird nichts nachgeladen.
	c := &Client{ctl: map[string]string{svcDevice: "/x"}, igdOK: true}
	if _, err := c.control(context.Background(), svcHosts); !errors.Is(err, ErrNoService) {
		t.Fatalf("erwartet ErrNoService, bekommen %v", err)
	}
}
