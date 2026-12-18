#!/usr/bin/env bash
# Zips the starter code for each CSCI 381 lab into public/labs/, which Vite
# copies into the built site. Only files tracked in git are included, so
# caches, checkpoints and ignored data stay out.
#
# The schedule in src/components/csci381.json links to these as labs/<name>.zip.
#
# Usage: ./scripts/zip-labs.sh [path/to/csci-381-content]
set -euo pipefail

CONTENT="${1:-$HOME/Projects/teaching/csci-381-content}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/labs"

mkdir -p "$OUT"
rm -f "$OUT"/*.zip

for lab in "$CONTENT"/labs/*/; do
  folder="$(basename "$lab")"   # e.g. 1-descent
  name="${folder#*-}"           # e.g. descent
  git -C "$CONTENT" archive --format=zip --prefix="${name}/" \
    -o "$OUT/${name}.zip" "HEAD:labs/${folder}/starter"
  echo "$OUT/${name}.zip"
done

# Weeks that assign two labs get one zip holding both folders.
bundle() {
  local out="$1"; shift
  local tmp; tmp="$(mktemp -d)"
  for name in "$@"; do unzip -q "$OUT/${name}.zip" -d "$tmp"; done
  (cd "$tmp" && zip -qr -X "$OUT/${out}.zip" "$@")
  rm -rf "$tmp"
  echo "$OUT/${out}.zip"
}
bundle lines-logistics lines logistics
bundle colonels-basic-training colonels basic-training
