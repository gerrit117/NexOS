# App-Datenbanken

Phase 5a · Die NexOS-Systemdatenbank bleibt getrennt. Native Server teilen sich mehrere App-Datenbanken. Die NexOS-Pakete ziehen die SQL-Server nicht automatisch als Abhängigkeit nach.

## DB1 · Lokaler Bestand

Unter Anwendungen → Datenbanken sehen Administratoren die lokalen Standardinstanzen von PostgreSQL und MariaDB. Der eigene Dienst nexos-databases übernimmt nur fest vorgegebene Aktionen über einen lokalen Unix-Socket. Die Abfrage nutzt bei PostgreSQL das Dienstkonto postgres und bei MariaDB die lokale Socket-Anmeldung. Keine Abfrage über TCP, keine frei eingebbaren Kommandos oder SQL-Anweisungen. Es werden nur Namen von App-Datenbanken, Status, Version und Port geliefert. PostgreSQL-Systemdatenbanken, Templates und interne Schemas der MariaDB bleiben ausgeblendet.

Die erste Stufe berücksichtigt PostgreSQL unter /run/postgresql auf Port 5432 und MariaDB unter /run/mysqld/mysqld.sock. Abweichende Instanzen, Container und externe Server werden nicht inventarisiert. Eine gestörte Instanz blockiert die Anzeige der anderen nicht.

[Desktop](../screenshots/databases/inventar-1320.png) · [Mobil](../screenshots/databases/inventar-375.png)

## DB2 · Datenbank und Konto anlegen

[Assistent](../screenshots/databases/anlegen-375.png) für Administratoren. Ein aktiver lokaler Server und ein Name bestimmen die neue Datenbank. Das Konto nx_<Name> erhält Rechte für die eigene Datenbank. PostgreSQL vergibt CONNECT, TEMPORARY, CREATE und die Nutzung des public-Schemas, MariaDB datenbankbezogene Rechte für 127.0.0.1. Die Konten werden erst nach dem Einrichten freigeschaltet. Bestehende Datenbanken und Rollen werden nicht übernommen.

Das zufällig generierte Passwort wird vor der Einrichtung mit dem bestehenden NexOS-Schlüsselspeicher verschlüsselt, gebunden an Engine und Datenbank. Es erscheint nur auf ausdrückliche Anforderung im Zugangsfenster. Erstellen und Abruf werden ohne Passwort protokolliert. Der Schlüssel muss separat mit der Systemkonfiguration gesichert werden. Die App-Daten selbst liegen beim SQL-Server.

Ein Ausfall während der mehrstufigen Einrichtung kann einen reservierten Namen und unvollständige Objekte hinterlassen. NexOS entfernt solche Objekte nicht automatisch. Die Instanz muss vor einem neuen Versuch geprüft werden. Der Lokaleinsatz ist für Prozesse auf dem Server gedacht. Die Anbindung von Docker-Netzen folgt getrennt. Bestehende Berechtigungen fremder Datenbanken, insbesondere PostgreSQL-Rechte für PUBLIC, werden nicht verändert.

## DB3 · Sicherung und Wiederherstellung

Administratoren können verwaltete Datenbanken mit dem jeweiligen App-Konto über pg_dump oder mariadb-dump sichern. Der Export geht direkt in ein neues Restic-Archiv auf einem markierten Sicherungsziel. Die Archivpassphrase ist separat zu wählen. Vor Veröffentlichung wird der Export vollständig zurückgelesen und gegen Länge und SHA-256 des Datenstroms geprüft. Ein Manifest enthält im Klartext Name, Engine, Ziel, Zeit, Größe und Prüfsumme. Die Inhaltsdaten sind verschlüsselt. NexOS authentifiziert das Manifest mit dem Systemschlüssel. Bei einem Serverwechsel werden der gesicherte NexOS-Schlüssel und die Archivpassphrase benötigt.

[Wiederherstellung](../screenshots/databases/wiederherstellen-320.png) nur als neue Datenbank derselben Engine. Erst nach vollständiger Prüfung des Archivs wird ein neues Konto samt Datenbank angelegt. Der Import läuft mit dem neuen App-Konto. Die Prüfung benötigt Platz für den Export im privaten temporären Verzeichnis des Webdiensts. Fehler und Abbrüche nach der Anlage können eine unvollständige Kopie hinterlassen. Die Quelle bleibt unangetastet.

Getestet sind einfache Tabellen und Datensätze auf den Debian-Standardinstanzen. Keine vollständige Instanzsicherung, keine Übernahme globaler Rollen, keine Garantie für Erweiterungen, Routinen, Events oder fremde DEFINER. Bei MariaDB ist die Konsistenz des Exports von transaktionalen Tabellen und unveränderten Schemata während der Sicherung abhängig. Ein Ziel auf dem Systemlaufwerk schützt nicht vor dessen Ausfall.

