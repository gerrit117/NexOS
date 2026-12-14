package store

import (
	"context"
	"errors"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func notifStore(t *testing.T) *Store {
	t.Helper()
	st, err := Open(filepath.Join(t.TempDir(), "n.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	return st
}

func nn(key, sev string) NewNotification {
	return NewNotification{Key: key, Severity: sev, Resource: "Systemplatte", Title: "titel", Diagnosis: "diagnose", Recommendation: "empfehlung"}
}

func mustRaise(t *testing.T, st *Store, in NewNotification) (*Notification, bool) {
	t.Helper()
	n, changed, err := st.RaiseNotification(context.Background(), in)
	if err != nil {
		t.Fatal(err)
	}
	return n, changed
}

func TestNotificationMigration(t *testing.T) {
	if len(migrations) < 6 || !strings.Contains(migrations[5], "notifications") {
		t.Fatal("migrationsschritt 6 fehlt oder ist nicht die tabelle notifications")
	}
	st := notifStore(t)
	var v int
	if err := st.db.QueryRow(`PRAGMA user_version`).Scan(&v); err != nil || v != len(migrations) {
		t.Fatalf("user_version %d, erwartet %d (%v)", v, len(migrations), err)
	}
	list, err := st.ListNotifications(context.Background(), false, 0)
	if err != nil || list == nil || len(list) != 0 {
		t.Fatalf("leere liste: %v %v", list, err)
	}
}

func TestNotificationNoDuplicates(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	n, changed := mustRaise(t, st, nn("disk.full:/", SeverityWarning))
	if !changed || n.Count != 1 {
		t.Fatalf("erste meldung: changed=%v count=%d", changed, n.Count)
	}
	for i := 0; i < 2; i++ {
		if _, changed := mustRaise(t, st, nn("disk.full:/", SeverityWarning)); changed {
			t.Fatal("gleicher schweregrad darf kein change sein")
		}
	}
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 1 || list[0].Count != 3 || list[0].LastSeen.Before(list[0].FirstSeen) {
		t.Fatalf("dublette oder zähler falsch: %+v", list)
	}
}

// Der Teilindex erzwingt höchstens einen aktiven Eintrag je Schlüssel, auch ohne die Logik darüber.
func TestNotificationUniqueActiveIndex(t *testing.T) {
	st := notifStore(t)
	ins := `INSERT INTO notifications (key, severity, title, first_seen, last_seen) VALUES ('k', 'warning', 't', 1, 1)`
	if _, err := st.db.Exec(ins); err != nil {
		t.Fatal(err)
	}
	if _, err := st.db.Exec(ins); err == nil {
		t.Fatal("zweiter aktiver eintrag mit gleichem schlüssel wurde nicht abgelehnt")
	}
	if _, err := st.db.Exec(`UPDATE notifications SET resolved_at = 5`); err != nil {
		t.Fatal(err)
	}
	if _, err := st.db.Exec(ins); err != nil {
		t.Fatalf("nach dem schließen muss ein neuer eintrag möglich sein: %v", err)
	}
}

func TestNotificationEscalationClearsAck(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	n, _ := mustRaise(t, st, nn("disk.full:/", SeverityWarning))
	if _, err := st.AckNotification(ctx, n.ID, "anna"); err != nil {
		t.Fatal(err)
	}
	// gleicher Schweregrad: bleibt bestätigt
	if got, _ := mustRaise(t, st, nn("disk.full:/", SeverityWarning)); got.AckedAt.IsZero() {
		t.Fatal("bestätigung ohne eskalation aufgehoben")
	}
	// Eskalation: wieder unbestätigt
	got, changed := mustRaise(t, st, nn("disk.full:/", SeverityCritical))
	if !changed || got.Severity != SeverityCritical || !got.AckedAt.IsZero() || got.AckedBy != "" || got.ID != n.ID {
		t.Fatalf("eskalation: %+v changed=%v", got, changed)
	}
	// Rückstufung nach Bestätigung: Bestätigung bleibt
	if _, err := st.AckNotification(ctx, n.ID, "anna"); err != nil {
		t.Fatal(err)
	}
	got, changed = mustRaise(t, st, nn("disk.full:/", SeverityWarning))
	if !changed || got.Severity != SeverityWarning || got.AckedAt.IsZero() {
		t.Fatalf("rückstufung: %+v", got)
	}
}

func TestNotificationRecurrenceIsNew(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	first, _ := mustRaise(t, st, nn("broker.down", SeverityCritical))
	r, err := st.ResolveNotification(ctx, "broker.down")
	if err != nil || r == nil || r.ID != first.ID || r.ResolvedAt.IsZero() {
		t.Fatalf("schließen: %+v %v", r, err)
	}
	if r2, err := st.ResolveNotification(ctx, "broker.down"); err != nil || r2 != nil {
		t.Fatalf("zweites schließen ohne aktive meldung: %+v %v", r2, err)
	}
	second, changed := mustRaise(t, st, nn("broker.down", SeverityCritical))
	if !changed || second.ID == first.ID || second.Count != 1 {
		t.Fatalf("wiederkehr muss neue meldung sein: %+v", second)
	}
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 2 || list[1].ResolvedAt.IsZero() || !list[0].ResolvedAt.IsZero() {
		t.Fatalf("verlauf getrennt: %+v", list)
	}
}

func TestNotificationCriticalStaysVisibleUntilAcked(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	c, _ := mustRaise(t, st, nn("fritzbox.cert", SeverityCritical))
	mustRaise(t, st, nn("fritzbox.auth", SeverityWarning))
	st.ResolveNotification(ctx, "fritzbox.cert")
	st.ResolveNotification(ctx, "fritzbox.auth")

	act, _ := st.ListNotifications(ctx, true, 0)
	if len(act) != 1 || act[0].Key != "fritzbox.cert" {
		t.Fatalf("nur die unbestätigte kritische darf aktiv bleiben: %+v", act)
	}
	if sum, _ := st.NotificationCounts(ctx); sum.Active != 1 || sum.UnackedCritical != 1 || sum.Warnings != 0 {
		t.Fatalf("zähler: %+v", sum)
	}
	if _, err := st.AckNotification(ctx, c.ID, "anna"); err != nil {
		t.Fatal(err)
	}
	if act, _ := st.ListNotifications(ctx, true, 0); len(act) != 0 {
		t.Fatalf("bestätigt und behoben: darf nicht mehr aktiv sein: %+v", act)
	}
	if all, _ := st.ListNotifications(ctx, false, 0); len(all) != 2 {
		t.Fatalf("verlauf muss beide zeigen: %d", len(all))
	}
}

func TestNotificationAck(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	n, _ := mustRaise(t, st, nn("disk.full:/", SeverityWarning))
	got, err := st.AckNotification(ctx, n.ID, "anna")
	if err != nil || got.AckedBy != "anna" || got.AckedAt.IsZero() || !got.ResolvedAt.IsZero() {
		t.Fatalf("bestätigen: %+v %v", got, err)
	}
	if _, err := st.AckNotification(ctx, n.ID, "bob"); !errors.Is(err, ErrAlreadyAcked) {
		t.Fatalf("doppelt: %v", err)
	}
	if again, _ := st.NotificationByID(ctx, n.ID); again.AckedBy != "anna" {
		t.Fatalf("zweite bestätigung hat den ersten bestätiger überschrieben: %q", again.AckedBy)
	}
	if _, err := st.AckNotification(ctx, 99999, "anna"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("unbekannt: %v", err)
	}
}

func TestNotificationOnceResolvedByAck(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	in := nn("job.failed:7", SeverityWarning)
	in.Once = true
	n, _ := mustRaise(t, st, in)
	got, err := st.AckNotification(ctx, n.ID, "anna")
	if err != nil || got.ResolvedAt.IsZero() {
		t.Fatalf("einmalige meldung muss mit der bestätigung erledigt sein: %+v %v", got, err)
	}
	if act, _ := st.ListNotifications(ctx, true, 0); len(act) != 0 {
		t.Fatalf("noch aktiv: %+v", act)
	}
	// Gegenstück: nicht einmalig bleibt nach der Bestätigung unbehoben
	m, _ := mustRaise(t, st, nn("disk.full:/", SeverityWarning))
	if got, _ := st.AckNotification(ctx, m.ID, "anna"); !got.ResolvedAt.IsZero() {
		t.Fatal("dauerhafte meldung darf durch bestätigung nicht als behoben gelten")
	}
}

func TestNotificationSummary(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	mustRaise(t, st, nn("a", SeverityWarning))
	b, _ := mustRaise(t, st, nn("b", SeverityWarning))
	st.ResolveNotification(ctx, "b")
	_ = b
	mustRaise(t, st, nn("c", SeverityCritical))
	d, _ := mustRaise(t, st, nn("d", SeverityCritical))
	st.AckNotification(ctx, d.ID, "anna")
	mustRaise(t, st, nn("e", SeverityInfo))
	sum, err := st.NotificationCounts(ctx)
	if err != nil || sum != (NotificationSummary{Active: 4, UnackedCritical: 1, Warnings: 1}) {
		t.Fatalf("zähler: %+v %v", sum, err)
	}
	if empty, _ := notifStore(t).NotificationCounts(ctx); empty != (NotificationSummary{}) {
		t.Fatalf("leer: %+v", empty)
	}
}

func TestNotificationPurge(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	old := time.Now().Add(-100 * 24 * time.Hour).Unix()
	recent := time.Now().Add(-10 * 24 * time.Hour).Unix()
	set := func(key string, ts int64) {
		t.Helper()
		if _, err := st.db.Exec(`UPDATE notifications SET resolved_at = ? WHERE key = ?`, ts, key); err != nil {
			t.Fatal(err)
		}
	}
	mustRaise(t, st, nn("warn-old", SeverityWarning))
	set("warn-old", old)
	mustRaise(t, st, nn("warn-recent", SeverityWarning))
	set("warn-recent", recent)
	mustRaise(t, st, nn("crit-old-unacked", SeverityCritical))
	set("crit-old-unacked", old)
	c, _ := mustRaise(t, st, nn("crit-old-acked", SeverityCritical))
	st.AckNotification(ctx, c.ID, "anna")
	set("crit-old-acked", old)
	mustRaise(t, st, nn("still-active", SeverityWarning))
	st.db.Exec(`UPDATE notifications SET first_seen = ?, last_seen = ? WHERE key = 'still-active'`, old, old)

	n, err := st.PurgeNotifications(ctx, time.Now().Add(-90*24*time.Hour))
	if err != nil || n != 2 {
		t.Fatalf("gelöscht: %d %v", n, err)
	}
	left, _ := st.ListNotifications(ctx, false, 0)
	keys := map[string]bool{}
	for _, x := range left {
		keys[x.Key] = true
	}
	if len(left) != 3 || !keys["warn-recent"] || !keys["crit-old-unacked"] || !keys["still-active"] {
		t.Fatalf("übrig: %v", keys)
	}
}

func TestNotificationInvalidInput(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	if _, _, err := st.RaiseNotification(ctx, nn("", SeverityWarning)); err == nil {
		t.Fatal("leerer schlüssel angenommen")
	}
	if _, _, err := st.RaiseNotification(ctx, nn("x", "dramatisch")); err == nil {
		t.Fatal("unbekannter schweregrad angenommen")
	}
}

func TestNotificationListOrderAndLimit(t *testing.T) {
	st := notifStore(t)
	ctx := context.Background()
	for _, k := range []string{"eins", "zwei", "drei"} {
		mustRaise(t, st, nn(k, SeverityInfo))
	}
	list, _ := st.ListNotifications(ctx, false, 0)
	if len(list) != 3 || list[0].Key != "drei" || list[2].Key != "eins" {
		t.Fatalf("reihenfolge: %+v", list)
	}
	if two, _ := st.ListNotifications(ctx, false, 2); len(two) != 2 {
		t.Fatalf("limit: %d", len(two))
	}
	keys, err := st.OpenNotificationKeys(ctx)
	if err != nil || len(keys) != 3 {
		t.Fatalf("offene schlüssel: %v %v", keys, err)
	}
}
