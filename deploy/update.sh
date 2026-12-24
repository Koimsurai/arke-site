#!/usr/bin/env bash
# Brings the site on this server up to date: bash deploy/update.sh
set -euo pipefail

# A function, because the first step may change this very file while it runs.
update() {
  git pull --ff-only
  VITE_RELEASE=$(git rev-parse --short HEAD)
  export VITE_RELEASE
  # Docker would make it for root.
  mkdir -p .arke-web
  docker compose build --pull
  # Waits until the site answers, and fails if it does not.
  docker compose up -d --wait

  # What only shows when everything works together: Cloudflare, nginx and the site.
  local answer header
  # An address that Cloudflare has not seen, because it still has the page from before under the other one.
  answer=$(curl -fsS -o /dev/null -D - "https://arke.page/en?update=$VITE_RELEASE")
  for header in strict-transport-security content-security-policy x-content-type-options x-frame-options \
    referrer-policy cross-origin-opener-policy cross-origin-embedder-policy; do
    grep -qi "^$header:" <<< "$answer" || { echo "https://arke.page/en answers without $header"; return 1; }
  done
  echo "arke.page is at $VITE_RELEASE. Cloudflare may show the pages from before for five more minutes."
}

cd "$(dirname "${BASH_SOURCE[0]}")/.."
update
exit
