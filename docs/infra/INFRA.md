# NexOS – Infrastruktur & Test-VM

**Stand:** 13. Dezember 2026 · Phase 0 (Testumgebung)
**Zweck:** Dokumentation der Testumgebung für NexOS. Ersetzt nicht den Masterplan, sondern hält den tatsächlichen Zustand der Umgebung fest.

---

## 1. Zugang (keine Passwörter nötig)

Der Zugang erfolgt ausschließlich über einen SSH-Key. Passwörter werden weder benötigt noch gespeichert.

| | |
|---|---|
| Client-Key | `~/.ssh/unraid_melo` (auf dem Mac) |
| SSH-Alias | `ssh unraid` → `root@192.168.1.3` |
| Auth | Public-Key, `BatchMode` funktioniert |

> **Regel:** Keine Zugangsdaten in diesem Repository. Secrets gehören nach `~/.config/nexos/secrets.env` (Modus `600`), nicht in Git.

---

## 2. Host „Tower" (verifiziert am 13.12.2026)

| Merkmal | Wert |
|---|---|
| OS | Unraid 6.18.58, Kernel 6.18.58-Unraid |
| CPU | Intel Xeon E-2146G, 12 Threads (6C/12T) |
| RAM | 62 GB gesamt, ~29 GB verfügbar |
| Virtualisierung | libvirt 12.2.0 / QEMU 12.2.0, `/dev/kvm` vorhanden |
| Netzwerk | `br0` (bond0 aus eth0+eth1), `192.168.1.3/24`, GW `192.168.1.1`, DNS `192.168.1.5` |
| Storage | **Nur ZFS.** Pool `daten` (7× 10,9 TB, LUKS-verschlüsselt, 36 TB belegt / 27 TB frei) auf `/mnt/daten`. Zusätzlich NVMe `cache` (btrfs, 1,9 TB, 772 GB frei) für Shares, Docker und VMs. |
| Array | **Kein Unraid-Array.** `mdNumDisks=0`; die Datenträger gehören zum ZFS-Pool, nicht zum md-Array. |
| Shares | 9 von 10 auf `shareUseCache="only"` (nur NVMe). `domains` war als einziges auf `no` → Schreibfehler `No space left on device`. **Behoben am 13.12.:** jetzt `only`. |
| VMs | `Windows 11` (aus), `NexOS-Dev` (Phase 0) |

> **Wichtig für alle Agenten:** Da kein md-Array existiert, funktionieren Shares nur auf dem Cache-Pool (`shareUseCache="only"`). Jeder Share mit `no` oder `yes` schlägt beim Schreiben fehl. Vor Arbeiten an Shares immer `shareUseCache` prüfen und einen Schreibtest machen.

**Belegte IPs im LAN (Scan):** .1 .3 .5 .21 .22 .26 .33 .35 .37 .46 .51 .54 .55 .57 .62 .71 .72 .73 .78 .90 .93 .99 .102 .103 .118 .128 .130 .132 .135 .171 .173 .184 .188 .192 .200 .202

---

## 3. Geplante Test-VM

| Merkmal | Festgelegt |
|---|---|
| Name | `NexOS-Dev` |
| Rolle | Debian-13-Minimal-Testhost für Phase 0/1: SSH, Git, Docker, Test-Datenlaufwerk, Agenten remote erreichbar |
| vCPU | 4 (kein Pinning → keine Kollision mit der Windows-VM) |
| RAM | 8 GB |
| Disk | 60 GB `raw` System (`vdisk1.img`) + 200 GB Struktur-Testdisk (`vdisk2.img`), beide auf NVMe (`/mnt/user/domains/NexOS-Dev/`) |
| ISO | `debian-13.8.0-amd64-netinst.iso` (SHA256 `3770c7a5…57931e`) |
| Netzwerk | `br0`, **192.168.1.210/24**, GW `192.168.1.1`, DNS `192.168.1.5` |
| Firmware | BIOS/SeaBIOS (schlicht, kein Secure Boot für Phase 0) |
| Autostart | aus (manuell starten) |
| Zustand | **läuft** – installiert und eingerichtet am 13.12.2026 |

