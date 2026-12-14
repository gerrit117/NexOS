# Entwicklung

## Aufbau

```text
cmd/nexos-web/        Startprogramm (HTTPS, Einrichtungscode, Zertifikat)
internal/api/         API, Anmeldung, Rechteprüfung, Protokoll, Tests
internal/auth/        Passwörter (Argon2id), Sitzungstokens, Einrichtungscode
internal/rbac/        Einzelrechte (Standard: nichts erlaubt)
internal/store/       Systemdatenbank (SQLite)
internal/sysinfo/     Systemwerte aus /proc, ohne Sonderrechte
internal/tlsutil/     Selbstsigniertes Zertifikat beim ersten Start
web/                  Weboberfläche (Svelte 5 + TypeScript), wird eingebettet
packaging/            systemd-Dienst und Debian-Paketskripte
```

## Bauen und testen (auf `nexos-dev`)

Der Code liegt im Repo auf dem Mac und wird zum Bauen auf die VM gespiegelt:

```bash
rsync -a --delete --exclude .git --exclude web/node_modules --exclude 'web/dist/*' --exclude build \
  ~/NexOS/ nexos-dev:/nexdata/work/nexos/
ssh nexos-dev 'cd /nexdata/work/nexos && make deb'
```

| Befehl | Wirkung |
|---|---|
| `make test` | `go vet` und alle Go-Tests |
| `make ui` | Oberfläche prüfen (`svelte-check`) und bauen |
| `make bin` | Oberfläche bauen und in ein einzelnes Programm einbetten |
| `make deb` | Tests, Programm und drei Debian-Pakete in `build/`: `nexos-web`, `nexos-broker` und das Metapaket `nexos` (ADR 0006) |
| `make repo SIGN_KEY=<Fingerabdruck>` | Baut aus den Paketen ein signiertes APT-Repository in `build/repo` (braucht `reprepro` und den Schlüssel im Schlüsselbund, `GNUPGHOME`). Der Suite-Name `trixie` ist vorläufig (ADR 0005). Der Schlüssel liegt nie im Repo. |

Installieren auf der VM: `sudo apt install ./build/nexos_0.2.0_all.deb ./build/nexos-web_0.2.0_amd64.deb ./build/nexos-broker_0.2.0_amd64.deb`

## APT-Quelle in der CI prüfen

Nach `make deb` prüft `bash packaging/repo/test.sh` unter Linux mit `gnupg`,
`reprepro` und `apt` die gebauten amd64-Pakete. Der Test erzeugt im Arbeitsspeicher
einen kurzlebigen Testschlüssel, übergibt nur dessen Signierunterschlüssel an
`sign.sh` und prüft `InRelease` gegen den erwarteten Fingerabdruck. Ein isolierter
APT-Client lädt alle drei Pakete ohne Installation. Systemquellen bleiben unberührt.
Für jeden Lauf ein frisches Build-Verzeichnis verwenden: `build/repo` darf noch
nicht existieren. Für einen erneuten manuellen Bau ist z. B. `make repo REPO=build/repo-2 SIGN_KEY=<Fingerabdruck>` möglich.

### Echte Signatur vorbereiten (keine Veröffentlichung)

1. GitHub-Umgebung `apt-signing` mit verpflichtenden Prüfern und genau einer
   Branch-Regel für `main` einrichten. Bei fehlender Regel oder fehlendem Lesezugriff
   auf die Regeln scheitert der Vorabtest. Für private Repos unterstützen Free,
   Pro und Team keine verpflichtenden Prüfer ([GitHub-Dokumentation](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)).
2. Nur in dieser Umgebung `APT_SIGNING_FINGERPRINT` als Variable (40-stelliger
   Fingerabdruck des Unterschlüssels in Großbuchstaben) und `APT_SIGNING_SUBKEY`
   als Secret (ASCII-Export nur des Signierunterschlüssels, mit Ablaufdatum nach
   höchstens 366 Tagen ab Erstellung und ohne Passphrase für
   den automatischen Lauf) hinterlegen. Der private Hauptschlüssel bleibt offline.
3. Workflow `CI` manuell auf `main` mit `sign` starten. Nach bestandenem Test
   und Freigabe lädt ein eigener Job `nexos-debs` aus demselben Lauf, prüft die
   Prüfsummen und signiert ohne erneuten Build. Das Ergebnis `nexos-apt-trixie-amd64`
   enthält nur `dists/` und `pool/`. Kein Pages-Deployment und keine Archivierung
   älterer Paketstände in diesem Schritt.

## Oberfläche im Browser prüfen

Das selbstsignierte Zertifikat wird vom eingebauten Browser abgelehnt, und das bleibt auch so. Zur Prüfung dient die Vite-Vorschau, die dieselbe Sicherheitsrichtlinie sendet und `/api` an eine Testinstanz weiterleitet:

```bash
# auf nexos-dev: Testinstanz mit eigenem Datenordner, getrennt vom echten Dienst
nexos-web --listen 127.0.0.1:18443 --state-dir /tmp/nexos-demo &
cd web && NEXOS_API=https://127.0.0.1:18443 npx vite preview --port 4173
# auf dem Mac: Tunnel, dann http://localhost:4173 öffnen
ssh -N -L 4173:127.0.0.1:4173 nexos-dev
```

Danach die Testinstanz beenden und `/tmp/nexos-demo` löschen.

## Ersteinrichtung

Beim ersten Start legt `nexos-web` einen Einrichtungscode an. Nur wer Zugriff auf den Server hat, kann ihn lesen:

```bash
ssh nexos-dev 'sudo cat /var/lib/nexos/setup-code'
```

Mit dem Code wird in der Weboberfläche der erste Admin angelegt. Danach wird der Code gelöscht und die Einrichtung ist gesperrt.
