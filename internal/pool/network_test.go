package pool

import (
	"strings"
	"testing"
)

func TestSMBConnections(t *testing.T) {
	raw := `{"sessions":{"4":{"username":"nx_anna","hostname":"ipv4:192.168.1.3:1234","session_dialect":"SMB3_11"}},
 "tcons":{"1":{"session_id":"4","server_id":{"pid":"27"},"service":"Fotos"},"2":{"service":"IPC$"}},
 "open_files":{"a":{"service_path":"/vol/1","filename":"Urlaub/test.jpg","opens":{"1":{"server_id":{"pid":27},"access_mask":{"WRITE_DATA":true}}}},
 "b":{"service_path":"/vol/1","filename":"../secret","opens":{"2":{}}},
 "c":{"service_path":"/vol/2","filename":"private","opens":{"3":{}}}}}`
	list := []Folder{{Name: "Fotos", Path: "/vol/1"}}
	v, e := parseConnections([]byte(raw), list)
	if e != nil || len(v.Sessions) != 1 || len(v.Files) != 1 || v.Files[0].User != "nx_anna" || !v.Files[0].Write || v.Sessions[0].Address != "192.168.1.3" {
		t.Fatal(e, v)
	}
	raw = strings.Replace(raw, "IPC$", "Fotos", 1)
	raw = strings.Replace(raw, `"2":{"service"`, `"2":{"session_id":"5","server_id":{"pid":27},"service"`, 1)
	v, e = parseConnections([]byte(raw), list)
	if e != nil || len(v.Files) != 1 || v.Files[0].User != "" {
		t.Fatal("ambiguous", e, v)
	}
	if _, e = parseConnections([]byte("{}"), list); e == nil {
		t.Fatal("missing status")
	}
}

func TestTimeMachinePolicy(t *testing.T) {
	p := Policy{SMB: true, TimeMachine: true, Rights: map[string]string{"u:anna": "ro"}}
	n := NAS{Network: Network{Server: "NEXOS", Workgroup: "HOME"}, Users: map[string]Account{"anna": {Name: "anna"}}, Rules: map[string]Policy{"42": p}}
	if checkPolicy(n, p) {
		t.Fatal("read only")
	}
	p.Rights["u:anna"] = "rw"
	s, e := smbConfig(n, []Folder{{ID: "42", Name: "Backup", Path: volumeDir + "/42"}})
	if e != nil || !checkPolicy(n, p) || !strings.Contains(s, "vfs objects = fruit streams_xattr") || !strings.Contains(s, "fruit:time machine = yes") {
		t.Fatal(e, s)
	}
	p.SMB = false
	if checkPolicy(n, p) {
		t.Fatal("SMB off")
	}
}

func TestNFSExports(t *testing.T) {
	for _, s := range []string{"*", "0.0.0.0/0", "10.0.0.0/7", "192.168.0.2/24", "8.8.8.8", "::1", "10.0.0.1; Access_Type=RW", "localhost", "172.32.0.0/16", "127.0.0.2"} {
		if validClients([]string{s}) {
			t.Fatal(s)
		}
	}
	if validClients(nil) || validClients([]string{"10.1.1.1", "10.1.1.1/32"}) {
		t.Fatal("empty or duplicate")
	}
	r := NFSRule{Clients: []string{"192.168.1.0/24", "10.1.1.1", "172.16.0.0/12"}, ExportID: 44}
	n := NFSConfig{Rules: map[string]NFSRule{"42": r}}
	list := []Folder{{ID: "42", Path: volumeDir + "/42", Name: "Fotos"}}
	s, e := nfsConfig(n, list, 997, 985)
	if e != nil {
		t.Fatal(e)
	}
	for _, part := range []string{"Pseudo=/Fotos;", "Access_Type=None;", "Access_Type=RO;", "Squash=All_Squash;", "Anonymous_uid=997;", "Export_Id=44;", "Protocols=4;"} {
		if !strings.Contains(s, part) {
			t.Fatal(part)
		}
	}
	if _, e = nfsConfig(n, nil, 997, 985); e == nil {
		t.Fatal("missing")
	}
	if _, e = nfsConfig(n, list, 0, 985); e == nil {
		t.Fatal("root")
	}
	list[0].Path = "/etc"
	if _, e = nfsConfig(n, list, 997, 985); e == nil {
		t.Fatal("wrong mount")
	}
}
