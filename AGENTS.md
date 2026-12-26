# AGENTS.md – verbindliche Regeln für alle Agenten in diesem Projekt

Gilt für jedes Modell und jeden Agenten, der an NexOS arbeitet. Diese Datei und `docs/ROADMAP.md` sind **maßgeblich**. Bei Widerspruch gilt: ausdrückliche Nutzeranweisung → `docs/ROADMAP.md` → `MASTERPLAN.md` → diese Datei.

## Einstieg und Übergabe

- Für Gesamtprojekt und NexOS-Entwicklung bei jedem Einstieg [gemeinsame Leitlinien](docs/adr/0028-nexmedia-identitaet.md) und [Zuständigkeiten](docs/integration/OVERVIEW.md) lesen. Auswirkungen auf gemeinsame Identität, Speicher, Aufträge und unabhängige Updates prüfen. Vor projektübergreifenden Änderungen Status und Roadmap beider Projekte sowie den Integrationsplan lesen.

- Lies `docs/DEVELOPMENT-STATUS.md`, `docs/ROADMAP.md` und die für die Aufgabe relevanten ADRs. Prüfe Branch, Arbeitskopie und tatsächlichen Installationsstand.
- Auf dem Entwicklungs-Mac liegt das Repository unter `~/Developer/NexOS/repo`. Geschwisterordner sind `worktrees`, `builds`, `tools`, `references` und `archive`. Verwende außerhalb dieses Macs die lokale Projektstruktur.
- Linux-Builds und Go-Tests laufen auf `nexos-dev` gemäß `docs/ENTWICKLUNG.md`. Jeder Build bekommt einen eigenen Ordner. Der reguläre Betrieb bleibt vom Testbetrieb getrennt.
- Aktualisiere nach jedem Meilenstein `docs/DEVELOPMENT-STATUS.md` im selben Änderungsvorschlag. Nenne getestete Version, tatsächlich installierte Version, offene Grenzen und nächsten Schritt. Keine vertraulichen Daten aufnehmen.

## 1. Grundregeln

1. **Reihenfolge einhalten.** `docs/ROADMAP.md` bestimmt, was als Nächstes gebaut wird. Keine Phase überspringen, ohne dass der Nutzer es verlangt.
2. **Adapter vor Fork.** Zuerst die vorhandene API/CLI eines gepflegten Dienstes anbinden. Quellcode erst übernehmen, wenn die Schnittstelle nachweislich nicht reicht.
3. **Nichts am produktiven Unraid ändern.** Keine Shares, Container, VMs, Datenträger oder Netzwerkeinstellungen auf `192.168.1.3` anfassen. Nur `NexOS-Dev` und dessen Verzeichnis sind Arbeitsbereich.
4. **Keine Vermutungen als Ergebnis ausgeben.** Jede Aussage über Lizenz, Kompatibilität oder Funktionsumfang wird belegt oder als ungeprüft gekennzeichnet.
5. **Destruktive Aktionen nur nach ausdrücklicher Freigabe.** Dazu zählen Löschen, Formatieren, `zpool destroy`, Rollback, Image-Überschreiben und Änderungen an der Host-Konfiguration.

## 1a. Kommunikation mit dem Nutzer

- Einfach und verständlich erklären, als wäre der Nutzer kein Programmierer (er ist technisch versiert, aber kein Entwickler).
- Fachbegriffe vermeiden oder kurz in Alltagssprache erklären.
- Erst das Ergebnis, dann bei Bedarf Details.
- Entscheidungen als klare Auswahl mit Empfehlung vorlegen.

## 2. Umgebung

| | |
|---|---|
| Unraid-Host | `ssh unraid` → `root@192.168.1.3`, Key `~/.ssh/unraid_melo` |
| Test-VM | `ssh nexos-dev` → `nexos@192.168.1.210`, Key `~/.ssh/nexos_dev` |
| Arbeitsverzeichnisse auf der VM | `/nexdata/development/nexos/` mit source, builds, tests und artifacts |
| VM-Dateien auf dem Host | `/mnt/cache/domains/NexOS-Dev/` |

**Eigenheit des Hosts:** Es gibt **kein Unraid-Array** (`mdNumDisks=0`), nur den ZFS-Pool `daten` und den NVMe-Cache. Shares funktionieren ausschließlich mit `shareUseCache="only"`. Vor Arbeiten an Shares `shareUseCache` prüfen und einen Schreibtest machen.

## 3. Secrets

- Zugangsdaten liegen ausschließlich in `~/.config/nexos/secrets.env` (Modus `600`), **niemals** im Repository.
- Keine Schlüssel, Passwörter oder Tokens in Code, Commits, Logs, Issues oder Chatausgaben.
- Agenten erhalten keine produktiven Secrets und keinen unbeschränkten Root-Zugriff.
- Kein roher Docker-Socket für Agenten.

## 4. Git und Zusammenarbeit

- Im bestehenden Projektordner auf `main` arbeiten. Zu Beginn `git pull --ff-only` ausführen.
- Für NexOS ist der Push auf GitHub dauerhaft freigegeben. Nach jeder abgeschlossenen Aufgabe die Änderungen prüfen, auf `main` committen und ohne erneute Rückfrage mit `git push origin main` veröffentlichen. Anschließend den Stand auf GitHub mit dem lokalen Commit vergleichen. Bei Fehlern ausstehende Commits melden. Kein Force-Push.
- Zusätzliche Branches, Worktrees, Klone oder Projektkopien erfordern die ausdrückliche Zustimmung des Nutzers, auch auf anderen Rechnern.
- Falls bereits ein anderer Agent am Projekt arbeitet, dessen Änderungen unangetastet lassen und den Nutzer fragen.
- **Eigener Portbereich pro Agent** für Testserver.
- **Keine gemeinsame Testdatenbank** mit Schreibzugriff; eigene Instanz oder nur lesend.

## 5. Code und Oberfläche

- Gemeinsame Design-Tokens und eine Komponentenbibliothek verwenden. Kein eigenes Design je Modul.
- `docs/design-reference/server-console-mockup.html` ist die visuelle Referenz, kein eingefrorenes Endergebnis.
- Unslop (CC BY 4.0) darf die Gestaltung verbessern, aber nicht die Designsprache eigenmächtig ersetzen.
- Keine eingebetteten Fremdoberflächen als Dauerlösung.
- API-first: Jede UI-Funktion muss über die API verfügbar sein.
- Deny-by-default bei Berechtigungen; serverseitig prüfen. Ausgeblendete UI ersetzt keine Prüfung im Backend.

## 6. Qualitätssicherung

- Tests gehören zur Änderung, nicht in eine spätere Phase.
- Visuelle Regressionstests per Playwright-Screenshots für UI-Änderungen.
- Für jede Übernahme fremden Codes: Repository, Commit, Lizenz/SPDX, Modifikationen und Upstream-Strategie in `THIRD_PARTY.md` dokumentieren.
- Architekturentscheidungen als ADR unter `docs/adr/` festhalten.

## 7. Arbeitsweise bei Problemen

- Fehlschläge nicht überspielen. Ursache ermitteln, belegen, dann beheben.
- Wiederkehrende Stolpersteine in `docs/infra/INFRA.md` dokumentieren, damit sie sich nicht wiederholen.
- Wenn eine Anforderung technisch nicht erfüllbar ist, das sagen – nicht stillschweigend etwas anderes bauen.