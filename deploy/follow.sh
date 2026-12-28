#!/usr/bin/env bash
# Follows the releases of Arke. When there is a new one, it lets GitHub test and build everything
# (.github/workflows/arke.yml), and an hour later it puts the result online. Cron runs it every hour on the server, where
# gh has to be signed in:
#   17 * * * * bash ~/Server/arke-site/deploy/follow.sh
# Other changes of the site wait for the next release of Arke, or for deploy/update.sh. After three failures in a row it
# opens an issue and waits for the next change on main.
set -euo pipefail

repo=Koimsurai/arke-site
work=${XDG_CACHE_HOME:-$HOME/.cache}/arke-site
step='start' key=''

failed() {
  local tries=1
  echo "It failed at: $step"
  [ "$(sed -n 1p "$work/failed" 2> /dev/null)" != "$key" ] || tries=$(($(sed -n 2p "$work/failed") + 1))
  printf '%s\n%s\n' "$key" "$tries" > "$work/failed"
  cp "$work/log" "$work/log.failed"
  if [ "$tries" = 3 ]; then
    gh issue create -R "$repo" --assignee "${repo%/*}" --title "The server cannot put the site online" \
      --body "\`deploy/follow.sh\` failed three times at: $step. Visitors still have what worked before. The whole story is in \`$work/log.failed\` on the server. It tries again after the next change on main."
  fi
}

# The version of Arke that a commit of the site describes.
version() {
  git show "$1:src/lib/release.ts" | awk -F "'" '/^export const RELEASE/ { print $2 }'
}

# Lets GitHub work when the site ($1 is its version of Arke) or the Arke for browsers is behind the latest release. From
# here, because the schedules of GitHub itself may not start for hours.
start() {
  local tag
  tag=$(gh api repos/Koimsurai/Arke/releases/latest --jq .tag_name) || return 1
  if [ "$tag" != "v$1" ] || ! gh release view "arke-$tag" -R "$repo" > /dev/null; then
    echo "GitHub gets to work on Arke $tag."
    gh workflow run arke.yml -R "$repo" --ref main
  fi
}

follow() {
  local out=$PWD/.arke-web now wanted name answer
  mkdir -p "$work" "$out"
  # One at a time.
  exec 9> "$work/lock"
  flock -n 9 || return 0

  now=$(cat "$out/now" 2> /dev/null || true)
  # Builds that were replaced more than a day ago. Until then, a page that is open may still need them.
  [ -z "$now" ] || find "$out" -mindepth 1 -maxdepth 1 -type d -mtime +0 ! -name "$now" -exec rm -r {} +

  exec > "$work/log" 2>&1
  date
  git fetch -q origin main
  key=$(git rev-parse origin/main)
  wanted=$(version origin/main)
  # Even after three failures here, because a new release may be what helps.
  start "$wanted" || echo 'GitHub could not be asked; the next hour tries again.'

  [ "$(tr '\n' ' ' 2> /dev/null < "$work/failed")" != "$key 3 " ] || return 0
  trap '[ $? = 0 ] || failed' EXIT
  [[ $wanted =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "'$wanted' is not a version"; return 1; }
  # A file, because update.sh gets the new commit before it can fail.
  [ "$(version HEAD)" = "$wanted" ] || touch "$work/behind"
  if [ -e "$work/behind" ]; then
    step='putting the site online'
    docker tag arke-site arke-site:before
    if ! bash deploy/update.sh; then
      docker tag arke-site:before arke-site
      docker compose up -d --wait --no-build
      return 1
    fi
    rm "$work/behind"
  fi

  if [ "$(cat "$out/$now/version" 2> /dev/null)" != "v$wanted" ]; then
    step='getting Arke for browsers'
    answer=$(curl -sSL -m 600 -o "$work/arke-web.tar.gz" -w '%{http_code}' \
      "https://github.com/$repo/releases/download/arke-v$wanted/arke-web.tar.gz")
    if [ "$answer" = 404 ]; then
      echo "There is no Arke $wanted for browsers (yet), so the first screen keeps the one it has."
    elif [ "$answer" != 200 ]; then
      echo "GitHub answers $answer"
      return 1
    else
      rm -rf "$work/web"
      mkdir "$work/web"
      tar -xzf "$work/arke-web.tar.gz" --no-same-owner -C "$work/web"
      name=$(cat "$work/web/now")
      [[ $name =~ ^[0-9a-f]{12}$ ]] || { echo "'$name' is not a build"; return 1; }
      [ -s "$work/web/$name/arke_web_bg.wasm" ] || { echo 'There is no Arke in it'; return 1; }
      rm -rf "${out:?}/$name"
      cp -R "$work/web/$name" "$out/$name"
      echo "$name" > "$out/now"
      # The day it is kept for begins now.
      [ -z "$now" ] || [ "$now" = "$name" ] || touch "$out/$now"
      echo "The first screen has Arke $wanted."
    fi
  fi

  rm -f "$work/failed"
}

cd "$(dirname "${BASH_SOURCE[0]}")/.."
# In one line with exit, because an update may change this very file while it runs.
follow; exit
