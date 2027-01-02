# API: Plugins und Navigation

Diese Seite beschreibt die Schnittstellen des Plugin-Kerns (ADR 0009, Phase 3a-1). Es gibt keine
OpenAPI-Datei im Projekt; diese Seite ist die Beschreibung, bis eine solche Datei eingeführt wird.
Alle Pfade verlangen eine Anmeldung (Sitzungs-Cookie). Ohne Sitzung antwortet der Kern mit 401.

Die geplanten Agentenschnittstellen und der optionale MCP-Zugang sind im [NexAI-Plan](NEXAI.md) beschrieben. Die dort vorgeschlagenen Pfade sind noch nicht verfügbar.

## GET /api/v1/navigation

Listet die Navigationseinträge der installierten Plugins, die der angemeldete Benutzer sehen darf. Die
Oberfläche baut daraus das Menü und lädt das Oberflächenpaket des Plugins nach.

**Sichtbarkeit**

- Es erscheinen nur Plugins im Zustand „aktiv“, die im Manifest einen `ui`-Block deklarieren.
  Eine Ausnahme gilt für das installierte Docker-Plugin. Bei `state` gleich `deaktiviert`,
  `fehler` oder `inkompatibel` liefert der Kern feste Einträge für Menü und Einstellungen.
  `bundle` und `element` bleiben leer. Der Kern zeigt den Hinweis selbst an.
  Ohne Manifest entfallen beide Einträge nach dem nächsten Scan. Fehlt die Engine an beiden
  Paketpfaden `/usr/bin/dockerd` und `/usr/sbin/dockerd`, entfallen sie ebenfalls.
  Ein gestoppter Dienst oder ein fehlender Socket ändert die Sichtbarkeit nicht.
  Die Oberfläche aktualisiert die Navigation beim Fensterfokus und in einem sichtbaren Tab jede Minute.
- Admins sehen alle Einträge. Andere Benutzer sehen ein Plugin nur, wenn sie mindestens ein Recht
  dieses Plugins haben. Das ist dieselbe Regel wie bei der Weiterleitung unter
  `/api/v1/plugins/{name}/…`.
- Bei inaktivem Docker erlaubt ein gespeichertes `docker.read` nur die Anzeige des Hinweises.
  Die Plugin-API und das Bundle bleiben gesperrt. Entfernte Plugins erscheinen nie.

**Antwort 200**

```json
{
  "items": [
    {
      "plugin": "beispiel",
      "title": "Beispiel",
      "label": "Beispiel",
      "path": "/beispiel",
      "bundle": "/plugins/beispiel/ui/index.js",
      "element": "nexos-plugin-beispiel"
    }
  ],
  "settings": [
    {
      "plugin": "beispiel",
      "title": "Beispiel",
      "label": "Beispiel",
      "bundle": "/plugins/beispiel/ui/index.js",
      "element": "nexos-plugin-beispiel"
    }
  ]
}
```

| Feld | Bedeutung |
|---|---|
| `plugin` | Name des Plugins (Ordnername, eindeutig) |
| `title` | Anzeigename des Plugins aus dem Manifest |
| `label` | Beschriftung des Menüeintrags (`ui.nav[].label`) oder Abschnitts (`ui.settings.label`) |
| `path` | Nur bei `items`, Pfad der Seite in der Oberfläche (`ui.nav[].path`) |
| `bundle` | Pfad des Oberflächenpakets, abrufbar über `GET /plugins/{name}/ui/{file...}` |
| `element` | Name des Custom Elements, das die Seite darstellt (`ui.element`) |

`items` ist immer ein Array, bei keinem sichtbaren Plugin leer (`[]`). Hat ein Plugin mehrere
`nav`-Einträge, erscheint jeder als eigener Eintrag.

`settings` enthält höchstens einen Abschnitt je sichtbarem Plugin mit `ui.settings`.
Fehlt das Feld bei älteren Servern, behandelt die Oberfläche es als leere Liste.
Unter `#/settings/<plugin>` lädt der Kern dasselbe Element wie im Menü und setzt zusätzlich
`view` auf `settings`. Ohne diese Eigenschaft zeigt das Element den Betrieb.
Die Router-Anbindung bleibt Administratoren vorbehalten.

**Fehler:** 401 ohne gültige Sitzung.

**Pfadwahl:** Der Pfad liegt bewusst unter `/api/v1/navigation` und nicht unter
`/api/v1/plugins/nav`. Unter `/api/v1/plugins/{name}/…` leitet der Kern an Plugins weiter; ein
Plugin namens `nav` würde mit einem solchen Pfad kollidieren.

## Weitergeleitete Pfade

- `/api/v1/plugins/{name}/…` leitet die Anfrage an das aktive Plugin durch. Der Kern prüft vorher
  Sitzung und Recht; Admins dürfen immer, andere Benutzer brauchen mindestens ein Recht des
  Plugins. Ist das Plugin nicht aktiv, antwortet der Kern mit 503, bei fehlendem Recht mit 403,
  bei unbekanntem Plugin für Admins mit 404.
- `enable` und `disable` sind unter `/api/v1/plugins/{name}/` für den Kern reserviert, für alle
  Methoden. Nur `POST` ist belegt; jede andere Methode beantwortet der Kern mit 405 und
  `Allow: POST` (auch ohne Anmeldung) und reicht sie nie an ein Plugin weiter.
- Eine `Location` in der Antwort eines Plugins nimmt der Kern nur an, wenn sie ein Pfad mit genau
  einem führenden Schrägstrich ohne Punktsegmente ist. Er setzt das Präfix des Plugins davor.
  Alles andere beantwortet er mit 502. Diese Antwort-Header gibt er nie weiter: `Set-Cookie`,
  `Refresh`, `Access-Control-*`, `Link`, `Content-Location`, `Clear-Site-Data`,
  `Strict-Transport-Security` und `Server-Timing` (Sperrliste, keine Allowlist).
- Gleichzeitig offene Ereignisströme sind begrenzt: standardmäßig 8 je Plugin und 64 insgesamt.
  Darüber antwortet der Kern mit 429.
- `GET /plugins/{name}/ui/{file...}` liefert Dateien des Oberflächenpakets eines aktiven Plugins,
  nur an Admins und Benutzer mit einem Recht des Plugins. Allen anderen antwortet der Kern mit 404,
  genau wie bei einem unbekannten oder nicht aktiven Plugin.

## GET /api/v1/plugins/docker/status

Nur mit `docker.read`. Der Dienst prüft die Docker-Engine über die bestehende
Leseabfrage `/info`. Es werden keine Containerdaten an die Oberfläche übertragen.

```json
{
  "reachable": true,
  "engineVersion": "27.0.1",
  "socket": "/var/run/docker.sock",
  "pluginVersion": "0.2.2~dockerui3"
}
```

`socket` bezeichnet den konfigurierten Engine-Socket. `pluginVersion` stammt aus
dem laufenden Plugin. Scheitert die Abfrage der Engine, antwortet das erreichbare
Plugin weiterhin mit 200, `reachable: false` und leerer `engineVersion`.
Das sagt nichts über die Ursache oder den Zustand der systemd-Unit aus.
Ohne Sitzung gilt 401, bei fehlendem Leserecht im Plugin 403. Die Sichtbarkeitsregeln
des Kerns greifen bereits vor der Weiterleitung.

## Docker-Dienst und Autostart

`GET /api/v1/system/docker` und `POST /api/v1/system/docker` gehören zum Kern.
Voraussetzungen sind ein aktives Docker-Plugin, eine installierte Engine und die Rechte
`docker.admin` und `docker.read`. Administratoren besitzen beide Rechte.
Der Broker prüft `docker.admin` unabhängig in der Datenbank. Das Plugin behält seinen
reinen Lesezugriff. Seine eigene Aktivierung unter `/plugins/docker/enable` oder
`/plugins/docker/disable` ist unabhängig vom Zustand der Engine.

GET liefert den Zustand der beiden systemd-Units und die Containerzahlen aus der
lesenden Plugin-Abfrage `/info`. Bei gestoppter Engine entfallen Zugriffe für die Zählung.

```json
{"active":true,"socket":true,"autostart":true,"mixed":false,"running":2,"paused":1}
```

`socket` bezeichnet hier die Aktivität von docker.socket. `mixed` bedeutet, dass nur
eine der beiden Units für den Systemstart aktiviert ist. Unbekannte Zahlen sind `null`.

