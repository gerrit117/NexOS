# NexOS – Roadmap

**Stand:** 2. Januar 2027
Ergänzt `MASTERPLAN.md` (§15) um die konkrete Reihenfolge, die Begründung und die aktuelle Testumgebung.

---

## Verbindlicher Arbeitsplan ab dockerui13

Am 20. Dezember 2026 vom Nutzer festgelegt. Für die Reihenfolge hat dieser Abschnitt Vorrang vor früheren Vorschlägen. Die bestehende Docker-Verwaltung bleibt nutzbar. Neue Komfortfunktionen für Docker folgen nach dem NAS-Grundausbau. Offene Aufgaben bleiben bis zur jeweiligen Abnahme in [NAS und Docker](NAS-DOCKER.md).

[Docker 1](adr/0024-docker-organisation.md) ergänzt die Organisation der persönlichen Containeransicht.

[Docker 2](adr/0025-docker-gruppen.md) ergänzt Gruppenaktionen und serverweite Startregeln für NexOS.

[Docker 3](adr/0026-docker-zeitplaene.md) ergänzt Zeitpläne, Duplizieren, Konfigurationstransfer und die optionale Übernahme des Autostarts. [Docker 4](adr/0027-docker-unterordner.md) ergänzt Unterordner in NAS-Freigaben. Die Praxisabnahme auf nexos-dev ist bestanden.

[Docker 5.1](adr/0029-docker-appdata.md) ergänzt Appdata-Standard, automatische Ordner und Speicherprüfung. Auf nexos-dev geprüft und installiert. [Docker 5.2](adr/0030-docker-speicher.md) ergänzt die Speicheranalyse und die Vormerkung eines Zielpools. Auf nexos-dev geprüft und installiert. [Docker 5.3a](adr/0031-appdata-umzug.md) ergänzt den Einzelumzug von Appdata. Geprüft und installiert auf nexos-dev. [Docker 5.3b](adr/0033-appdata-sammelumzug.md) ergänzt den geprüften und installierten Sammelumzug. [Docker 5.3c](adr/0034-docker-systemspeicher.md) für Docker und containerd auf nexos-dev getestet und installiert. [Docker 5.4a](adr/0035-appdata-sichern.md) ergänzt manuelle Sicherungen. [Docker 5.4b](adr/0036-appdata-wiederherstellen.md) ergänzt die selektive Wiederherstellung. [Docker 5.4c](adr/0037-appdata-zeitplaene.md) ergänzt Zeitpläne und geschützte Appdata-Stände vor Updates. [Docker 5.4d](adr/0038-appdata-migration.md) ergänzt Manifestexport und Migrationsprobe. Die vollständige Rückkehr mit Image, Konfiguration und Daten („Frozen State“) bleibt im Speicherblock vorgesehen.

[nas17](adr/0023-fruehere-versionen.md) bringt die Snapshot-Auswahl, den Vergleich und die Wiederherstellung in den Dateimanager.

[nas16](adr/0022-freigaben-wartung.md) ergänzt die Speicherbelegung und eine Wartung für die Freigaben eines Pools. Vollständiger Export und LUKS-Schließen bleiben eigene Aufgaben.

[nas15](adr/0021-netzwerkfreigaben.md) ergänzt SMB-Verbindungen, Netzwerkpfade, Time-Machine-Vorbereitung und NFSv4 mit optionalem Ganesha-Dienst.

[nas11](adr/0018-verschieben.md) erweitert die pausierbaren Kopien um Verschieben zwischen Freigaben. Der Praxistest zwischen zwei ZFS-Datasets ist bestanden. [nas12](adr/0019-ordner-zusammenfuehren.md) ergänzt das Zusammenführen von Ordnern und Konfliktregeln je Datei. [nas13 und nas14](adr/0020-dateimanager.md) ergänzen die Tastaturbedienung, zwei Fenster, gruppierte Aufträge und die optionale Papierkorbfrist.

