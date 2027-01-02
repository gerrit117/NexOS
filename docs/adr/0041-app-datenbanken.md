# App-Datenbanken

Phase 5a · Die NexOS-Systemdatenbank bleibt getrennt. Native Server teilen sich mehrere App-Datenbanken. Die NexOS-Pakete ziehen die SQL-Server nicht automatisch als Abhängigkeit nach.

## DB1 · Lokaler Bestand

Unter Anwendungen → Datenbanken sehen Administratoren die lokalen Standardinstanzen von PostgreSQL und MariaDB. Der eigene Dienst nexos-databases übernimmt nur fest vorgegebene Aktionen über einen lokalen Unix-Socket. Die Abfrage nutzt bei PostgreSQL das Dienstkonto postgres und bei MariaDB die lokale Socket-Anmeldung. Keine Abfrage über TCP, keine frei eingebbaren Kommandos oder SQL-Anweisungen. Es werden nur Namen von App-Datenbanken, Status, Version und Port geliefert. PostgreSQL-Systemdatenbanken, Templates und interne Schemas der MariaDB bleiben ausgeblendet.

Die erste Stufe berücksichtigt PostgreSQL unter /run/postgresql auf Port 5432 und MariaDB unter /run/mysqld/mysqld.sock. Abweichende Instanzen, Container und externe Server werden nicht inventarisiert. Eine gestörte Instanz blockiert die Anzeige der anderen nicht.

[Desktop](../screenshots/databases/inventar-1320.png) · [Mobil](../screenshots/databases/inventar-375.png)

## DB2 · Datenbank und Konto anlegen

[Assistent](../screenshots/databases/anlegen-375.png) für Administratoren. Ein aktiver lokaler Server und ein Name bestimmen die neue Datenbank. Das Konto nx_<Name> erhält Rechte für die eigene Datenbank. PostgreSQL vergibt CONNECT, TEMPORARY, CREATE und die Nutzung des public-Schemas, MariaDB datenbankbezogene Rechte für 127.0.0.1. Die Konten werden erst nach dem Einrichten freigeschaltet. Bestehende Datenbanken und Rollen werden nicht übernommen.

Das zufällig generierte Passwort wird vor der Einrichtung mit dem bestehenden NexOS-Schlüsselspeicher verschlüsselt, gebunden an Engine und Datenbank. Es erscheint nur auf ausdrückliche Anforderung im Zugangsfenster. Erstellen und Abruf werden ohne Passwort protokolliert. Der Schlüssel muss separat mit der Systemkonfiguration gesichert werden. Die App-Daten selbst liegen beim SQL-Server.

Ein Ausfall während der mehrstufigen Einrichtung kann einen reservierten Namen und unvollständige Objekte hinterlassen. NexOS entfernt solche Objekte nicht automatisch. Die Instanz muss vor einem neuen Versuch geprüft werden. Der Lokaleinsatz ist für Prozesse auf dem Server gedacht. Die Anbindung von Docker-Netzen folgt getrennt. Bestehende Berechtigungen fremder Datenbanken, insbesondere PostgreSQL-Rechte für PUBLIC, werden nicht verändert.
