#!/bin/bash
# setup.sh <video_dir> : fills the work dir (default /home/user/work/s2) with engine + that video's scene
set -e
L="$(cd "$(dirname "$0")" && pwd)"; V="$(realpath "$1")"; W="${WORK:-/home/user/work/s2}"
mkdir -p "$W"; cd "$W"; cp "$L"/{engine.js,char.js,index.html,render.cjs,fetch.py,sheet.sh,package.json} .
cp "$V"/{scene.js,words.json,hl.txt} .
[ -d node_modules/three ] || npm i --silent
python3 fetch.py | grep -v '^ok' || true
echo "ready: $W"
