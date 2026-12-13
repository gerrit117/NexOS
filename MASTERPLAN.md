# NexOS – zusammengeführter Masterplan

**Status:** Zusammengeführter Entwurf / Diskussionsgrundlage · 13. Dezember 2026

Basis: hochgeladener NexOS-Masterplan vom 12. Dezember 2026 und die in diesem Projekt ausgearbeiteten Anforderungen. Die Zusammenführung ist eine Architektur- und Anforderungskonsolidierung, kein Implementierungsauftrag, kein abgeschlossener Code-Audit und keine Freigabe zur Migration. Neue verbindliche Anforderungen stammen aus den direkten Nutzerwünschen; neue Empfehlungen bleiben als Vorschlag gekennzeichnet.

## 1. Vision und verbindliche Ziele

NexOS ist eine selbst gehostete All-in-One-Serverplattform auf Linux-Basis. Sie vereint die einfache Bedienung von Unraid, die umfangreiche Containerverwaltung von Portainer, native ZFS-Verwaltung, eine Emby-ähnliche Medienplattform und eine zentrale KI-Infrastruktur nach dem Vorbild von OvertChat. Alle Funktionen sollen über eine konsistente moderne Oberfläche, eine dokumentierte API und echte mobile Apps erreichbar sein.

- Vollwertiger Linux-Host mit APT, SSH und administrativem Zugriff; keine abgeschottete Appliance.
- Ein lokales Benutzerkonto für alle freigegebenen Dienste; keine verpflichtenden Hersteller- oder Cloud-Konten.
- Native Integration vorhandener Open-Source-Technologien statt einer Sammlung eingebetteter fremder Weboberflächen.
- Modularer Code und isolierte Dienste, aber einheitliches Benutzererlebnis.
- Sicherheit, Updates, Wiederherstellung und Datenschutz sind Kernanforderungen, keine späteren Erweiterungen.
- Entwicklung zunächst auf einem separaten Dell-Testrechner; produktiven Unraid-Server nicht verändern.
- Arbeitsname NexOS; Namens-, Marken- und Domainprüfung steht aus.

**Verbindliches Integrationsprinzip:** Unsere Eigenentwicklung bündelt Verwaltung, WebUI, Automatisierung, Identität und Adapter. Vorhandene gepflegte Software erledigt Proxybetrieb, Zertifikate, Datenbankbetrieb, Virtualisierung und Container-Laufzeit. Insbesondere Nginx Proxy Manager und vorhandene Datenbank-Engines werden integriert, nicht neu entwickelt. Wenige gemeinsam genutzte Basisdienste statt einer Datenbankinstanz pro Anwendung; ein vollständiger Verzicht auf Container ist kein Ziel.

## 2. Linux-Unterbau

Vorgeschlagene Basis: Debian 13 Stable (amd64), minimal installiert, ohne Desktopumgebung. Standard-Debian-Kernel, systemd, APT/dpkg, UEFI/GRUB, SSH, nftables und AppArmor. Docker Engine und Compose als Containerbasis; KVM/QEMU als spätere Erweiterung.

Btrfs als Root-Dateisystem ist der vorläufige Vorschlag, OpenZFS für Datenpools. Root-on-ZFS ist eine separat zu prüfende Alternative: DKMS, Kernelkompatibilität, Secure Boot, Bootloader und Recovery müssen zuverlässig funktionieren. Keine eigene Kernelentwicklung ohne konkreten Bedarf.

NexOS-Komponenten als echte Debian-Pakete, beispielsweise `nexos-core`, `nexos-web`, `nexos-storage`, `nexos-docker`, `nexos-ai`, `nexos-media`, `nexos-backup`, `nexos-db`, `nexos-proxy`, `nexos-vm` und Metapaket `nexos`. Eigene signierte APT-Quelle. Installation auf bestehendem Debian zunächst bevorzugt; später reproduzierbare ISO mit Installer und Recovery-Modus.

Die NexOS-Pakete sollen zunächst unsere Adapter und Verwaltungssoftware enthalten. Abhängigkeiten möglichst aus gepflegten Paketquellen oder offiziellen Images beziehen. Die genannten Paketgrenzen sind ein Vorschlag; für die erste Version reichen wenige nachvollziehbare Pakete, bevor jedes Modul separat paketiert wird.

## 3. Architektur und Systemintegration

```text
WebUI / iOS / Android / Desktop / CLI / SDK / Linux-Integration
                         |
              Versionierte NexOS API
                         |
       Authentifizierung / RBAC / Audit / Events
                         |
 System | Storage | Docker | VM | Datenbanken | Backup | AI | Media | Proxy | Updates
                         |
        Eng begrenzte privilegierte Systemdienste
                         |
           Debian / systemd / ZFS / Docker
```

API-first: Jede reguläre UI-Funktion muss auch über die API verfügbar sein. Geschäftslogik liegt im Backend. REST/OpenAPI als Ausgangspunkt, SSE oder WebSocket für Live-Status, Logs und Agentenfortschritt. Hintergrundjobs mit persistenter Job-ID, Status, Abbruch, Wiederanlauf und Fehlerprotokoll. Idempotente Operationen, soweit möglich; Transaktionen bzw. kompensierende Aktionen für mehrstufige Vorgänge.

Zentraler Ereignisbus für Dienstfehler, Laufwerkszustände, Updates, Backups, Medienanfragen und Agenten. Gemeinsame Ressourcen-IDs und Schnittstellen. Module kommunizieren über definierte Verträge, nicht über direkte Änderungen fremder Datenbanken.

Privilegierte Operationen laufen über einen kleinen, überprüfbaren Systemdienst mit typisierten erlaubten Aktionen. Webserver und KI laufen nicht als Root. Kein pauschaler Docker-Socket-Zugriff für normale Benutzer oder Agenten. Docker-Verwaltung ist faktisch hochprivilegiert und entsprechend zu schützen.

