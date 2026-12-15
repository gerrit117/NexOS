package dockerplugin

import "testing"

// Tabellentest zu B2 (zweites Review): Zugangsdaten in URLs und Namen, die auf Geheimnisse hindeuten.
func TestMaskEnvTable(t *testing.T) {
	cases := []struct {
		name   string
		in     string
		masked bool
	}{
		{"Passwort mit Schrägstrich", "DB=postgres://user:pa/ss@host/db", true},
		{"einfache Zugangsdaten", "DB=postgres://user:pw@host:5432/db", true},
		{"mehrere @ in der Authority", "U=https://a@b@host/x", true},
		{"@ im Passwort und im Pfad", "U=https://user:p@ss@host/p@x", true},
		{"Token als Benutzer", "U=https://tok123@host/", true},
		{"@ nur im Pfad", "U=https://host/pfad@x", false},
		{"Token mit @ im Pfad", "U=https://host/api/user@example.org/feed", false},
		{"@ nur in der Query", "U=https://host/?mail=a@b.de", false},
		{"@ nur im Fragment", "U=https://host/#a@b", false},
		{"IPv6 ohne Zugangsdaten", "U=http://[::1]:8080/x", false},
		{"IPv6 mit Zugangsdaten", "U=http://user:pw@[::1]:8080/x", true},
		{"leeres Passwort", "U=http://user:@host/", true},
		{"nur Passwort", "U=redis://:pw@host:6379", true},
		{"ohne Schema mit Zugangsdaten", "U=user:pw@host:5432/db", true},
		{"ohne Schema, leeres Passwort", "U=user:@host", true},
		{"ohne Schema, nur Host und Port", "U=host:5432/db", false},
		{"E-Mail-Adresse", "MAIL=admin@example.org", false},
		{"mailto-Adresse", "MAIL=mailto:anna@example.org", false},
		{"mailto groß geschrieben", "MAIL=MAILTO:anna@example.org", false},
		{"Leerzeichen vor @", "U=https://host/a b@c", false},
		{"CRED", "DB_CRED=x", true},
		{"AUTH", "AUTH_HEADER=x", true},
		{"PRIVATE", "PRIVATE_PEM=x", true},
		{"COOKIE", "COOKIE=x", true},
		{"SESSION", "SESSION_ID=x", true},
		{"SIGNATURE", "WEBHOOK_SIGNATURE=x", true},
		{"SALT", "SALT=x", true},
		{"CERT", "TLS_CERT=x", true},
		{"bisherige Namen: PASSWORD", "POSTGRES_PASSWORD=x", true},
		{"bisherige Namen: KEY", "API_KEY=x", true},
		{"harmlos: PATH", "PATH=/usr/bin:/bin", false},
		{"harmlos: TZ", "TZ=Europe/Berlin", false},
		{"leerer URL-Wert", "U=", false},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			got := MaskEnv([]string{c.in})[0]
			isMasked := len(got) >= 3 && got[len(got)-3:] == "***" && got != c.in
			if isMasked != c.masked {
				t.Errorf("MaskEnv(%q) = %q, maskiert erwartet: %v", c.in, got, c.masked)
			}
		})
	}
}
