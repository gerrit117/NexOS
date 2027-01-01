# 0032 · Migration, Speicherregeln und Live-Installation

Beschlossen am 28.12.2026. Zielbild und Abnahmekriterien, noch keine Installer-Freigabe. Ergänzt [Speicherimport](0004-speicher-import-und-migration.md) und [NexMedia](0028-nexmedia-identitaet.md).

## Ein Assistent für Live-System und laufenden Server

Jede Übernahme ist optional und später unter Speicher wieder aufrufbar. Die Installation darf keine noch benötigte Quelle überschreiben. Dieselbe API liefert Vorschau, Konflikte, erforderliche Freigaben, Fortschritt und Wiederaufnahme für beide Oberflächen.

1. Alle sichtbaren Geräte lesend erfassen, Bootmedien schützen. Partitionen, Dateisysteme (ZFS, Btrfs, XFS, ext4, NTFS, exFAT), Betriebssysteme, verschlüsselte Bereiche, unbekannte und fehlende Geräte ausweisen. Stabile Geräte-, Partitions-, LUKS- und Poolkennungen verwenden. Array, Parität, einzelne ZFS-Platten, RAID-Gruppen und Sondergeräte wie Special VDEV, Log und Cache unterscheiden.
2. Unraid zuerst. Optional den bisherigen Bootstick schreibgeschützt einlesen. Am 28.12. auf einem echten Stick geprüft wurden die Feldnamen in `config/pools/*.cfg` (u.a. diskFsType, diskFsProfile, diskFsWidth, diskFsGroups, diskId und diskIdSlot), `shares/*.cfg` (shareUseCache, shareCachePool und shareCachePool2), `docker.cfg` und `domain.cfg` unter config. Auch `disk.cfg`, `super.dat` und Docker-XML-Vorlagen unter `config/plugins/dockerMan/templates-user/` waren vorhanden. Nur bekannte Felder und Formate auswerten. Kein Shell-Sourcing, keine externen XML-Referenzen, keine Übernahme von Skripten, Zugangsdaten oder kompletten Konfigurationsdateien in Logs oder Pläne. Vorlagen können veraltet sein. Fehlende, mehrdeutige oder widersprüchliche Zuordnungen sperren den betroffenen Schritt. Auch ohne Stick manuelle Zuordnung anbieten.
3. LUKS pro Gerät mit Passwort oder Schlüsseldatei lesend öffnen, auf Wunsch denselben Schlüssel für eine Auswahl verwenden. ZFS erst danach auf Vollständigkeit prüfen, ohne Automount schreibgeschützt untersuchen. Native ZFS-Schlüssel getrennt behandeln. Keine dauerhafte Schlüsselablage ohne eigene Zustimmung. Keine erzwungenen Importe, Reparaturen, Upgrades oder automatischen Änderungen an Mitgliedern.
4. Datasets, Snapshots, Freigaben, Rechte, Appdata, Compose, Volumes, VMs, Downloads und sonstige Dateien zur Auswahl stellen. Unsichere Zuordnungen einzeln klären. Schreibzugriff, dauerhafte Übernahme, Strukturänderungen und Neuaufteilung jeweils mit konkreter Vorschau getrennt bestätigen. Geräteidentität und Abhängigkeiten unmittelbar davor erneut prüfen.
5. Später Profile für TrueNAS, OpenMediaVault, Synology, Proxmox, Linux und NexOS ergänzen. Pro Profil real getestete Formate dokumentieren.

## Wenn das Installationsziel Daten enthält

Separate System-SSD bevorzugen. Bei gemeinsamer NVMe zuerst alle Inhalte einschließlich nicht klassifizierter Daten erfassen. Abhängige Poolmitglieder und ungeklärte Bereiche blockieren die automatische Neuaufteilung. Externe SSD, unabhängiger Pool nach Schreibfreigabe, anderes NAS oder geeigneter verschlüsselter USB-Datenbereich als Ziel. Keine temporäre Partition auf der zu löschenden Platte. Keine alleinige Sicherung auf gewöhnlichem Flash-Stick. Fehlender Platz oder Verifikation hält die Migration an.

