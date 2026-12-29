# Erweiterungszentrum und Navigation

## Aufbau

Die Hauptnavigation folgt den Aufgaben auf dem Server. Der Bereich Server enthält Übersicht, Speicher, Dateien und Sicherung. Anwendungen bündelt die vom Server gelieferten Einträge und das Erweiterungszentrum. Aktivität enthält Aufträge, Meldungen und Protokoll. Verwaltung umfasst Benutzer, Einstellungen und Profil. Leere Bereiche entfallen anhand der Rechte. Router und Docker sind gleichrangige Unterseiten der Einstellungen. Die bestehenden Adressen bleiben erhalten.

Die vorherige flache Liste vermischte Serverfunktionen und Verwaltung. Auf schmalen Geräten waren weitere Einträge nur durch horizontales Scrollen erreichbar. Bis 680 Pixel öffnet „Menü“ die gruppierte Liste. Escape schließt sie und setzt den Fokus zurück. Auf dem Desktop bleibt die Navigation am linken Rand und kann bei vielen Einträgen unabhängig scrollen. Die grüne Fläche und der hervorgehobene Text zeigen die aktuelle Seite.

## Erweiterungen

Die Liste verbindet den registrierten Zustand mit Paketversion, Abhängigkeiten und Status des zugehörigen Systemdiensts. Weboberfläche und Systemdienst des Kerns stehen separat unter Systemkomponenten. Die Prüfung der Schnittstellenversion ist unabhängig von der Debian-Paketversion. „Aktualisieren“ liest die aktuellen Angaben. „Neu einlesen“ prüft die installierten Manifeste erneut. Beide verwenden den vorhandenen lokalen Paketindex. Automatische Installation, Entfernung oder Aktualisierung von Paketen bleibt einer eigenen autorisierten Paketverwaltung vorbehalten.

Aktivieren und Deaktivieren ändern die Einbindung in NexOS. Bei Docker bleiben die Engine und laufende Container aktiv. Automatische Appdata-Sicherungen pausieren bei deaktivierter Erweiterung. Die Docker-Navigation bleibt für Berechtigte sichtbar, bis die Installation entfernt ist. Der Änderungsverlauf zeigt Erweiterungsaktionen aus den letzten 200 Audit-Ereignissen. Dienstprotokolle aus dem Systemjournal sind nicht angebunden.

## Gestaltung und Abnahme

Für eine häufig genutzte Administrationsoberfläche stehen Suche, Filter und Aktionen an der Liste. Die Details zu einer Erweiterung öffnen in derselben Zeile. Nur Änderungen des Aktivierungszustands brauchen einen Bestätigungsdialog. Maßgeblich sind die [NexOS-Designreferenz](../design-reference/README.md) und die gemeinsamen Farben, Schriften und Bedienelemente in web/src/app.css.

Die Prüfung umfasste auch die Seitenköpfe von Profil, Benutzern, Protokoll, Meldungen und Sicherung. Beim Anlegen eines Benutzers erscheint der Hinweis zur Rechtevergabe im Formular. Ein umfassender Umbau der einzelnen Fachseiten wie Speicher oder Dateiverwaltung ist separat zu bewerten.

[Desktop](../screenshots/extensions/katalog-1360.png) · [Mobil im Dunkelmodus](../screenshots/extensions/katalog-390.png) · [Menü](../screenshots/extensions/menue.png)

Browserprüfung mit isolierten API-Antworten in web/tests/extensions_browser.py und web/tests/settings_browser.py. Die echte Paketabfrage wird unter dem Dienstkonto auf nexos-dev separat geprüft.
