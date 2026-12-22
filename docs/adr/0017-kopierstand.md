# ADR 0017 · Kopien pausieren und fortsetzen

22. Dezember 2026 · nas10

## Entscheidung

Kopien von Dateien und Ordnern behalten ihre Auftrags-ID. Nach einem Neustart wartet eine unterbrochene Kopie auf „Fortsetzen“. Der Speicher kann beim Start noch gesperrt sein. Nur das Administratorkonto, das die Kopie angelegt hat, darf sie über HTTPS steuern. Die Rechte prüft der Broker bei jedem Schritt erneut.

Die Auftragsdatenbank speichert intern den Auftrag und eine zufällige Kennung. Beide bleiben aus Auftragslisten und Ereignissen ausgeblendet. Der Broker verwaltet den Kopierstand unter /var/lib/nexos-storage. Bei Ordnern speichert er die Liste der Einträge einmal vor der ersten Änderung am Ziel und merkt sich die Position und den tatsächlich angelegten Zielnamen. Die Liste ist keine Momentaufnahme der Dateiinhalte.

Die Pause greift nach dem aktuellen Schritt. Ein Schritt umfasst die Vorbereitung, ein Verzeichnis oder höchstens 16 MiB einer Datei. Vor dem Fortsetzen prüft der Broker die eingehängten Datasets, das Zielverzeichnis und für die begonnene Datei Inode, Größe und Zeitstempel von Quelle, Teildatei und gegebenenfalls Ersetzungsziel. Offene Dateien werden zwischen den Schritten geschlossen. Das Ergebnis bleibt bis zur Bestätigung durch die Datenbank abrufbar. So erzeugt eine erneut zugestellte Abschlussanfrage bei „Beide behalten“ keine zweite Kopie.

## Grenzen

- Ein Ausfall während eines Schreibvorgangs kann einen abweichenden Stand hinterlassen. Bei einem unklaren Abschluss oder geänderten Dateien stoppt die Kopie. Ziel prüfen und bei Bedarf den Auftrag abbrechen und neu anlegen.
- Abbruch entfernt nur die zugeordnete, geprüfte Teildatei. Fertige Dateien und angelegte Verzeichnisse bleiben im Ziel. Bei fehlendem Ziel kann die Bereinigung erst nach dem Einhängen weitergehen.
- Bei verlorener Abschlussbestätigung können Metadaten im Broker zurückbleiben. Automatische Bereinigung und ein kompletter VM-Neustart mit laufendem Auftrag sind offen.
- Andere Dateivorgänge und vor nas10 angelegte Aufträge erhalten keine Wiederaufnahme.

## Prüfung auf nexos-dev

Isolierte Prozesse, eigene Datenbank, eine temporäre Laufwerksdatei und zwei ZFS-Datasets. Eine 80-MiB-Kopie wurde nach 32 MiB unterbrochen. Der neu gestartete Worker fand denselben Auftrag bei 40 %, pausierte bei 60 % und beendete ihn nach einem weiteren Prozessstart bei 100 %. SHA-256 von Quelle und Ziel stimmten überein.

Zusätzlich geprüft wurden ein ausgehängtes und erneut eingehängtes Ziel, verweigerte Rechte, geänderte Quelle, Abbruch, erneute Abschlussanfrage, leere Unterordner und „Beide behalten“. Testpool exportiert und Testdaten entfernt. Kein VM-Neustart, kein SMB-Test. Playwright prüft die WebUI mit simulierten Aufträgen auf [Desktop](../screenshots/files/pause-breit.png) und [Mobilgerät](../screenshots/files/pause-schmal.png).
