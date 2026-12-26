# NexOS · Spielebibliothek, Archiv und native Dienste

**Planungsstand 21. Dezember 2026** · Vorgemerkt, noch nicht implementiert. Die [Roadmap](ROADMAP.md) bestimmt die Reihenfolge. Die [laufenden NAS- und Docker-Aufgaben](NAS-DOCKER.md) behalten Vorrang. Die optionalen Module sind keine neue Voraussetzung für die erste ISO.

## Produktentscheidung

Häufig benötigte Dienste sollen sich direkt in NexOS einrichten, aktualisieren, sichern und wieder entfernen lassen. Eine Funktion darf dafür einen gepflegten Hintergrunddienst verwenden. Der Nutzer soll dafür keinen eigenen Container samt Volumes, Ports und zweiter Benutzerverwaltung betreiben müssen.

| Ebene | Was dort hingehört |
|---|---|
| System | Ordner- und Gerätekennungen, Rechte, Aufträge, Zeitpläne, Ereignisse, Sicherungen, Updateverwaltung und Geheimnisse |
| Integrierter Dienst | Protokolle wie SMB und NFS sowie Reverse-Proxy und Zertifikate. In NexOS konfigurierbar, einzeln abschaltbar |
| Optionales NexOS-Paket | Spielebibliothek, Archiv, Geräteprofile und weitere Spezialfunktionen. Bei Bedarf installieren. Deaktivierte Module erzeugen keine dauerhaften Hintergrundscans |
| Externe App | Bewusste Wahl bei spezieller Laufzeit, erforderlicher Isolation oder fehlender sinnvoller nativer Anbindung. Freie Docker-Installation bleibt erhalten |

Erweiterungen nutzen die gemeinsame Oberfläche und API. Bei der Einrichtung zeigt NexOS zusätzlichen Speicherbedarf, Rechte, Dienste und Ports. Beim Entfernen bleiben Nutzdaten erhalten. Nur aktivierte Funktionen erscheinen in der normalen Navigation. Die Paketstrategie folgt [ADR 0006](adr/0006-basissystem-updates-und-paketschnitt.md).

## Wann welcher Schritt ansteht

| Zeitpunkt | Vormerkung | Erstes überprüfbares Ergebnis |
|---|---|---|
| Phase 4 · Neustart und Speicher | Abhängigkeiten von Pool, Dataset und Freigabe prüfen | Ein gesperrter Pool erscheint als offline. Kein leerer Ersatzordner, kein neuer Scan und keine scheinbar gelöschten Spiele |
| Phase 4 · nach Snapshot- und Dateimanager-Ausbau | Gemeinsamer Dateikatalog und Kopieraufträge, zuerst für das Archiv | Nach einem Abbruch setzt eine Übertragung fort. Eine veränderte Testdatei wird gemeldet. Die Quelle bleibt erhalten |
| Phase 4 · Dateidienste | NFS und Geräteprofile ergänzen, Bedarf für ältere FTP-Geräte klären | Ein Testgerät sieht genau die vorgesehenen Daten. Entzug sperrt den nächsten Zugriff. Zugriffsmodell pro Protokoll geprüft |
| Phase 5 · App-Verwaltung | Native Pakete im Katalog kennzeichnen, Ordner anhand ihrer ID zuweisen | Installieren, abschalten, aktualisieren und entfernen ohne Datenverlust. Keine manuelle Containerpflege |
| Phase 5b · Netzwerk | Integrierter Reverse-Proxy mit Zertifikaten gemäß [ADR 0007](adr/0007-integrierter-reverse-proxy.md) | Testapp intern erreichbar, Zertifikat erneuert, fehlerhafte Änderung verworfen |
| Phase 7 · Bibliotheken | Spielebibliothek als eigenes Paket auf Dateikatalog und Geräteprofilen | Ein Bestand versorgt zwei verschiedene Clients. Spielstände lassen sich unabhängig wiederherstellen |
| Phase 8 · Mobil | Archiv- und Speicherwarnungen, Freigaben und abgebrochene Übertragungen | Ein erkannter Fehler lässt sich bis zu Datei, Sicherung und Wiederherstellung verfolgen |

