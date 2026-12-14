# ADR 0006 – Basissystem, Updates und Paketschnitt

**Status:** Entwurf · 14. Dezember 2026 · Vorschlag, noch nicht beschlossen

## Ausgangslage

NexOS ist ein Debian-13-System (ISO 13.8). Nutzer sollen weiter mit `apt` Tools und Pakete nachinstallieren können (Docker, Sicherheits- und Kernel-Updates usw.). Bestandteile von NexOS sollen einzeln aktualisierbar sein, ohne ein ganzes Systemupdate auszuliefern. Vieles soll nicht fest im Kern stecken, sondern als optionale Erweiterung laufen.

| Ebene | Inhalt | Quelle und Schlüssel | Wer baut |
|---|---|---|---|
| 1 | Debian-Basis und fremde Quellen (Debian, Docker-Repo) | Eigene Quellen, eigene Schlüssel | Debian, Docker. NexOS baut und spiegelt nichts. |
| 2 | NexOS-eigene Pakete (Kern und Erweiterungen) | Eigenes signiertes Repository (ADR 0005) | NexOS-CI |

## Vorschlag

### 1. Grundregel: NexOS steht `apt` nicht im Weg

- Keine `apt`-Sperren, keine Holds, kein Pinning fremder Pakete durch NexOS.
- Keine Pflicht, Software über NexOS zu installieren. Was der Nutzer per `apt` oder `dpkg` tut, bleibt gültig.
- Eigene Quellen des Nutzers in `/etc/apt/sources.list.d/` bleiben unangetastet. NexOS darf sie anzeigen, ändert sie aber nicht ohne ausdrückliche Aktion.
- NexOS-Pakete nutzen nur normale Abhängigkeiten, keine eigenen `dpkg`- oder `apt`-Hooks, die Installationen blockieren.

### 2. Sicherheitsupdates

- Vorschlag: `unattended-upgrades` (Debian-Paket) für die Debian-Sicherheitsquelle, standardmäßig an. Fremde Quellen nur nach ausdrücklicher Wahl des Nutzers. Konfigurationsformat und Debian-13-Standardwerte **nicht geprüft**.
- Kein automatischer Neustart als Standard.
- Die Oberfläche liest und ändert die Einstellung über feste Broker-Aktionen nach dem Muster von ADR 0002 (Namen sind Vorschlag, z. B. `system.updates.settings.get` und `.set`).

### 3. Hinweis auf fälligen Neustart

Mögliche Quellen, alle **nicht geprüft**:

- `/var/run/reboot-required`: Ob Debian 13 die Datei von sich aus anlegt, ist offen.
- `needrestart` (Debian-Paket): Zeigt veraltete Dienste und Kernel. Ob die Ausgabe maschinenlesbar genug ist, ist offen.
- Eigene Prüfung: laufender Kernel gegen neuesten installierten Kernel, Dienste mit ersetzten Bibliotheken (Vermutung zum Vorgehen).

Die Oberfläche zeigt das als Meldung nach ADR 0003 („Neustart fällig“, „Dienste neu starten“). Das Neustarten selbst läuft über Broker-Aktionen mit fester Liste, nie über freien Text.

### 4. Paketschnitt (Vorschlag)

**Kern und Erweiterungen:**

- **Kern:** `nexos-web`, `nexos-broker`, Anmeldung, Rechte, Aufträge, Protokoll und Basisverwaltung.
- **Erweiterung:** optional, ein eigenes APT-Paket mit eigener Version. Namensschema als Vorschlag: `nexos-plugin-<name>`. Es hängt von einer **versionierten Schnittstelle des Kerns** ab, z. B. `Depends: nexos-web (>= <X>), nexos-web (<< <Y>)`.
- Installieren und Entfernen laufen über `apt`. Die Oberfläche zeigt die installierten Erweiterungen. Ob sie dazu die `dpkg`-Datenbank oder ein Manifest liest, ist offen.
- Das Metapaket `nexos` enthält **nur den Kern**. Erweiterungen kommen über `Recommends` oder `Suggests` oder über eigene Metapakete (z. B. für Medien, Name offen). `apt` installiert `Recommends` normalerweise mit (aus Wissen, **nicht geprüft**). Für wirklich optionale Erweiterungen wäre dann `Suggests` die bessere Wahl.

