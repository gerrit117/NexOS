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