**Entschieden (ADR 0001, 13.12.2026):** Kern in **Go**, Weboberfläche in **TypeScript mit Svelte**, interne Systemdatenbank **SQLite**. Die Weboberfläche wird in das Go-Programm eingebettet und von ihm ausgeliefert; auf dem Server läuft kein Node.js. Kein Zwang, sämtliche übernommenen Projekte in eine Sprache umzuschreiben. Details: `docs/adr/0001-technik-stack.md`.

Die Wahl einer internen Plattformdatenbank (z. B. PostgreSQL oder SQLite) ist unabhängig vom Funktionsbereich „verwaltete Anwendungsdatenbanken“. Dieser muss mehrere Datenbanken, Rollen und bei Bedarf mehrere unterstützte Engine-/Major-Versionen verwalten. Keine Pflicht, alle unterschiedlichen Anwendungsdatenbanken auf dieselbe Engine umzustellen.

## 4. Benutzer, Rollen und Berechtigungen

Zentrale lokale Identität für System, Medien und KI. Benutzer, Gruppen, Rollen und individuelle ressourcenbezogene Freigaben. Admin, Moderator und Benutzer sind Rollenvorlagen, keine starren Rollen. Deny-by-default; serverseitige Prüfung jeder Aktion und jedes Objekts.

| Funktion | Admin | Moderator | Benutzer |
|---|---|---|---|
| Medien streamen / anfragen | Freigabe | Freigabe | Freigabe |
| Anfragen genehmigen / Metadaten bearbeiten | Ja | Delegierbar | Nein |
| Bibliotheken verwalten / Medien löschen | Ja | Separat delegierbar | Nein |
| KI-Chat / Bildgenerierung / Agenten | Individuell | Individuell | Individuell |
| Container / Storage / Backups verwalten | Separat freigeben | Standardmäßig nein | Nein |
| Benutzer / Sicherheitsregeln verwalten | Separat freigeben | Standardmäßig nein | Nein |
| Root / Terminal | Besonders geschützt | Nein | Nein |

**Nutzervorgabe (13.12.2026):** Nur root/Admin hat von Anfang an alle Rechte. Der Admin vergibt Rechte einzeln an Benutzer oder macht sie direkt zum Admin. Die Bedienung ist einsteigerfreundlich; fortgeschrittene Funktionen erscheinen erst mit dem Schalter „Erweitert“ in den Profileinstellungen. Der Schalter ändert nur die Ansicht, nicht die Rechte. Unter der Oberfläche läuft kein kleiner Dienst mit root-Rechten; nur ein eng begrenzter privilegierter Helfer führt festgelegte Aktionen aus. Interne Abläufe müssen nicht in der Weboberfläche sichtbar sein. Entwurf: `docs/SICHERHEIT.md`.

Feingranulare Rechte pro Bibliothek, Modell, Provider, Agent, MCP-Tool, Workspace, Container und Systemaktion. KI-Budgets, Quotas, Rate Limits und Nutzungsstatistiken pro Benutzer. Lokale Konten, optional OIDC, Passkeys und TOTP; Geräte- und Sitzungsverwaltung, widerrufbare Tokens, sichere Passwort-Hashes, Wiederherstellungscodes. Dienstkonten mit minimalen Scopes. Kein automatischer Linux-Root-Zugang durch einen Web-Admin-Account.

## 5. UI, Apps und Main-Dashboard

Moderne, responsive, barrierearme Oberfläche mit konsistentem Designsystem, Dark/Light Mode, Live-Status, Suche, Filtern, Sortierung, kontextbezogenen Aktionen, Dialogen mit Vorschau, verständlichen Fehlern und Fortschrittsanzeige. Mobile Bedienung von Anfang an berücksichtigen.

Main: CPU, RAM, Temperaturen, Netzwerk, Speicher, Cache, aktive Dienste, Container, laufende Jobs, Streams, Agenten, letzte Backups und Updatezustand. Dedizierte Benachrichtigungszentrale mit Schweregrad, betroffener Ressource, Zeit, Diagnose, Handlungsempfehlung, Bestätigung und Verlauf. Kritische Laufwerksfehler besonders sichtbar; nicht bloß eine rote LED ohne Erklärung.

Gemeinsame Arbeitsbereiche: Übersicht, Medien, Dateien, Speicher, Datenbanken, Docker/Apps, VMs, KI, Netzwerk/Proxy, Nutzer und System. Unterkategorien bündeln App Store, Backup, Recovery, Sicherheit und Updates; Terminal und kontextbezogener KI-Copilot sind bereichsübergreifend erreichbar. Die vorhandenen Mockups „Cockpit“ und „Arbeitsbereiche“ sind die visuellen Ausgangspunkte, noch keine endgültige Layoutentscheidung. Benutzer sehen nur freigegebene Funktionen; ausgeblendete UI ersetzt keine Backend-Berechtigung.

Echte iOS- und Android-App mit Serveradresse, lokaler Anmeldung, sicherem Tokenspeicher, vollständiger Verwaltung entsprechend Rechten, Push/Benachrichtigungen, Medienwiedergabe, KI-Chat und Agenten. Desktop-App optional. Flutter/Dart als gemeinsame Codebasis oder native Swift (iOS) und Kotlin (Android) bleiben offene Entscheidungen. Push ohne externe Konten ist nicht dasselbe wie ohne externe Infrastruktur: APNs/FCM und datensparsame Alternativen prüfen. Kein Zwang zu einem NexOS-Cloud-Konto.

## 6. Docker und Community App Store

Funktionsumfang auf Niveau von Portainer, Bedienung ähnlich Unraid Community Applications. Docker Hub direkt durchsuchen, weitere OCI-Registries, private Registries und eigene Templates unterstützen. Image-Tags/Digests, Architektur, Beschreibung, Vertrauensstatus und Updateverfügbarkeit anzeigen.

