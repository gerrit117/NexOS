# Docker 5.4c · Sicherungsprofile und geschützte Appdata-Stände

## Bedienung

Unter Einstellungen → Docker → Appdata → Speicher prüfen bis zu 32 Ordner markieren und „Zeitplan erstellen“ wählen. Zuerst über [Sichern](0035-appdata-sichern.md) ein Archiv einrichten. Der Zeitplan benötigt das Archivpasswort. NexOS speichert es mit dem vorhandenen Schlüssel verschlüsselt und bindet es an die Profilkennung. Das Passwort für eine spätere Wiederherstellung separat verwahren.

Ein Profil enthält eine feste Ordnerauswahl, einen Speicherort und einen täglichen, wöchentlichen oder monatlichen Termin in Serverzeit. Fehlt der gewählte Tag im Monat, gilt der Monatsletzte. Unter „Zeitpläne“ lassen sich Profile zusätzlich ausführen, pausieren, fortsetzen und entfernen. Pausieren setzt auch die Sicherung vor Updates aus. Beim Entfernen bleiben die Sicherungen bestehen. Änderungen der Auswahl erfordern ein neues Profil mit eigener Aufbewahrung.

## Ausführung

Der Webdienst prüft bei aktivem Docker-Plugin minütlich auf fällige Profile. Ein verpasster Termin wird einmal nachgeholt. Ein fehlgeschlagener Lauf erscheint unter Aufträge und in der Benachrichtigungszentrale. Diese warnt auch bei mehr als einer Stunde Verspätung. Berechtigung des Profilinhabers, Appdata-Standard, Archivzugriff und Containerzuordnung werden vor der Ausführung erneut geprüft. Bei gemeinsam genutzten Ordnern können auch gestoppte Container die Sicherung blockieren.

Für jeden Ordner hält der Helfer den zugehörigen laufenden Container kurz an und startet ihn nach dem Lesen wieder. Nach dem vollständigen SHA-256-Rücklesevergleich folgt eine Restic-Strukturprüfung. Nur bei Erfolg darf die Aufbewahrung ältere Stände des jeweiligen Profils entfernen. Null behält alle, sonst gilt eine Anzahl von 1 bis 365. Gezählt werden auch zusätzliche Läufe über „Jetzt sichern“. Restic forget entfernt die Sicherungsstände. Eine physische Speicherbereinigung mit prune erfolgt hier nicht.

## Vor Updates

Optional sichert NexOS nach dem Image-Download und vor dem Containerwechsel nur den betroffenen Ordner. Ein Fehler stoppt den Wechsel. Unter [Wiederherstellen](0036-appdata-wiederherstellen.md) tragen solche Stände die Kennzeichnung „Vor Update“. Manuelle Sicherungen und diese geschützten Stände sind von der automatischen Aufbewahrung ausgenommen.

Das Manifest hält den Image-Digest fest. Zwischen Sicherung und Austausch kann die Anwendung wieder schreiben. Externe Volumes, Umgebungswerte und Image-Inhalte sind nicht Teil dieses Appdata-Archivs.

## Nächster Schritt für einen vollständigen Rollback

In 5.4d die portable Zuordnung von Image, Konfiguration, Speicher und Abhängigkeiten erproben. Für einen späteren „Frozen State“ das alte Image lokal gegen Bereinigung schützen oder exportieren, alle benötigten Daten und Geheimnisreferenzen identifizieren, Schreibzugriffe bis zum Wechsel anhalten und die Rückkehr isoliert prüfen. Unvollständige Stände kennzeichnen. Vor einer Rückkehr auf den bisherigen Datenstand auch die seitdem entstandenen Änderungen sichern und die Freigabe des Administrators einholen.

[Desktop](../screenshots/docker-ui/appdata-zeitplan-breit.png) · [Mobil](../screenshots/docker-ui/appdata-zeitplan-schmal.png)
