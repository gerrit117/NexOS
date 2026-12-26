# Entwicklungsstand

Stand 26. Dezember 2026. Zuletzt installiert und geprüft ist Docker 3, Version `0.2.2~organize3` aus Commit `3ed3f2b` auf `nexos-dev`. GitHub main enthält NAS 1–17 und Docker 1–3 einschließlich ADR 0009 seit PR #43 (a2718ec).

## Abgeschlossen

- NAS 1–17 einschließlich Dateimanager, Freigaben, Snapshot-Wiederherstellung und Hintergrundaufträgen.
- Docker 1–3 mit persönlicher Ansicht, Gruppensteuerung, Startregeln, Zeitplänen und Konfigurationstransfer.
- Docker 3 wurde mit isolierten Alpine-Containern geprüft. Die Installation ließ vorhandene Container und Autostartregeln unverändert.

## Weiterarbeit

[Docker 4](adr/0027-docker-unterordner.md) liegt auf `feat/docker-nas-folders`. Vier Pakete der Version `0.2.2~organize4` auf nexos-dev gebaut und mit Prüfsummen geprüft. Go-Tests und 47 Webtests bestanden. Der Browserablauf mit simulierten API-Antworten bestand auf Desktop und Mobil. Die Praxisabnahme mit ZFS und isoliertem Container sowie die Installation stehen aus.

Danach folgt Docker 5 mit Appdata, Migration und Backups. Siehe [Aufgaben](NAS-DOCKER.md) und [Roadmap](ROADMAP.md).

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.
