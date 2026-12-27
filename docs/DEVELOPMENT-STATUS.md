# Entwicklungsstand

Stand 27. Dezember 2026. Zuletzt installiert und geprüft ist Docker 5.1, Version `0.2.2~organize5.1` auf `nexos-dev`. Auf `main` liegen NAS 1–17, Docker 1–5.1 sowie die Planung für NexMedia und WireGuard. Die [Projektregeln](../AGENTS.md) sehen nach jeder abgeschlossenen Aufgabe einen direkten Push auf GitHub vor.

## Abgeschlossen

- NAS 1–17 einschließlich Dateimanager, Freigaben, Snapshot-Wiederherstellung und Hintergrundaufträgen.
- Docker 1–3 mit persönlicher Ansicht, Gruppensteuerung, Startregeln, Zeitplänen und Konfigurationstransfer.
- Docker 3 wurde mit isolierten Alpine-Containern geprüft. Die Installation ließ vorhandene Container und Autostartregeln unverändert.
- [Docker 4](adr/0027-docker-unterordner.md) ist über [PR #44](https://github.com/gerrit117/NexOS/pull/44) auf GitHub verfügbar. Go, 47 Webtests, Chromium mit simulierter API auf Desktop und Mobil sowie der Debian-Paketbau bestanden. GitHub CI für 3dad7ae erfolgreich.
- Praxistest auf nexos-dev mit temporärem ZFS-Pool und isoliertem Alpine-Container bestanden. Geprüft wurden Unterordner mit Umlaut und Leerzeichen, Symlinks, Schreibrechte, gleichzeitige Einbindungen mit und ohne Schreibschutz, Containerzuordnung und Startsperre bei ausgehängtem Pool. Die Testressourcen wurden entfernt.
- Vor der Installation wurden Datenbank und Konfiguration gesichert. Alle vier Pakete mit geprüften SHA-256-Summen installiert. Weboberfläche über HTTPS erreichbar, Ordner-API ohne Anmeldung gesperrt. Die bestehenden Container behielten Status, Startzeiten, Neustartzähler und Startregeln. Keine fehlgeschlagenen Systemdienste. Zwei ältere fehlgeschlagene Aufträge bestanden bereits vor dem Upgrade.

### Docker 5.1 · 27. Dezember 2026

[Appdata](adr/0029-docker-appdata.md) in den Docker-Einstellungen und im Installationsassistenten. Serverweiter Standard optional, auf der VM noch keiner ausgewählt. Keine Migration. Speicherprüfung nur im gewählten Ordner, logische Dateigrößen, keine automatische Löschung. Schreibrechte hängen von der Container-UID ab.

- Linux-Build mit Go vet und Tests, 47 Webtests, Svelte-Prüfung, Browserablauf mit simulierter API auf Desktop und Mobil sowie Debian-Paketprüfung bestanden.
- Isolierter ZFS-Test mit Alpine ohne Netzwerk bestanden. Getestet wurden Ordnererstellung, Namenskonflikt, Schreibschutz, Verweise, Dateigröße, ungenutzter Ordner, Zuordnung bei laufendem und gestopptem Container und ausgehängter Pool. Testressourcen entfernt.
- Datenbank und Einstellungen vor dem Upgrade gesichert. Vier Pakete installiert. Prüfsummen, Dienstprogramme, Datenbank und HTTPS geprüft. Appdata ohne Anmeldung mit HTTP 401 gesperrt. Kein angemeldeter Durchlauf gegen die installierte WebUI. Bestehende Container und Auftragsstände unverändert.

## Weiterarbeit

Docker 5.2 behandelt das Docker-Datenverzeichnis und den Speicherverbrauch von Images, Containern, Volumes und Appdata. Danach folgen Migration und Sicherungen. Siehe [Aufgaben](NAS-DOCKER.md) und [Roadmap](ROADMAP.md).

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.

## Roadmap

27.12.2026 · [WireGuard und DDNS](ROADMAP.md#wireguard-und-ddns) in Phase 5d um Schnellstart, erweiterte Einstellungen und beide Verkehrsrichtungen für Docker ergänzt. Phase 5a verweist auf die zentrale Datenbankverwaltung im Masterplan. Planung ohne Änderungen an Software oder Installation. Zum damaligen Stand folgte Docker 5.

## Projektübergreifende Planung

27.12.2026 · Chat 00 · [ADR 0028](adr/0028-nexmedia-identitaet.md) hält getrennte Projekte und gemeinsame Identität als erweiterbares Ziel fest. Einstiegsregeln aktualisiert und Verweise geprüft. Nur Dokumentation, keine Programmtests oder Installation. Docker 5 bleibt als Nächstes vorgesehen.

26.12.2026 · Chat 00 · [NexMedia-Bestandsaufnahme und Integrationsplan](integration/OVERVIEW.md) lokal angelegt. Paketstand und MediaManager-Image lesend bestätigt. Keine gemeinsame Laufzeitprüfung, Veröffentlichung oder Installation. Zum damaligen Stand folgte Docker 5. Vor dem Auftragsmodell in MediaManager Phase 2 die Zuordnung von Anfragen, Aufträgen und Medien abstimmen.
