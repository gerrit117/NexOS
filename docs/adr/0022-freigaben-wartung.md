# 0022 · Speicherbelegung und Wartung der Freigaben

Stand nas16 · 22. Dezember 2026

## Umfang

Unter Speicher zeigt jedes verwaltete Dataset Belegung, verfügbaren Platz, Quota und Snapshot-Verbrauch. Bei Freigaben kommen die zugeordneten Container, SMB- und NFS-Regeln, SMB-Sitzungen sowie die logische Größe des Papierkorbs hinzu. Die Größe ist Teil der Belegung. Kompression, Hardlinks und Snapshots können die physische Größe verändern. Pro Abruf gilt ein gemeinsames Limit von 10.000 Einträgen und 64 Ordnerebenen. Bei unvollständiger Erfassung bleibt die Größe unbekannt. Die Erfassung folgt weder Symlinks noch anderen Mounts.

Die Wartung hängt die aktuell eingebundenen gemeinsamen Ordner eines registrierten Pools aus. Der Pool bleibt importiert. Andere Datasets können weiterhin eingehängt sein. Diese Aktion erlaubt keinen Ausbau der Laufwerke. Ein vollständiger Pool-Export einschließlich LUKS und Wiederimport bleibt separat zu planen.

## Ablauf

1. Der Broker prüft Poolname, GUID, Zustand und die Zuordnung der Freigaben zu den ZFS-Mounts. Die Vorschau nennt aktive Container, betroffene Dienste, SMB-Sitzungen und offene Dateien. NFS-Clients sind in der Vorschau nicht einzeln sichtbar.
2. SMB und NFS laufen jeweils als Dienst für den ganzen Server. Wenn sie Freigaben dieses Pools bedienen, betrifft die Unterbrechung auch ihre anderen Freigaben. NFS-Clients vorher trennen. Bei offenen SMB-Dateien, unbeendeten Übertragungen oder extern verwalteten aktiven Bind-Mounts blockiert die Freigabe. Die Web-API blockiert außerdem laufende oder wartende Dateiaktionen serverweit. Pausierte Transfers mit gespeichertem Zwischenstand blockieren Quelle und Ziel.
3. Der Administrator bestätigt den Poolnamen. Unter Container- und Speichersperre wird die Vorschau neu berechnet. Geänderte Ziele erfordern eine neue Vorschau. Die WebUI kann keine frei gewählten Dienstnamen, Pfade oder Container-IDs zum Stoppen übergeben.
4. Vor dem Anhalten speichert der Broker die aktiven Ziele in maintenance.json. Docker erhält 30 Sekunden Stoppfrist je Container. SMB wird unmittelbar vor dem Stopp erneut geprüft. Bei belegten Mounts gibt es kein erzwungenes Aushängen. Bei Fehlern versucht der Broker, die bisherige Belegung wiederherzustellen.
5. Beim Verbinden prüft NexOS Pool und Dataset-Identitäten sowie die gespeicherten Freigaben erneut. Nach dem Einhängen folgen die zuvor laufenden, weiterhin eingeschalteten Dienste und die vorgemerkten Container mit denselben IDs. Bei Teilfehlern bleiben ausstehende Starts gespeichert. Ein erneuter Versuch überspringt bereits bestätigte Starts.

Es gibt jeweils eine Wartung pro Server. Währenddessen bleibt das automatische Einhängen der betroffenen Ordner im regulären Startablauf aus. Externe Änderungen an Docker und direkte Zugriffe außerhalb von NexOS unterliegen den Anwendungssperren nicht.

## Prüfstand

Go-Tests prüfen die Zuordnung der Bind-Mounts, die Vorschau, die Grenzen der Papierkorbanalyse, gespeicherte Übertragungen und die Wiederaufnahme nach einem fehlgeschlagenen Containerstart. Playwright prüft bei 375 und 1320 Pixeln mit simulierten Antworten den gesperrten Dialog, das erneute Prüfen, Aushängen und Wiederverbinden.

[Belegung](../screenshots/storage/belegung-breit.png) · [Wartungsdialog](../screenshots/storage/wartung-schmal.png)

Die Abnahme auf nexos-dev mit zwei temporären ZFS-Datasets und einem eigenen Testcontainer ist bestanden. Eine veraltete Vorschau wurde abgewiesen. Ein absichtlich offener Dateideskriptor am zweiten Mount verhinderte das Aushängen. Der Broker stellte den ersten Mount und den Container wieder her. Nach dem Schließen waren Aushängen und Wiederverbinden erfolgreich, die Testdatei war aus dem Container lesbar. Testcontainer und Testpool wurden entfernt. Das Anhalten echter SMB- und NFS-Dienste und ein Neustart während der Wartung bleiben offen.
