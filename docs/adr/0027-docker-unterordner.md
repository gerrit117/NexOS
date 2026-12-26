# 0027 – NAS-Unterordner für Docker

## Entscheidung

Der Installationsassistent nutzt die im NAS-Bereich für Docker freigegebenen Ordner. Ein Mount enthält die Freigabe-ID und optional einen relativen Unterordner. Ohne Unterordner bleibt die bisherige Einbindung gültig. Ein Wechsel der Quelle setzt die Auswahl auf „Nur lesen“ zurück.

Administratoren können im Dialog einen Ordner anlegen. Er wird sofort erstellt und bleibt bei Abbruch des Assistenten bestehen. Die Nutzungsanzeige berücksichtigt auch Container mit übergeordneten und untergeordneten Bindings.

## Grenzen

Die Pfadprüfung sperrt Symlinks, Pfade außerhalb der Freigabe und Übergänge auf andere Dateisysteme. Docker bekommt einen Bind-Mount ohne rekursiv eingebundene Mounts. Prüfung und Übernahme des Pfads durch den Docker-Daemon sind getrennte Schritte. Gleichzeitige Änderungen am Ordnerbaum bleiben ein Risiko.

Die Vorprüfung betrachtet das Dateisystem und die Unix-Rechte des Zielordners. Ob der tatsächliche Prozess im Container mit seiner UID, seinen Gruppen und den geltenden ACLs schreiben kann, hängt vom Image und der Konfiguration ab.

## Prüfung

Go-Tests für Pfadgrenzen, Rechte und Einbindungen. Browserablauf mit simulierten API-Antworten für gesperrte Pfade, Ordnerwechsel, Anlegen und Übernahme in die Zusammenfassung.

[Desktop](../screenshots/docker-ui/nas-ordner-breit.png) · [Mobil](../screenshots/docker-ui/nas-ordner-schmal.png)
