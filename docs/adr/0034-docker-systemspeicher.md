# 0034 · Docker und containerd auf einen ZFS-Pool verschieben

Docker 5.3c ergänzt die [Speicheranalyse](0030-docker-speicher.md). Beim [containerd-Imagespeicher](https://docs.docker.com/engine/daemon/) liegen Images und Snapshots separat. Der Umzug erhält die bisherigen absoluten Pfade und trennt die persistenten Verzeichnisse von flüchtigen Laufzeitdaten und extern eingebundener Appdata.

## Umfang

Erste Migration einer Debian-Installation mit Docker CE, externem containerd, OverlayFS, den Standarddiensten, /var/lib/docker und /var/lib/containerd auf dem lokalen Systemlaufwerk. Keine benutzerdefinierten Systemd-Drop-ins, kein Swarm, Live-Restore, zusätzliche Plugins, fremde Namespaces oder automatisch entfernte Container. Die Prüfung umfasst die erkennbaren systemd-Abhängigkeiten und laufenden Tasks. Während des Wechsels keine externen Aktionen an Docker, containerd oder dem Pool. Bei fremden Nutzern ist die Migration ungeeignet.

Unter Einstellungen → Docker → Speicher analysieren einen bereiten, in NexOS registrierten Zielpool vormerken und „Umzug prüfen“ wählen. Vor dem Bestätigen die beiden logischen Größen, Verfügbarkeit und Dienstunterbrechung prüfen. Reserve mindestens 256 MiB oder zehn Prozent. Bei manuell entsperrten Pools ist Docker nach dem Boot erst nach Entsperrung und erneutem Dienststart verfügbar.

## Ablauf

1. Admin über HTTPS. Bestätigung an Ziel und erfassten Docker-Bestand binden. Vor dem Wechsel erneut abgleichen. Der Hintergrundauftrag sperrt konkurrierende NexOS-Docker- und Speicheränderungen. Die Fortschrittsanzeige meldet Phasen.
2. Docker einschließlich Socket und danach containerd anhalten. Verbliebene Unter-Mounts sperren die Kopie. Kapazität erneut prüfen. Zwei neue Legacy-Datasets nexos-engine-containerd und nexos-engine-docker anlegen. Mit rsync einschließlich Eigentümern, Hardlinks, ACLs und erweiterten Attributen kopieren und im zweiten Durchgang per Prüfsumme und Bestandsvergleich prüfen. Keine Freigabe über den Dateimanager.
3. Systemd-Mounts und Dienstabhängigkeiten exklusiv anlegen. Vor dem Dienststart Pool-GUID, Dataset-GUID und tatsächliche Mountquelle abgleichen. Die ursprünglichen Verzeichnisse bleiben unter den Mounts belegt. Bei nicht erreichbarem Ziel keinen automatischen Start auf den alten Daten zulassen.
4. Dienste und zuvor laufende Container starten. Container-IDs und Betriebszustände, Image-IDs, Volumen- und Netzwerknamen vergleichen. Bei unmittelbarem Fehler Rückkehr zu den bisherigen Verzeichnissen versuchen. Fehler der Rückkehr separat melden. Ziel-Datasets niemals automatisch löschen.

## Grenzen

Kein Wechsel zwischen zwei bereits umgezogenen Pools und keine automatische Bereinigung der Quellverzeichnisse. Eine Rückkehr während des Wechsels überträgt nach dem Start neu entstandene Daten nicht zurück. Der Vergleich prüft keine anwendungsspezifische Datenkonsistenz. Ein Stromausfall oder Prozessabbruch mitten in der Aktivierung kann manuelle Wiederherstellung erfordern. Vor produktiver Nutzung Sicherung und Wiederanlauf prüfen.

[Desktop](../screenshots/docker-ui/engine-breit.png) · [Mobil](../screenshots/docker-ui/engine-schmal.png)
