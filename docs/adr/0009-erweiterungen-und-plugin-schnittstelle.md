# ADR 0009 – Erweiterungen und Plugin-Schnittstelle

**Status:** Entwurf · 15. Dezember 2026 · Phase 3a · Vorschlag, noch nicht beschlossen

## Ausgangslage

ADR 0006 sieht Erweiterungen als eigene APT-Pakete (`nexos-plugin-<name>`) vor und verschiebt die Architektur in dieses ADR. Offen waren eigene Prozesse gegenüber Code im Kern, Manifest, Berechtigungsmodell, Lebenszyklus und der Umgang mit Erweiterungen Dritter.

## Entscheidungen des Nutzers (15. Dezember 2026)

1. **Zwei Stufen.** Offiziell unterstützte Erweiterungen sind verifiziert, integriert und getestet, im Grunde aber nur apt-Pakete. Daneben kann der Nutzer selbst Pakete per `apt` über eine virtuelle Shell installieren. Nutzung und Integration liegen dort beim Nutzer.
2. **Kein nutzloses Testplugin.** Das erste Plugin soll echten Nutzen haben: **Docker-Verwaltung** mit Image-Suche (Docker Hub, GitHub), Oberfläche zum Erstellen von Containern und Netzwerken, Variablen, Mounts und Einstellungen.
3. **Reverse-Proxy mit Anbindung** an die Weboberfläche. Bestehende Container lassen sich mit dem Proxy verbinden, die Einrichtung mit IP und Port läuft automatisch.
4. Danach folgt Phase 4 (ZFS).

## Vorschlag

### 1. Zwei Stufen

| | Offiziell | Manuell |
|---|---|---|
| Quelle | Eigenes signiertes Repository (ADR 0005) | Beliebige Quelle, vom Nutzer per `apt` |
| Bau und Test | NexOS-CI, Tests gegen die Plugin-Schnittstelle | Keine Prüfung durch NexOS |
| Oberfläche | Eingehängt, Rechte im Rollenmodell | Nur wenn ein Manifest vorhanden ist, dann mit Kennzeichnung „nicht verifiziert“ |
| Standardzustand nach Installation | Aktiv, Rechte nur für Administratoren | **Deaktiviert**, Rechte müssen einzeln bestätigt werden (Vorschlag) |
| Verantwortung | NexOS | Nutzer |

Pakete ohne Manifest ignoriert NexOS. Es sperrt sie nicht (ADR 0006, Punkt 1).

### 2. Aufbau eines offiziellen Plugins

- **Paket** `nexos-plugin-<name>` mit `Depends: nexos-web (>= <X>), nexos-web (<< <Y>)` (Platzhalter wie in ADR 0006).
- **Manifest** unter `/usr/share/nexos/plugins/<name>/manifest.json`, rein beschreibend: Name, Titel, Version, Version der Plugin-Schnittstelle, verlangte Rechte, Einhängepunkte der Oberfläche, Unit des Dienstes. Das Manifest enthält **keinen** ausführbaren Code. `nexos-web` liest es beim Start und auf Signal. Ob zusätzlich die `dpkg`-Datenbank gelesen wird (Anzeige „installiert aus Paket …“), ist offen.
- **Eigener Prozess** unter eigenem Benutzer, erreichbar nur über einen Unix-Socket `/run/nexos/plugins/<name>.sock` mit `SO_PEERCRED`-Prüfung wie in ADR 0002. Das Plugin vertraut ausschließlich `nexos-web`.
- **Weiterleitung:** `nexos-web` nimmt Anfragen unter `/api/v1/plugins/<name>/…` an, prüft Sitzung, Rechte und CSRF-Schutz und reicht sie dann weiter. Das Plugin bekommt Benutzer und Recht mit, aber keine Sitzungstoken und keine Secrets anderer Plugins.
- **Schnittstellenversion:** Innerhalb einer Hauptversion nur additive Änderungen. Passt die Version nicht, zeigt `nexos-web` eine klare Meldung und lädt das Plugin nicht.
- **Code im Kern** ist verworfen: Er ließe sich nicht einzeln aktualisieren und widerspräche dem Ziel aus ADR 0006.

