# 0023 · Frühere Versionen im Dateimanager

Stand nas17 · 22. Dezember 2026

## Bedienung

Der Dateimanager öffnet „Frühere Versionen“ über die Werkzeugleiste oder das Kontextmenü. Die Auswahl beginnt beim neuesten Snapshot des eingebundenen Datasets. Beim Wechsel der Version bleibt der Ordnerpfad erhalten. Fehlt er, führt „Eine Ebene höher“ zum übergeordneten Ordner. Der Suchtext filtert den geöffneten Ordner. Auch Einträge, die heute am selben Pfad fehlen, sind auswählbar.

Die Gegenüberstellung zeigt Größe und Änderungszeit, bei Ordnern nur die Änderungszeit. Sie erkennt keine Umbenennung oder inhaltliche Gleichheit. Dateien bis 256 MiB lassen sich im Browser herunterladen. Für größere Daten steht die serverseitige Wiederherstellung zur Verfügung.

## Zugriff und Wiederherstellung

Die WebUI übermittelt die Snapshot-GUID und die ID der Freigabe. Der Broker prüft die Einhängung und Dataset-GUID und ermittelt den Snapshot-Namen aus ZFS. Pro Lesezugriff oder Kopierschritt öffnet er den Snapshot unter einem temporären Verzeichnis im geschützten Brokerbereich mit ro, nodev, nosuid und noexec. Nach dem Einhängen prüft er Kennung und Schreibschutz. Nach dem Zugriff hängt er die Ansicht aus. Die Begrenzung auf relative Pfade ohne Symlinks und fremde Mounts bleibt aktiv.

Die Wiederherstellung ist ein Hintergrundauftrag. Sie kann einzelne Dateien oder Teilbäume am ursprünglichen Ort oder in einer anderen eingebundenen Freigabe ablegen. Das Zielverzeichnis muss existieren. „Beide behalten“ ist voreingestellt. Zusammenführen verwendet die bestehenden Konfliktentscheidungen. Die Kopie übernimmt Inhalte mit den Rechten des NexOS-Dateidienstes. Ein vollständiger Rollback mit Metadaten, ACLs oder Besitzern ist nicht Teil dieses Vorgangs.

Optional erstellt der Broker bei der Vorbereitung einen Snapshot des gesamten Ziel-Datasets mit dem Präfix vor-restore-. Er bleibt auch nach Abbruch bestehen und wird von der Aufbewahrung für geplante Snapshots nicht automatisch gelöscht. Während einer pausierten Wiederherstellung muss die Quellversion verfügbar bleiben. Ein Abbruch kann die Teildatei unabhängig von der Quelle entfernen.

## Abnahme auf nexos-dev

Auf zwei neuen ZFS-Datasets wurden geänderte und gelöschte Dateien wiederhergestellt, ein Ordner in eine zweite Freigabe kopiert und bei einem erneuten Zusammenführen beide Versionen behalten. Der Sicherheits-Snapshot enthielt die vorherigen Dateiinhalte. Eine Datei mit 34 MiB wurde in drei Schritten über jeweils neu gestartete Testbroker bytegenau kopiert. Ein weiterer Auftrag wurde nach dem ersten Schritt abgebrochen. Die Teildatei verschwand. Fehlende Berechtigung, ungültige Snapshot-ID, Pfadausbruch und ein Schreibversuch auf einen Snapshot wurden abgewiesen.

Playwright prüft mit simulierten Antworten die Menüauswahl, den Versionswechsel, die Ordnernavigation, einen Download und die Zielwahl auf Desktop und Mobilgeräten. [Vergleich](../screenshots/files/versionen-breit.png) · [Zielwahl](../screenshots/files/version-ziel-schmal.png)
