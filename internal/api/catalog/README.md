# App-Vorlagen für NexOS

Die Dateien in diesem Ordner gehören zum Quellcode. Jede JSON-Datei beschreibt genau eine optionale Startkonfiguration. Das Webpaket bindet die geprüften Vorlagen beim Build ein. Im Betrieb gibt es keinen Download von GitHub und keine Ausführung von Skripten aus Vorlagen. Die freie Installation über Docker Hub funktioniert unabhängig vom Katalog.

## Beitrag einreichen

1. Eine JSON-Datei wie `nginx.json` kopieren. Einen eindeutigen Dateinamen und eine bisher unbenutzte Kombination von Repository und Tag wählen.
2. Angaben mit der Image-Dokumentation abgleichen. Im Pull Request die Quelle, die Bedeutung der benötigten Variablen und die getestete Plattform nennen.
3. `go test ./internal/api -run Catalog` und die Einrichtung in der Testumgebung prüfen. Den Pull Request zur Prüfung einreichen.
4. Nach Freigabe und Paketbau steht die Vorlage mit der entsprechenden NexOS-Version zur Verfügung.

| Feld | Inhalt |
| --- | --- |
| title, description | Kurzer Titel und Beschreibung der App |
| icon | web oder db |
| repo, tag | Öffentliches Docker-Hub-Repository mit Namensraum und konkretem Tag |
| host, container | TCP-Port am Server und in der App. Die Vorgabe ist die lokale Bindung. |
| target | Absolutes Ziel für ein benanntes Datenvolume |
| keys | Liste erforderlicher Variablennamen ohne Werte, ggf. leere Liste |

Eine Vorlage mit mehreren Diensten, zusätzlichen Berechtigungen oder weiteren Datenpfaden braucht zuerst passende Unterstützung im Assistenten. Keine Zugangsdaten, privilegierten Optionen oder freien Shell-Befehle eintragen. Private Benutzervorlagen werden getrennt in der lokalen NexOS-Datenbank gespeichert.
