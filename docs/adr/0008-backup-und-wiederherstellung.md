# ADR 0008 – Backup und Wiederherstellung

**Status:** Entwurf · 14. Dezember 2026 · Phase 3 · Sicherung umgesetzt, Wiederherstellung offen

## Ausgangslage

Eine Neuinstallation der Pakete behält den Datenbestand. Für die Abnahme von Phase 3 muss dagegen ein frischer Debian-Host aus einer Sicherung wieder benutzbar werden (ROADMAP, Phase 3; MASTERPLAN §8 und §15). Die Systemdatenbank nutzt SQLite mit WAL: Bestätigte Änderungen können noch außerhalb der Hauptdatei liegen, die Datei allein zu kopieren ist inkonsistent. Die Zwei-Faktor-Anmeldung braucht außerdem den passenden Systemschlüssel (`docs/SICHERHEIT.md`).

## Entscheidungen des Nutzers (14. Dezember 2026)

- **Restic** ist das Werkzeug (aus Debian 13, Version 0.18.0 auf `nexos-dev` geprüft). NexOS baut Verwaltung und Oberfläche selbst.
- **Nichts wird grundsätzlich gesichert.** Gesichert wird nur nach dem Willen des Nutzers, und das fein einstellbar: was gesichert wird, was ausgeschlossen wird und wohin.

## Umsetzung (Schritt 1: Sicherung)

### Profile statt Voreinstellung

Ein **Profil** besteht aus Name, Ziel, Quellen und Ausschlüssen. Profile werden in der Systemdatenbank gespeichert (Tabelle `backup_profiles`). **Es gibt keine Voreinstellung, keinen Zeitplan und kein automatisches Löschen alter Sicherungen.** Eine Sicherung startet nur, wenn ein Admin sie ausdrücklich auslöst.

| Quelle | Inhalt |
|---|---|
| `system` | Konsistentes Datenbankabbild (`VACUUM INTO` samt Integritätsprüfung) und der Systemschlüssel `secret.key`. Der Schlüssel liegt nur im verschlüsselten Archiv. |
| `tls` | Zertifikatsordner des Dienstes |
| `packages` | Liste der installierten Pakete mit Version und Zustand (`dpkg-query`) |
| `data/<Ordner>` | Ein freigegebener Datenordner. Ausschlüsse pro Ordner als Muster relativ zum Ordner, z. B. `cache/*` oder `*.tmp`. |

Eingehängte Laufwerke innerhalb einer Quelle werden übersprungen (`--one-file-system`), damit ein eingebundenes Sicherungsziel nie in sich selbst gesichert wird.

### Ablauf und Sicherheit

