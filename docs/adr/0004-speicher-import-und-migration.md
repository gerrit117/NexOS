# ADR 0004 – Speicher: Dateisysteme, Import und Migration

**Status:** Entwurf · 14. Dezember 2026 · Entscheidung durch den Nutzer (kein Dateisystemzwang, Import vor Migration)

## Ausgangslage

Der Masterplan lässt offen, ob das Root-System auf Btrfs oder ZFS läuft. Homelab-Nutzer sollen sich nicht auf ein Dateisystem festlegen müssen: ext4, XFS, Btrfs und ZFS sollen möglich sein. Vorhandene Pools, vor allem von Unraid, sollen sich übernehmen lassen. Der Docker-Speicherort soll frei wählbar sein, am besten auf einem schnellen NVMe-Datenträger.

Die Entscheidungen gelten allgemein für jedes Homelab mit vorhandenen Pools, nicht nur für ein System. Der folgende Befund ist eine **Fallstudie**: Er dient als Beleg und als realistischer Testfall.

### Fallstudie: Unraid-Server des Entwicklers (nur lesend geprüft, 14. Dezember 2026)

| Punkt | Befund |
|---|---|
| System | Unraid 7.3, Kernel 6.18, ZFS 2.4.4, Betrieb ohne Array |
| Pool `daten` | 8 Platten (je 10,9 TB), zwei `raidz1`-Gruppen zu je 4 Platten |
| Kapazität | Roh 87,3 TB. Nutzbar belegt 36,6 TB, frei 26,7 TB |
| Schichten | Pro Platte eine Partition, darauf LUKS2, darauf ZFS (`/dev/mapper/sdX1`) |
| LUKS | `aes-xts-plain64`, 512 Bit, `argon2id` mit 1 GiB Speicher und 4 Threads, ein Schlüsselplatz |
| ZFS | `encryption=off`, keine Unter-Datasets, `ashift=12`, `autotrim=on`, `compression=on`, `recordsize=128K`, `atime=off`, `xattr=sa`, `acltype=posix` |
| Pool-Merkmale | `encryption` und `raidz_expansion` sind aktiviert. Es gibt noch nicht aktivierte Merkmale, der Pool wurde nicht hochgestuft |
| Docker | Image-Datei (300 GB, Btrfs) auf dem NVMe-Pool `cache` |
| Zustand | `sdh` ausfallend (19.472 neu zugewiesene Sektoren, 40 ausstehende, Lesefehler). Ersatz ist unterwegs |

**Nicht geprüft:** Wie Unraid die Platten beim Start entsperrt (Passphrase oder Schlüsseldatei), und ob alle 8 Platten dieselbe Passphrase haben.

## Entscheidung

### 1. Zwei getrennte Ebenen

- **Systemdatenträger:** Das Dateisystem wird bei der Installation gewählt (ext4, XFS, Btrfs, ZFS). Der Masterplan schreibt keines mehr vor.
- **Datenvolumes:** Werden nach der Grundinstallation angelegt oder importiert, mit freier Wahl von ext4, XFS, Btrfs und ZFS.

### 2. Importfunktionen

