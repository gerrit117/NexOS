# ADR 0002 – Privilegierter Helfer `nexos-broker`

**Status:** Entschieden · 13. Dezember 2026 · Entscheidung durch den Nutzer

## Ausgangslage

`nexos-web` läuft ohne Sonderrechte (siehe `SICHERHEIT.md` §3.1). Für Aufgaben wie „Container starten“, „Snapshot anlegen“ oder „Dienst neu starten“ braucht NexOS aber root-Rechte. Diese Rechte sollen in genau einem kleinen, gut prüfbaren Dienst liegen, nicht in der Weboberfläche.

## Entscheidung

### 1. Eigener Dienst

- Eigenes Go-Programm `nexos-broker` im selben Repo (`cmd/nexos-broker`), eigene systemd-Unit, eigenes Debian-Paket oder eigener Teil von `nexos`.
- Möglichst wenig Code: keine Weboberfläche, kein HTTP nach außen, keine Benutzerverwaltung.
- Läuft als root, aber eingesperrt (siehe Punkt 6).

### 2. Kanal: Unix-Socket

- Socket: `/run/nexos/broker.sock`, angelegt über systemd-Socket-Aktivierung (`nexos-broker.socket`).
- Rechte: `root:nexos-web`, Modus `0660`. Nur der Dienst `nexos-web` kann sich verbinden.
- Der Broker prüft bei jeder Verbindung zusätzlich `SO_PEERCRED`. Ist die UID nicht die von `nexos-web`, wird die Verbindung sofort getrennt und protokolliert.
- Nicht aus dem Netz erreichbar: kein TCP-Port, `RestrictAddressFamilies=AF_UNIX`.
- Protokoll: eine JSON-Anfrage pro Verbindung, mit Größenbegrenzung (64 KiB) und Zeitlimit.

### 3. Feste Liste erlaubter Aktionen

- Jede Aktion ist eine eigene Go-Funktion mit festem Namen, z. B. `system.service.restart`, `docker.container.start`, `zfs.snapshot.create`.
- Eingaben werden streng geprüft: Erlaubte Zeichen, Länge und Wertebereiche werden pro Feld festgelegt. Unbekannte Felder werden abgelehnt.
- Es gibt **keine** Aktion, die beliebige Befehle, Pfade oder Shell-Text annimmt.
- Programme werden nur mit fester Argumentliste gestartet (`exec`, nie über eine Shell). Wo es eine API gibt (Docker-Socket, D-Bus für systemd), wird die API benutzt.
- Für den Anfang (Phase 1) nur wenige, harmlose Aktionen, z. B. `broker.ping`, `system.info` und `system.service.restart` für eine feste Liste von NexOS-eigenen Diensten. Docker, ZFS und libvirt kommen jeweils mit eigener Prüfung dazu.

### 4. Rechteprüfung zweimal

- `nexos-web` prüft wie bisher die Rechte des angemeldeten Benutzers.
- Mit jeder Anfrage schickt `nexos-web` Benutzer-ID, Benutzername und die benötigte Berechtigung mit.
- Der Broker liest die Rechte dieses Benutzers selbst noch einmal **nur lesend** aus der Systemdatenbank und prüft sie erneut (Vorbild Proxmox/Cockpit). Jede Aktion hat eine fest zugeordnete Berechtigung.
- Grenze ehrlich benannt: Wird `nexos-web` vollständig übernommen, kann ein Angreifer die Benutzer-ID fälschen. Er bekommt dann trotzdem nur die Aktionen aus der festen Liste und nur mit geprüften Eingaben, aber keine root-Shell. Ein stärkerer Schutz (z. B. ein signiertes Sitzungs-Token, das der Broker selbst prüft) ist als spätere Ausbaustufe vorgesehen.

### 5. Protokoll

- Der Broker schreibt jede Anfrage ins Journal: Zeit, Benutzer, Aktion, geprüfte Eingaben, Ergebnis, Dauer. Auch abgelehnte Anfragen.
- Zusätzlich gibt er das Ergebnis an `nexos-web` zurück. `nexos-web` trägt es wie gewohnt in die Audit-Tabelle ein.
- Das Journal des Brokers ist die zweite, unabhängige Spur: `nexos-web` kann sie nicht verändern.

