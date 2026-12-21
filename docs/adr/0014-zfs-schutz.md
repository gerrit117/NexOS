# 0014 · Snapshot-Zeitpläne, Wiederherstellung und Scrubs

21. Dezember 2026 · nas7

## Entscheidung

NexOS verwaltet pro Dataset einen Snapshot-Zeitplan und pro registriertem Pool einen Scrub-Zeitplan. Beide sind zunächst aus. Die Bedienung liegt in der Speicheransicht und erfordert für Änderungen Administratorrechte und HTTPS. Die Ausführung erfolgt unabhängig von geöffneten Browsern. Der systemd-Timer nexos-maintain.timer prüft alle fünf Minuten. Nach einer Unterbrechung wird höchstens ein Lauf je fälligem Plan nachgeholt. Der nächste Termin folgt der UTC-Uhr. Stündliche Snapshots starten zur vollen Stunde, wöchentliche Aufträge sonntags und monatliche am Ersten. Bei einem fehlenden Pool wartet der Auftrag. Überfällige Aufträge werden nach 15 Minuten gemeldet.

Die Konfiguration unter /var/lib/nexos-storage enthält je Auftrag die Kennungen von Pool und Dataset, den nächsten Termin, den letzten erfolgreichen Start, eine mögliche Warnung und die erstellten Snapshot-Kennungen. Diese Dateien bei Systemsicherungen einbeziehen. Ein alter Plan wird nach einer Umbenennung oder einem Austausch des Datasets nicht automatisch neu zugeordnet.

## Aufbewahrung

Der Wert 0 behält alles. Für ein Limit von 1 bis 1000 ist beim Speichern eine eigene Bestätigung erforderlich. Der nächste erfolgreiche Lauf berücksichtigt auch ältere automatische Snapshots desselben Plans. Ausschalten entfernt keine Snapshots. Ein neuer Snapshot muss zunächst erfolgreich angelegt und im Plan gespeichert werden. Vor der Bereinigung werden die Kennungen von Pool, Dataset und Snapshot nochmals geprüft. Manuelle und fremde Snapshots fehlen im Verzeichnis der eigenen Snapshots und bleiben erhalten. Bei einem Hold oder abhängigen Klon bleibt der Snapshot erhalten und eine Warnung erscheint. Die Bereinigung wird beim nächsten erfolgreichen Lauf erneut versucht. NexOS verwendet weder rekursives noch erzwungenes Löschen. Gleichzeitige externe ZFS-Verwaltung ist außerhalb der NexOS-Sperre.

## Wiederherstellung

„Als Klon wiederherstellen“ legt unterhalb des Pools ein neues schreibgeschütztes Dataset an. Der Name muss frei sein. Die Quelle bleibt unverändert. Der Klon ist anfangs ausgehängt und kann anschließend über die Dataset-Verwaltung eingehängt werden. Der Quell-Snapshot wird weiterhin benötigt. Das ist keine unabhängige Sicherung und kein Rollback. Die Anzeige des Platzbedarfs nutzt die ZFS-Eigenschaft usedbysnapshots für das gesamte Dataset.

## Scrubs und Warnungen

„Jetzt prüfen“ startet eine Prüfung des Pools durch ZFS. Die Anzeige zeigt beim Aktualisieren den aktuellen Stand. Ein gleichzeitiger zweiter Lauf ist gesperrt. Die Meldungszentrale erhält über die interne Broker-Abfrage storage.alerts nur zusammengefasste Warnungszustände. Unbekannter Poolstatus löst bestehende Scrub-Warnungen nicht auf. Die Details stehen unter Speicher. Ein Scrub läuft unabhängig vom Broker weiter.

## Abnahme auf nexos-dev

Ein eigener temporärer Pool auf einer 512-MiB-Datei enthält das Dataset Fotos. Die Wiederherstellungsprobe prüfte den alten Dateiinhalt in einem schreibgeschützten Klon und den neuen Inhalt im Original. Veraltete Snapshot-ID und fehlende Löschbestätigung wurden abgelehnt. Bei Limit 1 blieben beide manuellen Snapshots einschließlich eines nachgeahmten NexOS-Namens erhalten. Ein zusätzlicher Hold verhinderte das Löschen und führte zu einer Warnung. Testtermine wurden gezielt vorgezogen. Ein ganzer Kalenderzyklus und eine Reparatur beschädigter physischer Datenträger wurden nicht getestet.

Auf der installierten Version meldete storage.alerts den blockierten Auftrag. Nach dem Aufheben des Holds führte nexos-maintain.service die nächste fällige Aufnahme, Aufbewahrung und Prüfung aus. Die Warnung verschwand, der Scrub endete mit null Fehlern. Die Leseabfrage lieferte die Snapshot-Kennungen, 12 KiB Snapshot-Belegung und beide Zeitpläne. Der Testpool wurde exportiert und seine Testdateien und Pläne entfernt. Keine Zeitpläne auf nexdata aktiviert.
