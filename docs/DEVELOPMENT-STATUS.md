# Entwicklungsstand

Stand 28. Dezember 2026. Zuletzt installiert und geprüft ist Docker 5.3a, Version `0.2.2~organize5.3a` auf `nexos-dev`. Auf `main` liegen NAS 1–17, Docker 1–5.3a sowie die Planung für NexMedia und WireGuard. Die [Projektregeln](../AGENTS.md) sehen nach jeder abgeschlossenen Aufgabe einen direkten Push auf GitHub vor.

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

### Docker 5.2 · 27. Dezember 2026

[Speicheranalyse und Zielpool](adr/0030-docker-speicher.md) unter Einstellungen → Docker. Der Zielpool ist nur eine Vormerkung. Auf nexos-dev wurde kein Ziel gesetzt und nichts migriert.

- Go vet, Go-Tests, 47 Webtests, Svelte-Prüfung, Chromium mit simulierter API (Desktop und Mobil), Paketbau und SHA-256-Prüfung bestanden.
- Zwei isolierte Alpine-Container mit einem gemeinsamen Volume. Die Analyse erfasste beide einschließlich des gestoppten Containers, danach einen und schließlich keinen Nutzer. Volume nur einmal gezählt. Testcontainer und Testvolume entfernt.
- Nach Sicherung der Konfiguration und Datenbank alle vier Pakete auf nexos-dev installiert. Die installierte Plugin-Schnittstelle lieferte Größen für drei Images, drei Container und zwölf Cache-Einträge. Keine Volumes. Dienstprogramme und Datenbank geprüft. WebUI erreichbar, beide neuen Endpunkte ohne Anmeldung gesperrt. Kein angemeldeter WebUI-Test am laufenden Server. Die Poolauswahl wurde mit Testdaten geprüft. Vorhandene Container, Startzeiten, Neustartregeln und Auftragsstände unverändert.

### Docker 5.3a · 27. Dezember 2026

[Einzelumzug](adr/0031-appdata-umzug.md) aus dem Appdata-Standard heraus. Nur direkt eingebundene, gleichnamige Einzelordner. Vorschau, Auftragsanzeige, SHA-256-Vergleich, Containerwechsel und Rückkehr bei Fehlern. Keine Links, Sonderdateien oder erweiterten Attribute. Kein manueller Abbruch oder automatischer Wiederanlauf nach einem Absturz.

- Go vet, Go-Tests, 47 Webtests, Svelte-Prüfung, Browserablauf mit simulierter API (Desktop und Mobil), Debian-Paketbau und SHA-256-Prüfung bestanden.
- Isolierte Nginx-Container ohne Netzwerk auf temporärem ZFS-Pool geprüft. Umzüge im selben Dataset und zwischen zwei Datasets bestanden. Laufender Container las die Kopie, gestoppter Container blieb gestoppt. Bei simuliertem Fehler der Startprüfung wurde das Original wieder gestartet. Zweiter Container an der Quelle sperrte die Vorschau. Testdaten und Testcontainer entfernt.
- Datenbank und Einstellungen gesichert, alle vier Pakete auf nexos-dev installiert. Dienste, HTTPS und Datenbank geprüft. Unangemeldeter POST ergab 401. Bestehende Container und Aufträge unverändert. Kein angemeldeter Durchlauf gegen die installierte WebUI und kein Umzug bestehender Nutzdaten.

### Erweiterungszentrum · 28. Dezember 2026

[PR #42](https://github.com/gerrit117/NexOS/pull/42#issuecomment-8142891769) ohne Merge geschlossen. Nach Prüfung des vollständigen Git-Archivs wurde `feat/plugin-core-ui` lokal und auf GitHub entfernt. Die drei Entwurfscommits bis `38507db` bleiben im Archiv und über den PR nachvollziehbar. Nur die Planung wurde geändert. Keine neue Installation.

## Weiterarbeit

Docker 5.3b bündelt mehrere Appdata-Ordner mit Abhängigkeitsprüfung und Wechsel des Standards. Danach folgen Docker-Datenverzeichnis einschließlich Prüfung separater containerd-Speicherorte (5.3c) und Sicherungen (5.4). Direkt danach folgt das [Erweiterungszentrum](ROADMAP.md#erweiterungszentrum) vor der zentralen Datenbankverwaltung (5a). Siehe [Aufgaben](NAS-DOCKER.md) und [Roadmap](ROADMAP.md).

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.

## Roadmap

27.12.2026 · [WireGuard und DDNS](ROADMAP.md#wireguard-und-ddns) in Phase 5d um Schnellstart, erweiterte Einstellungen und beide Verkehrsrichtungen für Docker ergänzt. Phase 5a verweist auf die zentrale Datenbankverwaltung im Masterplan. Planung ohne Änderungen an Software oder Installation. Zum damaligen Stand folgte Docker 5.

## Projektübergreifende Planung

27.12.2026 · Chat 00 · [ADR 0028](adr/0028-nexmedia-identitaet.md) hält getrennte Projekte und gemeinsame Identität als erweiterbares Ziel fest. Einstiegsregeln aktualisiert und Verweise geprüft. Nur Dokumentation, keine Programmtests oder Installation. Docker 5 bleibt als Nächstes vorgesehen.

26.12.2026 · Chat 00 · [NexMedia-Bestandsaufnahme und Integrationsplan](integration/OVERVIEW.md) lokal angelegt. Paketstand und MediaManager-Image lesend bestätigt. Keine gemeinsame Laufzeitprüfung, Veröffentlichung oder Installation. Zum damaligen Stand folgte Docker 5. Vor dem Auftragsmodell in MediaManager Phase 2 die Zuordnung von Anfragen, Aufträgen und Medien abstimmen.

### Migrationsplanung · 28. Dezember 2026

[Speicher 1–6 und Live-Installation](adr/0032-migrationsassistent.md) eingeordnet. Struktur des Unraid-Bootsticks lesend geprüft. Noch kein Importadapter oder Creator installiert. Docker 5.3a bleibt auf der VM.

### Docker 5.3b · 28. Dezember 2026

[Sammelumzug](adr/0033-appdata-sammelumzug.md) als Prüfstand für `0.2.2~organize5.3b`. Lokal 47 Webtests, Svelte-Prüfung, beide Web-Builds, Chromium mit simulierter API auf Desktop und Mobil sowie Store-Tests bestanden. API für Linux kompiliert. Geteilte Ordner und aktive Abhängigkeiten werden blockiert. Wiederaufnahme zwischen Ordnern mit erneuter Bestätigung. VM weiterhin 5.3a. Vor 5.3c stehen die Linux- und Praxisabnahme mit isolierten Ressourcen und die Installation aus.
