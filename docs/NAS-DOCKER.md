# Verbindliche Aufgaben für NAS und Docker

Beschluss vom 20. Dezember 2026 · Bestandteil der [Roadmap](ROADMAP.md). Die Anbindung gemeinsamer Ordner wurde für nas5 vorgezogen. Der weitere Docker-Ausbau folgt dem NAS-Grundausbau. Abhaken erst nach funktionaler Prüfung einschließlich Rechteprüfung und Dokumentation. Testdaten und echte Hardware getrennt ausweisen.

## 1 · NAS-Grundausbau in dieser Reihenfolge

### Stand nas17 und nächste Schritte

Automatischer Poolstart, zentrale Entsperrung und Container mit Speicherabhängigkeiten sind implementiert. [Entscheidung und Testgrenzen](adr/0013-speicherstart.md). Nach dem einmaligen Reset der VM wurden automatische und manuelle ZFS-Entsperrung und Containerstart geprüft. Ein regulärer Neustart bleibt wegen einer Blockade der QXL-Konsole beim Herunterfahren offen. Weitere Prüfungen betreffen physische Geräte, LUKS beim Booten und eingeschaltetes SMB.

- [x] nas16 · [Abhängigkeiten und Wartung](adr/0022-freigaben-wartung.md) mit ZFS und Docker geprüft.
- [x] nas17 · [Frühere Versionen](adr/0023-fruehere-versionen.md) mit Wiederherstellung von Dateien und Ordnern über die Auftragsverwaltung geprüft.
- [ ] Vollständiger Export mit LUKS-Abschluss und geprüftem Wiederimport vor einem Hardwarewechsel.

