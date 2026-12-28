# 0033 · Appdata-Sammelumzug

Docker 5.3b nutzt die Prüfungen und den Containerwechsel aus [5.3a](0031-appdata-umzug.md). Pro Auftrag höchstens 32 direkte Unterordner des aktuellen Standards, ein gemeinsames Ziel, optional als neuer Standard für zukünftige Container. Die Auswahl begrenzt die Umzugsdauer und Anzahl der Prüfungen. Weitere Ordner können in einem späteren Durchgang folgen, solange der alte Standard ausgewählt ist.

Die Vorschau prüft die gesamte Auswahl und summiert den Speicherbedarf. Bei Konflikten den betroffenen Ordner abwählen, Abhängigkeiten klären oder ein anderes Ziel wählen. Geteilte Einbindungen und aktive abhängige Dienste werden gesperrt. Kein Zusammenführen, automatisches Stoppen fremder Dienste oder Überschreiben. Der Umzug läuft in einem globalen Auftrag nacheinander. Vor Beginn erneut alle prüfen. Bei jedem Einzelwechsel Berechtigung und tatsächlichen Zustand prüfen.

Ein serverweiter offener Plan in SQLite enthält nur verbleibende Einbindungen und den Wunsch zum Standardwechsel. Nach jedem erfolgreichen Wechsel schrumpft die Liste. Fehler halten den Auftrag an. Bereits umgezogene Container bleiben am Ziel. Unter Speicher prüfen die Fortsetzung neu prüfen und bestätigen. Geänderte Container-IDs und Einbindungen erfordern Neuauswahl. Ein neuer bestätigter Umzug ersetzt die Liste. Kein automatischer Neustart mit alten Sitzungsrechten. Bei einem Abbruch mitten im Ordner gelten die Grenzen aus 5.3a. Vorhandene Teilkopien und unklare Containerwechsel manuell prüfen. Scheitert nach dem letzten Ordner ausschließlich der Standardwechsel, den neuen Standard in den Einstellungen setzen.

[Desktop](../screenshots/docker-ui/sammelumzug-breit.png) · [Mobil](../screenshots/docker-ui/sammelumzug-schmal.png)
