# NexMedia · Gemeinsamer Einstieg

[Grundsätze und erweiterbare gemeinsame Identität](../adr/0028-nexmedia-identitaet.md) am 27.12.2026 bestätigt. **Umsetzung geplant.** Bestandsaufnahme vom 26.12.2026. Die Anwendungen laufen getrennt. Es gibt noch keine geprüfte Versionskombination für NexMedia. [Architektur und Schnittstellenentwurf](ARCHITECTURE.md) · [Abhängigkeiten und Abnahme](ROADMAP.md)

## Wer pflegt was?

| Chat | Schreibbereich und Verantwortung |
|---|---|
| 00 Gesamtprojekt | Diese drei Dokumente, Vergleich der Stände, gemeinsame Verträge, Kompatibilität, Systemtests. Änderungen in beiden Anwendungen nur im passenden Auftrag und nach Abstimmung der betroffenen Dateien. |
| 01 NexOS | System und Plugin-Kern, Speicher, Dienstbetrieb, Plattformrechte, Sicherungen und NexOS-Oberfläche. Pflegt [Status](../DEVELOPMENT-STATUS.md), [Roadmap](../ROADMAP.md) und [ADRs](../adr/). |
| 02 MediaManager | Anfragen, Auswahl, Aufträge, Import, Medienserver, Medienrechte und eigenständige Oberfläche. Pflegt im separaten öffentlichen Repository docs/DEVELOPMENT-STATUS.md und docs/ROADMAP.md sowie die öffentliche API-Dokumentation. |

Vor jedem Einstieg beide Git-Wurzeln, Branches, Remotes, Worktrees, laufende Chats und Änderungen prüfen. Bei Überschneidung anhalten und Nutzer fragen. Bei freier Arbeitskopie mit git pull --ff-only aktualisieren, beide Statusdateien und Roadmaps lesen, vor Schreibzugriff erneut prüfen. Ein aktiver Stand je Projekt, NexOS main und MediaManager master. Vorhandene Altbranches erhalten.

Bei Übergabe pro Änderung Datum, verantwortlichen Chat, beide Revisionen, Vertragsversion, Nachweis, Grenzen und nächsten Schritt eintragen. Projektstatus im selben lokalen Commit aktualisieren. Die dauerhafte Push-Freigabe gilt für NexOS. Für MediaManager den Push ausdrücklich freigeben lassen. Releases und Installationen separat freigeben. Öffentlich nur allgemeine Schnittstellen, synthetische Beispiele und eigene Testergebnisse dokumentieren. Private Betriebsdaten und interne Verweise bleiben draußen.

## Vergleich der Stände

| Ebene | NexOS | MediaManager |
|---|---|---|
| Git bei Aufnahme | origin/main a2718ec. Docker 4 aus 3dad7ae und Status 9b40d5d bereits auf origin/feat/docker-nas-folders. Lokales main per Fast-Forward auf 9b40d5d gebracht. | origin/master 09d8b4f, lokal 740ec14, fünf Commits voraus. Vier betreffen Dokumentation und Regeln, der letzte Schritt 1.1. |
| Installiert, lesend geprüft | Test-VM mit vier Debian-Paketen 0.2.2~organize4. Webdienst, Docker-Plugin und Broker-Socket aktiv. Zuordnung zu 3dad7ae gemäß Projektstatus, kein Binärvergleich. | Anwendung und PostgreSQL laut Docker gesund. Image-Labels 1.12.3-fork.18 und ce88f7f. Keine Prüfung von Datenbankinhalt oder tatsächlichem Schema. |
| Lokal getestet laut Fachstatus | Go, 47 Webtests, Chromium mit simulierter API, Paketbau. Docker-4-Praxistest isoliert mit ZFS und Alpine auf der Test-VM. | 255 Tests und 9 Untertests, Web-Build, 15 Warnungen. Neue Migration f10876d1b781 nur mit SQLite vorwärts und rückwärts geprüft. PostgreSQL- und vollständige Browserprüfung offen. |
| In Entwicklung | Phase 5, Docker 4 abgenommen. Docker 5 mit Appdata als Nächstes. | Phase 1, 1.1 implementiert und lokal geprüft. 1.2 als Nächstes. 1.1 weder veröffentlicht noch installiert. |

**Integration getestet** und **veröffentlicht** sind für NexMedia beide offen. Dieser Vergleich beruht auf Git, Quelltext und Betriebsmetadaten. Keine neuen Programmtests, Deployments oder Datenzugriffe. Ein gesunder Container belegt keinen erfolgreichen Medienimport.

## Was heute vorhanden ist

