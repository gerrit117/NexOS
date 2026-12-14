# ADR 0005 – APT-Quelle und Signierschlüssel

**Status:** Entwurf · 14. Dezember 2026 · Teilentscheidungen für den ersten Kanal

## Festgelegt für den ersten Kanal

- GitHub Pages als Hosting-Ziel, Suite `trixie`, Architektur `amd64` einschließlich architekturunabhängiger Pakete. Ob das private Projekt den nötigen Tarif hat, ist vor der Veröffentlichung zu klären.
- Ziel: zusätzlich zur aktuellen Version zwei frühere Paketstände für Rückwechsel vorhalten. Der jetzige Bau enthält nur die aktuelle Version. Vor einem Rückwechsel auch die Kompatibilität der Datenbank prüfen.
- Hauptschlüssel offline, Signierunterschlüssel für ein Jahr. Öffentlichen Schlüssel über die Installationsanleitung und später die ISO bereitstellen.
- Testsignatur in jedem PR; echte Signatur nur manuell von `main` mit verpflichtender Freigabe. Die Veröffentlichung ist ein eigener Schritt.

## Ausgangslage

Die Roadmap (Phase 3) sieht eine signierte APT-Quelle vor. Heute entsteht in der CI (#28) ein Paket `nexos-web_<version>_amd64.deb` samt Prüfsumme. Damit Nutzer NexOS-Pakete mit `apt` installieren und aktualisieren können, braucht es ein Repository mit signierten Metadaten.

Es gibt zwei Ebenen (Einzelheiten in ADR 0006):

- **Ebene 1:** Debian-Basis und fremde Quellen (Debian, Docker-Repo). NexOS baut und spiegelt sie nicht. Sie haben eigene Schlüssel.
- **Ebene 2:** NexOS-eigene Pakete. Nur dafür gilt dieser ADR.

Go 1.26 ist nötig, Debian 13 liefert 1.24. Das betrifft nur den Build in der CI. Das Paket enthält die fertige Binärdatei.

## Vorschlag

### 1. Wofür die Signatur

- `apt` prüft die signierte Release-Datei (`InRelease`). Sie enthält die Prüfsummen der `Packages`-Listen, diese wiederum die der `.deb`-Dateien. Eine Manipulation an jeder Stelle fällt auf.
- Der öffentliche Schlüssel liegt auf dem Zielsystem. Der private Schlüssel liegt nur als CI-Secret vor, nie im Repo und nie auf dem Hosting.
- Die heutige Prüfsumme neben dem Paket ersetzt das nicht: Sie liegt am selben Ort wie die Datei und schützt nicht vor einem manipulierten Hosting.

### 2. Werkzeug

Eigenschaften aus allgemeinem Wissen, in dieser Sitzung **nicht geprüft** (auch nicht die Verfügbarkeit in Debian 13).

| | reprepro | aptly |
|---|---|---|
| Aufbau | Kommandozeile, Konfiguration in Textdateien | Go-Programm, eigene Datenbank, optional REST-API |
| Vorteil | Wenig Zustand, einfach in einem CI-Lauf zu betreiben | Snapshots, mehrere Veröffentlichungen, Spiegelung möglich |
| Nachteil | Wenig Komfort, kaum Snapshots | Mehr Zustand, der zwischen CI-Läufen erhalten bleiben muss |

Vorschlag: mit `reprepro` beginnen (ein Paketstrom, eine Suite). Auf `aptly` wechseln, wenn Snapshots oder mehrere Suiten nötig werden. Für Clients bleibt das unsichtbar, solange die Struktur (`dists/`, `pool/`) gleich bleibt.

### 3. Hosting

| Option | Bewertung |
|---|---|
| GitHub Pages | Kostenlos, nah an der CI. Grenzen laut GitHub: Site höchstens 1 GB, weiche Bandbreitengrenze 100 GB pro Monat, weiche Grenze 10 Builds pro Stunde (gilt nicht bei eigenem Actions-Workflow), Zeitlimit 10 Minuten pro Veröffentlichung, bei Überlast HTTP 429. Pages darf nicht als Hosting für kommerzielle SaaS dienen. Quelle: <https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits> (abgerufen am 14. Dezember 2026) |
| GitHub Releases | Dateien hängen pro Tag an Releases, `apt` erwartet eine feste Verzeichnisstruktur. Als alleiniges Hosting vermutlich ungeeignet (**nicht geprüft**). |
| Eigener Server oder Objektspeicher | Volle Kontrolle, keine fremden Grenzen. Kosten und Betrieb liegen bei uns. Preise **nicht geprüft**. |
| Gehosteter Dienst | Weniger Betrieb. Kosten, Grenzen und Bedingungen **nicht geprüft**. |

Offen bleibt, ob 1 GB reicht: Die Größe eines `nexos-web`-Pakets ist **nicht geprüft**, und das Repo wächst mit jeder behaltenen Version. Ob ein APT-Repository mit den Pages-Bedingungen vereinbar ist, ist ebenfalls **nicht geprüft**.

**Vorschlag:** Zuerst eine **eigene Domain**, dann das Hosting dahinter (Name z. B. `apt.<domain>`). Ein späterer Wechsel des Hostings ändert nur den DNS-Eintrag, nicht die Quelle auf den Clients. Start mit GitHub Pages, Wechsel bei Annäherung an die Grenzen.

### 4. Schlüsselverwaltung

- **`signed-by` statt `apt-key`:** Die Quelle liegt als `/etc/apt/sources.list.d/nexos.sources` (deb822) mit `Signed-By: /etc/apt/keyrings/nexos-archive-keyring.gpg`. Der Schlüssel gilt so nur für diese Quelle. `apt-key` gilt als veraltet, der genaue Stand in Debian 13 ist **nicht geprüft**.
- **Ablage:** `/etc/apt/keyrings` für von Hand abgelegte Schlüssel. Ein Paket darf seinen Schlüssel stattdessen unter `/usr/share/keyrings` ablegen (Konvention, **nicht geprüft**).
- **Subkeys:** Der Hauptschlüssel bleibt offline und beglaubigt nur. Zum Signieren dient ein jährlich zu erneuernder Unterschlüssel als Secret der geschützten CI-Umgebung.
- **Verteilung und Rotation:** Das Paket `nexos-archive-keyring` bringt den öffentlichen Schlüssel mit. Vor Ablauf eines Subkeys erscheint ein neues Keyring-Paket, noch vom alten Schlüssel signiert. So wechseln Clients ohne Handarbeit.
- **Verlust des privaten Schlüssels:** Das Widerrufszertifikat wird vorab erzeugt und offline verwahrt. Ohne Schlüssel lässt sich nichts mehr veröffentlichen. Nutzer müssen einen neuen Schlüssel über einen zweiten Kanal holen.
- **Kompromittierung:** Schlüssel widerrufen, Repository neu signieren, Hinweis im Repo und auf der Webseite. Ein Keyring-Paket, das der kompromittierte Schlüssel signiert hat, ist nicht vertrauenswürdig. Den Fingerabdruck des neuen Schlüssels müssen Nutzer über einen unabhängigen Kanal bestätigen.
- **Erstinstallation:** Die Anleitung soll Schlüssel und Fingerabdruck bereitstellen, die spätere ISO den öffentlichen Schlüssel mitliefern.

### 5. Umsetzung

- `.github/workflows/ci.yml`, `Makefile` und `packaging/repo/`: Bau und Prüfung mit `reprepro`, siehe [Entwicklung](../ENTWICKLUNG.md).
- Noch offen: Veröffentlichung, `nexos.sources`, Paket `nexos-archive-keyring`.

## Verworfene Alternativen

| Alternative | Warum nicht |
|---|---|
| `[trusted=yes]` in der Quelle | Schaltet jede Prüfung ab. |
| Schlüssel über `apt-key` oder in `trusted.gpg.d` | Der Schlüssel würde für alle Quellen gelten. |
| Nur Prüfsumme neben dem Download | Schützt nicht gegen manipuliertes Hosting. |
| Privater Schlüssel im Repo | Jeder mit Lesezugriff könnte Pakete signieren. |

## Folgen

- Keine echten Signierschlüssel in Pull Requests oder automatischen Push-Läufen.
- Schlüsselpflege wird eine dauerhafte Aufgabe (Ablaufdaten im Kalender).

## Offene Fragen

- Welche Domain, und wer verwaltet sie?
- Wo liegt der offline gehaltene Hauptschlüssel, und wer sichert ihn?
- Welcher Algorithmus wird für die echten Schlüssel verwendet?
- Reicht GitHub Pages für Größe und Bedingungen, und wie werden die zwei älteren Stände archiviert?
