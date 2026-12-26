# NexMedia · Architektur und Schnittstellen

[Bestandsaufnahme](OVERVIEW.md) · [Abnahmeplan](ROADMAP.md). [Grundsätze bestätigt](../adr/0028-nexmedia-identitaet.md). API-Details und Paketierung bleiben Entwürfe.

## Zwei Dienste, eine Bedienung

NexOS-Oberfläche → NexOS-Kern → lokales NexMedia-Plugin → MediaManager-API → eigene Medienlogik und PostgreSQL. Die eigenständige MediaManager-Oberfläche nutzt weiterhin dasselbe Backend. Emby und später Jellyfin bleiben separate Wiedergabedienste. Keine gegenseitigen Tabellenzugriffe. Der Adapter kostet einen zusätzlichen Versions- und Testschritt, hält aber die Plattform unabhängig vom Datenbankschema und den Downloadprogrammen.

Das [Plugin-Manifest](../../internal/plugins/manifest.go) kennt Version 1. Die [Weiterleitung](../../internal/plugins/forward.go) spricht über Unix-Sockets, entfernt Cookies und Authorization und setzt Benutzer und Plugin-Rechte selbst. Normale Antworten sind auf 8 MiB und 30 Sekunden begrenzt. Ereignisströme über SSE sind möglich, standardmäßig acht pro Plugin. Die zwei vorhandenen /api/v1-Präfixe garantieren keine fachliche Kompatibilität. Ein Durchreichen der MediaManager-Webanmeldung scheitert bereits an der Cookie-Grenze.

Empfehlung für den ersten Betrieb ist ein separat aktualisierbares NexOS-Plugin als Debian-Paket mit dem bestehenden MediaManager-Container als Gegenstelle. So bleibt der geprüfte Buildweg nutzbar. Container benötigen explizite Mounts und Betriebsüberwachung. Native Paketierung später gegen Wartungsaufwand, Abhängigkeiten und die Plattformpräferenz für APT prüfen. Keine doppelte Dienststeuerung durch Compose, Docker-Neustartregeln und NexOS.

## Früh zu klärende Verträge

Alle folgenden Namen sind Entwürfe. Der Adapter könnte unter /api/v1/plugins/nexmedia erreichbar sein. MediaManager könnte einen neutralen Bereich /api/v1/integration anbieten. Beide Seiten getrennt versionieren.

| Priorität | Vorschlag | Warum früh entscheiden? |
|---|---|---|
| Vor MediaManager 2.1 | Dauerhafte Instanz-, Anfrage-, Auftrags-, Versuch- und Medien-IDs. Viele-zu-viele-Zuordnung für Staffelpakete und Einzeljobs. Externe IDs nur mit Anbieter und Instanz. | Ein einzelner Dateiname oder SAB-Schlüssel reicht nach Wechsel des Downloaders nicht zum Abgleich. |
| Vor Docker 5 und MediaManager 4 | Speicher als Freigabe-ID, relativer Unterordner, Zweck, erwartetes Volume und Zugriffsart. Betriebskonto getrennt von Webbenutzern. | Absolute Hostpfade und feste UID-Werte erschweren Migration und Rechtewechsel. |
| Vor gemeinsamer Anmeldung | Verknüpfung über geprüften Aussteller und stabile Subjekt-ID mit expliziter Bestätigung für Bestandskonten. | Verknüpfung nach E-Mail oder Name kann fremde Rechte und Kontingente übertragen. |
| Vor erster Kopplung | Versionsaushandlung, Ereignisfolge, Befehlswiederholung und Fehlercodes verbindlich mit Beispielen festhalten. | Ohne diese Regeln führen Zeitüberschreitungen zu Doppelarbeit oder falschen Erfolgsmeldungen. |
| Vor Auslieferung | Wer startet den Dienst, wer aktualisiert ihn, welche Daten bilden einen Sicherungssatz? Paket- und Lizenzprüfung einschließlich Hilfsprogrammen. | Zwei konkurrierende Supervisoren oder ein unpassendes Datenbankschema verhindern verlässlichen Rückbau. |

### Lesender Einstieg und spätere Steuerung

- GET capabilities liefert Instanzkennung, Vertragsversionen, unterstützte Aktionen und Buildrevision. Gemeinsame Hauptversion wählen, optionale unbekannte Felder tolerieren. Bei fehlender Schnittmenge nur lokale Diagnose anzeigen, keine Aktionen. Unbekannte Zustände sichtbar als unbekannt behandeln.
- GET summary liefert Zeitpunkt in UTC, Revision, Dienstzustand, Zahl aktiver und wartender Jobs, Byte/s, Restbedarf in Bytes, geschätzte Restzeit oder unbekannt, Anfragen und Fehler nach Sichtrecht. GET jobs liefert seitenweise Details. Anbieterzustand und neue Medien getrennt berechtigen. Keine Live-Abfrage aller Indexer pro Dashboard-Aufruf.
- GET events liefert fortlaufende Ereignisse mit Instanz, Sequenz, Objekt-ID, Revision, Typ und Zeitpunkt. Erst Snapshot mit Sequenz laden, dann ab dort abonnieren. Wiederholungen ignorieren, bei Lücke, geänderter Instanz oder abgelaufenem Verlauf neu laden. Bei Ausfall letzten Erfolg mit Uhrzeit anzeigen. Begrenztes Nachfragen mit wachsendem Abstand bei unterbrochenem Strom oder HTTP 429.
- POST commands später mit Befehls-ID, Ziel, erwarteter Revision und Aktion. Erst Pause und Fortsetzen, später Bandbreite und Wartung. MediaManager speichert Annahme und Ergebnis dauerhaft. Wiederholung desselben Inhalts liefert denselben Vorgang, andere Nutzlast mit gleicher ID oder veraltete Revision ergibt Konflikt (409). Nach Timeout per ID nachsehen. Keine blinde erneute Einreichung beim Downloader. Annahme (202) ist noch kein Abschluss.
- Beide Seiten protokollieren dieselbe Vorgangs-ID mit Aktion, Ergebnis und bereinigtem Fehlercode. Ursachen wie storage_offline, no_space und permission_denied mit nächster Handlung übersetzen. Keine Schlüssel, vollständigen URLs, lokalen Pfade oder Titel in allgemeine Systemmeldungen übernehmen.

