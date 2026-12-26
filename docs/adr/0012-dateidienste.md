# ADR 0012 – Dateikonten, SMB, Dateimanager und Docker

## Zuständigkeiten

Webadministratoren verwalten Dateidienste unter Dateien. Ein Dateikonto erhält einen lokalen Systemnamen mit Präfix nx_, keine Shell, kein eigenes Home und keinen Zugang zur Webverwaltung. Samba verwendet eine eigene Datenbank. Das Passwort wird per Standardeingabe an smbpasswd übergeben. Administrationsrechte werden unabhängig im Webdienst und im Broker geprüft. Eine Sperre deaktiviert das Samba-Konto und entfernt den Zugriff aus den Freigaben.

Die Gruppen sind NexOS-Gruppen für Dateidienste. Sie verleihen keine Unix-Gruppenrechte. Bei der Auflösung der Regeln hat jedes ausdrückliche Verbot Vorrang. Anschließend gilt die stärkste Erlaubnis. Ohne Erlaubnis bleibt der Zugriff gesperrt. Effektive Rechte beziehen sich auf die SMB-Richtlinie. Ein gestoppter Dienst, fehlende Mounts und lokale Dateirechte können den tatsächlichen Zugriff weiter einschränken.

## Freigaben

Der separate Dienst nexos-smb läuft erst nach Aktivierung. Samba und samba-common-bin müssen installiert sein. Auf der Test-VM sind die Standarddienste smbd und nmbd deaktiviert. Konfiguration und Kontendaten liegen unter /var/lib/nexos-storage. Bei Sicherungen auch dieses Verzeichnis samt privaten Samba-Daten schützen. Der Konfigurationstest mit testparm erfolgt vor dem Austausch. Geänderte Regeln können bestehende Verbindungen trennen.

Der Dienst nimmt nur authentifizierte Verbindungen auf TCP 445 an. Die Freigaben werden aus eingehängten, zugeordneten Datasets erzeugt. Zuerst wird pro Nutzer der Zugriff berechnet, dann werden valid users und write list erzeugt. Das gemeinsame lokale Dienstkonto nexos-files führt die Dateizugriffe aus. Dadurch sind SMB-Anmeldenamen keine individuellen Eigentümer im Dateisystem. Neue gemeinsame Ordner erhalten beim Anlegen das Dienstkonto als Eigentümer. Importierte Dateien behalten ihre Eigentümer. Bestehende Ordner bekommen keine rekursiven Rechteänderungen. Die Samba-Optionen sind im [Samba-Handbuch](https://www.samba.org/samba/docs/current/man-html/smb.conf.5.html) beschrieben.

## Dateimanager

Der native Web-Dateimanager ist Administratoren vorbehalten. Die SMB-Regeln sind keine Rollen für die Webverwaltung. Dateiaktionen sind auf registrierte und eingehängte Freigaben beschränkt. openat2 verhindert das Verlassen des Ordners über Symlinks und andere Mounts. Der Dateimanager ersetzt keine bestehende Zieldatei. Uploads erfolgen in Blöcken zu 512 KiB. Abgebrochene Uploads können versteckte Teilstücke hinterlassen. Die Textvorschau ist auf 512 KiB und der Browserdownload auf 256 MiB begrenzt. Listen sind auf 10.000 Einträge begrenzt. Kopieren und Verschieben laufen innerhalb einer Freigabe. Unterbrochene Kopien können unvollständige Ziele hinterlassen. Die Wiederherstellung erfolgt in das Verzeichnis, aus dem der Papierkorb geöffnet wurde. Favoriten werden im jeweiligen Browser gespeichert.

## Docker

Die Quelle eines gemeinsamen Ordners ist die Dataset-ID. Container erhalten nur beim Einrichten explizit freigegebene, eingehängte Ordner. Der Assistent wählt zunächst Nur lesen. Vor dem Erstellen wird die ID erneut geprüft. Ein Entzug verhindert neue Zuordnungen. Bereits eingebundene Container behalten ihren Mount, bis er aus ihrer Konfiguration entfernt wird. Die SMB-Regeln steuern keine Containerrechte.

## Abnahme auf nexos-dev

Acht temporäre Laufwerke wurden in zwei RAIDZ1-Gruppen aufgeteilt. Ein Pool nutzte vier LUKS2-Geräte, der andere native ZFS-Verschlüsselung. Der Testadapter erlaubte nur die acht eigenen Loop-Geräte. Prüfung, Übernahme, Export und erneuter Import liefen in getrennten Prozessen. Die Testdatei überstand das Aufheben der Freigabe, den Export, erneutes Entsperren und Einhängen. Getestet wurden außerdem Snapshot, Limit, Kompression, Dateioperationen und Wiederherstellung. Es gab keinen vollständigen VM-Neustart.

Im isolierten Netz prüfte smbclient mit drei Testkonten Lesen, Schreiben und Verweigerung. Ein kurzlebiger Container erhielt nur Lesezugriff auf das Test-Dataset. Die Browserprüfungen arbeiteten separat mit simulierten Antworten. Echte Tests mit macOS Finder, Windows Explorer, Unraid-Datenträgern und nach einem Systemstart stehen aus.