1. Neustart und Entsperrung mit Abhängigkeitsprüfung für Datasets, SMB, Container und spätere Bibliotheken. Bei fehlendem Speicher Starts und schreibende Abgleiche blockieren. Betroffene Dienste vor dem Aushängen auflisten.
2. nas7 · [Snapshot-Zeitpläne, Aufbewahrung, schreibgeschützte Klone, Scrubs und Warnungen](adr/0014-zfs-schutz.md) umgesetzt. Erweiterungen für mehrere Aufbewahrungsstufen bleiben offen.
3. nas8.1 · [Hintergrundkopie einzelner Dateien zwischen Freigaben](adr/0015-hintergrundkopien.md) mit Auftrags-ID, Fortschritt, Restzeit und Abbruch. nas9 · [Dateiaktionen](adr/0016-dateiaktionen.md) mit Mehrfachauswahl, Ordnern, Konfliktregeln und globalem Fortschritt. nas10 · [Pause und Wiederaufnahme nach Prozessneustart](adr/0017-kopierstand.md). nas11 · [Verschieben zwischen Freigaben](adr/0018-verschieben.md) mit byteweiser Prüfung und Papierkorb. nas12 · [Ordner zusammenführen und Konflikte je Datei behandeln](adr/0019-ordner-zusammenfuehren.md). Wiederaufnahme und Zielprüfung für den späteren [Downloadmanager](ERWEITERUNGEN.md#integrierter-downloadmanager--nach-der-transferverwaltung) und das Archiv wiederverwenden.
4. Bestehende Docker-Vormerkungen abarbeiten. Die ISO-Planung bleibt bestehen.

Für die anschließenden Ausbauschritte gilt die [Vormerkliste für native Erweiterungen](ERWEITERUNGEN.md). Die Spielebibliothek ist kein Blocker für die laufenden Arbeiten.

### 1.1 · Speicherübersicht und Datenträger
- [x] nas1 · Speicherübersicht mit storage.read, Suche und Detailansicht auf nexos-dev. Zwei VirtIO-Laufwerke, Systemmarkierung, fünf Partitionen, ext4, Swap und ZFS mit drei eingehängten Datasets geprüft. Erkennung anderer Hardware ist noch nicht auf physischen Geräten abgenommen.
- [ ] Lesende API und eigene Berechtigung. Datenträger, Modelle, Seriennummern, Kapazität, Anschluss, HDD/SSD, NVMe, USB und virtuelle Laufwerke unterscheiden.
- [ ] Partitionen, Dateisysteme, Einhängepunkte, Belegung und verfügbaren Speicher anzeigen. Systemlaufwerke, verschlüsselte Schichten, bestehende Daten und Poolzugehörigkeit kennzeichnen. Unbekannte Werte und nicht zugeordnete Laufwerke niemals als leer einstufen.
- [x] nas2 · SMART-Lesedienst, Zuordnung über diskseq, Anzeige und Tests mit simulierten SATA- und NVMe-Werten. VirtIO bleibt ohne SMART-Bewertung.
- [x] nas3 · SMART-Verlauf für 24 Stunden, 7 und 30 Tage. Automatische Warnungen einschließlich Verschlechterung und Standby mit Testdaten geprüft.
- [ ] Temperaturen und SMART-Zustand einschließlich Warnungen auf realen Geräten prüfen. Fehlende Sensoren und durch die VM nicht durchgereichte Daten kenntlich machen.

### 1.2 · Speicherpools und Dateisysteme
- [x] nas1 · Rein lesende Vorprüfung für Unraid und andere ZFS-Systeme. Aktiven VM-Pool für die Auswahl gesperrt. Acht simulierte LUKS-Geräte im Browser geprüft. Kein Entsperren, Import oder Mounten.
- [x] nas3 · Poolkapazität und Gruppen, Suche und temporärer Prüfimport mit separater Bestätigung. Acht virtuelle LUKS2-Geräte auf nexos-dev, zwei RAIDZ1-Gruppen, Tests mit falschem Schlüssel und fehlendem Mitglied. Siehe ADR 0010.
- [x] nas4 · Pooldetails mit Gruppen, Laufwerken, Temperaturzuordnung, Fehlerzählern und Dataset-Übersicht. Leseabfrage auf nexos-dev und responsive Darstellung mit Beispieldaten geprüft.
- [ ] nas4 · Übernahme, native Entsperrung, RAID-Assistent, Dataset-Einstellungen und Snapshots implementiert. Die isolierten Schreibtests sind in nas5 erfolgt. Ein regulärer Neustart ohne Reset steht aus. Siehe [ADR 0011](adr/0011-speicherverwaltung.md).
- [ ] Pflichtfall Unraid · Assistent mit Auswahl des Herkunftssystems und getrennten Pfaden für ZFS auf LUKS sowie direkt sichtbares ZFS. LUKS-Geräte über UUID identifizieren. Passphrase oder binäre Schlüsseldatei einmal pro Phase anfordern, Laufwerke nacheinander öffnen und Einzelergebnisse anzeigen. Bei Fehlern anhalten. Nur ausgewählte Zuordnungen prüfen. Pool-GUID, vdevs und Vollständigkeit validieren. Vor einem schreibgeschützten Prüfimport ohne Mounts bestätigen lassen. Native ZFS-Schlüssel separat behandeln. Kein automatischer Zwangsimport, kein Upgrade, keine automatische Freigabe. Abnahme an isolierten Testmedien einschließlich fehlender und bereits offener Mitglieder, falschem Schlüssel, Abbruch, Systemlaufwerk und Namenskonflikt. Siehe ADR 0010.
- [ ] ZFS, Btrfs, ext4, XFS, Einzellaufwerke, Verschlüsselung, Zustand, Redundanz und SSD/NVMe für Anwendungen abbilden. Physische Kapazität und nutzbaren Speicher auseinanderhalten.
- [ ] Vorhandene Bestände einschließlich Unraid nach ADR 0004 erst erkennen und prüfen, dann gezielt importieren. Migration separat anbieten. Keine automatische Übernahme oder Pool-Upgrades.
- [ ] Neue Pools mit Vorschau und Bestätigung auf Testmedien erstellen. System und vorhandene Daten schützen. ZFS-Datasets, Snapshots, Rollback und Replikation auf Testdaten prüfen.

- [x] nas5 · Zwei RAIDZ1-Testpools auf acht temporären Laufwerken. LUKS und native ZFS-Verschlüsselung, Prüfimport und Übernahme, Export und erneuter Import, Dataset-Anlage, Limit, Kompression, Snapshot und Wiederherstellung des Zugriffs nach erneutem Entsperren geprüft. [Testumfang und Grenzen](adr/0012-dateidienste.md).

### 1.3 · Gemeinsame Ordner
- [ ] nas4 · Lokale Zuordnung zu Unter-Datasets und Aufheben ohne Löschen implementiert. Ein- und Aushängen sowie Aufheben der Zuordnung bei Datenerhalt in nas5 geprüft. Erweiterte Richtlinien stehen aus.
- [ ] Feste ID, Name, Beschreibung, Icon, Pool, Pfad, optionales Limit und erweiterte Optionen. Netzwerkzugriff, Docker, Papierkorb, Snapshot- und Sicherungsrichtlinien getrennt zuordnen. Eine Freigabe aufheben erhält die Daten.

### 1.4 · Benutzer und Gruppen
- [x] nas5 · Getrennte Dateikonten, Gruppen, Kontosperren und effektive Zugriffsregeln. Verweigerung wurde mit drei isolierten SMB-Konten geprüft.
- [ ] Dateirechte von administrativen Rechten trennen. Gruppen und individuelle Rechte, Verweigerung, Lese- und Schreibzugriff sowie effektive Rechte testen. Dateizugriff ohne Administrationszugang ermöglichen.

### 1.5 · SMB und Dateidienste
- [x] nas5 · Zentraler Schalter, Autostart-Option, Name und Arbeitsgruppe, testparm, individuelle Freigaben ohne Gastzugriff. Schreib- und Lesezugriff mit smbclient im isolierten Netzwerk geprüft.
- [ ] Samba zentral schaltbar, Autostart, Servername und Arbeitsgruppe. Freigabe pro Ordner, Gastzugriff nur explizit. Konfiguration vor Übernahme prüfen, Zugriffe auf macOS und Windows testen.
- [x] nas15 · [SMB-Verbindungen, offene Dateien, Netzwerkpfade, Time-Machine-Option und NFSv4](adr/0021-netzwerkfreigaben.md). Isolierter Clienttest auf ZFS bestanden.
- [ ] Time Machine mit echtem Mac und Wiederherstellung, Bonjour, Windows-Zugriff sowie NFS-Dienststart und Autostart prüfen.

### 1.6 · Nativer Dateimanager
- [x] nas13 · Tastenkürzel, Bereichsauswahl, Rechtsklick, Ziehen auf Ordner, Pfadabschnitte und Freigaben, Aktualisierung nach Dateiaufträgen. Im Browser mit simulierten Freigaben geprüft.
- [x] nas14 · [Zwei Fenster, gruppierte Aufträge und optionale Papierkorbfrist](adr/0020-dateimanager.md) im Browser und mit isoliertem ZFS-Testpool geprüft.
- [x] nas12 · Ordner zusammenführen, Inhaltsvergleich und Rückfragen je Auftrag mit nas14 auf zwei ZFS-Datasets geprüft.
- [x] nas11 · Verschieben zwischen zwei ZFS-Datasets auf nexos-dev geprüft, einschließlich Abbruch, Zielprüfung und Wiederherstellung. [Testprotokoll](adr/0018-verschieben.md#zfs-praxistest)
- [x] nas10 · Kopien pausieren, nach Prozessneustart fortsetzen und abbrechen. Auftragsansicht und Dashboard zeigen den gespeicherten Stand.
- [x] nas5 · Listen und Kacheln, Suche im Ordner, lokale Favoriten, Textvorschau, Eigenschaften, Mehrfachauswahl und Dateiaktionen innerhalb einer Freigabe. Blockweiser Transfer, Ordnerkopie und Papierkorb auf verschlüsseltem Testpool geprüft.
- [ ] Wiederverwendbarer Verzeichnisbrowser, Listen und Kacheln, Suche, Favoriten, Vorschau, Eigenschaften und Rechte. Pfadgrenzen, Symlinks und Berechtigungen serverseitig prüfen.
- [ ] Ordner und Dateien erstellen, Upload, Download, Kopieren, Ausschneiden, Einfügen, Verschieben, Umbenennen, Mehrfachauswahl, Kontextmenü, Drag-and-drop, Fortschritt, Konfliktbehandlung, Papierkorb und Wiederherstellung. Zwei-Fenster-Modus ab nas14.

## 2 · Docker nach dem NAS-Grundausbau

### Organisation
- [x] [Docker 1](adr/0024-docker-organisation.md) · Drag-and-drop zwischen Ordnern, manuelle Reihenfolge, eigene PNG- und statische SVG-Icons, lokale Symbole nach Image-Name, Favoriten, Anheften, Kompaktmodus, Liste, Kacheln sowie optionale CPU-, RAM- und Netzwerkwerte.
- [ ] Automatische App-Icons aus geprüften Community-Vorlagen beim Katalogausbau ergänzen.

### Steuerung
- [x] [Docker 2](adr/0025-docker-gruppen.md) · Ordner starten, stoppen und neu starten, Mehrfachaktionen, Startreihenfolge, Abhängigkeiten, Verzögerungen und Healthchecks. Zyklen erkennen und Teilfehler pro Container melden.
- [x] [Docker 3](adr/0026-docker-zeitplaene.md) · Optionaler NexOS-Autostart, Prüfung der Startregeln bei Wartung und Containerwechsel.
- [x] Docker 3 · Zeitpläne, Duplizieren, Export und Import ohne Variablenwerte.
- [ ] Zeitpläne nach Containerwechsel im Update-Assistenten direkt neu zuordnen. Bisher erfolgt die Bestätigung unter Zeitpläne → Bearbeiten.

### NAS-Integration
- [x] nas5 · Für Docker markierte, eingehängte Ordner als Mount-Quelle. Schreibschutz als Vorauswahl. Separater Lesetest mit temporärem Container erfolgreich.
- [x] [Docker 4](adr/0027-docker-unterordner.md) · Unterordner bestehender Docker-Freigaben auswählen und anlegen, Schreibzugriff freigeben, Hostrechte prüfen und betroffene Container anzeigen.
- [ ] Neue gemeinsame Ordner direkt aus dem Assistenten einrichten. Bisher erfolgt die Freigabe im NAS-Bereich.
- [x] [Docker 5.1](adr/0029-docker-appdata.md) · Zentraler Appdata-Standard, Ordner je Container, alternative Einbindung, Dateigrößen und Ordner ohne Zuordnung.
- [x] [Docker 5.2](adr/0030-docker-speicher.md) · Docker-Datenverzeichnis, Images, Schreibschichten, Volumes, Build-Cache und Appdata. Filter für Ressourcen ohne Zuordnung und Vormerkung eines Zielpools.
- [x] [Docker 5.3a](adr/0031-appdata-umzug.md) · Einzeln zugeordnete Appdata-Ordner verschieben, Rechte erhalten, Kopie prüfen, Container wechseln und bei Fehlern zur bisherigen Quelle zurückkehren.
- [x] [Docker 5.3b](adr/0033-appdata-sammelumzug.md) · Mehrere Ordner, Abhängigkeitsprüfung, Konflikte durch Abwahl oder Zielwechsel lösen, zwischen Ordnern fortsetzen und optional Standard ändern. Gemeinsame Nutzer blockieren den Wechsel.
- [x] [Docker 5.3c](adr/0034-docker-systemspeicher.md) · Docker-Datenverzeichnis und separate containerd-Daten prüfen und migrieren. Rückkehr zum bisherigen Stand bei Fehlern.
- [x] [Docker 5.4a](adr/0035-appdata-sichern.md) · Manuelle Sicherungen für einen oder mehrere Appdata-Ordner mit vollständiger Rückleseprüfung.
- [x] [Docker 5.4b](adr/0036-appdata-wiederherstellen.md) · Sicherungsstände auswählen und nach Vorschau am bisherigen oder neuen Ort wiederherstellen. Konflikte und Rückkehr bei Fehlern prüfen.
- [x] [Docker 5.4c](adr/0037-appdata-zeitplaene.md) · Profile, Zeitpläne, Aufbewahrung, Benachrichtigungen, Integritätsprüfung und optionale Sicherung vor Updates.
- [x] [Docker 5.4d](adr/0038-appdata-migration.md) · Manifest, Abhängigkeiten, Speicherzuordnung und Migrationsprobe mit getrennten Containern und Datasets auf nexos-dev.
- [ ] Im Speicherblock die Übernahme auf einen zweiten Server prüfen. Für den [Frozen State](adr/0037-appdata-zeitplaene.md) Image sichern, Schreibpause bis zum Wechsel gewährleisten, externe Daten und Geheimnisse zuordnen und vollständige Rückkehr nach einer Migration prüfen.
- [ ] Mittlere Priorität · Speicherverbrauch pro Anwendung mit nachvollziehbarer Behandlung gemeinsam genutzter Daten.

### Erweiterungen
- [x] [Erweiterungszentrum](adr/0039-erweiterungszentrum.md) mit Paketübersicht, Aktivierung und gruppierter Navigation. [PR #42](https://github.com/gerrit117/NexOS/pull/42) bleibt als historische Vorlage verlinkt.
- [x] [Speicher 1 · Speicherrollen](adr/0040-speicherrollen.md) für Dateisysteme, Pools, Datasets und Freigaben.
- [x] [Speicher 2a–d](adr/0032-migrationsassistent.md) · Unraid-Konfiguration, Gerätekennungen, ZFS-Profilabgleich und Docker-Pfadverweise.
- [ ] Vor 5a [Speicher 3–6](adr/0032-migrationsassistent.md) · Fortsetzbarer Assistent, Laufwerkssicherung und Speicherregeln. Für die spätere Live-Installation bleiben Betriebssystemerkennung, Array, Parität und Sondergeräte offen.
- [ ] Compose und Stacks als eigenen Arbeitsschritt entwickeln. Community-Katalog ausbauen, freie Installation über Docker Hub erhalten.
- [ ] Mehrere Netzwerke je Container, feste IP-Adressen, VLAN, macvlan und ipvlan.
- [ ] [WireGuard in Phase 5d](ROADMAP.md#wireguard-und-ddns) · Dienste für einzelne Geräte freigeben und Docker-Netze gezielt über einen Tunnel mit Ausfallsperre leiten.
- [ ] Gerätezuweisung, GPU-Durchreichung, Hardware-Transcoding und erweiterte Ressourcenverwaltung.
- [ ] Ungenutzte Images und Volumes mit Vorschau, Belegungsprüfung und ausdrücklicher Bestätigung bereinigen.

## 3 · Weiterer Serverausbau
- [ ] NFS-Profile und bei tatsächlichem Gerätebedarf FTP-Transfer für die Spielebibliothek. Getrennte Zugriffsprüfungen je Protokoll.
- [ ] Optionale Archivverwaltung mit Bestandsvergleich, Prüfsummen, Offline-Datenträgern und Wiederherstellungsproben. Spielesammlung und NexMedia sollen denselben Katalog nutzen können.
- [ ] Integrierter Reverse-Proxy mit Zertifikatsverwaltung in Phase 5b. Spielebibliothek und Geräteprofile in Phase 7 gemäß [Erweiterungsplan](ERWEITERUNGEN.md).
- [ ] VMs, Snapshots, Backups mit Wiederherstellung, Netzwerkverwaltung, Hardwareüberwachung, Energieverwaltung, USV, Benachrichtigungen, Aufgabenplanung, Systemupdates, Erweiterungen, Cloud und Synchronisation sowie konfigurierbare Dashboard-Widgets gemäß Roadmap.

## 4 · Installation und erste Beta
- [ ] [USB Creator](adr/0032-migrationsassistent.md) mit optionalem verschlüsseltem Datenbereich und sicherer Einrichtung ohne Bildschirm oder QR-Code.
- [ ] Offlinefähige Debian-Live-ISO für USB mit Webinstaller, sicherer Erstkopplung, lokaler Bedienung und gemeinsamer Installationslogik. Vorhandene Daten und Installationsmedium schützen. Installation und Recovery auf dem OptiPlex 7090 testen. Sicherheitsprüfung vor der Beta.
