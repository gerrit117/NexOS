# App-Datenbanken

Phase 5a · Die NexOS-Systemdatenbank bleibt getrennt. Native Server teilen sich mehrere App-Datenbanken. Die NexOS-Pakete ziehen die SQL-Server nicht automatisch als Abhängigkeit nach.

## DB1 · Lokaler Bestand

Unter Anwendungen → Datenbanken sehen Administratoren die lokalen Standardinstanzen von PostgreSQL und MariaDB. Der eigene Dienst nexos-databases übernimmt nur fest vorgegebene Aktionen über einen lokalen Unix-Socket. Die Abfrage nutzt bei PostgreSQL das Dienstkonto postgres und bei MariaDB die lokale Socket-Anmeldung. Keine Abfrage über TCP, keine frei eingebbaren Kommandos oder SQL-Anweisungen. Es werden nur Namen von App-Datenbanken, Status, Version und Port geliefert. PostgreSQL-Systemdatenbanken, Templates und interne Schemas der MariaDB bleiben ausgeblendet.

Die erste Stufe berücksichtigt PostgreSQL unter /run/postgresql auf Port 5432 und MariaDB unter /run/mysqld/mysqld.sock. Abweichende Instanzen, Container und externe Server werden nicht inventarisiert. Eine gestörte Instanz blockiert die Anzeige der anderen nicht.

[Desktop](../screenshots/databases/inventar-1320.png) · [Mobil](../screenshots/databases/inventar-375.png)
