package store

import (
	"context"
	"path/filepath"
	"strings"
	"testing"
)

func TestFritzboxRoundTrip(t *testing.T) {
	st, err := Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	ctx := context.Background()

	if c, err := st.Fritzbox(ctx); err != nil || c != nil {
		t.Fatalf("leer erwartet: %v %v", c, err)
	}
	pin := strings.Repeat("ab", 32)
	if err := st.SetFritzbox(ctx, FritzboxConfig{Addr: "fritz.box", Port: 49443, PinSHA256: pin}); err == nil {
		t.Fatal("hostname muss abgelehnt werden")
	}
	if err := st.SetFritzbox(ctx, FritzboxConfig{Addr: "192.168.1.1", Port: 49443, Username: "nexos", Password: "versiegelt", PinSHA256: pin}); err != nil {
		t.Fatal(err)
	}
	if err := st.SetFritzbox(ctx, FritzboxConfig{Addr: "192.168.1.1", Port: 49443, Username: "nexos2", Password: "v2", PinSHA256: pin}); err != nil {
		t.Fatal(err)
	}
	c, err := st.Fritzbox(ctx)
	if err != nil || c == nil || c.Username != "nexos2" || c.Password != "v2" || c.UpdatedAt == 0 {
		t.Fatalf("%+v %v", c, err)
	}
	if err := st.DeleteFritzbox(ctx); err != nil {
		t.Fatal(err)
	}
	if c, _ := st.Fritzbox(ctx); c != nil {
		t.Fatal("nach löschen leer erwartet")
	}
}
