# 0035 · Manuelle Appdata-Sicherung

Docker 5.4a ergänzt die [Restic-Sicherung](0008-backup-und-wiederherstellung.md). Unter Einstellungen → Docker → Appdata → Speicher prüfen einen oder mehrere Ordner markieren und „Sichern“ wählen. Bis zu 32 unmittelbar unter dem Standard liegende Ordner mit jeweils einem gleichnamigen, verwalteten Container. Bei umgezogenen Ordnern zuerst den tatsächlichen Standard prüfen. Ohne zugeordneten Container, bei gemeinsamen Einbindungen, aktiven abhängigen Containern, SMB oder NFS kann die Sicherung nicht starten.

## Ablauf

1. Admin über HTTPS. Ein vorhandenes Archiv oder ein markiertes Ziel für ein neues Archiv explizit auswählen. Ein Ziel auf dem Systemlaufwerk wird gekennzeichnet. Kapazitätsprüfung mit logischer Größe, Reserve für Metadaten und 64 MiB Puffer. Änderungen an Quelle, Zuordnung, Betriebszustand oder Zielidentität erfordern eine neue Vorschau.
2. Hintergrundauftrag mit erneuter Rechteprüfung sowie Docker- und Speichersperre. Restic prüft den Zugang vor dem ersten Containerstopp. Das Passwort gilt für einen Lauf und gelangt über eine anonyme Pipe an den unprivilegierten Prozess unter nexos-web. Der Broker liest die freigegebenen Appdata-Ordner. Keine unverschlüsselte Zwischenkopie.
3. Pro Ordner einen zuvor laufenden Container anhalten, den Dateibaum in einen gemeinsamen Datenstrom schreiben und auch im Fehlerfall den Wiederanlauf versuchen. Gestoppte Container bleiben gestoppt. Externe Schreiber müssen ruhen. Kein gemeinsamer Zeitpunkt für mehrere Anwendungen und kein Datenbankexport. Kein manueller Abbruch während der Sicherung.
4. Der Auftrag liest den neuen Snapshot vollständig zurück und vergleicht seine SHA-256-Prüfsumme mit dem gesendeten Datenstrom. Erst dann erhält der Snapshot die Kennzeichnung nexos-appdata-v1. Ungeprüfte Einträge mit nexos-appdata-pending sind für die spätere Wiederherstellung gesperrt. Keine automatische Löschung.

## Format und Grenzen

Restic enthält /appdata.tar mit appdata/‹Containername› und manifest.json. Version 1 enthält Erstellungszeit in UTC, Quellfreigabe und Pfad, Betriebszustand, Image-Digest, Einbindungen und die von NexOS erfassten Einstellungen. Werte von Umgebungsvariablen sind ausgenommen. Dateien in Appdata können selbst Geheimnisse enthalten. Das Passwort wird zur Wiederherstellung benötigt.

Nur reguläre Dateien und Verzeichnisse mit UID, GID, Unix-Rechten und Änderungszeiten gemäß den [Prüfungen des Einzelumzugs](0031-appdata-umzug.md). Links, Sonderrechte, erweiterte Attribute und Unter-Mounts blockieren die Auswahl. Keine weiteren Volumes, externen Daten, Images oder internen Schreibschichten. Die Web-Wiederherstellung folgt in 5.4b.

[Desktop](../screenshots/docker-ui/backup-breit.png) · [Mobil](../screenshots/docker-ui/backup-schmal.png)