POST erwartet JSON mit `action`. Erlaubt sind `start`, `stop`, `restart`, `enable`
und `disable`. Start und Stopp betreffen Dienst und Socket zusammen, damit Zugriffe
die gestoppte Engine nicht wieder starten. Neustart betrifft den laufenden Dienst.
Enable und Disable ändern nur den Autostart beider Units.

Vor Stopp oder Neustart GET erneut lesen und die Zahlen zur Bestätigung anzeigen.
Beispiel für einen bestätigten Stopp mit den obigen Werten

```json
{"action":"stop","confirmed":true,"running":2,"paused":1}
```

Der Server prüft unmittelbar vor dem Broker-Aufruf die Zahlen erneut. Bei einer
Änderung folgt 409, bei unbekannten Zahlen einer aktiven Engine 503. Eine neue
Bestätigung ist erforderlich. Falls nur der Socket aktiv ist, kann er mit bestätigtem
Stopp und beiden Zählern auf `null` abgeschaltet werden. Fehlende Bestätigung oder
ungültige Aktion ergeben 400, fehlende Rechte 403. Bei 502 ist der tatsächliche
Zustand erneut zu lesen. Erfolg liefert 200 mit dem nachgeprüften Zustand.
Der Kern protokolliert angeforderte Änderungen und deren Ergebnis im Audit-Protokoll.

## Docker-Hub-Assistent

Für die folgenden Routen sind ein aktives Plugin, die Engine-Installation und
`docker.read` sowie `docker.admin` nötig. Der Webdienst sucht auf Docker Hub.
Der Browser sendet keine beliebige URL an den Server.

| Anfrage | Ergebnis |
|---|---|
| `GET /api/v1/system/docker/hub?q=nginx` | Bis zu zwölf öffentliche Treffer mit Kurzbeschreibung und Kennzeichnung offizieller Images |
| `GET /api/v1/system/docker/hub?repo=library/nginx` | Bis zu 60 aktuelle Tags. Weitere Tags können eingegeben werden. |
| `GET /api/v1/system/docker/hub?repo=library/nginx&tag=alpine` | Manifest- oder Indexdigest, Port- und Volume-Vorschläge sowie Namen der im Image definierten Variablen für Linux auf der Serverarchitektur |
| `POST /api/v1/system/docker/install` | Bei Erfolg 202 mit `id` des Hintergrundauftrags |
| `GET /api/v1/system/docker/install/{id}` | Status des eigenen Docker-Auftrags mit `state`, `message`, `progress` und ggf. `error` |

Die Vorschau überträgt keine Dateisystemschichten. Image-Metadaten bilden nicht
jede anwendungsspezifische Option ab. Die Dokumentation des Herausgebers ist
direkt aus dem Assistenten erreichbar. Docker Hub kann anonyme Anfragen begrenzen.

### Felder des Installationsauftrags

- `repo`, `tag`, `digest` aus der Vorschau und ein eindeutiger `name`.
- `env` ist eine Liste aus `key` und einzeiligem `value`. Die Werte sind keine
  vertrauliche Ablage. Docker speichert sie in der Containerkonfiguration.
- `ports` enthält `host` (1024 bis 65535), `container` (1 bis 65535), `protocol`
  (tcp oder udp) und `ip` (127.0.0.1 oder 0.0.0.0). Die Prüfung auf freie Ports
  erfolgt beim Absenden und nach dem Pull. Letztlich entscheidet die Engine.
- `mounts` enthält `type` (bind oder volume), `source` (ein Name), `target`
  (absoluter Containerpfad) und `readOnly`. Bind-Quellen liegen direkt unter
  `/nexdata/appdata/`. Volumes heißen `nexos-<Containername>-<Quelle>`.
- `network` ist bridge oder none. `restart` ist no, on-failure, always oder
  unless-stopped. `cpus` und `memory` (MiB) sind optional, 0 bedeutet unbegrenzt.

Die Aktion `docker.install` protokolliert Name und Image, keine Variablenwerte.
Der Broker prüft die feste Optionsliste für Pull und Erstellung erneut. Bei einem
Startfehler kann ein angelegter Container zurückbleiben. Es gibt keine automatische
Entfernung vorhandener Container oder Daten.

### Verwaltung ab dockerui9

Alle folgenden Pfade beginnen mit `/api/v1/system/docker` und erfordern wie die Installation ein aktives Plugin, `docker.read` und `docker.admin`.

| Methode und Pfad | Inhalt |
| --- | --- |
| GET /managed | NexOS-Container mit ID, Name und Status, ohne Sicherungen und Zwischenstände |
| GET /managed?id=… | `plan` und `running`. Variablen erscheinen mit leerem Wert und `keep: true`. |
| GET /folders?path=… | Unterordner relativ zu /nexdata/appdata, ohne symbolische Links |
| GET /templates | Eigene Vorlagen als Zuordnung von Name zu Plan |
| POST /templates | `{name,plan}` speichert eine neue Vorlage, `{name,remove:true}` entfernt nur die eigene Vorlage. Die Werte der Variablen und die Container-ID werden verworfen. |
| GET /catalog | Lokale App-Auswahl mit Image, Beschreibung, Portpaar, Volume-Ziel und erforderlichen Variablen |

Bei POST /install identifiziert `replace` den bisherigen Container mit seiner vollständigen ID. Name, Repository und Tag bleiben fest. Bestehende Werte mit `keep: true` werden im Broker aus dem Original übernommen. Ohne keep ersetzt der übergebene Wert die bisherige Angabe. Fehlende Einträge fallen auf die Image-Vorgabe zurück. Bei identischem Digest verwendet NexOS das lokale Image. Für Updates vergleicht die Oberfläche den Digest mit GET /hub?repo=…&tag=… und übergibt nach Bestätigung den neuen Digest. Ein neuer Index kann auch nur andere Plattformen betreffen.

Bind-Quellen unterstützen jetzt bis zu acht relative Pfadsegmente mit insgesamt höchstens 240 Zeichen. Neue Ordner entstehen durch Docker beim Erstellen. Verzeichnisse mit mehr als 1000 Einträgen bitte über die direkte Eingabe wählen.

Der Ersatz wird vor dem Stopp vorbereitet. Der bisherige Container bleibt nach dem Wechsel mit deaktivierter Neustartrichtlinie unter nx-backup- und den ersten zwölf ID-Zeichen erhalten. Das belegt Speicher. Bei einem Fehler während des Wechsels versucht der Broker, den Ausgangszustand wiederherzustellen. Ein erfolgreicher Docker-Start garantiert keine spätere Anwendungsbereitschaft. Daten in eingebundenen Verzeichnissen und Volumes werden nicht gesichert oder zurückgesetzt.

### Aktionen und Sicherungen ab dockerui10

Die Containerliste des Docker-Plugins liefert die optionalen Felder `managed`, `backup`, `original`, `originalPolicy` und `webUI`. Die UI trennt Sicherungen von gewöhnlichen Containern. Die Übersicht zählt wie Docker auch gestoppte Sicherungen. Für die WebUI kann der Installationsplan einen veröffentlichten TCP-Host-Port als `http:8080` oder `https:8443` angeben. Leer bedeutet automatische Erkennung, `none` deaktiviert den Link. Das Ziel verwendet den NexOS-Host. Lokale Bindungen werden nur gekennzeichnet.

`POST /api/v1/system/docker/container` setzt ein aktives Plugin, `docker.read` und `docker.admin` voraus. Gefordert sind die vollständige `id`, `name`, der erwartete `state` und `action`. Außer beim Start muss `confirm` dem Namen entsprechen. Der Broker prüft die tatsächliche Identität und das Verwaltungslabel erneut. Bei einer Abweichung die Liste neu laden. Die API schreibt die Aktion ins Auditprotokoll. Erfolgreiche Aufrufe liefern HTTP 200. Bearbeiten verwendet weiterhin GET /managed und POST /install.

| action | Bedingung und Wirkung |
| --- | --- |
| start | Erstellt oder beendet, keine Sicherung |
| stop, restart | Nur laufende verwaltete Container |
| remove, discard | Nur gestoppte oder erstellte Container bzw. Sicherungen. Die interne Schreibschicht geht verloren. Kein Entfernen von Images, Volumes oder Host-Ordnern. |
| restore | Gestoppte Sicherung. `target` entspricht dem gespeicherten Namen. Existiert eine aktuelle Instanz, müssen `current` und `currentState` deren vollständige ID und Status enthalten. Die aktuelle Instanz wird selbst zur Sicherung. |