### 3. Rechte

- Jedes Plugin deklariert seine Rechte im eigenen Namensraum (z. B. `docker.read`, `docker.manage`, `docker.admin`). Die Rechte erscheinen im Rollenmodell. Standard: nur Administratoren.
- Der Nutzer sieht vor dem Aktivieren, welche Rechte ein Plugin verlangt.
- Ein Plugin kann **keine** Rechte des Kerns ändern und keine fremden Rechte vergeben.

### 4. Privilegierte Teile: ein Helfer pro Plugin

ADR 0002 hält den Broker klein und mit fester Aktionsliste. Er soll durch Plugins **nicht** beliebig erweiterbar werden. Deshalb gilt:

- Braucht ein Plugin root-Rechte, liefert es einen **eigenen Helfer** mit eigenem Socket, nach denselben Regeln wie ADR 0002: feste Aktionsliste, strenge Eingabeprüfung, `SO_PEERCRED`, kein freier Text, Journal, enges systemd-Einsperren. Der Code der Broker-Bibliothek (`internal/broker`) wird dafür wiederverwendet.
- Jede Lockerung wird im ADR des jeweiligen Plugins dokumentiert, mit dem Wert aus `systemd-analyze security`.

**Ehrliche Grenze:** Der Zugriff auf den Docker-Socket ist gleichbedeutend mit root (ADR 0002 nennt das bei der Gruppe `docker`). Der Docker-Helfer ist damit ein root-gleiches Bauteil. Er schützt durch Regeln für zulässige Container (Punkt 6), nicht dadurch, dass er keine Rechte hätte.

### 5. Oberfläche

- Einhängepunkte: Navigationseintrag, eigene Seite, Kachel auf der Übersicht. Dazu kommt ein Abschnitt in „Einstellungen“ (Nachtrag 16. Dezember 2026).
- Das Plugin liefert ein statisches Bundle. `nexos-web` liefert es unter `/plugins/<name>/ui/` aus, mit strenger Content-Security-Policy.
- **Grenze:** Läuft das Bundle im selben Ursprung wie die Oberfläche, hat sein Code im Browser dieselben Möglichkeiten wie die Oberfläche (Sitzung, API). Das ist bei offiziell signierten Plugins vertretbar. Bei manuellen Plugins nicht. Dort wäre ein `iframe` mit `sandbox` die Alternative. Entscheidung offen.

### 6. Erstes Plugin: Docker

Paket `nexos-plugin-docker`. Umsetzung in Schritten, jeder Schritt einzeln abnehmbar:

| Schritt | Inhalt |
|---|---|
| 1 | Nur lesend: Container, Images, Netzwerke, Volumes, Protokolle, Auslastung |
| 2 | Starten, Stoppen, Neustarten, Löschen mit Bestätigung |
| 3 | Assistent zum Erstellen von Containern: Image, Umgebungsvariablen, Ports, Mounts, Netzwerk, Neustartrichtlinie, Grenzen für CPU und Arbeitsspeicher. Dazu Netzwerke und Volumes anlegen |
| 4 | Image-Suche und Pull aus Docker Hub und GitHub |
| 5 | Anbindung an den Reverse-Proxy (Punkt 7) |

**Regeln für zulässige Container** (serverseitig im Helfer, nicht nur in der Oberfläche):

- Standardmäßig **verboten:** `privileged`, zusätzliche Fähigkeiten, Host-PID- und Host-IPC-Modus, Mount des Docker-Sockets, Mount von `/`, `/etc`, `/root`, `/var/lib/nexos`, `/run/nexos`.
- Mounts nur unter freigegebenen Wurzeln. Vorschlag: dieselben Datenordner, die NexOS schon für die Sicherung kennt, plus ein eigener Ordner für Anwendungsdaten.
- Wer davon abweichen will, braucht das Recht `docker.admin`. Die Oberfläche warnt dann ausdrücklich, dass das Container-Root-Rechten auf dem Host nahekommt. Jede Abweichung wird protokolliert.
- Pull nur aus einer Liste erlaubter Registries. Standard: Docker Hub und `ghcr.io`. Weitere trägt der Nutzer selbst ein.

