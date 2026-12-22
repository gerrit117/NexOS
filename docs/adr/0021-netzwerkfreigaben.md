# 0021 · SMB-Verbindungen und NFSv4

Stand 22. Dezember 2026 · nas15

## SMB

Der Adminbereich fragt bei geöffnetem Reiter alle zehn Sekunden [smbstatus](https://www.samba.org/samba/docs/current/man-html/smbstatus.1.html) mit der NexOS-Konfiguration ab. Der Broker begrenzt die Ausgabe auf 16 MiB und sechs Sekunden. Er filtert auf registrierte, eingehängte Freigaben. Die Zuordnung läuft über Sitzungs-ID und Prozess pro Freigabe. Bei mehrdeutigen offenen Dateien bleibt das Konto leer. Der angezeigte Schreibzugriff bezeichnet den geöffneten Dateizugriff. Die WebUI bildet Netzwerkpfade aus dem aufgerufenen Hostnamen. Dieser muss vom Client für SMB oder NFS erreichbar sein.

Time Machine setzt SMB, mindestens ein schreibberechtigtes Konto und installierte Samba-Module voraus. Bei einer solchen Freigabe lädt Samba [fruit](https://www.samba.org/samba/docs/current/man-html/vfs_fruit.8.html) und streams_xattr gemeinsam für die Freigaben. Nur ausgewählte Ziele bekommen die Time-Machine-Option. Ein eigenes Dataset mit Quota ist sinnvoll. Bonjour, ein vollständiges Mac-Backup und die Wiederherstellung stehen noch aus.

## NFS

Der Broker erzeugt beim Start von nexos-nfs.service eine eigene [Ganesha-Konfiguration](https://manpages.debian.org/trixie/nfs-ganesha/ganesha-core-config.8.en.html) für NFSv4 über TCP. Die optionalen Debian-Pakete nfs-ganesha und nfs-ganesha-vfs müssen bereitstehen. Der reguläre Ganesha-Dienst und der Kernel-NFS-Server müssen aus sein. Das NexOS-Upgrade installiert diese Abhängigkeiten nicht automatisch. Autostart ist separat wählbar.

Die [Exportregeln](https://manpages.debian.org/trixie/nfs-ganesha/ganesha-export-config.8.en.html) erlauben pro Dataset bis zu 64 private IPv4-Adressen oder Netzpräfixe und für lokale Zugriffe 127.0.0.1. Die fortlaufende Export-ID gehört zur Dataset-GUID. Der Start prüft Einhängung, GUID, eindeutige Namen und POSIX-ACLs. Neue reguläre Datasets erhalten acltype=posix. Bestehende Datasets bleiben unverändert. Sind Exporte offline, muss der Administrator sie wieder einhängen oder die Regel entfernen. Vor Umbenennung oder Aufheben einer Freigabe erst ihre Regel entfernen. Änderungen am aktiven Dienst trennen Clients.

NFS verwendet AUTH_SYS ohne Verschlüsselung. Nur in vertrauenswürdigen Netzen einsetzen. Alle Zugriffe einschließlich root laufen als nexos-files. Die Voreinstellung ist Lesen. Schreibzugriff betrifft das ganze Dataset, auch versteckte Arbeitsdateien und den Papierkorb. SMB-Kontorechte und SMB-Dateifilter gelten hier nicht. Für unterschiedliche Vertrauensbereiche separate Datasets verwenden.

## Prüfung auf nexos-dev

- Zwei neue ZFS-Datasets auf einer temporären Laufwerksdatei. Eigene Registrierung, isolierte Netzwerk-, Mount- und Prozessumgebung. Testpool exportiert und Testdaten entfernt.
- Samba 4.22 mit testparm und smbclient, geöffnete Datei auf einem Time-Machine-Ziel dem Testkonto per smbstatus zugeordnet. Leere Statusantwort ebenfalls geprüft.
- Ganesha 6.5 mit lokal entpacktem VFS-Modul, eigenem Pluginpfad und deaktivierter Wartezeit für die Testläufe. Ohne POSIX-ACLs schlug der Zugriff fehl. Mit POSIX-ACLs waren Lesen, abgewiesenes Schreiben auf dem Leseexport, Schreiben und Rücklesen auf dem zweiten Export sowie Ablehnung einer fremden Adresse erfolgreich. Dateieigentümer nexos-files geprüft.
- systemd-Unit mit angepasstem Pfad zum entpackten Testprogramm syntaktisch geprüft. Regulärer Dienststart, Autostart und Wiederverbindung nach Neustart bleiben offen.
- Playwright mit simulierten Antworten bei 375 und 1320 Pixeln. [Verbindungen](../screenshots/files/verbindungen-breit.png), [NFS](../screenshots/files/nfs-schmal.png), [SMB-Pfade](../screenshots/files/rechte-breit.png).
