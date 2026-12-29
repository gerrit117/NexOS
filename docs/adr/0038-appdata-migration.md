# Docker 5.4d · Umzug prüfen

Unter Einstellungen → Docker → Appdata → Wiederherstellen ein Archiv öffnen, Stand und Ordner auswählen und „Umzug prüfen“ aufklappen. „Manifest herunterladen“ exportiert nur die ausgewählten Einträge als JSON. Eine Wiederherstellung ist dafür nicht erforderlich.

## Umfang

- Die bestehende Appdata-Sicherung bleibt im Format v1. Neue Sicherungen enthalten pro Container die Startregel einschließlich Healthcheck-Anforderungen und Verzögerung. Die lokale Container-ID wird nur für die Sicherungsprüfung benötigt und entfällt im Archiv. Bei älteren Sicherungen ist die Startregel unbekannt.
- Der Helfer validiert den Plan vor der Ausgabe. Er prüft die exakte Image-Referenz lokal ohne Download. Ein fehlender oder nicht prüfbarer Digest ergibt keine Zusage zur Image-Verfügbarkeit. Fehlen verwertbare Angaben, bleibt die Dateiwiederherstellung möglich.
- Die Zuordnung von Appdata erfordert dieselbe Freigabe und denselben Container-Unterordner wie in der Sicherung. Weitere Freigaben, Bind-Mounts und Volumes benötigen eine eigene Zuordnung oder Sicherung. Eine fachliche Rolle wie Filmarchiv lässt sich aus einem Pfad allein nicht zuverlässig ableiten.
- Das Manifest enthält Netz- und Portangaben, Startkonfiguration, Ressourcenlimits, Variablennamen und Einbindungen. Es kann interne Pfade und Adressen enthalten. Werte der Umgebungsvariablen, das Archivpasswort, Images und Nutzdaten sind ausgeschlossen. Quellkennungen sind Hinweise für eine neue Zuordnung. Der lokale Image-Status gilt nur für den prüfenden Rechner und entfällt im Export.

## Probe und Grenzen

Auf nexos-dev wurden ZFS-Quelle und Ziel getrennt eingebunden. Der Test nutzte ein eigenes Restic-Archiv und drei Container ohne LAN. Startabhängigkeit, Variable ohne Wert, schreibgeschützte externe Freigabe, lokales Image und Zielkonflikt geprüft. Ein neuer Container mit derselben Image-Referenz lieferte die wiederhergestellte Datei auf seinem eigenen Loopback-Interface aus. Änderungen am Ziel blieben nach dem manuellen Wechsel zurück zur Quelle dort isoliert.

Das war ein Test mit getrennten Datasets und Containern auf demselben Docker-Daemon. Eine zweite Installation, der automatische Import der JSON-Datei und die vollständige Rückkehr einer Anwendung nach einer Datenbankmigration stehen aus. Für einen [Frozen State](0037-appdata-zeitplaene.md) müssen die Schreibpause bis zum Wechsel, dauerhafte Image-Verfügbarkeit, zusätzliche Daten und Geheimnisse gemeinsam abgesichert werden. Die hier verwendete Sicherung startet den laufenden Container nach dem Lesen wieder.

[Desktop](../screenshots/docker-ui/migration-breit.png) · [Mobil](../screenshots/docker-ui/migration-schmal.png)