### 6. Einsperren mit systemd

Root, aber so eng wie möglich:

```ini
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateNetwork=yes          # braucht kein Netz, nur den Unix-Socket
RestrictAddressFamilies=AF_UNIX
CapabilityBoundingSet=CAP_DAC_READ_SEARCH  # einzige Fähigkeit, siehe unten
SystemCallFilter=@system-service
ReadOnlyPaths=/var/lib/nexos
```

**Nachtrag (Umsetzung):** `CAP_DAC_READ_SEARCH` ist nötig, weil die Datenbank `nexos-web` gehört (0600) und root ohne Fähigkeiten sie nicht lesen darf. Die Fähigkeit erlaubt nur Lesen, kein Schreiben. Die Datenbank wird zusätzlich mit `mode=ro` und `query_only` geöffnet. Auf `nexos-dev` geprüft, auch im WAL-Modus. `systemd-analyze security`: 1.1.

Jede weitere Lockerung (z. B. `CAP_SYS_ADMIN` für ZFS, Zugriff auf `/run/docker.sock`) wird erst mit der jeweiligen Aktion eingeführt und hier dokumentiert. Ziel bleibt ein möglichst niedriger Wert bei `systemd-analyze security`.

### 7. Wenn der Broker nicht läuft

- `nexos-web` läuft weiter. Aktionen, die den Broker brauchen, zeigen eine verständliche Meldung („Systemaktionen sind gerade nicht verfügbar“).
- Die Statusseite zeigt, ob der Broker erreichbar ist (`broker.ping`).

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| `nexos-web` mit `sudo` und einer sudoers-Liste | Regeln für Argumente in sudoers sind schwer sauber zu prüfen. `nexos-web` bräuchte `NoNewPrivileges=no`. |
| `nexos-web` in die Gruppe `docker` | Die Gruppe `docker` ist praktisch root. Ein Einbruch in die Weboberfläche wäre dann ein Einbruch ins System. |
| polkit + D-Bus allein | Gut für systemd, aber nicht für Docker, ZFS und libvirt. Mehr bewegliche Teile. Kann der Broker intern nutzen. |
| Lokaler TCP-Port | Ohne `SO_PEERCRED` ist nicht prüfbar, wer anfragt. Jeder lokale Prozess käme heran. |
| Fertiges Werkzeug (z. B. Cockpit-Bridge) | Zu groß, eigenes Rechtemodell, passt nicht zur festen Aktionsliste. |
| Broker in Rust | Möglich laut ADR 0001. Für Phase 1 Go, damit Code und Tests einheitlich bleiben. Ein späterer Umstieg bleibt offen, weil der Kanal klar abgegrenzt ist. |

## Folgen

- Neues Programm `cmd/nexos-broker`, neue Pakete `internal/broker` (Server, Aktionen) und `internal/brokerclient` (für `nexos-web`).
- Neue Units `nexos-broker.socket` und `nexos-broker.service` im Debian-Paket.
- Tests: Ablehnung fremder UIDs, unbekannter Aktionen, ungültiger Eingaben und fehlender Rechte; Größen- und Zeitlimits.
- `SICHERHEIT.md` §4: Der offene Punkt „Kanal zwischen `nexos-web` und `nexos-broker`“ wird nach der Freigabe als entschieden markiert.

**Nachtrag (service.restart):** Die erste root-Aktion `service.restart` startet nur Units aus einer festen Liste neu (vorerst nur `nexos-web.service`). Sie braucht das Recht `system.services.manage` und ruft `/usr/bin/systemctl restart --no-block -- <unit>` ohne Shell auf. Mit `--no-block` kann `nexos-web` sich selbst neu starten, ohne die eigene Anfrage abzubrechen. Die Unit des Brokers musste dafür nicht gelockert werden: `systemctl` erreicht systemd über `AF_UNIX`, und `SystemCallFilter` und `PrivateNetwork` stehen nicht im Weg. Weiterhin gilt nur `CAP_DAC_READ_SEARCH`. Auf `nexos-dev` live geprüft (PID-Wechsel, fremde Unit und unbekannter Benutzer abgelehnt). `nexos-web` schreibt vor und nach dem Aufruf einen Eintrag ins Audit.