Bei früheren Sicherungen ohne Namensinformation ist nur die Wiederherstellung unter einem freien Namen möglich. Es gibt keinen automatischen Start bei Wiederherstellung ohne aktuelle Instanz. Bei neuen Sicherungen gilt nach dem Wechsel wieder die ursprüngliche Neustartrichtlinie. Ein Containerwechsel setzt gemeinsam genutzte Anwendungsdaten nicht zurück.

### Image-Updates ab dockerui11

Alle drei Methoden unter `/api/v1/system/docker/updates` verlangen das aktive Plugin und die Rechte docker.read und docker.admin.

| Methode | Funktion |
| --- | --- |
| GET | Liefert schedule, zone, last, lastAuto, busy, only und results je vollständiger Container-ID. installing und failed betreffen den laufenden Webdienst. Zeitstempel in Unix-Sekunden. |
| PUT | Speichert den vollständigen Prüfplan. enabled und notify sind boolesch, hour ist HH:MM in Serverzeit, interval ist 6, 12 oder 24 Stunden. |
| POST | Startet eine Prüfung für alle mit `{}` oder für einen Container mit `{"id":"…"}`. Antwort 202, bei laufender Prüfung 409. GET bis busy=false abfragen. |

Standard ist täglich 04:00 Uhr mit Meldungen. Bei einem Neustart nach einem noch nicht ausgeführten Termin desselben Tages wird der Lauf nachgeholt. Die Terminprüfung beginnt nach zehn Sekunden und läuft jede Minute. Bei Fehlern gibt es frühestens nach zwei Minuten einen einmaligen zweiten Versuch. Manuelle Prüfungen bleiben auch ohne Zeitplan verfügbar. Es gibt keine automatische Installation.

Der Webdienst liest verwaltete Container über das Docker-Plugin. Sicherungen und fremde Container werden übersprungen. Für ältere Container ohne Tag wird nur eine eindeutige lokale Zuordnung übernommen. Die Abfrage sendet Repository und Tag an Docker Hub. Sie lädt ausschließlich Metadaten. Ein geänderter Index kann nur eine andere Plattform betreffen. Der normale Assistent prüft vor der Installation die Serverplattform und erfordert eine Bestätigung.

Die Meldungszentrale gleicht neue und erledigte Hinweise im normalen 30-Sekunden-Takt ab. Fehler in der Abfrage setzen eine zuvor erkannte neuere Version nicht zurück. Die Ergebnisliste und der Zeitplan überstehen einen Neustart. Das Entfernen oder Ersetzen eines Containers bereinigt dessen alten Prüfstand.

Vorlagen des App-Katalogs stehen in [internal/api/catalog](../internal/api/catalog/README.md).

## Docker-Ansicht und Netzwerke ab dockerui13

GET und PUT /api/v1/system/docker/layout erfordern docker.read und das aktive Plugin. Die Ansicht gehört zum angemeldeten Benutzer. Die Antwort enthält revision, folders und cards. PUT übermittelt die vollständige Ansicht mit der zuletzt gelesenen Revision. Eine veraltete Revision ergibt 409. Ein Ordner enthält name, icon und closed. Die Karten sind nach technischem Docker-Namen indiziert und enthalten alias, icon, folder und tags. Ein leerer Ordnername an einer Karte bedeutet keine Zuordnung. Zulässig sind 128 Ordner, 2000 persönliche Karten und zwölf Tags je Karte. icon enthält ein kurzes Textsymbol.

Ab organize1 enthält die Ansicht optional mode (tiles, list, compact) sowie die Schalter cpu, ram und network. Die Karten unterstützen favorite, pinned und rank (0 bis 2000, aufsteigend, 0 bedeutet alphabetisch nach den manuell sortierten Karten). Ordner und Karten können zusätzlich picture enthalten, ein Base64-kodiertes PNG ohne URL-Präfix mit höchstens 96 × 96 Pixeln und 48 KiB kodierter Länge. Die vollständige PUT-Anfrage ist auf 2 MiB begrenzt. Bestehende Ansichten ohne diese Felder starten mit Kacheln und ausgeschalteten Messwerten. [Bedienung und Messintervalle](adr/0024-docker-organisation.md).

GET /api/v1/plugins/docker/networks kennzeichnet von NexOS verwaltete lokale Bridge-Netze mit managed. POST /api/v1/system/docker/network erfordert docker.admin und docker.read. Für create ist name mit dem Präfix nx- erforderlich. Für remove sind zusätzlich id (vollständig) und confirm (exakter Netzwerkname) erforderlich. Der Broker prüft Treiber, Geltungsbereich, Kennzeichen, ID und Belegung erneut. Fremde Netze bleiben schreibgeschützt. Im Installationsplan ist network entweder bridge, none oder der Name einer von NexOS angelegten Bridge. Die Wahl eines Netzes erzeugt keine Portbindung.

## Lesende Speicherübersicht ab nas1

GET /api/v1/storage erfordert storage.read oder Administratorrechte. Der Endpunkt hat keine Eingabeparameter und keine Schreibmethode. Die Antwort wird mit Cache-Control no-store ausgeliefert. Ohne Anmeldung gilt 401, ohne Berechtigung 403. Kann lsblk den Bestand nicht liefern, antwortet der Dienst mit 503.

- at enthält den Messzeitpunkt in UTC. warnings enthält Hinweise auf unvollständige Erkennung.
- disks enthält Laufwerke mit verschachtelten children, Typ, Anschluss, Gerätekennung, Modell, Seriennummer, system, ro, rm, pools und temperature in °C. size, fssize, fsused und fsavail sind Bytes. Unbekannte Messwerte bleiben null. Leere Texte sind fehlende Angaben.
- pools enthält erkannte ZFS-Namen, state aus der Kernelstatistik, members anhand der Signatur und datasets mit source, target, used und avail. Nur eingehängte Datasets erscheinen. Die Werte für verfügbaren Platz dürfen nicht addiert werden.

Ein Dateisystem ohne erkennbare Signatur kann weiterhin Daten enthalten. Ein Gerät ohne Systemmarkierung ist kein freigegebenes Installationsziel. Siehe ADR 0010.

candidates enthält die lesende Vorauswahl für den Importassistenten. disk, device, size, layer, uuid, open, pool und blocked beschreiben das sichtbare Gerät. open betrifft die erkannte LUKS-Zuordnung. Bei geschlossenem LUKS bleibt pool leer. Eine leere Sperrbegründung erlaubt ausschließlich die Auswahl zur Vorprüfung. Ein Import- oder Schlüsselendpunkt existiert in nas1 nicht.

Ab nas2 kann jedes Gerät in GET /api/v1/storage ein Objekt smart mit state und at (UTC) enthalten. Mögliche Zustände sind passed, warning, failed, standby, unsupported, stale und unknown. Bei unknown ohne Messung ist at der Go-Nullzeitpunkt. Für nicht unterstützte Anschlüsse fehlt smart. Fehlende Zähler sind unbekannt. Die Felder hours, cycles, reallocated, pending, offline, mediaErrors, used, spare und critical hängen vom Gerät ab. used und spare sind Prozentwerte. temperature ist die Temperatur in °C. GET liest den letzten Stand und führt keine SMART-Befehle aus.

### Speicher ab nas3

GET /api/v1/storage ergänzt stats mit Name, GUID als Text, Zustand, Rohkapazität, Belegung und freiem Platz in Bytes, Schreibschutz, Gruppen und Fehlerzahl. canCheck gilt für Administratoren über HTTPS mit konfiguriertem Broker. Jede Anfrage wird erneut autorisiert.

GET /api/v1/storage/history?id=… erfordert storage.read und die hexadezimale Kennung smart.id. Die Antwort enthält bis zu 30 Tage Messwerte. Fehlende Messwerte werden nicht ergänzt.

POST /api/v1/storage/check erfordert HTTPS und Administratorrechte. devices enthält 1 bis 32 Objekte mit device und uuid aus dem Inventar. key enthält die gemeinsamen Schlüsselbytes in Base64, bei unverschlüsselten Geräten einen leeren String. Maximal 1 MiB Schlüsselmaterial. Die erste Anfrage mit leeren Feldern guid und confirm sucht den Pool. Für den Prüfimport sind dieselbe Auswahl, erneut der Schlüssel, die zurückgegebene guid und der exakte Poolname als confirm erforderlich. Die Antwort enthält name, guid, count, checked sowie nach dem Prüfimport groups, datasets und encrypted. 400 bedeutet ungültige Eingabe, 409 einen Prüfkonflikt und 503 fehlende Dienstverbindung. Keine dauerhafte Übernahme.

