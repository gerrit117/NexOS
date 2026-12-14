package fritzbox

import (
	"context"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

// ErrNoService: die Box bietet den Dienst laut tr64desc.xml nicht an.
var ErrNoService = errors.New("fritzbox: dienst wird von diesem gerät nicht angeboten")

type descService struct {
	Type    string `xml:"serviceType"`
	Control string `xml:"controlURL"`
}

// control liefert den Steuerpfad für einen Diensttyp; die Beschreibung wird einmal geladen.
func (c *Client) control(ctx context.Context, svc string) (string, error) {
	c.dmu.Lock()
	defer c.dmu.Unlock()
	if c.ctl == nil {
		m, err := c.loadDesc(ctx, "/tr64desc.xml")
		if err != nil {
			return "", err
		}
		c.ctl, c.igdOK = m, false
	}
	// IGD-Beschreibung ist optional; dort bietet AVM u. a. die IPv6-Abfragen an.
	// Schlägt sie fehl, höchstens einmal pro Minute erneut versuchen.
	if !c.igdOK && !time.Now().Before(c.igdNext) {
		if igd, err := c.loadDesc(ctx, "/igddesc.xml"); err == nil {
			for k, v := range igd {
				if _, ok := c.ctl[k]; !ok {
					c.ctl[k] = v
				}
			}
			c.igdOK = true
		} else if errors.Is(err, ErrPin) {
			return "", err
		} else {
			c.igdNext = time.Now().Add(time.Minute)
		}
	}
	p, ok := c.ctl[svc]
	if !ok {
		return "", fmt.Errorf("%w: %s", ErrNoService, svc)
	}
	return p, nil
}

func (c *Client) loadDesc(ctx context.Context, path string) (map[string]string, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.base+path, nil)
	if err != nil {
		return nil, err
	}
	resp, err := c.hc.Do(req)
	if err != nil {
		if errors.Is(err, ErrPin) {
			return nil, ErrPin
		}
		return nil, err
	}
	defer drain(resp)
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("fritzbox: %s http %d", path, resp.StatusCode)
	}
	return parseDesc(io.LimitReader(resp.Body, 1<<20))
}

// parseDesc sammelt alle <service>-Einträge, auch aus verschachtelten Geräten.
func parseDesc(r io.Reader) (map[string]string, error) {
	dec := xml.NewDecoder(r)
	out := map[string]string{}
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, fmt.Errorf("fritzbox: tr64desc.xml unlesbar: %w", err)
		}
		se, ok := tok.(xml.StartElement)
		if !ok || se.Name.Local != "service" {
			continue
		}
		var s descService
		if err := dec.DecodeElement(&s, &se); err != nil {
			return nil, fmt.Errorf("fritzbox: tr64desc.xml unlesbar: %w", err)
		}
		t, ctl := strings.TrimSpace(s.Type), strings.TrimSpace(s.Control)
		if t == "" || !strings.HasPrefix(ctl, "/") || strings.Contains(ctl, "..") || strings.Contains(ctl, "//") {
			continue
		}
		if _, dup := out[t]; !dup {
			out[t] = ctl
		}
	}
	if len(out) == 0 {
		return nil, errors.New("fritzbox: tr64desc.xml enthält keine dienste")
	}
	return out, nil
}