## Spielebibliothek

**Beispiel** · Im Wohnzimmer läuft ein Retro-System, unterwegs ein Handheld. Beide verwenden dieselbe Sammlung. Am Fernseher wird direkt auf das NAS zugegriffen. Für die Reise wählt der Nutzer eine Sammlung und ein Speicherbudget. NexOS zeigt, welche Titel lokal Platz finden. Bei der Rückkehr werden geänderte Spielstände verglichen.

### Erste Ausbaustufe

- [ ] Bestehende Ordner lesend einlesen. Plattform, Titel, Region, Sprache, Version und Disc-Reihenfolge erfassen. Mehrteilige Spiele zusammenhalten, etwa CUE und BIN. Unklare Treffer sammeln. Keine automatische Umbenennung.
- [ ] Originale, Updates, DLC, Patches, Handbücher und Cover einem Titel zuordnen. Mehrere Editionen bleiben auswählbar. Externe Metadatenquellen nur nach Aktivierung und Prüfung der Nutzungsbedingungen.
- [ ] Pro Gerät ein Profil mit Systemen, Zielpfaden, Protokoll, Berechtigungen und Übertragungsrichtung speichern. Vorschau mit Pfaden, Konflikten, benötigtem Platz und Testzugriff anzeigen.
- [ ] Spiele und BIOS im Regelfall schreibgeschützt bereitstellen. Spielstände pro Benutzer separat beschreibbar halten. Wo ein Client in den Spieleordner schreiben muss, einen eigenen Arbeitsbestand vorsehen.
- [ ] Spielstände vor Änderungen versionieren. Bei parallelen Änderungen beide Versionen behalten. Speicherstände des Spiels und Emulator-Savestates getrennt führen. Kompatibilität nur für getestete Kombinationen aus Spiel, Emulator und Version anzeigen.

### Geräteprofile für die Erprobung

| Kandidat | Bereitstellung | Was vor Freigabe geprüft wird |
|---|---|---|
| Batocera | SMB zuerst, danach NFS | ROMs, BIOS und Saves getrennt einbinden. Schreibbedarf von Metadaten, Start ohne NAS und Wiederverbindung prüfen |
| Handheld oder Laptop | Ausgewählte Titel lokal kopieren, Spielstände später abgleichen | Platzlimit, unterbrochene Kopie, Offline-Spiel und zwei geänderte Spielstände |
| PC mit Offline-Installern | SMB sowie lokaler Export | Installer, Patches, Handbücher und Versionen zusammenführen. Installation auf dem Zielgerät prüfen |
| Ältere Konsole mit FTP | Je Gerät Upload zu einem FTP-Server auf der Konsole oder Abruf vom NAS prüfen | Verbindungsrichtung, Dateigrößen, Zeichensatz und Zielstruktur nachweisen. Nur das freigegebene Verzeichnis sichtbar machen |

