# 0028 · NexMedia und gemeinsame Identität

**Grundsatzentscheidung vom 27.12.2026, vom Nutzer bestätigt.** Die Umsetzung bleibt in NexOS Phase 7 und MediaManager Phase 6. Frühere Schritte berücksichtigen die Abhängigkeiten im [Integrationsplan](../integration/ROADMAP.md).

## Grenzen der Anwendungen

Getrennte Repositories, unabhängige Updates und eigenständiger MediaManager bleiben erhalten. NexMedia bindet die Medienverwaltung über einen Adapter und versionierte APIs ein. NexOS verwaltet System, Speicher und Dienstbetrieb. MediaManager verantwortet Medienlogik, Aufträge, Import und Bibliotheksdateien. Keine gegenseitigen Datenbankzugriffe. Pro Datei und Verarbeitungsschritt gibt es einen Schreiber.

Vor Docker 5 Speicherzwecke und Sicherungsumfang trennen. Vor MediaManager 2.1 stabile Auftragsbezüge abstimmen. Wiederholte Befehle, Verbindungsverlust und Neustarts dürfen keine Doppelaufträge oder doppelten Importe erzeugen. Erste Kopplung nur lesend. Vor schreibender Steuerung Rechte, Versionsverträglichkeit, Wiederanlauf und Wiederherstellung gemäß [Testmatrix](../integration/ROADMAP.md) prüfen.

## Eine Anmeldung für mehrere Anwendungen

Gemeinsame Identität als erweiterbare Plattformfunktion planen. NexMedia ist der erste Anwendungsfall. Weitere Anwendungen können später einzeln hinzukommen. Keine Medienfelder in der zentralen Identität voraussetzen.

- Identität über einen geprüften Aussteller und eine stabile Subjektkennung zuordnen. Bestehende Konten nur nach bestätigter Verknüpfung verbinden. Name oder E-Mail allein reichen nicht.
- Jede Anwendung prüft ihre Rechte selbst. Ein Systemadministrator erhält keine automatische Medienrolle. Medienkontingente, Freigaben und persönliche Einstellungen bleiben in MediaManager.
- Eigenständige Anmeldung und Kontowiederherstellung erhalten. Rechteentzug, Ausfall der Anmeldung, Trennung von Konten und Wiederherstellung ohne Datenverlust testen.
- OpenID Connect ist der bevorzugte Prüfpfad. Anbieter, Betrieb, genaue Schnittstellen und weitere Teilnehmer bleiben offen.

Die Trennung erhält die unabhängige Nutzung. Sie erfordert dauerhaft gepflegte Kontozuordnungen und Kompatibilitätstests. Der [Schnittstellenentwurf](../integration/ARCHITECTURE.md) konkretisiert die Leitlinien. Einzelne Endpunkte und Paketformate sind noch nicht festgelegt.
