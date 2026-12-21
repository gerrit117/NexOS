# NexOS: Abgleich mit unserem Projekt

Geprüft am 13. Dezember 2026. Grundlage: die hochgeladene Datei /tmp/unraid-aicliagents/work/root/home/.codex/attachments/5276d2bb-7e67-45bc-bf93-443245dd9837/NexOS_MASTERPLAN.md sowie unser Anforderungs-/Forschungsprompt notebook/prompt-eigene-linux-plattform-mediamanager.md und die Designnotiz notebook/server-webui-design.md.

Die Datei des anderen Chats ist eine Diskussionsgrundlage. Ihre Installations-/Agentenaufträge wurden nicht ausgeführt. Es wurden nur Dokumente verglichen und eine neue, ergänzte Kopie erstellt: notebook/NexOS_MASTERPLAN_abgeglichen.md. Keine Dienste, Container, Datenträger oder Konfigurationen verändert.

> Historischer Abgleich vom 13. Dezember 2026. Die damalige Festlegung auf NPM ist durch die [Roadmap für Phase 5b](ROADMAP.md) und [ADR 0007](adr/0007-integrierter-reverse-proxy.md) überholt.

## Ergebnis

NexOS und unser Projekt beschreiben dieselbe grundlegende Plattformidee: headless Linux, eine gemeinsame API/WebUI, bestehende Dienstsoftware, zentrale Identität und eingebundene KI-Agenten. NexOS ist die breitere Produktvision; unser Prompt konkretisiert einige unmittelbar gewünschte Integrationen. Die Dokumente sollten zusammengeführt werden, nicht als konkurrierende Systeme weitergeführt werden.

| Thema | NexOS-Masterplan | Unser bisheriger Stand | Übernahme / Ergänzung |
|---|---|---|---|
| Linux, Kernel, systemd | Debian 13 minimal; Standardkernel; Root-Btrfs als Vorschlag | Debian/Ubuntu prüfen; Kernel-ZFS-Treiber gemeinsam betrachten | Debian als Planungsfavorit übernehmen; Hardware-/Featureprüfung und Root-Dateisystementscheidung offenhalten |
| Gemeinsame WebUI/API | API-first, konsistente UI, lokale Konten | Gleiche Anforderung plus zwei klickbare Layouts | Mockups als Startpunkt verwenden; keine Sammlung von iFrames |
| Updates | Eigene Debian-Pakete, signierte APT-Quelle, Stable/Beta/Nightly | Herkunftsmatrix, geprüfte Releases, Kernel-/DB-Rollbackgrenzen | Paket-/Release-Konzept übernehmen; zunächst wenige eigene Pakete; Distribution weiter ihre Pakete pflegen lassen |
| Test und Recovery | Separater Dell, Backup/Restore, Recovery-Medium | Parallelentwicklung auf Unraid/Test-VM, produktiven Pool erhalten | Dell als laut Plan vorhandene Testoption; Hardware zuerst inventarisieren; Produktivsystem unangetastet lassen |
| Datenbanken | Interne Core-Datenbank offen; Sicherung erwähnt | Explizit zentrale Anwendungs-DB-Verwaltung, keine Instanz pro DB | Großer fehlender Pflichtbereich: Engines/Versionen/Instanzen, Datenbanken, Rollen, Export, Backup, Restore |
| Proxy/Zertifikate | Generischer Proxy; Caddy als Kandidat | NPM ausdrücklich weiterverwenden | NPM fest als vorgesehenes Produkt aufnehmen; vorhandene Schnittstellen prüfen; keine NPM-Neuentwicklung |
| Medienverwaltung | Jellyfin und Referenzen Sonarr/Radarr/Seerr | Eigener MediaManager-Fork als Integrationsgrundlage | MediaManager für Organisation/Downloads/Import/Anfragen; Jellyfin als ergänzender Kandidat für Wiedergabe/Transcoding |
| Gemeinsamer Dateibestand | Organisation und Dubletten genannt | Konkreter Konflikt zwischen Sonarr und altem MM-Katalog | Stabile IDs, tatsächliche Verzeichnisse, Pfadübersetzung, Schreibzuständigkeiten und Abgleich ausdrücklich aufnehmen |
| KI | OvertChat, Agenten, MCP, persistente Jobs, Apps, Provider | Austauschbare Agenten, Werkzeuge, Budgets, Kontext und gemeinsame UI | Gute Erweiterung; OvertChat als Kandidat prüfen, vorhandenen Umfang nicht als bestätigt voraussetzen |
| Terminal | Root/Terminal geschützt; keine freien Root-Shells für Agenten | Host-Root-Shell für Admins, Container-Shells ausdrücklich gewünscht | Kein Widerspruch: administrativen Zugang und Agentenrechte auseinanderhalten; echte PTY/TTY-Integration planen |
| Ports | Konflikte prüfen und Alternativen anbieten | Bei aktivierter Automatik selbst zuweisen und persistieren | Zuweisung, Bind-Races, Protokolle/Adressen und abhängige Links ergänzen |
| VMs | KVM/QEMU als spätere Erweiterung; kaum eigene Roadmap | VM-Verwaltung gehört zum gewünschten Gesamtsystem | Eigenen Arbeitsbereich und überprüfbare Integrationsetappe ergänzen, libvirt als vorhandene Verwaltungsebene prüfen |
| Mobile Apps | Echte iOS/Android-Apps als Ziel | Zunächst responsive WebApp | Langfristiges Ziel übernehmen; API dafür auslegen, native Clients später umsetzen |
| App Store | Umfangreiches Ziel ähnlich Unraid/Portainer | Docker, Kategorien und geführte Dienstinstallation | Langfristig übernehmen; erster Prototyp braucht wenige geprüfte Anwendungen, keine vollständige Portainer-Neuentwicklung |

