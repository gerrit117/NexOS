# Speicher 1 · Rollen für Speicherorte

Unter Speicher → Speicherrollen wählt ein Administrator einen Speicherort und markiert die geplante Verwendung. Eine NVMe kann zum Beispiel Appdata, virtuelle Maschinen und Downloads aufnehmen. Auf demselben Pool lassen sich Bibliothek und Archiv auch getrennten Datasets zuweisen. Die Liste erlaubt mehrere Rollen pro Ziel und mehrere Ziele pro Rolle.

## Zuordnung

NexOS leitet „System“ aus dem eingebundenen Wurzeldateisystem ab. Bei ZFS ist auch der zugehörige Pool gekennzeichnet. Die Systemrolle ist schreibgeschützt. Die Auswahl eines neuen Installationsziels gehört in den späteren Installationsassistenten.

- Dateisysteme verwenden die UUID. Derzeit werden ext3, ext4, XFS, Btrfs, NTFS und exFAT mit Kennung berücksichtigt. Ein roher Datenträger, ein geschlossenes LUKS-Gerät oder ein einzelnes Mitglied eines ZFS-Pools ist kein eigener Speicherort.
- ZFS-Pools verwenden die Pool-GUID. Datasets und darauf eingerichtete Freigaben verwenden Pool-GUID und Dataset-GUID. Das Wurzeldataset ist bereits durch den Pool vertreten.
- Der aktuelle Name dient der Anzeige. Ein neuer Pool mit demselben Namen erhält keine Rollen des Vorgängers. Nicht verfügbare Zuordnungen bleiben mit ihrem zuletzt gespeicherten Namen sichtbar. Mehrfach erkannte Kennungen werden gesperrt. Das betrifft auch Btrfs-Verbünde, wenn dieselbe UUID mehrfach im Bestand erscheint.
- Nicht eingehängte Dateisysteme, gesperrte Datasets, schreibgeschützte Blockgeräte, schreibgeschützte ZFS-Ziele, reservierte Docker-Datasets und Pools außerhalb des Zustands ONLINE sind für neue Rollen gesperrt. Bestehende Zuordnungen lassen sich auch bei nicht verfügbaren Zielen entfernen.

## Wirkung und Grenzen

Die API speichert die Planung in der NexOS-Datenbank. Sie ändert keine Mounts, Startregeln, Freigaben, Docker-Pfade oder Dateien. Laufende Programme übernehmen die Rollen noch nicht. Die Speicherverwaltung prüft auf konkurrierende Änderungen. Der Eintrag im Änderungsprotokoll nennt Zielkennung und gewählte Rollen.

Bei der späteren Nutzung sind Verfügbarkeit, tatsächliche Schreibbarkeit, Platz, gemeinsame physische Laufwerke und Ausfallsicherheit neu zu prüfen. Die Auswahl „Sicherungen“ auf demselben Laufwerk wie die Quelle bietet keinen Schutz vor einem Laufwerksausfall. Für den weiteren Ablauf siehe [Speicher 2–6](0032-migrationsassistent.md).

[Übersicht](../screenshots/storage/rollen-breit.png) · [Mobile Auswahl](../screenshots/storage/rollen-auswahl-schmal.png)

### Ergänzung Speicher 6b

Für einen ZFS-Pool kann beim Einsortieren Mindestfreiraum vorgesehen werden, etwa für VMs oder Systemdaten. Es gilt der höhere Wert aus Kategorie und Pool. Der Vergleich mit dem verfügbaren Platz der Zielfreigabe berücksichtigt auch deren Quoten und kann deshalb früher greifen als ein Vergleich mit dem gesamten Pool. Eine beim Einplanen vorgesehene Reserve wird für diesen Auftrag nicht verringert. Beim automatischen und manuellen Start eines geplanten Auftrags werden zwischenzeitlich erhöhte Reserven berücksichtigt. Ein bereits begonnener Transfer verwendet seine beim Start gespeicherten Grenzen.

Das ist eine Grenze für die Speicherregeln von NexOS. Sie setzt keine ZFS-Reservation und schränkt andere Programme, SMB, Docker sowie manuelle Kopien außerhalb des Einsortierens nicht ein.
