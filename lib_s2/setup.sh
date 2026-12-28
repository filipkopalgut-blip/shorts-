#!/bin/bash
# setup.sh <video_dir> : fills the work dir (default /home/user/work/s2) with engine + that video's scene
set -e
L="$(cd "$(dirname "$0")" && pwd)"; V="$(realpath "$1")"; W="${WORK:-/home/user/work/s2}"
mkdir -p "$W"; cd "$W"; cp "$L"/{engine.js,char.js,kit.js,props.js,index.html,render.cjs,fetch.py,sheet.sh,package.json} .
cp "$V"/{scene.js,words.json,hl.txt} .
D=/home/user/work/s2; if [ "$W" != "$D" ] && [ -d "$D/assets" ]; then ln -sfn "$D/assets" assets; ln -sfn "$D/node_modules" node_modules; fi   # a second work dir shares the big folders
[ -d node_modules/three ] || npm i --silent
python3 fetch.py | grep -v '^ok' || true
echo "ready: $W"
