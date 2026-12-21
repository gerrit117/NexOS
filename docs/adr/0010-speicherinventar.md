# ADR 0010 – Lesendes Speicherinventar

Beschlossen für den ersten NAS-Schritt am 20. Dezember 2026. Ergänzt ADR 0004.

Der Webdienst liest als nexos-web über fest vorgegebene Aufrufe von lsblk und findmnt. Die vorhandene Sandbox mit PrivateDevices bleibt aktiv. Temperaturen stammen bei unterstützten Laufwerken aus der SMART-Abfrage, sonst aus verfügbaren hwmon-Sensoren. Die Kernelstatistik liefert den ZFS-Zustand. Das Recht storage.read ist unabhängig von system.status.read, weil das Inventar auch Seriennummern und Einhängepunkte enthält. Eine manuelle Aktualisierung liest das Inventar erneut und übernimmt die letzte SMART-Messung.

Das Inventar verfolgt verschachtelte Geräte bis zum Root-Dateisystem und berücksichtigt Boot- und EFI-Mounts sowie ZFS-Root-Datasets. Eine fehlende Root-Zuordnung löst einen Hinweis aus. Die Systemmarkierung dient der Orientierung. Vor künftigen Schreiboperationen ist eine gesonderte Prüfung mit stabilen Gerätekennungen und erneuter Auflösung der gesamten Topologie erforderlich.

ZFS-Signaturen können veraltet sein. Die Zuordnung über Namen ist nur ein Hinweis. Der aktuelle Mitgliedsstatus, die Redundanz und die nutzbare Poolkapazität benötigen in Schritt 1.2 eine getrennte Prüfung. Mount-Werte werden je Dataset angegeben. Snapshots und Reservierungen können zu Abweichungen von der Poolbelegung führen.

Ab nas2 liest nexos-smart die Werte alle zehn Minuten. Die systemd-Unit läuft ohne Netzwerkzugriff mit eigener Gerätebeschränkung und CAP_SYS_RAWIO. Sie akzeptiert keine Argumente. Der Webdienst behält PrivateDevices und liest nur den aufbereiteten Stand unter /run/nexos-smart. Die Kernel-Gerätefolge diskseq wird vor und nach der Messung sowie bei der Zuordnung geprüft. Bei Abweichung verwirft NexOS die Messung. Nach 20 Minuten gilt sie als veraltet.