- Container, Compose-Stacks, Images, Volumes, Netzwerke, Logs, Terminal, Ressourcenlimits, Healthchecks und Restart-Policies verwalten.
- Installationsassistent mit belegten Host-Ports, Bind-Adressen und Konfliktprüfung vor Start. Bei aktivierter automatischer Vergabe freie Alternativen zuweisen, tatsächliche Bindefehler/Race Conditions behandeln und die gewählte Zuordnung dauerhaft speichern. WebUI-Links und abhängige Proxy-Ziele mitführen. TCP/UDP und IPv4/IPv6 unterscheiden; laufende feste Portzuordnungen nicht still verändern. Für rein intern über Proxy erreichbare Dienste unnötige Host-Portfreigaben vermeiden.
- Persistente Pfade und Laufwerks-/Dataset-Zuordnungen, Cache- und Speicherpool-Auswahl, UID/GID, Quotas, Secrets und Umgebungsvariablen.
- Vorschau der Compose-Konfiguration, Abhängigkeiten, privilegierten Rechte, Mounts und Netzwerkfreigaben.
- Automatische Einrichtung von Monitoring, Backup, optional Reverse Proxy/TLS und Updateüberwachung.
- Templates versionieren, validieren und auf riskante Einstellungen prüfen. Docker Hub ist keine Sicherheitsgarantie; Images scannen und Herkunft dokumentieren.
- Containerupdates mit Healthcheck, Datenbackup und Rückkehr zur vorherigen Image-Version, soweit Datenmigrationen dies erlauben.

Portainer CE und Dockge als Referenz bzw. mögliche Codebasis prüfen. Docker Engine API und Compose direkt nutzen, wenn ein Fork mehr Wartungsaufwand als Nutzen bringt.

## 7. Native Storage- und ZFS-Verwaltung

OpenZFS als Kernfunktion auf dem Host, keine bloß eingebettete Fremdoberfläche. Pools, VDEVs, RAIDZ, Mirrors, Datasets, Zvols, Mountpoints, Quotas, Reservations, Kompression, Verschlüsselung, Schlüsselverwaltung, ARC/L2ARC, SLOG und Special VDEVs. Unterschiedliche Cache-Konzepte korrekt erklären; L2ARC und SLOG sind keine generischen Schreibcache-Pools. Optional separater schneller Appdata-Pool mit definierten Migrationsregeln.

Laufwerke über stabile IDs/WWN/Seriennummern identifizieren, nicht ausschließlich `/dev/sdX`. SMART- und NVMe-Health-Verlauf, Temperatur, Fehlerzähler, Poolzustand, Scrubs, Resilver-Fortschritt und verständliche Warnungen. Geführter Laufwerkswechsel mit eindeutiger Identifikation und Bestätigung. Keine destruktiven Aktionen ohne explizite Freigabe und Vorprüfung.

Snapshots planen, auflisten, durchsuchen, klonen, einzelne Dateien wiederherstellen und Rollbacks über UI ausführen. Rollback-Vorschau mit betroffenen Daten, abhängigen Snapshots/Clones, laufenden Diensten und möglichen Datenverlusten. Replikation per ZFS send/receive zu anderen Servern. Verschlüsselte Replikation und Schlüssel-Recovery prüfen. Snapshots sind kein Ersatz für unabhängige Backups.

SMB/NFS-Freigaben, ACLs und Dateimanager integrieren. TrueNAS-Code und OpenZFS-Schnittstellen als Referenz prüfen; keine unkritische Übernahme von distributionsspezifischer Middleware.

## 8. Backup und One-Click-Recovery

Regelmäßige Sicherung auf lokale und externe Ziele, insbesondere andere eigene Server. Restic/BorgBackup und ZFS-Replikation als Kandidaten. Verschlüsselte, inkrementelle, versionierte Backups mit Aufbewahrungsregeln, Integritätsprüfungen, Benachrichtigungen und Wiederherstellungstests. Schutz gegen Löschen durch kompromittierte Quellsysteme, getrennte Backup-Zugangsdaten und möglichst unveränderbare Kopien.

Sicherungsumfang: Host-Konfiguration, Paketliste und Paketversionen, Boot-/EFI-Konfiguration, Benutzer und Rechte, Datenbanken, Secrets mit gesicherter Schlüsselwiederherstellung, Containerdefinitionen und Appdata, Medienmetadaten und Wiedergabestände, KI-Konfiguration und Chats sowie ausgewählte Nutzdaten. Konsistente Datenbankbackups und anwendungsspezifische Hooks.

Recovery: einzelne Datei, Dataset, Container, Anwendung oder vollständiges System auf Ersatzhardware wiederherstellen. Assistent mit Zielprüfung, Vorschau, Bestätigung und Fortschritt. Bootfähiges Recovery-Medium für nicht startende Hosts. Systemrollback und Datenrollback getrennt behandeln; vor Updates Wiederherstellungspunkte. RPO/RTO definieren und echte Restore-Tests durchführen. One-Click bedeutet geführter Ablauf, nicht garantiert sofortige Wiederherstellung.

## 9. NexAI – zentrale KI-Plattform

OvertChat als möglicher Fork: https://github.com/yoloyash/overtchat. Repository, aktuelle Lizenz, Architektur, Apps und Agentenanbindung vor Übernahme lokal prüfen. Keine Clean-Room-Neuentwicklung bei tatsächlich permissiv lizenziertem Code nötig; Lizenzhinweise und Drittanbieterpflichten erhalten.

Zentraler AI-Tab mit Providerverwaltung, API-Keys, Modellkatalog, automatischer/manueller Modellerkennung, Modellfreigaben und Kostenkontrolle. OpenRouter, RouterHub, Wiro, Ollama und beliebige OpenAI-kompatible oder eigene Endpunkte. API-Schlüssel verschlüsselt auf dem Server, niemals an normale Clients ausliefern.

Flexible Adapter: eigene Header, Authentifizierung, Request-Templates, zusätzliche Parameter und Response-Mappings; getrennte Chat-, Bild-, Audio- und Video-Endpunkte. Seeds, Bildanzahl, Auflösung, Bildbearbeitung, Reasoning-Effort und modellspezifische Optionen. Streaming, Markdown, Codeblöcke, Chatverzweigungen, Modellwechsel, Favoriten, Systemprompts, Dokumentenupload (PDF/Office/Text/Bilder), serverseitige Extraktion, RAG, Memory, STT/TTS und Sprachmodus. Keine Herstellerregistrierung als Voraussetzung für Uploads.

