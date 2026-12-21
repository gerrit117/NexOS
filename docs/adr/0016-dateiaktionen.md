# 0016 · Dateiaktionen und Fortschritt

## Entscheidung

Kopieren ist eine normale Dateiaktion. „Kopieren“ legt die Auswahl in die Zwischenablage, „Einfügen“ übernimmt das Ziel. „Kopieren nach …“ öffnet die direkte Zielwahl. In beiden Fällen reicht die WebUI die Auswahl als Serveraufträge ein. Das gilt auch für das Anlegen von Ordnern, Umbenennen, Verschieben innerhalb einer Freigabe, Papierkorb und Wiederherstellung. Ein Auftrag pro ausgewähltem Eintrag kann unabhängig abgebrochen werden. Ein Wechsel der Freigabe erhält die Kopierauswahl.

Die Kopfzeile zeigt die Zahl aktiver Aufträge und ihren mittleren Fortschritt. Der Mittelwert gewichtet jeden Auftrag gleich, unabhängig von seiner Größe. Die Übersicht zeigt bis zu vier Einzelbalken. Über den Ring oder „Alle anzeigen“ öffnet sich die Auftragsliste. Alle drei Ansichten verwenden dieselbe Verbindung für Serverereignisse. Beim Wiederverbinden werden laufende und wartende Aufträge zusammen mit der jüngsten Historie geladen. Die Abfrage setzt jobs.read voraus.

## Namenskonflikte

- **Beide behalten** ist die Voreinstellung. Bei Bedarf erhält der neue Eintrag einen nummerierten Namen wie Foto (2).jpg. Die Vergabe erfolgt ohne Überschreiben.
- **Überspringen** lässt einen vorhandenen Zieleintrag unangetastet und meldet das Ergebnis im Auftrag.
- **Ersetzen** gibt es ausschließlich beim Kopieren regulärer Dateien und nur nach Auswahl. Vor der Veröffentlichung prüft der Broker die Identität, Größe und Änderungszeit des bei Auftragsbeginn vorhandenen Ziels. Überlappende externe Schreibvorgänge sind außerhalb der NexOS-Sperre. Bei einem erst während der Kopie entstehenden Ziel bricht Ersetzen ab.

Ordner werden weder zusammengeführt noch ersetzt. Die Quelle wird vorab durchlaufen. Pro Verzeichnis gilt die Grenze des Dateidienstes von 10.000 Einträgen, pro Auftrag höchstens 50.000 Einträge einschließlich des Startordners und 48 Ebenen. Unzulässige Pfade, Links und fremde Mounts verhindern die Kopie. Bei einem späteren Fehler bleiben bereits kopierte Einträge im neuen Zielordner. Der Fortschritt eines Ordners richtet sich nach der Zahl der Einträge, der einer Datei nach Bytes.

## Grenzen

Das Übertragen zwischen Browser und Server benötigt weiterhin die Browserverbindung. Ausstehende und laufende Aufträge werden nach einem Dienstneustart noch nicht fortgesetzt. Verschieben zwischen verschiedenen Freigaben bleibt offen. Der alte synchrone API-Aufruf für Kopien bleibt für bestehende Clients verfügbar.

## Prüfung

Go-Tests für Kollisionen, nachträglich veränderte Ziele, Überspringen, automatische Nummerierung, Ordnerstruktur samt leeren Ordnern und aktive Aufträge außerhalb der Historie. Browserprüfung mit simulierten Freigaben und Auftragsereignissen für Kopieren nach, Einfügen, Kopfzeile, Dashboard und Auftragsliste in zwei Bildschirmgrößen.
