package auth

import (
	"regexp"
	"strings"
	"testing"
	"time"
)

// Testwerte aus RFC 6238, Anhang B (SHA-1), auf 6 Ziffern gekürzt.
func TestTOTPRFCVectors(t *testing.T) {
	secret := []byte("12345678901234567890")
	cases := map[int64]string{
		59:         "287082",
		1111111109: "081804",
		1111111111: "050471",
		1234567890: "005924",
		2000000000: "279037",
	}
	for ts, want := range cases {
		if got := TOTPCode(secret, time.Unix(ts, 0)); got != want {
			t.Errorf("t=%d: erwartet %s, bekam %s", ts, want, got)
		}
	}
}

func TestVerifyTOTPNoReuse(t *testing.T) {
	secret, err := NewTOTPSecret()
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0)
	code := TOTPCode(secret, now)
	counter, ok := VerifyTOTP(secret, code, now, 0)
	if !ok {
		t.Fatal("gültiger code abgelehnt")
	}
	if _, ok := VerifyTOTP(secret, code, now, counter); ok {
		t.Fatal("derselbe code wurde zweimal akzeptiert")
	}
	// Code mit Leerzeichen ("123 456") wird akzeptiert.
	if _, ok := VerifyTOTP(secret, code[:3]+" "+code[3:], now, 0); !ok {
		t.Fatal("code mit leerzeichen abgelehnt")
	}
}

func TestVerifyTOTPWindow(t *testing.T) {
	secret, _ := NewTOTPSecret()
	now := time.Unix(1_800_000_000, 0)
	if _, ok := VerifyTOTP(secret, TOTPCode(secret, now.Add(-30*time.Second)), now, 0); !ok {
		t.Error("code aus dem vorherigen zeitfenster abgelehnt")
	}
	if _, ok := VerifyTOTP(secret, TOTPCode(secret, now.Add(-120*time.Second)), now, 0); ok {
		t.Error("zu alter code akzeptiert")
	}
	for _, bad := range []string{"", "12345", "1234567", "abcdef"} {
		if _, ok := VerifyTOTP(secret, bad, now, 0); ok {
			t.Errorf("ungültige eingabe %q akzeptiert", bad)
		}
	}
}

func TestTOTPURI(t *testing.T) {
	uri := TOTPURI([]byte("12345678901234567890"), "NexOS", "admin")
	if !strings.HasPrefix(uri, "otpauth://totp/NexOS:admin?") || !strings.Contains(uri, "secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ") {
		t.Fatalf("unerwartete uri: %s", uri)
	}
}

func TestRecoveryCodes(t *testing.T) {
	codes, err := NewRecoveryCodes(10)
	if err != nil {
		t.Fatal(err)
	}
	re := regexp.MustCompile(`^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$`)
	seen := map[string]bool{}
	for _, c := range codes {
		if !re.MatchString(c) {
			t.Errorf("falsches format: %s", c)
		}
		if seen[c] {
			t.Errorf("doppelter code: %s", c)
		}
		seen[c] = true
		if got := NormalizeRecoveryCode(" " + strings.ToLower(strings.ReplaceAll(c, "-", "")) + " "); got != c {
			t.Errorf("normalisierung: %s -> %s", c, got)
		}
	}
}