Agent Builder: Modelle, Systemprompts, Skills, MCP-Server (lokal/remote), Tools, Memory, Workspaces, Zeitpläne und Budgets. Serverseitige persistente Ausführung unabhängig vom Client; Aufgaben am Handy starten und am PC fortsetzen. Coding-Agenten via OpenCode, Codex, Claude Code und weitere austauschbare Engines. Multi-Agenten-Workflows, Delegation, Review-Agenten und KI-gegen-KI-Gespräche als Erweiterung.

Systemagenten erhalten strukturierte Ereignisse aus Monitoring und Security, analysieren Logs, erklären Probleme und schlagen Maßnahmen vor. Deterministische Überwachung bleibt maßgeblich; KI ist nicht alleiniger Sicherheitsmechanismus. Read-only als Standard, explizite Freigaben für Änderungen, begrenzte Tool-Scopes, Sandbox, Netzwerk-/Dateizugriffskontrolle, Audit und Not-Aus. Keine freien Root-Shells. Prompt-Injection aus Logs, Dokumenten und Webseiten als untrusted input behandeln. Externe Modellanbieter dürfen nur freigegebene Daten erhalten.

Öffentliche versionierte NexOS-API, SDK, CLI und optional OpenAI-kompatibles Gateway. Später Linux-Systemdienst/Host Connector für Desktop-Assistent, Dateimanager, Terminal, markierten Text, Sprachassistent und Systemdiagnose mit lokalen Freigaben.

## 10. NexMedia – integrierte Medienplattform

