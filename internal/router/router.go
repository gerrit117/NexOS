// Package router beschreibt, was NexOS von einem Router braucht.
// Die FRITZ!Box ist die erste Umsetzung; weitere (z. B. OpenWrt) sind optional.
package router

import "context"

// Provider liest Zustand und Geräteliste eines Routers. Nur lesend.
type Provider interface {
	Status(ctx context.Context) (*Status, error)
	Hosts(ctx context.Context) ([]Host, error)
	Traffic(ctx context.Context) (*Traffic, error)
	PortMappings(ctx context.Context) ([]PortMapping, error)
}

// Traffic: aktuelle Raten (Byte/s) und Gesamtzähler (Byte) seit Verbindungsaufbau.
// RatesKnown=false: noch keine verlässliche Rate (z. B. erste Messung); die Raten sind dann 0.
// Totals=false: keine verlässlichen Gesamtzähler; die Summen dürfen nicht angezeigt werden.
type Traffic struct {
	SendRate     int64 `json:"send_rate"`
	ReceiveRate  int64 `json:"receive_rate"`
	TotalSent    int64 `json:"total_sent"`
	TotalReceive int64 `json:"total_received"`
	RatesKnown   bool  `json:"rates_known"`
	Totals       bool  `json:"totals"`
}

// PortMapping ist eine Portfreigabe ins Heimnetz.
type PortMapping struct {
	Description  string `json:"description"`
	Protocol     string `json:"protocol"`
	ExternalPort int64  `json:"external_port"`
	InternalPort int64  `json:"internal_port"`
	InternalHost string `json:"internal_host"`
	RemoteHost   string `json:"remote_host,omitempty"`
	Enabled      bool   `json:"enabled"`
}

type Status struct {
	Model        string `json:"model"`
	Firmware     string `json:"firmware"`
	Uptime       int64  `json:"uptime"`
	AccessType   string `json:"access_type"`
	LinkStatus   string `json:"link_status"`
	Connected    bool   `json:"connected"`
	ExternalIPv4 string `json:"external_ipv4"`
	ExternalIPv6 string `json:"external_ipv6"`
	IPv6Prefix   string `json:"ipv6_prefix"` // delegiertes Präfix, z. B. 2001:db8::/56
	UpMax        int64  `json:"up_max_kbit"`
	DownMax      int64  `json:"down_max_kbit"`
}

type Host struct {
	Name   string `json:"name"`
	IP     string `json:"ip"`
	MAC    string `json:"mac,omitempty"`
	Link   string `json:"link,omitempty"` // "lan", "wlan" oder leer
	Active bool   `json:"active"`
	// Von NexOS ergänzt: unbestätigter IP-Wechsel (leer = keiner).
	PrevIP      string `json:"prev_ip,omitempty"`
	IPChangedAt int64  `json:"ip_changed_at,omitempty"` // Unix-Sekunden
}
