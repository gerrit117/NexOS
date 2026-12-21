# 0013 · Poolstart und abhängige Container

21. Dezember 2026 · nas6

## Entscheidung

Der automatische Start ist pro registriertem Pool zunächst aus. Die Registrierung bindet Name und GUID. Bei LUKS werden Mitglieder per UUID zugeordnet. Ein fehlendes, belegtes oder mehrdeutiges Gerät blockiert den Start. Für nicht importierte Pools gelten die Prüfungen des Importassistenten. Es gibt keinen erzwungenen Import. Beim geordneten Herunterfahren versucht der Dienst, gesunde, automatisch verwaltete Pools ohne fremde Mounts zu exportieren.

Pro LUKS-Gruppe gibt es einen gemeinsamen Schlüssel und pro nativem ZFS-Verschlüsselungsstamm einen eigenen. Die Eingabe erfolgt beim Entsperren. Wer den Schlüssel ausdrücklich hinterlegt, speichert ihn per [systemd-creds](https://man7.org/linux/man-pages/man1/systemd-creds.1.html) mit dem Hostschlüssel und einem an Pool und Schlüsselplatz gebundenen Namen. Die Konfiguration liegt in /var/lib/nexos-storage. Wer das Systemlaufwerk samt Hostschlüssel besitzt, kann die Daten entsperren. Kein TPM-Schutz. Einen unabhängigen Wiederherstellungsschlüssel sicher aufbewahren. Entfernen eines Eintrags sperrt laufende Datasets nicht wieder.

NexOS hängt registrierte Ordner ein. Der SMB-Dienst erzeugt seine Konfiguration beim Start aus den verfügbaren Ordnern. Ein abgeschalteter Dienst bleibt aus. Neue verwaltete Container mit gemeinsamem Ordner und Startregel always oder unless-stopped erhalten die Regel im Label nexos.storage.restart. Docker selbst erhält no. Ein Timer prüft nach dem Start und danach etwa alle 30 Sekunden die Mounts und die Docker-Freigabe. Ein über NexOS gestoppter Container bleibt bei always bis zum nächsten Systemstart aus, bei unless-stopped bis zum manuellen Start. Der Timer berücksichtigt keine Sicherungs- oder Ersatzcontainer. Direkte Docker-Kommandos umgehen die Bedienlogik. Bereits vorhandene Container werden nicht automatisch umgeschrieben.

## Grenzen

Die Anzeige berücksichtigt bekannte verwaltete Container bei aktivem Docker. Bei abgeschaltetem Docker ist die Zuordnung unvollständig. Kein automatischer Stopp bei laufendem Betrieb und nachträglichem Geräteverlust. Ein späterer Aushängedialog muss die Abhängigkeiten erneut prüfen. Für die spätere Archivfunktion müssen auch Schreibaufträge bei fehlendem Ziel blockieren.
