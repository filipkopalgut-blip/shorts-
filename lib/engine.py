import sys, json, os, re, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import importlib
sys.path.insert(0, os.getcwd())

V = importlib.import_module('video')
DUR, SHOTS, TRANS, SHAKES = V.DUR, V.SHOTS, V.TRANS, V.SHAKES
BG_DOF = getattr(V, 'BG_DOF', 3.0)
PUNCH = getattr(V, 'PUNCH', False)   # richer colour / contrast pass   # background always a little out of focus (3D depth)
OUT = 'frames'
GLIDE = 0.5

def shot_index(t):
    i = 0
    for k, s in enumerate(SHOTS):
        if t >= s[1]:
            i = k
    return i

def shot_end(i):
    return SHOTS[i + 1][1] if i + 1 < len(SHOTS) else DUR

def cam_for(i, t):
    sc, t0, A, B, dof = SHOTS[i]
    t1 = shot_end(i)
    u = clamp((t - t0) / (t1 - t0))
    k = lerp(u, smooth(u), 0.4)
    c = tuple(lerp(a, b, k) for a, b in zip(A, B))
    d = dof
    if i > 0 and SHOTS[i - 1][0] is sc and t - t0 < GLIDE:
        pc = SHOTS[i - 1][3]
        g = smooth((t - t0) / GLIDE)
        c = tuple(lerp(a, b, g) for a, b in zip(pc, c))
        d = lerp(SHOTS[i - 1][4], dof, g)
    # shake
    sx = sy = 0
    for (te, amp, dec) in SHAKES:
        if 0 <= t - te < dec:
            a = amp * (1 - (t - te) / dec) ** 2
            sx += a * math.sin((t - te) * 90)
            sy += a * math.cos((t - te) * 73)
    return (c[0] + sx / c[2], c[1] + sy / c[2], c[2]), d

def setcam(ctx, cam, p, anchor):
    cx, cy, z = cam
    ax, ay = anchor
    zp = z ** p
    ctx.translate(W / 2, H / 2)
    ctx.scale(zp, zp)
    ctx.translate(-(ax + (cx - ax) * p), -(ay + (cy - ay) * p))

