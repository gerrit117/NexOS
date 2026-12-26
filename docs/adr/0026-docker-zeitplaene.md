# ADR 0026 · Docker-Zeitpläne und Konfigurationstransfer

25. Dezember 2026 · organize3

## Zeitpläne

NexOS speichert bis zu 64 serverweite Zeitpläne in SQLite. Die Auswahl enthält bis zu 100 verwaltete Container mit vollständiger ID und technischem Namen. Ein Ordner dient als Vorauswahl. Ein später verschobener Container bleibt im Plan. Bei einer neuen ID, etwa nach einem Update, bricht der gesamte Termin vor dem ersten Schritt ab. Unter Zeitpläne → Bearbeiten lässt sich die neue Instanz auswählen.

Der Webdienst prüft alle zehn Sekunden die aktuelle Serverminute und den Wochentag. Ein atomarer Datenbankeintrag reserviert den Tag vor dem Einreihen. Beim Zurückstellen der Uhr läuft der Termin höchstens einmal. Ausgefallene Termine werden nicht nachgeholt. Bearbeiten vergibt eine neue ID, übernimmt Pause und letzten reservierten Tag und bindet die Berechtigung an den bearbeitenden Nutzer. Die Ausführung lädt dessen Rechte vor jedem Schritt neu. Eine Anmeldung im Browser ist dafür entbehrlich.

Die Auftragsverwaltung führt dieselben Start- und Stoppfolgen wie Docker 2 aus. Ein Neustart betrifft nur laufende Container. Wartet ein Auftrag länger als eine Minute auf die Docker-Verwaltung, läuft sein Zeitfenster ab. Pausieren und Entfernen betreffen künftige Termine. Bereits begonnene Schritte können weiterlaufen.

## Autostart

Bei Immer und Außer bei manuellem Stopp bietet der Assistent die Übernahme durch NexOS an. Bei einer Speicherfreigabe bleibt sie automatisch aktiv. Beim Bearbeiten wird die Änderung über den bestehenden Containerwechsel mit Sicherung übernommen. Zur Rückkehr zum Docker-Autostart das Häkchen entfernen und die Änderung bestätigen. Die Installation des Pakets ändert bestehende Container nicht.

Die Docker-Richtlinie lautet bei Übernahme no. Die gewünschte Richtlinie und die Zuständigkeit stehen in Labels. Der vorhandene Wiederanlauf prüft ungefähr alle 30 Sekunden Speicher, manuelle Stopps und Startregeln. Ein manueller Stopp unter Immer gilt für den laufenden Systemstart, unter Außer bei manuellem Stopp auch darüber hinaus. Bei Fehler bleibt eine native Docker-Richtlinie. Eine Startregel allein stellt bestehende native Autostarts nicht um. Wartung und Austausch prüfen Abhängigkeiten und können bei noch laufenden Verbrauchern blockieren.

## Konfiguration

Die versionierte JSON-Datei enthält Image, Digest, Tag, Namen, Netzwerk, Ressourcen, Neustart, WebUI, Portbindungen, Mounts, Variablennamen und ggf. die direkte Startregel. Sie enthält keine Variablenwerte, Container-ID, Zeitpläne oder Nutzdaten. Pfade und Namen können vertraulich sein. Die Datei ist weder verschlüsselt noch signiert.

Der Import prüft das Dateiformat und die zulässigen Installationsoptionen. Der Assistent fragt den Tag erneut bei Docker Hub ab und zeigt eine Änderung des Digests an. Der Nutzer ordnet Freigaben neu zu und ergänzt Variablenwerte. Lokale Bind-Pfade und Volume-Namen aus einem Import können vorhandene Daten verwenden. Die Prüfung vor dem Start zeigt die Zuordnungen. Abhängigkeiten beziehen sich auf die technischen Namen am Ziel und lassen sich vor der Installation abwählen.

Duplizieren verwendet denselben Assistenten mit neuem Namen, leeren Host-Ports, neu zuzuordnenden Freigaben und leeren beschreibbaren Bind-Quellen. Der Assistent kopiert keine Dateien. Benannte Volumes verwenden den neuen Containernamen als Präfix.

## Tests

Automatisierte Prüfung von Auftragsausführung, Tagesreservierung, Pausieren, Ersetzen, Namens- und ID-Abgleich, Export ohne Variablenwerte, ungültigen Importen und Autostartoptionen. Browserprüfung mit simulierten Antworten.

[Zeitplan](../screenshots/docker-ui/zeitplan-breit.png) · [Mobil](../screenshots/docker-ui/zeitplan-schmal.png) · [Import](../screenshots/docker-ui/import-container.png)