| Paket | Inhalt |
|---|---|
| `nexos` | Metapaket ohne eigene Dateien, `Depends` nur auf den Kern. |
| `nexos-web` | Weboberfläche und API, eingebettete Oberfläche, Unit. |
| `nexos-broker` | Privilegierter Helfer (ADR 0002), Socket- und Service-Unit. ADR 0002 ließ offen, ob eigenes Paket. Hier als eigenes Paket vorgeschlagen. |
| `nexos-archive-keyring` | Öffentlicher Schlüssel (ADR 0005). |
| `nexos-plugin-<name>` | Eine Erweiterung, siehe oben. |

**Beispiele für Erweiterungen** (nur Beispiele, keine Entscheidung): Cloud- und Foto-Funktionen im Stil von Nextcloud oder Immich, ein MediaManager mit Anbindung an Usenet-Indexer. Ob so etwas selbst gebaut, eingebunden oder kompatibel gehalten wird, ist **nicht entschieden** und gehört in ein späteres ADR zu Produktumfang und Eigenbau, Anbindung oder Kompatibilität.

**Technische Regeln für alle NexOS-Pakete:**

- **Versionsgrenzen:** Platzhalter `<X>` und `<Y>` stehen für noch nicht festgelegte Versionen. Das gilt für Kern und Erweiterungen.
- **Schnittstelle Broker und Web:** versioniert. `broker.ping` liefert die Schnittstellenversion. Innerhalb einer Hauptversion nur additive Änderungen. Passt die Version nicht, zeigt `nexos-web` eine klare Meldung statt eines Fehlers.
- **Konfiguration:** Dateien unter `/etc/nexos/` sind `conffiles`, damit `dpkg` Änderungen des Nutzers bewahrt. Units liegen unter `/usr/lib/systemd/system`. Die Datenbank unter `/var/lib/nexos` ist keine Konfigurationsdatei, Migrationen führt `nexos-web` beim Start aus (Vorschlag).
- **Maintainer-Skripte:** so wenige wie möglich. Benutzer und Gruppe anlegen, Units über `debhelper` aktivieren, Dienst nach Upgrade neu starten. Daten werden nur bei `purge` gelöscht, nie bei `remove`.
- **Upgrade-Pfad:** Dank der Versionsspanne ist die Reihenfolge von Broker und Web egal. Vor einer Datenbankmigration entsteht eine Sicherung (Vorschlag).
- **Rollback:** `apt install nexos-web=<ältere Version>`, falls das Repository ältere Versionen behält (Einstellung in ADR 0005 offen). Eine Datenbank nach einer Migration geht nur über die Sicherung zurück.

### 5. Folgen für die anderen ADRs

- **Schnittstellenstabilität:** Zwischen Kern und Erweiterung braucht es eine versionierte Plugin-API. Sie kommt neben die Schnittstelle zwischen Broker und Web (ADR 0002). Innerhalb einer Hauptversion nur additive Änderungen (Vorschlag).
- **Rechte (ADR 0002):** Jede Erweiterung läuft unter eigenem Benutzer. Zugriff auf Docker, ZFS und Systemdateien nur über den Broker. Neue Broker-Aktionen muss jede Erweiterung deklarieren, und sie müssen freigegeben werden. Wer freigibt (Nutzer bei der Installation oder anders), ist offen. Spannung zu ADR 0002: Dort sind Aktionen feste Go-Funktionen im Broker. Wie Erweiterungen Aktionen ergänzen, ohne dass der Broker beliebig erweiterbar wird, klärt das Plugin-ADR.
- **Secrets:** Zugangsdaten einer Erweiterung (z. B. für Usenet-Indexer) liegen im verschlüsselten Secret-Store, getrennt pro Erweiterung (Vorschlag). Dasselbe gilt für DNS-Schlüssel in ADR 0007. Der Aufbau des Secret-Stores ist hier **nicht geprüft**.
- **Signatur (ADR 0005):** Erweiterungen kommen aus dem eigenen signierten Repository. Erweiterungen Dritter nur aus eigenen Quellen mit eigenem Schlüssel (`signed-by`). NexOS fügt nie selbst Quellen oder Schlüssel hinzu, es gibt keine stillschweigende Vertrauensausweitung. Die Oberfläche zeigt die Herkunft einer Erweiterung.

### 6. Abgrenzung zu ADR 0001 („ein einziges Programm“)

Den Wortlaut habe ich aus dem Auftrag übernommen. ADR 0001 selbst wurde in dieser Sitzung **nicht gelesen**.

