# 0015 · Hintergrundkopien zwischen gemeinsamen Ordnern

21. Dezember 2026 · nas8.1

## Entscheidung

Der Dateimanager übergibt eine einzelne Datei an die bestehende Auftragsverwaltung. Die WebUI kann nach Annahme geschlossen werden. Der Server verwaltet zwei Worker gemeinsam mit anderen Aufträgen. Der Browser erhält eine Auftrags-ID, keine Dateiinhalte und keine internen Fortsetzungskennungen. Der Audit-Eintrag nennt die beiden Freigabe-IDs und die Auftrags-ID. Aufträge zeigen Fortschritt, Geschwindigkeit und geschätzte Restzeit ohne Dateipfade.

Die REST-Route verlangt Adminrechte und HTTPS. Der Speicherbroker prüft die Berechtigung vor jedem Abschnitt erneut. Agenten bekommen hierdurch keinen neuen Zugang. Spätere Agentenwerkzeuge benötigen eigene, engere Rechte gemäß [NexAI](../NEXAI.md).

## Ablauf und Grenzen

- Der Broker prüft die registrierten Ordner, ZFS-Kennungen, Mounts, relative Pfade, Dateityp und verfügbaren Speicher. Symbolische Links, Unter-Mounts, Papierkorb und interne Uploadnamen werden abgewiesen.
- Die Daten bleiben innerhalb des Servers. Der Broker hält offene Dateien und kopiert bis zu 16 MiB je Aufruf. Er prüft für weitere Abschnitte die Verfügbarkeit der Freigaben und die Identität von Quelle und Zielverzeichnis. Änderungen an Größe oder Zeitstempeln der Quelle führen zum Abbruch.
- Das Ziel wird erst nach Synchronisierung und Eigentümerzuweisung unter seinem endgültigen Namen sichtbar. RENAME_NOREPLACE verhindert Überschreiben auch bei Namenskonflikten kurz vor Abschluss. Der Abbruch wirkt zwischen Abschnitten. Eine bereits abgeschlossene Kopie bleibt bestehen.
- Bei Fehler oder Abbruch wird die eigene temporäre Datei anhand ihrer Identität entfernt. Bei ausbleibender Fortsetzung räumt der laufende Broker nach 90 Sekunden auf. Ein harter Prozessabbruch kann eine versteckte Teildatei hinterlassen. Es gibt noch keine Wiederaufnahme nach einem Dienst- oder Systemneustart.
- Die bestehende Kopieren-und-Einfügen-Funktion innerhalb einer Freigabe bleibt unverändert. Mehrfachauswahl für Hintergrundaufträge, Verzeichnisbäume, Verschieben, Pausieren und dauerhafte Wiederaufnahme folgen später.

## Testumfang

Go-Tests für Zielkonflikte, Abbruch, veränderte Quelle, Pfadgrenzen, ausbleibende Eigentümerzuweisung, Leerdateien und Speicherplatz. Die Browserprüfung verwendet simulierte Freigaben und überprüft das Absenden mit Unterordner sowie den Link zu den Aufträgen auf schmalen und breiten Ansichten.

Auf nexos-dev wurde der installierte Broker mit einer isolierten Testdatenbank und zwei temporären ZFS-Datasets geprüft. 80 MiB wurden in fünf Abschnitten kopiert und extern per SHA-256 verglichen. Abbruch entfernte die Teildatei. Ein nicht berechtigter Nutzer, ein ungültiger Pfad, eine entzogene Zielregistrierung während der Kopie, ein ausgehängtes Ziel und ein gleichnamiges Ziel wurden abgewiesen. Der Testpool wurde exportiert und die Testressourcen entfernt. Die Prüfung deckte UI und Broker separat ab, keine angemeldete Ende-zu-Ende-Sitzung mit produktiven Konten.