### Installierter Stand (verifiziert)

| | |
|---|---|
| OS | Debian GNU/Linux 13.8 (trixie), Kernel 6.12.121+deb13-amd64 |
| Oberfläche | **Headless.** 0 GUI-Pakete, kein Xorg/Wayland, kein Display-Manager. Default-Target `multi-user.target` |
| Umfang | 443 Pakete, 14 laufende Dienste, 439 MB RAM im Leerlauf |
| Paketverwaltung | `apt 3.0.4`, `dpkg 1.22.22` – vollwertiger APT-Host, keine Appliance |
| Werkzeuge | git, curl, wget, vim, nano, htop, jq, rsync, tmux, python3, gcc, make, sudo (`ufw` liegt in `/usr/sbin`, nicht im Nutzer-PATH) |
| Zugang | `ssh nexos-dev` (Alias in `~/.ssh/config`), Key `~/.ssh/nexos_dev` |
| Anmeldung | Nur Public-Key. `PasswordAuthentication no`, `PermitRootLogin prohibit-password` |
| sudo | `nexos` mit `NOPASSWD` (`/etc/sudoers.d/nexos`) |
| Docker | 29.10.2 + Compose v5.8.1, `nexos` in Gruppe `docker`, `hello-world` getestet |
| ZFS | 2.3.9 Userland **und** Kernelmodul (DKMS gegen `linux-headers-amd64`) |
| Testpool | `nexdata` auf `/dev/vdb`, 193 GB, `compression=lz4` |
| Datasets | `nexdata/work`, `nexdata/agents` (beide `nexos:nexos`) |
| Firewall | ufw aktiv, eingehend nur SSH aus `192.168.1.0/24` |
| Updates | `unattended-upgrades` + apt-daily-Timer aktiv |
| Zeit | Europe/Berlin, NTP synchron |
| APT-Quellen | `main contrib non-free-firmware` (contrib nötig für ZFS) |

### Ab Phase 1 ergänzt (13.12.2026)

| | |
|---|---|
| Build-Werkzeuge (nur Entwicklung) | `golang-go` (startet Go 1.26 automatisch), `nodejs` 20, `npm` |
| NexOS-Dienst | Paket `nexos-web` 0.1.0, Dienst `nexos-web.service`, läuft als Benutzer `nexos-web` (kein root) |
| Daten | `/var/lib/nexos/` (Datenbank, Zertifikat, Einrichtungscode) |
| Erreichbar | `https://192.168.1.210:8443` (selbstsigniertes Zertifikat, Browser-Warnung ist erwartet) |
| Firewall | zusätzlich 8443/tcp nur aus `192.168.1.0/24` |
| Absicherung | `systemd-analyze security nexos-web` → **1,3** (Skala 0–10, niedriger ist besser) |
| Projektkopie | `/nexdata/work/nexos` (per `rsync` vom Mac, siehe `docs/ENTWICKLUNG.md`) |

### Rücksetzpunkte

| Typ | Ort / Befehl |
|---|---|
| VM-Image | `/mnt/cache/domains/NexOS-Dev/baseline-phase0.qcow2` (1,5 GB komprimiert) |
| ZFS-Snapshot | `nexdata@phase0-baseline` |

Wiederherstellung des Systemimages:

```bash
ssh unraid "virsh destroy NexOS-Dev; cd /mnt/cache/domains/NexOS-Dev && \
  qemu-img convert -f qcow2 -O raw baseline-phase0.qcow2 vdisk1.img && \
  virsh start NexOS-Dev"
```

