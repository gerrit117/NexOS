package dockerplugin

import (
	"bytes"
	"encoding/binary"
	"regexp"
	"strings"
)

// MaxLogText ist die größte Textmenge, die ein Protokoll-Abruf zurückgibt. Bei mehr bleibt das Ende.
const MaxLogText = 256 << 10

var ansiPattern = regexp.MustCompile(`\x1b\[[0-9;?]*[ -/]*[@-~]`)

// demuxLogs trennt Dockers Rahmen (8-Byte-Kopf je Block) auf. Ohne gültigen Kopf am Anfang
// (Container mit TTY) wird alles unverändert übernommen.
func demuxLogs(b []byte) []byte {
	var out bytes.Buffer
	parsed := false
	rest := b
	for len(rest) > 0 {
		if len(rest) < 8 || rest[0] > 2 || rest[1] != 0 || rest[2] != 0 || rest[3] != 0 {
			if !parsed {
				out.Write(rest)
			}
			break
		}
		parsed = true
		n := int(binary.BigEndian.Uint32(rest[4:8]))
		rest = rest[8:]
		if n > len(rest) {
			n = len(rest)
		}
		out.Write(rest[:n])
		rest = rest[n:]
	}
	return out.Bytes()
}

// sanitizeLog macht aus den Rohdaten reinen Text: gültiges UTF-8, ohne Farbcodes und Steuerzeichen.
func sanitizeLog(b []byte) string {
	s := strings.ToValidUTF8(string(b), "\uFFFD")
	s = ansiPattern.ReplaceAllString(s, "")
	s = strings.ReplaceAll(s, "\r\n", "\n")
	return strings.Map(func(r rune) rune {
		if r == '\n' || r == '\t' {
			return r
		}
		if r < 0x20 || r == 0x7f || (r >= 0x80 && r < 0xa0) {
			return -1
		}
		return r
	}, s)
}

// prepareLog liefert den Text und ob er gekürzt wurde (zu viele Rohdaten oder mehr als MaxLogText).
func prepareLog(raw []byte, rawTruncated bool) (string, bool) {
	text := sanitizeLog(demuxLogs(raw))
	truncated := rawTruncated
	if len(text) > MaxLogText {
		text = text[len(text)-MaxLogText:]
		if i := strings.IndexByte(text, '\n'); i >= 0 {
			text = text[i+1:]
		}
		text = strings.ToValidUTF8(text, "")
		truncated = true
	}
	return text, truncated
}
