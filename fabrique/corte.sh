#!/usr/bin/env bash
# Refait les deux petits morceaux de vraies données, autour de Corte, qui servent aux tests et aux essais techniques.
# Il faut Internet et l'outil pmtiles (https://github.com/protomaps/go-pmtiles/releases, version 1.31.2).
#
#   fabrique/corte.sh
set -euo pipefail
cd "$(dirname "$0")"

# Les données d'itinéraire : le coin du carré E9_N42 qui contient la ville.
python3 decoupe_rd5.py E9_N42 --zone 9.12,42.28,9.18,42.32 --vers corte

# La carte : les 16 tuiles du centre, au zoom 15, tirées de la dernière carte du monde de Protomaps.
fabrication=$(curl -sSf https://build-metadata.protomaps.dev/builds.json | python3 -Ic 'import json, sys; print(max(b["key"] for b in json.load(sys.stdin)))')
pmtiles extract "https://build.protomaps.com/$fabrication" corte/corte.pmtiles --bbox=9.135,42.290,9.165,42.315 --minzoom=15 --maxzoom=15
echo "Carte tirée de $fabrication"
