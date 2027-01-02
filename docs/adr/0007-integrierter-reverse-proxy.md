# ADR 0007 – Integrierter Reverse-Proxy

**Status vom 21. Dezember 2026** · Die Integration direkt in NexOS ist als Produktziel für Phase 5b festgelegt. Die Auswahl der Software und die technische Umsetzung bleiben Entwurf.

## Ausgangslage

Der Nutzer möchte Domains, Ziele und Zertifikate direkt in NexOS verwalten. Ein gepflegter nativer Dienst soll die Anfragen verarbeiten. Die [Roadmap](../ROADMAP.md) ersetzt die frühere Festlegung auf Nginx Proxy Manager. Eine mögliche Übernahme bestehender NPM-Einträge ist separat zu prüfen.

Im ersten Durchlauf eine interne Testanwendung anhand ihrer Dienstkennung auswählen, Route und Zertifikat prüfen und eine fehlerhafte Änderung sicher zurücknehmen. Eine öffentliche Freigabe erfordert eine eigene Entscheidung. Geänderte Containerports sollen erkennbar sein. Die folgenden Paketbefunde stammen aus dem ursprünglichen Entwurf und müssen vor Auswahl und Umsetzung erneut geprüft werden.

### Befund (Debian Package Tracker, abgerufen am 14. Dezember 2026)

Quelle: <https://tracker.debian.org/pkg/caddy> und <https://tracker.debian.org/pkg/python-certbot>. `packages.debian.org` und `sources.debian.org` verlangten eine Browserprüfung und waren nicht abrufbar.

| Punkt | Befund |
|---|---|
| Caddy in Debian 13 (stable) | `2.6.2-12+deb13u1`, einziges Binärpaket `caddy`. In testing und unstable `2.11.4-2`, in Backports `2.11.2-1~bpo13+1`. Der Tracker meldet eine neuere Upstream-Version (2.11.9). |
| Sicherheit Caddy | Der Tracker listet für trixie 4 offene Sicherheitsprobleme (3 als „important“, 1 noch zu bewerten), darunter im Reverse-Proxy-Modul. Der Stand der Behebung in stable ist **nicht geprüft**. |
| DNS-Plugins im Caddy-Paket | **Nicht geprüft.** Der Tracker nennt nur ein Binärpaket, keine Dateiliste. Vermutung: DNS-Anbieter sind bei Caddy eigene Module, die in die Binärdatei gebaut werden müssen. Das Debian-Paket enthält sie dann vermutlich nicht. |
| certbot in Debian 13 | `python-certbot` `4.0.0-2+deb13u1`. |
| certbot-DNS-Plugins in Debian 13 | Belegt als eigene Quellpakete in stable (je `4.0.0-1`): `python3-certbot-dns-cloudflare` und `python3-certbot-dns-rfc2136`. |
| Weitere Plugins | Die aktuelle Quelle (unstable, `5.5.0-4`) baut zusätzlich `-dns-digitalocean`, `-dns-dnsimple`, `-dns-gehirn`, `-dns-google`, `-dns-linode`, `-dns-ovh`, `-dns-route53`, `-dns-sakuracloud`. Im Tracker tauchen außerdem `desec`, `hetzner-cloud`, `infomaniak` und `netcup` auf. Ob sie in Debian 13 enthalten sind, ist **nicht geprüft**. |

## Vergleich

| Punkt | nginx + certbot | Caddy |
|---|---|---|
| Aktualität über `apt` | Pakete aus Debian, Sicherheitsupdates über die Debian-Sicherheitsquelle | Paket in stable deutlich älter als Upstream (siehe Befund) |
| DNS-01 | Plugins als Debian-Pakete, für Cloudflare und RFC 2136 belegt | In Debian **nicht geprüft**. Ein eigener Build würde die Aktualisierung über `apt` verlieren (Vermutung). |
| Verlängerung | Über certbot (Zeitgeber im Debian-Paket **nicht geprüft**) | Eingebaut (aus Wissen, **nicht geprüft**) |
| Konfiguration | Textdateien, Test mit `nginx -t`, dann Reload (aus Wissen) | Caddyfile oder Admin-API, Test mit `caddy validate` (aus Wissen) |
| Passung zu ADR 0001 | Kein Go | Go. NexOS bettet den Proxy aber nicht ein, sondern konfiguriert ihn nur. Der Vorteil ist daher gering (Wertung). |