### Warum diese Werte
- **Kein CPU-Pinning:** Die Windows-VM belegt im laufenden Betrieb alle Threads. Ohne Pinning kann der Scheduler frei verteilen; bei Bedarf lässt sich später sauber pinnen.
- **8 GB:** ~29 GB sind aktuell frei; genug für Debian minimal, Docker, zwei bis drei Agenten und ZFS-Tests.
- **NVMe statt Array:** VM-Disks auf dem Array sind langsam und halten die Parity wach. `domains` liegt bereits auf `cache`.
- **Eigene LAN-IP statt NAT:** Der Gast soll vom Mac, von anderen Geräten und später von Agenten direkt erreichbar sein, ohne Portforwarding.
- **.210 statt .220:** `.220` ist im DHCP-Bereich der FritzBox reserviert. `205–215` wurden gescannt, alle frei; `.210` liegt unterhalb des DHCP-Bereichs.

### Spielraum nach oben
vCPU und RAM lassen sich im ausgeschalteten Zustand jederzeit erhöhen, die Disk per `qemu-img resize` wachsen. Kleiner starten ist also unproblematisch – ein Neuaufsetzen ist nur bei der Disk-Größe zu vermeiden, wenn das Dateisystem schon liegt.

---

## 4. Mehrere Agenten parallel

**Ja – das ist ausdrücklich vorgesehen.** Mehrere Agenten laufen gleichzeitig, ohne sich gegenseitig zu überschreiben. Drei Ebenen:

| Ebene | Wie | Grenze |
|---|---|---|
| Orchestrierung | Ein Hauptagent startet parallele Subagenten für Analyse, Recherche, Review | praktisch unbegrenzt (nur Kontext/API-Kosten) |
| Coding-Agenten auf der VM | Mehrere Instanzen von OpenCode / Codex / Claude Code, je ein eigener Git-Worktree und Branch | CPU + RAM beim Bauen und Testen |
| Laufende Langzeit-Jobs | Persistente Sessions, auch wenn kein Client verbunden ist | Serverressourcen |

**Wichtig für die Dimensionierung:** Ein Agent im Leerlauf kostet fast nichts – die Inferenz läuft beim Modellanbieter. Teuer wird es nur, wenn ein Agent baut, Tests startet oder Container hochzieht.

| Ausstattung | Praktisch gleichzeitig möglich |
|---|---|
| 2 vCPU / 4 GB | 1 Agent baut, 1 Agent analysiert; Builds dahinter seriell |
| **4 vCPU / 8 GB** | 2–3 Agenten, davon 1–2 gleichzeitig am Bauen |
| 6 vCPU / 12 GB | 4–5 Agenten, auch parallele Testläufe |

Regeln, die das Parallelisieren erst sicher machen:

- **Ein Worktree pro Agent**, nie zwei Agenten im selben Arbeitsverzeichnis.
- **Getrennte Branches**, Merge ausschließlich über Pull Request.
- **Kein gemeinsamer Port** für Testserver – jeder Agent bekommt einen eigenen Portbereich.
- **Gemeinsame Datenbank** nur lesend oder mit eigener Instanz pro Agent, sonst Testdaten-Kollisionen.

## 5. Ablauf der Anlage (abgeschlossen)

| # | Schritt | Status |
|---|---|---|
| 1 | Debian-13.8-Netinst-ISO nach `/mnt/user/isos`, SHA256 `3770c7a5…57931e` geprüft | ✅ |
| 2 | `vdisk1.img` 60 GB + `vdisk2.img` 200 GB, raw/sparse | ✅ |
| 3 | Domain-XML erzeugt, `virsh define` | ✅ |
| 4 | Unbeaufsichtigte Installation per Preseed | ✅ |
| 5 | SSH-Key hinterlegt, statische IP `192.168.1.210` | ✅ |
| 6 | Basis-Setup: git, curl, docker, ufw, ZFS, unattended-upgrades, Zeitsync | ✅ |
| 7 | ZFS-Testpool `nexdata` auf `vdb`, Datasets `work` + `agents` | ✅ |
| 8 | Baseline-Image und ZFS-Snapshot angelegt, Neustart verifiziert | ✅ |