### Speicherverwaltung ab nas4

GET /api/v1/storage ergänzt stats um layout mit Gerätegruppen, Pfaden, Status und Fehlerzählern sowie filesystems mit Dataset-ID, Limit, Kompression, Schlüsselzustand, Snapshots und optionaler Ordnerzuordnung. Die IDs sind Dezimalstrings.

Die folgenden Endpunkte erfordern Administratorrechte und HTTPS. Antworten werden nicht zwischengespeichert.

- GET /api/v1/storage/options liefert drives mit device, serial, seq und size sowie registrierte pools. Der Zustand eines Pools ist unabhängig von seiner Registrierung.
- `startup[]` nennt pro Registrierung `guid`, `name`, `auto`, `state` (offline, locked, pending, ready, blocked), ggf. `problem`, `keys` mit Kennung, Format und Status sowie `links` mit Einhängezustand, SMB, Docker und bekannten Containern. Listen können null sein. Bei `unknown` ist die Containerabfrage fehlgeschlagen. Es werden keine Schlüssel ausgeliefert.
- Über `storage/manage` aktiviert `op=auto` mit `auto=true` den Poolstart. Ausschalten entfernt hinterlegte Schlüssel. `resume` verbindet erneut oder entsperrt mit `datasetId` (ZFS-GUID oder `luks`) und `key` als Base64. Nur beim Entsperren mit aktiviertem Poolstart kann `remember=true` den Schlüssel hinterlegen. `forget` entfernt den Eintrag für `datasetId`. Nach Fehlern Optionen neu laden, da einzelne Datasets bereits verfügbar sein können.
- GET /api/v1/storage/progress?id=… liefert Gerätestatus für die aktuelle job-Kennung der Prüfung. Für die Übernahme zusätzlich manage=1 setzen. Es gibt keinen Verlauf von Schlüsseln.
- POST /api/v1/storage/manage verlangt op, name und confirm mit dem Wert aus op, Leerzeichen und Poolname. Unbekannte Felder und Aktionen werden abgelehnt. Alle Aktionen außer create erfordern die Pool-GUID in guid.
- import verwendet zusätzlich input mit der vollständigen bestätigten Prüfanfrage. Die Geräte werden erneut geprüft. create benötigt drives aus options sowie level aus single, mirror, raidz1, raidz2 oder raidz3. key ist optionales Base64-kodiertes Material für die ZFS-Passphrase.
- Ab nas7 startet `scrub` eine Poolprüfung. `scrubPlan` setzt für den Pool `rule.every` auf off, weekly oder monthly und `rule.hour` auf 0 bis 23 UTC. GET /api/v1/storage liefert dazu `stats[].scan` und `scrubPlan`.
- `plan` verlangt dataset und datasetId. Für Snapshots sind zusätzlich hourly und daily erlaubt. `rule.keep` ist 0 für unbegrenzte Aufbewahrung oder 1 bis 1000 zusammen mit `prune=true`. Abschalten mit off und keep 0. Die Anzeige unter `filesystems[].plan` enthält next und last als Unix-Sekunden und ggf. warning. `snapshotBytes` gibt den Gesamtplatz aller Snapshots des Datasets an.
- `recover` verwendet dataset, datasetId, snapshot, snapshotId aus `filesystems[].snapshotIds` und child als neuen Klonnamen. Siehe [ADR 0014](adr/0014-zfs-schutz.md).
- Alle weiteren Dataset-Aktionen benötigen dataset und datasetId eines registrierten aktiven Pools. unlock lädt key am Verschlüsselungsstamm. mount verwendet einen festen Zielpfad aus der Dataset-ID. snapshot benötigt child als Snapshot-Namen. dataset und folder legen ein Unter-Dataset mit child an. settings ändert den Bestand. limit ist ein Bytewert, 0 entfernt das Limit. compression unterstützt lz4, zstd, on und off.
- folder und share verwenden folder mit name, description, icon und docker. share ordnet ein vorhandenes Unter-Dataset zu. unshare entfernt die Zuordnung. SMB und Docker werden dadurch nicht aktiviert.

Siehe [ADR 0011](adr/0011-speicherverwaltung.md) für Grenzen und Teststand.

### Frühere Versionen ab nas17

- `POST /api/v1/storage/files` mit `{"op":"versions","id":"123"}` liefert die Snapshots des Freigabe-Datasets mit id, name und created in absteigender Erstellungsreihenfolge.
- Die Aktionen list und read akzeptieren zusätzlich version als Snapshot-GUID. Die bisherigen Pfad- und Blockgrenzen bleiben bestehen. Schreibaktionen mit version sind unzulässig.
- `POST /api/v1/storage/transfers` akzeptiert beispielsweise `{"source":"123","target":"123","version":"456","path":"Fotos/a.jpg","to":"Fotos/a.jpg","conflict":"replace","safety":true}`. Der Broker kopiert vom Snapshot zum aktuellen Ziel. safety ist optional und erstellt vorab einen Snapshot des Ziel-Datasets. move ist mit version unzulässig. Der Auftrag bleibt vom Typ files.copy. [Grenzen und Abnahme](adr/0023-fruehere-versionen.md).

### Freigaben warten ab nas16

`GET /api/v1/storage/options` ergänzt startup um maintenance und statusUnknown sowie links um running, sessions und trashBytes. Fehlt trashBytes, ist die Größe unbekannt.

`POST /api/v1/storage/manage` nutzt HTTPS, Administratorrechte und die bestehende Bestätigung aus Aktion und Poolname.

- `{"op":"impact","name":"archiv","guid":"42","confirm":"impact archiv"}` liefert die Vorschau mit folders, containers, smb, nfs, sessions, files, transfers und revision. Aktive Dateiaktionen liefert `GET /api/v1/jobs?active=1&limit=1`.
- `detach` mit `confirm: "detach archiv"` und revision aus der Vorschau hängt ausschließlich die aufgelisteten Freigaben aus. Der Pool bleibt importiert.
- `reconnect` mit `confirm: "reconnect archiv"` stellt die Einhängungen und ausstehenden Starts wieder her. Beide Änderungsaktionen benötigen ebenfalls name und guid. [Ablauf und Grenzen](adr/0022-freigaben-wartung.md).

### Netzwerkfreigaben ab nas15

`POST /api/v1/storage/files` erfordert HTTPS und Administratorrechte.

- `{"op":"connections"}` liefert den SMB-Status mit active, sessions und files. Die Zuordnung kann bei mehrdeutigen Sitzungen leer bleiben.
- `info` enthält zusätzlich timeMachineAvailable, nfsAvailable, nfsActive und nfs mit enabled, auto und rules nach Dataset-ID. rules kann vor der ersten Einrichtung null sein.
- `policy` akzeptiert in policy zusätzlich timeMachine. Das Feld erfordert smb und effektiven Schreibzugriff.
- `{"op":"nfsPolicy","id":"123","enabled":true,"nfs":{"clients":["192.168.1.25"],"write":false}}` speichert eine Regel. Der Broker vergibt die Export-ID. enabled false entfernt die Regel. Die letzte Entfernung schaltet den Dienst aus.
- `{"op":"nfsNetwork","enabled":true,"auto":false}` steuert den Dienst. [Voraussetzungen und Rechte](adr/0021-netzwerkfreigaben.md).

### Übertragungen und Papierkorb ab nas14

Für `POST /api/v1/storage/transfers` ist `batch` eine optionale gemeinsame Kennung aus 36 kleinen Hexadezimalzeichen oder Bindestrichen. Sie dient nur der Gruppierung aktiver Aufträge.

`GET /api/v1/jobs/{id}/transfer` liefert dem erstellenden Administratorkonto über HTTPS die gespeicherte Übertragungsanfrage, einschließlich der relativen Pfade und Dataset-IDs. Interne Sitzungskennungen und Konfliktantworten bleiben privat. Nach Abschluss ist die Anfrage nicht mehr verfügbar.

`POST /api/v1/storage/files` unterstützt `{"op":"retention","id":"123"}` zum Lesen und `{"op":"setRetention","id":"123","days":30}` zum Ändern der Frist. Die Antwort enthält `days`. Zulässig sind 0 für unbegrenzt sowie 7, 30 und 90 Tage. [Verhalten und Grenzen](adr/0020-dateimanager.md).

