# Persönliche Cloud für Dateien, Fotos und Videos

Stand 01.01.2027 · Produktziele für Phase 7 und 8. Die Aufteilung der Oberfläche und die unten beschriebenen Voreinstellungen sind Empfehlungen zur Entscheidung. Die ISO bleibt in Phase 9.

## Produktziele

- Persönlicher Speicher auf dem eigenen NexOS-Server. Dateien und Ordner über Geräte hinweg synchronisieren und gezielt freigeben. Die geplante Dokumentenablage bleibt ein eigener Funktionsbereich.
- Eigene Foto- und Videobibliothek mit Kamera-Upload im Hintergrund, Zeitleiste, Alben, Suche, Vorschauen und Zugriff auf Originale. Familienalben haben eigene Mitglieder und Rechte. Persönliche Aufnahmen sind von den Film- und Serienbibliotheken getrennt.
- Eine App je Plattform. iOS in Swift, Android in Flutter, Windows und macOS als eigene Desktop-Anwendungen. Die Technikwahl für die Desktop-Apps ist offen. Integration in Explorer, Finder und die mobilen Dateiauswahlen vorsehen.
- Alle laut Berechtigung verfügbaren Webfunktionen sollen auch mobil bedienbar sein, einschließlich Serververwaltung, Aufträgen, Benachrichtigungen, Medien und KI. Abnahme über eine gemeinsame Liste der Funktionen und Rechte je Client.

## Empfehlung zur Bedienung

Eine Webanwendung und eine App pro Plattform. Die Startseite und Navigation richten sich nach dem Konto. Persönlich zeigt Dateien, Fotos, Freigaben und Offline-Inhalte. Wer Serverrechte hat, kann zu Server wechseln und dort die freigegebenen Funktionen nutzen. Die Startansicht ist wählbar. Ein Wechsel darf Uploads nicht abbrechen. Für einen veröffentlichten Freigabelink genügt eine auf den freigegebenen Inhalt begrenzte Ansicht.

Bei Fernzugriff sollen Cloud und Verwaltung getrennt erreichbar sein können. Vorgeschlagene Vorgabe für die Verwaltung ist LAN oder WireGuard. Die Freigabe der Cloud über den Reverse-Proxy öffnet keine Verwaltungsrouten. Ein Gerät kann sich mit eingeschränkten Rechten anmelden, auch wenn das Benutzerkonto mehr darf. Verwaltungsrechte werden für interaktive Sitzungen erteilt, sensible Aktionen erfordern eine erneute Bestätigung. Hintergrunddienste erhalten nur die für Sync oder Upload notwendigen Zugriffe. Geräte einzeln anzeigen und sperren.

### Zugriff auf Inhalte

Das heutige allgemeine Adminrecht in `internal/rbac` reicht zur Prüfung privater Inhalte nicht aus. Eigentum, Gruppen, Freigaben, erlaubte Aktion und Gerätesitzung serverseitig je Objekt prüfen. Das gilt auch für Suche, Vorschaubilder, Medienstreams, Papierkorb und Änderungslisten. Ein Serveradmin kann Speicherverbrauch und Quoten verwalten. Im normalen Produktzugriff erhält er dadurch keinen automatischen Einblick in private Bibliotheken. Das ist keine Verschlüsselung gegenüber dem Betreiber des Hostsystems.

Beispiel für die Abnahme mit drei Konten

| Konto | Persönliche Inhalte | Server |
|---|---|---|
| Familienmitglied | Eigene Dateien und Fotos, freigegebene Alben | Kein Zugriff |
| Mitbetreiber | Eigene Inhalte und ausgewählte gemeinsame Ordner | Status lesen, ausgewählte Dienste bedienen |
| Administrator | Eigene und ausdrücklich geteilte Inhalte | Alle freigegebenen Verwaltungsfunktionen nach Anmeldung |

## Synchronisation

| Einstellung | Verhalten |
|---|---|
| Nur online | Platzhalter für Dateien und kleine Vorschauen für Medien. Original beim Öffnen laden. |
| Bei Bedarf | Bereits geladene Inhalte dürfen lokal im Cache bleiben. |
| Offline behalten | Gewählte Dateien, Ordner, Alben oder Originale dauerhaft lokal vorhalten und Änderungen abgleichen. |
| Gerätespeicher freigeben | Nur die lokale Kopie nach bestätigtem Upload entfernen. Die Serverkopie bleibt erhalten. |

Der Kamera-Upload soll standardmäßig einseitig sichern. Löschen in der lokalen Fotomediathek darf dabei die Serverkopie nicht entfernen. Für bewusst aktivierte beidseitige Synchronisation gelten eigene Löschregeln, Versionskonflikte und Papierkorb. Für Hintergrundübertragungen WLAN, Mobilfunk und Laden einstellbar machen. Unterbrechungen, Wiederaufnahme, Konflikte, Prüfsummen und Platzmangel sichtbar behandeln. Verfügbare Platzhalter, lokale Fotoverwaltung und Hintergrundverhalten je Betriebssystem auf echten Geräten testen. Kein Versprechen eines dauernd laufenden Hintergrundprozesses. Gerätesperre verhindert neue Serverzugriffe. Bereits kopierte Offline-Inhalte können auf einem getrennten Gerät verbleiben.

## Reihenfolge und Abnahme

1. Phase 5a, 5b und 5d berücksichtigen App-Datenbank, getrennte Proxy-Routen und Fernverwaltung per WireGuard. Keine Änderung der laufenden Reihenfolge.
2. Phase 7 bringt Speicherzuordnung, Inhaltsrechte, versionierte API, Dateisync, Freigaben und danach die Foto- und Videobibliothek. Bestehende Freigaben nur nach Auswahl einbinden. Änderungen durch SMB und weitere Schreiber bei der Konflikterkennung berücksichtigen.
3. Phase 8 bringt die vier Clients. Je Plattform bei Netzwechsel einen Upload fortsetzen, denselben Inhalt nach einem Wiederholungsversuch nur einmal anzeigen, Offline-Änderungen zweier Geräte erhalten, Kamera-Original nach lokalem Löschen wiederherstellen und Gerätezugang widerrufen. Negative Tests mit fremden Objektkennungen und gesperrten Verwaltungsrouten einschließen.
4. Phase 9 bleibt für Installer, ISO und Recovery reserviert.
