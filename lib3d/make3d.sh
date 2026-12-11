#!/bin/bash
# usage: make3d.sh <video_dir> <output_name>   (3D pipeline: three.js render -> post -> ffmpeg)
set -e
L3="$(cd "$(dirname "$0")" && pwd)"; L="$L3/../lib"
OUT="$(realpath -m "${OUT:-out}")"
cd "$1"
export PYTHONPATH=$L
python3 $L/audio_engine.py
ffmpeg -hide_banner -y -i mix_raw.wav -af "volume=${GAIN:-6.8}dB,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=192000,alimiter=limit=0.76:attack=0.5:release=20:level=false,aresample=48000" mix_final.wav 2>/dev/null
rm -rf frames raw; node $L3/render.js . ${WORKERS:-3} > render.log 2>&1
python3 $L3/post.py >> render.log 2>&1
mkdir -p "$OUT"; F="$OUT/$2.mp4"
ffmpeg -hide_banner -y -framerate 30 -i frames/f%05d.png -i mix_final.wav -vf "eq=gamma=${GAMMA:-1.08}" -c:v libx264 -preset slow -crf 21 -maxrate 11M -bufsize 22M -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -shortest "$F" 2>&1 | tail -1
ffmpeg -hide_banner -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E "I:|LRA:|Peak:"
python3 - "$F" <<'PY'
import subprocess,numpy as np,sys
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','fps=1,scale=90:160,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
fr=np.frombuffer(raw,np.uint8).reshape(-1,160,90,3).astype(float)/255
mx=fr.max(3); mn=fr.min(3); s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0)
print('duration',len(fr),'brightness',round(np.median(mx.mean((1,2)))*255),'saturation',round(np.median(s.mean((1,2)))*255))
PY
python3 $L3/autograde.py "$F"
