package api

import (
	"bytes"
	"errors"
	"log/slog"
	"strings"
	"testing"
)

// Dieselbe Meldung mit wechselnden Zahlen zählt als eine; ein anderer Fehler wird protokolliert.
func TestLogFritzOnce(t *testing.T) {
	var buf bytes.Buffer
	s := &Server{cfg: Config{Logger: slog.New(slog.NewTextHandler(&buf, nil))}}
	s.logFritzOnce(errors.New("zähler 339300740675 ungültig"))
	s.logFritzOnce(errors.New("zähler 339300886176 ungültig"))
	s.logFritzOnce(errors.New("zähler 7 ungültig"))
	if n := strings.Count(buf.String(), "fritzbox abfrage"); n != 1 {
		t.Fatalf("erwartet 1 meldung, bekommen %d:\n%s", n, buf.String())
	}
	s.logFritzOnce(errors.New("ganz anderer fehler"))
	if n := strings.Count(buf.String(), "fritzbox abfrage"); n != 2 {
		t.Fatalf("erwartet 2 meldungen, bekommen %d", n)
	}
}