- Eine Sicherung ist ein **Auftrag** der Auftragsverwaltung (Art `Sicherung`) mit Fortschritt und Abbruch. Der Fortschritt kommt aus der JSON-Ausgabe von Restic.
- Nur **Admins** dürfen Profile ändern und Sicherungen starten. Die Routen stehen in der Schutztabelle (`routes_guard_test.go`). Vor dem Lauf wird erneut geprüft, ob der Benutzer noch Admin ist.
- **Das Archivpasswort wird nicht gespeichert.** Es geht pro Lauf über die Anfrage in den Arbeitsspeicher und von dort über `stdin` an Restic (`--password-file /dev/stdin`), nie in Argumente, Umgebung, Datei, Auftrag oder Protokoll. Ein Neustart des Dienstes bricht den Lauf ab und vergisst das Passwort.
- Der Dienst läuft weiter **ohne Rechte** und unter der vollen systemd-Absicherung. Dass Restic darunter funktioniert (`init`, `backup`, `check`, Ausschluss), wurde auf `nexos-dev` mit denselben Unit-Eigenschaften nachgewiesen.
- Abbruch sendet `SIGTERM`, damit Restic die Sperre im Archiv selbst aufräumt. Ein harter Abbruch (`SIGKILL`, Stromausfall) lässt sie stehen, siehe „Offene Fragen“.
- Fehler werden unterschieden und im Klartext gemeldet (falsches Passwort = Restic-Exitcode 12, kein Archiv = 10, gesperrtes Archiv = 11, unlesbare Elemente = 3). Die Exitcodes sind mit Restic 0.18.0 beobachtet, nicht aus der Dokumentation übernommen. Die Restic-Ausgabe geht nur ins Journal, nicht in die Oberfläche.
- **Erfolg gilt erst mit bestätigtem Snapshot.** Ohne `summary`-Zeile von Restic meldet der Lauf einen Fehler. Eine Quelle, die vor dem Lauf fehlt, bricht den Lauf ab, denn Restic überspringt sie sonst stillschweigend (Exit 0), solange eine andere existiert.
- Restic 0.18 schreibt die Fehlerzeilen für nicht lesbare Elemente auf stderr, Status und Zusammenfassung auf stdout. Der Dienst liest beide Ströme.
- Ein Lauf endet mit `restic check` (Archivstruktur). Das prüft **nicht** alle Daten (`--read-data`), und die Meldung sagt das auch so.
- Der Arbeitsordner (`/var/lib/nexos/backup-work`) hat einen festen Pfad, damit Snapshots gleiche Pfade haben und Restic den Vorgänger erkennt. Sonst würde jeder Lauf alles neu einlesen. Er wird nach jedem Lauf und beim Dienststart entfernt (Rest nach einem Absturz). Sind Zustands-, Daten- oder Zielordner nicht absolut gesetzt, arbeitet der Dienst gar nicht erst.
- Das Datenbankabbild entsteht über eine **eigene, schreibgeschützte Verbindung**. Die einzige Hauptverbindung des Stores (`SetMaxOpenConns(1)`) bleibt frei; sonst stünde bei großer Datenbank die ganze Weboberfläche still, auch die Sitzungsprüfung. Im WAL-Modus blockieren sich Leser und Schreiber nicht.

### Ziele und Grenzen von Schritt 1

- **Ziele** sind Verzeichnisse unter `/var/lib/nexos-backups/<Name>` (lokale Ordner oder dort eingehängte Laufwerke). Das Paket legt `lokal` an. Weitere Ziele richtet ein Admin als root ein. Die Weboberfläche kann keine anlegen: Der Elternordner gehört root, der Dienst darf dort nichts erzeugen, obwohl er die Ordner darunter beschreiben darf.
- **Neue Archive nur an freigegebenen Zielen.** Ein Ziel nimmt ein neues Archiv erst auf, wenn ein Admin die leere Datei `.nexos-target` angelegt hat (das Paket tut das für `lokal`). Ein gerade nicht eingehängtes Laufwerk ist nur ein leerer Ordner auf der Systemplatte; ohne diese Regel würden die Sicherungen dort unbemerkt landen und die Platte füllen. Ein vorhandenes Archiv bleibt auch ohne die Datei benutzbar. Ein Ziel auf demselben Datenträger wie `/` wird in der Oberfläche gekennzeichnet, weil es nicht vor dessen Ausfall schützt.
- **Datenordner** liegen unter `/srv/nexos-data/<Ordner>`. Der Ort ist vorläufig, bis die Speicherverwaltung (Phase 4) feststeht.
- **Der Dienst sichert nur, was er lesen darf.** Nicht lesbare Elemente führen zu einem klaren Fehler („Sicherung unvollständig“, der Snapshot bleibt angelegt). Freie Pfade oder Systemverzeichnisse bräuchten eine Broker-Aktion (ADR 0002) und sind nicht Teil dieses Schritts.
- Ein **gleichzeitiger zweiter Lauf** wird abgelehnt.

### Bekannte Grenzen (bewusst nicht behoben)

