#!/bin/bash
# frames (24 fps) + mix.wav -> p01.mp4 with intro title and end fade
cd "$(dirname "$0")"
FO=$(python3 -c "import re;print(float(re.search(r'DUR = ([\d.]+)',open('scene3d.js').read()).group(1))-4.05)")
F=/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf
ffmpeg -y -loglevel error -framerate 24 -i raw/f%05d.jpg -i mix.wav \
 -vf "drawtext=fontfile=$F:text='WHAT IF YOU FOUND A WATCH':fontcolor=0xF2E6CC:fontsize=78:x=(w-tw)/2:y=h*0.36:alpha='if(lt(t,0.6),0,if(lt(t,1.4),(t-0.6)/0.8,if(lt(t,5),1,max(0,(5.8-t)/0.8))))',\
drawtext=fontfile=$F:text='THAT COULD REWIND ONE MINUTE?':fontcolor=0xF2E6CC:fontsize=78:x=(w-tw)/2:y=h*0.36+100:alpha='if(lt(t,0.9),0,if(lt(t,1.7),(t-0.9)/0.8,if(lt(t,5),1,max(0,(5.8-t)/0.8))))',\
fade=t=in:st=0:d=0.8,fade=t=out:st=$FO:d=4" \
 -af "loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=$FO:d=4" \
 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -c:a aac -b:a 160k -ar 48000 -movflags +faststart -shortest p01.mp4
ls -la p01.mp4
