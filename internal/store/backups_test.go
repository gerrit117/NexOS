package store

import (
	"context"
	"database/sql"
	"net/url"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strconv"
	"strings"
	"sync"
	"testing"
	"time"
)

func backupStore(t *testing.T) (*Store, string) {
	t.Helper()
	pfad := filepath.Join(t.TempDir(), "n.db")
	st, err := Open(pfad)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { st.Close() })
	return st, pfad
}

// nurLesen öffnet eine Datenbankdatei schreibgeschützt, unabhängig vom Store.
func nurLesen(t *testing.T, pfad string) *sql.DB {
	t.Helper()
	uri := url.URL{Scheme: "file", Path: pfad, RawQuery: "mode=ro"}
	db, err := sql.Open("sqlite", uri.String())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })
	return db
}

func zahl(t *testing.T, db *sql.DB, frage string) int {
	t.Helper()
	var n int
	if err := db.QueryRow(frage).Scan(&n); err != nil {
		t.Fatalf("%s: %v", frage, err)
	}
	return n
}

func beispielProfil(name string) BackupProfile {
	return BackupProfile{
		Name: name, Target: "lokal",
		Sources: []string{"system", "tls", "data/fotos"},
		Exclude: []string{"fotos/*.tmp", "fotos/Zwischenablage ä"},
	}
}

func TestBackupMigration(t *testing.T) {
	if len(migrations) < 7 || !strings.Contains(migrations[6], "backup_profiles") {
		t.Fatal("migrationsschritt 7 fehlt oder ist nicht die tabelle backup_profiles")
	}
	st, _ := backupStore(t)
	var v int
	if err := st.db.QueryRow(`PRAGMA user_version`).Scan(&v); err != nil || v != len(migrations) {
		t.Fatalf("user_version %d, erwartet %d (%v)", v, len(migrations), err)
	}
	// Nur die Auswahl wird gespeichert, nie ein Passwort oder ein Zeitplan.
	rows, err := st.db.Query(`SELECT name FROM pragma_table_info('backup_profiles') ORDER BY cid`)
	if err != nil {
		t.Fatal(err)
	}
	defer rows.Close()
	var spalten []string
	for rows.Next() {
		var s string
		if err := rows.Scan(&s); err != nil {
			t.Fatal(err)
		}
		spalten = append(spalten, s)
	}
	if !slices.Equal(spalten, []string{"name", "selection"}) {
		t.Fatalf("Spalten von backup_profiles: %v, erwartet name und selection", spalten)
	}
	if list, err := st.BackupProfiles(context.Background()); err != nil || list == nil || len(list) != 0 {
		t.Fatalf("leere Liste erwartet (nicht nil): %#v %v", list, err)
	}
}

// Eine Datenbank im Stand von Version 6 (vor der Sicherung) wird beim Öffnen angehoben, Daten bleiben erhalten.
func TestBackupMigrationVonVersion6(t *testing.T) {
	pfad := filepath.Join(t.TempDir(), "alt.db")
	db, err := sql.Open("sqlite", "file:"+pfad+"?_pragma=journal_mode(WAL)")
	if err != nil {
		t.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(schema); err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 6; i++ {
		if _, err := db.Exec(migrations[i]); err != nil {
			t.Fatalf("migration %d: %v", i+1, err)
		}
	}
	if _, err := db.Exec(`PRAGMA user_version = 6`); err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`INSERT INTO users (username, password_hash, is_admin, created_at) VALUES ('alt', 'hash', 1, 1)`); err != nil {
		t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		t.Fatal(err)
	}

	st, err := Open(pfad)
	if err != nil {
		t.Fatalf("Version 6 nicht migrierbar: %v", err)
	}
	defer st.Close()
	var v int
	if err := st.db.QueryRow(`PRAGMA user_version`).Scan(&v); err != nil || v != len(migrations) {
		t.Fatalf("user_version %d, erwartet %d (%v)", v, len(migrations), err)
	}
	ctx := context.Background()
	if u, err := st.UserByName(ctx, "alt"); err != nil || !u.IsAdmin {
		t.Fatalf("alter Benutzer: %+v %v", u, err)
	}
	if err := st.SaveBackupProfile(ctx, beispielProfil("neu")); err != nil {
		t.Fatalf("Profil nach der Migration: %v", err)
	}
}