Konsistente Sicherung bei ruhenden Schreibern einschließlich Datenbanken, VM-Ketten, Konfigurationen, ACLs, IDs, Links, erweiterten Attributen und dünn belegten Dateien. Nicht unterstützte Inhalte melden und sperren. Bei Bedarf separates vollständiges Abbild für Rückkehr planen. Prüfsummen, Vollständigkeit und Probewiederherstellung vor Freigabe prüfen. Plan mit Fortschritt unabhängig vom Ziel speichern. Nach Neustart erneut entsperren und fortsetzen. System, Recovery und schnelle Daten automatisch oder manuell aufteilen. Wiederherstellung verifizieren und Sicherung nur auf ausdrücklichen Wunsch entfernen.

## Speicher 1–6 nach dem Erweiterungszentrum, vor 5a

1. Rollen für System, Appdata, Docker, VMs, Download, Entpacken, Transcoding, Bibliotheken, Archiv und Sicherungen über stabile IDs. Mehrere Rollen je Gerät.
2. Lesende Erkennung, Abhängigkeiten und Vorschau einschließlich Unraid-Konfiguration.
3. Gemeinsamer Assistent mit Profilen, Konfliktentscheidungen und fortsetzbaren Aufträgen.
4. Laufwerkssicherung und Rücksicherung einschließlich Unterbrechung, Platzmangel und Gerätewechsel testen.
5. Regeln je Kategorie für Arbeits- und Zielort, sofortige, zeit-, alters- oder füllstandsabhängige Übergabe, Ausschlüsse und Konflikte. Nachgelagert SMB-Schreibcache mit durchgängiger Dateiansicht und häufig genutzten Dateien auf SSD erproben.
6. Quoten, Mindestfreiraum für System und VMs, Lastgrenzen, gebündelte HDD-Zugriffe und Zeitfenster. Bei gesperrtem Ziel warten. Temporär am Ziel kopieren, prüfen, dort atomar veröffentlichen, Quelle erst gemäß Regel und nach Seeding freigeben. Globale Aufgabenanzeige und Neustart ohne Doppelimport.

## Weitere Abnahmen

- Docker 5.3b plant mehrere Quellen, Abhängigkeiten und Wiederaufnahme. 5.3c prüft Docker und containerd auf getrennten Geräten. 5.4 liefert Sicherungsmanifest und Wiederherstellungsprobe. 5a ergänzt konsistente Datenbankexporte, 5c VM-Import mit libvirt-Konfiguration, virtuellen Platten und Snapshot-Ketten.
- Phase 7 verbindet den [Downloadmanager](../ERWEITERUNGEN.md) mit den Rollen. Quelle und bekannte Medien-ID früh übernehmen, spätestens vor Einsortierung verifizieren. Filme und Serien über passende Anbieter wie TMDB/TVDB mit Ausgabe, Staffel, Episode, Sprache und Qualitätsregel zuordnen. Anime und Musik mit eigenen Regeln. Spiele nach Plattform, Region, Revision und Prüfsumme, Software und Betriebssysteme nach Hersteller, Build, Sprache und Architektur, Firmware nach Gerät und Hardware-Revision versionieren. Unklare Treffer in den Eingang zur Prüfung. Pro Kategorie Ziel, Benennung, Dubletten und Aufbewahrung wählen. NexOS verwaltet Speicher und Transfers, MediaManager Medienidentität und Bibliotheksimport. Genau ein Schreiber je Schritt.
- Phase 9 liefert offlinefähiges Debian-Live-System mit HTTPS über IP und Port, optional lokaler Namensauflösung und lokaler Bedienung. Kein QR-Code und kein Bildschirm erforderlich. USB Creator bietet beim Erstellen eine einmalige Kopplung mit separat aufbewahrtem Zugang und überprüfbarer Serveridentität an. Alternativer Zugang für manuell geschriebene ISO über vorbereitete Kopplungsdatei oder lokale Konsole. Keine offene Ersteinrichtung im LAN. Neuinstallation, Übernahme, Recovery und Live-Test getrennt anbieten.
- Creator bietet vor dem Schreiben optional eine größenwählbare verschlüsselte Datenpartition für Migration an. Bootbereich schützen, effektiven Platz und Medium prüfen, keinen flüchtigen Live-Speicher verwenden. Test auf dem OptiPlex ohne Monitor, mit und ohne Stick-Konfiguration, zwei verschlüsselten RAIDZ1-Gruppen, belegter NVMe und unterbrochener Wiederherstellung vor Beta.