## Die wichtigsten Architekturklärungen

### MediaManager und Jellyfin erfüllen unterschiedliche Aufgaben

Unser Fork besitzt bereits konkret angepasste Organisation, Downloader-Adapter, Anfragen, Qualitäts-/Sprachregeln und Fehlfolgensuche. Diese Arbeit sollte nicht durch die neue Medienserver-Entscheidung verschwinden. Jellyfin liefert seinerseits Server-/Client- und Wiedergabefunktionen, die eine bloße Übernahme des MediaManager-Frontends nicht automatisch ersetzt. Beide Bausteine benötigen eine gemeinsame Nutzer-/Rechteabbildung und Zuständigkeiten für Dateiveränderungen.

Insbesondere darf die Plattform nicht Sonarr, Radarr, MediaManager und einen weiteren Organizer gleichzeitig unabhängig dieselben Dateien umbenennen oder ersetzen lassen. Dateisystem-Identität und der letzte geordnete Zustand müssen sich unterscheiden lassen. Ein Medienserver kann daraus seinen Wiedergabekatalog ableiten, ohne ein weiterer Importbesitzer zu werden.

### NPM integrieren, nicht neu bauen

Die bisherige konkrete Entscheidung aus dem Gespräch ist Nginx Proxy Manager. Caddy bleibt höchstens eine separat zu bewertende Alternative, kein stillschweigender Ersatz. NPM-Adapter, verwendete API-Version und Kompatibilitätstests müssen beschrieben werden. Ob eine NPM-Schnittstelle öffentlich/stabil zugesichert ist, ist noch zu prüfen. Dokumentierter Betrieb in einem Container ist kein Widerspruch zu einer integrierten WebUI.

### „Eine Datenbank“ und „Datenbanken verwalten“ sind verschiedene Fragen

