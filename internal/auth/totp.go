package auth

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha1"
	"encoding/base32"
	"encoding/binary"
	"fmt"
	"net/url"
	"strings"
	"time"
)

// TOTP nach RFC 6238: SHA-1, 6 Ziffern, 30 Sekunden. Das ist das Verfahren,
// das alle gängigen Authenticator-Apps unterstützen.
const (
	totpPeriod = 30
	totpDigits = 6
	totpSkew   = 1 // ein Zeitfenster davor und danach wegen ungenauer Uhren
)

var b32 = base32.StdEncoding.WithPadding(base32.NoPadding)

func NewTOTPSecret() ([]byte, error) {
	s := make([]byte, 20)
	_, err := rand.Read(s)
	return s, err
}

func TOTPSecretString(secret []byte) string { return b32.EncodeToString(secret) }

// TOTPURI erzeugt den Inhalt des QR-Codes für Authenticator-Apps.
func TOTPURI(secret []byte, issuer, account string) string {
	label := url.PathEscape(issuer + ":" + account)
	q := url.Values{}
	q.Set("secret", TOTPSecretString(secret))
	q.Set("issuer", issuer)
	q.Set("algorithm", "SHA1")
	q.Set("digits", fmt.Sprint(totpDigits))
	q.Set("period", fmt.Sprint(totpPeriod))
	return "otpauth://totp/" + label + "?" + q.Encode()
}

func totpAt(secret []byte, counter uint64) string {
	var msg [8]byte
	binary.BigEndian.PutUint64(msg[:], counter)
	mac := hmac.New(sha1.New, secret)
	mac.Write(msg[:])
	sum := mac.Sum(nil)
	off := sum[len(sum)-1] & 0x0f
	v := binary.BigEndian.Uint32(sum[off:off+4]) & 0x7fffffff
	return fmt.Sprintf("%06d", v%1_000_000)
}

// TOTPCode liefert den Code zu einem Zeitpunkt (für Tests).
func TOTPCode(secret []byte, t time.Time) string {
	return totpAt(secret, uint64(t.Unix()/totpPeriod))
}

// VerifyTOTP prüft code und liefert das passende Zeitfenster. Ein Code wird nur akzeptiert,
// wenn sein Zeitfenster neuer ist als lastCounter, damit er nicht zweimal verwendet werden kann.
func VerifyTOTP(secret []byte, code string, now time.Time, lastCounter uint64) (uint64, bool) {
	code = strings.ReplaceAll(strings.TrimSpace(code), " ", "")
	if len(code) != totpDigits {
		return 0, false
	}
	cur := uint64(now.Unix() / totpPeriod)
	for d := -totpSkew; d <= totpSkew; d++ {
		c := uint64(int64(cur) + int64(d))
		if c <= lastCounter {
			continue
		}
		if ConstantTimeEqual(totpAt(secret, c), code) {
			return c, true
		}
	}
	return 0, false
}

// NewRecoveryCodes erzeugt n einmalig nutzbare Wiederherstellungscodes, z. B. "7KQF-M2XD".
func NewRecoveryCodes(n int) ([]string, error) {
	const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
	out := make([]string, n)
	for i := range out {
		b := make([]byte, 8)
		if _, err := rand.Read(b); err != nil {
			return nil, err
		}
		var sb strings.Builder
		for j, v := range b {
			if j == 4 {
				sb.WriteByte('-')
			}
			sb.WriteByte(alphabet[int(v)%len(alphabet)])
		}
		out[i] = sb.String()
	}
	return out, nil
}

func NormalizeRecoveryCode(c string) string {
	c = strings.ToUpper(strings.ReplaceAll(strings.ReplaceAll(strings.TrimSpace(c), " ", ""), "-", ""))
	if len(c) == 8 {
		return c[:4] + "-" + c[4:]
	}
	return c
}