[Batocera dokumentiert getrennte Netzwerkpfade für ROMs, BIOS und Spielstände](https://wiki.batocera.org/store_games_on_a_nas). Das ist ein Testkandidat. Die übrigen Profile sind Produktideen und keine Zusage für konkrete Geräte. Pro Kombination den Stand „ungeprüft“, „getestet“ oder „eingeschränkt“ mit Version und Datum führen.

Klassisches FTP überträgt Zugangsdaten im Klartext ([RFC 2577](https://www.rfc-editor.org/rfc/rfc2577)). Nur als ausdrücklich aktivierter Kompatibilitätsmodus im isolierten lokalen Netz vorsehen, mit eigenem Konto und begrenztem Ziel. Wenn das Gerät es unterstützt, einen verschlüsselten Transfer bevorzugen. Kein automatischer Internetzugriff. NFS-Identitäten und SMB-Konten getrennt prüfen.

Später können Community-Profile im GitHub-Repository als deklarative Vorlagen mit Versionsnummer, Beispielstruktur und Testfällen gepflegt werden. Profile enthalten keine ausführbaren Skripte oder Zugangsdaten. Manuelle Einrichtung bleibt immer möglich.

## Archiv für große Sammlungen

Die Leitfrage lautet „Welche meiner Dateien gibt es nur einmal, und wann habe ich die zweite Kopie zuletzt erfolgreich geprüft?“

- [ ] **Eingang und Übernahme** · Kamera, USB-Platte, Netzwerkordner oder bestehende Sammlung auswählen. Bestand vorab vergleichen, nur fehlende Dateien kopieren, Ziel erneut lesen und prüfen. Quelle erhalten. Abbruch und Wiederaufnahme unterstützen.
- [ ] **Kopien und Prüfsummen** · Für eine Datei alle bekannten Speicherorte, Prüfdatum und Zustand anzeigen. Snapshots, Hardlinks, Replikate auf demselben Pool und physisch getrennte Sicherungen unterscheiden. Ungeprüfte Kopien kennzeichnen.
- [ ] **Datenträger außer Haus** · Registrierte USB-Platten mit Namen und optionalem QR-Etikett katalogisieren. Auch im Schrank durchsuchbar. Beim Anschließen zeigen, was fehlt, was sich geändert hat und welche Kopien fällig sind.
- [ ] **Dubletten und Vollständigkeit** · Erst Dateigröße, dann Prüfsumme und bei Bedarf direkter Vergleich. Identische Inhalte von ähnlichen Namen, alternativen Fassungen und Regionen trennen. Keine automatische Löschung. Erwartete Bestände aus eigenen Manifesten oder DAT-Dateien abgleichen.
- [ ] **Schonender Betrieb** · Prüfungen je Pool zeitlich begrenzen, laufende Backups und Scrubs berücksichtigen, ruhende Platten nur nach gewählter Regel wecken. Datenwachstum und Platzbedarf für die nächste Sicherung anzeigen.
- [ ] **Wiederherstellung** · Aus einer geprüften Zweitkopie zuerst an ein alternatives Ziel wiederherstellen, Inhalt prüfen und die Entscheidung über das Original beim Nutzer lassen.

**Abnahmeszenario** · Eine Datei umbenennen, eine zweite verändern und eine Sicherungsplatte abziehen. NexOS erkennt die Umbenennung, meldet die Abweichung und führt die abgezogene Kopie als offline. Nach dem Wiederanschließen nur die nötigen Dateien übertragen und eine Probe erfolgreich wiederherstellen.

## Software- und Firmwarearchiv · vorgemerkt nach dem Dateikatalog

- [ ] Hersteller- und plattformübergreifend Betriebssysteme, Anwendungen, Installationsmedien, Pakete, Treiber und Firmware aus eigenen Beständen aufnehmen. Windows-ISOs sind ein Beispiel. Pro Eintrag Produkt, Version, Quelle, Prüfsumme und Prüfdatum sowie je nach Typ Plattform, Edition, Sprache, Architektur, Build oder Zielgerät erfassen. Historische Versionen anheften und separat filtern.
- [ ] Später beim Einlesen vorhandener Ordner Produkt, Version und Plattform aus Dateinamen, eingebetteten Metadaten und Paketmanifesten vorschlagen. Bekannte Prüfsummen zum Abgleich verwenden. Dateien dabei nicht ausführen. Unsichere Treffer zur Bestätigung vorlegen, manuelle Korrekturen erhalten und unbekannte Dateien ohne Zuordnung aufnehmen.
- [ ] Für jede Produktreihe zwischen manueller Pflege, Benachrichtigung und automatischem Download wählen. Neue Ausgaben parallel ablegen, prüfen und erst danach als aktuell markieren. Keine bestehende Version überschreiben und keine Firmware automatisch installieren.
- [ ] Für automatische Produktupdates nur freigegebene Herstellerquellen mit überprüfbarem Abruf nutzen. Bei fehlender Schnittstelle, ablaufenden Links oder erforderlicher Anmeldung den offiziellen manuellen Bezug anbieten. Keine Lizenzschlüssel im Katalog. Verfügbarkeit alter Versionen nicht voraussetzen.
- [ ] Treiber und Firmware nach Hersteller, Modell und Hardware-Revision trennen. Zu einer Installation passende Treiber und Handbücher exportieren. ISO-Auswahl für KVM und später für die Installationsbibliothek wiederverwenden.
- [ ] Testfall für Aktualisierungen für verschiedene Formate, etwa ein Linux-ISO, ein Anwendungspaket und eine Firmwaredatei. Pro Produkt zwei Versionen, einen fehlerhaften Download und eine angeheftete ältere Ausgabe prüfen. Die ältere Ausgabe bleibt unverändert. Ein fehlerhaftes Update darf die letzte geprüfte Ausgabe nicht verdrängen.

## Integrierter Downloadmanager · nach der Transferverwaltung

Eine gemeinsame Oberfläche für Links, NZB-Dateien, Torrents und Archivfunde. Der Dateimanager stellt die dauerhafte Warteschlange und die Zielprüfung bereit. Das Softwarearchiv übergibt ausgewählte Dateien mit Quelle und Prüfsummen an den Downloadmanager und übernimmt geprüfte Ergebnisse in den Katalog.

1. **Grundfunktionen und Direktdownloads** · Links sammeln, Verfügbarkeit und Größe prüfen, Pakete bilden, Dubletten erkennen. Priorität, Zeitfenster, Bandbreite, Kategorien, Zielordner und Verlauf pro Nutzer. Unterbrochene Aufträge nach Möglichkeit fortsetzen. Ziel anhand seiner ID prüfen, bei gesperrtem Speicher warten und niemals in den leeren Mountpfad schreiben.
2. **One-Click-Hoster** · Erweiterbare Anbindung pro Anbieter, mehrere Konten, Kontingente, Wartezeiten und parallele Verbindungen. Rückfragen und Captchas dem Nutzer vorlegen. Zuerst einen Anbieter vollständig testen.
3. **Usenet** · NZB-Import und überwachte Ordner, NNTP über TLS, priorisierte Server und Ersatzserver, PAR2-Prüfung und Reparatur, mehrteilige Archive entpacken.
4. **BitTorrent** · Magnetlinks und Torrent-Dateien, Dateiauswahl, getrennte Up- und Downloadlimits, Seeding nach Zeit oder Verhältnis und manuelles Beenden. Vor dem Start auf den Upload hinweisen.
5. **Gemeinsamer Abschluss** · Speicherplatz für Download und Entpacken berücksichtigen. Prüfen und in einem begrenzten Arbeitsverzeichnis entpacken, erst vollständige Ergebnisse ans Ziel übergeben. Keine automatische Ausführung. Geheimnisse pro Nutzer trennen und aus Verlauf und Protokollen heraushalten.

Erste Abnahme mit einem unterbrochenen Direktdownload auf einem gesperrten Dataset. Nach Freigabe am richtigen Ziel fortsetzen, Prüfsumme vergleichen und genau einen Katalogeintrag erzeugen.

### Internet Archive als optionale Quelle

- [ ] Direkt in NexOS [suchen](https://archive.org/developers/internetarchive/cli.html) oder einen archive.org-Link einfügen. Nach Sammlung, Jahr und Dateiformat filtern. Suchaufträge für seltene Betas speichern und neue Treffer melden.
- [ ] [Metadaten und Dateiliste](https://archive.org/developers/md-read.html) vor dem Download anzeigen. Einzelne Dateien oder ganze Einträge auswählen. Quelle, Kennung, Dateiname, Abrufdatum und verfügbare Prüfsummen festhalten. Community-Funde separat kennzeichnen und nie für automatische Herstellerupdates verwenden.
- [ ] Öffentliche Suche ohne Konto. Optionale [Kontoanbindung](https://archive.org/developers/tutorial-get-ia-credentials.html) für berechtigte Abrufe. Anmeldeverfahren vor Umsetzung prüfen, Sitzungen pro Nutzer trennen und widerrufbar machen. Keine Zugangsdaten in Katalog oder Protokoll.
- [ ] Direktdownload als Standard. [BitTorrent](https://help.archive.org/help/archive-bittorrents/) nur bei verfügbarem Torrent und bewusster Auswahl mit Hinweis auf Upload. Dateiauswahl vor dem Start, Bandbreitenlimit und Seeding-Regeln. Bei veraltetem Torrent Direktdownload anbieten. Die Auswahl direkt an den integrierten Downloadmanager übergeben.

## Weitere Ideen nach persönlichem Nutzen

Die folgenden Vorschläge bleiben optional. Ihre Reihenfolge ist offen.

| Idee | Praktischer Nutzen | Passender Zeitpunkt |
|---|---|---|
| „Was hängt daran?“ | Vor einem Pool-Export oder Umbenennen alle betroffenen Freigaben, Container, VMs, Spieleprofile und Sicherungen auflisten | Neustartverwaltung in Phase 4, danach pro Modul ergänzen |
| Umzugsprüfung für Unraid | Alte und neue Pfade gegenüberstellen, fehlende Mounts und Zugriffsprobleme vor dem Umschalten melden, geprüfte Kopien protokollieren | Nach Import und Docker-Pfadverwaltung |
| Dienstübersicht mit FRITZ!Box | Pro Webdienst interne Adresse, Ziel, Port, Zertifikat, VPN und bekannte Portfreigaben zusammenführen. Unbekannte Erreichbarkeit kennzeichnen | Phasen 5b und 5d |
| Wiederherstellungsprobe | Regelmäßig ausgewählte Saves, Fotos und Dokumente in ein Testziel zurückholen und Ergebnis melden | Nach Sicherungs- und Snapshot-Ausbau |
| Offline-Softwarearchiv | Eigene Installer, Treiber, Firmware, Handbücher und Prüfsummen nach Gerät, Modell und Version bündeln | Nach dem Archivkatalog |
| Medienprüfung | Fehlende Bestandteile, beschädigte Dateien und abweichende Versionen im vorhandenen MediaManager anzeigen. Genau eine Komponente verändert die Originale | Phase 7 mit NexMedia |
| Installationsbibliothek | ISO-Dateien nach Version und Prüfsumme verwalten, für KVM auswählen und später Netzwerkstart als eigenes Modul prüfen | Ab Phase 5c, mit der ISO in Phase 9 erproben |
| Spielwelten sichern | Für private Gameserver vor Updates einen konsistenten Stand sichern, Version und Mods festhalten und die Welt in einer getrennten Testinstanz wiederherstellen | Nach Docker-Lebenszyklus und Wiederherstellung, je Spiel mit geprüftem Adapter |
| SD-Karten für Handhelds | Zielkarte wählen, fehlende Titel und benötigten Platz anzeigen, nur Änderungen übertragen und anschließend die Kopie prüfen. Fremde Dateien bleiben erhalten | Nach Geräteprofilen und wiederaufnehmbaren Übertragungen |
| LAN-Cache für Spiele | Wiederholte Downloads mehrerer Geräte messen. Aufwand für DNS, Platz und unterstützte Clients erst anhand des tatsächlichen Nutzens bewerten | Nach Netzwerkverwaltung, nur bei Bedarf |
