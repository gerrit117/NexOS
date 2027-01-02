# Entwicklungsstand

Stand 2. Januar 2027. Zuletzt installiert und geprüft ist DB9, Version `0.2.3~db9` auf `nexos-dev`. Auf `main` liegen NAS 1–17, Docker 1–5.4d, Erweiterungszentrum, gruppierte Navigation und Speicherrollen sowie die Planung für NexMedia und WireGuard. Die [Projektregeln](../AGENTS.md) sehen nach jeder abgeschlossenen Aufgabe einen direkten Push auf GitHub vor.

## Abgeschlossen

- NAS 1–17 einschließlich Dateimanager, Freigaben, Snapshot-Wiederherstellung und Hintergrundaufträgen.
- Docker 1–3 mit persönlicher Ansicht, Gruppensteuerung, Startregeln, Zeitplänen und Konfigurationstransfer.
- Docker 3 wurde mit isolierten Alpine-Containern geprüft. Die Installation ließ vorhandene Container und Autostartregeln unverändert.
- [Docker 4](adr/0027-docker-unterordner.md) ist über [PR #44](https://github.com/gerrit117/NexOS/pull/44) auf GitHub verfügbar. Go, 47 Webtests, Chromium mit simulierter API auf Desktop und Mobil sowie der Debian-Paketbau bestanden. GitHub CI für 3dad7ae erfolgreich.
- Praxistest auf nexos-dev mit temporärem ZFS-Pool und isoliertem Alpine-Container bestanden. Geprüft wurden Unterordner mit Umlaut und Leerzeichen, Symlinks, Schreibrechte, gleichzeitige Einbindungen mit und ohne Schreibschutz, Containerzuordnung und Startsperre bei ausgehängtem Pool. Die Testressourcen wurden entfernt.
- Vor der Installation wurden Datenbank und Konfiguration gesichert. Alle vier Pakete mit geprüften SHA-256-Summen installiert. Weboberfläche über HTTPS erreichbar, Ordner-API ohne Anmeldung gesperrt. Die bestehenden Container behielten Status, Startzeiten, Neustartzähler und Startregeln. Keine fehlgeschlagenen Systemdienste. Zwei ältere fehlgeschlagene Aufträge bestanden bereits vor dem Upgrade.

### Docker 5.1 · 27. Dezember 2026

[Appdata](adr/0029-docker-appdata.md) in den Docker-Einstellungen und im Installationsassistenten. Serverweiter Standard optional, auf der VM noch keiner ausgewählt. Keine Migration. Speicherprüfung nur im gewählten Ordner, logische Dateigrößen, keine automatische Löschung. Schreibrechte hängen von der Container-UID ab.

- Linux-Build mit Go vet und Tests, 47 Webtests, Svelte-Prüfung, Browserablauf mit simulierter API auf Desktop und Mobil sowie Debian-Paketprüfung bestanden.
- Isolierter ZFS-Test mit Alpine ohne Netzwerk bestanden. Getestet wurden Ordnererstellung, Namenskonflikt, Schreibschutz, Verweise, Dateigröße, ungenutzter Ordner, Zuordnung bei laufendem und gestopptem Container und ausgehängter Pool. Testressourcen entfernt.
- Datenbank und Einstellungen vor dem Upgrade gesichert. Vier Pakete installiert. Prüfsummen, Dienstprogramme, Datenbank und HTTPS geprüft. Appdata ohne Anmeldung mit HTTP 401 gesperrt. Kein angemeldeter Durchlauf gegen die installierte WebUI. Bestehende Container und Auftragsstände unverändert.

### Docker 5.2 · 27. Dezember 2026

[Speicheranalyse und Zielpool](adr/0030-docker-speicher.md) unter Einstellungen → Docker. Der Zielpool ist nur eine Vormerkung. Auf nexos-dev wurde kein Ziel gesetzt und nichts migriert.

- Go vet, Go-Tests, 47 Webtests, Svelte-Prüfung, Chromium mit simulierter API (Desktop und Mobil), Paketbau und SHA-256-Prüfung bestanden.
- Zwei isolierte Alpine-Container mit einem gemeinsamen Volume. Die Analyse erfasste beide einschließlich des gestoppten Containers, danach einen und schließlich keinen Nutzer. Volume nur einmal gezählt. Testcontainer und Testvolume entfernt.
- Nach Sicherung der Konfiguration und Datenbank alle vier Pakete auf nexos-dev installiert. Die installierte Plugin-Schnittstelle lieferte Größen für drei Images, drei Container und zwölf Cache-Einträge. Keine Volumes. Dienstprogramme und Datenbank geprüft. WebUI erreichbar, beide neuen Endpunkte ohne Anmeldung gesperrt. Kein angemeldeter WebUI-Test am laufenden Server. Die Poolauswahl wurde mit Testdaten geprüft. Vorhandene Container, Startzeiten, Neustartregeln und Auftragsstände unverändert.

### Docker 5.3a · 27. Dezember 2026

[Einzelumzug](adr/0031-appdata-umzug.md) aus dem Appdata-Standard heraus. Nur direkt eingebundene, gleichnamige Einzelordner. Vorschau, Auftragsanzeige, SHA-256-Vergleich, Containerwechsel und Rückkehr bei Fehlern. Keine Links, Sonderdateien oder erweiterten Attribute. Kein manueller Abbruch oder automatischer Wiederanlauf nach einem Absturz.

- Go vet, Go-Tests, 47 Webtests, Svelte-Prüfung, Browserablauf mit simulierter API (Desktop und Mobil), Debian-Paketbau und SHA-256-Prüfung bestanden.
- Isolierte Nginx-Container ohne Netzwerk auf temporärem ZFS-Pool geprüft. Umzüge im selben Dataset und zwischen zwei Datasets bestanden. Laufender Container las die Kopie, gestoppter Container blieb gestoppt. Bei simuliertem Fehler der Startprüfung wurde das Original wieder gestartet. Zweiter Container an der Quelle sperrte die Vorschau. Testdaten und Testcontainer entfernt.
- Datenbank und Einstellungen gesichert, alle vier Pakete auf nexos-dev installiert. Dienste, HTTPS und Datenbank geprüft. Unangemeldeter POST ergab 401. Bestehende Container und Aufträge unverändert. Kein angemeldeter Durchlauf gegen die installierte WebUI und kein Umzug bestehender Nutzdaten.

### Erweiterungszentrum · 28. Dezember 2026

[PR #42](https://github.com/gerrit117/NexOS/pull/42#issuecomment-8142891769) ohne Merge geschlossen. Nach Prüfung des vollständigen Git-Archivs wurde `feat/plugin-core-ui` lokal und auf GitHub entfernt. Die drei Entwurfscommits bis `38507db` bleiben im Archiv und über den PR nachvollziehbar. Nur die Planung wurde geändert. Keine neue Installation.

## Weiterarbeit

Phase 5a läuft. Als Nächstes folgen App-Zuordnung und weitere Betriebsfunktionen. Die ISO bleibt in Phase 9.

## Einstieg

[Projektregeln](../AGENTS.md) und [Bauanleitung](ENTWICKLUNG.md) lesen. Vor Arbeiten an einer VM den tatsächlichen Paketstand und offene Aufträge prüfen. Freigaben für vergangene Praxistests gelten nur für die damaligen Testressourcen.

## Roadmap

27.12.2026 · [WireGuard und DDNS](ROADMAP.md#wireguard-und-ddns) in Phase 5d um Schnellstart, erweiterte Einstellungen und beide Verkehrsrichtungen für Docker ergänzt. Phase 5a verweist auf die zentrale Datenbankverwaltung im Masterplan. Planung ohne Änderungen an Software oder Installation. Zum damaligen Stand folgte Docker 5.

## Projektübergreifende Planung

27.12.2026 · Chat 00 · [ADR 0028](adr/0028-nexmedia-identitaet.md) hält getrennte Projekte und gemeinsame Identität als erweiterbares Ziel fest. Einstiegsregeln aktualisiert und Verweise geprüft. Nur Dokumentation, keine Programmtests oder Installation. Docker 5 bleibt als Nächstes vorgesehen.

26.12.2026 · Chat 00 · [NexMedia-Bestandsaufnahme und Integrationsplan](integration/OVERVIEW.md) lokal angelegt. Paketstand und MediaManager-Image lesend bestätigt. Keine gemeinsame Laufzeitprüfung, Veröffentlichung oder Installation. Zum damaligen Stand folgte Docker 5. Vor dem Auftragsmodell in MediaManager Phase 2 die Zuordnung von Anfragen, Aufträgen und Medien abstimmen.

### Migrationsplanung · 28. Dezember 2026

[Speicher 1–6 und Live-Installation](adr/0032-migrationsassistent.md) eingeordnet. Struktur des Unraid-Bootsticks lesend geprüft. Noch kein Importadapter oder Creator installiert. Zum Planungszeitpunkt lief Docker 5.3a.

### Docker 5.3b · 28. Dezember 2026

[Sammelumzug](adr/0033-appdata-sammelumzug.md) installiert als `0.2.2~organize5.3b`. Lokal 47 Webtests, Svelte-Prüfung, beide Web-Builds, Chromium mit simulierter API auf Desktop und Mobil sowie Store-Tests bestanden. API für Linux kompiliert. Geteilte Ordner und aktive Abhängigkeiten werden blockiert. Wiederaufnahme zwischen Ordnern mit erneuter Bestätigung. [GitHub CI](https://github.com/gerrit117/NexOS/actions/runs/52269556760) für abc456c nach Ergänzung der beiden Adminrouten erfolgreich. Go vet, alle Tests und Debian-Build auf der VM bestanden.

Isolierter API- und Broker-Test mit temporärem ZFS-Pool, zwei Datasets und zwei Nginx-Containern ohne Netzwerk. Fehler vor dem zweiten Wechsel injiziert, Restliste und unveränderten Standard geprüft, nach erneuter Vorschau nur den zweiten Ordner übertragen. Zielpfade, Inhalte, Modus 0640, laufenden und gestoppten Zustand sowie abschließenden Standardwechsel geprüft. Kein Stromausfalltest. Testcontainer einschließlich Sicherungskopien, Pool und Buildordner entfernt.

Datenbank und Konfiguration vor Installation gesichert, vier Paketprüfsummen auf VM und Mac bestätigt. HTTPS 200, Batch ohne Anmeldung 401. Vorhandene Container einschließlich Startzeiten, Neustartzähler und Restart-Policies unverändert. Keine fehlgeschlagenen Dienste.

### Docker 5.3c · Bestandsaufnahme

Auf nexos-dev am 28.12. lesend geprüft. Docker meldet overlayfs mit containerd-Snapshotter. Unter /var/lib/docker liegen rund 552 KiB und unter /var/lib/containerd rund 350 MiB auf ext4. Zwei containerd-Namespaces gefunden. Vor der Migration Eigentümerschaft und aktive Verbraucher prüfen, beide persistenten Pfade separat erfassen, Laufzeitdaten unter /run ausschließen und Rückkehr vor einem echten Wechsel testen. Keine Dienst- oder Datenverlagerung erfolgt.

### Docker 5.3c · Umsetzung

[Docker-Systemspeicher](adr/0034-docker-systemspeicher.md) als Prüfstand für `0.2.2~organize5.3c`. Vorschau, Dienstwechsel, ZFS-Datasets, Prüfsummen, Mount-Abhängigkeiten und Rückkehr implementiert. Sechs lokale Python-Tests, Linux-Vet der betroffenen Go-Pakete, Svelte-Prüfung, 47 Webtests und Chromium mit simulierter API auf Desktop und Mobil bestanden. [CI für e13cda2](https://github.com/gerrit117/NexOS/actions/runs/52271724631) bestanden.

Die nur lesende Vorschau des Helfers auf nexos-dev hat beide Pfade sowie zwei laufende von drei Containern erkannt. Die Oberfläche zeigt den aktiven Pool bei zwei passenden Mounts und weist bei fehlender automatischer Einbindung auf den manuellen Start hin. Kein Dienststopp bei der Vorschau.

### Docker 5.3c · Praxisabnahme und Installation

28.12.2026 · Wechsel mit dem realen Helfer unter temporärem systemd-Dienst, ohne den Webauftrag auszulösen. Docker CE 29.10.2 und containerd 2.4.3 auf nexos-dev mit temporärem 3-GiB-Dateipool. Erster Versuch wegen vier abweichender Setgid-Bits vor der Umschaltung abgebrochen, bisherige Dienste wiederhergestellt. Mit CAP_FSETID im Speicherbroker bestanden Kopie, Prüfsummen, beide ZFS-Mounts, Prüfung auf falsche Dataset-GUID und anschließende Rückkehr zu ext4. Container-IDs, Betriebszustände, Startregeln, Neustartzähler, Images, Netzwerk- und Volumennamen abgeglichen. Keine benannten Volumes im Testbestand. Zwei laufende Container kurz unterbrochen. Der Timer für Containerabhängigkeiten fiel während des direkten Helfertests einmal aus und lief danach wieder erfolgreich. Kein VM-Neustart, keine Bootabnahme.

Vier Pakete in Version `0.2.2~organize5.3c` nach Datenbank- und Konfigurationssicherung installiert. SHA-256 auf VM und Mac geprüft. HTTPS 200, neuer Endpunkt anonym 401. Installierter Helfer und Dienstrecht geprüft, keine fehlgeschlagenen Dienste. Installation ohne weitere Containerneustarts. Testpool, zusätzliche Units und temporäre Dateien entfernt. Docker und containerd verwenden wieder die ursprünglichen Systemverzeichnisse. Auf der VM ist kein dauerhafter Zielpool vorgemerkt.

### Docker 5.4a · Manuelle Appdata-Sicherung

[Appdata sichern](adr/0035-appdata-sichern.md) für 1–32 eindeutig zugeordnete Container. Bestehende oder neue Restic-Archive, globaler Auftrag, vollständiger SHA-256-Rücklesevergleich und Manifest ohne Umgebungswerte. Weitere Volumes und Schreibschichten separat sichern. Keine Web-Wiederherstellung oder Zeitpläne in dieser Version.

Go vet, Linux-Tests, 47 Webtests, Svelte-Prüfung, beide Web-Builds, Desktop und Mobil mit simulierter API bestanden. Auf nexos-dev den Broker-Aufruf mit zwei isolierten Nginx-Containern, temporärem ZFS-Dataset und eigenem Restic-Archiv geprüft, auch mit den eingeschränkten Dienstrechten. Ein laufender und ein gestoppter Container, neues und bestehendes Archiv, falsches Passwort vor Containerstopp abgewiesen. Beide Snapshots mit Restic vollständig gelesen und probeweise extrahiert. Inhalte, Modus 0640 und Manifest geprüft. Kein produktiver Sicherungsauftrag. Testressourcen entfernt.

Datenbank und Konfiguration vor Installation gesichert. Vier Pakete `0.2.2~organize5.4a` installiert, Prüfsummen auf VM und Mac bestätigt. HTTPS 200 und neuer Endpunkt anonym 401. Bestehende Container einschließlich Startzeiten und Neustartzähler unverändert, keine fehlgeschlagenen Dienste. Nächster Schritt 5.4b.

### Docker 5.4b · Selektive Wiederherstellung

[Appdata wiederherstellen](adr/0036-appdata-wiederherstellen.md) als separate Kopie oder am ursprünglichen Ort mit Rückkehr bei Startfehler. Bereits abgeschlossene Ordner bleiben bei späteren Fehlern geändert. Die Wiederherstellung legt gelöschte Container nicht neu an.

Go vet, Linux-Tests, 47 Webtests, Svelte-Prüfung, beide Web-Builds und Chromium mit simulierter API auf breiter und schmaler Ansicht bestanden. Auf nexos-dev den Speicherhelfer direkt mit Restic, zwei ZFS-Datasets und isolierten Containern unter eingeschränkten Dienstrechten getestet. Einzelwahl, Zielkonflikt, simulierter Startfehler mit Rückkehr, Erhalt des bisherigen Ordners und der Betriebszustände sowie Dateiwiederherstellung ohne Container geprüft. Kein vollständiger Wiederherstellungsauftrag über die installierte WebUI.

Nach Datenbank- und Konfigurationssicherung vier Pakete in Version `0.2.2~organize5.4b` installiert. Prüfsummen auf VM und Mac bestätigt. HTTPS 200, neuer Endpunkt anonym 401. Bestehende Container einschließlich Startzeiten und Neustartzähler unverändert, keine fehlgeschlagenen Dienste. Testressourcen und temporären Build-Ordner entfernt. Als Nächstes folgen Zeitpläne und Aufbewahrung (5.4c).

### Docker 5.4c · Zeitpläne und Sicherung vor Updates

[Profile](adr/0037-appdata-zeitplaene.md) mit Serverzeit, Aufbewahrung nach Anzahl, verschlüsseltem Archivpasswort, Benachrichtigungen, Rücklesevergleich und Restic-Prüfung. Vor Updates optional ein geschützter Appdata-Stand. Kein vollständiger Image-Rollback. Die Aufbewahrung entfernt nur Profilstände und führt kein prune aus.

Go vet, Linux-Tests, 47 Webtests, Svelte-Prüfung, beide Web-Builds und Chromium mit simulierter API auf Desktop und Mobil bestanden. In isolierter Testdatenbank verpassten Termin, Rechteverlust, Benachrichtigung, Update-Sperre und Pause geprüft. Auf nexos-dev mit isoliertem Container, Test-ZFS und Restic den Helfer unter Dienstrechten ausgeführt. Eine manuelle, zwei planmäßige und eine geschützte Sicherung. Bei Aufbewahrung 1 blieb je ein lesbarer Stand aller drei Arten. Kein echter Image-Wechsel und kein zeitgesteuerter Durchlauf über die installierte WebUI.

Nach Sicherung von Datenbank und Konfiguration vier Pakete in Version `0.2.2~organize5.4c` installiert, SHA-256 auf VM und Mac bestätigt. HTTPS 200, Profil-Endpunkt anonym 401. Keine Profile eingerichtet. Bisherige Container einschließlich Startzeiten und Neustartzähler unverändert. Keine fehlgeschlagenen Dienste. Neue Testressourcen und temporärer Build entfernt.

### Docker 5.4d · Umzug prüfen

29.12.2026 · [Migrationsbericht und Manifestexport](adr/0038-appdata-migration.md) für ausgewählte Appdata-Ordner. Startregeln ab 5.4d, lokale Image-Prüfung mit Digest, Speicherzuordnung und Variablennamen ohne Werte. [Unraid-Referenzfall](adr/0032-migrationsassistent.md) lesend mit laufender Poolstruktur und Freigaberegeln abgeglichen. Keine Änderungen an Unraid.

Go vet, Linux-Tests, 47 Webtests, Svelte-Prüfung, beide Web-Builds und Desktop- und Mobiltests inklusive JSON-Download mit simulierter API bestanden. Auf nexos-dev den Speicherhelfer unter Dienstrechten mit getrennten ZFS-Datasets, Restic und drei isolierten Containern geprüft. Wiederherstellung und Zielkonflikt bestanden. Testcontainer mit exakt gleichem Image manuell gestartet, Inhalt abgerufen und verändert. Nach manueller Rückkehr lieferte die Quelle den unveränderten Inhalt. Kein zweiter Docker-Host, automatischer Import oder vollständiger Frozen State.

Datenbank und Konfiguration vor Installation gesichert. Vier Pakete `0.2.2~organize5.4d` installiert, SHA-256 auf VM und Mac bestätigt. HTTPS 200, Wiederherstellungs-Endpunkt anonym 401. Bestehende Container einschließlich Startzeiten und Neustartzähler unverändert. Keine fehlgeschlagenen Dienste. Neue Testressourcen und temporärer Build entfernt. Als Nächstes folgt das Erweiterungszentrum.

### Erweiterungszentrum und Navigation

29.12.2026 · [Erweiterungen](adr/0039-erweiterungszentrum.md) mit lokalem Paketindex, Status, Abhängigkeiten, Rechten, Änderungsverlauf und Aktivierung. Vier Hauptgruppen, ausklappbares Mobilmenü und kurze Seitenköpfe. Aktiver Eintrag mit grüner Fläche ohne Schatten oder linke Linie. Paketaktionen und Systemjournal bleiben offen.

Linux-Tests, Go vet, Svelte-Prüfung, beide Web-Builds und 49 Webtests bestanden. Chromium mit isolierten API-Antworten bei 320, 390 und 1360 Pixeln, hell und dunkel, Leserechte, Verwaltung, Docker ohne allgemeine Erweiterungsrechte, Bestätigung und Abbruch, Navigation nach Änderungen, Fehler und leerer Bestand geprüft. Docker-Einstellungstests bestanden. Auf nexos-dev echten Katalog unter eingeschränktem Dienstkonto vor und nach Installation geprüft. Keine Änderung der Docker-Aktivierung auf der laufenden VM und keine vollständige Browserprüfung mit echter Adminsitzung.

Nach Sicherung von Datenbank und Konfiguration vier Pakete installiert. Nach der optischen Korrektur erneut Webtests, Builds und Installation mit Version `0.2.2~organize5.5~extensions1.1`. Prüfsummen auf VM und Mac bestätigt, HTTPS 200 und Katalog anonym 401. Bestehende Container einschließlich Startzeiten und Neustartzähler unverändert. Keine fehlgeschlagenen Dienste. Temporärer Build entfernt. Weiter mit Speicher 1, den Rollen für Datenträger und Speicherorte.

### Speicher 1 · Rollen

29.12.2026 · [Speicherrollen](adr/0040-speicherrollen.md) für Dateisysteme, ZFS-Pools und Datasets mit stabilen Kennungen. System wird automatisch erkannt. Mehrere Rollen je Ziel, Konflikterkennung und Protokollierung. Reine Planung ohne Datenbewegung oder Änderung der Dienstpfade.

Linux-Tests und Go vet, 49 Webtests, Svelte-Prüfung, beide Web-Builds und bestehende Speicher-Browsertests bestanden. Rollen mit simulierter API bei 320, 375 und 1320 Pixeln geprüft. Auf nexos-dev Systemdateisystem unter eingeschränktem Dienstkonto erkannt, Pool und zwei Datasets lesend geprüft. Mit isolierter Testdatenbank drei Rollen zugewiesen, konkurrierende Änderung abgewiesen, Datenbank erneut geöffnet und Zuordnung entfernt. Keine Schreibprüfung mit der laufenden WebUI.

Nach Konfigurations- und Datenbanksicherung vier Pakete in Version `0.2.2~storage1` installiert, SHA-256 auf VM und Mac bestätigt. HTTPS 200, Rollen ohne Anmeldung 401. Keine Rollen in der laufenden Datenbank zugewiesen. Bestehende Container einschließlich Startzeiten und Neustartzähler unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Als Nächstes folgt Speicher 2, die lesende Erkennung mit Abhängigkeiten und Vorschau einschließlich Unraid.

### Speicher 2a · Unraid-Konfiguration

29.12.2026 · [Vorschau](adr/0032-migrationsassistent.md) unter Speicher → Import vorbereiten. Feldnamen am Bootstick lesend abgeglichen. Synthetischer Referenzfall mit zwei RAIDZ1-Gruppen, Btrfs, fehlenden, geschützten und doppelt zugeordneten Geräten sowie Appdata und VMs. Keine reale Migration. [Desktop](screenshots/storage/abgleich-breit.png) · [Mobil](screenshots/storage/abgleich-schmal.png).

Go-Tests und vet, Python-Tests, Svelte, beide Builds und 51 Webtests bestanden. Node 20 der VM unterstützt den Testaufruf mit glob nicht, deshalb dort npm exec mit Node 22. Browser mit simulierter API ab 320 px und bestehende Speichertests bestanden. Auf der VM angemeldeter Test der API mit isolierter Datenbank und echter Inventur. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage2a installiert. HTTPS erreichbar, anonyme Vorschau 401, Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit 2b, Geräteidentität und Bootschutz.

### Speicher 2b · Gerätekennungen und Live-Medien

29.12.2026 · [Bootschutz](adr/0032-migrationsassistent.md) und Suche nach WWN, UUID und PARTUUID. [Desktop](screenshots/storage/kennung-breit.png) · [Mobil](screenshots/storage/kennung-schmal.png). Live-Pfade und geklonte Partitionen synthetisch geprüft. Der Webdienstbenutzer erkannte auf der VM ein Systemlaufwerk, zwei Partitionstabellen und fünf Partitionskennungen. Kein ISO-Boot.

Linux- und Python-Tests, vet, Svelte, beide Builds, 51 Webtests und Speicher-Browserprüfungen bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage2b installiert. HTTPS und anonymer Zugriff geprüft, Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit 2c, Abgleich der Unraid-Erwartung mit dem Prüfimport.

### Speicher 2c · Unraid-Poolauswahl und Prüfimport

29.12.2026 · [Profilabgleich](adr/0032-migrationsassistent.md). [Desktop](screenshots/storage/poolauswahl-breit.png) · [Mobil](screenshots/storage/poolauswahl-schmal.png). Echte ZFS-Topologien auf Dateien und virtuellen Blockgeräten geprüft. Auf nexos-dev acht neue LUKS2-Testgeräte mit zwei RAIDZ1-Gruppen erstellt und exportiert. Probe über die interne Prüffunktion mit synthetischen Seriennummern und realen LUKS-UUIDs. Suche erfolgreich, eine Gruppe mit acht Mitgliedern abgewiesen, zwei Vierergruppen bestätigt. Keine dauerhafte Übernahme. Keine offenen Testpools, Zuordnungen oder Loop-Geräte.

Linux- und Python-Tests, vet, Svelte, beide Builds, 52 Webtests und Speicher-Browsertests bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage2c installiert. HTTPS erreichbar, Vorschau anonym gesperrt, bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Als Nächstes 2d, Speicherabhängigkeiten aus Docker-Vorlagen.

### Speicher 2d · Docker-Vorlagen und Freigaben

29.12.2026 · [Vorlagen](adr/0032-migrationsassistent.md) optional im Browser auswerten. [Desktop](screenshots/storage/vorlagen-breit.png) · [Mobil](screenshots/storage/vorlagen-schmal.png). Struktur auf Unraid lesend geprüft. Synthetische XML-Vorlagen mit mehrfachen Verweisen, ungültigem XML, Variablen und externem Verweis geprüft. Keine externen Anfragen und keine Vorlagennamen oder vollständigen Pfade im Vorschauaufruf. Widerspruch zwischen direktem Pool und Freigabe mit isolierter API auf nexos-dev erkannt.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests und Speicher-Browsertests bestanden. Nach Textkorrektur Browserprüfung und Paketbau wiederholt. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage2d installiert. HTTPS erreichbar, Vorschau anonym gesperrt, bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Als Nächstes Speicher 3a, Importauswahl wieder aufnehmen. Keine automatische Dateibelegungserkennung oder Übernahme von Vorlagen.

### Speicher 3a · Importentwurf

29.12.2026 · [Auswahl speichern und fortsetzen](adr/0032-migrationsassistent.md) nach erneuter Anmeldung und Serverneustart mit derselben Datenbank. [Desktop](screenshots/storage/entwurf-breit.png) · [Mobil](screenshots/storage/entwurf-schmal.png). Datenbank erneut geöffnet, konkurrierende und kontoübergreifende Zugriffe geprüft. Browser mit simulierter API ab 320 px für Umnummerierung, fehlendes Gerät, Verwerfen und veraltete Revision. Isolierte API verweigerte auf der VM die Vormerkung eines aktiven Poolmitglieds. Kein VM-Neustart, keine gespeicherte Schreibfreigabe.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests und Speicher-Browsertests bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage3a installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt, keine Live-Entwürfe. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit 3b, Konflikte bei geänderten Geräten.

### Speicher 3b · Konflikte und Gerätewechsel

29.12.2026 · [Konflikte](adr/0032-migrationsassistent.md) bei fehlenden, belegten und mehrdeutigen Laufwerken. [Desktop](screenshots/storage/konflikt-breit.png) · [Mobil](screenshots/storage/konflikt-schmal.png). Im Prüfhelfer alle Kennungen vor dem ersten Entsperren vergleichen. Auf nexos-dev acht temporäre LUKS2-Geräte und zwei RAIDZ1-Gruppen über die Prüffunktion getestet. Gerätenamen und Fingerabdrücke für die Loop-Geräte simuliert. Abweichende achte Kennung vor dem ersten Gerätezugriff abgewiesen. Mit passenden Kennungen falsche Gruppierung abgewiesen und richtige bestätigt. Testpool exportiert, Zuordnungen geschlossen, Loop-Geräte entfernt.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests und Speicher-Browsertests bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage3b installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt, keine Live-Entwürfe. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit 3c, globale Fortschrittsanzeige für die Speicherübernahme.

### Speicher 3c · Globale Auftragsanzeige

31.12.2026 · [ZFS-Suche, Prüfimport und Übernahme](adr/0032-migrationsassistent.md) in der globalen Aufgabenanzeige. [Desktop](screenshots/storage/importauftrag-breit.png) · [Mobil](screenshots/storage/importauftrag-schmal.png). Linux- und Python-Tests, vet, beide Builds, Svelte und 53 Webtests bestanden. Die sieben geänderten Build-Quelldateien auf der VM mit dem Git-Index verglichen. Isolierter Test für Verbindungsabbruch, Statusmeldungen, Fehler und Abbruchsperre. Browser ab 320 px mit simulierter API und Ereignissen, Regression für Speicher und Dateidienste bestanden. Keine echte schreibende Übernahme in 3c.

Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage3c auf nexos-dev installiert. HTTPS erreichbar, Jobs anonym 401, Datenbank intakt. Zwei erledigte und zwei ältere fehlgeschlagene Aufträge wie vor dem Update. Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Als Nächstes 3d, Wiederaufnahme nach unterbrochener Prüfung und Abgleich mit dem tatsächlichen Poolzustand. Die automatische Wiederholung eines Schreibzugriffs ist ausgeschlossen.

### Speicher 3d · Wiederaufnahme

31.12.2026 · [Importentwürfe](adr/0032-migrationsassistent.md) nach Abbruch mit aktuellen Pools und Registrierungen vergleichen. [Desktop](screenshots/storage/wiederaufnahme-breit.png) · [Mobil](screenshots/storage/wiederaufnahme-schmal.png). Echte Pooldaten der VM lesend mit einem simulierten unterbrochenen Auftrag und einer simulierten Registrierung in isolierter, erneut geöffneter Datenbank geprüft. Erneute Übernahme gesperrt. Kein VM-Neustart und keine automatische Fortsetzung mit Schreibrechten.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage3d auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 4a.

### Speicher 4a · Laufwerksabbild prüfen

31.12.2026 · [Platzprüfung](adr/0032-migrationsassistent.md) unter Speicher → Partitionen und Gerätedaten. [Desktop](screenshots/storage/abbild-breit.png) · [Mobil](screenshots/storage/abbild-schmal.png). Auf nexos-dev zwei neue Loop-Geräte mit ext4, Ziel in eigenem Mount-Namespace eingehängt, tatsächliche Größe und verfügbaren Speicher mit lsblk geprüft. Gerätetyp und Seriennummern in der isolierten Probe simuliert. Browser mit Gerätewechsel und Platzmangel. Noch kein Schreiben eines Abbilds.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage4a auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 4b.

### Speicher 4b · Laufwerk sichern

31.12.2026 · [Vollabbild](adr/0032-migrationsassistent.md) als Restic-Archiv mit separatem Passwort, Fortschritt, vollständigem Zurücklesen und SHA-256-Vergleich. [Desktop](screenshots/storage/abbild-sichern-breit.png) · [Mobil](screenshots/storage/abbild-sichern-schmal.png). VM-Test mit zwei neuen ext4-Loop-Geräten, 128 MiB Quelle mit Zufallsdaten und 768 MiB Ziel. Exklusiver Zugriff, Platzmangel, Abbruch, erneute Sicherung und vollständige Rückleseprobe erfolgreich. Direkter Test der Abbildfunktion mit Loop-Geräten. Browser mit simulierter API, ungültige Auswahl und Passwort separat über isolierte API abgewiesen. Kein Test mit physischer NVMe. Unvollständige Archive werden nicht automatisch gelöscht.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage4b auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 4c.

### Speicher 4c · Archive wiederfinden und als Datei wiederherstellen

31.12.2026 · [Laufwerksarchive](adr/0032-migrationsassistent.md) prüfen oder auf ein anderes Laufwerk entpacken. [Desktop](screenshots/storage/archivdatei-breit.png) · [Mobil](screenshots/storage/archivdatei-schmal.png). VM-Probe mit drei neuen virtuellen ext4-Laufwerken, Abbruch, erneuter Sicherung und Wiederherstellung als Datei. Das 128-MiB-Abbild stimmte laut SHA-256 und cmp bytegenau mit der Quelle überein. Direkter Test der Sicherungs- und Rücklesefunktionen, Browser mit simulierter API. Keine echte NVMe überschrieben, keine Bootprüfung. Die Frage zur direkten Rücksicherung auf ein Laufwerk ist noch offen.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage4c auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 5a.

### Speicher 5a · Speicherregeln im Dateimanager

31.12.2026 · [Regeln](screenshots/storage/regeln-1320.png) für neun Kategorien. Manuelle Einzelkopien mit Ausschlüssen, Konfliktregeln und globalem Fortschritt. Der VM-Test mit zwei neuen ZFS-Datasets kopierte eine 22-MiB-Datei, übersprang den Konflikt und behielt danach beide Versionen. Beide Kopien bytegleich. Testpool entfernt. Oberfläche mit simulierter API bei 1320, 375 und 320 px geprüft. Keine Regeln auf der VM gesetzt. Zeit- und Füllstandssteuerung sowie automatische Freigabe der Quelle stehen aus.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage5a auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 5b.

### Speicher 5b · Startbedingungen für Speicherregeln

31.12.2026 · [Startbedingung](screenshots/storage/zeitplan-1320.png) nach Uhrzeit, Dateialter oder Belegung der Quelle. Bei nicht erreichbaren Freigaben bleiben bereits geplante Aufträge in der Warteschlange. Im isolierten VM-Test mit zwei neuen ZFS-Freigaben, Testdatenbank und eigenen Sockets führten Wiederanlaufprüfung und zwei simulierte Zeitabfragen zu genau einer bytegleichen 22-MiB-Kopie. Keine echte VM-Neustartprobe. Geänderte Größe und Zeitstempel im Go-Test abgewiesen. Browserprüfungen mit simulierter API. Keine automatische Quelllöschung.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage5b auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 6a.

### Speicher 6a · Platzreserve und Kopierlimit

31.12.2026 · [Pro Kategorie](screenshots/storage/reserve-1320.png) Mindestfreiraum und MiB/s einstellbar. Vor Veröffentlichung werden die einzelnen Blöcke byteweise verglichen. ZFS-Test mit 32 MiB Quote, 22 MiB Datei und 16 MiB Reserve wartete. Nach Anheben der Testquote auf 96 MiB entstand bei 12 MiB/s nach 2,1 Sekunden genau eine identische Kopie. Testpool entfernt. Der zweite Build korrigiert das Zuklappen bei ungültiger Eingabe. Übergreifende Poolreserve folgt separat.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage6a auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 6b.

### Speicher 6b · Gemeinsame Poolreserve

31.12.2026 · [Speicherrollen](screenshots/storage/poolreserve-auswahl-breit.png) unterstützen eine Reserve je Zielpool. Im ZFS-Test wurde die Reserve nach dem Einplanen auf 16 MiB erhöht. Bei 32 MiB Testquote wartete die 22-MiB-Kopie, auch ein manueller Start wurde abgewiesen. Mit 96 MiB Testquote entstand eine bytegleiche Datei. Nur die isolierte Testdatenbank erhielt Rollen. Der Wert schützt beim Einsortieren und ist keine feste ZFS-Reservation.

Linux- und Python-Tests, vet, Svelte, beide Builds, 53 Webtests sowie Browserprüfungen für Speicher und Dateidienste bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.2~storage6b auf nexos-dev installiert. HTTPS erreichbar, Entwurfszugriff anonym gesperrt, Datenbank intakt. Bestehende Container unverändert, keine fehlgeschlagenen Dienste. Testordner entfernt. Weiter mit Speicher 6c.

### Speicher 6c · Startfenster und Poolgruppen

01.01.2027 · [Startfenster](screenshots/storage/startfenster-1320.png) auch über Mitternacht. VM-Test mit isolierten ZFS-Freigaben, simulierter Serverzeit und Platzreserve bestanden. Nach Korrektur des TypeScript-Typs vollständiger Paketbau, 53 Webtests und neun Browserabläufe mit simulierter API bestanden. Vier Pakete 0.2.2~storage6c nach Sicherung und Prüfsummenvergleich installiert. HTTPS, Zugriffsschutz, Dienste, Datenbank und unveränderte Container geprüft. Temporäre Builds entfernt. Weiter mit Freigabe der Quelle, Integrationstest und dann zentraler Datenbankverwaltung. ISO bleibt in Phase 9.

### Speicher 6d · Freigabe und Integrationstest

01.01.2027 · Nach der Kopie wartet die optionale Quellfreigabe auf eine ausdrückliche Bestätigung. Browserprüfung für Abbruch und Bestätigung mit simulierter API, neun Browserabläufe, vollständiger Linux-Build und 53 Webtests bestanden. Nach Sicherung und Prüfsummenvergleich alle vier Pakete 0.2.2~storage6d installiert. WebUI, Zugriffsschutz, Datenbank und Dienste intakt, beide bestehenden Container unverändert.

Integration vor und nach Installation auf nexos-dev mit neuen ZFS-Freigaben, isolierter Datenbank, Test-Sockets und simulierter Uhr. Ein Alpine-Container ohne Netz erzeugte eine 22-MiB-Datei. Geplanter Transfer wartete auf Zeitfenster und Reserve. Normales Fortsetzen und fehlende Seeding-Bestätigung wurden abgewiesen. Erst nach Freigabe gelangte das Original in den Papierkorb. Restic prüfte und restaurierte die Kopie. Ein zweiter isolierter Container verglich das Ergebnis byteweise. Testressourcen entfernt. Keine echte Torrent-Sitzung, keine SMB-/NFS-Clients und kein VM-Neustart in diesem Test. Weiter mit nativen App-Datenbanken.

### Planung · Persönliche Cloud und Apps

01.01.2027 · [Produktziele](PERSOENLICHE-CLOUD.md) für Phase 7 und 8 in Masterplan und Roadmap ergänzt. Gemeinsame Oberfläche mit getrennten Bereichen und Zugriffswegen zur Entscheidung vorgeschlagen. Nur Dokumentation, keine neue Cloud-Funktion installiert. Speicher 6d bleibt der geprüfte VM-Stand. Nächster Entwicklungsschritt ist Phase 5a.

### Phase 5a · DB1

02.01.2027 · [Übersicht](adr/0041-app-datenbanken.md) installiert. Native PostgreSQL-17.12- und MariaDB-11.8.9-Server auf nexos-dev über apt eingerichtet. SQL-Ports nur auf Loopback. Je eine temporäre Datenbank unter den Dienstbeschränkungen erkannt und entfernt. Vollständiger Linux-Paketbau mit Python, vet, Go, Svelte, beiden Web-Builds und 53 Webtests bestanden. Browser bei 1320, 375 und 320 px mit Testdaten geprüft. Vier Pakete 0.2.3~db1 nach Sicherung und Prüfsummenvergleich installiert. Webdienstkonto konnte beide leeren Bestände am installierten Socket abrufen. HTTPS, anonyme Sperre, Datenbankintegrität, Dienste und unveränderte Container geprüft. Build-Ordner entfernt. Als Nächstes App-Datenbank und eigenes Konto anlegen.

### Phase 5a · DB2

02.01.2027 · [Datenbank und eigenes Konto](adr/0041-app-datenbanken.md) für beide lokalen Server. VM-Praxistest mit separater NexOS-Testdatenbank und eigenen Sockets. Je Engine zwei ähnlich benannte Datenbanken angelegt. Anmeldung, eigenes Schreiben, Ablehnung fremder Schreibzugriffe, Schutz globaler Systemtabellen, verschlüsselte Zugangsdaten und doppelte Namen geprüft. Testdatenbanken und Konten entfernt. Browser mit simulierten Antworten bei 1320, 375 und 320 px einschließlich verdecktem Passwort und Zugriffsschutz. Paketbau, vet, Python, Go, Svelte, beide Builds und 53 Webtests bestanden. Nach Sicherung und SHA-256-Prüfung vier Pakete 0.2.3~db2 installiert. Dienste, HTTPS, Zugriffsschutz, Datenbankintegrität und beide leeren Instanzen am installierten Socket geprüft. Vorhandene Container unverändert. Build-Ordner entfernt. Noch keine Docker-Vernetzung. Bei unvollständiger Einrichtung ist eine manuelle Prüfung nötig. Sicherung und Wiederherstellung folgen.

### Phase 5a · DB3

02.01.2027 · [Verschlüsselte Sicherungen und Restore in neue Datenbanken](adr/0041-app-datenbanken.md) als Hintergrundaufträge. Isolierter VM-Test gegen die beiden nativen Server mit eigenen temporären Datenbanken, Benutzern und Restic-Archiven. Falsche Passphrase vor Anlage abgewiesen, anschließend Original und Kopie mit identischem Testwert gelesen. Keine vollständige Drittanbieter-App getestet. Testdaten entfernt. Go, vet, Python, Svelte, beide Builds, 53 Webtests und Browser mit simulierten Antworten bestanden. Vier Pakete 0.2.3~db3 nach Sicherung und Prüfsummenvergleich installiert. WebUI, Sperre für anonyme Nutzer, Dienste, Systemdatenbank, installierter Datenbankdienst und bestehende Container geprüft. Build-Ordner entfernt. Als Nächstes Zeitpläne.

### Phase 5a · DB4

02.01.2027 · Tägliche Sicherungszeitpläne mit verschlüsselter Passphrase, Prüfung der Administratorrechte und Versionsprüfung beim Ändern. Zeitumstellung, überfällige Termine und konkurrierende Starts getestet. Die VM-Probe hat für beide Engines mit simuliertem Termin genau ein Restic-Archiv erzeugt und daraus die Testtabelle unter einem neuen Namen wiederhergestellt. Testdaten und Zeitpläne entfernt. Keine automatische Aufbewahrungsregel. Browser mit simulierten Antworten, vet, Python, Go, Svelte, beide Builds und 53 Webtests bestanden. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db4 auf nexos-dev installiert. WebUI, Zugriffsschutz, Dienste, Systemdatenbank, installierter Datenbankdienst und unveränderte Container geprüft. Build-Ordner entfernt. Die Datenbankports bleiben lokal. Docker-Anbindung in Abstimmung.

### Phase 5a · DB5

02.01.2027 · App-Zuordnung und Austausch eines gleichnamigen Containers im Browser geprüft. Echten Container ohne Netzwerk über den Docker-Dienst erkannt. SQL bleibt lokal. Nächster Schritt ist die Überwachung der Sicherungen. Browser mit simulierten Antworten, vet, Python, Go, Svelte, Builds und 53 Webtests bestanden. PostgreSQL und MariaDB mit temporären Datenbanken, Zugriffsgrenzen, Zeitplan, Sicherung und Wiederherstellung geprüft. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db5 auf nexos-dev installiert. Dienste, HTTPS, Zugriffsschutz, Systemdatenbank und unveränderte Docker-Container geprüft. Testressourcen entfernt.

### Phase 5a · DB6

02.01.2027 · Zeitplanstatus und zentrale Warnung ergänzt. Testziel auf der VM getrennt und wieder eingebunden, Auftreten und Verschwinden des Befunds geprüft. Passwortwechsel folgt. Browser mit simulierten Antworten, vet, Python, Go, Svelte, Builds und 53 Webtests bestanden. PostgreSQL und MariaDB mit temporären Datenbanken, Zugriffsgrenzen, Zeitplan, Sicherung und Wiederherstellung geprüft. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db6 auf nexos-dev installiert. Dienste, HTTPS, Zugriffsschutz, Systemdatenbank und unveränderte Docker-Container geprüft. Testressourcen entfernt.

### Phase 5a · DB7

02.01.2027 · Passwortwechsel, Ablehnung des alten Zugangs und Wiederaufnahme nach unterbrochener Bestätigung bei beiden Engines geprüft. Als Nächstes Zugangstest und Anzeige offener Wechsel. Browser mit simulierten Antworten, vet, Python, Go, Svelte, Builds und 53 Webtests bestanden. PostgreSQL und MariaDB mit temporären Datenbanken, Zugriffsgrenzen, Zeitplan, Sicherung und Wiederherstellung geprüft. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db7 auf nexos-dev installiert. Dienste, HTTPS, Zugriffsschutz, Systemdatenbank und unveränderte Docker-Container geprüft. Testressourcen entfernt.

### Phase 5a · DB8

02.01.2027 · Anmeldung vor, während und nach einem unterbrochenen Passwortwechsel geprüft. Wiederholbarer VM-Test im Repository ergänzt und separat ausgeführt. Docker-Netz und Übergabe an Apps sind noch offen. Browser mit simulierten Antworten, vet, Python, Go, Svelte, Builds und 53 Webtests bestanden. PostgreSQL und MariaDB mit temporären Datenbanken, Zugriffsgrenzen, Zeitplan, Sicherung und Wiederherstellung geprüft. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db8 auf nexos-dev installiert. Dienste, HTTPS, Zugriffsschutz, Systemdatenbank und unveränderte Docker-Container geprüft. Testressourcen entfernt.

### Phase 5a · DB9

02.01.2027 · Größen und Verbindungen für beide Engines mit echtem Anmelden und Abmelden geprüft (0 → 1 → 0). Lokale Abnahme für Phase 5a bestanden. Netzwerkentscheidung und automatische Übergabe an Apps offen. Weitere Ausbaustufen sind Löschvorschau, zusätzliche Rollen und Versionsmigration. Browser mit simulierten Antworten, vet, Python, Go, Svelte, Builds und 53 Webtests bestanden. PostgreSQL und MariaDB mit temporären Datenbanken, Zugriffsgrenzen, Zeitplan, Sicherung und Wiederherstellung geprüft. Nach Sicherung und Prüfsummenvergleich vier Pakete 0.2.3~db9 auf nexos-dev installiert. Dienste, HTTPS, Zugriffsschutz, Systemdatenbank und unveränderte Docker-Container geprüft. Testressourcen entfernt.

### Phase 5b · Vergleichstest

02.01.2027 · nginx und Caddy mit lokalem Zertifikat, zwei HTTP-Testzielen, fehlerhafter Eingabe und Rückkehr zur vorherigen Route auf nexos-dev geprüft. Beide Durchläufe bestanden. Testverzeichnis entfernt. Kein LAN-Zugriff, kein DNS-Eingriff, keine Installation. DB9 bleibt installiert. Details und offene Entscheidung in [ADR 0007](adr/0007-integrierter-reverse-proxy.md).