- **Herabgestufter Admin:** Das Admin-Recht wird beim Annehmen und beim Start des Auftrags geprüft, nicht während des Laufs. Wird ein Admin mittendrin herabgestuft oder deaktiviert, läuft die laufende Sicherung zu Ende.
- **Sichtbarkeit:** Aufträge der Art `Sicherung` sehen alle mit dem Recht „Aufträge lesen“. Sichtbar sind Profilname, Snapshot-ID und Fehlertexte, keine Geheimnisse. Wer „Aufträge verwalten“ darf, kann eine Sicherung abbrechen.
- **Tests:** Die Tests mit echtem Restic laufen nur auf `nexos-dev` (Restic 0.18 aus Debian 13) und überspringen sich ohne `/usr/bin/restic`. Auf den GitHub-Runnern ist Restic nicht vorinstalliert, dort laufen nur die Tests mit der Attrappe. Ubuntu 24.04 liefert Restic 0.16.4 (`universe`), die Tests sind gegen 0.18.0 geschrieben; ob 0.16.4 dieselben Exitcodes liefert, ist nicht geprüft.
- **Systemabsicherung:** Dass Restic unter denselben systemd-Eigenschaften wie `nexos-web.service` läuft, ist mit `systemd-run` auf `nexos-dev` belegt, nicht mit der Unit selbst im Betrieb.
- **Nachträglich eingehängte Laufwerke** sind mit einem Wegwerf-Dienst unter denselben Einstellungen (`ProtectSystem=strict`, `ReadWritePaths`) belegt: Ein erst nach dem Dienststart eingehängtes Laufwerk erscheint im Dienst (Weitergabe `shared,slave`) und ist für `nexos-web` beschreibbar. Der Dienst kann im Elternordner trotzdem keinen neuen Ordner anlegen (`Permission denied`).

## Wiederherstellung (eigener PR, noch offen)

**Stand 15. Dezember 2026:** Der Test ist verschoben, bis der Nutzer die Installation durchführen kann. Auf dem Unraid-Server liegt dafür die VM `NexOS-Restore-Test` bereit: EFI (OVMF), Q35, 4 Kerne, 4 GB Arbeitsspeicher, 30 GB Platte (qcow2), Netzwerk `br0`, Debian-13-Installationsmedium eingelegt. Sie ist angelegt, aber noch nicht installiert und ausgeschaltet. Vorgesehener Ablauf: Debian minimal installieren, Schnappschuss „leer“ anlegen, NexOS-Pakete aus der APT-Quelle installieren, Archiv als Kopie bereitstellen (nicht direkt von der Entwicklungs-VM lesen), wiederherstellen und prüfen.

1. Auf einer frischen, isolierten Test-VM Ziel und Sicherungsstand wählen und erst in einen geschützten Zwischenbereich wiederherstellen.
2. Vorschau und Prüfung vor der Übernahme: Archiv lesbar, Schemaversion der Datenbank unterstützt, Systemschlüssel vorhanden, Pakete verfügbar.
3. Dienste anhalten, Datenbank und Schlüssel **gemeinsam** übernehmen, alte Sitzungen verwerfen. Unterbrochene Aufträge nicht wiederholen (`RecoverJobs`).
4. Nach dem Neustart Anmeldung mit zweitem Faktor, Rechte und Datenbestand prüfen.

Eine wiederhergestellte NexOS-Datenbank allein erfüllt das Ziel „Host-Wiederherstellung“ nicht. Der Test muss die vereinbarte Host-Konfiguration und einen Neustart auf der frischen VM umfassen.

## Offene Fragen

- **Zeitpläne** brauchen ein gespeichertes Archivpasswort im verschlüsselten Secret-Store. Das ist bewusst nicht Teil von Schritt 1.
- **Externe Ziele** (SFTP, S3, REST-Server, Cloud) und das Einhängen von Laufwerken aus der Oberfläche.
- **Freie Quellenwahl** über einen Verzeichnisbaum statt fester Datenordner. Das braucht Broker-Aktionen mit Leserechten.
- **Aufbewahrung** (`forget`/`prune`): nur mit ausdrücklicher Bestätigung und Vorschau. Offen sind Regeln und Zeitpunkt.
- **Gesperrte Archive** nach hartem Abbruch (Stromausfall): Entsperren als eigene, bewusste Aktion.
- Welche Host-Konfiguration gehört verbindlich zum ersten Wiederherstellungstest, und wie werden ältere Paketversionen bereitgestellt?
- Welche Sicherungsintervalle, Aufbewahrungszeiten und maximale Wiederherstellungsdauer gelten?
- Daten späterer Erweiterungen brauchen eigene Sicherungsregeln. Das bootfähige Recovery-Medium gehört in Phase 9.
