# vertical TikTok teaser from p01.mp4: hook (line 0) + the car scene cliffhanger (lines 17-18 + "One minute back"), captions, end card
import json, subprocess
W = json.load(open('words.json')); OFF = 6.0
for w in W: w['s'] += OFF; w['e'] += OFF
def span(a, b): ws = [w for w in W if a <= w['line'] <= b]; return ws[0]['s'] - 0.25, ws[-1]['e'] + 0.45
s0 = (5.85, span(0, 0)[1]); s1 = (span(17, 17)[0], span(18, 18)[1] + 0.5)
mb = [w for w in W if w['line'] == 19][:3]; s2 = (mb[0]['s'] - 0.1, mb[-1]['e'] + 1.6)
SEG = [s0, s1, s2]; END = 4.0
# ASS captions (3-word chunks, keyed to teaser time)
def ts(t): h = int(t // 3600); m = int(t % 3600 // 60); return f"{h}:{m:02d}:{t % 60:05.2f}"
ev = []; base = 0.0
for a, b in SEG:
    ws = [w for w in W if w['s'] >= a and w['e'] <= b + 0.3]
    for i in range(0, len(ws), 3):
        c = ws[i:i + 3]; st = c[0]['s'] - a + base; en = (ws[i + 3]['s'] if i + 3 < len(ws) else c[-1]['e'] + 0.3) - a + base
        ev.append(f"Dialogue: 0,{ts(st)},{ts(min(en, base + b - a))},C,,0,0,0,,{' '.join(x['w'] for x in c).upper()}")
    base += b - a
total = base + END
ass = """[Script Info]
PlayResX: 1080
PlayResY: 1920
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,DejaVu Serif,74,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,5,2,2,60,60,560,1
Style: T,DejaVu Serif,62,&H00CCE6F2,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,4,2,8,70,70,190,1
Style: E,DejaVu Serif,80,&H00CCE6F2,&H00FFFFFF,&H00000000,&H64000000,1,0,0,0,100,100,0,0,1,5,2,5,80,80,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ass += f"Dialogue: 0,{ts(0)},{ts(base)},T,,0,0,0,,WHAT IF YOU COULD\\NREWIND ONE MINUTE?\n"
ass += f"Dialogue: 0,{ts(base + 0.2)},{ts(total)},E,,0,0,0,,{{\\fad(400,0)}}WHAT HAPPENS NEXT?\\N\\N{{\\fs56}}Follow for Part 2\n"
ass += '\n'.join(ev) + '\n'
open('teaser.ass', 'w').write(ass)
# cut segments to small files first (keeps memory low), then build the vertical frame
parts = []
for i, (a, b) in enumerate(SEG):
    f = f'/tmp/teaser_seg{i}.mp4'; parts.append(f)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(a), '-i', 'p01.mp4', '-t', str(b - a), '-af', f'afade=t=in:d=0.05,afade=t=out:st={b-a-0.15}:d=0.15',
      '-c:v', 'libx264', '-crf', '16', '-preset', 'fast', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', f], check=True)
open('/tmp/teaser_list.txt', 'w').write(''.join(f"file '{f}'\n" for f in parts))
vf = (f"tpad=stop_mode=add:stop_duration={END}:color=black,split[x][y];"
      "[x]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=8:2,scale=1080:1920,eq=brightness=-0.12[bg];"
      "[y]scale=1500:-2,crop=1080:ih[fg];[bg][fg]overlay=0:(H-h)/2-80,ass=teaser.ass")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', '/tmp/teaser_list.txt', '-filter_complex', vf, '-af', f'apad=pad_dur={END}',
  '-t', str(total), '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', 'teaser_tiktok.mp4'], check=True)
print('teaser', round(total, 1), 's', SEG)
