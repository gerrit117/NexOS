# NexMedia · Gemeinsame Roadmap

[Stand und Zuständigkeiten](OVERVIEW.md) · [Vertragsentwurf](ARCHITECTURE.md)

Die [NexOS-Roadmap](../ROADMAP.md) und die sechs bestätigten Phasen in MediaManager docs/ROADMAP.md behalten ihre Reihenfolge. Die Zeilen beschreiben Abhängigkeiten, keine synchronen Liefertermine. Heute wird nur geplant.

| MediaManager | Unabhängig in NexOS | Gemeinsame Vorbereitung und Abnahmepunkt |
|---|---|---|
| 1 Stabilisierung | Docker 5 mit Appdata, Migration und Sicherungen | 1.2–1.9 einschließlich unklarer Annahme, Statusfehlern, Löschoptionen und Browserregressionen abschließen. Für Appdata Konfiguration, Datenbank, Cache, Arbeitsdaten und Medien getrennt inventarisieren. |
| 2 Downloadverwaltung | Plugin- und Speichergrundlagen aus 3a/4/5 | Vor 2.1 ID-Beziehungen prüfen. Ab 2.4 Zustandsbeispiele, ab 2.7 Ereignislücken mit synthetischen Antworten testen. Neustart ohne Doppelauftrag und Lastmessung mit 100 und 1000 Anfragen. |
| 3 Indexer | Datenbankverwaltung 5a und Proxy 5b gemäß eigener Planung | Teilfehler und Anbieterzustand ohne Zugangsdaten spezifizieren. Ausfall eines Indexers erhält andere Treffer. Keine zweite Suchlogik in NexOS. |
| 4 Usenet | Speicher-, Sicherungs- und Startregeln vertiefen | Platzbedarf und exklusive Übergabe vor 4.3/4.7 prüfen. Eigene beschädigte Testdatei über simulierten Newsserver reparieren und einmal importieren. Frische Installation ohne SABnzbd, Altaufträge separat auslaufen lassen. |
| 5 Bedienung | Plattformdesign und Rechte weiterverwenden. 5c, 5d und 6 behalten ihre Reihenfolge. | Rollen, UI-Zustände, Übersetzungen, Emby und Jellyfin im Fachprojekt prüfen. KVM, VPN und KI sind keine technischen Laufzeitabhängigkeiten der Medienverwaltung. |
| 6 NexOS und NexMedia | Phase 7 nach den vorgesehenen Plattformphasen | Erst hier gemeinsam koppeln. 6.1 Vertrag, 6.2 lesendes Dashboard, 6.3 Speicher, 6.4 Identität, 6.5 Steuerung, 6.6 Paket und Wiederherstellung. Beta bleibt von Phase 9 abhängig. |

## Erste gemeinsame Abnahme

Voraussetzungen sind ein stabiler Medienauftrag, reproduzierbare Zustände, ein isolierter Testdienst, die Plugin-Rechte und eine vereinbarte Vertragsversion. Vorher sind Beispiele und getrennte Vertragstests sinnvoll. Erster gemeinsamer Versuch mit einer synthetischen Warteschlange und einem nur lesenden Konto. Dashboard mit MediaManager vergleichen, Verbindung trennen, Auftrag ändern, wieder verbinden und vollständigen Abgleich belegen. Erst danach persönliche Daten und Schreibfunktionen einzeln freischalten.

## Testmatrix für Phase 7 / 6

Nur isolierte Testinstanzen, eigene Datenbank, begrenztes Testvolume, synthetische Konten und selbst erzeugte Dateien. Kein produktiver Mount, Indexer oder Medienserver. Vor jedem Lauf Ausgangszustand erfassen.

| Störung | Erwarteter Nachweis |
|---|---|
| NexOS fällt aus, MediaManager fällt aus, jeweils einzeln neu starten | Eigenständige Medienverwaltung bleibt ohne Plattform nutzbar. Plattform bleibt ohne Medienverwaltung bedienbar. Letzter Stand als veraltet markiert. |
| Verbindung abreißen lassen, Ereignisse doppelt und außer Reihenfolge liefern | Aktualisierung ohne Rücksprung, Lücke löst Vollabgleich aus, genau eine Benachrichtigung je Empfänger und Kanal. |
| Mount fehlt oder falsches Volume kehrt zurück, Rechte entzogen, Testvolume voll | Kein Schreiben auf Ersatzpfad, Freigabe erst nach neuer Prüfung. Keine beschädigte Zieldatei. |
| Download nach Annahme unterbrechen, Reparatur abbrechen, Rechner hart neu starten | Externe ID oder unklare Annahme abgleichen, geprüfte Segmente erhalten, maximal ein aktiver Auftrag je Ziel. |
| Import vor und nach Zielumbenennung unterbrechen | Prüfsumme, Dateizahl und Datenbankzuordnung stimmen überein. Kein Überschreiben fremder Dateien und keine vorzeitige Erfolgsmeldung. |
| Zwei Nutzer fordern dasselbe Medium an, Kontingentgrenze und Rechteentzug während Live-Anzeige | Verbrauch je Konto korrekt, kein zweiter Download, keine fremden Details, Zugriff endet auch im Stream. |
| Jeweils aktuelle und vorherige unterstützte Version kreuzen, inkompatible Hauptversion simulieren | Nur ausgehandelte Funktionen, verständlicher Hinweis bei Inkompatibilität, keine schreibenden Aufrufe ohne Vertrag. |
| Wartungsstopp, kompletter Systemstart und Wiederherstellung auf leerer Testinstanz | Richtige Startfolge, Anfragen, Rechte und Bibliothekszuordnung erhalten. Keine doppelte Zustellung. Rückkehr zum vorherigen Paket mit passendem Schema belegt. |
| Beide Rollen, DE/EN, hell/dunkel, 390 und 1440 Pixel, Chromium und WebKit | Tastatur und Touch bedienbar, aktuelle Zustände, keine verdeckten Aktionen. Standalone-Betrieb erneut prüfen. |

Je Lauf beide Commits, Paket oder Image, Schema, Vertragsversion, Umgebung, Ergebnis und offene Fehler festhalten. Erst nach bestandener Matrix die konkrete Kombination als **Integration getestet** führen. **Blockiert** mit Ursache und zuständigem Chat festhalten. Veröffentlichung und Installation separat nachweisen.