### Ordner und Dateikonflikte ab nas12

`POST /api/v1/storage/transfers` unterstützt bei Ordnern `conflict: "merge"` mit verpflichtender Dateiregel `fileConflict`. Beispiel für die interaktive Auswahl bei jedem Dateikonflikt

```json
{"source":"123","target":"456","path":"Sommer","to":"Archiv/Sommer","directory":true,"conflict":"merge","fileConflict":"ask"}
```

Bei einzelnen Dateien steht die Regel direkt in `conflict`. Zulässig sind `ask`, `keep`, `skip`, `identical` sowie bei Kopien zusätzlich `newer` und `replace`. [Regeln und Testgrenzen](adr/0019-ordner-zusammenfuehren.md).

Ein Auftrag mit offener Auswahl meldet `state: "paused"` und `needs_decision: true`. Nur das erstellende Administratorkonto darf über HTTPS die folgenden Endpunkte nutzen.

- `GET /api/v1/jobs/{id}/conflict` liefert `key`, `source`, `target`, `path`, `to`, `sourceBytes`, `targetBytes`, `sourceTime`, `targetTime` und `move`.
- `POST /api/v1/jobs/{id}/resolve` akzeptiert etwa `{"key":"<key aus der Antwort>","rule":"keep","all":true}`. Die Regel darf nicht `ask` sein. `all` gilt für weitere Dateikonflikte desselben Auftrags. HTTP 204 bestätigt das Einreihen. Bei HTTP 409 den aktuellen Stand abrufen.

### Verschieben zwischen Freigaben ab nas11

`POST /api/v1/storage/transfers` akzeptiert zusätzlich `move: true`. Quelle und Ziel müssen unterschiedliche Dataset-IDs sein. Die WebUI nutzt für Verschieben innerhalb einer Freigabe weiterhin `POST /api/v1/storage/files` mit `op: "move"`.

```json
{"source":"123","target":"456","path":"Sommer","to":"Archiv/Sommer","directory":true,"move":true,"conflict":"keep"}
```

Der Server liefert HTTP 202 mit der ID eines Auftrags vom Typ `files.move`. Die Steuerung entspricht den wiederaufnehmbaren Kopien. Konfliktregeln sind `keep` und `skip`. Ohne Angabe stoppt der Auftrag bei einem Konflikt. Nach erfolgreicher Prüfung liegt das Original im Papierkorb der Quelle. [Verhalten und Grenzen](adr/0018-verschieben.md).

### Kopien ab nas10

Für Aufträge mit `resumable: true` darf das erstellende Administratorkonto über HTTPS folgende Anfragen ohne Nutzdaten senden.

- `POST /api/v1/jobs/{id}/pause` wechselt von `queued` oder `running` über `pausing` nach `paused`.
- `POST /api/v1/jobs/{id}/resume` reiht eine pausierte Kopie mit derselben ID erneut ein.
- `POST /api/v1/jobs/{id}/cancel` bricht auch pausierte Kopien ab. Der Zwischenstatus lautet `canceling`. Bei einem bereits abgeschlossenen letzten Schritt zählt das tatsächliche Ergebnis.

HTTP 204 bestätigt die Annahme. Bei 409 den aktuellen Stand abrufen. `active=1` enthält auch pausierte und auslaufende Aufträge. Nach einem Neustart bleiben unterbrochene Kopien pausiert. [Verhalten und Grenzen](adr/0017-kopierstand.md).

### Dateiaktionen ab nas9

- `POST /api/v1/storage/transfers` akzeptiert zusätzlich `directory: true` für einen Ordnerbaum und `conflict` mit `keep` (nummerieren), `skip` (überspringen) oder `replace` (nur Dateien). Ohne Angabe bleibt der bisherige Fehler bei Namenskonflikt erhalten. Die WebUI sendet standardmäßig `keep`.
- `POST /api/v1/storage/files` mit `queue: true` unterstützt `mkdir`, `move`, `trash` und `restore`. Bei move und restore sind keep und skip möglich. Antwort bei Annahme ist HTTP 202 mit Auftrags-ID.
- `GET /api/v1/jobs?limit=100&active=1` liefert neben der Historie alle wartenden und laufenden Aufträge ohne Duplikate. Für wiederaufnehmbare Kopien gelten die zusätzlichen Einschränkungen ab nas10.

### Hintergrundkopien ab nas8

`POST /api/v1/storage/transfers` erfordert eine HTTPS-Administratorsitzung. Beispiel für eine einzelne Datei zwischen bereits eingehängten gemeinsamen Ordnern.

```json
{"source":"123","target":"456","path":"Sommer/Bild.jpg","to":"Archiv/Bild.jpg"}
```

Quelle und Ziel verwenden Dataset-IDs als Zeichenketten. Pfade sind relativ, das Zielverzeichnis muss existieren. Antwort bei Annahme ist HTTP 202 mit `{"id":74}`. Den endgültigen Status über `GET /api/v1/jobs/74` oder die Ereignisse unter `/api/v1/jobs/events` prüfen. Abbruch über `POST /api/v1/jobs/74/cancel`. Annahme garantiert noch keine erfolgreiche Kopie. Siehe [ADR 0015](adr/0015-hintergrundkopien.md).

### Dateidienste ab nas5

POST /api/v1/storage/files ist auf Webadministratoren über HTTPS beschränkt. Der Broker prüft die Rolle erneut. Die Antwort wird nicht zwischengespeichert.

- info liefert shares, users, groups, rules, effective, network, active und available. account speichert account mit name, groups, disabled sowie optionalem password für eine Änderung. group legt account.name als Gruppe an.
- policy speichert für id ein Objekt policy mit smb und rights. Die Schlüssel enthalten u: gefolgt vom Kontonamen oder g: gefolgt vom Gruppennamen. Gültige Rechte sind deny, ro und rw. Ein Verbot hat Vorrang. network erwartet network mit server, workgroup, enabled und auto.
- list, bin und read liefern Dateieinträge, Papierkorbinhalte oder einen Base64-Block ab offset. Pfade sind relativ zur Freigabe id. mkdir, move, copy, trash und restore verwenden path und für Ziele to. prepare richtet einen leeren Ordner für das Dienstkonto ein. upload verwendet path, eine zufällige 36-stellige hexadezimale Kennung token, offset in Bytes, Base64-Daten data sowie final. Jeder Block enthält höchstens 512 KiB. Ein vorhandenes Ziel wird nicht ersetzt.
- GET /api/v1/system/docker/shares erfordert docker.admin und die aktive Docker-Verwaltung. Die Antwort enthält id und name freigegebener Mount-Quellen. Der Installationsplan verwendet type share und die ID als source. Die Prüfung erfolgt vor der Containeranlage erneut.

Siehe [ADR 0012](adr/0012-dateidienste.md).

## Docker-Gruppen ab organize2

Aktives Docker-Plugin, docker.read und docker.admin erforderlich.

- GET `/api/v1/system/docker/group` liefert revision und entries. Die Schlüssel sind technische Containernamen. Pro Regel enthält after die vorausgesetzten Namen. true verlangt einen erfolgreichen Healthcheck, false nur den laufenden Dienst. delay ist die Mindestlaufzeit in Sekunden von 0 bis 15.
- PUT auf denselben Pfad ersetzt die vollständige Regelliste mit Revisionsprüfung. Beispiel `{"revision":0,"entries":{"app":{"after":{"db":true,"redis":false},"delay":2}}}`.
- POST auf denselben Pfad erhält revision, action (start, stop oder restart) und members mit 1 bis 100 Einzelbefehlen. Jeder Befehl enthält die gleiche action, vollständige id, name, state und bei stop oder restart den Namen in confirm. Antwort 202 mit id des Auftrags. Fortschritt über `/api/v1/system/docker/install/{id}` oder die globale Auftragsverwaltung.
- POST `/api/v1/system/docker/updates` akzeptiert auch ids mit 1 bis 100 vollständigen IDs anstelle von id. Während der Prüfung enthält only diese IDs kommasepariert.

## Docker-Zeitpläne und Transfer ab organize3

Alle Routen erfordern aktive Docker-Verwaltung, docker.read und docker.admin.

