#!/bin/sh
# Starts the site in its container. Before that it adds the files of this build to those of earlier ones, which old pages
# still ask for (server/routes/assets), and removes what no build of the last 30 days had. The site starts in any case.
cp .output/public/assets/* "$KEPT_ASSETS"/
find "$KEPT_ASSETS" -type f \( -mtime +30 -o -name '*.gz' -o -name '*.br' \) -delete
exec node .output/server/index.mjs