**Vorschlag:** `nginx` plus `certbot` mit DNS-01 als Standard, weil Pakete und Plugins belegt sind. Caddy bleibt Option, falls sich DNS-Module aus Debian-Paketen belegen lassen. Dazu ein Test auf `nexos-dev`.

## Vorschlag

### 1. Konfiguration schreiben und neu laden

- `nexos-web` hält Proxy-Einträge (Domain, Ziel, Zertifikatsart) in der Datenbank.
- Der Broker bekommt feste Aktionen nach ADR 0002, z. B. `proxy.config.apply`, `proxy.service.reload`, `proxy.cert.issue`, `proxy.cert.renew` (Namen Vorschlag). Keine Aktion nimmt Konfigurationstext, Pfade oder Shell-Text an.
- Eingaben streng geprüft: Domain nach festem Muster, Ziel nur Host und Port. Der Broker erzeugt die Datei selbst aus einer Vorlage und schreibt nur Dateien mit dem Präfix `nexos-`. Dateien des Nutzers bleiben unberührt.
- Ablauf: Datei schreiben, Test (`nginx -t`), Reload. Schlägt der Test fehl, wird die alte Datei zurückgelegt. Programme laufen mit fester Argumentliste, nie über eine Shell.
- Die Broker-Unit ist heute eng eingesperrt (`ProtectSystem=strict`, `PrivateNetwork=yes`). Schreibrechte für das Konfigurationsverzeichnis wären eine neue Lockerung und werden bei Einführung hier dokumentiert.

### 2. Zertifikate und Verlängerung

- Ausstellen braucht Netz. Der Broker hat keines. Vorschlag: eine eigene, fest konfigurierte Unit, die der Broker nur startet. Alternative wäre eine Lockerung des Brokers. Beides offen.
- Nach jeder Verlängerung lädt ein Hook den Proxy neu.
- Die Oberfläche zeigt Ablaufdatum und Zustand. Läuft eine Verlängerung fehl oder ist das Zertifikat bald abgelaufen, erscheint eine Meldung nach ADR 0003. Schwellenwert offen.

### 3. Sicherheitsfolgen

- **Secrets:** DNS-API-Schlüssel liegen im verschlüsselten Secret-Store (laut Auftrag; der Aufbau ist hier nicht geprüft). Zum Ausstellen entsteht kurzzeitig eine Datei mit Modus `0600` unter `/run/nexos`, danach wird sie gelöscht (Vorschlag). Nie ins Journal, nie in Meldungen.
- **Rechte:** Der Schlüssel soll nur Einträge der nötigen Zone ändern dürfen. Ein Wildcard-Zertifikat macht den Schlüssel mächtiger.
- **Angriffsfläche:** Der Proxy ist aus dem Netz erreichbar und damit das am meisten exponierte Teil. Die Oberfläche von NexOS wird nicht automatisch veröffentlicht.
- **Ziele:** Ob Weiterleitungsziele auf interne Adressen beschränkt werden, entscheidet der Nutzer.

### 4. Folge für die Roadmap (nicht geändert)

Phase 5b wäre heute „Nginx Proxy Manager“ mit Adapter. Nach diesem ADR würde daraus „Integrierter Reverse-Proxy“: eigene Oberfläche, Pakete aus Debian, Broker-Aktionen statt Adapter, keine Docker-Abhängigkeit. Der Aufwand verschiebt sich zu Konfigurationsgenerator, Zertifikatsablauf und Tests. `ROADMAP.md` bleibt unverändert, bis der Nutzer entschieden hat.

