#!/bin/bash
set -euo pipefail
[[ ${SIGN_KEY:-} =~ ^[A-F0-9]{40}$ ]] || { echo 'Signierfingerabdruck fehlt oder ungültig' >&2; exit 1; }
[[ -n ${APT_SIGNING_SUBKEY:-} ]] || exit 1
export -n APT_SIGNING_SUBKEY
export GNUPGHOME
GNUPGHOME=$(mktemp -d /dev/shm/nexos-sign.XXXXXXXX)
trap 'gpgconf --kill gpg-agent; rm -r -- "$GNUPGHOME"' EXIT
printf '%s\n' "$APT_SIGNING_SUBKEY" | gpg --batch --quiet --import
unset APT_SIGNING_SUBKEY
# Ausschließlich ein verfügbarer Signierunterschlüssel, kein privater Hauptschlüssel.
gpg --batch --with-colons --list-secret-keys | awk -F: -v expected="$SIGN_KEY" -v now="$(date +%s)" '
    $1 == "sec" { primary++; if ($15 != "#") bad=1 }
    $1 == "ssb" && $15 == "+" { subkeys++; signing=($12 ~ /s/ && $7+0 > now && $7-$6 <= 366*86400) }
    $1 == "fpr" { if (signing && $10 == expected) found=1; signing=0 }
    END { exit !(primary == 1 && subkeys == 1 && found && !bad) }'
make repo-from-debs SIGN_KEY="$SIGN_KEY"
bash packaging/repo/check.sh build/repo "$SIGN_KEY"