func TestBackupMigrationBeiZweitemOeffnen(t *testing.T) {
	st, pfad := backupStore(t)
	ctx := context.Background()
	if err := st.SaveBackupProfile(ctx, beispielProfil("bleibt")); err != nil {
		t.Fatal(err)
	}
	if err := st.Close(); err != nil {
		t.Fatal(err)
	}
	st2, err := Open(pfad)
	if err != nil {
		t.Fatalf("zweites Öffnen: %v", err)
	}
	defer st2.Close()
	if list, err := st2.BackupProfiles(ctx); err != nil || len(list) != 1 || list[0].Name != "bleibt" {
		t.Fatalf("%+v %v", list, err)
	}
}

func TestBackupProfilSpeichernLesenUeberschreibenLoeschen(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()

	p := beispielProfil("Täglich")
	if err := st.SaveBackupProfile(ctx, p); err != nil {
		t.Fatal(err)
	}
	list, err := st.BackupProfiles(ctx)
	if err != nil || len(list) != 1 || !reflect.DeepEqual(list[0], p) {
		t.Fatalf("gelesen: %+v %v, erwartet %+v", list, err, p)
	}

	// Überschreiben: gleicher Name, neuer Inhalt, weiterhin genau ein Eintrag
	q := BackupProfile{Name: "Täglich", Target: "extern", Sources: []string{"system"}, Exclude: []string{}}
	if err := st.SaveBackupProfile(ctx, q); err != nil {
		t.Fatal(err)
	}
	list, err = st.BackupProfiles(ctx)
	if err != nil || len(list) != 1 || list[0].Target != "extern" || !slices.Equal(list[0].Sources, []string{"system"}) || len(list[0].Exclude) != 0 {
		t.Fatalf("nach Überschreiben: %+v %v", list, err)
	}

	// Ein anderer Name ist ein zweiter Eintrag; Namen unterscheiden Groß- und Kleinschreibung
	if err := st.SaveBackupProfile(ctx, beispielProfil("täglich")); err != nil {
		t.Fatal(err)
	}
	if list, _ = st.BackupProfiles(ctx); len(list) != 2 {
		t.Fatalf("zwei Profile erwartet: %+v", list)
	}

	if err := st.DeleteBackupProfile(ctx, "Täglich"); err != nil {
		t.Fatal(err)
	}
	list, err = st.BackupProfiles(ctx)
	if err != nil || len(list) != 1 || list[0].Name != "täglich" {
		t.Fatalf("nach Löschen: %+v %v", list, err)
	}
}

func TestBackupProfileSortiertNachName(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	for _, n := range []string{"Mitte", "Zeta", "Alpha", "Beta 2", "Beta 1"} {
		if err := st.SaveBackupProfile(ctx, beispielProfil(n)); err != nil {
			t.Fatal(err)
		}
	}
	list, err := st.BackupProfiles(ctx)
	if err != nil {
		t.Fatal(err)
	}
	var namen []string
	for _, p := range list {
		namen = append(namen, p.Name)
	}
	if want := []string{"Alpha", "Beta 1", "Beta 2", "Mitte", "Zeta"}; !slices.Equal(namen, want) {
		t.Fatalf("Reihenfolge %v, erwartet %v", namen, want)
	}
}

func TestBackupProfilLoeschenOhneTreffer(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	if err := st.DeleteBackupProfile(ctx, "gibtsnicht"); err != nil {
		t.Fatalf("Löschen aus leerer Tabelle: %v", err)
	}
	if err := st.SaveBackupProfile(ctx, beispielProfil("bleibt")); err != nil {
		t.Fatal(err)
	}
	for _, n := range []string{"gibtsnicht", "", "BLEIBT", "bleibt "} {
		if err := st.DeleteBackupProfile(ctx, n); err != nil {
			t.Fatalf("Löschen von %q: %v", n, err)
		}
	}
	if list, _ := st.BackupProfiles(ctx); len(list) != 1 {
		t.Fatalf("das vorhandene Profil darf nicht verschwinden: %+v", list)
	}
	// SQL-Sonderzeichen im Namen sind harmlos (Platzhalter)
	if err := st.DeleteBackupProfile(ctx, "x' OR '1'='1"); err != nil {
		t.Fatal(err)
	}
	if list, _ := st.BackupProfiles(ctx); len(list) != 1 {
		t.Fatalf("das vorhandene Profil darf nicht verschwinden: %+v", list)
	}
}

