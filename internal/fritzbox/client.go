// Package fritzbox spricht TR-064 mit einer FRITZ!Box.
// Nur IP-Adressen, TLS mit festem Zertifikats-Pin, Digest-Anmeldung.
package fritzbox

import (
	"bytes"
	"context"
	"crypto/md5"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"crypto/tls"
	"encoding/hex"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

var (
	ErrPin  = errors.New("zertifikat der fritzbox passt nicht zum gemerkten fingerabdruck")
	ErrAuth = errors.New("anmeldung an der fritzbox abgelehnt")
	// ErrNoAction: die Box kennt die Aktion nicht (UPnP-Fehler 401 "Invalid Action").
	ErrNoAction = errors.New("aktion bei der fritzbox nicht vorhanden")
)

// blocked sind Felder, die NexOS nie weitergibt oder speichert.
var blocked = map[string]bool{
	"NewUserName": true, "NewPassword": true, "NewDeviceLog": true,
	"NewSerialNumber": true, "NewProvisioningCode": true,
}

type Config struct {
	Addr     string // IP-Adresse, kein Hostname
	Port     int    // Standard 49443
	User     string
	Password string
	Pin      [32]byte // SHA-256 des Zertifikats (DER)
	Timeout  time.Duration
}

type Client struct {
	cfg     Config
	base    string
	hc      *http.Client
	mu      sync.Mutex
	nc      int
	dmu     sync.Mutex
	ctl     map[string]string // serviceType -> controlURL aus tr64desc.xml
	igdOK   bool              // igddesc.xml erfolgreich eingelesen
	igdNext time.Time         // frühester nächster Versuch für igddesc.xml

	noAddon   atomic.Bool // GetAddonInfos fehlt auf dieser Box: gleich die Zähler nutzen
	noMonitor atomic.Bool // X_AVM-DE_GetOnlineMonitor fehlt auf dieser Box
	tmu       sync.Mutex  // schützt die Zählerstände unten
	last      *counterSample
	rateS     int64 // zuletzt berechnete Raten (Byte/s)
	rateR     int64
	rateOK    bool
	clock     func() time.Time // nil = time.Now; Tests setzen eine eigene Uhr
}

func New(cfg Config) (*Client, error) {
	ip := net.ParseIP(cfg.Addr)
	if ip == nil {
		return nil, fmt.Errorf("fritzbox: %q ist keine ip-adresse", cfg.Addr)
	}
	if cfg.Port == 0 {
		cfg.Port = 49443
	}
	if cfg.Timeout == 0 {
		cfg.Timeout = 8 * time.Second
	}
	pin := cfg.Pin
	tc := &tls.Config{
		MinVersion: tls.VersionTLS12,
		// Selbstsigniertes Zertifikat: die CA-Prüfung ersetzt VerifyConnection
		// durch einen exakten Vergleich mit dem gemerkten Fingerabdruck.
		InsecureSkipVerify: true,
		VerifyConnection: func(cs tls.ConnectionState) error {
			if len(cs.PeerCertificates) == 0 {
				return ErrPin
			}
			got := sha256.Sum256(cs.PeerCertificates[0].Raw)
			if subtle.ConstantTimeCompare(got[:], pin[:]) != 1 {
				return ErrPin
			}
			return nil
		},
	}
	return &Client{
		cfg:  cfg,
		base: "https://" + net.JoinHostPort(ip.String(), strconv.Itoa(cfg.Port)),
		hc: &http.Client{Timeout: cfg.Timeout, Transport: &http.Transport{TLSClientConfig: tc,
			// Die Box verwirft ruhende Verbindungen still; nur wenige und kurz halten.
			IdleConnTimeout: 30 * time.Second, MaxConnsPerHost: 2, MaxIdleConnsPerHost: 1},
			CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }},
	}, nil
}

// Call führt eine TR-064-Aktion aus und liefert die New*-Felder der Antwort.
// Der Steuerpfad kommt aus der tr64desc.xml der Box.
func (c *Client) Call(ctx context.Context, service, action string, args map[string]string) (map[string]string, error) {
	control, err := c.control(ctx, service)
	if err != nil {
		return nil, err
	}
	var a strings.Builder
	for k, v := range args {
		a.WriteString("<" + k + ">")
		xml.EscapeText(&a, []byte(v))
		a.WriteString("</" + k + ">")
	}
	body := []byte(fmt.Sprintf(`<?xml version="1.0" encoding="utf-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" s:encodingStyle="http://schemas.xmlsoap.org/soap/encoding/"><s:Body><u:%s xmlns:u="%s">%s</u:%s></s:Body></s:Envelope>`,
		action, service, a.String(), action))
	soapAction := `"` + service + "#" + action + `"`

	// Erster Versuch immer mit vollem Inhalt, sonst antwortet die Box mit 500.
	resp, err := c.post(ctx, control, soapAction, body, "")
	if err != nil {
		return nil, err
	}
	if resp.StatusCode == http.StatusUnauthorized {
		ch := resp.Header.Get("WWW-Authenticate")
		drain(resp)
		auth, err := c.digest(ch, control)
		if err != nil {
			return nil, err
		}
		if resp, err = c.post(ctx, control, soapAction, body, auth); err != nil {
			return nil, err
		}
		if resp.StatusCode == http.StatusUnauthorized {
			drain(resp)
			return nil, ErrAuth
		}
	}
	defer drain(resp)
	out, fault, err := parse(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return nil, fmt.Errorf("fritzbox %s: antwort unlesbar: %w", action, err)
	}
	if resp.StatusCode != http.StatusOK {
		if fault != "" {
			if fault == "401" || strings.HasPrefix(fault, "401 ") {
				return nil, fmt.Errorf("%w: fritzbox %s: fehler %s", ErrNoAction, action, fault)
			}
			return nil, fmt.Errorf("fritzbox %s: fehler %s", action, fault)
		}
		return nil, fmt.Errorf("fritzbox %s: http %d", action, resp.StatusCode)
	}
	return out, nil
}

