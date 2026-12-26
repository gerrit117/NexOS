# ADR 0019 · Ordner zusammenführen

22. Dezember 2026 · nas12

## Auswahl im Dateimanager

Bei Ordnern bleibt „Beide behalten“ voreingestellt. „Zusammenführen“ verwendet vorhandene Zielordner einschließlich passender Unterordner. Bereits vorhandene zusätzliche Einträge am Ziel bleiben erhalten. Für gleichnamige reguläre Dateien gilt eine eigene Regel. Ein Konflikt zwischen Ordner und Datei stoppt den Auftrag. Symlinks werden nicht verfolgt.

| Auswahl | Verhalten |
|---|---|
| Nachfragen | Der Auftrag pausiert. In „Aufträge“ öffnet „Entscheiden“ den Vergleich. |
| Beide behalten | NexOS nummeriert die neue Datei. |
| Überspringen | Die vorhandene Datei bleibt unverändert. |
| Identische überspringen | NexOS vergleicht Größe und Inhalt in Blöcken. Bei Unterschieden bleiben beide Dateien erhalten. |
| Nur neuere übernehmen | Ersetzen nur bei einem späteren Änderungszeitpunkt der Quelle. |
| Ersetzen | Die Zieldatei wird nach Abschluss der Kopie ersetzt. |

Die beiden letzten Regeln gelten nur für Kopien. Die Zeitregel setzt passende Systemuhren voraus. Ein Inhaltsvergleich kann zusätzliche Lesezeit kosten.

## Entscheidung und Wiederaufnahme

Der Broker meldet einen Konflikt vor dem Anlegen der Teildatei. NexOS speichert die offene Frage in der privaten Auftragsanfrage. Das Warten belegt keinen Worker. Die Auftragsliste meldet nur den Entscheidungsbedarf. Für den Dialog mit Pfaden, Größen und Änderungszeiten prüft die API das erstellende Administratorkonto und HTTPS. Eine Antwort ist an Auftrag, Eintrag und beobachtete Dateiversionen gebunden. Bei Änderungen prüft der Broker die Situation erneut. Die Option für weitere Dateien gilt innerhalb desselben Auftrags. Mehrfachauswahl erzeugt pro oberstem Eintrag einen eigenen Auftrag.

## Verschieben

Beim Verschieben zwischen Freigaben können vorhandene Zielordner zusätzliche Einträge enthalten. Die Prüfung umfasst alle geplanten Quelldateien unter ihren tatsächlichen Zielnamen. Identische Dateien werden vor dem Abschluss ebenfalls verifiziert. Bei bewusst übersprungenen Dateien bleibt der gesamte Quellordner erhalten. Bereits kopierte Dateien bleiben im Ziel. Innerhalb derselben Freigabe verwendet Verschieben weiter das bisherige Umbenennen ohne Zusammenführung. Die Grenzen für parallele externe Änderungen aus [ADR 0018](0018-verschieben.md) gelten weiterhin.

## Prüfung

Automatisierte Tests prüfen verschachtelte Ordner, zusätzliche Zieldateien, Konfliktregeln, veränderte Dateien, mehrteilige Inhaltsvergleiche, Ablehnung von Symlinks, die Übernahme für weitere Dateien und die Behandlung der Quelle beim Verschieben. Ein API-Test prüft private Konfliktdaten, Wiederaufnahme nach Prozessende und veraltete Antworten. Playwright verwendet simulierte Freigaben für [Ordnerauswahl](../screenshots/files/zusammenfuehren-breit.png) und [Konfliktentscheidung](../screenshots/files/konflikt-schmal.png).

## ZFS-Abnahme mit nas14

Der isolierte Broker wurde auf nexos-dev mit zwei Datasets eines temporären Pools geprüft. Alle fünf Durchläufe waren erfolgreich. Getestet wurden die Rückfrage mit Ersetzen für weitere Konflikte, der Zeitvergleich, der Vergleich einer identischen 18-MiB-Datei und einer abweichenden gleich großen Datei, Verschieben mit übersprungenen Dateien sowie Verschieben mit nummerierten Zielnamen. Zusätzliche Zielinhalte blieben erhalten. Ein leerer Unterordner wurde jeweils mit übernommen.
