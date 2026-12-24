#!/usr/bin/env bash
# Builds Arke for the first screen: bash arke-web/build.sh ../Arke
# The first argument is a checkout or a copy of Arke, the second one where the result goes (.arke-web).
set -euo pipefail

# What arke.patch is made for, and the version it has.
commit=eca65695
version=0.15.0

arke=${1:?where is Arke?}
here=$(dirname "${BASH_SOURCE[0]}")
out=${2:-$here/../.arke-web}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

if [ -e "$arke/.git" ]; then
  mkdir "$work/arke"
  git -C "$arke" archive "$commit" | tar -x -C "$work/arke"
  arke=$work/arke
fi
docker build --build-context "arke=$arke" --build-arg "VERSION=$version" --output "$work/out" "$here"

# Browsers keep the files for good, so every build has a folder of its own.
name=$(cat "$work"/out/*.js "$work/out/arke_web_bg.wasm" | sha256sum | cut -c1-12)
mkdir -p "$out"
rm -rf "${out:?}/$name"
cp -r "$work/out" "$out/$name"
chmod -R a+rX "$out"
echo "$name" > "$out/now"
echo "$out/$name is what the site shows now. Folders of earlier builds can go after a day."