## DB4 · Tägliche Sicherungen

[Zeitplan](../screenshots/databases/zeitplan-320.png) je verwalteter Datenbank. Das Archivpasswort liegt verschlüsselt in der Systemdatenbank und ist an Engine, Datenbank und Ziel gebunden. Es wird beim Bearbeiten nicht zurückgeschickt. Ein überfälliger Termin wird nach Dienststart einmal nachgeholt. Der nächste Termin wird vor der Übergabe an die Auftragsverwaltung atomar gesetzt. Das verhindert Mehrfachstarts, kann aber bei einem Absturz genau zwischen diesen beiden Schritten einen Termin auslassen. Bei abgewiesener Übergabe wird der Termin wieder freigegeben.

Ein fehlendes Ziel oder ein gesperrtes Administratorkonto führen zu einem fehlgeschlagenen Auftrag. Es gibt keine automatische Archivlöschung. Jeder Lauf erstellt ein vollständiges separates Archiv. Platzbedarf und Aufbewahrung berücksichtigen. Das Entfernen eines Zeitplans betrifft nur künftige Ausführungen.

## DB5 · App-Zuordnung

[Apps](../screenshots/databases/apps-320.png) verknüpft verwaltete Datenbanken mit NexOS-Containern. Mehrere Zuordnungen in beide Richtungen sind möglich. Nach Austausch oder Umbenennung muss der Administrator neu zuordnen. Lösen geht auch bei ausgefallenem Docker. Netzwerke, Datenbankrechte und Zugangsdaten bleiben unverändert.

## DB6 · Sicherungen überwachen

[Zeitplanstatus](../screenshots/databases/warnung-320.png) zeigt das letzte Auftragsergebnis und warnt bei fehlendem Restic, fehlender Zielmarkierung, mindestens einer Stunde Verzug oder fehlgeschlagenem bzw. abgebrochenem Lauf. Die Zentrale fasst Probleme ohne Namen zusammen. Die Prüfung kontrolliert keine Archivdaten. Nach Bereinigung der Auftragshistorie kann das Ergebnis unbekannt sein.

## DB7 · Passwortwechsel

[Passwort ändern](../screenshots/databases/passwort-320.png) verwendet das App-Konto selbst. Der neue Wert wird vor dem Wechsel verschlüsselt vorgemerkt. Eine erneute Anforderung nach Unterbrechung prüft den vorgemerkten Zugang und schließt den Wechsel ab. Bestehende Sitzungen können offen bleiben. App-Konfigurationen müssen manuell aktualisiert werden. Bis zur Bestätigung kann der gespeicherte Zugang für Sicherungen veraltet sein.

## DB8 · Anmeldung prüfen

[Zugang prüfen und Wechsel fortsetzen](../screenshots/databases/fortsetzen-320.png). Der Anmeldetest prüft den zuletzt bestätigten Zugang und den angemeldeten Benutzernamen. Er trifft keine Aussage über die Erreichbarkeit aus einem Container.

### Praxistest auf der Entwicklungs-VM

Nur mit Freigabe auf einer eigenen Test-VM mit PostgreSQL, MariaDB, Restic und vorhandenem /run/nexos ausführen. Die SQL-Dienste sind real. Der Test legt zufällig benannte Datenbanken und Rollen an und entfernt die erfolgreich angelegten Testressourcen. Nach Abbruch auf Überbleibsel prüfen. Der private Socket verwendet einen Testdienst mit den echten Datenbankaktionen. Die Berechtigungsprüfung des installierten Dienstes separat prüfen.

```sh
CGO_ENABLED=0 go test -tags nexos_db_live -c ./internal/api -o live.test
sudo unshare -m --propagation private bash -se <<'EOF'
mount -t tmpfs -o mode=0700 tmpfs /run/nexos
NX_LIVE=1 setsid --wait ./live.test -test.run '^TestAppDBLive$' -test.v
EOF
```

## DB9 · Speicher und Verbindungen

Die [Übersicht](../screenshots/databases/inventar-375.png) zeigt je Datenbank die aktuelle Zahl der Verbindungen und die Größe. PostgreSQL meldet die Datenbankgröße, MariaDB eine Näherung aus Tabellen und Indizes. MariaDB zählt Sitzungen mit ausgewählter Datenbank. Die Anzeige ist eine Momentaufnahme beim Laden. Eine leere Verbindungsliste garantiert keine Inaktivität. Zuordnungen bilden nur die in NexOS hinterlegten Apps ab.