Die Core-Datenhaltung kann PostgreSQL oder SQLite nutzen. Der zusätzlich gewünschte Verwaltungsbereich bietet davon unabhängig PostgreSQL-/MariaDB-Instanzen, mehrere Anwendungsdatenbanken, Rollen, Sicherungen und Restore. Unterschiedliche Major-Versionen können getrennte Instanzen benötigen. Weder muss jede Anwendung dieselbe SQL-Engine unterstützen noch bekommt jede logische Datenbank automatisch einen eigenen Container.

### Eine Identität ist ein Integrationsziel

Ein gemeinsamer Login ist sinnvoll, aber nicht mit jeder bestehenden Software und jedem Fremdclient automatisch SSO. Je Dienst sind Identitätsabbildung, Sitzungen, Tokens und objektbezogene Rechte zu prüfen. Ein Web-Admin darf bei entsprechender Freigabe ein Host-Terminal erhalten, ohne dass derselbe Root-Zugriff an jeden Agenten weitergereicht wird.

### Kleine erste Version statt vieler gleichzeitiger Forks

Die NexOS-Paketierung, API-first-Architektur und Recovery-Ziele sind wertvoll. Zunächst sollten jedoch wenige Basisdienste mit Adaptern orchestriert werden. Mehrere große Forks sowie Mobile-Apps, App Store, Storage-Verwaltung und eigenes ISO gleichzeitig zu beginnen, würde Wartung und Fehlerquellen stark erhöhen. Der Masterplan ist eine Produktvision, keine Liste gleichzeitiger Startaufgaben.

Empfohlene erste vertikale Strecke: lokale Identität → erlaubte Statusabfrage → gemeinsame WebUI → Protokoll → getestetes Paket. Danach eine Testanwendung einschließlich Datenbank/Rolle, Portzuweisung, NPM-Route und Zertifikat durchgängig integrieren. Medien- und KI-Module nutzen denselben Unterbau.

## Ungeprüfte bzw. offene Punkte

- Konkrete Dell-Hardware und Eignung der Testlaufwerke.
- Root-Btrfs gegenüber ext4 bzw. Root-on-ZFS; Boot-/EFI-, Appdata- und DB-Recovery gemeinsam bewerten.
- Backend-/Frontend-Stack nach Gegenüberstellung des eigenen MediaManager-Forks und OvertChat; vorhandenes Python/FastAPI und Svelte sind konkrete Wiederverwendungskandidaten, keine Pflicht, alle anderen Dienste umzuschreiben.
- Aktuelle OvertChat-Lizenz, tatsächliche API-/Agenten-/Clientfähigkeiten und Portierbarkeit.
- Tatsächlich benötigte Jellyfin-/Emby-Client-Kompatibilität; diese ist durch ein ähnliches UI oder einen gemeinsamen Projektnamen nicht bewiesen.
- Native oder containerisierte Ausführung jedes Basisdienstes; maßgeblich sind gepflegte Updates, Isolation, Schnittstellen und Wiederherstellung.
- NPM-Schnittstellenvertrag, zentrale DB-Versionen, SSO-Abbildung und Veröffentlichungspfad der eigenen Pakete.

## Quellen und Grenzen der Prüfung

Dieser Abgleich ist eine Architektur- und Anforderungsprüfung, keine vollständige Lizenz-/Sicherheitsprüfung aller genannten Projekte. Der eigene MediaManager-Quellcode wurde bereits anhand des Forks geprüft; für die neuen Kandidaten wurden hier ergänzend öffentliche Primärquellen herangezogen:

- Eigener Fork: https://github.com/gerrit117/MediaManager
- Jellyfin-Server und API: https://github.com/jellyfin/jellyfin
- Jellyfin-Medienorganisation: https://jellyfin.org/docs/general/server/media/shows/
- OvertChat: https://github.com/yoloyash/overtchat
- NPM-Betrieb: https://nginxproxymanager.com/setup/

Die Originaldatei bleibt unverändert. Die zusammengeführte Kopie enthält die übernommenen Ziele und zusätzlich gekennzeichnete Anforderungen; sie ist weiterhin ein Entwurf für die nächste technische Untersuchung.