**Image-Suche** (Netz nötig, deshalb nicht im Broker, der kein Netz hat): Sie läuft im unprivilegierten Plugin-Dienst. Der Pull selbst läuft über den Docker-Daemon. Die Schnittstellen der Dienste, die Suche in GitHub und Einschränkungen bei Anfragen sind **nicht geprüft**. Für GitHub ist offen, ob es eine öffentliche Suche nach Container-Images gibt. Das klärt ein Test auf `nexos-dev` vor Schritt 4.

**Paketquelle für Docker:** Debian-Paket oder die Quelle von Docker (ADR 0006, Ebene 1). **Nicht geprüft**, offen.

**Compose:** Phase 5 nennt Docker/Compose. Ob Compose in Schritt 3 oder später kommt, ist offen.

### 7. Anbindung an den Reverse-Proxy

Der Proxy ist ein eigenes Plugin `nexos-plugin-proxy` auf Grundlage von ADR 0007 (dort noch Entwurf mit offenen Fragen zu nginx oder Caddy, DNS-Anbietern und Zertifikaten). Das zieht Phase 5b nach vorn.

- **Verbindung:** Im Container-Dialog gibt es „Veröffentlichen“. Der Nutzer gibt Domain und Zertifikatsart an, das Ziel setzt NexOS selbst.
- **Ziel automatisch:** Ist ein Port auf dem Host veröffentlicht, ist das Ziel `127.0.0.1:<Hostport>` (stabil). Sonst die Adresse des Containers im Docker-Netz. Bei mehreren Ports wählt der Nutzer.
- **Adressänderung:** Die Container-Adresse ändert sich bei Neuanlage. Vorschlag: Das Docker-Plugin meldet Ereignisse, das Proxy-Plugin gleicht das Ziel ab. Läuft der Container nicht, zeigt der Eintrag das an.
- **Plugin zu Plugin** nur über den Kern (Ereignisse und API von `nexos-web`), nie direkt.
- Die Proxy-Konfiguration wird aus einer Vorlage erzeugt, ohne freien Text (ADR 0007, Punkt 1).
- **Anbindung an die Weboberfläche:** Auch NexOS selbst kann über den Proxy erreichbar werden. Das vergrößert die Angriffsfläche und wird nicht automatisch eingerichtet (ADR 0007, Punkt 3).

### 8. Manuelle Stufe: virtuelle Shell

Der Nutzer will Pakete per `apt` über eine Shell in der Oberfläche installieren können.

**Konflikt zu ADR 0002:** Der Broker nimmt keinen Shell-Text an. Die Shell darf deshalb **nicht** über den Broker laufen.

**Ehrliche Grenze:** Wer beliebige Pakete installiert, führt deren Maintainer-Skripte als root aus. Eine Shell mit `apt` ist damit gleichbedeutend mit root auf dem System. Das lässt sich nicht wegbauen, nur absichern.

Vorschlag:

- Eigener Dienst `nexos-shell` (eigenes Paket, eigene Unit), nicht Teil von Kern und Broker.
- **Standardmäßig aus.** Einschalten nur durch einen Administrator, mit deutlicher Warnung.
- Eigenes Recht `system.shell.use`, nicht Teil der Standardrollen.
- Erneute Anmeldung (Passwort und Zwei-Faktor-Code) vor jeder Sitzung.
- Zeitlimit bei Untätigkeit. Beginn und Ende jeder Sitzung kommen ins Protokoll, mit Benutzer. Ob Eingaben aufgezeichnet werden, ist offen (hilft bei der Aufklärung, kann aber Passwörter enthalten).
- Es bleibt jederzeit möglich, stattdessen SSH zu nutzen. Die Shell ist Komfort, nicht die einzige Tür.
- Zeitpunkt: erst nach Plugin-Kern und Docker-Plugin.

### 9. Reihenfolge und Abnahme

