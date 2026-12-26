# 0024 · Persönliche Docker-Übersicht

## Bedienung

Unter Ansicht stehen Kacheln, Liste und Kompakt zur Wahl. Die kompakte Darstellung blendet technische Untertitel und Tags aus. Auf kleinen Bildschirmen enthält das Menü Aktionen zusätzlich die Anpassung und die Updateprüfung. Favoriten sind über den Statusfilter erreichbar. Angeheftete Container öffnen sich direkt aus der oberen Leiste, auch wenn der Ordner geschlossen ist.

Sortieren zeigt Griffe und Pfeile für Ordner und Container. Ablegen auf einer Karte übernimmt deren Listenposition. Ablegen auf der Überschrift fügt den Container am Ende des Ordners ein. Der Griff öffnet bei einem Klick die Bearbeitung, in der auch eine andere Gruppe gewählt werden kann. Die Sortierung ist während einer Filterung gesperrt. Die Anzeige-Reihenfolge ändert keine Startregeln.

## Speicherung und Symbole

Die vorhandene benutzergebundene Revision der Docker-Ansicht bleibt erhalten. Der technische Containername ist der Schlüssel. Das Umbenennen einer Gruppe erhält die Reihenfolge. Apps ohne Position folgen alphabetisch. Die persönliche Ansicht umfasst maximal 2 MiB. Bei einer zwischenzeitlich geänderten Revision bleibt der gespeicherte Stand erhalten.

Der Browser nimmt PNG und einfache statische SVG-Dateien bis 1 MiB an. Er begrenzt PNGs auf 4096 Pixel je Seite und akzeptiert bei SVG nur ausgewählte Elemente. Er rastert die Bilder lokal auf eine transparente Fläche von 80 × 80 Pixeln. Der Server prüft die gespeicherten PNGs einschließlich Dekodierung. Originaldateien und externe Bildadressen werden nicht benötigt. Automatische Symbole werden nach dem letzten Bestandteil des Image-Namens lokal ausgewählt. Sie dienen der Orientierung und belegen keine Herkunft. Community-Logos folgen mit dem Katalog.

## Messwerte

CPU, RAM und Netzwerk sind einzeln zuschaltbar und standardmäßig aus. Nur sichtbare laufende Container lösen Messungen aus. Pro Ansicht laufen höchstens zwei gleichzeitige Anfragen über den vorhandenen Plugin-Endpunkt. Der nächste Abruf für denselben Container folgt frühestens sieben Sekunden nach Abschluss. Bei ausgeblendeter Seite starten keine neuen Messungen. Das Ausblenden einer Karte bricht den Abruf ab. Der Durchsatz ergibt sich aus der Differenz zweier Zählerstände geteilt durch die verstrichene Zeit. Beim ersten Messwert oder nach einem Zählerrückgang erscheint ein Strich.

## Abnahme

Store-Tests prüfen die Zuordnung zum Konto, die Revision, die zusätzlichen Einstellungen und die Bildgrenzen. Playwright prüft Drag-and-drop, Pfeilbedienung, Filter, Schnellzugriff, Icons, Messwerte, Ansichtswechsel und Neuladen mit 60 simulierten Containern in 375 und 1320 Pixel Breite. Die Screenshots verwenden Testdaten.

[Kacheln](../screenshots/docker-ui/organisation-kacheln-breit.png) · [Liste](../screenshots/docker-ui/organisation-liste-breit.png) · [Kompakt](../screenshots/docker-ui/organisation-kompakt-schmal.png)