func TestBackupProfilFelderBleibenErhalten(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	p := BackupProfile{
		Name:    "Größe äöü ß-1_2.3",
		Target:  "extern",
		Sources: []string{"packages", "data/Bilder & Töne", "data/musik"},
		Exclude: []string{`bilder/[a-c]*`, "töne/*.tmp"},
	}
	if err := st.SaveBackupProfile(ctx, p); err != nil {
		t.Fatal(err)
	}
	list, err := st.BackupProfiles(ctx)
	if err != nil || len(list) != 1 || !reflect.DeepEqual(list[0], p) {
		t.Fatalf("gelesen: %+v %v, erwartet %+v", list, err, p)
	}
	// Die Reihenfolge der Quellen bleibt erhalten.
	if !slices.Equal(list[0].Sources, p.Sources) {
		t.Fatalf("Quellen: %v", list[0].Sources)
	}
}

// ---------- BackupSnapshot ----------

func TestBackupSnapshotEnthaeltZeilenAusDemWAL(t *testing.T) {
	st, pfad := backupStore(t)
	ctx := context.Background()
	if err := st.SaveBackupProfile(ctx, beispielProfil("im WAL")); err != nil {
		t.Fatal(err)
	}
	uid, err := st.CreateUser(ctx, "anna", "hash-von-anna", true, []string{"audit.read"})
	if err != nil {
		t.Fatal(err)
	}
	for i := 0; i < 20; i++ {
		if err := st.AddAudit(ctx, AuditEntry{Action: "test", Target: strconv.Itoa(i), Result: "ok"}); err != nil {
			t.Fatal(err)
		}
	}
	// Die Verbindung bleibt offen: die Zeilen stehen (noch) im WAL, nicht in der Hauptdatei.
	if fi, err := os.Stat(pfad + "-wal"); err != nil || fi.Size() == 0 {
		t.Fatalf("Voraussetzung: WAL-Datei mit Inhalt (%v)", err)
	}

	dir := t.TempDir()
	dest := filepath.Join(dir, "nexos.db")
	if err := st.BackupSnapshot(ctx, dest); err != nil {
		t.Fatal(err)
	}
	if es, _ := os.ReadDir(dir); len(es) != 1 {
		var namen []string
		for _, e := range es {
			namen = append(namen, e.Name())
		}
		t.Fatalf("Der Abzug muss eine einzelne Datei sein, im Ordner liegt: %v", namen)
	}

	abzug := nurLesen(t, dest)
	var ergebnis string
	if err := abzug.QueryRow(`PRAGMA integrity_check`).Scan(&ergebnis); err != nil || ergebnis != "ok" {
		t.Fatalf("integrity_check: %q %v", ergebnis, err)
	}
	if rows, err := abzug.Query(`PRAGMA foreign_key_check`); err != nil || rows.Next() {
		t.Fatalf("foreign_key_check meldet Verstöße (%v)", err)
	} else {
		rows.Close()
	}
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM audit WHERE action = 'test'`); n != 20 {
		t.Errorf("Protokollzeilen im Abzug: %d, erwartet 20", n)
	}
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM backup_profiles WHERE name = 'im WAL'`); n != 1 {
		t.Errorf("Profil im Abzug: %d", n)
	}
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM users WHERE username = 'anna' AND is_admin = 1`); n != 1 {
		t.Errorf("Benutzer im Abzug: %d", n)
	}
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM permissions WHERE user_id = `+strconv.FormatInt(uid, 10)); n != 1 {
		t.Errorf("Rechte im Abzug: %d", n)
	}
	if v := zahl(t, abzug, `PRAGMA user_version`); v != len(migrations) {
		t.Errorf("user_version im Abzug %d, erwartet %d", v, len(migrations))
	}
	abzug.Close()

	// Der Abzug ist eine vollwertige NexOS-Datenbank (so wird er bei der Wiederherstellung geöffnet).
	neu, err := Open(dest)
	if err != nil {
		t.Fatalf("Abzug nicht als Store zu öffnen: %v", err)
	}
	defer neu.Close()
	if u, err := neu.UserByName(ctx, "anna"); err != nil || u.ID != uid || u.PasswordHash != "hash-von-anna" {
		t.Fatalf("Benutzer: %+v %v", u, err)
	}
	if list, err := neu.BackupProfiles(ctx); err != nil || len(list) != 1 || list[0].Name != "im WAL" {
		t.Fatalf("Profile: %+v %v", list, err)
	}

	// Der Store läuft nach dem Abzug normal weiter; spätere Änderungen landen nicht im Abzug.
	if err := st.AddAudit(ctx, AuditEntry{Action: "danach", Result: "ok"}); err != nil {
		t.Fatalf("Schreiben nach dem Abzug: %v", err)
	}
	if es, err := neu.ListAudit(ctx, 500); err != nil || len(es) != 20 {
		t.Fatalf("Protokoll im Abzug: %d %v", len(es), err)
	}
}

