# ADR 0011 – ZFS-Verwaltung und gemeinsame Ordner

Stand nas4 · Entwicklungsstand. Die Abnahme mit separaten Testlaufwerken steht aus.

## Grenzen

Die Übersicht und die schreibgeschützte Vorprüfung bleiben im bisherigen Speicherprozess. Schreibende Aktionen laufen über einen separaten, per Socket gestarteten Broker mit eigenem Aktionssatz. Webdienst und Broker prüfen die Administration unabhängig. Der Webdienst setzt HTTPS voraus. Der Dienst benötigt für Einhängepunkte den Mount-Namensraum des Hosts. Die Schreibberechtigung auf Geräteklassen macht ihn sicherheitskritisch. Er akzeptiert ausschließlich feste Operationen. Die bestehenden Broker erhalten keine zusätzlichen Geräterechte.

Eine gemeinsame Dateisperre serialisiert Prüfung und Verwaltung. Eine externe Änderung durch andere Programme lässt sich damit nicht ausschließen. Während der Einrichtung dürfen Laufwerke nicht gewechselt oder parallel verwaltet werden. Poolnamen, Pool- und Dataset-GUIDs sowie die Auswahl werden serverseitig kontrolliert. Für Änderungen an Datasets muss der aktive Pool zuvor ausdrücklich eingerichtet oder übernommen worden sein. Das schützt unter anderem den Entwicklungsbestand.

## Ablauf

1. Die Detailansicht bezieht den Aufbau aus zpool status mit JSON und aufgelösten Gerätenamen. Die Temperatur wird nur bei zuordenbarer Schicht gezeigt. Belegung der Gruppe und verfügbarer Platz des Datasets sind unterschiedliche Größen.
2. Nach dem Prüfimport verlangt die Übernahme eine eigene Bestätigung. Sie wiederholt den schreibgeschützten Import. Erst danach öffnet der Dienst die Geräte neu für Schreibzugriff. Er importiert ohne Mounts unter einem getrennten Stammverzeichnis und kontrolliert Pool und Mitglieder erneut. Zugehörige LUKS-Zuordnungen bleiben geöffnet. Für verschlüsselte Datasets wird der native ZFS-Schlüssel separat am Verschlüsselungsstamm geladen. Eine Registrierung in /var/lib/nexos-storage enthält keine Schlüssel. Nach einem Neustart sind Import, Entsperrung und Einhängen manuell erforderlich. Kein Zwangsimport und kein Upgrade.
3. Der Assistent für neue Pools erlaubt ein Laufwerk, Spiegelung oder eine RAIDZ1-, RAIDZ2- oder RAIDZ3-Gruppe. Die Schätzung basiert auf dem kleinsten Laufwerk vor Reserve und Metadaten. Eine fehlende Signatur garantiert kein leeres Medium. Seriennummer, Gerätefolge, Größe, Systemzuordnung, Partitionen, erkannte Signaturen und Benutzer der Geräte begrenzen die Auswahl. Die Anlage verwendet kein -f. Optionale Verschlüsselung ist nativ in ZFS.
4. Neue Datasets erhalten mountpoint=legacy. Limit und Kompression sind änderbar. Snapshots lassen sich erstellen und anzeigen. Löschen und Rollback fehlen bewusst. Das Einhängen ist separat über die Dataset-ID unter /srv/nexos-volumes vorgesehen. Keine freien Pfadangaben.
5. Gemeinsame Ordner basieren auf einem eigenen oder einem vorhandenen Unter-Dataset. Die Zuordnung speichert Namen, Kategorie, Beschreibung, Pfad und Docker-Vormerkung. Das Aufheben entfernt nur diese Metadaten. Bei einem Fehler nach der Dataset-Anlage wird nichts automatisch gelöscht. Nach dem Aktualisieren kann das Dataset erneut zugeordnet werden. SMB, wirksame Benutzerrechte, automatische Docker-Bindings und Richtlinien für Sicherungen folgen separat.

## Tests

Der lesende Durchlauf auf nexos-dev hat nexdata, /dev/vdb1, drei Datasets und den vorhandenen Snapshot des Hauptdatasets gefunden. Die Browserprüfungen verwenden simulierte Antworten und Screenshots für breite und schmale Ansichten. Go-Tests simulieren ZFS- und LUKS-Befehle einschließlich Fehlerfällen. Der nas3-Test mit temporären Laufwerken belegt nur den damaligen Prüfimport. Er ersetzt keine Abnahme der neuen Schreibfunktionen.

Die installierten Broker wurden mit einer isolierten Testdatenbank und eigenen Sockets überprüft. Administratoren konnten das Inventar und die Verwaltungsoptionen lesen. Ein Benutzer mit storage.read erhielt nur das Inventar. Ein gesperrter Administrator erhielt beides nicht. Beide realen VM-Laufwerke blieben von der Liste für Neuanlagen ausgeschlossen.