**Nicht angefasst:** produktives Unraid-System, bestehende Shares, Windows-VM.

### Stolpersteine (für Wiederholungen dokumentiert)

| Problem | Ursache | Lösung |
|---|---|---|
| `virsh define` schlug fehl | `<boot dev>` und `<boot order>` gleichzeitig gesetzt | Nur eine der beiden Varianten verwenden |
| Boot fror bei 3 s ein | `console=ttyS0` ohne Leser auf der PTY → `printk` blockiert | `console=tty0` verwenden, Fortschritt per `virsh screenshot` |
| „installation media couldn't be mounted“ | Direct-Kernel-Boot liefert kein Installationsmedium | ISO zusätzlich als SATA-CD-ROM einhängen |
| Installer startete nach Abschluss erneut | Reboot lud wieder Kernel+Initrd statt der Platte | `d-i debian-installer/exit/halt boolean true`, danach XML auf Plattenboot umbauen |
| SSH-Key wurde nicht akzeptiert | Im `late_command` fehlte `in-target` → Key landete in der Installer-Ramdisk | Key per `losetup -P` + Mount direkt ins Image geschrieben |
| `zfsutils-linux` nicht installierbar | `contrib` fehlte in den APT-Quellen | `contrib` ergänzen |
| `modprobe zfs` schlug fehl | Nur Userland installiert, kein Kernelmodul | `zfs-dkms` + `linux-headers-amd64` nachinstallieren |
| Default-Target war `graphical.target` | Rest der Debian-Standardauswahl, ohne Wirkung mangels Display-Manager | `systemctl set-default multi-user.target` |

---

## 6. Offene Entscheidungen

- [x] Name der VM: `NexOS-Dev`
- [x] IP: `192.168.1.210` (205–215 gescannt, alle frei; `.220` ist DHCP)
- [x] ISO geladen und SHA256 verifiziert
- [x] RAM/vCPU: 4 / 8 GB
- [x] Installation: unbeaufsichtigt (Preseed)
- [x] Zweite Disk: 200 GB „Struktur-Testdisk" (ZFS-/Backup-/Medienlogik, keine Hardware-Fehltests)
- [x] Kein Tailscale im Gast; WireGuard über den Host-Tunnel (Phase 0)
- [x] DDNS: eigener Test-Record, über die UI konfigurierbar (Phase 5d)
- [ ] DNS-Anbieter für den DDNS-Adapter festlegen
- [ ] Tailscale im Gast endgültig aus? (Host nutzt es bereits)

---

## 7. Risiken / Hinweise

- **RAM:** 12 GB sind bei 62 GB Gesamtspeicher unkritisch, solange die Windows-VM aus bleibt.
- **br0:** Der Gast hängt im selben L2 wie der Host. Firewall im Gast ist Pflicht, bevor Dienste laufen.
- **Kein Pinning:** Bei parallelem Betrieb beider VMs teilen sich diese die CPU. Für Lasttests später anpassen.
- **ISO-Quelle:** Nur von `debian.org` bzw. einem Spiegel beziehen und die Prüfsumme verifizieren.

---

## 8. FRITZ!Box (Testgerät)

| | |
|---|---|
| Gerät | FRITZ!Box 5530 Fiber, FRITZ!OS 257.08.25, `192.168.1.1` |
| Schnittstelle | TR-064 per TLS auf Port `49443` (Zertifikat wird per Fingerabdruck gemerkt) |
| Testbenutzer | `nexos` (am 14.12.2026 in der FRITZ!Box angelegt) |
| Passwort | **nicht im Repository.** Liegt in `~/.config/nexos/secrets.env` als `FRITZBOX_NEXOS_PASSWORD` (Benutzername: `FRITZBOX_NEXOS_USER`), Modus 600 |

