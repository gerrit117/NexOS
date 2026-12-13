# NexOS – Rechte- und Sicherheitsmodell

**Status:** Entwurf für Roadmap-Schritt 2 · 13. Dezember 2026
Enthält die Vorgaben des Nutzers und die Ergebnisse der Recherche, wie vergleichbare Systeme das lösen. Noch keine Umsetzung.

---

## 1. Vorgaben des Nutzers

**Weboberfläche**
- Nur root/Admin hat von Anfang an alle Rechte.
- Der Admin kann Rechte **einzeln** an andere Benutzer vergeben oder einen Benutzer **direkt zum Admin** machen.
- Bedienung einsteigerfreundlich. Fortgeschrittene Funktionen erscheinen erst, wenn im Profil der Schalter **„Erweitert“** eingeschaltet ist.

**Unter der Oberfläche (Linux)**
- Klare Regeln, welcher Dienst was ausführen darf.
- Kleine Dienste dürfen **nicht** mit root-Rechten laufen. Bei einem Einbruch soll ein einzelner Dienst nicht das ganze System übernehmen können.
- Was unter der Oberfläche passiert, muss **nicht** in der Weboberfläche auftauchen.

---

## 2. Wie es andere machen (Recherche)

| System | Lösung | Quelle |
|---|---|---|
| **Proxmox VE** | Zwei getrennte Dienste: `pveproxy` (Weboberfläche + API, läuft als normaler Benutzer `www-data` mit sehr wenigen Rechten) und `pvedaemon` (läuft als root, nur von innen über `127.0.0.1` erreichbar). Alles, was root braucht, gibt `pveproxy` an `pvedaemon` weiter. | pve.proxmox.com/pve-docs/pveproxy.8.html, pvedaemon.8.html |
| **Cockpit** | Webdienst `cockpit-ws` meldet den Benutzer an und startet für ihn eine eigene Sitzung. Admin-Aktionen nur, wenn genau dieser Benutzer auch auf dem System per `sudo`/polkit dazu berechtigt ist. | cockpit-project.org/guide/latest/privileges |
| **systemd** (Linux-Standard) | Jeder Dienst kann eingesperrt werden: eigener Benutzer, keine Möglichkeit, sich mehr Rechte zu holen (`NoNewPrivileges`), Systemdateien nur lesbar (`ProtectSystem=strict`), keine Sonderrechte (`CapabilityBoundingSet=` leer), nur erlaubte Systemaufrufe. | freedesktop.org/software/systemd/man/systemd.exec.html |
| **Docker** | Wer Docker steuern darf, ist **praktisch root**. Docker sagt selbst, dass nur vertrauenswürdige Benutzer den Docker-Dienst steuern sollen. | docs.docker.com/engine/security |

**Gemeinsames Muster:** Die Weboberfläche läuft mit wenig Rechten. Ein kleiner, getrennter Helfer erledigt nur die Aufgaben, die wirklich root brauchen. Alle anderen Dienste sind einzeln eingesperrt.

---

## 3. Vorschlag für NexOS

### 3.1 Aufteilung der Dienste

| Dienst | Läuft als | Darf | Darf nicht |
|---|---|---|---|
| `nexos-web` (Weboberfläche + API) | eigener Benutzer `nexos-web`, ohne Sonderrechte | Anmeldung prüfen, Rechte prüfen, Aufträge annehmen, Systemdatenbank lesen/schreiben | Systemdateien ändern, Docker direkt steuern, Programme als root starten |
| `nexos-broker` (privilegierter Helfer) | root, aber eingesperrt | Nur eine **feste Liste** erlaubter Aktionen (z. B. „Container starten“, „Snapshot anlegen“) | Freie Befehle ausführen; ist **nicht** aus dem Netz erreichbar, nur lokal über einen geschützten Kanal |
| Adapter (FRITZ!Box, DDNS, NPM …) | je eigener Benutzer | Nur ihr eigenes Gerät/ihren Dienst ansprechen | An Docker, ZFS oder Systemdateien heran |
| Apps (Nextcloud …) | in Containern, nicht als root, soweit möglich | ihre eigenen Daten | den Host steuern |

So bleibt der Schaden bei einem Einbruch in die Weboberfläche oder einen Adapter begrenzt. Der Angreifer bekommt nur dessen wenige Rechte, nicht root.

### 3.2 Der privilegierte Helfer (`nexos-broker`)

- Kennt nur festgelegte Aktionen mit geprüften Eingaben. Kein „führe diesen Befehl aus“.
- Prüft bei jedem Auftrag erneut, ob der Benutzer dazu berechtigt ist (Vorbild Proxmox/Cockpit).
- Schreibt jede Aktion ins Protokoll.
- Ist der **einzige** Dienst mit Zugriff auf Docker, ZFS und libvirt.