- GET `/api/v1/system/docker/timers` liefert timers und zone. Die Felder owner, enabled und last bezeichnen ausführenden Nutzer, Aktivierung und letzten reservierten Kalendertag in Serverzeit.
- POST auf denselben Pfad speichert etwa `{"action":"start","clock":"07:20","days":[1,2,3,4,5],"targets":[{"id":"<64 Hexzeichen>","name":"web"}]}`. Sonntag hat den Wert 0. Erlaubt sind start, stop und restart. Optional ersetzt replace mit einer bestehenden Zeitplan-ID den Eintrag atomar.
- PUT mit id und enabled pausiert oder aktiviert. PUT mit id und remove=true entfernt einen Zeitplan.
- GET `/api/v1/system/docker/transfer?id=…` liefert format=nexos.container.v1 sowie plan ohne replace und ohne Variablenwerte. POST auf denselben Pfad validiert die Datei bis 48 KiB ohne Installation.
- POST `/api/v1/system/docker/install` akzeptiert zusätzlich managedStart für always und unless-stopped sowie bei einer Neuinstallation optional startRule mit after und delay gemäß Docker 2. Die Übernahme einer Startregel mit automatischem Start setzt managedStart voraus.

### NAS-Ordner im Docker-Assistenten

HTTPS und Docker-Verwaltungsrechte erforderlich.

- `GET /api/v1/system/docker/directory?id=42&path=Filme` liefert Unterordner (`folders`), Hostrechte (`mode`, `uid`, `gid`, `writable`), `canCreate` und betroffene Container (`users`). Bei `unknown: true` ist die Nutzung ungeklärt. Ein leerer Pfad wählt die Freigabewurzel.
- `POST /api/v1/system/docker/directory` mit `{"id":"42","path":"Filme","name":"Archiv"}` erstellt sofort einen Unterordner. Nur Administratoren dürfen diese protokollierte Aktion ausführen.
- Im Installationsplan ist `subpath` optional und nur bei `type: "share"` erlaubt. `source` bleibt die Freigabe-ID. Beispiel für eine Quelle ist `{"type":"share","source":"42","subpath":"Filme/Archiv","target":"/media","readOnly":true}`.

### Appdata für neue Container

HTTPS, aktives Docker-Plugin und Docker-Lese- und Verwaltungsrechte erforderlich. Änderungen, Nutzung und automatische Ordnererstellung sind Administratoren vorbehalten.

- `GET /api/v1/system/docker/appdata` liefert `id`, `path` und `admin`. Eine leere ID bedeutet kein Standard.
- `POST /api/v1/system/docker/appdata` speichert etwa `{"id":"42","path":"Apps"}`. Zwei leere Zeichenketten entfernen den Standard.
- `GET /api/v1/system/docker/appdata?usage=1` liefert `folders` mit `name`, `bytes`, `partial` und `users`. Wenn `unknown` gesetzt ist, liegt keine verlässliche Containerzuordnung vor.
- `POST /api/v1/system/docker/install` akzeptiert optional `appdataTarget` mit dem Ziel im Container. Der zugehörige schreibbare Share-Mount muss exakt auf den Standard plus Containername zeigen. Nur bei Neuinstallation.

### Docker-Speicher

- `GET /api/v1/plugins/docker/disk` erfordert `docker.read`. Liefert `root`, `driver` und die Gruppen `images`, `containers`, `volumes` und `cache` mit `bytes`, `reclaimable` und `items`. Unbekannte Größen sind null. Siehe [Messregeln](adr/0030-docker-speicher.md).
- `GET /api/v1/system/docker/target` liefert die vorgemerkte Pool-GUID und verfügbare Pools. `POST` mit `{"guid":"123"}` merkt ein Ziel vor, mit `{"guid":""}` wird die Vormerkung aufgehoben. Beide erfordern HTTPS, ein aktives Docker-Plugin und Administratorrechte. Es werden keine Daten verschoben.

### Appdata eines Containers verschieben

`POST /api/v1/system/docker/appdata/move` erfordert Administratorrechte, HTTPS und ein aktives Docker-Plugin. Beispiel für eine Vorschau mit exemplarischer Container-ID

```json
{
  "container": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "name": "web",
  "running": true,
  "source": {"id": "42", "path": "Apps/web"},
  "destination": {"id": "43", "path": "Dienste"},
  "target": "/config"
}
```

Die Vorschau liefert `bytes`, `files` und `free`. Mit zusätzlichem `"confirm":"web"` wird die Ausführung beauftragt. HTTP 202 liefert die Auftrags-ID in `id`. Fortschritt und Fehler sind über die reguläre Auftragsverwaltung abrufbar. [Umzug und Fehlerfälle](adr/0031-appdata-umzug.md).

### Appdata-Sammelumzug

`POST /api/v1/system/docker/appdata/batch` benötigt dieselben Rechte. `moves` enthält 1–32 Einzelvorschauen wie oben ohne Einzelbestätigung. Alle Ziele müssen denselben Elternordner bezeichnen. `setDefault` schaltet nach vollständigem Erfolg optional den Standard um. Antwort mit `estimate` (bytes, files, free) und `confirm` als Prüfsumme der Auswahl einschließlich des offenen Plans. Unveränderten Auftrag mit dieser Bestätigung senden. HTTP 202 liefert `id`. Konflikte vor der Ausführung ergeben HTTP 409, spätere Fehler stehen im Auftrag.

`GET /api/v1/system/docker/appdata/batch` liefert die verbleibenden Einträge des letzten Sammelumzugs und `setDefault`. Ohne offene Einträge ist `moves` null. [Grenzen und Fortsetzung](adr/0033-appdata-sammelumzug.md).

### Docker-Systemspeicher

`POST /api/v1/system/docker/engine` ist Administratoren über HTTPS mit aktivem Docker-Plugin vorbehalten. `{"guid":"42"}` prüft den vorgemerkten Pool. Antwort mit `pool`, `guid`, `sizes.docker`, `sizes.containerd`, `free` (Bytes), `containers`, `running` und `confirm`. Mit gleicher GUID und zusätzlichem Bestätigungswert wird ein Hintergrundauftrag eingereiht (HTTP 202, `id`). Der Broker prüft die Auswahl erneut. Kein Abbruch während der Umschaltung. [Ablauf und Grenzen](adr/0034-docker-systemspeicher.md).

### Appdata-Sicherung

`POST /api/v1/system/docker/appdata/backup` erfordert Adminrechte, HTTPS, das aktive Docker-Plugin und Restic. Ziele über `GET /api/v1/backups` aus `options.targets` auswählen. Beispiel für die Vorschau

```json
{"source":{"id":"42","path":"Apps"},"names":["photos","files"],"target":"lokal","initialize":false}
```

Antwort mit `bytes`, `free`, `running` und `confirm`. Zur Ausführung denselben Antrag um die erhaltene Bestätigung und das Archivpasswort im Feld `password` ergänzen. `initialize` nur für neue Archive auf markierten Zielen setzen. HTTP 202 liefert die Auftrags-ID in `id`. [Format und Einschränkungen](adr/0035-appdata-sichern.md).

## Docker-Appdata wiederherstellen

`POST /api/v1/system/docker/appdata/restore` benötigt HTTPS, Adminrechte, das Docker-Plugin und Restic. Bei jedem Aufruf `target` und das Archivpasswort in `password` mitsenden.

| `action` | Zusätzliche Felder | Ergebnis |
| --- | --- | --- |
| `list` | – | Fertige Appdata-Sicherungen mit `id` und `time` |
| `inspect` | `snapshot` (vollständige ID) | `source` und `apps` |
| `preview` | `snapshot`, `names` (1–32), `destination` mit `id` und `path`, `replace` | `bytes`, `free`, `existing`, `running`, `attached`, `confirm` |
| `restore` | Felder der Vorschau und deren `confirm` | HTTP 202 mit Auftrags-ID in `id` |

`replace: true` nur am ursprünglichen Ort verwenden. [Konflikte und Rückkehr](adr/0036-appdata-wiederherstellen.md).

## Docker-Appdata-Zeitpläne

`POST /api/v1/system/docker/appdata/plans` erfordert HTTPS und Adminrechte. `action: list` liefert `plans` und die Serverzeitzone `zone`. Zum Anlegen mit `action: create` das Archivpasswort als separates Feld `password` und ein Objekt `config` übergeben. Beispiel für `config`

```json
{"name":"Mediathek","source":{"id":"42","path":"Apps"},"names":["photos"],"target":"Archiv","interval":"weekly","day":5,"hour":"03:00","keep":7,"before":true}
```