- NexOS läuft auf Debian. Go liefert die eingebettete Svelte-5-Oberfläche und die HTTP-API. [Server](../../internal/api/server.go), [Rechte](../../internal/rbac/) und [SQLite](../../internal/store/) verbinden Sitzungen, TOTP, Einzelrechte, Audit, Jobs, Meldungen, Plugin- und Docker-Zustand. Privilegierte Aktionen laufen über begrenzte Helfer. NAS 1–17 umfassen ZFS, Dateikonten, SMB/NFS, Dateimanager, Hintergrundtransfer und frühere Versionen. Hinzu kommen Monitoring, Routeranbindung und Docker mit Gruppen, Startregeln, Zeitplänen und NAS-Unterordnern.
- [Bau](../ENTWICKLUNG.md) auf der Linux-Test-VM über make test, make ui und make deb. Der [Makefile](../../Makefile) trennt Web, Broker, Docker-Plugin und Metapaket. Testsignatur der APT-Quelle und Restic-Sicherung sind vorhanden. Wiederherstellung einzelner Dateien aus Snapshots und vollständige Wiederherstellung eines Hosts sind verschiedene Abnahmen. Letztere ist laut [ADR 0008](../adr/0008-backup-und-wiederherstellung.md) offen. ISO und Hardware-Beta bleiben Phase 9.
- MediaManager ist ein eigenständiger AGPL-3.0-Fork mit Python 3.13, FastAPI, SQLAlchemy, PostgreSQL, Alembic und SvelteKit. Quellen relativ zur dortigen Wurzel. media_manager/main.py registriert unter /api/v1 unter anderem /requests, /tv, /movies, /library, /indexers und /torrent. auth/users.py unterstützt JWT, Cookies und optional OpenID. Admin und User, Einladungen, Kontingente und automatische Freigabe sind vorhanden.
- movies/models.py, tv/models.py, library_models.py und auth/request_policy.py trennen Medien, Dateien, Anfragen und Verbrauch. torrent/models.py hält auch NZB-Aufträge als Torrent mit UUID, hash, usenet, status und imported. Das ist noch keine dauerhafte, protokollübergreifende Warteschlange. Direkte Newznab-Suche, Prowlarr/Jackett, SABnzbd, qBittorrent, Transmission, Episodenüberwachung, Bestandsimport, Release-Regeln, E-Mail, Push und lesender Emby-Abgleich bestehen. Eigener NNTP-Downloader und Jellyfin-Abnahme stehen aus.
- Dockerfile.usenet baut die UI unter /web und übernimmt Backend und Migrationen. compose.managed.yaml sieht eine getrennte PostgreSQL-Instanz vor. mediamanager-startup.sh führt Alembic aus. Vor Upgrade isoliert mit PostgreSQL prüfen. Lokale Tests über pytest mit separater Konfiguration, Webprüfung über npm run check und npm run build. Docker-Integration und Browser gesondert ausführen. Upstream-Korrekturen einzeln übernehmen, der pauschale Austausch gefährdet den Anfrageablauf (docs/upstream-tracking.md und docs/usenet-edition.md).

## Abweichungen mit praktischen Folgen

1. Der nächste Schritt in der NexOS-README und der historische Stand vom 14.12. in der Roadmap sind überholt. Broker, Router und echte Kopieraufträge existieren. Maßgeblich sind der obere Arbeitsplan und [NAS und Docker](../NAS-DOCKER.md). Das alte Installationsbeispiel nennt drei Pakete, aktuell sind es vier.
2. Der MediaManager-Audit vom 26.12. beschreibt ce88f7f. Lokal prüft der Scheduler alle 30 Sekunden fällige Anfragen. request_schedule.py reserviert vor dem Netzwerkzugriff den Folgetermin und fängt Fehler je Anfrage ab. Ein Fehlschlag kann trotzdem bis zum regulären Termin warten (Film/Staffel 24 Stunden, Folge 15 Minuten). 1.2 braucht noch sichtbare Fehler, begrenzte Wiederholungen und manuelle Nachsuche. Kein garantierter Start binnen einer Minute unter Last.
3. Das Image trägt weiterhin dieselbe Standardversion. pyproject.toml nennt 0.1.0. Immer Revision und Migration mitführen. Die ältere Beschreibung migrationsfreier Releases gilt für 1.1 nicht. Die Übergabe der MediaManager-Roadmap wurde am 27.12. aktualisiert. Aktuell gelten drei Chats und zwei Repositories.
4. Die Integration ist fachlich durch NexOS 7 und MediaManager 6 vorgesehen. Die Formulierung „verschmelzen“ beschreibt die Bedienung. Datenbanken und Repositories bleiben getrennt. Der Identitätsanbieter ist offen.