### 3.3 Einsperren der Dienste (systemd)

Jeder NexOS-Dienst bekommt standardmäßig mindestens:

```ini
NoNewPrivileges=yes        # kann sich keine zusätzlichen Rechte holen
ProtectSystem=strict       # Systemdateien nur lesbar
ProtectHome=yes            # kein Zugriff auf Benutzerverzeichnisse
PrivateTmp=yes             # eigener, getrennter Temp-Ordner
CapabilityBoundingSet=     # keine Sonderrechte
RestrictSUIDSGID=yes
SystemCallFilter=@system-service
```

Ausnahmen nur begründet und dokumentiert. Prüfung mit `systemd-analyze security` gehört zu den Tests.

### 3.4 Rechte in der Weboberfläche

- **Admin:** alles. Kann Rechte vergeben und weitere Admins ernennen.
- **Benutzer:** zunächst nichts (deny-by-default). Der Admin schaltet Bereiche einzeln frei, z. B. „Medien ansehen“, „Container neu starten“, „FRITZ!Box-Status sehen“.
- **Rollenvorlagen** (z. B. „Moderator“) sind nur Abkürzungen für eine Rechte-Sammlung.
- Jede Prüfung passiert **auf dem Server**. Ein ausgeblendeter Knopf allein schützt nichts.
- Admin-Rechte in der Weboberfläche bedeuten **nicht** automatisch einen root-Zugang zu Linux. Das ist eine eigene, besonders geschützte Freigabe.

### 3.5 Schalter „Erweitert“

- Pro Benutzer in den Profileinstellungen.
- **Aus (Standard):** Einfache Ansicht mit sinnvollen Voreinstellungen, Assistenten, verständlichen Texten.
- **An:** Zusätzliche Felder und Bereiche (z. B. Docker-Netzwerke, Ports, ZFS-Optionen, Logs, Terminal).
- Der Schalter ändert **nur die Ansicht, nicht die Rechte**. Wer keine Berechtigung hat, sieht auch mit „Erweitert“ nichts davon.

---

## 4. Offene Punkte

- ~~Kanal zwischen `nexos-web` und `nexos-broker`~~ – entschieden: Unix-Socket `/run/nexos/broker.sock` (`root:nexos-web`, 0660) mit Prüfung per `SO_PEERCRED`, siehe ADR 0002.
- Docker im Rootless-Modus für Apps prüfen (Docker bietet das offiziell an).
- Passkeys (WebAuthn) zusätzlich zur Zwei-Faktor-Anmeldung: später.

## Zwei-Faktor-Anmeldung (umgesetzt 13.12.2026)

- TOTP nach RFC 6238 (SHA-1, 6 Ziffern, 30 s, ±1 Zeitfenster). Jeder Code gilt nur einmal.
- Der Schlüssel wird mit AES-256-GCM verschlüsselt gespeichert und an den Benutzer gebunden. Der Hauptschlüssel liegt getrennt in `/var/lib/nexos/secret.key` (0600). Wer nur die Datenbank hat, etwa aus einem Backup, kann damit nichts anfangen.
- 10 Wiederherstellungscodes werden nur einmal angezeigt. Gespeichert wird nur ein HMAC-Wert, der an den Hauptschlüssel gebunden ist.
- Die Anmeldung läuft in zwei Schritten: Erst nach dem Passwort und einem gültigen Code entsteht eine Sitzung. Der Zwischenschritt läuft nach 5 Minuten oder 5 Fehlversuchen ab.
- Abschalten geht nur mit Passwort und Code. Ein Admin kann die 2FA anderer Benutzer zurücksetzen, die eigene nicht.
- Admins ohne 2FA sehen im Profil einen Warnhinweis.
- Alle Schritte werden protokolliert (`2fa.enable`, `2fa.disable`, `2fa.reset`, `auth.2fa`, `auth.login`).
- **Wichtig für Backups:** `secret.key` muss mitgesichert werden. Ohne die Datei ist jede 2FA nach einer Wiederherstellung unbrauchbar und muss neu eingerichtet werden.
- Verhalten bei Verlust des letzten Admin-Zugangs (Wiederherstellung über die Linux-Konsole).

## 5. Hinweis zur Test-VM

Auf `NexOS-Dev` ist der Benutzer `nexos` in der Gruppe `docker` und hat `sudo` ohne Passwort. Das ist **nur für die Entwicklung** so gewollt und widerspricht dem Modell oben. Im fertigen NexOS bekommt kein normaler Benutzer und kein Dienst außer dem Broker Docker-Zugriff.