## Referenzfall Unraid · Abgleich der Konfiguration mit dem laufenden System

Beim erneuten lesenden Abgleich für Docker 5.4d bestätigte die Poolkonfiguration `diskFsType="luks:zfs"`, `diskFsProfile="raidz1"`, `diskFsWidth="4"` und `diskFsGroups="2"`. Im laufenden Pool meldete ZFS zwei RAIDZ1-Gruppen mit je vier Pfaden unter /dev/mapper. Der zweite Pool war als Btrfs single konfiguriert. Für den Import erst jedes benötigte LUKS-Gerät zuordnen und entsperren, dann die ZFS-Topologie und Kennungen der gefundenen Geräte mit der Konfiguration vergleichen. Die Zahlen sind ein Testfall. Keine feste Anzahl von Gruppen oder Geräten voraussetzen.

Der Docker-Standard verwies über /mnt/user auf eine Freigabe. Die Regeln für Appdata und VM-Speicher verwendeten jeweils `shareUseCache="only"` mit demselben Cache-Pool. Deshalb immer erst die Freigaberegeln und danach die tatsächlich belegten Speicherorte prüfen, einschließlich abweichender Restbestände auf anderen Datenträgern. Vor der Wahl eines Systemlaufwerks auch VM-Daten und noch nicht einsortierte Downloads berücksichtigen.

Docker-Vorlagen enthielten Pfade, Ports, Variablen und Geräte. Vorlagen können sich überschneiden oder zu gelöschten Containern gehören. Gerätezuordnung separat bestätigen. Fehlende Werte neu erfassen. Der [Migrationsbericht aus 5.4d](0038-appdata-migration.md) ist eine Referenz für die spätere Zuordnung. Der Unraid-Importer selbst folgt im Speicherblock.

### Speicher 2a · Abgleich vom Arbeitsplatz

