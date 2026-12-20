#!/bin/bash
# Isolierter APT-Client: weder Systemquellen noch installierte Pakete verändern.
set -euo pipefail
repo=$(realpath "$1")
fingerprint=$2
client=$(mktemp -d)
trap 'rm -r -- "$client"' EXIT
cd "$client"
mkdir -p lists/partial cache/archives/partial sources.list.d
touch status
gpg --batch --export-options export-minimal --export "$fingerprint" > archive.gpg
test -s archive.gpg
gpgv --keyring "$client/archive.gpg" --status-fd 1 "$repo/dists/trixie/InRelease" > verification
grep -Fq "[GNUPG:] VALIDSIG $fingerprint " verification
printf 'deb [signed-by=%s/archive.gpg] file:%s trixie main\n' "$client" "$repo" > test.list
opts=(-o Dir::Etc::sourcelist="$client/test.list" -o Dir::Etc::sourceparts="$client/sources.list.d"
      -o Dir::State::lists="$client/lists" -o Dir::State::status="$client/status"
      -o Dir::Cache="$client/cache" -o APT::Update::Error-Mode=any)
apt-get "${opts[@]}" update
apt-get "${opts[@]}" download nexos nexos-web nexos-broker nexos-plugin-docker
for deb in nexos_*.deb nexos-web_*.deb nexos-broker_*.deb nexos-plugin-docker_*.deb; do
    dpkg-deb --info "$deb" >/dev/null
done
