# ADR 0020 · Dateimanager und Auftragsübersicht

## Bedienung ab nas13

Im Dateimanager wählen Strg oder Cmd und Klick einzelne Einträge aus. Shift erweitert die Auswahl bis zum zuletzt angeklickten Eintrag. Strg oder Cmd mit A markiert die sichtbaren Einträge, C kopiert die Auswahl, X schneidet aus und V fügt ein. F2 öffnet die Umbenennung. Escape schließt das Menü oder hebt die Auswahl auf. Eingabefelder behalten ihre eigenen Tastenkürzel.

[Rechtsklick und die Schaltfläche mit drei Punkten](../screenshots/files/kontext.png) öffnen das Aktionsmenü. Interne Ziehvorgänge übernehmen nur die Auswahl der aktuellen Seite. Der Zielordner, ein Abschnitt des Pfads oder die Freigabe wird im Dialog vorausgewählt. Shift beim Ablegen wählt Verschieben. Externe Dateien verwenden weiterhin den Upload.

## Zwei Fenster und Aufträge ab nas14

Die [beiden Fenster](../screenshots/files/zwei-fenster-breit.png) haben unabhängige Pfade, Suchen und Ansichten. Die Zwischenablage ist gemeinsam. Auf schmalen Bildschirmen stehen die [Fenster untereinander](../screenshots/files/zwei-fenster-schmal.png). Abgeschlossene Dateiaktionen aktualisieren beide Ansichten. Eine laufende Bearbeitung verzögert die Aktualisierung.

Der Fortschrittsring öffnet [aktive Aufträge](../screenshots/files/aktivitaet-schmal.png). Bei Mehrfachauswahl erhalten Übertragungen eine gemeinsame Gruppenkennung. Die Gruppierung ist rein visuell. Abbruch, Konfliktentscheidungen und Wiederaufnahme bleiben pro Auftrag möglich. Nur das erstellende Administratorkonto kann die angeforderten Pfade für aktive Übertragungen abrufen. Bei „Beide behalten“ kann der endgültige Name von der Anzeige abweichen.

Die Geschwindigkeitsmessung beginnt beim ersten Fortschrittswert und startet nach einer Pause oder beim Wechsel zur Zielprüfung neu. Restzeiten schätzen die laufende Phase anhand der geplanten Bytes. Sehr kurze Vorgänge haben gegebenenfalls keine Messwerte. Beim Überspringen von Dateien kann die Schätzung zu hoch sein.

## Papierkorb

Jede Freigabe beginnt mit unbegrenzter Aufbewahrung. Nach Bestätigung einer Frist von 7, 30 oder 90 Tagen werden neue Einträge mit Zeitpunkt und einem Prüfsummenwert über die Metadaten des Verzeichnisbaums erfasst. Eine andere endliche Frist gilt auch für bereits erfasste Einträge. „Unbegrenzt“ hebt die Erfassung auf. Erneutes Einschalten erfasst nur künftige Einträge. Die Wiederherstellung entfernt den jeweiligen Datensatz.

Die bestehende Speicherwartung prüft die Fristen im Fünf-Minuten-Takt. Nur eingehängte, registrierte Datasets mit passender ID und privatem Papierkorb kommen infrage. Fristbeginn ist das Verschieben in den Papierkorb. Nicht erfasste oder veränderte Einträge werden ausgelassen. Symbolische Links und Wechsel des Dateisystems sind gesperrt. Die Prüfung umfasst höchstens 50.000 Einträge, 10.000 Kinder je Ordner und 48 Ebenen. Kann die Erfassung nach dem Umbenennen nicht gespeichert werden, bleibt der Eintrag erhalten und der Dienst protokolliert eine Warnung.

Das Entfernen eines Verzeichnisbaums ist kein atomarer Vorgang. Eine Unterbrechung kann einen teilweise bereinigten Baum hinterlassen. Nach Änderungen muss der Bestand geprüft werden. Der Metadatenvergleich ersetzt keine Sicherung.

## Tests

Playwright prüft Tastenkürzel, Mehrfachauswahl, Kontextmenü, Ziehen auf Ordner und Freigaben, zwei Fenster, gruppierte Aufträge und die Einstellung der Frist mit simulierten API-Antworten. Die Backendtests nutzen isolierte Verzeichnisse und eine simulierte Uhr für Fristablauf, Wiederherstellen, geänderte Einträge, Links und die Deaktivierung.

## ZFS-Abnahme auf nexos-dev

Die Prüfung verwendete zwei Datasets eines neuen dateibasierten Testpools, eine isolierte Datenbank und den Broker aus dem nas14-Paket. Die [Tests zur Zusammenführung](0019-ordner-zusammenfuehren.md#zfs-abnahme-mit-nas14) und zwei Fristdurchläufe waren erfolgreich.

Für die Fristprüfung wurde nur der gespeicherte Papierkorbzeitpunkt eines Testeintrags um acht Tage zurückgesetzt. Die Wartung entfernte bei sieben Tagen Frist den fälligen Eintrag. Der vor dem Einschalten abgelegte Eintrag und der frische Eintrag blieben bestehen. Eine wiederhergestellte Datei wurde aus der Erfassung entfernt. Der zweite Durchlauf verwendete die Einschränkungen des systemd-Dienstes in einer temporären Unit. Die Systemzeit blieb unverändert. Nach dem Test wurden die Frist deaktiviert, der Pool exportiert und die Testressourcen entfernt.

Der Browser-Test verwendet simulierte Freigaben. Die Broker-Prüfung verwendete echte ZFS-Datasets. Eine durchgängige Browserprüfung mit realen Benutzerdaten und ein vollständiger Neustart waren nicht Teil dieser Abnahme.
