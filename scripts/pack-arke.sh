#!/usr/bin/env bash
# Puts a build of Arke for browsers into the folder the site reads (ARKE_WEB, or .arke-web):
#   bash scripts/pack-arke.sh <the output of Arke's web/Dockerfile> <tag> <folder>
set -euo pipefail

new=${1:?which build?} tag=${2:?which release?} folder=${3:?where to?}

# Browsers keep the files for good, so every build has a folder of its own.
name=$(cat "$new"/*.js "$new/arke_web_bg.wasm" | sha256sum | cut -c 1-12)
mkdir -p "$folder"
rm -rf "${folder:?}/$name"
cp -R "$new" "$folder/$name"
echo "$tag" > "$folder/$name/version"
chmod -R a+rX "$folder/$name"
echo "$name" > "$folder/now"
echo "$tag is in $folder/$name"