| Stufe | Inhalt | Abnahme |
|---|---|---|
| 3a-1 | Plugin-Kern: Manifest, Erkennung, Rechte, Weiterleitung, Einhängepunkte, Seite „Erweiterungen“ | Ein Beispiel-Plugin **nur im Testcode** (nicht ausgeliefert) wird erkannt, hängt sich ein und lässt sich ohne Systemupdate aktualisieren und entfernen |
| 3a-2 | Docker-Plugin, Schritte 1 bis 3 | Container aus der Oberfläche erstellen, starten, stoppen. Regeln für zulässige Container per Negativtest |
| 3a-3 | Docker Schritt 4 und Proxy-Plugin mit Anbindung (Schritt 5) | Image suchen, Container erstellen, per Domain erreichbar |
| 3a-4 | Virtuelle Shell | Sitzung mit erneuter Anmeldung, Protokoll, Zeitlimit |

Die Abnahme von Phase 3a in der ROADMAP ändert sich entsprechend: nicht „Testplugin“, sondern das Docker-Plugin. Die ROADMAP wird erst nach Freigabe dieses ADR angepasst.

## Verworfene Alternativen

- **Plugin-Code im Kern (Build-Schalter):** Keine einzelnen Updates.
- **Broker beliebig erweiterbar:** Hebt die feste Aktionsliste aus ADR 0002 auf.
- **`nexos-web` in der Gruppe `docker`:** Ein Einbruch in die Oberfläche wäre ein Einbruch ins System.
- **Nur ein Testplugin für die Abnahme:** Ohne eigenen Nutzen und ohne echte Anforderungen an die Schnittstelle.
- **Shell über den Broker:** Widerspricht ADR 0002.

## Folgen

- Neue Pakete: `nexos-plugin-docker`, `nexos-plugin-proxy`, später `nexos-shell`.
- Die Plugin-Schnittstelle bekommt Version, Pflege und Tests, auch für Update und Entfernen.
- ADR 0007 wird teilweise vorgezogen, seine offenen Fragen müssen vor dem Proxy-Plugin geklärt werden.
- `SICHERHEIT.md` bekommt Abschnitte zu Plugins, Docker-Zugriff und Shell.
- Neue Tests: Ablehnung unzulässiger Container, fremder Benutzer am Plugin-Socket, falscher Schnittstellenversion und fehlender Rechte.

## Offene Fragen

- Läuft die Plugin-Oberfläche im selben Ursprung oder im `iframe` mit `sandbox`?
- Debian-Paket oder Docker-Quelle für Docker? Wie wird Compose unterstützt?
- Gibt es eine öffentliche Suche nach Container-Images bei GitHub? Welche Grenzen hat die Suche bei Docker Hub?
- nginx oder Caddy, DNS-Anbieter, Ausstellen von Zertifikaten (ADR 0007)?
- Werden Eingaben in der virtuellen Shell aufgezeichnet?
- Dürfen manuelle Plugins mit Manifest einen eigenen privilegierten Helfer mitbringen? Das ist gleichbedeutend mit root und braucht eine ausdrückliche Bestätigung.
- Wer gibt die verlangten Rechte eines Plugins frei, und wo steht das im Rollenmodell?

## Nachtrag 15. Dezember 2026: Docker als festes Plugin, Konten und Docker-Punkte

Dieser Nachtrag steht in diesem ADR und nicht in einem neuen, weil er die Architektur aus den Punkten 1 bis 9 nicht ändert. Er legt fest, wie das erste Plugin ausgeliefert wird und wie Konten und Rechte zusammenspielen. Das Muster entspricht den Nachträgen in ADR 0001 und ADR 0004. Die Entscheidungen stammen vom Nutzer. Alles, was als Frage steht, ist **nicht entschieden**.

### A. Docker als festes Plugin

**Entschieden:**

