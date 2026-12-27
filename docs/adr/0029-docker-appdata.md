# 0029 · Appdata für neue Container

## Speicherort

Unter Einstellungen → Docker → Appdata kann ein Administrator eine für Docker freigegebene NAS-Freigabe oder einen Unterordner wählen. Ein eigener Ordner wie Apps/Appdata erleichtert die Zuordnung. Ohne Auswahl bleiben die bisherigen Mount-Typen verfügbar. Ein Wechsel des Standards beeinflusst nur neue Einbindungen.

Im Assistenten wählt der Administrator für ein vom Image vorgegebenes Ziel den Typ Appdata oder ergänzt über „+ Appdata“ den Pfad im Container. Er richtet sich nach dem Image. Der Host-Pfad ergibt sich aus dem gespeicherten Ordner und dem Containernamen. Pro Neuinstallation ist ein automatisch angelegter Ordner möglich. Weitere Pfade lassen sich als gemeinsame Ordner, Host-Ordner oder Volumes einbinden.

Die Prüfung vor dem Download vergleicht den geplanten Pfad mit dem Standard. Nach dem Download prüft NexOS Rechte, Ports und Standard erneut und legt den Zielordner exklusiv an. Ein vorhandener Ordner erfordert eine ausdrückliche Auswahl als gemeinsamer Ordner. Danach ist die Einbindung ein gewöhnlicher NAS-Mount mit den Startregeln aus [Docker 4](0027-docker-unterordner.md). Beim Bearbeiten und Aktualisieren bleibt die konkrete Quelle erhalten. Vorlagen mit automatisch anzulegendem Ordner sind vorerst deaktiviert.

## Speicherprüfung

„Speicher prüfen“ liest die direkten Unterordner des aktuellen Standards. Die Summe regulärer Dateigrößen ist logisch. Hardlinks können mehrfach zählen, Kompression, Snapshots und ZFS-Blockbelegung sind nicht enthalten. Die Prüfung folgt keinen Symlinks oder weiteren Mounts. Sie begrenzt die oberste Ebene auf 1000 Einträge und den rekursiven Durchlauf auf 200000 Einträge, 40 Ebenen und vier Sekunden. Unvollständige Messungen werden gekennzeichnet.

Auch gestoppte Container, Sicherungskopien und überlappende Einbindungen zählen. Bei fehlender Docker-Auskunft ist die Zuordnung unbekannt. „Ohne Zuordnung“ bedeutet lediglich, dass kein passender Docker-Bind-Mount sichtbar war. Ein nach der Ordnererstellung fehlgeschlagener Start kann einen solchen Ordner hinterlassen. Es gibt keine automatische Löschung.

## Speicherzwecke und spätere Sicherung

| Zweck | Behandlung |
|---|---|
| Konfiguration | Appdata, bei der Sicherung einschließen |
| Datenbank | Separater konsistenter Export oder abgestimmter Stillstand |
| Cache | Wiederaufbaubare Daten getrennt halten und standardmäßig auslassen |
| Arbeitsdaten und Downloads | Laufende Aufträge und Wiederaufnahme separat planen |
| Medienbibliothek | Eigener Speicherort und eigener Sicherungsplan |

Diese Einteilung ist eine Vorgabe für spätere Sicherungen und NexMedia. 5.1 klassifiziert keine Dateien automatisch und migriert keine Daten. Das Image muss mit den NAS-Ordnerrechten arbeiten können. Die Hostprüfung garantiert keinen Zugriff für jede Container-UID.

[Desktop](../screenshots/docker-ui/appdata-breit.png) · [Mobil](../screenshots/docker-ui/appdata-schmal.png)
