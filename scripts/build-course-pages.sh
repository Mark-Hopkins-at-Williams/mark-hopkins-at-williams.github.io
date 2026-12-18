#!/usr/bin/env bash
# Builds the csci-134-builder, csci-270-builder and csci-381-builder projects and syncs
# their output into public/csci-134, public/csci-270 and public/csci-381, so the main
# site's `npm run build` picks them up automatically.
#
# Run this after editing csci-134-builder/src/components/csci134.json,
# csci-270-builder/src/components/csci270.json or
# csci-381-builder/src/components/csci381.json (or any other
# source changes in those projects). For csci-381 it first re-zips the lab
# starter code (csci-381-builder/scripts/zip-labs.sh).
set -euo pipefail

cd "$(dirname "$0")/.."

for course in csci-134 csci-270 csci-381; do
  builder="${course}-builder"
  echo "--- building ${builder} ---"
  if [ -x "${builder}/scripts/zip-labs.sh" ]; then
    "${builder}/scripts/zip-labs.sh" >/dev/null
  fi
  (cd "$builder" && npm install --silent && npx vite build)

  rm -rf "public/${course}"
  mkdir -p "public/${course}"
  cp -r "${builder}/dist/"* "public/${course}/"
  mkdir -p "public/${course}/images"
  cp "${builder}/images/"*.* "public/${course}/images/"
done

echo "Done. Run npm run build to include these in dist/."
