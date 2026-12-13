package store

import (
	"context"
	"errors"
	"path/filepath"
	"testing"
	"time"
)

func TestHostIPChange(t *testing.T) {
	ctx := context.Background()
	st, err := Open(filepath.Join(t.TempDir(), "t.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer st.Close()
	week := 7 * 24 * time.Hour
	t0 := time.Unix(1_800_000_000, 0)

	// erstes Auftauchen: kein Hinweis
	ch, err := st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.10", "": "192.168.1.5"}, t0, week)
	if err != nil || len(ch) != 0 {
		t.Fatalf("%v %v", ch, err)
	}
	// gleiche IP: kein Hinweis
	if ch, _ := st.ObserveHostIPs(ctx, map[string]string{"AA:BB:CC:00:00:01": "192.168.1.10"}, t0.Add(time.Hour), week); len(ch) != 0 {
		t.Fatalf("%v", ch)
	}
	// Wechsel: Hinweis mit alter IP und Zeit
	t1 := t0.Add(2 * time.Hour)
	ch, _ = st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.42"}, t1, week)
	if c, ok := ch["AA:BB:CC:00:00:01"]; !ok || c.PrevIP != "192.168.1.10" || !c.ChangedAt.Equal(t1) {
		t.Fatalf("%v", ch)
	}
	// bleibt sichtbar, auch wenn die Zeit weiterläuft
	if ch, _ := st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.42"}, t1.Add(24*time.Hour), week); len(ch) != 1 {
		t.Fatalf("%v", ch)
	}
	// nach 7 Tagen weg
	if ch, _ := st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.42"}, t1.Add(week), week); len(ch) != 0 {
		t.Fatalf("%v", ch)
	}
	// neuer Wechsel, dann gesehen
	st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.43"}, t1.Add(week+time.Hour), week)
	if err := st.AckHostIP(ctx, "aa:bb:cc:00:00:01"); err != nil {
		t.Fatal(err)
	}
	if ch, _ := st.ObserveHostIPs(ctx, map[string]string{"aa:bb:cc:00:00:01": "192.168.1.43"}, t1.Add(week+2*time.Hour), week); len(ch) != 0 {
		t.Fatalf("nach gesehen: %v", ch)
	}
	if err := st.AckHostIP(ctx, "ff:ff:ff:ff:ff:ff"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("%v", err)
	}
}
