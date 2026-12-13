# ADR 0001 – Technik-Stack: Go, TypeScript/Svelte, SQLite

**Status:** Entschieden · 13. Dezember 2026 · Entscheidung durch den Nutzer

## Entscheidung

| Teil | Technik |
|---|---|
| NexOS-Kern (API, Anmeldung, Rechte, Jobs, Adapter für Docker, ZFS, VMs, FRITZ!Box, NPM) | **Go** |
| Weboberfläche | **TypeScript** mit **Svelte 5 / SvelteKit** (statischer Export) |
| Interne Systemdatenbank | **SQLite** |
| Datenbanken für Apps (z. B. Nextcloud) | getrennt: **PostgreSQL / MariaDB**, von NexOS verwaltet (siehe `MASTERPLAN.md` §18) |
| Bestehende Projekte (z. B. MediaManager-Fork, Python) | bleiben in ihrer Sprache und werden über Adapter angebunden |
| Optional später: kleiner privilegierter Baustein | Go, Rust als Option, falls dort zusätzliche Sicherheit gewünscht ist |

## Wie die Weboberfläche ausgeliefert wird

- Die Oberfläche wird beim Bauen einmal in normale Webdateien (HTML, CSS, JavaScript) übersetzt.
- Diese Dateien werden **in das Go-Programm eingebettet**. Der NexOS-Webdienst liefert sie selbst per HTTPS aus.
- Auf dem Server läuft **kein Node.js**. Es gibt einen Dienst weniger, der gepflegt und abgesichert werden muss.
- Der Browser stellt die Oberfläche dar und spricht ausschließlich über die NexOS-API mit dem Server.
- Ein vorgeschalteter Proxy (Nginx Proxy Manager) ist optional, nicht nötig.

## Begründung

- **Go passt zu den verwalteten Programmen.** Docker, Portainer, Restic, Prometheus und Caddy sind in Go geschrieben. Für Docker und libvirt gibt es offizielle Go-Bibliotheken.
- **Ein einziges Programm ohne Zusatzpakete.** Das vereinfacht Debian-Pakete, Updates und Rollbacks.
- **Schnelle Übersetzung, schlichte Sprache.** Gut für viele parallel arbeitende Agenten und für Reviews.
- **Rust nicht als Hauptsprache:** Die Geschwindigkeit ist hier nicht entscheidend, weil NexOS meist auf Festplatte, Netzwerk oder andere Dienste wartet. Der höhere Entwicklungsaufwand wäre dagegen dauerhaft spürbar.
- **SQLite für das System:** Eine Datei, kein eigener Dienst, einfach zu sichern. Für Benutzer, Rechte, Einstellungen und Protokolle eines Servers ausreichend. Wird SQLite später zu klein (z. B. Cluster), ist ein Wechsel auf PostgreSQL möglich und wird dann eigens entschieden.
- **Svelte:** Kompakt, schnell und bereits im MediaManager-Fork verwendet.

## Nachtrag 13.12.2026 (Umsetzung Prototyp)

- **Svelte 5 mit Vite statt SvelteKit.** SvelteKit fügt beim statischen Export ein eingebettetes Startskript in die Seite ein. Das verträgt sich nicht mit der strengen Sicherheitsrichtlinie (`script-src 'self'`), die nur Skripte aus eigenen Dateien erlaubt. Svelte mit Vite erzeugt reine Dateien ohne eingebettete Skripte. Für eine Verwaltungsoberfläche ohne Suchmaschinen-Optimierung fehlt dadurch nichts.
- **Go 1.26.** Die aktuellen Versionen der Bibliotheken (SQLite-Treiber, `golang.org/x/crypto`) verlangen Go 1.26. Debian 13 liefert Go 1.24. Go lädt die passende Version automatisch und geprüft über die offizielle Go-Prüfsummendatenbank. Die Version steht fest in `go.mod`.
- **SQLite ohne C-Code** (`modernc.org/sqlite`). Das Programm bleibt eine einzige Datei ohne Systembibliotheken (`CGO_ENABLED=0`).

## Folgen

- Go-Version und Build-Werkzeuge werden fest vorgegeben und in CI geprüft.
- Die Weboberfläche nutzt ausschließlich die öffentliche API. Keine versteckten Sonderwege (API-first).
- Code anderer Projekte wird nicht nach Go umgeschrieben, nur weil der Kern in Go ist.
