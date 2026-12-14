#!/bin/bash
# Eigener Testschlüssel pro Lauf. Keine GitHub-Secrets und kein Upload des Testarchivs.
set -euo pipefail
export GNUPGHOME
GNUPGHOME=$(mktemp -d /dev/shm/nexos-test.XXXXXXXX)
trap 'gpgconf --kill gpg-agent; rm -r -- "$GNUPGHOME"' EXIT
generate=(gpg --batch --pinentry-mode loopback --passphrase '')
"${generate[@]}" --quick-generate-key 'NexOS CI <ci@nexos.invalid>' ed25519 cert 1d
primary=$(gpg --with-colons --list-keys | awk -F: '$1 == "fpr" {print $10}')
"${generate[@]}" --quick-add-key "$primary" ed25519 sign 1d
export SIGN_KEY APT_SIGNING_SUBKEY
SIGN_KEY=$(gpg --with-colons --list-keys | awk -F: '$1 == "fpr" {last=$10} END {print last}')
APT_SIGNING_SUBKEY=$(gpg --batch --armor --export-secret-subkeys "$SIGN_KEY!")
bash packaging/repo/sign.sh