1. NAS in Phase 4 in dieser Reihenfolge ausbauen. Zuerst lesende Speicherübersicht und Datenträger, dann Pools und Dateisysteme, gemeinsame Ordner, Benutzer und Gruppen mit Dateirechten, SMB und schließlich den nativen Dateimanager.
2. Docker in Phase 5 vervollständigen. Organisation, Steuerung, NAS-Integration und erweiterte Funktionen einschließlich Compose abarbeiten.
3. Weitere NAS- und Serverfunktionen gemäß Phasenplan ausbauen. Querschnittsthemen wie Sicherung und Hardwareüberwachung vertiefen.
4. Phase 9 mit offlinefähiger Live-ISO, Webinstallation, lokaler Bedienung, Wiederherstellung und Hardwaretest vor der ersten Beta abschließen.

### Erweiterungszentrum

**Erste Version nach Docker 5.4 umgesetzt.** [Erweiterungszentrum und Navigation](adr/0039-erweiterungszentrum.md) nutzen den lokalen Paketindex, registrierte Erweiterungen und das Änderungsprotokoll. Paketinstallation, Entfernung, Updateausführung und Systemjournal bleiben offen. [PR #42](https://github.com/gerrit117/NexOS/pull/42) wurde am 28. Dezember 2026 ohne Merge geschlossen. Seine [Verwaltungsseite](https://github.com/gerrit117/NexOS/blob/38507db6cc1762558391757ae2c6d4a25eb7e14f/web/src/pages/Plugins.svelte) dient als historische Vorlage für Karten, Tabellen und Bestätigungsdialoge.

- Installierte und verfügbare Erweiterungen, Updates, Versionen, Kompatibilität, Abhängigkeiten und angeforderte Rechte anzeigen. Fest integrierte Komponenten und optionale Pakete unterscheiden.
- Aktivieren, Deaktivieren und erneutes Einlesen mit den aktuellen Endpunkten aus [der API](API.md) umsetzen. Dienststatus, Fehlerdiagnose und Protokolle einbinden. Paketaktionen nur anbieten, wenn der jeweilige Dienst sie unterstützt.
- Den bestehenden PluginHost und die serverseitige Navigation einschließlich Einstellungen beibehalten. Listen aus dem Feld `plugins` lesen, `POST /api/v1/plugins/scan` verwenden und die Navigation nach Änderungen aktualisieren.
- Zur Abnahme Desktop und Mobil sowie getrennte Lese- und Verwaltungsrechte prüfen. Ein Benutzer mit Docker-Rechten braucht für die Docker-Navigation keine allgemeine Erweiterungsverwaltung. Docker bleibt bei Deaktivierung sichtbar und verschwindet nach Deinstallation.

## Vorgemerkte Erweiterungen · 21. Dezember 2026

[Spielebibliothek, Archiv und native Dienste](ERWEITERUNGEN.md) ergänzt die Phasen um konkrete Aufgaben und Abnahmeszenarien. Gemeinsame Funktionen gehören in NexOS. Spezialisierte Funktionen sollen einzeln installierbare, abschaltbare NexOS-Pakete mit gemeinsamer Bedienung sein. Die Wahl der Software wird pro Dienst geprüft. Ein zusätzlicher Container ist für Standardaufgaben möglichst zu vermeiden.

- Phase 4 berücksichtigt zuerst Startabhängigkeiten und Offline-Zustände. Nach den laufenden NAS-Aufgaben folgen Dateikatalog, Archivprüfung und NFS-Ausbau. FTP bleibt geräteabhängig.
- Phase 5 führt native Erweiterungen im Katalog. Phase 5b integriert Proxy und Zertifikate direkt in NexOS. Ein Nginx-Proxy-Manager-Container ist keine Voraussetzung.
- Phase 7 ergänzt die Spielebibliothek mit Geräteprofilen, getrennter Spielstandverwaltung und Offline-Auswahl. Die neuen Spezialmodule verschieben die ISO-Abnahme nicht.

## NexAI und externe Clients

[Verbindlicher Plan für NexAI](NEXAI.md) konkretisiert Phase 6. Ab nas8 werden neue Aufträge mit stabilen IDs, serverseitiger Rechteprüfung und nachvollziehbarem Ergebnis vorbereitet. Das optionale KI-Menü, mehrere Chats, kontrollierte Systemaktionen, MCP in beiden Richtungen und isolierte Projektumgebungen mit gemeinsamem SDK-Bestand folgen in Phase 6.

## Bedienung und Texte

Längere serverseitige Aktionen laufen nach Bestätigung als Auftrag. Die Kopfzeile zeigt den Fortschritt im gesamten System, die Übersicht die einzelnen laufenden Aufträge. Schaltflächen benennen die Handlung direkt, etwa „Kopieren“. Bei Konflikten bietet die Oberfläche die tatsächlich verfügbaren Entscheidungen an. Interne Projektregeln und technische Selbstverständlichkeiten gehören nicht in die Bedienoberfläche. Konkrete Folgen einer riskanten Entscheidung müssen vor der Bestätigung erkennbar sein.

## Leitprinzip der Reihenfolge

1. **Erst der senkrechte Schnitt, dann die Breite.** Login → erlaubte Statusabfrage → UI → Audit → Paket. Wenn dieser eine Weg nicht sauber ist, hilft kein zweites Modul.
2. **Adapter vor Fork.** Jede Integration wird zuerst über eine vorhandene API/CLI angebunden. Quellcode übernehmen erst, wenn die API nicht reicht.
3. **Harmlose Integration zuerst.** Was nur liest und nichts zerstören kann, kommt vor Storage und Container.
4. **Sicherheit und Backup ab Phase 1**, nicht am Ende.
5. **Die Test-VM ist wegwerfbar.** Jeder Meilenstein endet mit einem Snapshot, damit Experimente keinen Rückbau erfordern.

---

## Sofort: Test-VM aufstellen

| # | Schritt | Wer / Werkzeug | Ergebnis |
|---|---|---|---|
| 1 | Debian-13.8-ISO bereitstellen, SHA256 prüfen | erledigt | `debian-13.8.0-amd64-netinst.iso` |
| 2 | vdisk 60 GB + 200 GB Testdisk anlegen | `qemu-img` auf Tower | zwei Sparse-Dateien |
| 3 | Domain-XML schreiben, `virsh define` | ich, per SSH | VM `NexOS-Dev` registriert, **noch nicht gestartet** |
| 4 | Preseed-Datei erzeugen (Hostname, Nutzer, SSH-Key, Pakete) | ich | `preseed.cfg`, per `initrd`-Injection eingebunden |
| 5 | Installation unbeaufsichtigt durchlaufen lassen | `virsh start` + Konsolen-Log | Debian 13 minimal, SSH erreichbar |
| 6 | Netz auf statisch `192.168.1.210` stellen, SSH-Key testen | ich | `ssh nexos-dev` funktioniert |
| 7 | Basis: git, docker, ufw, unattended-upgrades, Zeitsync | ich | Host bootet sauber, Updates aktiv |
| 8 | **Snapshot des Rohzustands** | `qemu-img` Kopie | Rücksetzpunkt für alle weiteren Phasen |

Danach ist Phase 0 inhaltlich erreicht: ein reproduzierbarer, wegwerfbarer Debian-Testhost mit Agenten-Zugang.

**Nicht Teil dieses Schritts:** zweite VM, GPU-Passthrough, ZFS-Pool auf echter Hardware, Änderungen am produktiven Unraid.

---

## Aktueller Stand (14.12.2026)

| Schritt | Status |
|---|---|
| Phase 0 – Test-VM | ✅ abgeschlossen |
| Technik-Stack | ✅ entschieden (ADR 0001) |
| Sicherheitsmodell | ✅ bestätigt (`docs/SICHERHEIT.md`) |
| Phase 1 – erster durchgehender Ablauf | 🟡 Prototyp läuft: Ersteinrichtung mit Code → Anmeldung → Rechteprüfung → Systemstatus → Protokoll → Debian-Paket |
| Zwei-Faktor-Anmeldung | ✅ TOTP per Authenticator-App, 10 Wiederherstellungscodes, Zurücksetzen durch Admin |
| Privilegierter Helfer | ✅ `nexos-broker` mit fester Aktionsliste (ADR 0002) |
| Phase 2b – FRITZ!Box | 🟡 Status, IPv6, Hosts, IP-Wechsel, Traffic, Portfreigaben gebaut. Abgenommen: Gerät, Internet, IPv4/IPv6, IPv6-Präfix, Firmware, Laufzeit (Screenshot), verbundene Geräte und Portfreigaben (durch den Nutzer bestätigt, 14.12.2026). Traffic: `GetAddonInfos` gibt es auf der 5530 Fiber (FRITZ!OS 257.08.25) nicht (UPnP 401 „Invalid Action“, aus der Dienstbeschreibung der Box belegt); Ersatz gebaut: Raten aus dem Online-Monitor `X_AVM-DE_GetOnlineMonitor` (Byte/s, alle 5 s, an der echten Box gegen die Zähler geprüft), Summen aus `GetTotalBytesSent/Received` (64 Bit, obwohl die Dienstbeschreibung 32 Bit nennt); ohne Monitor Rückfall auf Zähler-Differenzen. Abgenommen war die Zähler-Variante (Screenshot); die Anzeige des aktuellen Durchsatzes (Down/Up) aus dem Online-Monitor ist vom Nutzer abgenommen (14.12.2026, funktioniert nachweislich). Die Leitungsrate (Maximum des Anschlusses) ist für den Nutzer verzichtbar und kann entfallen; das ist noch nicht umgesetzt. Später gewünscht: Anzeige, welcher Dienst oder welche Anwendung den Traffic verursacht, sofern er von NexOS oder dessen Anwendungen kommt. Dazu behoben: Leitungsrate wurde als kbit/s statt Mbit/s angezeigt (die Box liefert kbit/s, nur für Fiber belegt) |
| Hintergrundaufträge + Ereignisse (SSE) | ✅ Warteschlange mit 2 Workern, Abbruch, Fortschritt, Live-Strom mit Rechteprüfung, Auftragsansicht im Dashboard, Aufräumen nach 30 Tagen. Es gibt noch **keine Auftragsart mit echter Arbeit**; die erste kommt mit Backup oder ZFS |
| Benachrichtigungen, Temperaturen, Netzwerkraten (Phase 2 Teil B) | ✅ Meldungszentrale mit Schweregrad, Diagnose, Empfehlung, Bestätigen, Verlauf, Live-Strom und Zähler in der Kopfleiste; Temperaturen und Netzwerkraten im Dashboard. Auf `nexos-dev` geprüft: Neustart-Abgleich ohne Doppelmeldung, Meldungsseite und Dashboard vom Nutzer per Screenshot bestätigt. **Noch nie ausgelöst oder gesehen:** Meldungen für Speicherplatz, Broker und FRITZ!Box, das Hinweisband in der Oberfläche, der Zähler nach dem Bestätigen, der Ereignispfad `WatchJobs` (keine Auftragsart in Produktion); das Verwerfen bei langsamen Zuhörern ist nur durch einen Test belegt. Temperaturen: auf der Test-VM keine Sensoren erkannt |
| Negativtests (Phase 1) | ✅ `internal/api/routes_guard_test.go`: Schutztabelle aller Routen, die der Test mit dem Quelltext abgleicht (neue Route ohne Eintrag macht ihn rot); jede geschützte Route liefert ohne Anmeldung und mit gefälschtem Token 401; Benutzer ohne Rechte, mit genau einem Recht und mit allen Rechten außer Admin bekommen 403, wo ein anderes Recht oder Admin verlangt wird. Gegenprobe: Recht an einer Route entfernt und eine Route ohne Eintrag ergänzt, beides macht den Test rot. **Nicht abgedeckt:** der erlaubte Fall pro Route (steckt in den Bereichstests) und die Prüfung von Anfrageinhalten |
| Noch offen in Phase 1 | Nichts mehr aus der Liste „Negativtests“ und „Benachrichtigungen“. Aus Phase 2b ist nichts mehr zur Abnahme offen |
| Paketsignatur | bewusst in Phase 3 (signierte APT-Quelle), der Prototyp ist nur mit Prüfsumme versehen |

## Richtungsentscheidungen (14.12.2026)

- **apt statt Docker, wo es geht.** Dienste wie Valkey/Redis, SQL-Datenbanken, Whisper, Piper und cloudflared laufen nativ aus apt-Paketen; NexOS baut eine einheitliche Oberfläche darum. Updates kommen über apt.
- **Rubrik NexAI** nutzt nur vorhandene Backend-Dienste (Whisper, Piper, Fish-Speech-Audio, Home-Assistant-Anbindung) mit eigener Oberfläche.
- **Medien:** MediaManager und NexOS wachsen zusammen (Indexer-Integration ist vorhanden). Emby und Jellyfin bleiben vorerst Docker-Container.
- **Cloud-Baustein** (Dateisync und Freigabe, kein Office-Ersatz, mit Paperless-ähnlicher Dokumentenablage): eigener Baustein mit getrennter Front- und Backend-Schicht. Nextcloud und Paperless-ngx haben nach unserer Recherche kein belegtes apt-Paket für Debian 13, daher keine direkte Einbindung.
- **Plugin-System** kommt früh (Phase 3a), damit Funktionen nachgerüstet werden können.
- **Testgerät:** Dell OptiPlex 7090. Kein Handinstallieren; wir warten auf ein fertiges ISO (Phase 9) und nehmen es als Ziel der ersten Beta.
- Offen und nicht belegt: Emby-Details, Jellyfin-Lizenz, OIDC je App (Nextcloud, Paperless, Frigate), Jellyfin-SSO-Release für 12.x.

## Richtungsentscheidungen (15.12.2026)

- **KVM/QEMU (virtuelle Maschinen)** ist fester Bestandteil von NexOS (Nutzer, 15.12.2026). Entschieden ist nur das. Die Form (Plugin wie Docker oder Kern) ist offen, siehe „Phase 5c“ unten.
- **Docker** bleibt ein Plugin, ist aber fester Bestandteil: wird mit ausgeliefert, kommt über ein eigenes APT-Paket und lässt sich in der Oberfläche abschalten, aber nicht entfernen (Nutzer, 15.12.2026; `docs/adr/0009-erweiterungen-und-plugin-schnittstelle.md`, Nachtrag).

## Phasen

| Phase | Inhalt | Abnahme |
|---|---|---|
| **0** | Test-VM, Debian minimal, SSH, Git, Docker, Agenten remote | VM aus Snapshot reproduzierbar, Agent kann committen |
| **1** | `nexos-core`: API, Auth/RBAC, Audit, Jobs, Events | Negativtests: unberechtigter Zugriff wird serverseitig abgelehnt |
| **2** | Main-UI, Live-Monitoring, Benachrichtigungen | Cockpit zeigt echte Hostwerte, nicht Mockdaten |
| **2b** | **FRITZ!Box über TR-064** | Hostliste, WAN-Status, Traffic und Portfreigaben lesend in der UI; Zugangsdaten verschlüsselt |
| **3** | Paketierung, APT-Quelle, CI, Backup + getesteter Restore | Signiertes Testpaket installierbar; Restore auf frischer VM erfolgreich |
| **3a** | **Plugin-/Erweiterungssystem** (`nexos-plugin-<name>`, ADR 0006): Manifest, Installation per apt, Rechte, Oberfläche-Einhängepunkte | Testplugin per apt installierbar, erscheint in der UI, lässt sich ohne Systemupdate aktualisieren und entfernen |
| **4** | NAS-Grundausbau gemäß Arbeitsplan, ZFS, Datasets, Snapshots, SMART und Replikation | Pool auf Testdisk, Rollback und Replikation nachgewiesen |
| **5** | Docker/Compose + App-Store | Container mit Portprüfung, Pfadzuordnung, Backup und Rollback |
| **Nach Docker 5.4** | [Erweiterungszentrum](#erweiterungszentrum) | Rechte, Statuswechsel, Navigation und Docker-Sichtbarkeit geprüft |
| **Nach dem Erweiterungszentrum** | [Speicher 1 · Rollen](adr/0040-speicherrollen.md) umgesetzt. Unraid-Vorschau, Gerätekennungen, ZFS-Abgleich und Vorlagen (2a–d) umgesetzt. Importentwurf, Geräteabgleich, Auftragsanzeige und Wiederaufnahme (3a–d) umgesetzt. Platzprüfung, Vollabbild und Dateiwiederherstellung (4a–c) umgesetzt. Manuelles Einsortieren nach Kategorie (5a) umgesetzt. Zeitsteuerung und Füllstand (5b) umgesetzt. Platzreserve, Kopierlimit und Bytevergleich (6a) umgesetzt. Poolreserve (6b) umgesetzt. Startfenster und Poolgruppen (6c) umgesetzt. [Freigabe der Quelle (6d)](adr/0032-migrationsassistent.md) und Integrationstest umgesetzt. Automatische Seeding-Meldung folgt mit dem Downloadmanager. | Unterbrochene Migration einer belegten NVMe sicher fortsetzen |
| **5a** | [Lokale Übersicht, Einrichtung, Sicherung, Zeitpläne, App-Zuordnung, Warnungen, Passwortwechsel, Zugangstest und Nutzungsanzeige DB1–9](adr/0041-app-datenbanken.md) umgesetzt. [Zentrale Datenbankverwaltung](../MASTERPLAN.md#18-zentrale-datenbankverwaltung) für PostgreSQL und MariaDB mit App-Zuordnung, Rollen und geplanten Sicherungen | DB + Rolle anlegen, Export und echte Wiederherstellung |
| **5b** | [Integrierter Reverse-Proxy und Zertifikate](adr/0007-integrierter-reverse-proxy.md) · Isolierter Vergleich von nginx und Caddy abgeschlossen, Auswahl offen | Interne Route zur Testapp, DNS-01, Verlängerung und Rückkehr zur letzten gültigen Konfiguration geprüft |
| **5c** | **KVM/QEMU (virtuelle Maschinen)**, fester Bestandteil von NexOS. Form (Plugin oder Kern) und Verwaltungsebene (libvirt oder QEMU direkt) offen, siehe Abschnitt „Phase 5c“ | VM aus der NexOS-UI erstellen und starten |
| **5d** | [WireGuard und DDNS](#wireguard-und-ddns) mit Assistent, erweiterten Einstellungen und Docker-Netzen | Gerät verbinden und sperren, DDNS aktualisieren, Docker-Zugriff und Tunnelausfall prüfen |
| **6** | [NexAI](NEXAI.md) · Chat, Systemagenten, API, MCP, Projektumgebungen | Chat vom Handy starten, am Desktop fortsetzen; Key bleibt serverseitig |
| **7** | NexMedia: MediaManager mit NexOS verschmelzen (eingebaute Medienbeschaffung über die vorhandene Indexer-Integration); Emby/Jellyfin zunächst unverändert als Docker-Container | Import, Anfrage, Genehmigung, Beschaffung; genau ein Schreiber pro Datei |
| **7 · Cloud** | [Persönliche Dateien, Fotos und Videos](PERSOENLICHE-CLOUD.md) mit Freigaben, Sync und eigenen Inhaltsrechten | Getrennte Konten, gemeinsame Alben, Konflikte und Wiederherstellung |
| **8** | [Apps für iOS (Swift), Android (Flutter), Windows und macOS](PERSOENLICHE-CLOUD.md) | Mobile Verwaltungsfunktionen nach Berechtigung, Hintergrund-Upload, Offline-Inhalte, Platzhalter, Push, Medienwiedergabe und KI-Chat |
| **9** | [USB Creator und Webinstaller ohne Monitor](adr/0032-migrationsassistent.md), optionaler verschlüsselter Migrationsbereich, Recovery-Medium, Security-Review. **Das fertige ISO ist Voraussetzung für die erste Beta** (Testgerät: Dell OptiPlex 7090, bisher ChromeOS Flex) | Neuinstallation und Recovery auf leerer Hardware, ISO bootet auf dem OptiPlex |
| **10** | Erste stabile Version | Abnahmekriterien bestanden, Patchprozess dokumentiert |

---

## Kritischer Pfad

```text
VM ──> Core/API ──> UI ──┬─> TR-064 (2b)
                         ├─> Pakete/Backup (3)
                         ├─> ZFS (4) ──> Docker (5) ──> Erweiterungszentrum ──> Speicher 1–6 ──> DB (5a) / Proxy (5b) / VM (5c) / WG+DDNS (5d)
                         └─> NexAI (6) ──> NexMedia (7) ──> Mobile (8)
```

Alles ab Phase 4 hängt an der Storage-Schicht. Deshalb kommt ZFS früh, obwohl es unspektakulär ist.

---

## Warum TR-064 so früh

- Einzige Integration ohne Root-Rechte, ohne Container, ohne Datenverlust-Risiko.
- Prüft die komplette Kette: verschlüsselter Secret-Store → Adapter → API → Berechtigung → UI → Audit.
- Liefert sofort sichtbaren Nutzen (wer ist im Netz, ist das WAN up, welche Ports sind offen).
- Erzwingt früh die Entscheidung, wie Adapter für fremde Geräte aussehen — dieselbe Form brauchen später Proxy, Docker und Jellyfin.

**Grenzen:** TR-064 ist kein vollständiger Ersatz für die Weboberfläche. Nicht jede Firmware stellt jeden Dienst bereit, Schreibzugriffe sind teils beschnitten, und die Box kann eine Bestätigung am Gerät verlangen. Der Adapter muss fehlende Dienste erkennen und sauber degradieren statt abzustürzen.

---

## Phase 5c: KVM/QEMU (virtuelle Maschinen)

**Entschieden (Nutzer, 15. Dezember 2026):** KVM/QEMU ist eine feste Funktion von NexOS. **Nicht entschieden:** ob sie als Plugin (wie Docker, ADR 0009) oder im Kern umgesetzt wird.

**Bisher im Repo:** Phase 5c nannte „KVM/libvirt-Verwaltung“. `docs/SICHERHEIT.md` §3.2 nennt libvirt als einen der Zugriffe, die nur der Broker hat. In Phase 0 dient `virsh` nur als Werkzeug auf dem Unraid-Host, um die Test-VM zu definieren. Für NexOS selbst ist noch nichts gebaut oder geprüft.

**Offene Fragen (nicht entschieden):**

- **libvirt oder QEMU direkt?** Was verwaltet NexOS, und welche Ebene spricht der Broker an?
- **Hardwarevoraussetzungen:** Welche Anforderungen an Virtualisierung und IOMMU stellt NexOS, und wie zeigt es fehlende an? Ob das Testgerät (Dell OptiPlex 7090) sie erfüllt, ist nicht geprüft.
- **GPU- und PCI-Durchreichung:** Soll NexOS sie unterstützen, und wenn ja, in welchem Umfang?
- **Datenträger-Images:** Ablageort und Format der Images, im Zusammenhang mit ADR 0004 (Speicher). Die Fallstudie dort nennt VM-Platten auf dem NVMe-Pool `cache`. Wo legt NexOS sie standardmäßig ab, und wie hängt das an den Datenvolumes?
- **Netzwerk:** Wie wird die Bridge angelegt und verwaltet, und wie vermeidet NexOS, die Verbindung zum Host zu verlieren?
- **Übernahme vorhandener Unraid-VMs:** Lassen sich bestehende VM-Definitionen und Platten übernehmen, und mit welcher Prüfung vorab (analog zum Import in ADR 0004)?
- **Rechte:** Welche Rechte gibt es (Vorschlag des Nutzers: `vm.read`, `vm.manage`)? Braucht es einen Broker oder bei einem Plugin einen eigenen Helfer (ADR 0009, Punkt 4)?

---

## WireGuard und DDNS

Phase 5d baut auf dem [Masterplan](../MASTERPLAN.md) auf. NexOS verwaltet WireGuard direkt in der Weboberfläche. Ein Cloud-Konto ist optional. Der bestehende Unraid-Tunnel bleibt während der Entwicklung unverändert.

### Schnellstart

1. **Ziel wählen.** „Nur NexOS“, „Ausgewählte Dienste“, „Heimnetz“ oder „Gesamter Internetverkehr über zuhause“. Standard ist nur NexOS. Vor dem Speichern zeigt der Assistent, welche Ziele das Gerät erreichen darf.
2. **Erreichbarkeit prüfen.** Adresse, UDP-Port und freie Tunneladressen vorschlagen. Bei wechselnder IP optional dynamisches DNS einrichten. Bei fehlender Erreichbarkeit die Ursache soweit erkennbar und den nächsten Schritt anzeigen. Routerfreigaben nur nach Bestätigung ändern.
3. **Gerät hinzufügen.** Nutzer und Gerätenamen wählen, Schlüssel erzeugen und das Profil einmalig als QR-Code oder Konfigurationsdatei übergeben. Private Schlüssel aus Protokollen und Diagnoseexporten ausschließen.
4. **Verbindung testen.** Zum Test über Mobilfunk anleiten. Letzten Handshake und Erreichbarkeit des gewählten Dienstes getrennt anzeigen. Ein verlorenes Gerät einzeln sperren, ohne die übrigen Geräte neu einzurichten.

### Erweiterte Einstellungen

Pro Tunnel und Gegenstelle lassen sich Endpunkt, Port, Schlüssel, IPv4/IPv6, AllowedIPs, DNS, MTU und PersistentKeepalive anpassen. Split- und Full-Tunnel sowie eigene Routen unterstützen. Überschneidungen mit LAN, Docker und anderen Tunneln vorab melden. Zugriffsregeln separat von Routen durchsetzen. Änderungen mit Vorschau und automatischer Rückkehr zur vorherigen Konfiguration bei verlorenem Verwaltungszugriff absichern.

### Docker-Netze

- **Zugriff von unterwegs.** Pro Gerät einzelne Dienste und Ports oder ausdrücklich ein ganzes Docker-Netz freigeben. Andere Netze und die Host-Verwaltung bleiben ohne eigene Freigabe gesperrt.
- **Ausgehender Verkehr.** Ein WireGuard-Profil importieren oder anlegen und einem Docker-Netz als Ausgang zuweisen. Im Docker-Assistenten das Netz auswählbar machen und betroffene Container anzeigen. Bei mehreren Netzen je Container widersprüchliche Routen vorab klären.
- **Tunnelausfall.** Standardmäßig den direkten Internetzugang des zugewiesenen Netzes sperren, einschließlich DNS und IPv6. Ausnahmen für lokale Dienste gezielt konfigurieren. Andere Netze und der Host behalten ihre bisherigen Wege.
- **Abnahme.** Mit zwei getrennten Docker-Netzen erlaubte und gesperrte Ziele, öffentliche Ausgangsadresse, DNS, IPv6, Tunnelausfall, Wiederverbindung und Neustart prüfen. Gerätewiderruf und DDNS-Aktualisierung nach Adresswechsel separat testen.

## Offene Punkte mit Einfluss auf die Reihenfolge

- ~~DNS-Anbieter für den DDNS-Adapter~~ — **entfällt:** Subdomains zeigen per CNAME auf MyFritz, die Box aktualisiert selbst. Für IPv6 muss der CNAME auf den MyFritz-Gerätenamen von NexOS zeigen (nicht auf die Box).
- Ob WireGuard im Zielbetrieb den Host-Tunnel ersetzt oder nur ergänzt.
- Ob die Test-VM den Host-WireGuard nutzt (Phase 0: ja) oder einen eigenen Port bekommt.
- ~~Backend-Stack und Datenbank~~ — **entschieden:** Go + TypeScript/Svelte + SQLite (`docs/adr/0001-technik-stack.md`).
- Rechte- und Sicherheitsmodell — Entwurf in `docs/SICHERHEIT.md`, muss vor Phase 1 bestätigt sein.