- Docker bleibt ein Plugin (`nexos-plugin-docker`, Punkt 6), ist aber **fester Bestandteil** von NexOS. Es wird mit ausgeliefert, kommt über ein eigenes APT-Paket und ist jederzeit per `apt` aktualisierbar.
- Das Verhalten soll dem von Unraid entsprechen (Beschreibung des Nutzers, Unraid hier nicht geprüft): Docker lässt sich in der Oberfläche **abschalten, aber nicht entfernen**.
- Das APT-Paket lässt sich theoretisch entfernen (ADR 0006, Punkt 1: NexOS steht `apt` nicht im Weg). Dann verschwindet Docker nicht aus der Oberfläche. Die Kategorie bzw. Unterseite Docker zeigt einen deklarierten Hinweis „nicht installiert“.

**Stand der Umsetzung (Branch `feat/plugin-core-backend`, noch nicht in `main`):** Für ein Plugin ohne Manifest liefert `load` in `internal/plugins/registry.go` nichts zurück. Das Plugin erscheint dann nirgends, einen Hinweis „nicht installiert“ gibt es dort nicht. Ob die Seite „Erweiterungen“ das anders behandelt, ist nicht geprüft.

**Offene Fragen (nicht entschieden):**

1. **Gespeicherte `docker.*`-Rechte beim Deaktivieren: behalten oder entfernen?** Das Problem im Branch `feat/plugin-core-backend`: Ein aktives Plugin trägt seine Rechte in `rbac` ein (`SetPlugin`). Ein deaktiviertes, fehlerhaftes oder inkompatibles Plugin nimmt sie wieder heraus (`RemovePlugin`). Danach kennt `rbac.Known` die `docker.*`-Rechte nicht mehr. `PUT /api/v1/users/{id}/access` prüft die Rechteliste mit `validPerms` und lehnt unbekannte Rechte mit 400 („unbekanntes recht“) ab (`internal/api/server.go`). Folge: Ein Benutzer mit gespeicherten `docker.*`-Rechten lässt sich bei abgeschaltetem Docker nicht mehr speichern, wenn die Anfrage diese Rechte enthält. Das gilt auch, wenn nur ein anderes Recht geändert werden soll. Lässt man die Rechte aus der Anfrage weg, gehen sie womöglich verloren. Ob die Anfrage die gesamte Liste ersetzt, ob die Oberfläche die Liste vollständig sendet und was beim Lesen mit den gespeicherten Rechten eines inaktiven Plugins geschieht, ist **nicht geprüft**.
2. **Herkunft statt fester Liste?** Die Liste `verified = {docker, proxy}` steht im Code von `nexos-web` (`internal/plugins/registry.go`). Laut Kommentar dort entscheidet bis zur Prüfung über das signierte Repository (ADR 0005) allein der Name. Soll die Herkunft stattdessen aus `dpkg` kommen? Das hängt an der offenen Frage zur `dpkg`-Datenbank (Punkt 2, ADR 0006 Punkt 4). Auch der Hinweis „nicht installiert“ braucht eine Quelle für den Namen, wenn kein Manifest da ist.
3. **Versionsgrenzen zwischen `nexos-web` und den Plugin-Paketen.** Ohne `Depends` und `Breaks` über die Schnittstellenversion (`apiVersion`) steht ein Teil-Update, bei dem nur `nexos-web` oder nur das Plugin neuer ist, auf „inkompatibel“. Wie die Grenzen gesetzt werden (in ADR 0006 stehen Platzhalter `<X>` und `<Y>`), ist offen.
4. **Paketskripte.** Nach dem Auspacken soll `nexos-web` ein SIGHUP bekommen (Manifest neu lesen, Punkt 2) und die Unit des Plugins neu starten. Welche Skripte dafür nötig sind und wie sie zu ADR 0006 passen (so wenige Maintainer-Skripte wie möglich, keine Hooks, die Installationen blockieren), ist offen.
5. **Audit weitergeleiteter schreibender Anfragen.** `nexos-web` reicht Anfragen unter `/api/v1/plugins/<name>/…` weiter (Punkt 2). Wer protokolliert schreibende Anfragen: der Kern bei der Weiterleitung, das Plugin oder beide (wie bei Broker-Journal und Audit-Tabelle in ADR 0002)? Welche Angaben gehören in den Eintrag?
6. **Wie wird Docker „mit ausgeliefert“?** ADR 0006 sagt, das Metapaket `nexos` enthalte nur den Kern, Erweiterungen kämen über `Recommends` oder `Suggests`. Ob Docker als fester Bestandteil eine Abhängigkeit des Metapakets wird, ist offen.
7. **Wird `docker.admin` später feiner geteilt?** Der Name `docker.admin` ist entschieden (Abschnitt C). Offen ist nur, ob das Recht in Zukunft in mehrere Rechte zerlegt wird, zum Beispiel getrennt nach „privilegiert“ und nach Mounts außerhalb der freigegebenen Wurzeln (Punkt 6).
8. Die Paketquelle für Docker (Debian-Paket oder Quelle von Docker) und die Unterstützung von Compose bleiben offen (siehe „Offene Fragen“ oben).