## Verworfene Alternativen

- **Nginx Proxy Manager im Container:** Vom Nutzer nicht gewollt, eigene Aktualisierung neben `apt`.
- **Freie Konfigurationsfelder in der Oberfläche:** Verstoßen gegen die Regel, dass keine Aktion freien Text annimmt.

## Folgen

- Neue Broker-Aktionen und eine Unit für Zertifikate. Jede wird bei Einführung mit ihrer Sicherheitslockerung dokumentiert.
- Tests mit Testdomain und Testzone, nicht mit echten DNS-Schlüsseln.

## Offene Fragen

- nginx oder Caddy: Soll die DNS-Plugin-Frage für Caddy zuerst geklärt werden?
- Welche DNS-Anbieter müssen von Anfang an unterstützt werden?
- Ausstellen über eigene Unit oder gelockerten Broker?
- Ab wann warnt die Oberfläche vor ablaufenden Zertifikaten?
- Gibt es einen Import aus einem vorhandenen Nginx Proxy Manager?
- Wo liegen Rechte für Proxy-Einträge im Rollenmodell?

## Vergleich auf nexos-dev am 2. Januar 2027

Die Debian-Pakete wurden heruntergeladen und in einem temporären Verzeichnis entpackt. Es wurde kein Proxy als Systemdienst installiert. Der [Vergleichstest](../../packaging/tests/proxy-compare.sh) lief zweimal in einem separaten Netzwerk mit ausschließlich lokalem Zugriff. Beide Programme lieferten über ein lokal erzeugtes Testzertifikat die erwartete Antwort. Der Test prüft die Vertrauenskette mit der Testdatei, verwirft ungültige Konfigurationen vor dem Laden und wechselt von Ziel A zu B und zurück. Die Rückkehr wird im Test explizit ausgelöst. Eine automatische Rücknahme nach fehlgeschlagenem Funktionstest steht aus.

| Paket aus Debian 13 | Ergebnis |
|---|---|
| [nginx](https://packages.debian.org/trixie/nginx) 1.26.3-3+deb13u12 | [Konfigurationsprüfung](https://nginx.org/en/docs/switches.html) und [Neuladen](https://nginx.org/en/docs/control.html) bestanden |
| [Caddy](https://packages.debian.org/trixie/caddy) 2.6.2-12+deb13u1 | Validierung und Neuladen bestanden. Die [Modulliste](https://caddyserver.com/docs/command-line) enthält keine Einträge unter dns.providers |
| Certbot 4.0.0-2+deb13u1 | Zeitgeber mit zwei täglichen Terminen und Zufallsverzögerung im Paket enthalten |
| [Cloudflare](https://packages.debian.org/trixie/python3-certbot-dns-cloudflare) und [RFC 2136](https://packages.debian.org/trixie/python3-certbot-dns-rfc2136) 4.0.0-1 | Beide Pakete deklarieren die passenden Certbot-Plugins. Keine externe DNS-Änderung, Ausstellung oder Verlängerung getestet |

Damit bleibt nginx mit Certbot die Empfehlung für die erste Integration. Eine Produktentscheidung steht aus. Die Sicherheitsbewertung aus dem Dezember ist historisch. Vor einer Freigabe ins Netz sind Versionen und Sicherheitsstand erneut zu prüfen.

Für die Wiederholung im leeren temporären Ordner auf der Test-VM die Debian-Pakete nginx und caddy unter pkgs entpacken und das Skript als compare.sh bereitstellen. Als normaler Benutzer ausführen. Anschließend den eigenen temporären Testordner einschließlich Testschlüssel entfernen.

```sh
sudo unshare --net bash -c 'ip link set lo up && exec runuser -u "$1" -- bash compare.sh' _ "$(id -un)"
```
