# usage: autograde.py <mp4>  -> regrades in place until brightness 135-168 and saturation 98-128, keeps file < 95 MB
import subprocess, sys, os, numpy as np
F = sys.argv[1]
def qa(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', 'fps=1,scale=90:160,format=rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 160, 90, 3).astype(float) / 255
    mx = fr.max(3); mn = fr.min(3); s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    return np.median(mx.mean((1, 2))) * 255, np.median(s.mean((1, 2))) * 255
b, s = qa(F); print('autograde in: brightness %.0f saturation %.0f size %.0f MB' % (b, s, os.path.getsize(F) / 1e6))
top, mid, sat = 1.0, 0.5, 1.0
for it in range(4):
    ok = 135 <= b <= 168 and 98 <= s <= 128
    if ok and os.path.getsize(F) < 95e6 and it > 0: break
    if ok and it == 0 and os.path.getsize(F) < 95e6: break
    if b > 168: top *= 1 - min(0.18, (b - 158) / 260); mid *= 1 - min(0.16, (b - 158) / 300)
    if b < 135: mid = min(0.6, mid * 1.06)
    if s < 98: sat *= min(1.45, 108 / max(s, 40))
    if s > 128: sat *= 116 / s
    tmp = F + '.tmp.mp4'
    vf = "curves=all='0/0 0.5/%.3f 1/%.3f',eq=saturation=%.3f" % (mid, top, sat)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', F + '.orig.mp4' if os.path.exists(F + '.orig.mp4') else F, '-vf', vf, '-c:v', 'libx264', '-crf', '21', '-preset', 'medium',
                    '-maxrate', '11M', '-bufsize', '22M', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', tmp], check=True)
    if not os.path.exists(F + '.orig.mp4'): os.replace(F, F + '.orig.mp4')
    os.replace(tmp, F); b, s = qa(F)
    print('autograde pass %d (%s): brightness %.0f saturation %.0f size %.0f MB' % (it + 1, vf, b, s, os.path.getsize(F) / 1e6))
if os.path.exists(F + '.orig.mp4'): os.remove(F + '.orig.mp4')
