#!/usr/bin/env bash
# Puts arke.page into the nginx of this server: sudo bash deploy/nginx/setup.sh
# Needs the domain to lead here already. Can be run again after a change to arke.page.conf.
set -euo pipefail

NAME=arke.page
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
AVAILABLE=/etc/nginx/sites-available/$NAME
ENABLED=/etc/nginx/sites-enabled/$NAME
WEBROOT=/var/www/html

[ "$(id -u)" = 0 ] || { echo "Run this with sudo."; exit 1; }
curl -fsS -o /dev/null http://127.0.0.1:13590/en || { echo "The site is not running: docker compose up -d"; exit 1; }

if [ ! -e "/etc/letsencrypt/live/$NAME/fullchain.pem" ]; then
  # Ask ourselves first: Let's Encrypt only allows a few failures an hour.
  proof=$(date +%s%N)
  mkdir -p "$WEBROOT/.well-known/acme-challenge"
  echo "$proof" > "$WEBROOT/.well-known/acme-challenge/arke-check"
  for host in "$NAME" "www.$NAME"; do
    answer=$(curl -fsSL -m 15 "http://$host/.well-known/acme-challenge/arke-check" || true)
    if [ "$answer" != "$proof" ]; then
      rm -f "$WEBROOT/.well-known/acme-challenge/arke-check"
      echo "http://$host does not lead to this server yet. Check the DNS record, and that Cloudflare's"
      echo "\"Always Use HTTPS\" is off until there is a certificate."
      exit 1
    fi
  done
  rm -f "$WEBROOT/.well-known/acme-challenge/arke-check"
  certbot certonly --non-interactive --webroot -w "$WEBROOT" --cert-name "$NAME" -d "$NAME" -d "www.$NAME" \
    --deploy-hook "systemctl reload nginx"
fi

before=$(mktemp)
had=no
if [ -e "$AVAILABLE" ]; then cp "$AVAILABLE" "$before"; had=yes; fi
install -m 644 "$HERE/$NAME.conf" "$AVAILABLE"
ln -sfn "$AVAILABLE" "$ENABLED"
if ! nginx -t; then
  # Leave nginx the way it was, or the next restart takes all other sites down.
  if [ "$had" = yes ]; then install -m 644 "$before" "$AVAILABLE"; else rm -f "$ENABLED" "$AVAILABLE"; fi
  rm -f "$before"
  echo "nginx did not accept the file. Nothing was changed."
  exit 1
fi
rm -f "$before"
systemctl reload nginx
sleep 1
curl -sS -o /dev/null -w "https://$NAME -> %{http_code}\n" --resolve "$NAME:443:127.0.0.1" "https://$NAME/en"