`interval` erlaubt daily, weekly (1 Montag bis 7 Sonntag) oder monthly (1–31). `keep` ist die Zahl aufzubewahrender Profilstände, 0 behält alle. `before` aktiviert geschützte Sicherungen vor Updates. Aktionen `pause`, `resume`, `delete` und `run` benötigen die Profil-ID in `id`. Bei `run` liefert HTTP 202 die Auftrags-ID. Die Wiederherstellung kennzeichnet Profilstände mit `profile` und geschützte Stände zusätzlich mit `frozen: true`. [Ablauf und Grenzen](adr/0037-appdata-zeitplaene.md).

## Docker-Appdata-Migrationsbericht

Bei `POST /api/v1/system/docker/appdata/restore` mit `action: inspect` enthält jeder validierbare Eintrag unter `apps` ein optionales Objekt `migration` (Version 1). `reference` gibt das Image mit Digest an, `local` die aktuelle lokale Bestätigung. `rule` fehlt bei unbekannten Startregeln. `keys` enthält ausschließlich Variablennamen. `storage[].included` markiert die direkt gesicherte Appdata-Einbindung. Der Webclient exportiert `format: nexos-appdata-migration-v1`, Snapshot-ID, Quelle und ausgewählte Apps mit ihren Migrationsfeldern ohne `local`. [Umfang und Grenzen](adr/0038-appdata-migration.md).

## Erweiterungszentrum

`GET /api/v1/extensions/catalog` benötigt `plugins.read`. Liefert `apiVersion`, `core` mit installierten Versionen von nexos-web und nexos-broker sowie `packages` aus dem lokalen APT-Index. Die Namen der Pakete beginnen mit nexos-plugin-. Die Antwort enthält den Namen ohne Präfix, `installed`, `candidate`, `depends`, `update` und optional `service` für die gleichnamige systemd-Unit. Das Zeitlimit beträgt acht Sekunden. HTTP 503 bedeutet, dass der Index nicht gelesen werden konnte. Die Abfrage hat keine Paketaktionen und aktualisiert keine Quellen.

`GET /api/v1/plugins` mit `plugins.read` liefert die registrierten Erweiterungen im Feld `plugins`. `POST /api/v1/plugins/scan` und `POST /api/v1/plugins/{name}/enable` oder `disable` erfordern `plugins.manage`. Nach Änderungen die Einträge und Einstellungen aus `GET /api/v1/navigation` neu laden. Das Änderungsprotokoll verwendet `GET /api/v1/audit?limit=200` mit `audit.read`. [Aufbau und Grenzen](adr/0039-erweiterungszentrum.md).

## Speicherrollen

`GET /api/v1/storage/roles` und `PUT /api/v1/storage/roles` erfordern HTTPS und Adminrechte. GET liefert `revision` und `targets`. Jedes Ziel enthält `id`, `name`, `kind` und `roles` sowie optional `free` in Bytes, `system` und den Sperrgrund `blocked`. Die Zielkennung unverändert übernehmen. Beispiel für PUT

```json
{"revision":3,"id":"pool:42","roles":["appdata","vm","download"]}
```

Der Aufruf ersetzt die Rollen eines einzelnen Speicherorts. Zulässige Werte sind `appdata`, `docker`, `vm`, `download`, `extract`, `transcode`, `library`, `archive` und `backup`. Ein explizit leeres Array entfernt die Zuordnung. Fehlende Felder, doppelte und unbekannte Rollen ergeben HTTP 400. Bei Konflikten (HTTP 409) Bestand neu laden und Auswahl prüfen. Erfolgreiche Änderungen liefern die aktualisierte Übersicht. [Wirkung und Grenzen](adr/0040-speicherrollen.md).

### Unraid-Vorschau

`POST /api/v1/storage/unraid` (Admin, HTTPS, bis 64 KiB). JSON mit pools (name, type, profile, width, groups, ids), shares (name, mode, primary, secondary), appdata und vm (Freigabenamen). Liefert pools mit expected, members und optional issue sowie shares mit locations, uses und optional issue. Keine Rohdateien, kein Speichern und keine Geräteaktion. Mehrdeutige Zuordnungen einzeln prüfen. Siehe [Migrationsassistent](adr/0032-migrationsassistent.md).

Ab Speicher 2b liefert `GET /api/v1/storage` pro Gerät bei Verfügbarkeit wwn, partuuid, parttype und pttype sowie boot für erkannte Bootpfade und identityConflict bei mehrfach erkannter WWN oder PARTUUID auf verschiedenen Geräten. Die Kennungen sind Suchhilfen, keine Schreibfreigabe. Gleiche Pool-UUIDs verschiedener ZFS-Mitglieder sind zulässig.

Ab Speicher 2c akzeptieren `POST /api/v1/storage/check` und das Feld input bei der Übernahme optional unraid mit einem einzelnen Poolobjekt der Vorschau. Die Geräteauswahl bleibt erforderlich. Erwartete Seriennummern, Poolname, Gruppenanzahl, Breite, Profil und Verschlüsselung werden geprüft. Die Prüfung der tatsächlichen Gruppen erfolgt nach dem schreibgeschützten Prüfimport. Die Suche davor prüft den Namen, noch keine Topologie.

Ab Speicher 2d kann `POST /api/v1/storage/unraid` zusätzlich links enthalten. Jedes Element hat share, pool (leer für /mnt/user) und templates (aufsteigende eindeutige Indizes 0–511). Maximal 1024 Verknüpfungen innerhalb des Gesamtlimits. Die Freigaben enthalten optional templates und direct mit den betroffenen Vorlagennummern und direkt referenzierten Pools. Indizes gelten nur innerhalb einer Anfrage. Abweichungen sind Hinweise für die Zuordnung.

### Importentwurf

`GET /api/v1/storage/import-draft` und `PUT /api/v1/storage/import-draft` erfordern Adminrechte und HTTPS. Ein Entwurf je Benutzer. Antwort mit revision und draft (null oder source, identities, optional unraid). PUT sendet revision sowie entweder draft oder clear=true. source ist unraid oder zfs. identities enthält 1–32 eindeutige Werte aus candidates[].identity der Speicherübersicht. Die API vergleicht die Auswahl beim Speichern mit einer neuen Inventur. Bei Konflikten 409. Ein Entwurf ist keine Importfreigabe.

Ab Speicher 3b sendet die WebUI bei Suche, Prüfimport und Übernahme im Prüfauftrag zusätzlich identities. Schlüssel sind die gewählten Gerätenamen ohne /dev/, Werte die zugehörigen identity-Felder aus candidates. Bei mitgesendeter Zuordnung sind alle Geräte erforderlich. Abweichende, gesperrte oder mehrdeutige Einträge stoppen den gesamten Versuch vor dem ersten Entsperren. Ältere Clients ohne dieses Feld behalten die bisherigen Prüfungen von UUID und ZFS-Mitgliedschaft.

Ab Speicher 3c werden Suche, Prüfimport und Übernahme bei aktiver Auftragsverwaltung als storage.scan, storage.check und storage.import über die vorhandenen Jobs und Ereignisse angezeigt. Der jeweilige Aufruf liefert weiterhin das Ergebnis. Der Fortschritt wird anhand geprüfter Geräte geschätzt. Die letzten zehn Prozent sind dem ZFS-Abschluss vorbehalten. Ein Abbruch über die Auftragsverwaltung liefert HTTP 409.

Ab Speicher 3d liefert GET /api/v1/storage/import-draft zusätzlich recovery, sofern ein passender Auftrag vorliegt. state, message und blocked beziehen sich auf die gespeicherte Revision und die identische Auswahl. running, active, managed, registered, unknown, conflict und inspect sperren die Fortsetzung. scan, retry und checked führen zur erneuten Auswahl und Prüfung. Es erfolgt kein automatischer Schreibzugriff.

### Laufwerksabbild

GET /api/v1/storage/images (HTTPS, Administrator) liefert je Laufwerk device, identity, size, required, parts, targets und optional blocked. Größen in Byte. Die Zielauswahl enthält eine Kennung, freien Platz, Einhängepunkt und ggf. Sperrgrund. Eine Vorschau reserviert keinen Platz.

