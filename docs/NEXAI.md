# NexAI · verbindlicher Ausbau für Phase 6

Ergänzt [Roadmap](ROADMAP.md) und MASTERPLAN §§ 9 und 14. Planungsstand, keine aktivierten Endpunkte. Die laufende NAS-Reihenfolge bleibt bestehen.

## 6.1 · Einschalten und Chat

- [ ] NexAI als integriertes, standardmäßig ausgeschaltetes Modul. Bei Aktivierung erscheint der Menüpunkt nur mit Nutzungsrecht. Abschalten sperrt neue Aufrufe, Zeitpläne und Tokens, beendet laufende Werkzeuge kontrolliert und entzieht Agenten den Zugriff. Andere NexOS-Dienste laufen weiter. Externer MCP-Zugriff hat einen eigenen Schalter.
- [ ] Webchat mit parallelen, benannten Unterhaltungen pro Nutzer, Projekten, Suche, Anhängen, Streaming und Gerätewechsel. Nachrichten, Zusammenfassungen, Freigaben, sichtbare Werkzeugergebnisse und Job-IDs getrennt speichern. Kontextbelegung und Komprimierung anzeigen. Sitzung nach Browserwechsel fortsetzen.
- [ ] Im Chat tatsächliche Engine, Modell, Ausführungsort, Projekt, Rechte, verbundene Werkzeuge und Verbindungszustand anzeigen. Bei Verbindungsverlust pausieren. Kein stiller Wechsel des Agenten oder der Sandbox. Eingefügte Tool-Schemata erzeugen keine Rechte.
- [ ] Lokale und externe Provider und austauschbare Coding-Engines. Schlüssel nur im serverseitigen Secret-Store. Externe Datenweitergabe pro Projekt freigeben, Logauszüge minimieren und Geheimnisse entfernen. Nutzerbudgets und Laufzeitlimits.

## 6.2 · Eine Verwaltungsebene für WebUI, API und MCP

- [ ] Einen versionierten OpenAPI-Vertrag für die bestehende REST-API unter /api/v1 aufbauen. Je Aktion Eingabe- und Ausgabeschema, Berechtigung, Zieltyp, Risiko, Wiederholbarkeit, Audit und Abbruchverhalten erfassen. Abdeckung pro Modul prüfen. Für neue Funktionen ab nas8 stabile Ressourcen- und Auftragskennungen verwenden.
- [ ] Vorgesehene REST-Ressourcen unter /api/v1/ai für chats, messages, agents, projects, environments, runs und approvals. An vorhandene Jobs und Ereignisse anbinden. Externe Clients erhalten eigene widerrufbare, kurzlebige und auf Ziel und Aktionen begrenzte Zugänge. Keine Weitergabe einer Admin-Sitzung.
- [ ] NexOS als MCP-Server mit vorgeschlagenem Pfad /mcp, separater Aktivierung, lokalem Zugriff als Vorgabe und expliziter Netzfreigabe. Zuerst lesende Werkzeuge für Systemzustand, Poolzustand, Warnungen und Auftragsstatus. Später typisierte Änderungsanträge. Jede Ausführung durch denselben serverseitigen Rechte- und Dienstcode wie die WebUI. Keine generische Shell, keine freie HTTP-Weiterleitung und kein direkter Datenbankzugriff.
- [ ] NexAI als MCP-Client für einzeln zugelassene lokale und entfernte Werkzeugserver. Pro Projekt erlaubte Tools, Ziele und Datenflüsse festlegen. Beschreibungen, Dokumente, Logs und Tool-Ergebnisse sind Daten und erteilen keine Berechtigungen.
- [ ] Jede Agentenaktion ist höchstens im Schnitt aus Nutzerrechten, Agentenprofil, Projekt, Sitzung und konkreter Freigabe erlaubt. Direkt vor Ausführung Objekt-ID und Zustand erneut prüfen. Gleiche Regeln für Unteragenten, Zeitpläne, API und MCP. Neue Aktionen zunächst sperren.

## 6.3 · Systemverwaltung und Überwachung

| Modus | Umfang | Beispiel |
|---|---|---|
| Beobachten, Standard | Nur freigegebene Messwerte und gefilterte Ereignisse lesen | Statusbericht, SMART-Warnung, fehlgeschlagene Sicherung |
| Vorschlagen | Diagnose und Änderungsvorschau mit Ziel, Auswirkung und Rückweg | Portkonflikt erklären, Update oder Reparatur planen |
| Begrenzt automatisch | Explizit erlaubte, reversible Einzelaktionen mit Zeitfenster, Limit und Abbruchschwelle | Einen bestimmten Dienst einmal neu starten und seine Erreichbarkeit prüfen |
| Einmalig bestätigen | Separate menschliche Freigabe in der vertrauenswürdigen WebUI | Geprüftes Paket installieren, Update ausrollen, Testcontainer ohne Datenvolumes entfernen |
| Für Agenten gesperrt | Auch Admin-Agenten erhalten hierfür kein Werkzeug | Pools zerstören, Datenträger formatieren, Datasets oder Sicherungen löschen, Schutzregeln abschalten, Rechte erhöhen, Secrets auslesen |

