#!/bin/bash
# finish.sh <video_dir> <output.mp4> : sfx + mastering + encode + QA (frames already in $WORK/frames)
set -e
L="$(cd "$(dirname "$0")" && pwd)/../lib"; W="${WORK:-/home/user/work/s2}"; F="$(realpath -m "$2")"; cd "$1"
NOMUSIC=1 PYTHONPATH="$L" python3 "$L/audio_engine.py"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${GAIN:-5.3}dB,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=192000,alimiter=limit=0.76:attack=0.5:release=20:level=false,aresample=48000" mix_final.wav
ffmpeg -v error -y -framerate 30 -i "$W/frames/%05d.jpg" -i mix_final.wav -vf "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p" -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 20 -maxrate 11M -bufsize 22M -c:a aac -b:a 256k -movflags +faststart -shortest "$F"
ffmpeg -hide_banner -i "$F" -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep -E "I:|Peak:"
ffprobe -v error -show_entries format=duration,size -of csv=p=0 "$F"