Im Importdialog kann ein Administrator den Ordner config auswählen. Der Browser wertet nur pools/*.cfg, shares/*.cfg und zwei Pfadfelder für Docker und VMs aus. Übertragen werden die in der [API](../API.md) genannten Felder. Für die Anzeige genügt eine eindeutige Seriennummer oder der passende Suffix nach Unterstrich. Das beweist weder Poolmitgliedschaft noch Vollständigkeit. Keine Vorauswahl beim Prüfimport. Die unabhängige manuelle Geräteauswahl bleibt verfügbar.

Erste Profile für luks:zfs, zfs und btrfs. Gruppen × Breite ist eine Erwartung aus der Konfiguration. Abweichende Sondergeräte, Array und Parität, diskIdSlot, super.dat, Docker-XML und tatsächliche Dateibelegung sind noch ungeprüft. Nur /mnt/user-Pfade liefern automatisch einen Freigabenamen.

### Speicher 2b · Geräte und Bootmedien

lsblk liefert WWN, Partitionstabelle und Partitionskennungen. Kollisionen auf verschiedenen Kernel-Geräten sperren die betroffenen Laufwerke für die Importauswahl, die Neuerstellung eines Pools und die Zuordnung von Dateisystemrollen. Die ZFS-Poolkennung kann mehreren Mitgliedern gemeinsam sein. Keine Ableitung der Betriebssystemversion aus Partitionsnamen.

Zusätzlich zu Root, Boot und EFI schützen bekannte Einhängepunkte von Live-Medien das zugehörige Laufwerk. Das erfasst auch mehrere Einhängepunkte einer Partition. Ein unbekanntes Root-Gerät blockiert die Prüfimport-Auswahl weiterhin. Ein echter Live-Boot und nicht eingehängte Systeminstallationen benötigen eigene Erkennung und Abnahme.

### Speicher 2c · Erwartete ZFS-Gruppen

Die manuelle Auswahl bleibt unabhängig. Bei eindeutiger Zuordnung kann der Benutzer einen Pool ausdrücklich auswählen. Das bindet den Prüfimport an die gesamte Gruppe. Der Speicherhelfer vergleicht bei jedem Aufruf die Konfiguration mit dem aktuellen Bestand. Er prüft Gruppe und Breite anhand des ZFS-Status, einschließlich Klasse und Typ der Mitglieder. Vor einer Übernahme erfolgt der Prüfimport erneut. Unterstützt sind single, mirror und raidz1 bis raidz3 mit einheitlicher Breite, normalen Geräten und höchstens 32 Mitgliedern. Die genaue Position einzelner Platten innerhalb der Gruppen wird nicht aus der Reihenfolge in der Konfiguration abgeleitet. Unbekannte oder zusätzliche Klassen im geprüften Baum verhindern den Profilabgleich.

### Speicher 2d · Docker-Vorlagen

Optionale Auswertung von plugins/dockerMan/templates-user/*.xml im Browser. Nur Config mit Type="Path" in Container. Namen bleiben lokal, der Server erhält Verweise per Index. Mehrere Bindings derselben Vorlage auf einer Freigabe werden zusammengefasst. Direkte Poolpfade werden gegen die Freigaberegel geprüft. Fehlende Regeln und widersprüchliche Verweise erfordern eine spätere manuelle Entscheidung. Ein Vorlageneintrag belegt weder einen aktiven Container noch vorhandene Dateien.

Höchstens 512 Vorlagen, 256 KiB pro Datei, zusammen 8 MiB vor der Extraktion. Keine DTD, externen Entitäten oder Stylesheets. Unlesbare und alte Vorlagen mit Data oder Volume werden als übersprungen gezählt. Nicht zuordenbare Pfade werden gezählt. Keine Auswertung von Skripten, Variablen oder zusätzlichen Docker-Argumenten. Testdaten enthalten absichtlich ungültiges XML und eine externe Referenz. Keine Kopie realer Vorlagen im Repository.

### Speicher 3a · Auswahl fortsetzen

Pro Administratorkonto ein ausdrücklich gespeicherter Entwurf in der NexOS-Datenbank. Gespeichert werden Herkunft, Gerätefingerabdrücke und bei gebundener Auswahl auch das Unraid-Poolprofil einschließlich seiner Gerätekennungen. Keine Passwörter, Schlüssel, Rohdateien, Freigabelisten, Docker-Vorlagen oder früheren Bestätigungen. Die Revision steigt auch beim Verwerfen.

Fingerprint aus vorhandener WWN, Seriennummer, Partitionskennung, Signatur, UUID und Größe. Kernelname und Anschlussreihenfolge bleiben außen vor. Direkte ZFS-Mitglieder ohne zusätzliche Identität können nicht vorgemerkt werden. Beim Öffnen mit der geladenen Geräteübersicht vergleichen, fehlende oder belegte Geräte sperren, vor dem eigentlichen Zugriff erneut auf dem Server prüfen. Die Wiederaufnahme führt zur Geräteauswahl. Ein Neustart eines Live-Systems ohne persistente NexOS-Datenbank erhält diesen Stand noch nicht.

### Speicher 3b · Konflikte

Entwürfe unterscheiden fehlende, bereits geöffnete, gesperrte und mehrdeutige Kandidaten. Der Nutzer kann die Zuordnung nach einer Aktualisierung erneut prüfen oder sie ausdrücklich verwerfen bzw. durch eine neue Auswahl ersetzen. Kein stiller Austausch einzelner Mitglieder. Die WebUI bindet Suche, Prüfimport und Übernahme an die gewählten Gerätekennungen. Vor dem Öffnen prüft der Broker die komplette Liste gegen einen frischen Bestand. Die UUID-Prüfung am Gerät und die ZFS-Prüfungen bleiben erforderlich.

### Speicher 3c · Auftragsanzeige

Der Webdienst verfolgt laufende ZFS-Prüfungen auch nach einem Seitenwechsel. Nur Auftragsart, Fortschritt, allgemeine Meldungen und die übliche Kontozuordnung werden in der Auftragshistorie gespeichert. Keine Geheimnisse, Gerätenamen oder Rohfehler. Ein Abbruch der Browseranfrage beendet den gestarteten Prüfvorgang nicht. Kein automatischer Neuversuch einer Übernahme. Nach einem Dienstneustart den aktuellen Bestand prüfen und bei Bedarf vom Entwurf aus erneut starten.

### Speicher 3d · Nach einem Abbruch

Die letzte Auftragsnummer, Poolkennung und der bestätigte Poolname gehören zur jeweiligen Entwurfsrevision. Zuordnung nur bei gleicher Menge von Gerätefingerabdrücken. Bei einer reinen Suche ist noch keine bestätigte Poolkennung bekannt. Dann muss die Suche erneut erfolgen. Andernfalls gleicht NexOS den Auftrag mit den aktiven und registrierten Pools ab. Bei einer fehlenden oder widersprüchlichen Antwort bleibt die Fortsetzung gesperrt. Auch ein direkter Übernahmeversuch des Speicherhelfers scheitert unter der Verwaltungssperre bei bereits registrierter Kennung oder belegtem Namen. Das Starten registrierter Pools bleibt in der Poolverwaltung.

### Speicher 4a · Platz und Laufwerksauswahl

Erster Sicherungsweg für eine belegte Systemzielplatte ist ein Offline-Abbild aller Sektoren. Auch unzugeordneter Speicher und unbekannte Partitionen gehören dazu. Anforderung für die Vorschau ist die Laufwerksgröße plus 5 Prozent und 256 MiB Reserve. Das ist eine Schätzung ohne Kompressionsgewinn. Keine Freigabe zur Neuaufteilung. System, bekannte Verbünde, aktive Zuordnungen, nicht eindeutige und eingehängte Quellen sperren. Geschlossene Verschlüsselung ist nur als Rohinhalt sichtbar und kann weitere Abhängigkeiten enthalten.

Zuerst separate direkt eingehängte ext4- und XFS-Ziele unter /mnt, /media oder /var/lib/nexos-backups. Bei identischen Gerätekennungen, fehlender Kapazität, Schreibschutz oder widersprüchlicher Inventur keine Freigabe. Die Anzeige ersetzt keine erneute Prüfung durch den privilegierten Dienst. Keine automatische Auswahl oder Veränderung von Partitionen.

### Speicher 4b · Verschlüsseltes Vollabbild

Ein neues Restic-Repository pro Abbild, Archivpasswort getrennt aufbewahren. Linux öffnet das Quelllaufwerk exklusiv und lesend. Der Speicherhelfer gleicht Sequenz, Gerätekennung und Größe erneut ab. Als Ziel ist ein separates, direkt eingehängtes ext4- oder XFS-Dateisystem erforderlich. Sein Stamm gehört root, ohne Schreibrecht für Gruppe und andere. Dateisystem und Gerät werden über den geöffneten Ordner abgeglichen. Eigene zufällige Arbeitsverzeichnisse auf dem Ziel. Kein Löschen fremder Archive.

Der erste Snapshot enthält disk.img, der zweite manifest.json mit Größe, logischer Sektorgröße, Quellkennung und SHA-256. Die Kontrolle liest das gesamte Abbild zurück. Veröffentlichung erst nach erfolgreichem Vergleich und ohne Überschreiben. Abgebrochene Arbeitsordner bleiben als versteckte .partial-Verzeichnisse liegen und belegen ggf. Platz. Der nächste Versuch beginnt neu. Kein automatischer Neustart mit gespeichertem Passwort. Der Auftrag setzt Restic auf der VM voraus. Bei einem Fehler wird keine Neupartitionierung freigegeben. Das Abbild enthält auch freie Blöcke und ggf. gelöschte Inhalte.

### Speicher 4c · Neues System und Wiederherstellung als Datei

Die aktuelle Systemdatenbank ist zum Auffinden der Archive nicht erforderlich. Das Passwort wird für die Vorschau und den eigentlichen Auftrag getrennt eingegeben. Nur die vom Speicherhelfer ermittelten Laufwerke und Archivnamen im NexOS-Format sind zulässig. Keine benutzerdefinierten Zielpfade. Die API vergleicht den erwarteten Digest mit dem erneut entschlüsselten Manifest. Ohne Ziel verifiziert sie alle Bytes. Mit separatem Ziel wird eine neue Datei mit Modus 0600 angelegt, synchronisiert und komplett zurückgelesen. Veröffentlichung ohne Überschreiben erst nach übereinstimmender Länge und Prüfsumme. Die Datei enthält die Sektoren der Quelle ohne äußere Archivverschlüsselung. Inhaltlich bleibt eine etwaige LUKS-Verschlüsselung erhalten.

Unvollständige Dateien werden nicht als fertiges Abbild angeboten. Die Probe auf ein anderes Dateisystem ist keine Bootprobe und keine Freigabe zur Partitionierung. Direktes Überschreiben von Laufwerken ist in 4c ausgeschlossen.

### Speicher 5a · Manuelles Einsortieren

Unter Dateien → Speicherregeln erhält jede Kategorie eine Quell- und Zielfreigabe mit ZFS-Kennung, Ausschlüssen und Namenskonfliktregel. Im Dateimanager bestätigt der Nutzer eine einzelne Datei über Einsortieren. Die Kategorie bestimmt der Nutzer. Die vorhandene Auftragsverwaltung führt die Kopie aus. Keine Verzeichnisüberwachung, automatische Medienerkennung oder Löschung der Quelle. Die Freigaben können auf demselben Pool liegen.

### Speicher 5b · Zeit, Dateialter und Füllstand

Die Auswahl einer Datei erzeugt einen einzelnen persistenten Auftrag. Der Webdienst prüft minütlich, ob der Termin erreicht ist oder das Quell-Dataset die gewählte Belegung erreicht hat (used geteilt durch used plus available). Erst bei verfügbaren Freigaben und weiterhin aktivem Administratorkonto wechselt der Auftrag atomar in die Warteschlange. Beim Start entfällt die Zeitsteuerung. Ein laufender Auftrag wird nach einem Neustart zur manuellen Fortsetzung geparkt. Ein noch geplanter Auftrag bleibt geplant. Größe und Änderungszeit der ausgewählten Datei müssen beim Öffnen noch übereinstimmen. Diese Prüfung erkennt keinen Austausch bei identischer Größe und identischer Änderungszeit.

### Speicher 6a · Freiraum, Last und Prüfung

Die Belegung des Ziel-Datasets berücksichtigt seine vorhandene ZFS-Quote. Pro Kategorie kann zusätzlicher Mindestfreiraum angegeben werden. Die Prüfung gilt für das Einsortieren und blockiert andere Anwendungen nicht. Ein bereits laufender Auftrag kann pausieren, wenn während der Kopie anderweitig Platz verbraucht wird. Die Begrenzung in MiB/s gilt für die Nutzdaten pro Auftrag. Wartezeiten liegen außerhalb der Speichersperre. Vor der Veröffentlichung prüft NexOS die geschriebenen Abschnitte nach dem Synchronisieren der temporären Datei durch einen Bytevergleich. Das Dateisystem darf aus seinem Cache lesen. Das ist keine Prüfung des physischen Datenträgers.

### Speicher 6b · Poolreserve

Zusätzlich zur Kategorie kann der Administrator in den [Speicherrollen](0040-speicherrollen.md) einen gemeinsamen Mindestfreiraum für das Einsortieren auf dem Zielpool konfigurieren.

### Speicher 6c · Gebündelte Aufträge

Das Startfenster gilt für die automatische Übergabe an die Warteschlange. Bereits übergebene Aufträge laufen weiter. Eine manuelle Freigabe über Jetzt starten bleibt möglich. Bei jedem Durchlauf gruppiert NexOS die fälligen Aufträge nach Zielpool, zuerst für den ältesten fälligen Auftrag. Die Platzprüfung berücksichtigt die bereits in diesem Durchlauf eingeplanten Bytes. Das ist keine Garantie für den Ruhezustand von Festplatten.

### Speicher 6d · Quelldatei nach dem Seeding

Die Option [Nach Freigabe in den Papierkorb](../screenshots/storage/freigabe-1320.png) hält die Quelldatei nach Veröffentlichung der Kopie verfügbar. Solange keine integrierte Downloadverwaltung den Seeding-Status meldet, bestätigt der Nutzer das Ende ausdrücklich pro Datei unter Aufträge. Der Speicherhelfer blockiert die Schlussprüfung bis zur Freigabe. Danach vergleicht er beide Dateien und prüft auf Änderungen. Übersprungene Dateien bleiben am Quellort. Erst die separate Papierkorbbereinigung gibt den Platz tatsächlich frei. Eine automatische Erkennung aktiver Torrents ist damit nicht verbunden.
