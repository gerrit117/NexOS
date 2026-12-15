# NexOS – Roadmap

**Stand:** 15. Dezember 2026
Ergänzt `MASTERPLAN.md` (§15) um die konkrete Reihenfolge, die Begründung und die aktuelle Testumgebung.

---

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
| **4** | ZFS natif: Pools, Datasets, Snapshots, SMART, Replikation | Pool auf Testdisk, Rollback und Replikation nachgewiesen |
| **5** | Docker/Compose + App-Store | Container mit Portprüfung, Pfadzuordnung, Backup und Rollback |
| **5a** | Zentrale DB-Verwaltung | DB + Rolle anlegen, Export und echte Wiederherstellung |
| **5b** | Nginx Proxy Manager | Route zu Testapp, Zertifikat per DNS-01, Verlängerung geprüft |
| **5c** | **KVM/QEMU (virtuelle Maschinen)**, fester Bestandteil von NexOS. Form (Plugin oder Kern) und Verwaltungsebene (libvirt oder QEMU direkt) offen, siehe Abschnitt „Phase 5c“ | VM aus der NexOS-UI erstellen und starten |
| **5d** | **WireGuard + DDNS über die UI** | Peer anlegen/widerrufen; DDNS-Record aktualisiert sich, Status sichtbar |
| **6** | NexAI: Provider, Modelle, MCP, persistente Agenten | Chat vom Handy starten, am Desktop fortsetzen; Key bleibt serverseitig |
| **7** | NexMedia: MediaManager mit NexOS verschmelzen (eingebaute Medienbeschaffung über die vorhandene Indexer-Integration); Emby/Jellyfin zunächst unverändert als Docker-Container | Import, Anfrage, Genehmigung, Beschaffung; genau ein Schreiber pro Datei |
| **8** | iOS/Android-Apps | API-Parität, Push, Medienwiedergabe, KI-Chat |
| **9** | Installer/ISO, Recovery-Medium, Security-Review. **Das fertige ISO ist Voraussetzung für die erste Beta** (Testgerät: Dell OptiPlex 7090, bisher ChromeOS Flex) | Neuinstallation und Recovery auf leerer Hardware, ISO bootet auf dem OptiPlex |
| **10** | Erste stabile Version | Abnahmekriterien bestanden, Patchprozess dokumentiert |

---

## Kritischer Pfad

```text
VM ──> Core/API ──> UI ──┬─> TR-064 (2b)
                         ├─> Pakete/Backup (3)
                         ├─> ZFS (4) ──> Docker (5) ──> DB (5a) / NPM (5b) / VM (5c) / WG+DDNS (5d)
                         └─> NexAI (6) ──> NexMedia (7) ──> Mobile (8)
```

Alles ab Phase 4 hängt an der Storage-Schicht. Deshalb kommt ZFS früh, obwohl es unspektakulär ist.

---

## Warum TR-064 so früh

- Einzige Integration ohne Root-Rechte, ohne Container, ohne Datenverlust-Risiko.
- Prüft die komplette Kette: verschlüsselter Secret-Store → Adapter → API → Berechtigung → UI → Audit.
- Liefert sofort sichtbaren Nutzen (wer ist im Netz, ist das WAN up, welche Ports sind offen).
- Erzwingt früh die Entscheidung, wie Adapter für fremde Geräte aussehen — dieselbe Form brauchen später NPM, Docker und Jellyfin.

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

## Offene Punkte mit Einfluss auf die Reihenfolge

- ~~DNS-Anbieter für den DDNS-Adapter~~ — **entfällt:** Subdomains zeigen per CNAME auf MyFritz, die Box aktualisiert selbst. Für IPv6 muss der CNAME auf den MyFritz-Gerätenamen von NexOS zeigen (nicht auf die Box).
- Ob WireGuard im Zielbetrieb den Host-Tunnel ersetzt oder nur ergänzt.
- Ob die Test-VM den Host-WireGuard nutzt (Phase 0: ja) oder einen eigenen Port bekommt.
- ~~Backend-Stack und Datenbank~~ — **entschieden:** Go + TypeScript/Svelte + SQLite (`docs/adr/0001-technik-stack.md`).
- Rechte- und Sicherheitsmodell — Entwurf in `docs/SICHERHEIT.md`, muss vor Phase 1 bestätigt sein.