### B. Konten

**Entschieden:**

- **NexOS-Benutzer und Linux-Benutzer sind getrennt.** Es gibt keine PAM-Anmeldung: Die Anmeldung an der Weboberfläche prüft nie ein Linux-Passwort.
- **Admin ist nicht root.** Das entspricht `SICHERHEIT.md` §3.4: Admin-Rechte in der Weboberfläche bedeuten keinen root-Zugang zu Linux.
- **Gefährliche Aktionen** laufen über eigene Rechte wie `docker.admin`, über den Broker (bei Plugins über deren eigenen Helfer, Punkt 4) und mit Audit-Eintrag.
- **Zuordnung zu Linux-Konten (später):** Eine optionale Zuordnung von NexOS-Benutzern zu Linux-Benutzern oder -Gruppen kommt später für Dateifreigaben (SMB, NFS). Sie ist ein Zuordnungsfeld, **kein Login**.
- **Host-Terminal (später):** Die root-Shell im Browser bekommt ein eigenes Recht mit erneuter Passworteingabe und Audit.
- **Signiertes Sitzungs-Token im Broker:** Die Prüfung bleibt die Ausbaustufe aus ADR 0002 (Punkt 4).
- **Abgrenzung zu Unraid:** Dort ist der Web-Login das Linux-Konto `root`. In NexOS ist er das nicht.

**Offene Frage (nicht entschieden):** Ist das Host-Terminal dieselbe Funktion wie die virtuelle Shell aus Punkt 8 mit dem Recht `system.shell.use`, oder eine eigene? Punkt 8 verlangt Passwort und Zwei-Faktor-Code. Der Nutzer nennt hier die erneute Passworteingabe.

### C. Docker-Punkte

**Entschieden:**

- **Podman und Kiri sind verworfen.**
- Die Checkbox „Privilegiert“ im Assistenten hängt am Recht `docker.admin`.
- Compose-Dateien mit `privileged: true` werden gegen die Richtlinie geprüft. Es gilt dieselbe Richtlinie für zulässige Container wie im Assistenten (Punkt 6).

## Folgen des Nachtrags

- Auf der Seite „Erweiterungen“ braucht ein festes Plugin einen Zustand „nicht installiert“, der nicht aus dem Manifest kommt.
- Ob die Rechte eines abgeschalteten Plugins gespeichert bleiben (Frage 1), muss vor dem Docker-Plugin entschieden sein, weil sonst das Speichern von Benutzern scheitert.
- `SICHERHEIT.md` bekommt bei den Abschnitten zu Plugins und Docker auch die Regeln zu Konten (Abschnitt B). Das ist hier noch nicht umgesetzt.

## Nachtrag 16. Dezember 2026: Einstellungen als Einhängepunkt

Dieser Nachtrag steht in diesem ADR und nicht in einem neuen, weil er Punkt 5 um einen Einhängepunkt ergänzt und die übrige Architektur nicht ändert. Die Entscheidungen stammen vom Nutzer. Alles, was als Vorschlag oder Frage steht, ist **nicht entschieden**.

### Anlass

