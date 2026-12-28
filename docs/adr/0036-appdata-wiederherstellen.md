# Docker 5.4b · Appdata wiederherstellen

Unter Docker → Appdata → Wiederherstellen wählt der Administrator ein Archiv, einen Sicherungsstand und bis zu 32 Ordner aus. Unterstützt wird das [Appdata-Format aus 5.4a](0035-appdata-sichern.md). Das Manifest liegt am Ende des Datenstroms. Auch die Auswahl und Vorschau können daher bei großen Archiven Zeit brauchen.

## Ziel und Konflikte

Standard ist eine separate Kopie. Jeder ausgewählte Ordner muss am Ziel frei sein. Die Einbindungen der Container bleiben unverändert. Auch nach dem Löschen eines Containers lassen sich seine Dateien zurückholen. Container, Umgebungswerte und externe Volumes werden dabei nicht neu angelegt.

Ersetzen ist nur am ursprünglichen Speicherort möglich. Die Vorschau zeigt Platzbedarf, vorhandene Ordner und betroffene Container. Vor der Ausführung prüft der Helfer die Auswahl und Zuordnung erneut. Bei einer Abweichung die Vorschau neu laden.

## Fehler und Rückkehr

Der Helfer entpackt in einen temporären Ordner am Ziel, prüft Manifest und Dateien und liest die geschriebenen Daten zum SHA-256-Vergleich zurück. Erst danach wechselt er die Ordner einzeln. Bei einem laufenden Container prüft er nach dem Wechsel Start, Einbindung und gegebenenfalls Healthcheck. Schlägt der Start fehl, versucht er, für diesen Container den vorherigen Stand und Betrieb wiederherzustellen. Ein gestoppter Container bleibt gestoppt.

Der Austausch ist pro Ordner atomar. Bereits abgeschlossene Ordner bleiben bei späteren Fehlern geändert. Der Auftrag nennt bei erfolgreichem Ersetzen das Verzeichnis mit dem vorherigen Stand. Dieses belegt weiterhin Speicherplatz. Nach einem Abbruch können temporäre Daten zurückbleiben. Vor einer Bereinigung Zuordnung und Inhalt prüfen.

[Breite Ansicht](../screenshots/docker-ui/restore-breit.png) · [Schmale Ansicht](../screenshots/docker-ui/restore-schmal.png)
