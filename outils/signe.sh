#!/usr/bin/env bash
# Signe l'APK et l'AAB d'un dossier, puis vérifie que leurs deux signatures sont celle de VeloGo, notée dans CLAUDE.md.
# Lancé par la machine « Signature » de GitHub, qui donne la clé (CLE, en base 64) et son mot de passe (MOT_DE_PASSE).
#
#   outils/signe.sh dossier
set -euo pipefail
export LC_ALL=C

racine=$(cd "$(dirname "$0")/.." && pwd)
cd "$1"
apk=$(ls ./*.apk) aab=$(ls ./*.aab)
apksigner=$(find "$ANDROID_HOME/build-tools" -name apksigner | sort -V | tail -1)

# La clé reste en mémoire vive, et disparaît à la fin même si une étape échoue. Le mot de passe ne va que dans l'environnement.
umask 077
coffre=$(mktemp -d -p /dev/shm)
trap 'rm -rf "$coffre"' EXIT
printf %s "$CLE" | base64 -d > "$coffre/cle.p12"

"$apksigner" sign --ks "$coffre/cle.p12" --ks-type PKCS12 --ks-key-alias velogo --ks-pass env:MOT_DE_PASSE \
    --v4-signing-enabled false "$apk"
jarsigner -keystore "$coffre/cle.p12" -storetype PKCS12 -storepass:env MOT_DE_PASSE \
    -sigalg SHA256withRSA -digestalg SHA-256 "$aab" velogo > "$coffre/journal" || { cat "$coffre/journal"; exit 1; }

"$apksigner" verify "$apk"
jarsigner -verify "$aab" | grep -q '^jar verified'

empreintes() { tr -d ': ' | tr a-f A-F | sort -u; }
attendue=$({ grep -oE '\b([0-9A-F]{2}:){31}[0-9A-F]{2}\b' "$racine/CLAUDE.md" || true; } | empreintes)
# Selon sa version, apksigner écrit « Signer #1 certificate… » ou « V3.0 Signer: certificate… ».
de_l_apk=$("$apksigner" verify --print-certs "$apk" | sed -n 's/^.*certificate SHA-256 digest: //p' | empreintes)
de_l_aab=$(keytool -printcert -jarfile "$aab" | sed -n 's/^.*SHA256: //p' | empreintes)
echo "Empreinte attendue : $attendue"
echo "Celle de l'APK      : $de_l_apk"
echo "Celle de l'AAB      : $de_l_aab"
if [ -z "$attendue" ] || [ "$de_l_apk" != "$attendue" ] || [ "$de_l_aab" != "$attendue" ]; then
    echo "::error::La signature n'est pas celle de VeloGo, notée dans CLAUDE.md."
    exit 1
fi
echo "Les deux fichiers portent la signature de VeloGo."
