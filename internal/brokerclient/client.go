// Package brokerclient spricht von nexos-web aus mit nexos-broker.
package brokerclient

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"time"
)

const DefaultSocket = "/run/nexos/broker.sock"

// ErrUnavailable: Broker läuft nicht oder ist nicht erreichbar.
var ErrUnavailable = errors.New("systemaktionen sind gerade nicht verfügbar")

type Client struct {
	Socket  string
	Timeout time.Duration
}

type request struct {
	Action   string `json:"action"`
	UserID   int64  `json:"userId"`
	Username string `json:"username"`
	Params   any    `json:"params,omitempty"`
}

type response struct {
	OK     bool            `json:"ok"`
	Error  string          `json:"error"`
	Result json.RawMessage `json:"result"`
}

// Call führt eine Aktion aus und dekodiert das Ergebnis nach out (darf nil sein).
func (c *Client) Call(ctx context.Context, action string, userID int64, username string, params, out any) error {
	timeout := c.Timeout
	if timeout <= 0 {
		timeout = 15 * time.Second
	}
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()

	var d net.Dialer
	conn, err := d.DialContext(ctx, "unix", c.Socket)
	if err != nil {
		return fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	defer conn.Close()
	if dl, ok := ctx.Deadline(); ok {
		_ = conn.SetDeadline(dl)
	}
	if err := json.NewEncoder(conn).Encode(request{action, userID, username, params}); err != nil {
		return fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	if uc, ok := conn.(*net.UnixConn); ok {
		_ = uc.CloseWrite()
	}
	var resp response
	if err := json.NewDecoder(conn).Decode(&resp); err != nil {
		return fmt.Errorf("%w: %v", ErrUnavailable, err)
	}
	if !resp.OK {
		return errors.New(resp.Error)
	}
	if out != nil && len(resp.Result) > 0 {
		return json.Unmarshal(resp.Result, out)
	}
	return nil
}