### Identität und Oberfläche

Zuerst ein eigener widerrufbarer Dienstzugang für anonyme Summen über geschützten Transport. Für persönliche Daten später kurzlebiger, auf MediaManager begrenzter Benutzernachweis. Gemeinsamen OpenID-Anbieter prüfen. NexOS ist bislang kein nachgewiesener Anbieter. Keine Übernahme frei gesetzter HTTP-Header. Fehlende Zuordnung sperrt persönliche Zugriffe. Lokale Anmeldung und Wiederherstellung erhalten.

NexOS prüft etwa nexmedia.read, nexmedia.request und nexmedia.manage. MediaManager prüft zusätzlich Besitz, Kontingent, Genehmigung und Rolle bei jeder Aktion. Plattform-Admin erhält keine automatische Medienrolle. Rechteentzug muss auch offene Streams beenden. MediaManager verantwortet fachliche Meldungen, NexOS Betriebsstörungen. Für jede Ereignis-ID und Empfänger je Kanal nur einmal zustellen.

NexOS zeigt eine kompakte Karte und native Ansichten für Anfragen, Downloads und Fehler. Die eigenständige UI behält Entdecken, Mediathek und Einrichtung. Gemeinsame Statusbegriffe und Übersetzungsschlüssel für DE/EN vereinbaren. Farben, Typografie, Symbole, Fokus, Dialoge und Schaltflächen über semantische Rollen auf NexOS --nx-* und MediaManager-Theme abbilden. Tabellen mobil als kompakte Liste, Status mit Text und Symbol, Hell/Dunkel und Tastatur prüfen. Anfragen, Download, Import und bestätigte Verfügbarkeit getrennt anzeigen. Keine dauerhafte Einbettung per iframe.

## Schreibrechte und Wiederanlauf

| Objekt | Einziger verantwortlicher Schreiber | Übergabe |
|---|---|---|
| Pool, Mount, ACL, Laufzeit und Reserven | NexOS im integrierten Betrieb | Vor Start Volume-Identität, freie Kapazität und effektive Rechte des tatsächlichen Dienstkontos prüfen. |
| Anfrage, Verbrauch, Auswahl, Auftrag, Fachereignis | MediaManager | NexOS zeigt abgeleitete Werte. Eine Systemaktion referenziert den Medienauftrag. |
| Arbeitsverzeichnis je Versuch | Ausgewählter Downloader, danach exklusiv der jeweilige Prüf-, Reparatur- oder Entpackschritt | Vor Übergabe Dateien schließen, verifizierte Dateiliste und Besitzerwechsel speichern. Alte SAB-Jobs dort auslaufen lassen. |
| Bibliotheksdatei, Ersatz, Umbenennung und fachliches Löschen | MediaManager-Import und seine koordinierte Bibliotheksverwaltung | NexOS-Dateimanager, SMB-Clients und andere Automatisierungen für verwaltete Ziele schreibgeschützt halten. Medienserver lesen, eigene Metadaten separat speichern. |
| Temporäre Bereinigung | Zuständiger Auftrag nach bestätigtem Import | Nur eigene Arbeitsdateien entfernen. Abbruch, Datenlöschung und Verlauf getrennt bestätigen. |

[ADR 0027](../adr/0027-docker-unterordner.md) schützt Pfadgrenzen, garantiert aber keine Schreibrechte im Container. Vor Transfer auch Platz für Entpacken, Reparatur und Kopie reservieren. Bei fehlendem Mount niemals in den leeren Hostordner ausweichen. Bei Kontaktverlust nur bei lokal weiter belegbarer Speicherfreigabe fortsetzen, sonst sicher pausieren. Eigenständige Installationen benötigen keine NexOS-Freigabe.

media_manager/torrent/utils.py fragt heute den SAB-Pfad ab und nutzt für den Import zunächst einen Hardlink, sonst eine Kopie und anschließend os.replace. Ein Hardlink teilt denselben Dateiinhalt. Nur bei garantiert unveränderlicher Quelle zulassen, sonst kopieren. Ziel vor Ersatz exklusiv reservieren, Konflikte melden. Nach Absturz zwischen Umbenennung und Datenbankabschluss Ziel anhand des gespeicherten Auftrags und Prüfsumme abgleichen, erst dann bestätigen oder zur Prüfung vorlegen. Medienserver separat abgleichen.

Für Wartung neue Annahmen stoppen, laufende Schritte bis zum sicheren Zwischenstand führen, Zustand sichern und Ruhe bestätigen lassen. Bei Timeout Wartung blockieren. Erst Anwendung, dann Datenbank und zuletzt Speicher stoppen. Umgekehrt starten, offene Aufträge und externe Kennungen abgleichen, dann freigeben. NexOS koordiniert Sicherungszeitpunkt und Archiv. MediaManager liefert konsistenten Datenbankexport, Konfiguration, Zuordnungen und Schema-/Buildstand. Medien und Arbeitsdaten ausdrücklich in den Sicherungsumfang aufnehmen oder als ausgeschlossen ausweisen. Vor Rückkehr zu einer älteren Version Schema prüfen und gegebenenfalls den zusammengehörigen Sicherungssatz isoliert wiederherstellen.
