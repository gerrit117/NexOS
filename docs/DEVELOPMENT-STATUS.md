# Entwicklungsstand

Stand 26. Dezember 2026. Zuletzt installiert und geprüft ist Docker 3, Version `0.2.2~organize3` aus Commit `3ed3f2b` auf `nexos-dev`. Die Zusammenführung integriert die fehlende ADR 0009 und aktualisiert die Roadmap.

## Abgeschlossen

- NAS 1–17 einschließlich Dateimanager, Freigaben, Snapshot-Wiederherstellung und Hintergrundaufträgen.
- Docker 1–3 mit persönlicher Ansicht, Gruppensteuerung, Startregeln, Zeitplänen und Konfigurationstransfer.
- Docker 3 wurde mit isolierten Alpine-Containern geprüft. Die Installation ließ vorhandene Container und Autostartregeln unverändert.

## Weiterarbeit

Docker 4 verbindet gemeinsame Ordner mit dem Installationsassistenten. Unterordner auswählen und erstellen, Schreibzugriff gezielt erlauben, gesperrte Pfade prüfen und verwendende Container anzeigen. Danach folgen Appdata, Migration und Backups. Siehe [Aufgaben](NAS-DOCKER.md) und [Roadmap](ROADMAP.md).

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.