**Zwei ergänzende Aufgabenbereiche:** Der eigene MediaManager-Fork (https://github.com/gerrit117/MediaManager) ist die zu prüfende Grundlage für Organisation, Downloads, Importe, Qualitäts-/Sprachregeln, Anfragen und Fehlfolgensuche. Jellyfin ist der zu prüfende Kandidat für Wiedergabe, Transcoding, Streaming und Client-Anbindung. Jellyfin ersetzt den MediaManager-Fork nicht pauschal. Die gemeinsame WebUI kann beide Backends über ihre Adapter bedienen.

Der Fork enthält eigene Funktionen, die bei einem unkontrollierten Austausch gegen Upstream verlorengehen könnten. Geprüfter Ausgangsstand: `ce88f7f54786af9351225612671a29eaa1553a47`. Unter anderem müssen Medienanfragen, Newznab/SABnzbd, Sprachregeln, Ausschluss von Dolby Vision ohne HDR-Rückfallebene und die Erkennung neuer Dateien in katalogisierten Serienordnern erhalten bleiben. Vor Wiederverwendung echte Module, APIs, Tests, Lizenz und Datenbankannahmen prüfen. API-, Scheduler- und Worker-Initialisierung sauber trennen; keine mehrfach gestarteten Importjobs durch mehrere API-Prozesse.

**Ein Dateibestand braucht eine Schreibzuständigkeit:** Für Import, Umbenennung, Ersetzung und Löschen je eine verantwortliche Komponente bestimmen. Sonarr, Radarr, MediaManager und Medienserver dürfen nicht unabhängig denselben Bestand reorganisieren. Stabile Medien-IDs, explizite Verzeichniszuordnung, Pfadübersetzung, idempotente Jobs und regelmäßiger Abgleich gehören zum Plattformvertrag. Bestand, laufender Download, kommende Folge und unklare Zuordnung bleiben unterschiedliche Zustände.

Emby-ähnlicher Funktionsumfang und Bedienkomfort, aber kein aktueller proprietärer Emby-Server als Quellcodebasis. Jellyfin als weiterentwickelter Fork des früher offenen Emby-Codes ist der bevorzugte Kandidat. Server-Quellcode: https://github.com/jellyfin/jellyfin; Web: https://github.com/jellyfin/jellyfin-web; Android und Swiftfin als mögliche Client-Referenzen. GPL-Pflichten und konkrete Versionslizenzen prüfen.

Eigener isolierter nativer Medien-Systemdienst, beispielsweise `nexos-media.service`, mit NexOS-Frontend und zentraler Authentifizierung. Keine Emby Connect-Konten, keine verpflichtenden externen Benutzerkonten. Medienzugriff nur über eigenen Server; externe Metadatenquellen optional und transparent.

- Filme, Serien, Musik und weitere Bibliotheken, Suche, Filter, Sammlungen, Favoriten, Wiedergabeverlauf, Fortsetzen und Benutzerprofile.
- Direct Play, Direct Stream, FFmpeg-Transcoding, Hardwarebeschleunigung, Untertitel, Audio-/Qualitätswahl, Remote-Streaming und Sitzungsverwaltung.
- Automatische Metadaten, Poster, Identifikation, manuelle Korrektur, Dateisortierung, Umbenennung und Duplikaterkennung mit Vorschau.
- Medienanfragen nach Seerr-Vorbild: Benutzer fragen an, Moderatoren/Admins genehmigen oder lehnen ab, Status und Benachrichtigungen; optional rechtmäßige Beschaffungs-/Import-Workflows.
- Den eigenen MediaManager-Fork als vorhandene Grundlage prüfen; Radarr/Sonarr als ergänzende Referenzen oder zeitweilige Adapter, nicht als zusätzliche unkoordinierte Datei-Verwalter einsetzen.
- Bibliotheks- und Inhaltsfreigaben, Alters-/Inhaltsfilter, Streaminglimits, getrennte Rechte für Metadaten, Anfragen, Löschung und Administration.
- Native Integration mit ZFS, Backup, Monitoring, Benutzerverwaltung und optional KI-Suche/Empfehlungen.

Kompatibilität mit Jellyfin-Clients und möglichst aktuellen Emby-Clients ist ein Ziel, keine bestätigte Eigenschaft. API-, Auth-, Discovery- und Playback-Kompatibilität mit konkreten Clientversionen testen; kein Umgehen proprietärer Lizenzprüfungen. Eigene Clients sind der verlässliche langfristige Weg.

## 11. Netzwerk und Sicherheit

**Nginx Proxy Manager ist für den Reverse-Proxy-/Zertifikatsbereich vorgesehen.** Unsere WebUI bedient NPM über einen zu prüfenden, versionierten Adapter. Nginx-Konfigurationsgenerierung und vorhandene Zertifikatsmechanismen verbleiben bei NPM. Caddy ist keine stillschweigende Ersatzentscheidung. Falls technische Grenzen einen Wechsel sinnvoll erscheinen lassen, ist das eine separat zu begründende Produktentscheidung.

Proxy-Hosts, Domains, Ziele, WebSockets, Zugriffswege, Zertifikatsanforderung und automatische Verlängerung einschließlich DNS-01 sollen in derselben Oberfläche erreichbar sein. Vorhandene NPM-Konfiguration und Zertifikate übernehmen, ohne Zugangsdaten offenzulegen. Öffentliche oder interne Schnittstellen, Versionsabhängigkeiten und Fehlerbehandlung nachweisen; keine direkten Änderungen an NPMs Datenbank oder generierten Nginx-Dateien. Ein optionaler NPM-Expertenzugang benötigt einen Abgleich zurück zur zentralen Ansicht.

**VPN: WireGuard, vom Host getrennt betrachtet.** Der VPN-Zugang ist Teil des Produkts, nicht der Host-Konfiguration. Solange die Test-VM auf dem Unraid-Host läuft, nutzt sie den vorhandenen Host-Tunnel; eine eigene WireGuard-Instanz im Gast würde denselben WAN-Port belegen. Im Zielbetrieb verwaltet NexOS WireGuard selbst: Peers, Schlüssel, Widerruf, Split-Tunnel/Full-Tunnel, erlaubte Netze und Nutzerzuordnung über die zentrale Identität. Kein Cloud-Konto und kein Tailscale als Voraussetzung.

**DDNS als eigener, über die UI konfigurierbarer Dienst.** Ziel ist ein eigener Dynamischer-DNS-Dienst mit Provider-Adapaptern (mindestens Cloudflare und IONOS), konfigurierbar über die WebUI: Zonen-/Record-Auswahl, Aktualisierungsintervall, Erkennung der öffentlichen IPv4/IPv6, Statusanzeige, Fehlerprotokoll und Historie. Keine Übernahme der Host-eigenen DDNS-Konfiguration; Testbetrieb ausschließlich auf einem eigenen Test-Record.

**FRITZ!Box-Integration über TR-064.** Anzeige und Steuerung routerrelevanter Zustände über das TR-064-SOAP-Protokoll (Port 49000, HTTP-Digest-Authentifizierung, FRITZ!Box-Benutzer mit minimalen Rechten). Lesend: Geräte-/Hostliste, DHCP-Leases, WAN-Status und -IP, Traffic-Zähler, Portfreigaben, WLAN-Status, Geräte- und Firmwareinformationen, Ereignisprotokoll. Schreibend nur nach ausdrücklicher Freigabe und nur für dokumentierte Aktionen; TR-064 ist kein vollständiger Ersatz für die Weboberfläche und nicht jede Firmware-Version stellt jeden Dienst bereit. Zugangsdaten verschlüsselt auf dem Server, analog zu den KI-Provider-Keys. Die Integration ist zugleich das Referenzbeispiel für das Adapterprinzip: harmlos, lesend, ohne Root-Rechte und ohne Einfluss auf den produktiven Unraid-Server.

Netzwerkschnittstellen, VLANs, DNS, Firewall, VPN, Reverse Proxy, TLS und Zertifikate zentral verwalten. Verwaltungsoberfläche standardmäßig nicht öffentlich exponieren; Remotezugriff bevorzugt über VPN oder bewusst abgesicherte Endpunkte. Medien-/KI-Benutzerzugriff von administrativen Schnittstellen trennen. Schutz vor CSRF, XSS, SSRF, Injection, IDOR, Brute Force, unsicheren Uploads und Path Traversal. Sichere Defaults, minimale Dienstrechte, AppArmor, getrennte Service-Identitäten, Secret-Rotation, verschlüsselte Verbindungen und manipulationsgeschützte Audit-Logs.

Threat Model und Sicherheitsanforderungen vor Implementierung; regelmäßige Abhängigkeits-, Container- und Code-Scans, SBOM, reproduzierbare Builds soweit möglich, signierte Artefakte, Sicherheitskontakt und Patch-Prozess. Keine Behauptung absoluter Sicherheit; Sicherheitsmaßnahmen müssen getestet und dauerhaft gepflegt werden.

## 12. Updates, GitHub und zentrale Release-Infrastruktur

Drei getrennte Ebenen: Debian/APT, NexOS-Systempakete und Drittanbieter/Container. APT-Sicherheitsupdates regelmäßig automatisch prüfen und nach konfigurierter Policy installieren. systemd-Timer als bevorzugte Alternative zu Cron, mit UI-Zeitplan, Logs, Fehlerstatus und Reboot-Hinweisen. Kein unkontrolliertes Dist-Upgrade.

GitHub Actions baut aus Main regelmäßig Nightly-Artefakte, führt Tests und Sicherheitsprüfungen durch und veröffentlicht signierte Pakete auf zentralem Updateserver/APT-Repository. Stable/Beta/Nightly-Kanäle; Stable nur nach Freigabe. Kein ungeprüfter Git-Pull auf produktiven Hosts. Signaturprüfung, Schlüsselrotation, Versionierung, Schutz vor Downgrade/Manipulation, Updatehistorie, Wartungsfenster, Vorabbackup, Healthchecks und getestete Rollbacks. ZFS/DKMS und Kernelupdates gemeinsam testen. Datenbankmigrationen auf Rückwärtskompatibilität prüfen.

Drittanbieterupdates sind zwingend: Renovate/Dependabot, Trivy/Grype, Upstream-Sicherheitsmeldungen, Patch-SLA, regelmäßige Fork-Synchronisierung und Regressionstests. App-Builds separat signieren und verteilen; iOS-/Android-Plattformregeln beachten.

## 13. Open-Source-Strategie

Keine pauschale Verschmelzung aller Repositories. Pro Komponente entscheiden: Bibliothek direkt übernehmen, Fork pflegen oder eigenständigen nativen Hintergrunddienst über NexOS-API integrieren. Einheitliches Frontend und gemeinsame Berechtigungen sind unabhängig davon Pflicht.

| Kandidat | Zweck |
|---|---|
| Debian / systemd / Cockpit | Host und Systemverwaltung |
| OpenZFS / TrueNAS / smartmontools / Scrutiny | Storage und Laufwerksdiagnose |
| Docker Engine / Compose / Portainer CE / Dockge | Container und Stacks |
| OvertChat / OpenCode | KI und Coding-Agenten |
| Eigener MediaManager-Fork | Vorhandene Organisation, Downloads, Importe, Anfragen und Medienregeln |
| Jellyfin / FFmpeg | Wiedergabe, Transcoding, Streaming und Medienserver-Clients |
| Seerr / Sonarr / Radarr | Referenzen und gezielt benötigte Adapter |
| Restic / BorgBackup | Backup |
| Beszel / Prometheus / Uptime Kuma | Monitoring |
| Authentik / OIDC | Identität und SSO |
| Nginx Proxy Manager / nftables / AppArmor | Vorgesehener Proxy/Zertifikatsdienst sowie Netzwerk und Sicherheit |
| PostgreSQL / MariaDB | Gemeinsame verwaltete Anwendungsdatenbank-Instanzen |
| KVM / QEMU / libvirt | Virtuelle Maschinen und deren Verwaltung |
| Trivy / Grype / Renovate | Supply-Chain-Sicherheit |
| WireGuard | VPN-Zugang, Teil des Produkts |
| FRITZ!Box TR-064 (SOAP) | Router-Integration: Hosts, WAN, Portfreigaben |

Alle sind Kandidaten, keine bereits geprüften Abhängigkeiten. Für jede Übernahme Repository, Commit, Lizenz/SPDX, Copyright, Modifikationen, Abhängigkeiten, SBOM und Upstream-Patchstrategie dokumentieren. MIT/Apache/GPL/AGPL und Enterprise-Abgrenzungen prüfen. GPL/AGPL-Pflichten bei Weitergabe bzw. Netzwerkbetrieb beachten; getrennte Dienste können Kopplung reduzieren, sind aber keine automatische Lizenzfreistellung. Markenrechte separat prüfen. Aktuellen Emby-Code nicht ohne entsprechende Rechte übernehmen.

## 14. Entwicklungsplattform und KI-gestützte Umsetzung

Geräteübergreifende Entwicklungsumgebung nach OvertChat-Vorbild, nicht exklusiv an Codex oder Claude gebunden. Zentraler Server mit persistenten Sitzungen, Modellwahl und Agenten; Zugriff über iPhone, Mac/PC und Browser. OpenCode als flexible Engine, Codex/Claude Code optional für Implementierung, Architektur, Reviews und Tests. Rollen nicht fest an Anbieter koppeln.

GitHub als Source of Truth, getrennte Branches/Worktrees pro Agent, Pull Requests, CI, verpflichtende Tests und menschliche Freigabe kritischer Änderungen. Agenten dürfen keine produktiven Secrets oder unbeschränkten Root-Zugriff erhalten. Test-VMs und Dell-Hardware für Integration; destruktive Storage-Tests ausschließlich auf ausdrücklich freigegebenen Testlaufwerken. Kostenlimits und nachvollziehbare Agentenlogs.

```text
NexOS/
  MASTERPLAN.md
  ARCHITECTURE.md
  SECURITY.md
  ROADMAP.md
  AGENTS.md
  CONTRIBUTING.md
  docs/adr/
  core/ web/ mobile/ sdk/
  storage/ containers/ vms/ databases/ backup/ media/ ai/ network/ proxy/ updates/
  installer/ packaging/ tests/ third_party/
  .github/workflows/
```

AGENTS.md definiert Architekturregeln, Testpflichten, Sicherheitsgrenzen, Dokumentation und Änderungsprozess. ADRs dokumentieren Entscheidungen. Vor einem Fork vollständige lokale Bestandsaufnahme, Lizenzprüfung und reproduzierbaren Testbuild durchführen; Upstream-Remote erhalten.

## 15. Roadmap und Abnahmekriterien

| Phase | Ergebnis / Abnahme |
|---|---|
| 0 | Dell: Debian Minimal, SSH, Git, Testlaufwerke, reproduzierbares Setup; Entwicklungsagenten remote erreichbar |
| 1 | Core-API, Auth/RBAC, Audit, Jobs, Events; negative Berechtigungstests bestanden |
| 2 | Responsive Main-UI, Live-Monitoring, Warnungen und Benachrichtigungen |
| 2b | FRITZ!Box-Integration über TR-064: Hostliste, WAN-Status, Traffic, Portfreigaben; lesend, mit minimalen Rechten als erste vollständige Adapterstrecke |
| 3 | Signierte Pakete, APT-Timer, CI/CD, Backup und getesteter Host-Restore |
| 4 | Native ZFS-Verwaltung, SMART, Snapshots, geführter Rollback und Replikation auf Testdaten |
| 5 | Docker/Compose und Docker-Hub-App-Store mit Portprüfung, Pfadzuordnung, Backup und Updates |
| 5a | Zentrale DB-Verwaltung: vorhandene Instanz nutzen, DB/Rolle anlegen, Export und echte Wiederherstellung testen |
| 5b | NPM integrieren: Route zu einer Testanwendung, Zertifikat/DNS-01, Verlängerungs- und Fehlerprüfung |
| 5c | VM-Verwaltung auf Basis KVM/libvirt; Konsole und Kontext-Terminals nur auf Testsystemen prüfen |
| 5d | WireGuard-Verwaltung und eigener DDNS-Dienst über die WebUI, Provider-Adapter, Status und Fehlerprotokoll |
| 6 | OvertChat-basierte KI-Plattform, Provider, Dokumente, MCP, persistente Agenten und Systemereignisse |
| 7 | MediaManager-Medienverwaltung plus geprüfte Jellyfin-Wiedergabeintegration, zentrale Rechte, Moderation und Metadaten |
| 8 | iOS/Android-Apps, geräteübergreifende Verwaltung, Medien und KI; API-Parität testen |
| 9 | Installer/ISO, Recovery-Medium, Hardwarematrix, Security-Review und Upgrade-/Rollback-Tests |
| 10 | Erste stabile Version nach bestandenen Abnahmekriterien, dokumentierter Betrieb und Patchprozess |

Sicherheit, Backup, Tests und Updatefähigkeit beginnen in Phase 0/1 und werden nicht bis Phase 3 aufgeschoben. Reihenfolge kann nach Abhängigkeiten angepasst werden. Keine festen Zeitversprechen: Das Gesamtprojekt ist langfristig und benötigt kontinuierliche Wartung.

## 16. Offene Entscheidungen und erster Auftrag an Coding-Agenten

- Root-Dateisystem und Flutter vs. native Apps. (Backend-Stack, Datenbank und UI-Framework: entschieden, siehe ADR 0001.)
- Tatsächlicher OvertChat-Funktionsumfang, Lizenz und Host-Connector-Architektur; Jellyfin/Emby-Kompatibilitätsmatrix.
- Authentifizierungsintegration, API-Verträge, privilegierter Broker, Secret-Management und Threat Model.
- MediaManager-/Jellyfin-Zuständigkeit, zentraler Dateikatalog, Datenbank-Instanzmodell, NPM-Adapter und Host-/Container-Terminal.
- Verbindliche Kernel-/ZFS-/Treiber-Kompatibilitätsmatrix, getrennte Daten-/System-Rollbacks und tatsächlich getestete Updatequellen.
- Update-Server, Signaturschlüssel, Build-/Release-Infrastruktur, Recovery-Strategie und Hardware des Dell.
- Marken-/Domainprüfung, Lizenzstrategie und langfristige Upstream-Pflege.

**Erster Auftrag:** Noch keine umfassende Implementierung. Dell-Hardware inventarisieren, Debian-Minimal-Installation planen, Repositories und Lizenzen prüfen, vorhandene Schnittstellen und Buildprozesse dokumentieren, Architekturentscheidungen als ADRs vorbereiten und einen kleinen vertikalen Prototyp planen: lokaler Login → autorisierte Systemstatus-API → Main-Dashboard → Audit-Eintrag → signiertes Testpaket. Keine produktiven Systeme oder Datenträger ohne ausdrückliche Freigabe verändern.

## 17. Referenzen für die technische Prüfung

- Debian: https://www.debian.org/ — OpenZFS: https://github.com/openzfs/zfs
- Docker: https://docs.docker.com/ — Portainer: https://github.com/portainer/portainer — Dockge: https://github.com/louislam/dockge
- OvertChat: https://github.com/yoloyash/overtchat — OpenCode: https://github.com/anomalyco/opencode
- Jellyfin: https://github.com/jellyfin/jellyfin — API: https://api.jellyfin.org/ — Seerr: https://github.com/seerr-team/seerr
- Restic: https://github.com/restic/restic — Borg: https://github.com/borgbackup/borg

Dieses Dokument konsolidiert die bisher besprochenen Anforderungen und Architekturvorschläge. Es ist kein abgeschlossener Code-Audit, keine Lizenzfreigabe und keine Bestätigung der Kompatibilität aller Komponenten. Die genannten Quellen sind Ausgangspunkte für die nächste technische Prüfung.


## 18. Zentrale Datenbankverwaltung

Ein eigener Arbeitsbereich verwaltet vorhandene Datenbank-Engines. „Neue Datenbank“ führt durch Engine (z. B. PostgreSQL oder MariaDB), unterstützte Serverversion, Datenbankname und Besitzer. Eine kompatible vorhandene Instanz wird bevorzugt wiederverwendet; nur für eine andere Engine-/Major-Version oder begründete Isolation eine weitere Instanz bereitstellen. Keine Containerinstanz pro logischer Datenbank.

Die Serverversion gehört zur Instanz, nicht unabhängig zu jeder Datenbank. Die Anwendungsanforderungen begrenzen die wählbaren Engines und Versionen. Eine Oberfläche darf nicht suggerieren, dass jede Anwendung mit jeder SQL-Engine kompatibel ist.

Funktionen: Datenbank- und Rollen-/Benutzerverwaltung, Passwortwechsel, Berechtigungen, Anwendungszuordnung, Löschen mit Vorschau, Export/Import, Zeitpläne für Sicherungen, Restore und Major-Version-Migration. Native Werkzeuge der jeweiligen Engine verwenden; keine neue Datenbank-Engine oder eigene Dump-Implementierung entwickeln. Gemeinsame Instanzen können für Wartung oder einen Ausfall mehrere Anwendungen betreffen; das muss sichtbar sein. Globale Administratorrechte nicht an Anwendungsnutzer ausgeben.

**Zwei getrennte Arten von Datenbanken (Nutzervorgabe 13.12.2026):**

1. **Systemdatenbank:** Eine interne Datenbank ausschließlich für NexOS selbst (Benutzer, Rechte, Einstellungen, Protokolle, Jobs). Sie ist für Nutzer und Apps nicht sichtbar und wird nicht mit App-Datenbanken vermischt.
2. **App-Datenbanken:** Für Web-Apps wie Nextcloud direkt im System anlegbar. Der Assistent erledigt dabei automatisch:
   - Datenbank anlegen,
   - ersten Datenbankbenutzer anlegen und ein sicheres Passwort generieren,
   - Zugangsdaten verschlüsselt speichern und der App bei Installation übergeben,
   - Netzwerk auswählen: Läuft der Container nicht direkt auf `br0`, wird das passende Docker-Netzwerk ausgewählt bzw. angeboten, damit App und Datenbank sich erreichen.

Vorhandene Datenbanken lesend inventarisieren und bei einer später genehmigten Migration durch getestete Verfahren übernehmen. Keine laufenden Datenverzeichnisse verschiedener Datenbankserver zusammenführen. Anwendungsprofile können bei Installation automatisch eine eigene Datenbank, eingeschränkte Rolle und sicher hinterlegte Verbindung erzeugen.

## 19. Inline-Terminals und VM-Verwaltung

Host-Terminal mit Root-Shell für ausdrücklich berechtigte Administratoren sowie Container-Terminals mit konfigurierbarem Benutzer gehören zum Zielprodukt. „Keine freien Root-Shells“ im KI-Kapitel bezieht sich auf Agentenrechte und hebt den administrativen Terminalzugang nicht auf.

Vorhandene Terminalbibliothek (z. B. xterm.js), echte PTY/TTY-Unterstützung, mehrere Tabs/Sitzungen, Größenanpassung, UTF-8, Strg-C und sichtbare Ziel-/Benutzeridentität verwenden. Host- und Containerkontext müssen jederzeit erkennbar sein. Authentifizierter Backend-Transport, serverseitige Autorisierung und zeitlich begrenzte Sitzungen; weder Browser noch normale Agenten erhalten einen rohen Docker-Socket. Eingabetext, Passwörter und Secrets nicht pauschal mitschreiben.

Für VMs KVM/QEMU/libvirt als vorhandene Ausführungsebene bewerten. Eigene Ansicht für Erstellen, Start/Stopp, Ressourcen, virtuelle Datenträger, Gerätezuordnung, Netz und Konsolen. Eine VM-Konsole ist nicht automatisch SSH oder eine Root-Shell im Gast; Zugangsarten und Voraussetzungen getrennt darstellen. Snapshot-/Backup-Fähigkeiten hängen von Datenträgern, Gastzustand und vorhandenen Agenten ab und müssen konkret geprüft werden.

## 20. Konsolidierte Betriebsregeln und Priorisierung

- **Wiederverwenden vor Forken:** Erst API/CLI-Integration eines gepflegten Dienstes bewerten, dann gezielte Quellcodeübernahme, erst danach umfangreiche Forks. Kein pauschales Forken von Portainer, NPM, Jellyfin, OvertChat und einer Storage-Middleware zugleich.
- **Ein Zugang benötigt echte Integration:** Eine lokale Plattformidentität ist das Ziel. Rechte, Dienstkonten, Token, Sitzungswiderruf und Client-Kompatibilität müssen je Backend abgebildet und getestet werden. Ein gemeinsames Web-Login garantiert nicht automatisch SSO in allen mobilen Fremdclients.
- **Datenbanken und Basisdienste gehören in die gleiche Verwaltung:** Lebenszyklus, Sicherung, Secrets, Rechte und Updates nicht als Sonderlösungen außerhalb der WebUI belassen.
- **Updatequellen getrennt halten:** Debian versorgt seine Pakete, die eigene signierte APT-Quelle versorgt NexOS-Komponenten, Hersteller/Projekte liefern ihre jeweiligen Dienste. Für externe bzw. interne Adapter eigene Kompatibilitätstests und Versionserfordernisse pflegen. Die eigene APT-Quelle ersetzt nicht Debians gesamte Pflegeleistung.
- **Kernel-/Treiber-Updates als geprüfte Kombination:** Module, initramfs, LUKS-Entsperrung, Pool-Mounts und Startreihenfolge testen. Alte Boot-Einträge aufbewahren. Automatische Paketinstallation, Dienstneustart und Systemneustart sind getrennte Schritte. Pool-Feature-Upgrades werden nicht automatisch durchgeführt.
- **Root-Snapshot ist kein vollständiger Systemrollback:** EFI/Boot-Dateien, separat gespeicherte Datenbanken und App-Daten müssen im Recovery-Modell berücksichtigt werden. Ein Image-/Paket-Downgrade macht eine Datenbankmigration nicht rückgängig.
- **Erste Version begrenzen:** Ein vertikaler Prototyp mit Login → erlaubter Statusabfrage → UI → Audit → Testpaket ist sinnvoll. Danach eine Testanwendung mit zentral bereitgestellter Datenbank, Portvergabe, NPM-Route und Zertifikat durchgängig integrieren. Umfangreiche native Mobilclients, kompletter App Store und ein eigenes ISO bleiben spätere Etappen; ihre API-Anforderungen werden von Anfang an berücksichtigt.

Die Benennung „NexOS“ wird als Arbeitsname übernommen. Die Mockups aus diesem Projekt können als Designgrundlage dienen; der dortige Name „zugfunk“ war lediglich ein Gestaltungsvorschlag.

## 21. Ergänzende Prüfquellen

- Eigener MediaManager-Fork: https://github.com/gerrit117/MediaManager
- Geprüfter Katalog-Fix: https://github.com/gerrit117/MediaManager/commit/ce88f7f54786af9351225612671a29eaa1553a47
- Nginx Proxy Manager: https://nginxproxymanager.com/setup/ und https://github.com/NginxProxyManager/nginx-proxy-manager
- PostgreSQL-Datenbanken: https://www.postgresql.org/docs/current/managing-databases.html
- MariaDB: https://mariadb.com/docs/server
- Docker Engine API: https://docs.docker.com/reference/api/engine/
- libvirt: https://libvirt.org/docs.html
- Terminalbibliothek: https://xtermjs.org/

Die konkrete Portierbarkeit jedes Kandidaten und jede Lizenz-/Client-Kompatibilitätsaussage bleiben Gegenstand der nächsten lesenden technischen Untersuchung. Die Abschnitte dieses Dokuments sind Planungsinhalt und dürfen nicht als pauschale Erlaubnis zur Installation oder zu Änderungen am produktiven Server interpretiert werden.