- **Bleibt ein Programm:** `nexos-web` (Oberfläche, API, Anmeldung, Datenbankzugriff in einer Binärdatei).
- **Getrennt:** der privilegierte Helfer (schon durch ADR 0002) und Erweiterungen als eigene Pakete.
- Pakete sind Verteilung, keine neue Architektur. „Ein Programm“ gilt je Dienst, nicht für das ganze System.
- Läuft eine Erweiterung als Code im Kern statt als eigener Prozess, berührt das ADR 0001 stärker. Das hängt vom Plugin-ADR ab.

### 7. ZFS und Kernel-Updates

**Risiko:** ZFS kommt als DKMS-Modul. Baut das Modul nach einem Kernel-Update nicht, fehlt es beim nächsten Start und der Pool wird nicht eingebunden. Die Daten bleiben erhalten, sind aber nicht erreichbar. Ob Container dann ins Root-Dateisystem schreiben, wäre zu prüfen (Vermutung). Die ZFS-Version in Debian 13 ist **nicht geprüft** (die 2.4.4 in ADR 0004 stammt von Unraid).

| Option | Bewertung |
|---|---|
| A: Kernel-Update nur bei erfolgreichem Modulbau | Sicherste Variante. Ob sich das ohne eigene `apt`-Sperre erreichen lässt (Hooks, Fehlschlag beim Paketbau), ist **nicht geprüft**. |
| B: Prüfung vor dem Neustart | Die Oberfläche warnt, wenn für den neuen Kernel kein ZFS-Modul vorhanden ist (z. B. über `dkms status`, Ausgabeformat **nicht geprüft**). |
| C: Alten Kernel behalten | Zurück über das Startmenü. Ob Debian den alten Kernel bis `autoremove` behält, ist **nicht geprüft**. |
| D: Kernel festhalten | Widerspricht Punkt 1 und lässt Sicherheitslücken offen. Verworfen. |

Vorschlag: B und C als Mindestschutz, A prüfen. Dazu kein automatischer Neustart und Dienste, die den Pool brauchen, nur nach erfolgreichem Einbinden starten (`RequiresMountsFor=`, Vorschlag).

## Verworfene Alternativen

- **Alles in einem Paket:** Verhindert einzelne Updates.
- **Alle Funktionen fest im Kern:** Der Nutzer will Erweiterungen einzeln installieren und entfernen können.
- **Eigene Update-Logik statt `apt`:** Doppelt gepflegt, und Nutzer verlieren `apt`.
- **Kernel und Basissystem nur durch NexOS-Releases:** Widerspricht dem Wunsch nach unabhängigen Sicherheitsupdates.

## Folgen

- ADR 0005 liefert das Repository, dieser ADR die Paketstruktur.
- Neue Tests für Upgrade, Downgrade und Konfigurationsdateien.
- Die Plugin-API wird zu einer Schnittstelle mit eigener Pflege und eigenen Tests.

## Offene Fragen

- Welche der drei Quellen für den Neustart-Hinweis (Punkt 3) taugt?
- Ist Option A technisch ohne Sperre möglich?
- Welche Fremdquellen darf `unattended-upgrades` automatisch bedienen?
- Behält das Repository alte Versionen für den Rollback, und wie viele?
- `Recommends`, `Suggests` oder eigene Metapakete für Erweiterungen?
- **Plugin-Architektur (eigenes ADR nötig, Arbeitstitel „Erweiterungen und Plugin-Schnittstelle“):** Sie wird hier **nicht** entschieden. Offen sind eigene Prozesse mit definierter API gegenüber Code im Kern, Manifest, Berechtigungsmodell, Lebenszyklus und der Umgang mit Erweiterungen Dritter. Dieses ADR hängt davon ab bei Namensschema und `Depends` der Erweiterungspakete, Freigabe neuer Broker-Aktionen, Benutzer pro Erweiterung, Secrets und Anzeige in der Oberfläche.
- **Produktumfang (eigenes ADR nötig):** Der Nutzer will weitere Anwendungen integrieren (Cloud und Fotos im Stil von Nextcloud oder Immich, MediaManager, Jellyfin oder Emby, Admin-Backend, Benutzer-Frontend, Docker-Verwaltung mit Docker-Hub-Anbindung). Ob diese selbst gebaut, über vorhandene Pakete angebunden oder kompatibel zu bestehenden Apps gehalten werden, ist **nicht entschieden** und wird hier nicht entschieden. Das Ergebnis beeinflusst, welche Erweiterungspakete es gibt.