def render_scene(sc, t, cam, dof):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    ctx.save(); setcam(ctx, cam, sc['p_bg'], sc['anchor']); sc['bg'](ctx, t); ctx.restore()
    dof = max(dof, BG_DOF)
    if dof > 0.5:
        surf.flush()
        arr = np.ndarray((H, W, 4), np.uint8, buffer=surf.get_data())
        img = Image.fromarray(arr[..., :3].copy())
        sm = img.resize((W // 2, H // 2), Image.BILINEAR).filter(ImageFilter.GaussianBlur(dof / 2)).resize((W, H), Image.BILINEAR)
        arr[..., :3] = np.asarray(sm)
        surf.mark_dirty()
    ctx = cairo.Context(surf)
    ctx.save(); setcam(ctx, cam, 1.0, sc['anchor']); sc['mid'](ctx, t); ctx.restore()
    rgb = surf_to_rgb(surf)
    rgb = bloom(rgb, amt=sc['bloom'])
    rgb = grade(rgb, **sc['grade'])
    if PUNCH:
        rgb = punch(rgb, **(PUNCH if isinstance(PUNCH, dict) else {}))
    return rgb

def scene_frame(i, t, whip=0.0, whipdir=(1, 0)):
    cam, dof = cam_for(i, t)
    if whip:
        cx, cy, z = cam
        cam = (cx + whipdir[0] * whip * 900 / z, cy + whipdir[1] * whip * 1400 / z, z)
    return render_scene(SHOTS[i][0], t, cam, dof)

def motion_blur(rgb, amount, d):
    n = 8
    acc = np.zeros_like(rgb)
    step = int(amount * 40)
    for k in range(n):
        o = (k - n / 2) * step
        acc += np.roll(rgb, (int(o * d[1]), int(o * d[0])), axis=(0, 1))
    return acc / n

WORDS = json.load(open('words.json'))

def caption_word(t):
    cur = None
    for k, w in enumerate(WORDS):
        if t >= w['s']:
            cur = w
    if cur is None:
        return None
    s = re.sub(r'^[\"“]+|[\"”.,!?;:]+$', '', cur['w'])
    s = s.replace('"', '')
    return s

def draw_caption(rgb, t):
    s = caption_word(t)
    if not s:
        return rgb
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf)
    size = 112
    ctx.select_font_face('Inter Display', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    while ctx.text_extents(s).x_advance > W * 0.86:
        size -= 6; ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    x = W / 2 - ext.x_advance / 2
    y = H * 0.70 - (ext.y_bearing + ext.height / 2)
    ctx.move_to(x + 4, y + 7); ctx.text_path(s); ctx.set_source_rgba(0, 0, 0, 0.35); ctx.fill()
    ctx.move_to(x, y); ctx.text_path(s)
    ctx.set_source_rgba(0.04, 0.03, 0.08, 1); ctx.set_line_width(16); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.stroke_preserve()
    ctx.set_source_rgba(1, 1, 1, 1); ctx.fill()
    surf.flush()
    a = np.ndarray((H, W, 4), np.uint8, buffer=surf.get_data()).astype(np.float32) / 255
    al = a[..., 3:4]
    return a[..., [2, 1, 0]] + rgb * (1 - al)

def frame(fi):
    t = fi / FPS
    i = shot_index(t)
    tr = TRANS.get(i)
    t0 = SHOTS[i][1]
    rgb = None
    # outgoing side of next transition
    if i + 1 < len(SHOTS):
        tn = SHOTS[i + 1][1]
        trn = TRANS.get(i + 1)
        if trn and trn.startswith('whip') and tn - t < 0.17:
            w = 1 - (tn - t) / 0.17
            d = (1, 0) if trn == 'whipL' else (0, -1)
            rgb = motion_blur(scene_frame(i, t, w * 0.5, d), w, d)
        if trn == 'dissolve' and tn - t < 0.12:
            a = 0.5 - (tn - t) / 0.24
            rgb = scene_frame(i, t) * (1 - a) + scene_frame(i + 1, t) * a
    if rgb is None and tr:
        if tr.startswith('whip') and t - t0 < 0.17:
            w = 1 - (t - t0) / 0.17
            d = (1, 0) if tr == 'whipL' else (0, -1)
            rgb = motion_blur(scene_frame(i, t, -w * 0.5, d), w, d)
        elif tr == 'dissolve' and t - t0 < 0.12:
            a = 0.5 + (t - t0) / 0.24
            rgb = scene_frame(i - 1, t) * (1 - a) + scene_frame(i, t) * a
    if rgb is None:
        rgb = scene_frame(i, t)
    rgb = rgb * (vignette() if not PUNCH else vignette() ** 1.6)
    rgb = add_grain(rgb, fi)
    rgb = draw_caption(np.clip(rgb, 0, 1), t)
    return (np.clip(rgb, 0, 1) * 255).astype(np.uint8)

def worker(args):
    a, b = args
    os.makedirs(OUT, exist_ok=True)
    for fi in range(a, b):
        p = f'{OUT}/f{fi:05d}.png'
        if os.path.exists(p):
            continue
        Image.fromarray(frame(fi)).save(p, compress_level=1)
    return b - a

if __name__ == '__main__':
    if sys.argv[1] == 'preview':
        os.makedirs('prev', exist_ok=True)
        ts = [float(x) for x in sys.argv[2:]]
        for t in ts:
            Image.fromarray(frame(int(round(t * FPS)))).resize((540, 960)).save(f'prev/t{t:05.2f}.png')
    elif sys.argv[1] == 'all':
        from multiprocessing import Pool
        N = int(DUR * FPS)
        chunks = [(k, min(N, k + 15)) for k in range(0, N, 15)]
        with Pool(int(sys.argv[2]) if len(sys.argv) > 2 else 4) as p:
            done = 0
            for r in p.imap_unordered(worker, chunks):
                done += r
                if done % 150 == 0:
                    print(done, '/', N, flush=True)
