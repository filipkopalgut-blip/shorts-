# raw 3D frames -> captions, vignette, grain -> frames/f%05d.png  (run inside the video dir)
import sys, os, json, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lib'))
from common import *
from multiprocessing import Pool
WORDS = json.load(open('words.json'))
# captions v2 (batch v18+): pop-in scale, keyword highlight (numbers, money, words listed in hl.txt)
CAPV = 2 if os.path.exists('hl.txt') else 1
HL = set(w.strip().lower() for w in open('hl.txt').read().split()) if CAPV == 2 else set()
def caption_word(t):
    cur = None
    for w in WORDS:
        if t >= w['s']: cur = w
    if cur is None: return None, 0
    return re.sub(r'^["“]+|["”.,!?;:]+$', '', cur['w']).replace('"', ''), t - cur['s']
def draw_caption(rgb, t):
    s, dt = caption_word(t)
    if not s: return rgb
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surf)
    hl = CAPV == 2 and (any(c.isdigit() for c in s) or '$' in s or s.lower().strip("'") in HL)
    pop = 1 + (0.32 if hl else 0.2) * np.exp(-dt * 22) if CAPV == 2 else 1
    size = 112 * (1.12 if hl else 1)
    ctx.select_font_face('Inter Display', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    while ctx.text_extents(s).x_advance > W * 0.86 / pop:
        size -= 6; ctx.set_font_size(size)
    ctx.set_font_size(size * pop)
    ext = ctx.text_extents(s)
    x = W / 2 - ext.x_advance / 2; y = H * 0.70 - (ext.y_bearing + ext.height / 2)
    ctx.move_to(x + 4, y + 7); ctx.text_path(s); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    ctx.move_to(x, y); ctx.text_path(s)
    ctx.set_source_rgba(0.04, 0.03, 0.08, 1); ctx.set_line_width(16 * pop); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
    if hl: ctx.set_source_rgba(1, 0.84, 0.18, 1)
    else: ctx.set_source_rgba(1, 1, 1, 1)
    ctx.fill(); surf.flush()
    a = np.ndarray((H, W, 4), np.uint8, buffer=surf.get_data()).astype(np.float32) / 255
    return a[..., [2, 1, 0]] + rgb * (1 - a[..., 3:4])
SAT = float(os.environ.get('SAT3D', '1.12'))
def one(fi):
    out = f'frames/f{fi:05d}.png'
    if os.path.exists(out): return
    rgb = np.asarray(Image.open(f'raw/f{fi:05d}.jpg').convert('RGB'), np.float32) / 255
    g = rgb.mean(axis=2, keepdims=True); rgb = g + (rgb - g) * SAT
    rgb = bloom(rgb, thresh=0.8, amt=0.25)
    rgb = rgb * vignette(); rgb = add_grain(rgb, fi)
    rgb = draw_caption(np.clip(rgb, 0, 1), fi / FPS)
    Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).save(out, compress_level=1)
if __name__ == '__main__':
    os.makedirs('frames', exist_ok=True)
    n = len([f for f in os.listdir('raw') if f.endswith('.jpg')]) if os.path.isdir('raw') else 0
    if len(sys.argv) > 1 and sys.argv[1] == 'prev':
        os.makedirs('prev', exist_ok=True)
        for f in sorted(os.listdir('prev3d')):
            t = float(f[1:-4]); rgb = np.asarray(Image.open('prev3d/' + f).convert('RGB'), np.float32) / 255
            g = rgb.mean(axis=2, keepdims=True); rgb = g + (rgb - g) * SAT
            rgb = draw_caption(np.clip(bloom(rgb, thresh=0.8, amt=0.25) * vignette(), 0, 1), t)
            Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).resize((540, 960)).save(f'prev/t{t:05.2f}.png')
    else:
        with Pool(4) as p: p.map(one, range(n), chunksize=20)
