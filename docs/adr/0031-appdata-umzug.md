# 0031 · Appdata eines Containers verschieben

## Umfang

Unter Einstellungen → Docker → Appdata → Speicher prüfen erscheint „Verschieben“ bei einem direkt unter dem Appdata-Standard liegenden Ordner mit genau einem gleichnamigen Container. Das Ziel ist ein vorhandener Elternordner einer Docker-Freigabe. Der Unterordner bekommt den Containernamen. Der serverweite Standard bleibt unverändert. Die Speicheranalyse des bisherigen Standards sieht nach dem Umzug den alten Ordner samt Sicherungscontainer. Die neue Einbindung steht in den Containerdetails.

Nur Administratoren können einen Umzug beauftragen. NexOS prüft den vollständigen Containerbezug, die schreibbare Einbindung, Startregeln, Zugriff durch andere Container einschließlich gestoppter Sicherungen, SMB- und NFS-Konfiguration, freien Platz und Namenskonflikte. Eine überlappende Einbindung oder eine konfigurierte SMB- oder NFS-Freigabe an Quelle oder Ziel sperrt den Umzug. Bei bestehenden Sicherungen ist die Zuordnung vorab zu klären. Der Zielpool aus 5.2 betrifft das Docker-Datenverzeichnis und wird hier nicht automatisch verwendet.

## Ablauf

1. Vorschau ohne Schreibvorgang mit Pfaden, Dateizahl, logischer Größe, freiem Platz und Betriebszustand. Beim Bestätigen geht der Auftrag in die globale Warteschlange.
2. Rechte und Konfiguration beim Ausführen erneut prüfen. Docker- und Speichersperre halten. Den Container nur anhalten, wenn er lief. Umfang nach dem Anhalten erneut bestimmen.
3. In einen neuen Ordner mit zufälliger Endung kopieren. Eigentümer, Gruppe, Unix-Rechte und Änderungszeiten erhalten. Dateibaum, Metadaten und SHA-256 durch erneutes Lesen von Quelle und Ziel prüfen. Zielordner ohne Überschreiben veröffentlichen.
4. Über den vorhandenen Containerwechsel die Einbindung mit demselben Image-Digest ersetzen. Laufende Container neu starten, gestoppte gestoppt lassen. Einbindung und Startzustand prüfen, bei vorhandenem Healthcheck maximal 90 Sekunden warten.
5. Scheitert der Wechsel, versucht NexOS den ursprünglichen Container wiederherzustellen. Ein gescheiterter Wiederanlauf wird als Fehler gemeldet. Die Quelle bleibt auch nach Erfolg samt gestopptem Sicherungscontainer erhalten. Die interne Docker-Schreibschicht wird beim Ersatz nicht übertragen. Weitere unveränderte Mounts bleiben gemeinsam genutzt.

## Grenzen

- Nur reguläre Dateien und Verzeichnisse. Keine Links, Spezialdateien, Sonderrechte, erweiterten Attribute oder verschachtelten Mounts. Bis zu 200.000 Einträge, 64 Ebenen und 2048 Byte je relativem Pfad. Freier Platz wird anhand der logischen Größen mit 1 MiB Reserve geprüft. Während des Kopierens kann der Platz trotzdem ausgehen.
- Der Auftrag meldet Phasen und Fortschritt über die Auftragsübersicht. Das Zeitlimit beträgt zwei Stunden. Kein manueller Abbruch und keine automatische Fortsetzung nach einem Absturz. Externe Schreiber und manuelle Docker-Eingriffe außerhalb von NexOS müssen währenddessen ruhen.
- Bei Fehlern kann eine Teilkopie mit der Endung `.partial-…` oder ein bereits geprüfter Zielordner verbleiben. Vor einem erneuten Versuch Pfade und tatsächlichen Containerzustand prüfen. Ein Stromausfall während des Wechsels kann eine manuelle Wiederherstellung erfordern. Der alte Datenstand enthält keine nach dem Wechsel neu geschriebenen Daten.

[Desktop](../screenshots/docker-ui/umzug-breit.png) · [Mobil](../screenshots/docker-ui/umzug-schmal.png)