1. **Allgemeiner Pool-Import:** Erkennt vorhandene ZFS-Pools (auch von Unraid), zeigt Aufbau und Zustand an und importiert sie. Ein Systemwechsel allein erfordert keinen erzwungenen Import. Bei möglicher Fremdnutzung stoppt der Assistent. Kein automatischer Zwangsimport. Siehe [OpenZFS zum Import](https://openzfs.github.io/openzfs-docs/man/master/8/zpool-import.8.html).
2. **Spezieller Unraid-Import (LUKS und ZFS):** Öffnet zuerst die LUKS-Schicht der Platten, danach folgt der Pool-Import. Die Geräte werden über die UUID angesprochen, nicht über `/dev/mapper/sdX1`.
3. **ZFS-eigene Verschlüsselung:** Ist ein Dataset verschlüsselt, lädt NexOS vor dem Einhängen den Schlüssel (`zfs load-key`).

### 3. Sicherheitsregeln beim Import

- **Nur lesen zuerst:** Die Vorschau zeigt nur nachweisbare Angaben. Nach ausdrücklicher Freigabe ist ein schreibgeschützter Prüfimport ohne automatisches Einhängen vorgesehen. Fehlerzähler werden angezeigt, sobald sie lesbar sind.
- **Kein `zpool upgrade` ohne ausdrückliche Zustimmung.** Unraid 7.0 kann einen mit neuerem ZFS hochgestuften Pool nicht mehr einhängen.
- **Schlechte Platten melden:** Meldet der Pool Lese- oder Prüfsummenfehler, zeigt der Import eine Meldung nach ADR 0003 an („Platte ersetzen, bevor du umbaust“).
- **Speicherbedarf:** Jedes Öffnen eines LUKS-Geräts mit `argon2id` braucht etwa 1 GiB RAM. NexOS öffnet die Platten nacheinander oder in kleinen Gruppen (Schlussfolgerung aus den Werten, noch nicht erprobt).
- **Geheimnisse:** Passphrase oder Schlüsseldatei werden nur im Arbeitsspeicher gehalten, nie protokolliert und nie in Aufträgen oder Meldungen gespeichert. Der Import läuft über den Hilfsdienst `nexos-broker`.
- **Protokoll:** Jeder Import und jedes Öffnen wird mit Benutzer und Zeit protokolliert.

### 4. Umstieg auf ZFS-eigene Verschlüsselung (Migration)

Ein typischer Wunsch beim Import eines LUKS-verschlüsselten Pools lautet: erst entschlüsseln oder die Verschlüsselung abschalten, dann ZFS-eigene Verschlüsselung aktivieren. Das geht nicht in einem Schritt:

- **LUKS lässt sich nicht im laufenden Betrieb entfernen.** Die Platten sind Block für Block verschlüsselt. Die Schicht verschwindet nur, wenn die Daten auf unverschlüsselte Platten geschrieben werden: durch Ersetzen der Platten nacheinander (je ein Resilver) oder durch Kopie auf einen neuen Pool.
- **ZFS-Verschlüsselung gilt nur für neue Datasets.** Bestehende Daten werden in ein verschlüsseltes Dataset kopiert (`zfs send | zfs receive` oder Dateikopie).
- **Auf demselben Pool reicht der Platz meist nicht.** Die Kopie in ein neues Dataset braucht so viel freien Platz, wie Daten belegt sind. NexOS prüft das vorab. Im Fallbeispiel sind 36,6 TB belegt und 26,7 TB frei, es passt also nicht. Eine schrittweise Verschiebung einzelner Ordner wäre möglich, aber fehleranfällig.
- **`raidz1` lässt sich nicht in `raidz2` umwandeln.** Die Gruppen lassen sich weder zusammenlegen noch entfernen. Die raidz-Erweiterung (ZFS 2.3 und neuer, hier 2.4.4) fügt einer Gruppe nur Platten hinzu. Ein Pool mit höherer Redundanz entsteht deshalb nur durch Neuaufbau mit Zwischenspeicher für rund 36,6 TB.

Darum **zwei Stufen**:

1. **Stufe 1: Import** (dieser ADR). Der Pool läuft unverändert weiter, LUKS bleibt.
2. **Stufe 2: geführter Migrationsassistent** (späterer ADR). Er prüft vorab: Zustand aller Platten (SMART, Fehlerzähler), Scrub in den letzten 30 Tagen, vorhandenes Backup, freier Platz im Ziel. Bei einer schlechten Platte oder fehlendem Backup bricht er mit Erklärung ab.

Vor Stufe 2 gilt für jeden Pool: erst schadhafte Platten ersetzen und einen sauberen Scrub abschließen, dann sichern, dann umbauen. Im Fallbeispiel betrifft das die Platte `sdh`.

### 5. Docker-Speicherort

Der Speicherort von Docker (Images, Container, Volumes) ist eine eigene Einstellung und zeigt auf ein beliebiges Datenvolume. Empfohlen wird ein schneller NVMe-Datenträger. Beim Wechsel zeigt NexOS an, was verschoben wird, und stoppt dafür die Container.

### Nachtrag: Pool `cache` (nur lesend geprüft, 15. Dezember 2026)

| Punkt | Befund |
|---|---|
| Dateisystem | Btrfs im Profil `single`: ein einzelner NVMe-Datenträger, keine Redundanz |
| Rolle | Schneller Datenträger für alles, was Geschwindigkeit braucht: VM-Platten, Datenbanken und alles rund um Docker. Beim Entwickler ist er zugleich der Boot- und Systemdatenträger |
| Inhalt | VM-Platten (darunter die Entwicklungs-VM von NexOS) und die Docker-Image-Datei |
| Folge | Fällt dieser Datenträger aus, sind VMs und Docker-Daten weg. Die Regel „erst sichern, dann umbauen“ gilt für diesen Pool genauso wie für `daten` |

Für NexOS folgt daraus die **Empfehlung**, den schnellen NVMe-Datenträger als System- und Installationsdatenträger zu nutzen und Datenbanken und Docker dorthin zu legen. Wie ein Nutzer seine Datenträger aufteilt, bleibt ihm überlassen.

Der Pool `daten` ist unverändert: zwei `raidz1`-Gruppen zu je 4 Platten, ZFS 2.4.4, `ashift=12`, `autotrim=on`, letzter Scrub am 28. November 2026 (43,0 MB repariert, keine Fehler). Die ausfallende Platte `sdh` ist am 15. Dezember 2026 noch eingebaut und läuft. Der Ersatz folgt.

## Verworfene Alternativen

- **Dateisystem fest vorschreiben (nur Btrfs oder nur ZFS):** Schließt Nutzer mit vorhandenen Pools oder Vorlieben aus.
- **Verschlüsselung beim Import automatisch umstellen:** Zu riskant bei einem Pool mit schlechter Platte und ohne Backup. Die Daten wären bei einem Fehler weg.
- **Alle 8 Platten zu einem einzelnen `raidz1`:** Nur eine Platte Redundanz bei 8 Platten mit je 11 TB. Ein Resilver dauert sehr lange, und ein zweiter Fehler währenddessen kostet den ganzen Pool.

## Folgen

- ZFS und LUKS kommen in Phase 4 („ZFS natif“, Masterplan). Der Unraid-Import ist dort die erste Auftragsart mit echter Arbeit.
- Der Hilfsdienst `nexos-broker` bekommt neue, eng begrenzte Befehle (Geräte lesen, LUKS öffnen, Pool importieren). Alle bleiben deny-by-default und serverseitig geprüft.
- Der Test braucht Testplatten mit LUKS und ZFS und läuft nicht gegen den produktiven Unraid.

## Offene Punkte

- Für Unraid sind Passphrase und Schlüsseldatei vorgesehen. Einzelheiten und Nachweise stehen in ADR 0010.
- Soll NexOS die ZFS-Merkmale beim Import anzeigen (aktiviert, aktiv, nicht aktiviert)?
- Welche Mindestprüfungen verlangt der Migrationsassistent in Stufe 2?
- Welches Dateisystem schlägt der Installer für den Systemdatenträger vor? Die Wahl ist frei (ext4, XFS, Btrfs, ZFS), aber ein Vorschlag als Standard fehlt noch.
- Die ausfallende Platte `sdh` im Pool `daten` ist noch eingebaut und läuft. Erst nach dem Ersatz und einem sauberen Scrub darf eine Migration beginnen.