**Umgang mit dem Testbenutzer:** nur lesende Abfragen (`Get*`). Einmal-Programme laufen auf `nexos-dev` und werden nicht eingecheckt. Das Passwort wird per stdin übertragen (nie in einer Befehlszeile) und danach gelöscht. Das Passwort wurde im Chat genannt; wer den Verlauf teilt, sollte es in der FRITZ!Box ändern und `secrets.env` anpassen.

### Gemessene Eigenheiten der 5530 Fiber (14.12.2026)

Die Dienstbeschreibung der Box (`*SCPD.xml`) und das tatsächliche Verhalten weichen mehrfach voneinander ab. Deshalb gilt: **erst am echten Wert prüfen, dann codieren.**

| Befund | Beleg |
|---|---|
| `GetAddonInfos` gibt es nicht (UPnP 401 „Invalid Action“), auch nicht mit dem Benutzer `nexos`. Es liegt an der Box, nicht an Rechten | `wancommonifconfigSCPD.xml` und Aufruf mit beiden Benutzern |
| `GetTotalBytesSent/Received` liefern **64-Bit-Werte** (z. B. 339340294638), obwohl die Beschreibung `ui4` (32 Bit) nennt | Log und Direktabfrage. Der erste Ersatz mit 32-Bit-Lesen scheiterte deshalb in #19 |
| `X_AVM-DE_GetOnlineMonitor`: Werte in **Byte/s**, alle **5 s** ein neuer Wert, **neuester zuerst**, 20 Einträge | Messung mit 1,4 GB Last: Summe der neuen Werte × 5 s = 1,4922 Mrd. Byte, Zähler-Delta = 1,4923 Mrd. Byte |
| `NewUpstreamMaxBitRate` / `NewDownstreamMaxBitRate` und `Layer1*MaxBitRate` kommen in **kbit/s** (905660 bei 905-Mbit/s-Leitung), obwohl das Feld „BitRate“ heißt | Direktabfrage `GetInfo`; im Dashboard behoben (zeigt „905,7 Mbit/s“), gilt nur für `X_AVM-DE_Fiber`, für andere Zugangsarten ungeprüft |
| Zähler können kurz hinterherhinken (Werte ändern sich nicht bei jeder Abfrage) | zwei Abfragen im Abstand von 2 s lieferten denselben Stand |

## Docker-Dienststeuerung auf nexos-dev

Docker CE verwendet auf dieser VM `docker.service` mit `-H fd://` und `docker.socket`.
Beide Units zusammen stoppen, sonst kann eine Leseabfrage die Engine erneut starten.
Der Autostart ist davon unabhängig. Die aktuelle Einstellung beider Units lässt sich
mit `systemctl is-enabled docker.service docker.socket` prüfen.

Beim ersten Test des Autostarts mit dockerui5 rief `systemctl disable` zusätzlich
`systemd-sysv-install` und `update-rc.d` auf. Das scheiterte am schreibgeschützten
Dateisystem des Brokers. Ab dockerui6 nutzt der Broker für die beiden nativen
Units direkt die systemd-Methoden `EnableUnitFiles` bzw. `DisableUnitFiles` und
`Reload` über `/usr/bin/busctl`. Der Schreibschutz bleibt aktiv. Die Anwendung
ändert keine SysV-Startskripte. Die Steuerung setzt beide nativen Units voraus.

### Setgid beim Docker-Umzug · 28.12.2026

Beim Kopieren von containerd mit rsync und eingeschränkten systemd-Rechten konnte die Kopie ohne Fehlermeldung Setgid-Bits verlieren. Der zweite Durchgang mit Prüfsummen und Metadatenvergleich hat das erkannt. CAP_FSETID im Speicherbroker erhalten und beim Praxistest die CapabilityBoundingSet der Unit übernehmen. Während eines direkten Helfertests ohne Broker-Sperre kann nexos-resume kurzzeitig auf das abgeschaltete Docker treffen. Den folgenden Timerlauf kontrollieren.
