# ADR 0025 · Docker-Gruppen und Startregeln

23. Dezember 2026 · organize2

## Entscheidung

Ordner und Filter gehören zur persönlichen Ansicht. Bei einer Aktion übergibt die Oberfläche die angezeigten verwalteten Container mit vollständiger ID und erwartetem Zustand. Die Vorschau zeigt beide Phasen eines Neustarts. Bereits gestoppte Container bleiben dabei aus. Externe Container und Sicherungen gehören nie zur Auswahl. Die gemeinsame Updateprüfung nutzt die bestehende Prüfwarteschlange und installiert nichts.

Startregeln gelten serverweit und beziehen sich auf technische Namen. Sie überstehen einen Imagewechsel. Wer einen Namen wiederverwendet, übernimmt auch dessen Regeln. Fehlende Einträge lassen sich im Dialog entfernen. Die Regeln liegen in /var/lib/nexos-containers/rules.json. Der Broker prüft die Revision, verwaltete Namen und Zyklen vor dem atomaren Austausch.

NexOS startet die Auswahl in Abhängigkeitsreihenfolge und stoppt sie in umgekehrter Folge. Ein Dienst außerhalb der Auswahl wird nur geprüft. NexOS blockiert den Stopp einer noch benötigten Voraussetzung. Die Mindestlaufzeit von 0 bis 15 Sekunden zählt ab dem Docker-Start des jeweiligen Dienstes. Ein ausgewählter Healthcheck muss vorhanden und grün sein. Manuelle Starts warten bis zu rund 22 Sekunden auf Bereitschaft. Beim Wiederanlauf nach Speicherfreigabe prüft der Timer erneut.

## Grenzen

Die Regeln greifen bei Einzel- und Gruppenaktionen sowie beim NexOS-Wiederanlauf speichergebundener Container. Docker-eigene Neustartregeln, externe Clients, Containerersatz und Wartung führen eigene Abläufe aus. Ein späterer Ausfall löst keinen automatischen Stopp aus. Für die vollständige Kontrolle des Systemstarts bleibt die Übernahme nativer Neustartregeln mit eigener Zustimmung offen.

Gruppen laufen als Hintergrundauftrag. Der Webdienst prüft die Berechtigung vor jedem Schritt. Der Broker prüft den aktuellen Zustand, die Speicherfreigaben und die Voraussetzungen. Bei Teilfehlern laufen unabhängige Schritte weiter. Ein Abbruch oder eine abgelaufene Anmeldung kann bereits gestoppte Container ausgeschaltet lassen. Der Auftrag speichert Ergebnis und Fehler, das Audit protokolliert die Einzelschritte.

## Prüfung

Go-Tests für Reihenfolge, Zyklen, ungültige Auswahl, fehlende Berechtigung, Healthchecks und Teilfehler. Auf nexos-dev drei temporäre Alpine-Container mit deaktiviertem Netzwerk, eigener Regeldatei und Test für Start, Stopp, Neustart, Laufzeit, blockierten Einzelstopp und fehlgeschlagenen Healthcheck. Testcontainer anschließend entfernt.

[Startregeln](../screenshots/docker-ui/startregeln.png) · [Neustart](../screenshots/docker-ui/gruppe-breit.png) · [Mobil](../screenshots/docker-ui/gruppe-schmal.png)
