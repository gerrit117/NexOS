# NexOS – interaktive Designreferenz

Die Datei `./server-console-mockup.html` direkt in einem aktuellen Browser öffnen. Es werden kein Build, kein Node.js und kein Backend benötigt. Die bereitgestellte HTML-Datei wurde unverändert übernommen; Sandbox-iframe und Content Security Policy bleiben erhalten.

## Bedienung

- Zwischen „Cockpit“ mit Seitenleiste und „Arbeitsbereichen“ mit Tabs wechseln.
- Bereiche, Untertabs und Kategorien anklicken.
- Dialoge, Suche und Beispielaktionen ausprobieren.
- Die Darstellung auch mit einem schmalen Browserfenster prüfen.

Enthaltene Bereiche: Übersicht, Medien, Dateien, Speicher, Docker, virtuelle Maschinen, KI & Agenten, Netzwerk & Proxy, Nutzer & Rechte sowie System & Updates.

## Verwendung im Projekt

Diesen Ordner beispielsweise als `docs/design-reference/` ins Projekt übernehmen. Die HTML-Datei dient als ausführbare Referenz für Navigation, Seitenaufbau, Komponenten und Gestaltung. Sie ist keine produktive Administrationsoberfläche.

Alle dargestellten Serverzustände, Nutzer und Inhalte sind Beispieldaten. Schaltflächen führen ausschließlich Vorschauaktionen aus. Es gibt keine Verbindung zu Unraid, Docker, Datenbanken oder anderen echten Diensten. Einstellungen sind nicht als dauerhaft gespeicherte Produktkonfiguration zu verstehen. Eventuelle ChatGPT-spezifische Integration ist außerhalb von ChatGPT optional.

Die Datei ist eigenständig verpackt. Externe Ressourcen können je nach enthaltenem Bootstrap und Browser weiterhin benötigt werden; vollständiger Offlinebetrieb ist nicht zugesichert.

## Prüfung

Die ausgelieferte HTML-Datei ist bytegleich mit dem bereitgestellten Export. Vorhandensein von CSP und Sandbox-iframe wurde statisch geprüft. Eine zusätzliche Browserprüfung wurde für diese Kopie nicht durchgeführt.

## Texte und Statussymbole

Bedienelemente kurz und konkret beschriften. Ein sichtbarer Zustand braucht keine zusätzliche Erklärung desselben Zustands. Technische Kennungen und selten benötigte Details gehören in die Detailansicht. Eindeutige Statussymbole erhalten einen zugänglichen Namen und eine Kurzinfo für Maus, Tastatur und Touch. Farbe allein genügt nicht. Risiken, fehlende Berechtigungen, veraltete Messwerte und Folgen einer Bestätigung bleiben direkt sichtbar.