Der Helfer verwendet smartctl ab Version 7.3. Für direkt angeschlossene ATA/SATA-Geräte wird der Typ SAT festgelegt und die Abfrage mit standby,3,5 bei Standby oder nicht unterstützter Energieabfrage abgebrochen. NVMe nutzt einen eigenen Abfragepfad. USB-Bridges, SAS, RAID-Controller und virtuelle Laufwerke werden übersprungen. Die Option zur Standby-Prüfung hat geräteabhängige Grenzen, siehe [smartctl-Handbuch](https://manpages.debian.org/trixie/smartmontools/smartctl.8.en.html). Das Debian-Paket bringt zusätzlich smartd mit. Dessen Einstellungen bleiben unverändert.

Geräte mit positiven Fehlerzählern und NVMe-Verschleiß ab 100 Prozent erhalten einen Warnhinweis. Ein explizit fehlgeschlagener Gesundheitstest oder ein aktueller Schwellenfehler hat Vorrang. Unbekannte, unvollständige und alte Messungen ergeben kein OK. Die Abnahme mit echten SATA- und NVMe-Geräten, insbesondere Standby-Verhalten und Controllerzugriff, steht aus.

Die Browserprüfung verwendet ein festes Inventar der Entwicklungs-VM mit zwei virtuellen Laufwerken ohne Seriennummern. Sie prüft auch den Wechsel von vorübergehender Nichterreichbarkeit zu verweigertem Zugriff.

## Importvorprüfung und verbindlicher Unraid-Pfad

Die [Unraid-Dokumentation zu ZFS](https://docs.unraid.net/unraid-os/advanced-configurations/optimize-storage/zfs-storage/) bezeichnet zfs-encrypted als LUKS und unterscheidet eigenständige ZFS-Pools von einzelnen ZFS-Datenträgern im klassischen Array. Das Herkunftsprofil ist eine Nutzerangabe. Es beweist weder das Dateisystem unter einer geschlossenen Verschlüsselung noch die Zusammengehörigkeit von Geräten.

Die [Unraid-Dokumentation zur Laufwerksverschlüsselung](https://docs.unraid.net/unraid-os/manual/security/data-encryption/) beschreibt einen gemeinsamen Schlüssel oder eine Schlüsseldatei. Geplant ist eine einzige Eingabe für die ausgewählten Geräte mit separatem Ergebnis pro LUKS-UUID. Das Öffnen erzeugt je Gerät eine eigene Zuordnung, siehe [cryptsetup-open](https://man7.org/linux/man-pages/man8/cryptsetup-open.8.html). Bereits geöffnete Zuordnungen bleiben erhalten. Eine fremde Zuordnung darf der Abbruch nicht schließen.

In nas1 endet der Assistent nach der lesenden Auswahl. Kandidaten stammen aus der aktuellen Geräteübersicht. Systemlaufwerke, unklare Topologien, fehlende oder doppelte LUKS-UUIDs, eingehängte Geräte und bereits sichtbare aktive gleichnamige Pools werden gesperrt. Der Name ist ein Warnsignal. Er ersetzt keine GUID. Die Vorschau verarbeitet keine Zugangsdaten und erteilt keine Berechtigung für einen Import.

Für die nächste Ausbaustufe gilt folgender Ablauf.

1. Gesondertes Verwaltungsrecht und erneute serverseitige Prüfung der Identitäten, Einbindungen und Nutzung vor jeder Aktion. Die Freigabe zur Inventarisierung reicht dafür nicht.
2. Nur ausgewählte LUKS-Geräte nacheinander schreibgeschützt öffnen. Keine Passphrase in Befehlsargumenten, Jobdaten, Logs, Browser-Speichern oder Datenbank ablegen. Binäre Schlüsseldateien unverändert verarbeiten. Bei Fehlern anhalten und ausschließlich die eigenen, nicht mehr genutzten Zuordnungen schließen.
3. Nur bestätigte Geräte und Mapper nach ZFS-Metadaten untersuchen. Nach Pool-GUID und vdev-GUID gruppieren. Fehlende Mitglieder, mehrere Pools, Namenskonflikte, inkompatible Merkmale und mögliche Fremdnutzung anzeigen. Bei Unsicherheit stoppen. Kein automatischer Import eines unvollständigen oder fremd aktiven Pools.
4. Erst mit separater Bestätigung einen schreibgeschützten Prüfimport ohne automatisches Einhängen oder dauerhafte Registrierung vorsehen. Keine Reparatur, kein Zurückspulen und kein Upgrade. [OpenZFS beschreibt die Trennung von Poolsuche, Import ohne Mounts und erzwungenem Import](https://openzfs.github.io/openzfs-docs/man/master/8/zpool-import.8.html).
5. Native Verschlüsselung pro ZFS-Verschlüsselungswurzel gesondert erkennen und erst bei Bedarf vor dem gezielten Mounten behandeln. [OpenZFS trennt Schlüsselladen und Einhängen](https://openzfs.github.io/openzfs-docs/man/master/8/zfs-load-key.8.html). Eine zusätzlich vorhandene LUKS-Schicht bleibt bestehen.
6. Dauerhafte Übernahme, Schreibzugriff, Freigaben und Datenmigration sind getrennte Entscheidungen. Den vollständigen Ablauf nur auf isolierten Testmedien erproben.

## Stand nas3

SMART-Messwerte werden für 30 Tage gespeichert. Die Zuordnung nutzt eine abgeleitete Kennung. Fehlt eine stabile Geräteidentität, kann nach einem Neustart ein neuer Verlauf beginnen. Bei Standby oder fehlenden Messwerten bleiben Warnungen offen. Zunehmende Fehlerzähler können bereits bestätigte Meldungen erneut auslösen.

Der separate Speicherprozess prüft Benutzerrechte und Gerätebestand erneut. Bereits offene Zuordnungen werden abgewiesen. Die LUKS-Geräte erhalten eine schreibgeschützte Zwischenschicht. Der gemeinsame Schlüssel wird pro Phase einmal abgefragt und über die Standardeingabe an cryptsetup übergeben. Er gehört weder ins Auditprotokoll noch in die Datenbank. Die Suche schließt eigene Zuordnungen vor der Bestätigung. Der Prüfimport verwendet einen temporären Namen, readonly=on, -N und ein separates Stammverzeichnis. Vor dem Export wird die GUID erneut geprüft. Bei uneindeutiger Identität bleibt der Pool zur manuellen Kontrolle bestehen. Native ZFS-Verschlüsselung wird gezählt, Schlüssel dafür werden nicht geladen.

Auf nexos-dev wurden acht neue virtuelle LUKS2-Geräte mit zwei RAIDZ1-Gruppen zu je vier Geräten und zwei Datasets geprüft. Der isolierte Test erlaubte dafür Loop-Geräte. Die reguläre Geräteauswahl schließt sie aus. Falscher Schlüssel und fehlendes Mitglied führten zum Abbruch. Nach erfolgreicher Prüfung wurden der Testpool exportiert, die Zuordnungen geschlossen und die Dateien entfernt. Die Bedienoberfläche wurde separat mit Testdaten geprüft. Die Abnahme mit echten Unraid-Medien und eine dauerhafte Übernahme stehen noch aus.