// Das Abbild darf die einzige Hauptverbindung nicht belegen (SetMaxOpenConns(1)): Sonst steht bei
// großer Datenbank die ganze Weboberfläche still, auch die Sitzungsprüfung. Hier hält ein anderer
// Vorgang die Hauptverbindung fest; der Abzug muss trotzdem fertig werden.
func TestBackupSnapshotBelegtDieHauptverbindungNicht(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	if err := st.SaveBackupProfile(ctx, beispielProfil("vorher")); err != nil {
		t.Fatal(err)
	}
	tx, err := st.db.BeginTx(ctx, nil) // belegt die einzige Verbindung des Pools
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback()
	if _, err := tx.Exec(`INSERT INTO backup_profiles (name, selection) VALUES ('nicht-bestätigt', '{}')`); err != nil {
		t.Fatal(err)
	}

	dest := filepath.Join(t.TempDir(), "nexos.db")
	fertig := make(chan error, 1)
	go func() { fertig <- st.BackupSnapshot(ctx, dest) }()
	select {
	case err := <-fertig:
		if err != nil {
			t.Fatal(err)
		}
	case <-time.After(10 * time.Second):
		t.Fatal("BackupSnapshot wartet auf die Hauptverbindung des Stores")
	}

	abzug := nurLesen(t, dest)
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM backup_profiles WHERE name = 'vorher'`); n != 1 {
		t.Errorf("bestätigtes Profil fehlt im Abzug (%d)", n)
	}
	if n := zahl(t, abzug, `SELECT COUNT(*) FROM backup_profiles WHERE name = 'nicht-bestätigt'`); n != 0 {
		t.Errorf("nicht bestätigte Zeile ist im Abzug (%d)", n)
	}
}

func TestBackupSnapshotZielExistiertSchon(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	if err := st.SaveBackupProfile(ctx, beispielProfil("x")); err != nil {
		t.Fatal(err)
	}
	dest := filepath.Join(t.TempDir(), "nexos.db")
	if err := os.WriteFile(dest, []byte("vorher"), 0o600); err != nil {
		t.Fatal(err)
	}
	if err := st.BackupSnapshot(ctx, dest); err == nil {
		t.Fatal("vorhandene Datei wurde nicht abgelehnt")
	}
	if b, err := os.ReadFile(dest); err != nil || string(b) != "vorher" {
		t.Fatalf("vorhandene Datei wurde verändert: %q %v", b, err)
	}
	// Auch ein erster, erfolgreicher Abzug darf nicht überschrieben werden.
	frei := filepath.Join(t.TempDir(), "zweimal.db")
	if err := st.BackupSnapshot(ctx, frei); err != nil {
		t.Fatal(err)
	}
	if err := st.BackupSnapshot(ctx, frei); err == nil {
		t.Fatal("zweiter Abzug auf dieselbe Datei wurde nicht abgelehnt")
	}
	// Der Store bleibt benutzbar.
	if list, err := st.BackupProfiles(ctx); err != nil || len(list) != 1 {
		t.Fatalf("%+v %v", list, err)
	}
}

func TestBackupSnapshotOrdnerFehlt(t *testing.T) {
	st, _ := backupStore(t)
	dest := filepath.Join(t.TempDir(), "gibtsnicht", "nexos.db")
	if err := st.BackupSnapshot(context.Background(), dest); err == nil {
		t.Fatal("Fehler erwartet, wenn der Zielordner fehlt")
	}
	if _, err := os.Stat(dest); !os.IsNotExist(err) {
		t.Fatalf("Datei darf nicht entstehen: %v", err)
	}
}

func TestBackupSnapshotSonderzeichenImPfad(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	if err := st.SaveBackupProfile(ctx, beispielProfil("Pfadtest")); err != nil {
		t.Fatal(err)
	}
	// Alle Ordner liegen unter dem sauberen Temp-Ordner dieses Tests: Open baut aus dem Pfad eine URI,
	// deshalb dürfen die Kopien zum Prüfen keine Sonderzeichen im Pfad haben.
	basis := t.TempDir()
	for i, name := range []string{
		"mit Leerzeichen", "raute#1", "frage?x", "prozent%x", "prozent%41x", "alles # ? % zusammen",
		"plus+und&gleich=", "ä ö ü ß", "klammer(1)[2]", "doppelpunkt:x", "'anführung'",
	} {
		t.Run(name, func(t *testing.T) {
			dir := filepath.Join(basis, strconv.Itoa(i)+" "+name)
			if err := os.Mkdir(dir, 0o700); err != nil {
				t.Fatal(err)
			}
			dest := filepath.Join(dir, "abzug "+name+".db")
			if err := st.BackupSnapshot(ctx, dest); err != nil {
				t.Fatalf("BackupSnapshot: %v", err)
			}
			// Es entsteht genau die gewünschte Datei, keine zweite mit „entschlüsseltem“ oder abgeschnittenem Namen.
			es, err := os.ReadDir(dir)
			if err != nil || len(es) != 1 || es[0].Name() != filepath.Base(dest) {
				t.Fatalf("im Zielordner: %v %v, erwartet nur %s", es, err, filepath.Base(dest))
			}
			// Prüfen über eine Kopie unter einfachem Namen, unabhängig davon, wie Pfade in URIs gelesen werden.
			b, err := os.ReadFile(dest)
			if err != nil {
				t.Fatal(err)
			}
			kopie := filepath.Join(basis, "kopie"+strconv.Itoa(i)+".db")
			if err := os.WriteFile(kopie, b, 0o600); err != nil {
				t.Fatal(err)
			}
			neu, err := Open(kopie)
			if err != nil {
				t.Fatalf("Abzug nicht lesbar: %v", err)
			}
			defer neu.Close()
			if list, err := neu.BackupProfiles(ctx); err != nil || len(list) != 1 || list[0].Name != "Pfadtest" {
				t.Fatalf("Profile im Abzug: %+v %v", list, err)
			}
		})
	}
}

// Während geschrieben wird, bleibt jeder Abzug in sich stimmig.
func TestBackupSnapshotWaehrendSchreibzugriffen(t *testing.T) {
	st, _ := backupStore(t)
	ctx := context.Background()
	stop := make(chan struct{})
	var wg sync.WaitGroup
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := 0; ; i++ {
			select {
			case <-stop:
				return
			default:
			}
			if err := st.AddAudit(ctx, AuditEntry{Action: "last", Target: strconv.Itoa(i), Result: "ok"}); err != nil {
				return
			}
			if err := st.SaveBackupProfile(ctx, beispielProfil("p"+strconv.Itoa(i%7))); err != nil {
				return
			}
		}
	}()
	defer func() { close(stop); wg.Wait() }()

	dir := t.TempDir()
	vorher := 0
	for i := 0; i < 6; i++ {
		dest := filepath.Join(dir, "abzug"+strconv.Itoa(i)+".db")
		if err := st.BackupSnapshot(ctx, dest); err != nil {
			t.Fatalf("Abzug %d: %v", i, err)
		}
		abzug := nurLesen(t, dest)
		var ergebnis string
		if err := abzug.QueryRow(`PRAGMA integrity_check`).Scan(&ergebnis); err != nil || ergebnis != "ok" {
			t.Fatalf("Abzug %d: integrity_check %q %v", i, ergebnis, err)
		}
		n := zahl(t, abzug, `SELECT COUNT(*) FROM audit WHERE action = 'last'`)
		if n < vorher {
			t.Fatalf("Abzug %d hat weniger Zeilen (%d) als der vorherige (%d)", i, n, vorher)
		}
		// Jede gelesene Auswahl ist vollständiges JSON.
		rows, err := abzug.Query(`SELECT selection FROM backup_profiles`)
		if err != nil {
			t.Fatal(err)
		}
		for rows.Next() {
			var s string
			if err := rows.Scan(&s); err != nil || !strings.HasPrefix(s, "{") || !strings.HasSuffix(s, "}") {
				t.Fatalf("Abzug %d: unvollständige Auswahl %q %v", i, s, err)
			}
		}
		rows.Close()
		abzug.Close()
		vorher = n
	}
}
