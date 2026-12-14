# ADR 0003 – Benachrichtigungszentrale und Messwerte

**Status:** Entwurf · 14. Dezember 2026 · Entscheidung durch den Nutzer (Umfang, feste Schwellwerte)

## Ausgangslage

Phase 2 verlangt eine Benachrichtigungszentrale (MASTERPLAN, Main-UI) und Temperatur- und Netzwerkwerte im Cockpit. Eine Meldung braucht Schweregrad, betroffene Ressource, Zeit, Diagnose, Handlungsempfehlung, Bestätigung und Verlauf. Kritische Fehler dürfen nicht nur eine rote Markierung ohne Erklärung sein.

## Entscheidung

### 1. Eine Meldung

| Feld | Bedeutung |
|---|---|
| `key` | Eindeutiger Schlüssel des Problems, z. B. `disk.full:/`. Pro Schlüssel gibt es höchstens eine **aktive** Meldung. |
| `severity` | `info`, `warning`, `critical` |
| `resource` | Betroffene Ressource, z. B. `Systemplatte`, `FRITZ!Box` |
| `title`, `diagnosis`, `recommendation` | Klartext auf Deutsch |
| `count` | Wie oft das Problem erneut festgestellt wurde |
| `first_seen`, `last_seen` | Zeiten |
| `acked_at`, `acked_by` | Bestätigung (leer = unbestätigt) |
| `resolved_at` | Ursache verschwunden (leer = aktiv) |

### 2. Regeln

- **Keine Dubletten:** Besteht das Problem weiter, erhöht jede Prüfung nur `count` und `last_seen`.
- **Selbstschließend:** Verschwindet die Ursache, wird `resolved_at` gesetzt. Die Meldung bleibt im Verlauf.
- **Kritisch bleibt sichtbar:** Eine kritische Meldung bleibt in der Liste, bis sie bestätigt ist, auch wenn die Ursache schon behoben ist.
- **Eskalation:** Steigt der Schweregrad einer bestätigten Meldung (z. B. Warnung → kritisch), wird sie wieder unbestätigt.
- **Wiederkehr:** Kommt ein behobenes Problem zurück, entsteht eine neue Meldung. Der Verlauf bleibt getrennt.
- **Aufbewahrung:** Behobene und bestätigte Meldungen werden nach 90 Tagen gelöscht.

### 3. Quellen (nur, was heute messbar ist)

| Quelle | Schlüssel | Schwere |
|---|---|---|
| Systemplatte voll | `disk.full:<Pfad>` | Warnung ab 85 %, kritisch ab 95 % |
| Hilfsdienst `nexos-broker` nicht erreichbar | `broker.down` | kritisch |
| FRITZ!Box nicht erreichbar | `fritzbox.unreachable` | Warnung |
| FRITZ!Box: Anmeldung abgelehnt | `fritzbox.auth` | Warnung |
| FRITZ!Box: **Zertifikat geändert** | `fritzbox.cert` | kritisch (sicherheitsrelevant) |
| Auftrag fehlgeschlagen | `job.failed:<id>` | Warnung, einmalig, wird nicht selbst behoben |

Schwellwerte stehen fest im Code und sind getestet. Einstellbar werden sie erst bei echtem Bedarf.

### 4. Technik

- Neue Tabelle `notifications` (Migration 6), Teilindex: ein aktiver Eintrag je `key`.
- Eigenes Paket `internal/notify`: Prüfungen im festen Takt (30 s), Auslösen und Schließen.
- Rechte `notifications.read` und `notifications.manage`, deny-by-default, serverseitig geprüft.
- Jede Bestätigung kommt ins Protokoll (`notification.ack`).
- API: Liste, Zähler, Bestätigen. Änderungen kommen als Server-Sent Events, nach dem Muster der Aufträge (Sitzung und Recht werden beim Heartbeat erneut geprüft).
- Oberfläche: Glocke mit Zähler, Seite „Meldungen“, Hinweis im Cockpit bei kritischen Meldungen.

### 5. Messwerte im Cockpit

- **Temperaturen** aus `/sys/class/hwmon`, **Netzwerkraten** des Servers aus `/proc/net/dev` (Differenz zweier Messungen).
- Fehlt ein Sensor oder eine Schnittstelle, steht „nicht verfügbar“. Es wird nie 0 angezeigt.
- Das Cockpit aktualisiert Status und Messwerte alle 5 Sekunden, die FRITZ!Box-Raten ebenfalls (die Box liefert sie im 5-Sekunden-Takt). Geräteliste und Routerstatus bleiben bei 30 Sekunden.

## Grenzen (ehrlich benannt)

- Die Test-VM `nexos-dev` hat keine Sensoren und keine echten Platten. Temperaturen und SMART sind dort nur gegen Testdaten prüfbar. Echte Messwerte gibt es erst auf echter Hardware.
- Platte-voll, Broker, FRITZ!Box und Aufträge lassen sich auf der VM echt prüfen.
- SMART und Poolzustand (ZFS) sind **nicht** Teil dieser Stufe. Sie kommen mit Phase 4.

## Folgen

- Neue Quellen brauchen nur eine Prüfung mit festem Schlüssel, keine Änderung am Datenmodell.
- Ohne Zustellung nach außen (E-Mail, Push) ist die Zentrale nur in der Oberfläche sichtbar. Push folgt mit der mobilen App.