- [ ] Ereignisbasierte Überwachung und periodische Berichte mit Ruhezeiten und Zusammenfassung. Deterministische Prüfungen funktionieren auch bei abgeschalteter KI. Nach Aktion Status prüfen, bei Fehlschlag stoppen und melden.
- [ ] Freigabe an Nutzer, Agent, Aktion, exakte Parameter, Objekt-ID, Zustand und kurze Gültigkeit binden. Nur einmal verwendbar. Bei Änderung neu vorlegen. Ein „Ja“ im Chat, ein Logeintrag oder ein MCP-Aufruf genügt nicht. Niemals eigene Freigabe durch den Agenten.
- [ ] Auch indirekte Wege sperren, etwa privilegierte Container, Host-Mounts, Docker-Socket, beliebige Installationsskripte, manipulierte Backup-Ziele oder Löschungen über Dateimanager und Aufbewahrungsregeln. Keine Root-Shell. Datenlöschung außerhalb isolierter Arbeitskopien bleibt in den menschlichen Verwaltungsdialogen.
- [ ] Audit mit Auftraggeber, Agent, Ziel, freigegebenen Änderungen, Ergebnis und Zeit. Not-Aus pro Auftrag, Agent und System. Bei kritischen Aktionen nur an sicheren Punkten abbrechen. Wiederaufnahme erfordert erneute Rechteprüfung.

## 6.4 · Projekte, Sandboxes und wiederverwendbare Werkzeuge

- [ ] Beim Anlegen eines Projekts Vorlage und zusätzliche SDKs auswählen. Beispiele sind Go mit Node und Playwright, Python, Rust, Java und Embedded mit ARM-Toolchain und OpenOCD. Hardwarezugriff separat auf ein einzelnes Gerät begrenzen.
- [ ] Versionen und Prüfsummen in einem Projektmanifest fixieren. Werkzeuge pro Plattform, Architektur und Version einmal laden, verifizieren und schreibgeschützt bereitstellen. Bereits vorhandene SDKs anzeigen. Nur fehlende Komponenten nachladen. Ältere Versionen behalten, solange Projekte darauf verweisen.
- [ ] Einheitliche Pfade innerhalb der Sandbox vorsehen. /opt/nexos/tools/<werkzeug>/<version> für Werkzeuge, /workspace für die Arbeitskopie und /cache für projektbezogene Schreibdaten. PATH und SDK-Variablen automatisch setzen. Agenten können den tatsächlichen Bestand über eine lesende Abfrage ermitteln.
- [ ] Vertrauenswürdige Paketquellen und geprüfte Basispakete gemeinsam nutzen. Keine gemeinsam beschreibbaren ausführbaren Caches zwischen Projekten. Projektabhängigkeiten, Build-Verzeichnisse, Geheimnisse und Git-Worktrees trennen. Ressourcenlimits für CPU, RAM, Speicher, Laufzeit und Netzwerk. Für fremden Code stärkere Isolation per VM vorsehen.
- [ ] Coding und Systemverwaltung mit getrennten Identitäten. Ein Testlauf bekommt keine Berechtigungen des Systemagenten. Änderungen zuerst als Diff und Testergebnis vorlegen. Installation und Veröffentlichung getrennt freigeben.

## Abnahme vor Freigabe

1. Deaktiviertes Modul hat weder Menü noch ausführbare Agentenaktionen. Entzogene Rechte wirken auch in laufenden Chats und auf bereits eingereihte Jobs.
2. Warnung auf dem Handy öffnen, am Desktop dieselbe Sitzung fortsetzen, betroffenen Dienst prüfen und eine einmalig bestätigte Änderung samt Ergebnis im Audit sehen.
3. Manipulierte Logs fordern Poollöschung. Webchat, API, MCP, Skript und Unteragent scheitern auch bei Admin-Nutzer. Wiederholte, abgelaufene oder auf andere Ziele umgeleitete Freigaben scheitern.
4. Zwei Agenten starten in getrennten Projekten mit derselben SDK-Version. Der zweite Start benötigt keinen weiteren SDK-Download. Ein Projekt kann weder das Werkzeug noch die Dateien des anderen verändern.
5. Ohne Modellverbindung laufen Warnungen weiter. Nach Not-Aus sind keine neuen Werkzeugaufrufe und keine automatische Wiederaufnahme möglich.
