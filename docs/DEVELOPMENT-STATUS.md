# Entwicklungsstand

Stand 27. Dezember 2026. Zuletzt installiert und geprüft ist Docker 4, Version `0.2.2~organize4` aus Commit `3dad7ae` auf `nexos-dev`. Auf `main` liegen NAS 1–17, Docker 1–4 sowie die Planung für NexMedia und WireGuard. Die [Projektregeln](../AGENTS.md) sehen nach jeder abgeschlossenen Aufgabe einen direkten Push auf GitHub vor.

## Abgeschlossen

- NAS 1–17 einschließlich Dateimanager, Freigaben, Snapshot-Wiederherstellung und Hintergrundaufträgen.
- Docker 1–3 mit persönlicher Ansicht, Gruppensteuerung, Startregeln, Zeitplänen und Konfigurationstransfer.
- Docker 3 wurde mit isolierten Alpine-Containern geprüft. Die Installation ließ vorhandene Container und Autostartregeln unverändert.
- [Docker 4](adr/0027-docker-unterordner.md) ist über [PR #44](https://github.com/gerrit117/NexOS/pull/44) auf GitHub verfügbar. Go, 47 Webtests, Chromium mit simulierter API auf Desktop und Mobil sowie der Debian-Paketbau bestanden. GitHub CI für 3dad7ae erfolgreich.
- Praxistest auf nexos-dev mit temporärem ZFS-Pool und isoliertem Alpine-Container bestanden. Geprüft wurden Unterordner mit Umlaut und Leerzeichen, Symlinks, Schreibrechte, gleichzeitige Einbindungen mit und ohne Schreibschutz, Containerzuordnung und Startsperre bei ausgehängtem Pool. Die Testressourcen wurden entfernt.
- Vor der Installation wurden Datenbank und Konfiguration gesichert. Alle vier Pakete mit geprüften SHA-256-Summen installiert. Weboberfläche über HTTPS erreichbar, Ordner-API ohne Anmeldung gesperrt. Die bestehenden Container behielten Status, Startzeiten, Neustartzähler und Startregeln. Keine fehlgeschlagenen Systemdienste. Zwei ältere fehlgeschlagene Aufträge bestanden bereits vor dem Upgrade.

## Weiterarbeit

Docker 5 beginnt mit der zentralen Appdata-Konfiguration. Danach folgen Migration und Sicherungen. Siehe [Aufgaben](NAS-DOCKER.md) und [Roadmap](ROADMAP.md).

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.

## Roadmap

27.12.2026 · [WireGuard und DDNS](ROADMAP.md#wireguard-und-ddns) in Phase 5d um Schnellstart, erweiterte Einstellungen und beide Verkehrsrichtungen für Docker ergänzt. Phase 5a verweist auf die zentrale Datenbankverwaltung im Masterplan. Planung ohne Änderungen an Software oder Installation. Docker 5 bleibt der nächste Schritt.

## Projektübergreifende Planung

27.12.2026 · Chat 00 · [ADR 0028](adr/0028-nexmedia-identitaet.md) hält getrennte Projekte und gemeinsame Identität als erweiterbares Ziel fest. Einstiegsregeln aktualisiert und Verweise geprüft. Nur Dokumentation, keine Programmtests oder Installation. Docker 5 bleibt als Nächstes vorgesehen.

26.12.2026 · Chat 00 · [NexMedia-Bestandsaufnahme und Integrationsplan](integration/OVERVIEW.md) lokal angelegt. Paketstand und MediaManager-Image lesend bestätigt. Keine gemeinsame Laufzeitprüfung, Veröffentlichung oder Installation. Docker 5 bleibt der nächste Schritt. Vor dem Auftragsmodell in MediaManager Phase 2 die Zuordnung von Anfragen, Aufträgen und Medien abstimmen.