func (c *Client) post(ctx context.Context, path, soapAction string, body []byte, auth string) (*http.Response, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, c.base+path, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", `text/xml; charset="utf-8"`)
	req.Header.Set("SOAPAction", soapAction)
	if auth != "" {
		req.Header.Set("Authorization", auth)
	}
	resp, err := c.hc.Do(req)
	if err != nil && errors.Is(err, ErrPin) {
		return nil, ErrPin
	}
	return resp, err
}

// CloseIdleConnections schließt ruhende Verbindungen zur Box.
func (c *Client) CloseIdleConnections() { c.hc.CloseIdleConnections() }

func drain(r *http.Response) { io.Copy(io.Discard, io.LimitReader(r.Body, 1<<20)); r.Body.Close() }

func md5hex(s string) string { h := md5.Sum([]byte(s)); return hex.EncodeToString(h[:]) }

// digest baut den Authorization-Header (RFC 2617, qop=auth, MD5).
func (c *Client) digest(header, uri string) (string, error) {
	if !strings.HasPrefix(strings.ToLower(header), "digest ") {
		return "", ErrAuth
	}
	p := parseParams(header[7:])
	if p["realm"] == "" || p["nonce"] == "" {
		return "", ErrAuth
	}
	c.mu.Lock()
	c.nc++
	nc := fmt.Sprintf("%08x", c.nc)
	c.mu.Unlock()
	b := make([]byte, 8)
	rand.Read(b)
	cnonce := hex.EncodeToString(b)
	ha1 := md5hex(c.cfg.User + ":" + p["realm"] + ":" + c.cfg.Password)
	ha2 := md5hex("POST:" + uri)
	resp := md5hex(strings.Join([]string{ha1, p["nonce"], nc, cnonce, "auth", ha2}, ":"))
	h := fmt.Sprintf(`Digest username=%q, realm=%q, nonce=%q, uri=%q, qop=auth, nc=%s, cnonce=%q, response=%q, algorithm=MD5`,
		c.cfg.User, p["realm"], p["nonce"], uri, nc, cnonce, resp)
	if o := p["opaque"]; o != "" {
		h += fmt.Sprintf(`, opaque=%q`, o)
	}
	return h, nil
}

func parseParams(s string) map[string]string {
	out := map[string]string{}
	for len(s) > 0 {
		s = strings.TrimLeft(s, " ,")
		eq := strings.IndexByte(s, '=')
		if eq < 0 {
			break
		}
		k := strings.ToLower(strings.TrimSpace(s[:eq]))
		s = s[eq+1:]
		var v string
		if strings.HasPrefix(s, `"`) {
			end := strings.IndexByte(s[1:], '"')
			if end < 0 {
				break
			}
			v, s = s[1:end+1], s[end+2:]
		} else if i := strings.IndexByte(s, ','); i >= 0 {
			v, s = s[:i], s[i:]
		} else {
			v, s = s, ""
		}
		out[k] = strings.TrimSpace(v)
	}
	return out
}

// parse sammelt alle New*-Felder (ohne gesperrte) und eine UPnP-Fehlermeldung.
func parse(r io.Reader) (map[string]string, string, error) {
	dec := xml.NewDecoder(r)
	out := map[string]string{}
	var cur, code, desc string
	var buf strings.Builder
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, "", err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			cur = t.Name.Local
			buf.Reset()
		case xml.CharData:
			if cur != "" {
				buf.Write(t)
			}
		case xml.EndElement:
			if cur == t.Name.Local {
				v := buf.String()
				switch {
				case cur == "errorCode":
					code = v
				case cur == "errorDescription":
					desc = v
				case strings.HasPrefix(cur, "New") && !blocked[cur]:
					out[cur] = v
				}
			}
			cur = ""
		}
	}
	fault := ""
	if code != "" {
		fault = strings.TrimSpace(code + " " + desc)
	}
	return out, fault, nil
}
