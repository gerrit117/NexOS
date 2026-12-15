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

- Jedes Plugin deklariert seine Rechte im eigenen Namensraum (z. B. `docker.read`, `docker.manage`, `docker.expert`). Die Rechte erscheinen im Rollenmodell. Standard: nur Administratoren.
- Der Nutzer sieht vor dem Aktivieren, welche Rechte ein Plugin verlangt.
- Ein Plugin kann **keine** Rechte des Kerns ändern und keine fremden Rechte vergeben.

### 4. Privilegierte Teile: ein Helfer pro Plugin

ADR 0002 hält den Broker klein und mit fester Aktionsliste. Er soll durch Plugins **nicht** beliebig erweiterbar werden. Deshalb gilt:

- Braucht ein Plugin root-Rechte, liefert es einen **eigenen Helfer** mit eigenem Socket, nach denselben Regeln wie ADR 0002: feste Aktionsliste, strenge Eingabeprüfung, `SO_PEERCRED`, kein freier Text, Journal, enges systemd-Einsperren. Der Code der Broker-Bibliothek (`internal/broker`) wird dafür wiederverwendet.
- Jede Lockerung wird im ADR des jeweiligen Plugins dokumentiert, mit dem Wert aus `systemd-analyze security`.

**Ehrliche Grenze:** Der Zugriff auf den Docker-Socket ist gleichbedeutend mit root (ADR 0002 nennt das bei der Gruppe `docker`). Der Docker-Helfer ist damit ein root-gleiches Bauteil. Er schützt durch Regeln für zulässige Container (Punkt 6), nicht dadurch, dass er keine Rechte hätte.

### 5. Oberfläche

- Einhängepunkte: Navigationseintrag, eigene Seite, Kachel auf der Übersicht.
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
- Wer davon abweichen will, braucht das Recht `docker.expert`. Die Oberfläche warnt dann ausdrücklich, dass das Container-Root-Rechten auf dem Host nahekommt. Jede Abweichung wird protokolliert.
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