„Einstellungen“ (`web/src/pages/Settings.svelte`) zeigt bisher nur die Seite Router. Das Manifest kennt nur `ui.nav`, `ui.bundle` und `ui.element` (`internal/plugins/manifest.go`). Einen Einhängepunkt, über den ein Plugin seine Einstellungen in „Einstellungen“ zeigen kann, gibt es nicht. Deshalb gab es dort keinen Bereich für Docker.

### Entschieden

- **Betrieb und Einstellungen sind getrennt.**
- Den laufenden Betrieb eines Plugins zeigt ein **eigener Menüpunkt**. Bei Docker sind das Container, Images, Netzwerke, Volumes und Protokolle (Punkt 6, Schritt 1).
- **„Einstellungen“ ist der Ort für alle Einstellungen:** die des Kerns und die jedes Plugins. Ein Plugin legt in seinem Menüpunkt keine eigene Einstellungsseite an.

### Vorschlag zur Umsetzung (nicht entschieden)

1. **Manifest:** neues optionales Feld `ui.settings` mit `label` (Text, höchstens 40 Zeichen, dieselbe Prüfung wie bei `ui.nav`). Höchstens ein Abschnitt je Plugin. Bundle und Element bleiben dieselben wie für den Menüpunkt.
2. **Sichtbarkeit** wie bei der Navigation: nur aktive Plugins, nur Admins oder Benutzer mit mindestens einem Recht im Plugin.
3. **Auslieferung:** `GET /api/v1/navigation` bekommt neben `items` eine zweite Liste `settings`. Eine ältere Oberfläche liest nur `items` und übergeht die neue Liste.
4. **Oberfläche:** „Einstellungen“ bekommt Abschnitte. Zuerst die des Kerns (heute: Router), danach je Plugin ein Abschnitt, sortiert nach dem Namen des Plugins. Adresse: `#/settings/<plugin>`.
5. **Element:** Es erfährt zusätzlich, welche Ansicht es zeigen soll (Betrieb oder Einstellungen). Sonst gelten dieselben Regeln wie in Punkt 5 und im Lader (`web/src/lib/plugins.ts`): Bundle nur aus der Navigation, kein Token, Titel und Beschriftungen nur als Text.
6. **Docker in Stufe 1:** Der Abschnitt zeigt nur den Zustand: Dienst, Version der Docker-Engine, Socket und Version des Plugins. Einstellbare Werte kommen frühestens mit Schritt 2.

### Offene Fragen (nicht entschieden)

1. **Rechte:** Reicht zum Lesen eines Abschnitts ein Recht im Plugin? Braucht das Ändern `docker.admin` oder ein eigenes Recht wie `docker.settings`?
2. **Was gehört nach „Einstellungen“?** Folgerung aus der Entscheidung, nicht geprüft: Die Liste erlaubter Registries und die freigegebenen Wurzeln für Mounts (Punkt 6) gehören dorthin und nicht in den Menüpunkt Docker.
3. **Abgeschaltetes oder nicht installiertes festes Plugin:** Nachtrag 15. Dezember 2026, Abschnitt A verlangt für Docker einen Hinweis „nicht installiert“. Ob der Abschnitt in „Einstellungen“ diesen Hinweis ebenfalls zeigt oder ganz entfällt, ist offen.
4. Die Kachel auf der Übersicht (Punkt 5) bleibt davon unberührt und ist noch nicht umgesetzt.

### Folgen

- Das Manifest lehnt unbekannte Felder ab. Ein Manifest mit `ui.settings` steht in einem `nexos-web` ohne dieses Feld auf „fehler“. Das Docker-Paket braucht deshalb eine Untergrenze für `nexos-web` oder eine neue `apiVersion`. Damit wird Frage 3 aus dem Nachtrag vom 15. Dezember 2026 (Versionsgrenzen) vor der Auslieferung nötig.
- `docs/API.md` beschreibt die Liste `settings` erst nach der Umsetzung.
- Frage 1 aus dem Nachtrag vom 15. Dezember 2026 (Rechte eines abgeschalteten Plugins) bleibt offen und wird hier nicht entschieden.