Ab Speicher 4b startet POST /api/v1/storage/images einen Auftrag storage.image. JSON enthält source und target (die beiden Kennungen der Vorschau), confirm (Kernelname der Quelle) und password (Base64-kodierte UTF-8-Bytes des Archivpassworts über HTTPS). Status 202 mit id bedeutet eingereiht. Auftragsfortschritt und Abbruch über die Jobs-API. Das Passwort wird weder im Auftrag noch im Entwurf gespeichert. Das Archiv ist erst nach erfolgreicher Prüfung und Veröffentlichung verwendbar.

Ab Speicher 4c listet GET /api/v1/storage/archives geeignete Archivlaufwerke, Archivnamen und die Anzahl unvollständiger Verzeichnisse. POST auf denselben Pfad liest mit source (Archivlaufwerkskennung), archive (Archivname) und password (wie oben) das verschlüsselte Manifest und die verfügbaren separaten Dateiziele. Bei POST /api/v1/storage/images bewirken diese drei Angaben plus digest (SHA-256 aus dem Manifest) eine vollständige Prüfung. Mit target und confirm (Kernelname der Zielpartition) wird eine neue .img-Datei auf dem Ziel erzeugt. Die Auftragstypen sind storage.verifyimage und storage.extractimage. Admin und HTTPS erforderlich.

### Speicherregeln 5a

Nur Admin über HTTPS. `GET /api/v1/storage/rules` liefert `revision` und `rules` nach Kategorie. `PUT` mit aktueller Revision, Kategorie und Regel oder `"remove":true`. Kategorien sind movies, series, music, photos, games, software, firmware, documents und other.

```json
{"revision":0,"category":"movies","rule":{"source":"11","target":"22","conflict":"ask","exclude":["*.part","Vorschau"]}}
```

`POST /api/v1/storage/rules/apply` erwartet z. B. `{"revision":1,"category":"movies","source":"11","path":"Fertig/Reise.mkv"}`. Der Server bestimmt Ziel und Konfliktregel (ask, skip, keep). Ausschlüsse verwenden Go path.Match pro Pfadbestandteil ohne Beachtung der Großschreibung. HTTP 400 bei Ausschluss, 409 bei geänderten Regeln oder fehlender Freigabe. 202 mit Auftrags-ID für files.copy. Nur Einzeldateien in das Hauptverzeichnis einer anderen Freigabe.

### Speicher 5b · Startbedingungen

Optional genau eine Startbedingung in der Regel. `at` im Format HH:MM nach Serverzeit, `hours` als Mindestalter seit letzter Dateiänderung (1–8760 Stunden) oder `fill` (1–100 Prozent Belegung des Quell-Datasets). Ohne Bedingung sofortiger Start. Für geplante Aufträge zusätzlich `modified` im ursprünglichen RFC3339-Format der Dateiliste und `size` in Bytes an apply schicken. Geplante Aufträge haben `state: paused` und `scheduled: true`. Über resume kann der Eigentümer sie vorziehen, über cancel abbrechen. Die Regel wird beim Einplanen festgehalten. Nachträgliche Änderungen betreffen neue Aufträge.

### Speicher 6a · Freiraum und Kopierlimit

Regeln akzeptieren optional `reserveMiB` (0–1073741824) und `rateMiB` (0–4096 MiB/s). Null deaktiviert das jeweilige Limit. Bei `apply` jetzt immer `modified` und `size` aus der Dateiliste mitsenden. Sofortige Aufträge erhalten bei zu wenig Platz HTTP 409, geplante Aufträge warten. Der Speicherhelfer prüft vor jedem Kopierblock den noch benötigten Platz einschließlich Reserve. Das Limit gilt je Auftrag. Die ZFS-Quote wird bei der Ermittlung des verfügbaren Platzes berücksichtigt.

### Speicher 6b · Reserve des Zielpools

`GET /api/v1/storage/roles` liefert bei konfigurierten Pools `reserveMiB`. Beim Speichern über PUT gemeinsam mit `id`, `roles` und `revision` übergeben. Erlaubt sind 0 bis 1073741824 MiB für pool-Kennungen. Ein Pool kann ohne weitere Rollen eine Reserve haben. Leere Rollenliste mit Reserve 0 entfernt die Zuordnung.

### Speicher 6c · Startfenster

Optional ergänzt `until` im Format HH:MM die Startzeit `at`. Es gilt die Serverzeit, Beginn inklusive und Ende exklusive. Über Mitternacht ist z. B. 22:00 bis 06:00 erlaubt. Ein Fenster mit identischen Grenzen ist ungültig. Ohne `until` bleibt der einmalige Starttermin erhalten.

### Speicher 6d · Freigabe der Quelle

Die optionale Regel `release: true` erzeugt einen Auftrag files.move. Standard bleibt files.copy. Nach erfolgreicher Kopie bleibt der Auftrag mit `waitingRelease: true` pausiert. Nur der anlegende Administrator kann über HTTPS mit `POST /api/v1/jobs/{id}/release` und `{"seedingFinished":true}` die abschließende Prüfung und den Papierkorb auslösen. Resume ersetzt die Freigabe nicht. Abbrechen während der Wartezeit behält beide Dateien.

### App-Datenbanken · DB1

`GET /api/v1/databases` über HTTPS für Administratoren liefert eine Liste der lokalen Standardinstanzen mit id, state (online, unavailable oder missing), version, port und databases. Keine Verbindungsdaten oder Benutzerlisten. Der Broker prüft die Administratorberechtigung nochmals.

### App-Datenbanken · DB2

`POST /api/v1/databases` mit `{"engine":"postgresql","database":"fotos"}` oder Engine `mariadb`. Der Name beginnt mit einem Kleinbuchstaben, danach sind Kleinbuchstaben, Ziffern und Unterstriche zulässig, insgesamt maximal 40 Zeichen. Reservierte Namen sind gesperrt. Antwort 201 mit user. `GET /api/v1/databases` enthält zusätzlich managed für von NexOS eingerichtete Zugänge. `POST /api/v1/databases/access` mit denselben Feldern liefert nur für abgeschlossene Einrichtungen user und password mit Cache-Control no-store. Beide Aktionen erfordern Administratorrechte und HTTPS.

### App-Datenbanken · DB3

`GET /api/v1/databases/archives` liefert die verfügbaren markierten Ziele, erkannte Archive sowie die Verfügbarkeit von Restic. `POST` erwartet engine, database, target und password (separates Archivpasswort). Für die Wiederherstellung zusätzlich id des Archivs und destination als neuen Datenbanknamen übergeben. Antwort 202 mit id des Hintergrundauftrags. Nur HTTPS und Administratoren. Archivpasswörter werden für manuelle Aufträge nicht gespeichert.

### App-Datenbanken · DB4

`GET /api/v1/databases/archives` liefert zusätzlich plans. `PUT /api/v1/databases/plan` mit engine, database, target, clock (HH:MM Serverzeit), password und revision. Zum Anlegen ist die Revision leer. Bearbeiten erfordert die aktuelle Revision und erneute Passwortangabe. Entfernen mit engine, database, revision und remove=true. Antwort 204 oder 409 bei veraltetem Stand. next ist der nächste Termin als Unixzeit in Sekunden. last enthält die zuletzt gestartete Auftragsnummer, sofern vorhanden.

### App-Datenbanken · DB5

`GET /api/v1/databases/apps` liefert available, apps und links. `PUT` mit engine, database, id (volle Container-ID), name und remove (boolesch) liefert den aktualisierten Bestand. Admin und HTTPS erforderlich. 409 bei veralteter Zuordnung.

### App-Datenbanken · DB6

`GET /api/v1/databases/archives` ergänzt die Zeitpläne um lastState (sofern ein Auftrag vorliegt) und warning (bei Problemen).

### App-Datenbanken · DB7

`POST /api/v1/databases/password` erwartet engine und database. Nur HTTPS und Administratoren. 204 nach bestätigter Anmeldung, 409 bei ausstehendem Wechsel oder Fehler. Passwort weiterhin nur über access abrufbar.

### App-Datenbanken · DB8

`POST /api/v1/databases/check` mit engine und database probiert die lokale SQL-Anmeldung als App-Konto. Admin und HTTPS erforderlich. 204 bei Erfolg, 404 bei fehlendem Zugang und 409 bei Anmeldefehler. `GET /api/v1/databases` liefert bei offenen Wechseln pending je Engine.

### App-Datenbanken · DB9

`GET /api/v1/databases` liefert optional usage je Server. Der Datenbankname ist der Schlüssel für bytes und connections. Fehlende Werte sind unbekannt.
