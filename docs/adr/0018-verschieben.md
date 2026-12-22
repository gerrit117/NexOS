# ADR 0018 · Verschieben zwischen Freigaben

22. Dezember 2026 · nas11

## Entscheidung

Der Dateimanager bietet „Verschieben nach …“ und das Einfügen ausgeschnittener Einträge in eine andere Freigabe. Innerhalb einer Freigabe bleibt der bestehende Umbenennungsvorgang erhalten. Zwischen Freigaben erhält jeder ausgewählte Eintrag einen eigenen wiederaufnehmbaren Auftrag.

NexOS kopiert zunächst in das gewählte Ziel. „Beide behalten“ nummeriert das Ziel, „Überspringen“ lässt die Quelle am bisherigen Ort. Die Prüfung verwendet den tatsächlich vergebenen Namen. Ersetzen ist beim Verschieben deaktiviert.

Nach der Kopie vergleicht der Broker Quelle und Ziel byteweise in Schritten bis 16 MiB. Kopieren und Prüfen teilen sich den angezeigten Fortschritt je zur Hälfte. Bei Verzeichnissen zählt jeder Eintrag gleich viel. Die Prüfung kann pausiert und mit derselben Auftrags-ID fortgesetzt werden.

Der Broker erfasst die Metadaten der Quelle vor dem Kopieren und die des Ziels vor dem Vergleich. Vor dem Abschluss prüft er beide Bestände erneut, einschließlich Pfaden, Inodes, Größen, Zeitstempeln und Eintragszahl. Erst dann verschiebt er den gesamten ursprünglichen Eintrag in den Papierkorb der Quelle. Die Quelle lässt sich über den Dateimanager wiederherstellen und belegt weiterhin Speicherplatz.

## Grenzen

- Ein Abbruch lässt bereits veröffentlichte Zieldateien bestehen. Die Quelle bleibt bis zum abschließenden Umbenennen erhalten. Hat der Abschluss bereits stattgefunden, zählt sein tatsächliches Ergebnis.
- Bei unklarem Abschluss nach einer Unterbrechung müssen Ziel und Papierkorb geprüft werden. Der Broker wiederholt die letzte Umbenennung nicht automatisch.
- Zwischen Dateisystemen gibt es keine gemeinsame atomare Transaktion. Externe Schreibzugriffe etwa über SMB sind während der Prüfung nicht gesperrt. Für aktiv beschriebene Dateien ist ein konsistenter Snapshot vorzuziehen.
- Die Prüfung betrifft Dateiinhalte und Verzeichnisstruktur. ACLs, erweiterte Attribute und Zeitstempel werden beim Kopieren nicht vollständig übertragen. Für den Papierkorb darf der oberste Quellname höchstens 242 UTF-8-Bytes haben.

## Tests

Automatisiert geprüft sind unter anderem Konflikte, leere Dateien und Verzeichnisse, geänderte Inhalte, eine spät hinzugefügte Datei, fehlendes Ziel, Wiederaufnahme, Abbruch, erneute Abschlussanfrage und Wiederherstellung. Playwright prüft beide Bedienwege mit simulierten Freigaben auf [Desktop](../screenshots/files/verschieben-breit.png) und [Mobilgerät](../screenshots/files/verschieben-schmal.png).
