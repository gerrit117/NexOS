# 0030 · Docker-Speicher

## Entscheidung

Die Docker-Einstellungen bieten eine manuelle Speicheranalyse. Das nur lesende Plugin fragt die Engine über die bestehenden GET-Pfade `/info` und `/system/df` ab. Die Übersicht enthält weder Befehle und Labels noch Build-Beschreibungen. Der Abgleich mit Appdata läuft separat und ist auf den aktuell gewählten Standardordner begrenzt.

| Bereich | Messung und Zuordnung |
|---|---|
| Images | Gesamtwert der Engine oder LayersSize. Einzelgrößen können gemeinsame Schichten enthalten. Die Zuordnung erfolgt über die vollständige Image-ID. |
| Schreibschichten | SizeRw je Container, einschließlich gestoppter Container. Das zugrundeliegende Image zählt hier nicht mit. |
| Volumes | Pro Volume eine Zeile mit allen zugeordneten Containern. Mehrere Einbindungen desselben Volumes in einem Container zählen einmal. |
| Build-Cache | Docker-Gesamtwert und gekürzte Eintragskennungen. Nur explizit ungenutzte, nicht geteilte Einträge erscheinen im Filter. |
| Appdata | Logische Größen und Zuordnungen nach [ADR 0029](0029-docker-appdata.md). Die Größe bleibt bei unvollständiger Messung unbekannt. |

Die Balken vergleichen die Kategorien mit dem höchsten Messwert. Gemeinsame Schichten, Cache und logische Dateigrößen lassen keine verlässliche Addition zur physischen Belegung zu. Schätzungen zum freigebbaren Speicher stammen je Kategorie von Docker. Fehlende Angaben bleiben unbekannt. Bei Images und Volumes erfordert „Ohne Zuordnung“ eine gemeldete Referenzzahl von null und eine leere Zuordnungsliste. Die Ansicht löscht keine Ressourcen.

## Vorbereitung für 5.3

Administratoren können einen registrierten, bereiten NexOS-Pool außerhalb der Wartung vormerken. Gespeichert wird nur die GUID als Text. Ein wegfallendes Ziel bleibt als nicht verfügbar sichtbar. Die Vormerkung erzeugt keine Datasets und ändert weder Docker noch Appdata. Vor einem Umzug müssen Verfügbarkeit, freier Platz, Treiber und gegebenenfalls separate Speicherorte für containerd erneut geprüft werden. Der Umzug erfordert einen eigenen bestätigten Auftrag.

[Desktop](../screenshots/docker-ui/speicher-breit.png) · [Mobil](../screenshots/docker-ui/speicher-schmal.png)
