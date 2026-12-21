# Verbindliche Aufgaben für NAS und Docker

Beschluss vom 20. Dezember 2026 · Bestandteil der [Roadmap](ROADMAP.md). Docker bleibt auf dem Funktionsstand dockerui13, bis der NAS-Grundausbau steht. Abhaken erst nach funktionaler Prüfung einschließlich Rechteprüfung und Dokumentation. Testdaten und echte Hardware getrennt ausweisen.

## 1 · NAS-Grundausbau in dieser Reihenfolge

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
- [ ] nas4 · Übernahme, native Entsperrung, RAID-Assistent, Dataset-Einstellungen und Snapshots implementiert. Schreibtests an freigegebenen isolierten Medien und Prüfung nach Neustart stehen aus. Siehe [ADR 0011](adr/0011-speicherverwaltung.md).
- [ ] Pflichtfall Unraid · Assistent mit Auswahl des Herkunftssystems und getrennten Pfaden für ZFS auf LUKS sowie direkt sichtbares ZFS. LUKS-Geräte über UUID identifizieren. Passphrase oder binäre Schlüsseldatei einmal pro Phase anfordern, Laufwerke nacheinander öffnen und Einzelergebnisse anzeigen. Bei Fehlern anhalten. Nur ausgewählte Zuordnungen prüfen. Pool-GUID, vdevs und Vollständigkeit validieren. Vor einem schreibgeschützten Prüfimport ohne Mounts bestätigen lassen. Native ZFS-Schlüssel separat behandeln. Kein automatischer Zwangsimport, kein Upgrade, keine automatische Freigabe. Abnahme an isolierten Testmedien einschließlich fehlender und bereits offener Mitglieder, falschem Schlüssel, Abbruch, Systemlaufwerk und Namenskonflikt. Siehe ADR 0010.
- [ ] ZFS, Btrfs, ext4, XFS, Einzellaufwerke, Verschlüsselung, Zustand, Redundanz und SSD/NVMe für Anwendungen abbilden. Physische Kapazität und nutzbaren Speicher auseinanderhalten.
- [ ] Vorhandene Bestände einschließlich Unraid nach ADR 0004 erst erkennen und prüfen, dann gezielt importieren. Migration separat anbieten. Keine automatische Übernahme oder Pool-Upgrades.
- [ ] Neue Pools mit Vorschau und Bestätigung auf Testmedien erstellen. System und vorhandene Daten schützen. ZFS-Datasets, Snapshots, Rollback und Replikation auf Testdaten prüfen.

### 1.3 · Gemeinsame Ordner
- [ ] nas4 · Lokale Zuordnung zu Unter-Datasets und Aufheben ohne Löschen implementiert. Abnahme mit echten Mounts, Dateirechte und Richtlinien stehen aus.
- [ ] Feste ID, Name, Beschreibung, Icon, Pool, Pfad, optionales Limit und erweiterte Optionen. Netzwerkzugriff, Docker, Papierkorb, Snapshot- und Sicherungsrichtlinien getrennt zuordnen. Eine Freigabe aufheben erhält die Daten.

### 1.4 · Benutzer und Gruppen
- [ ] Dateirechte von administrativen Rechten trennen. Gruppen und individuelle Rechte, Verweigerung, Lese- und Schreibzugriff sowie effektive Rechte testen. Dateizugriff ohne Administrationszugang ermöglichen.

### 1.5 · SMB und Dateidienste
- [ ] Samba zentral schaltbar, Autostart, Servername und Arbeitsgruppe. Freigabe pro Ordner, Gastzugriff nur explizit. Konfiguration vor Übernahme prüfen, Zugriffe auf macOS und Windows testen.
- [ ] Verbindungen, offene Dateien und kopierbare Netzwerkpfade anzeigen. Time Machine und NFS anschließend erweitern.

### 1.6 · Nativer Dateimanager
- [ ] Wiederverwendbarer Verzeichnisbrowser, Listen und Kacheln, Suche, Favoriten, Vorschau, Eigenschaften und Rechte. Pfadgrenzen, Symlinks und Berechtigungen serverseitig prüfen.
- [ ] Ordner und Dateien erstellen, Upload, Download, Kopieren, Ausschneiden, Einfügen, Verschieben, Umbenennen, Mehrfachauswahl, Kontextmenü, Drag-and-drop, Fortschritt, Konfliktbehandlung, Papierkorb und Wiederherstellung. Zwei-Fenster-Modus als späterer Ausbau.

## 2 · Docker nach dem NAS-Grundausbau

### Organisation
- [ ] Hohe Priorität · Drag-and-drop zwischen Ordnern, manuelle Reihenfolge der Ordner und Container, eigene PNG- und sicher verarbeitete SVG-Icons, automatische App-Icons aus geprüften Community-Vorlagen.
- [ ] Mittlere Priorität · Favoriten und Anheften, Kompaktmodus, Listen- und Kachelansicht, optionale CPU/RAM-Werte, anpassbare Karteninformationen.

### Steuerung
- [ ] Hohe Priorität · Ordner starten, stoppen und neu starten, Mehrfachaktionen, Startreihenfolge, Abhängigkeiten, Verzögerungen und Healthchecks. Zyklen erkennen und Teilfehler pro Container melden.
- [ ] Mittlere Priorität · Zeitpläne, Duplizieren, Konfiguration exportieren und importieren. Geheimnisse schützen.

### NAS-Integration
- [ ] Hohe Priorität · Gemeinsame Ordner und Unterordner im Assistenten auswählen und erstellen. Schreibzugriff explizit wählen, Rechte vor Start prüfen und Auswirkungen späterer Änderungen auf Mounts ausweisen.
- [ ] Hohe Priorität · Appdata zentral konfigurieren und verschieben, Docker-Datenverzeichnis auswählen und migrieren, Appdata sichern und wiederherstellen, Zugriffsrechte verwalten. Container-Sicherungen allein sichern keine Volume-Daten.
- [ ] Mittlere Priorität · Speicherverbrauch pro Anwendung mit nachvollziehbarer Behandlung gemeinsam genutzter Daten.

### Erweiterungen
- [ ] Compose und Stacks als eigenen Arbeitsschritt entwickeln. Community-Katalog ausbauen, freie Installation über Docker Hub erhalten.
- [ ] Mehrere Netzwerke je Container, feste IP-Adressen, VLAN, macvlan und ipvlan.
- [ ] Gerätezuweisung, GPU-Durchreichung, Hardware-Transcoding und erweiterte Ressourcenverwaltung.
- [ ] Ungenutzte Images und Volumes mit Vorschau, Belegungsprüfung und ausdrücklicher Bestätigung bereinigen.

## 3 · Weiterer Serverausbau
- [ ] VMs, Snapshots, Backups mit Wiederherstellung, Netzwerkverwaltung, Hardwareüberwachung, Energieverwaltung, USV, Benachrichtigungen, Aufgabenplanung, Systemupdates, Erweiterungen, Cloud und Synchronisation sowie konfigurierbare Dashboard-Widgets gemäß Roadmap.

## 4 · Installation und erste Beta
- [ ] Offlinefähige Debian-Live-ISO für USB mit Webinstaller, sicherer Erstkopplung, lokaler Bedienung und gemeinsamer Installationslogik. Vorhandene Daten und Installationsmedium schützen. Installation und Recovery auf dem OptiPlex 7090 testen. Sicherheitsprüfung vor der Beta.
