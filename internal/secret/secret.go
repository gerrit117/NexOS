// Package secret verschlüsselt kleine Geheimnisse (z. B. 2FA-Schlüssel) für die Systemdatenbank.
// Der Schlüssel liegt getrennt von der Datenbank in einer eigenen Datei (Modus 0600).
package secret

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
)

type Box struct {
	aead   cipher.AEAD
	macKey []byte
}

// LoadOrCreate lädt den Schlüssel aus path oder erzeugt beim ersten Start einen neuen.
func LoadOrCreate(path string) (*Box, error) {
	key, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		key = make([]byte, 32)
		if _, err := rand.Read(key); err != nil {
			return nil, err
		}
		if err := os.WriteFile(path, key, 0o600); err != nil {
			return nil, err
		}
	} else if err != nil {
		return nil, err
	}
	if len(key) != 32 {
		return nil, fmt.Errorf("schlüsseldatei %s hat falsche länge", path)
	}
	return New(key)
}

func New(key []byte) (*Box, error) {
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	aead, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	mk := sha256.Sum256(append([]byte("nexos-mac-v1:"), key...))
	return &Box{aead: aead, macKey: mk[:]}, nil
}

// MAC liefert einen schlüsselgebundenen Hash, z. B. für Wiederherstellungscodes.
// Ohne die Schlüsseldatei lässt er sich auch bei kurzen Codes nicht durchprobieren.
func (b *Box) MAC(data, purpose string) string {
	m := hmac.New(sha256.New, b.macKey)
	m.Write([]byte(purpose))
	m.Write([]byte{0})
	m.Write([]byte(data))
	return hex.EncodeToString(m.Sum(nil))
}

// Seal verschlüsselt plain. purpose bindet das Ergebnis an einen Verwendungszweck,
// z. B. "totp:42", damit verschlüsselte Werte nicht zwischen Datensätzen vertauscht werden können.
func (b *Box) Seal(plain []byte, purpose string) (string, error) {
	nonce := make([]byte, b.aead.NonceSize())
	if _, err := rand.Read(nonce); err != nil {
		return "", err
	}
	out := b.aead.Seal(nonce, nonce, plain, []byte(purpose))
	return base64.RawStdEncoding.EncodeToString(out), nil
}

func (b *Box) Open(sealed, purpose string) ([]byte, error) {
	raw, err := base64.RawStdEncoding.DecodeString(sealed)
	if err != nil {
		return nil, err
	}
	n := b.aead.NonceSize()
	if len(raw) < n {
		return nil, errors.New("verschlüsselter wert zu kurz")
	}
	return b.aead.Open(nil, raw[:n], raw[n:], []byte(purpose))
}
