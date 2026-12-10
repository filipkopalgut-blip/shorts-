import cairo, math, numpy as np, random
from PIL import Image, ImageFilter

W, H, FPS = 1080, 1920, 30
PI = math.pi

def hexc(h, a=1.0):
    h = h.lstrip('#')
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)

def lerp(a, b, u):
    return a + (b - a) * u

def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))

def smooth(u):
    u = clamp(u)
    return u * u * (3 - 2 * u)

def ease_out(u):
    u = clamp(u)
    return 1 - (1 - u) ** 3

def ease_in(u):
    u = clamp(u)
    return u ** 2

def mix(c1, c2, u):
    return tuple(lerp(a, b, u) for a, b in zip(c1, c2))

# ---------------- textures ----------------
_rng = np.random.default_rng(7)

_KEEP = []
def _noise_tile(n=256, scale=(4, 16, 64), seed=1):
    rng = np.random.default_rng(seed)
    acc = np.zeros((n, n), np.float32)
    for s, w in zip(scale, (0.5, 0.3, 0.2)):
        small = rng.random((s, s)).astype(np.float32)
        img = Image.fromarray((small * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)
        # make tileable by wrapping blur
        acc += np.asarray(img, np.float32) / 255 * w
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    g = (acc * 255).astype(np.uint8)
    arr = np.zeros((n, n, 4), np.uint8)
    arr[..., 0] = g; arr[..., 1] = g; arr[..., 2] = g; arr[..., 3] = 255
    surf = cairo.ImageSurface.create_for_data(arr, cairo.FORMAT_ARGB32, n, n)
    _KEEP.append((arr, surf))
    return surf

_TEX = {}
_KEEP = []

def tex_pattern(kind='noise', sx=1.0):
    key = (kind, sx)
    if key not in _TEX:
        if kind == 'noise':
            s = _noise_tile(256, (8, 32, 128), 3)
        elif kind == 'grain':
            s = _noise_tile(256, (64, 128, 256), 5)
        elif kind == 'streak':  # wood grain: stretched noise
            s = _noise_tile(256, (4, 24, 96), 9)
        p = cairo.SurfacePattern(s)
        p.set_extend(cairo.EXTEND_REPEAT)
        m = cairo.Matrix()
        if kind == 'streak':
            m.scale(1 / sx * 0.25, 1 / sx * 3.0)
        else:
            m.scale(1 / sx, 1 / sx)
        p.set_matrix(m)
        _KEEP.append(s)
        _TEX[key] = p
    return _TEX[key]

def texture(ctx, kind='noise', alpha=0.35, sx=1.0, op=cairo.OPERATOR_SOFT_LIGHT):
    """apply texture over current clip"""
    ctx.save()
    ctx.set_operator(op)
    ctx.set_source(tex_pattern(kind, sx))
    ctx.paint_with_alpha(alpha)
    ctx.restore()

INK = hexc('#1a1430')
SHADE = True      # soft top-light / bottom-shadow on every filled shape (3D look)
STYLE = 2         # 2 = big round heads (new look), 1 = original bean heads

def shape(ctx, path, fill, ink=True, lw=3.0, tex=None, tex_alpha=0.35, tex_sx=1.0, grad=None):
    """path(ctx) builds path. fill: rgba tuple or pattern."""
    ctx.new_path()
    path(ctx)
    if grad is not None:
        ctx.set_source(grad)
    else:
        ctx.set_source_rgba(*fill)
    if tex:
        ctx.fill_preserve()
        ctx.save()
        ctx.clip_preserve()
        texture(ctx, tex, tex_alpha, tex_sx)
        ctx.restore()
    else:
        ctx.fill_preserve()
    if SHADE and fill is not None and (grad is not None or (len(fill) > 3 and fill[3] > 0.6)):
        x0, y0, x1, y1 = ctx.fill_extents()
        if (x1 - x0) * (y1 - y0) > 60:
            ctx.save(); ctx.clip_preserve()
            g = cairo.LinearGradient(x0, y0, x0 + (x1 - x0) * 0.35, y1)
            g.add_color_stop_rgba(0, 1, 0.97, 0.9, 0.22)
            g.add_color_stop_rgba(0.45, 1, 1, 1, 0.0)
            g.add_color_stop_rgba(1, 0.08, 0.03, 0.2, 0.26)
            ctx.set_source(g); ctx.paint(); ctx.restore()
    if ink:
        ctx.set_source_rgba(*INK)
        ctx.set_line_width(lw)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke()
    else:
        ctx.new_path()

def rect(x, y, w, h):
    return lambda c: c.rectangle(x, y, w, h)

def poly(pts):
    def f(c):
        c.move_to(*pts[0])
        for p in pts[1:]:
            c.line_to(*p)
        c.close_path()
    return f

def rrect(x, y, w, h, r):
    def f(c):
        c.new_sub_path()
        c.arc(x + w - r, y + r, r, -PI / 2, 0)
        c.arc(x + w - r, y + h - r, r, 0, PI / 2)
        c.arc(x + r, y + h - r, r, PI / 2, PI)
        c.arc(x + r, y + r, r, PI, 1.5 * PI)
        c.close_path()
    return f

def ellipse(x, y, rx, ry):
    def f(c):
        c.save(); c.translate(x, y); c.scale(max(rx, 0.01), max(ry, 0.01)); c.arc(0, 0, 1, 0, 2 * PI); c.restore()
    return f

def line(ctx, pts, lw, col=INK, cap=cairo.LINE_CAP_ROUND):
    ctx.new_path()
    ctx.move_to(*pts[0])
    for p in pts[1:]:
        ctx.line_to(*p)
    ctx.set_source_rgba(*col)
    ctx.set_line_width(lw)
    ctx.set_line_cap(cap)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.stroke()

def lingrad(x0, y0, x1, y1, stops):
    g = cairo.LinearGradient(x0, y0, x1, y1)
    for o, c in stops:
        g.add_color_stop_rgba(o, *c)
    return g

def radgrad(x, y, r0, r1, stops):
    g = cairo.RadialGradient(x, y, r0, x, y, r1)
    for o, c in stops:
        g.add_color_stop_rgba(o, *c)
    return g

def glow(ctx, x, y, r, col, a=0.8):
    ctx.save()
    ctx.set_operator(cairo.OPERATOR_ADD)
    g = radgrad(x, y, 0, r, [(0, col[:3] + (a,)), (0.25, col[:3] + (a * 0.45,)), (1, col[:3] + (0,))])
    ctx.set_source(g)
    ctx.arc(x, y, r, 0, 2 * PI)
    ctx.fill()
    ctx.restore()

def shaft(ctx, pts_top, pts_bot, col, a=0.25):
    """soft light shaft: quad from top segment to bottom segment, layered for soft edges"""
    ctx.save()
    ctx.set_operator(cairo.OPERATOR_ADD)
    (tx0, ty0), (tx1, ty1) = pts_top
    (bx0, by0), (bx1, by1) = pts_bot
    for k in range(6):
        s = k / 6
        cx_t, cx_b = (tx0 + tx1) / 2, (bx0 + bx1) / 2
        f = 1 - s * 0.8
        p = [(lerp(cx_t, tx0, f), ty0), (lerp(cx_t, tx1, f), ty1), (lerp(cx_b, bx1, f), by1), (lerp(cx_b, bx0, f), by0)]
        g = lingrad(cx_t, ty0, cx_b, by0, [(0, col[:3] + (a / 6,)), (1, col[:3] + (0,))])
        ctx.set_source(g)
        poly(p)(ctx)
        ctx.fill()
    ctx.restore()

def text(ctx, s, x, y, size, col, font='DejaVu Serif', bold=True, align='c', ink=None, inkw=0, rot=0.0, spacing=0):
    ctx.save()
    ctx.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    ext = ctx.text_extents(s)
    ctx.translate(x, y)
    ctx.rotate(rot)
    tw = ext.x_advance + spacing * (len(s) - 1)
    ox = {'c': -tw / 2, 'l': 0, 'r': -tw}[align]
    oy = -(ext.y_bearing + ext.height / 2)
    ctx.new_path()
    if spacing:
        xx = ox
        for ch in s:
            ctx.move_to(xx, oy); ctx.text_path(ch); xx += ctx.text_extents(ch).x_advance + spacing
    else:
        ctx.move_to(ox, oy)
        ctx.text_path(s)
    if ink:
        ctx.set_source_rgba(*ink); ctx.set_line_width(inkw); ctx.set_line_join(cairo.LINE_JOIN_ROUND)
        ctx.stroke_preserve()
    ctx.set_source_rgba(*col)
    ctx.fill()
    ctx.restore()

# ---------------- characters ----------------
WHITE = hexc('#fbf8f2')

def person(ctx, x, y, h, coat='#3a6f8f', acc=None, pose=None, shadow=True, legs_col=None):
    if STYLE == 2:
        return person2(ctx, x, y, h, coat, acc, pose, shadow)
    return person1(ctx, x, y, h, coat, acc, pose, shadow, legs_col)

def person1(ctx, x, y, h, coat='#3a6f8f', acc=None, pose=None, shadow=True, legs_col=None):
    """Flat 2D cartoon figure: white bean head, ink outline, stick limbs. feet at (x,y), total height h."""
    p = dict(face=1, armL=12, armR=12, elbL=0, elbR=0, walk=0.0, mouth='flat', look=(0, 0), lean=0.0,
             hat_lift=0.0, item=None, item_ang=0.0, blink=False, squash=0.0)
    if pose:
        p.update(pose)
    u = h / 10.0
    ow = max(1.6, 0.11 * u)
    f = p['face']
    ctx.save()
    if shadow:
        ctx.save()
        ctx.translate(x, y); ctx.scale(2.4 * u, 0.42 * u)
        ctx.arc(0, 0, 1, 0, 2 * PI)
        ctx.set_source_rgba(0.08, 0.05, 0.2, 0.32)
        ctx.fill()
        ctx.restore()
    ctx.translate(x, y)
    ctx.rotate(p['lean'])
    sq = 1 - p['squash']
    ctx.scale(1 + p['squash'] * 0.4, sq)
    hip_y = -3.3 * u
    sh_y = -6.3 * u
    # legs
    sw = math.sin(p['walk'] * 2 * PI) * 0.8 * u
    lc = INK
    for sgn, ph in ((-1, sw), (1, -sw)):
        hx = sgn * 0.5 * u
        fx = sgn * 0.55 * u + ph
        line(ctx, [(hx, hip_y), (fx, -0.15 * u)], 0.34 * u, lc)
        shape(ctx, ellipse(fx + f * 0.25 * u, -0.12 * u, 0.42 * u, 0.2 * u), INK, ink=False)
    # back arm drawn before body
    def arm(sgn, ang, elb):
        sx_, sy_ = sgn * 1.05 * u, sh_y + 0.35 * u
        a = math.radians(ang) * sgn
        L = 1.6 * u
        ex, ey = sx_ + math.sin(a) * L, sy_ + math.cos(a) * L
        a2 = a + math.radians(elb) * sgn
        hx, hy = ex + math.sin(a2) * L, ey + math.cos(a2) * L
        line(ctx, [(sx_, sy_), (ex, ey), (hx, hy)], 0.32 * u)
        shape(ctx, ellipse(hx, hy, 0.3 * u, 0.3 * u), WHITE, lw=ow * 0.8)
        return hx, hy
    # body (coat)
    cc = hexc(coat) if isinstance(coat, str) else coat
    body = poly([(-1.25 * u, sh_y), (1.25 * u, sh_y), (1.55 * u, hip_y + 0.4 * u), (-1.55 * u, hip_y + 0.4 * u)])
    def bodyp(c):
        c.move_to(-1.15 * u, sh_y - 0.25 * u)
        c.curve_to(-0.4 * u, sh_y - 0.55 * u, 0.4 * u, sh_y - 0.55 * u, 1.15 * u, sh_y - 0.25 * u)
        c.line_to(1.6 * u, hip_y + 0.45 * u)
        c.curve_to(0.6 * u, hip_y + 0.7 * u, -0.6 * u, hip_y + 0.7 * u, -1.6 * u, hip_y + 0.45 * u)
        c.close_path()
    if acc and 'dress' in acc:
        def bodyp(c):
            c.move_to(-1.0 * u, sh_y - 0.25 * u)
            c.curve_to(-0.4 * u, sh_y - 0.5 * u, 0.4 * u, sh_y - 0.5 * u, 1.0 * u, sh_y - 0.25 * u)
            c.line_to(2.6 * u, -0.2 * u)
            c.curve_to(1.0 * u, 0.2 * u, -1.0 * u, 0.2 * u, -2.6 * u, -0.2 * u)
            c.close_path()
    hand_back = arm(-f, p['armL'] if f > 0 else p['armR'], p['elbL'] if f > 0 else p['elbR'])
    shape(ctx, bodyp, cc, lw=ow)
    # coat details
    if acc and 'stripes' in acc:
        ctx.save(); ctx.new_path(); bodyp(ctx); ctx.clip()
        for k in range(-6, 7):
            ctx.rectangle(-2 * u, sh_y + k * 0.55 * u, 4 * u, 0.25 * u)
        ctx.set_source_rgba(1, 1, 1, 0.55); ctx.fill(); ctx.restore()
        ctx.new_path(); bodyp(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(ow); ctx.stroke()
    if acc and 'bowtie' in acc:
        shape(ctx, poly([(0, sh_y - 0.05 * u), (-0.45 * u, sh_y - 0.3 * u), (-0.45 * u, sh_y + 0.25 * u)]), hexc('#c8323c'), lw=ow * 0.7)
        shape(ctx, poly([(0, sh_y - 0.05 * u), (0.45 * u, sh_y - 0.3 * u), (0.45 * u, sh_y + 0.25 * u)]), hexc('#c8323c'), lw=ow * 0.7)
    if acc and 'buttons' in acc:
        for k in range(3):
            shape(ctx, ellipse(0.15 * u * f, sh_y + (0.9 + k * 0.75) * u, 0.12 * u, 0.12 * u), hexc('#f2c14e'), lw=ow * 0.5)
    # head
    hy = -8.25 * u
    def bean(c):
        c.move_to(0, hy - 1.7 * u)
        c.curve_to(1.05 * u, hy - 1.7 * u, 1.45 * u, hy - 0.6 * u, 1.35 * u, hy + 0.3 * u)
        c.curve_to(1.25 * u, hy + 1.25 * u, 0.6 * u, hy + 1.6 * u, -0.05 * u, hy + 1.55 * u)
        c.curve_to(-0.85 * u, hy + 1.5 * u, -1.4 * u, hy + 1.0 * u, -1.35 * u, hy + 0.1 * u)
        c.curve_to(-1.3 * u, hy - 0.9 * u, -0.95 * u, hy - 1.7 * u, 0, hy - 1.7 * u)
        c.close_path()
    if acc and 'beard' in acc:
        def bd(c):
            c.move_to(-1.32 * u, hy + 0.0 * u)
            c.curve_to(-1.3 * u, hy + 1.9 * u, 1.3 * u, hy + 1.9 * u, 1.32 * u, hy + 0.0 * u)
            c.curve_to(1.0 * u, hy + 1.1 * u, -1.0 * u, hy + 1.1 * u, -1.32 * u, hy + 0.0 * u)
            c.close_path()
    shape(ctx, bean, WHITE, lw=ow)
    if acc and 'beard' in acc:
        shape(ctx, bd, hexc('#5b4a44'), lw=ow * 0.9)
    lx, ly = p['look']
    ex = f * 0.3 * u + lx * u
    for sgn in (-1, 1):
        exx = ex + sgn * 0.45 * u
        if p['blink']:
            line(ctx, [(exx - 0.15 * u, hy - 0.2 * u + ly * u), (exx + 0.15 * u, hy - 0.2 * u + ly * u)], 0.1 * u)
        else:
            shape(ctx, ellipse(exx, hy - 0.2 * u + ly * u, 0.15 * u, 0.19 * u), INK, ink=False)
    my = hy + 0.55 * u
    mx = ex
    if p['mouth'] == 'o':
        shape(ctx, ellipse(mx, my + 0.05 * u, 0.2 * u, 0.26 * u), INK, ink=False)
    elif p['mouth'] == 'smile':
        ctx.new_path(); ctx.arc(mx, my - 0.15 * u, 0.35 * u, 0.25 * PI, 0.75 * PI)
        ctx.set_source_rgba(*INK); ctx.set_line_width(0.11 * u); ctx.stroke()
    elif p['mouth'] == 'open':
        shape(ctx, poly([(mx - 0.35 * u, my - 0.05 * u), (mx + 0.35 * u, my - 0.05 * u), (mx, my + 0.4 * u)]), INK, ink=False)
    else:
        line(ctx, [(mx - 0.25 * u, my), (mx + 0.25 * u, my)], 0.1 * u)
    _hats(ctx, acc, p, u, hy, f, ow, ex)
    # front arm + item
    ang = p['armR'] if f > 0 else p['armL']
    elb = p['elbR'] if f > 0 else p['elbL']
    sx_, sy_ = f * 1.05 * u, sh_y + 0.35 * u
    a = math.radians(ang) * f
    L = 1.6 * u
    ex_, ey_ = sx_ + math.sin(a) * L, sy_ + math.cos(a) * L
    a2 = a + math.radians(elb) * f
    hx_, hy_ = ex_ + math.sin(a2) * L, ey_ + math.cos(a2) * L
    if p['item'] == 'axe':
        ctx.save(); ctx.translate(hx_, hy_); ctx.rotate(p['item_ang'])
        shape(ctx, rrect(-0.18 * u, -4.2 * u, 0.36 * u, 4.8 * u, 0.15 * u), hexc('#a8743f'), lw=ow, tex='streak', tex_alpha=0.4, tex_sx=0.5)
        def blade(c):
            c.move_to(0.1 * u, -4.1 * u); c.line_to(1.5 * u, -4.7 * u)
            c.curve_to(1.8 * u, -3.9 * u, 1.8 * u, -3.0 * u, 1.5 * u, -2.6 * u)
            c.line_to(0.1 * u, -3.1 * u); c.close_path()
        shape(ctx, blade, hexc('#b9c4d6'), lw=ow)
        line(ctx, [(1.45 * u, -4.55 * u), (1.6 * u, -2.75 * u)], 0.12 * u, hexc('#ffffff', 0.9))
        ctx.restore()
    line(ctx, [(sx_, sy_), (ex_, ey_), (hx_, hy_)], 0.32 * u)
    shape(ctx, ellipse(hx_, hy_, 0.3 * u, 0.3 * u), WHITE, lw=ow * 0.8)
    if p['item'] == 'spring':
        ctx.save(); ctx.translate(hx_, hy_ - 0.2 * u)
        ctx.new_path(); ctx.move_to(-2.2 * u, 0.3 * u); ctx.curve_to(-1 * u, -0.8 * u, 1 * u, -0.8 * u, 2.2 * u, 0.3 * u)
        ctx.set_source_rgba(*INK); ctx.set_line_width(0.55 * u); ctx.stroke_preserve()
        ctx.set_source_rgba(*hexc('#9fb0c6')); ctx.set_line_width(0.32 * u); ctx.stroke()
        ctx.restore()
    ctx.restore()
    return (x + hx_, y + hy_)

def _hats(ctx, acc, p, u, hy, f, ow, ex):
    if acc:
        if 'tophat' in acc:
            ctx.save()
            hl = p['hat_lift']
            hand_front_target = None
            ctx.translate(0, -hl * 2.6 * u)
            ctx.rotate(-hl * 0.25 * f)
            shape(ctx, rrect(-1.25 * u, hy - 1.75 * u, 2.5 * u, 0.32 * u, 0.12 * u), hexc('#221c2e'), lw=ow)
            shape(ctx, rrect(-0.85 * u, hy - 4.0 * u, 1.7 * u, 2.35 * u, 0.12 * u), hexc('#221c2e'), lw=ow)
            shape(ctx, rect(-0.85 * u, hy - 2.25 * u, 1.7 * u, 0.4 * u), hexc('#8c6e9e'), lw=ow * 0.7)
            ctx.restore()
        if 'bowler' in acc:
            col = hexc(acc.get('bowler') if isinstance(acc, dict) and isinstance(acc.get('bowler'), str) else '#3b2a24')
            shape(ctx, rrect(-1.35 * u, hy - 1.45 * u, 2.7 * u, 0.28 * u, 0.12 * u), col, lw=ow)
            def dome(c):
                c.move_to(-0.95 * u, hy - 1.35 * u)
                c.curve_to(-0.95 * u, hy - 2.8 * u, 0.95 * u, hy - 2.8 * u, 0.95 * u, hy - 1.35 * u)
                c.close_path()
            shape(ctx, dome, col, lw=ow)
        if 'cap' in acc:  # knit cap
            col = hexc(acc.get('cap') if isinstance(acc, dict) and isinstance(acc.get('cap'), str) else '#d9443a')
            def capf(c):
                c.move_to(-1.3 * u, hy - 0.75 * u)
                c.curve_to(-1.4 * u, hy - 2.7 * u, 1.4 * u, hy - 2.7 * u, 1.3 * u, hy - 0.75 * u)
                c.close_path()
            shape(ctx, capf, col, lw=ow)
            shape(ctx, rrect(-1.38 * u, hy - 1.05 * u, 2.76 * u, 0.42 * u, 0.15 * u), mix(col, (1, 1, 1, 1), 0.25), lw=ow)
        if 'bonnet' in acc:
            col = hexc(acc.get('bonnet') if isinstance(acc, dict) and isinstance(acc.get('bonnet'), str) else '#e7a6b8')
            def bon(c):
                c.move_to(-1.55 * u, hy + 0.2 * u)
                c.curve_to(-1.9 * u, hy - 2.4 * u, 1.9 * u, hy - 2.4 * u, 1.55 * u, hy + 0.2 * u)
                c.curve_to(1.1 * u, hy - 1.3 * u, -1.1 * u, hy - 1.3 * u, -1.55 * u, hy + 0.2 * u)
                c.close_path()
            shape(ctx, bon, col, lw=ow)
        if 'flatcap' in acc:
            col = hexc('#6b5a48')
            def fc(c):
                c.move_to(-1.3 * u, hy - 0.9 * u)
                c.curve_to(-1.2 * u, hy - 2.2 * u, 1.2 * u, hy - 2.1 * u, 1.3 * u, hy - 1.0 * u)
                c.line_to(1.3 * u + f * 0.9 * u, hy - 0.85 * u)
                c.line_to(-1.3 * u, hy - 0.8 * u)
                c.close_path()
            shape(ctx, fc, col, lw=ow)
        if 'navycap' in acc:
            col = hexc(acc['navycap'] if isinstance(acc.get('navycap'), str) else '#1e2a4a')
            shape(ctx, rrect(-1.45 * u, hy - 2.25 * u, 2.9 * u, 0.9 * u, 0.4 * u), col, lw=ow)
            shape(ctx, rrect(-1.2 * u, hy - 1.45 * u, 2.4 * u, 0.4 * u, 0.15 * u), hexc('#1e2a4a'), lw=ow)
            shape(ctx, poly([(f * 0.2 * u, hy - 1.15 * u), (f * 1.9 * u, hy - 0.95 * u), (f * 1.2 * u, hy - 1.35 * u)]), hexc('#14142a'), lw=ow * 0.8)
            shape(ctx, ellipse(0, hy - 1.85 * u, 0.25 * u, 0.2 * u), hexc('#f2c14e'), lw=ow * 0.5)
        if 'tricorn' in acc:
            col = hexc('#2b2230')
            def tc(c):
                c.move_to(-1.9 * u, hy - 1.0 * u)
                c.curve_to(-1.2 * u, hy - 1.5 * u, -1.0 * u, hy - 2.6 * u, 0, hy - 2.5 * u)
                c.curve_to(1.0 * u, hy - 2.6 * u, 1.2 * u, hy - 1.5 * u, 1.9 * u, hy - 1.0 * u)
                c.curve_to(0.8 * u, hy - 1.45 * u, -0.8 * u, hy - 1.45 * u, -1.9 * u, hy - 1.0 * u)
                c.close_path()
            shape(ctx, tc, col, lw=ow)
            line(ctx, [(-1.5 * u, hy - 1.15 * u), (1.5 * u, hy - 1.15 * u)], 0.12 * u, hexc('#d6a24a'))
        if 'wig' in acc:
            for sgn in (-1, 1):
                for k in range(3):
                    shape(ctx, ellipse(sgn * 1.35 * u, hy - 0.6 * u + k * 0.55 * u, 0.42 * u, 0.32 * u), hexc('#f4f0f4'), lw=ow * 0.8)
            shape(ctx, ellipse(0, hy - 1.55 * u, 1.3 * u, 0.55 * u), hexc('#f4f0f4'), lw=ow * 0.8)
        if 'tallwig' in acc:
            def tw(c):
                c.move_to(-1.3 * u, hy - 0.6 * u)
                c.curve_to(-1.8 * u, hy - 3.5 * u, -0.6 * u, hy - 5.0 * u, 0, hy - 4.9 * u)
                c.curve_to(0.6 * u, hy - 5.0 * u, 1.8 * u, hy - 3.5 * u, 1.3 * u, hy - 0.6 * u)
                c.curve_to(0.6 * u, hy - 1.6 * u, -0.6 * u, hy - 1.6 * u, -1.3 * u, hy - 0.6 * u)
                c.close_path()
            shape(ctx, tw, hexc('#eeeaf2'), lw=ow, tex='noise', tex_alpha=0.3)
            shape(ctx, ellipse(0.4 * u, hy - 4.2 * u, 0.4 * u, 0.4 * u), hexc('#e7a6b8'), lw=ow * 0.7)
        if 'crown' in acc:
            pts = [(-1.0 * u, hy - 1.3 * u), (-1.1 * u, hy - 2.6 * u), (-0.55 * u, hy - 1.9 * u), (0, hy - 2.8 * u), (0.55 * u, hy - 1.9 * u), (1.1 * u, hy - 2.6 * u), (1.0 * u, hy - 1.3 * u)]
            shape(ctx, poly(pts), hexc('#f2c14e'), lw=ow)
            shape(ctx, ellipse(0, hy - 1.6 * u, 0.16 * u, 0.16 * u), hexc('#c8323c'), lw=ow * 0.5)
        if 'specs' in acc:
            for sgn in (-1, 1):
                ctx.new_path(); ctx.arc(ex + sgn * 0.45 * u, hy - 0.2 * u, 0.33 * u, 0, 2 * PI)
                ctx.set_source_rgba(*INK); ctx.set_line_width(0.09 * u); ctx.stroke()

def crowd_pose(rng, t, energy=0.0, cheer=0.0):
    return dict(armL=lerp(10, 165, cheer * rng.random()), armR=lerp(10, 165, cheer),
                face=rng.choice([-1, 1]), mouth='o' if energy > 0.5 else rng.choice(['flat', 'flat', 'o']))

CROWD_COATS = ['#3f6fa8', '#c0503a', '#4c8f6a', '#8a5aa6', '#d99a3b', '#2f5d6b', '#b5465f', '#5a7fbf', '#7a6a58']
CROWD_ACC = [{'bowler': '#2b2230'}, {'bonnet': '#f0b7c6'}, {'bowler': '#5a3b2b'}, {'tophat': 1}, {'bonnet': '#b9d7ef'}, {'cap': '#3f6fa8'}, {'bowler': '#2b2230'}, {'flatcap': 1}]

# ---------------- post ----------------
_vig = None

def vignette():
    global _vig
    if _vig is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
        _vig = (1 - 0.32 * np.clip(d - 0.35, 0, 1) ** 1.5)[..., None]
    return _vig

def surf_to_rgb(surf):
    surf.flush()
    a = np.ndarray((H, W, 4), np.uint8, buffer=surf.get_data())
    return a[..., [2, 1, 0]].astype(np.float32) / 255.0

def blur_rgb(rgb, r):
    if r <= 0.3:
        return rgb
    img = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8))
    sm = img.resize((W // 2, H // 2), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r / 2))
    return np.asarray(sm.resize((W, H), Image.BILINEAR), np.float32) / 255

def bloom(rgb, thresh=0.72, amt=0.45, tint=(1.0, 0.93, 0.8)):
    img = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).resize((W // 6, H // 6), Image.BILINEAR)
    a = np.asarray(img, np.float32) / 255
    lum = a.max(axis=2, keepdims=True)
    b = np.clip((lum - thresh) / (1 - thresh), 0, 1) * a
    bi = Image.fromarray((b * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))
    b = np.asarray(bi.resize((W, H), Image.BILINEAR), np.float32) / 255
    return rgb + b * amt * np.array(tint, np.float32)

def grade(rgb, lift=(0.06, 0.04, 0.12), gain=(1, 1, 1), sat=1.0, gamma=1.0):
    rgb = rgb * np.array(gain, np.float32)
    if sat != 1.0:
        g = rgb.mean(axis=2, keepdims=True)
        rgb = g + (rgb - g) * sat
    if gamma != 1.0:
        rgb = np.clip(rgb, 0, None) ** gamma
    l = np.array(lift, np.float32)
    rgb = l + rgb * (1 - l)
    return rgb

_grain = None

def add_grain(rgb, frame):
    global _grain
    if _grain is None:
        _grain = np.random.default_rng(3).normal(0, 1, (8, H // 2, W // 2)).astype(np.float32)
    g = _grain[frame % 8]
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)[..., None]
    return rgb + g * 0.012

# ---------------- style 2: big round heads, cel shading ----------------
SKINS = ['#fdf8f0', '#fdf8f0', '#fdf8f0', '#f4d2b0', '#e0a070', '#c08050']

def person2(ctx, x, y, h, coat='#3a6f8f', acc=None, pose=None, shadow=True):
    """Big round head, thin stick limbs, shaded tunic. feet at (x,y), total height h.
    extra pose keys: brow (-1 worried, 0, 1 angry), eyes ('dot', 'happy', 'shut', 'wide'), skin."""
    p = dict(face=1, armL=12, armR=12, elbL=0, elbR=0, walk=0.0, mouth='flat', look=(0, 0), lean=0.0,
             hat_lift=0.0, item=None, item_ang=0.0, blink=False, squash=0.0, brow=0, eyes='dot', skin=None)
    if pose:
        p.update(pose)
    acc = acc or {}
    u = h / 10.0
    ow = max(1.8, 0.15 * u)
    f = p['face']
    skin = hexc(p['skin'] or (acc.get('skin') if isinstance(acc, dict) else None) or '#fdf8f0')
    ctx.save()
    if shadow:
        ctx.save(); ctx.translate(x, y); ctx.scale(2.2 * u, 0.4 * u)
        ctx.arc(0, 0, 1, 0, 2 * PI)
        ctx.set_source(radgrad(0, 0, 0, 1, [(0, (0.05, 0.03, 0.15, 0.45)), (1, (0.05, 0.03, 0.15, 0))])); ctx.fill()
        ctx.restore()
    ctx.translate(x, y); ctx.rotate(p['lean'])
    ctx.scale(1 + p['squash'] * 0.4, 1 - p['squash'])
    hy = -7.85 * u
    R = 2.05 * u
    sh_y = -5.55 * u
    hip_y = -3.25 * u
    # legs: long thin sticks + small shoes
    sw = math.sin(p['walk'] * 2 * PI) * 0.7 * u
    for sgn, ph in ((-1, sw), (1, -sw)):
        hx = sgn * 0.45 * u
        fx = sgn * 0.5 * u + ph
        line(ctx, [(hx, hip_y), (fx, -0.2 * u)], 0.22 * u, INK)
        shape(ctx, ellipse(fx + f * 0.2 * u, -0.14 * u, 0.36 * u, 0.17 * u), INK, ink=False)
    def arm_pts(sgn, ang, elb):
        sx_, sy_ = sgn * 0.95 * u, sh_y + 0.35 * u
        a = math.radians(ang) * sgn
        L = 1.45 * u
        ex, ey = sx_ + math.sin(a) * L, sy_ + math.cos(a) * L
        a2 = a + math.radians(elb) * sgn
        return (sx_, sy_), (ex, ey), (ex + math.sin(a2) * L, ey + math.cos(a2) * L)
    def draw_arm(pts):
        line(ctx, list(pts), 0.22 * u)
        shape(ctx, ellipse(pts[2][0], pts[2][1], 0.28 * u, 0.28 * u), skin, lw=ow * 0.7)
    back = arm_pts(-f, p['armL'] if f > 0 else p['armR'], p['elbL'] if f > 0 else p['elbR'])
    draw_arm(back)
    # torso (tunic)
    cc = hexc(coat) if isinstance(coat, str) else coat
    dress = 'dress' in acc
    def bodyp(c):
        c.move_to(-0.95 * u, sh_y - 0.2 * u)
        c.curve_to(-0.4 * u, sh_y - 0.45 * u, 0.4 * u, sh_y - 0.45 * u, 0.95 * u, sh_y - 0.2 * u)
        if dress:
            c.line_to(2.2 * u, -0.6 * u); c.curve_to(0.8 * u, -0.3 * u, -0.8 * u, -0.3 * u, -2.2 * u, -0.6 * u)
        else:
            c.line_to(1.25 * u, hip_y + 0.35 * u); c.curve_to(0.5 * u, hip_y + 0.55 * u, -0.5 * u, hip_y + 0.55 * u, -1.25 * u, hip_y + 0.35 * u)
        c.close_path()
    shape(ctx, bodyp, cc, lw=ow)
    ctx.save(); ctx.new_path(); bodyp(ctx); ctx.clip()
    # cel shadow on the side away from the light
    ctx.rectangle(0.35 * u * (1 if f > 0 else -1) - (0 if f > 0 else 3 * u), sh_y - u, 3 * u, 4 * u)
    ctx.set_source_rgba(0.05, 0.02, 0.15, 0.16); ctx.fill()
    if 'straps' in acc:
        col = hexc(acc['straps'] if isinstance(acc.get('straps'), str) else '#f4f0e8')
        for sgn in (-1, 1):
            line(ctx, [(sgn * 1.0 * u, sh_y - 0.2 * u), (-sgn * 1.2 * u, hip_y + 0.4 * u)], 0.32 * u, INK)
            line(ctx, [(sgn * 1.0 * u, sh_y - 0.2 * u), (-sgn * 1.2 * u, hip_y + 0.4 * u)], 0.2 * u, col)
    if 'belt' in acc:
        shape(ctx, rect(-2 * u, hip_y - 0.15 * u, 4 * u, 0.35 * u), hexc(acc['belt'] if isinstance(acc.get('belt'), str) else '#3a2a20'), lw=ow * 0.6)
    if 'stripes' in acc:
        for k in range(-6, 7):
            ctx.rectangle(-2 * u, sh_y + k * 0.5 * u, 4 * u, 0.22 * u)
        ctx.set_source_rgba(1, 1, 1, 0.5); ctx.fill()
    if 'armor' in acc:
        for r in range(5):
            for k in range(-3, 4):
                ctx.new_path(); ctx.arc(k * 0.42 * u + (r % 2) * 0.21 * u, sh_y + 0.3 * u + r * 0.42 * u, 0.24 * u, 0, PI)
                ctx.set_source_rgba(0.1, 0.1, 0.2, 0.5); ctx.set_line_width(0.06 * u); ctx.stroke()
    ctx.restore()
    ctx.new_path(); bodyp(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(ow); ctx.stroke()
    if 'buttons' in acc:
        for k in range(3):
            shape(ctx, ellipse(0.1 * u * f, sh_y + (0.55 + k * 0.6) * u, 0.11 * u, 0.11 * u), hexc('#f2c14e'), lw=ow * 0.4)
    if 'bowtie' in acc:
        for sgn in (-1, 1):
            shape(ctx, poly([(0, sh_y), (sgn * 0.42 * u, sh_y - 0.25 * u), (sgn * 0.42 * u, sh_y + 0.25 * u)]), hexc('#c8323c'), lw=ow * 0.6)
    if 'tie' in acc:
        shape(ctx, poly([(0, sh_y - 0.1 * u), (0.22 * u, sh_y + 0.2 * u), (0.12 * u, sh_y + 1.6 * u), (0, sh_y + 1.8 * u), (-0.12 * u, sh_y + 1.6 * u), (-0.22 * u, sh_y + 0.2 * u)]), hexc(acc['tie'] if isinstance(acc.get('tie'), str) else '#c8323c'), lw=ow * 0.6)
    # head
    hcx = 0
    grad = radgrad(hcx - 0.6 * u, hy - 0.8 * u, 0.2 * u, R * 1.5, [(0, mix(skin, (1, 1, 1, 1), 0.35)), (0.6, skin), (1, mix(skin, (0.35, 0.25, 0.45, 1), 0.35))])
    shape(ctx, ellipse(hcx, hy, R, R * 0.97), skin, lw=ow, grad=grad)
    if 'beard' in acc:
        def bd(c):
            c.move_to(-1.95 * u, hy + 0.1 * u)
            c.curve_to(-1.9 * u, hy + 2.6 * u, 1.9 * u, hy + 2.6 * u, 1.95 * u, hy + 0.1 * u)
            c.curve_to(1.2 * u, hy + 1.4 * u, -1.2 * u, hy + 1.4 * u, -1.95 * u, hy + 0.1 * u)
            c.close_path()
        shape(ctx, bd, hexc(acc['beard'] if isinstance(acc.get('beard'), str) else '#5b4a44'), lw=ow * 0.8)
    lx, ly = p['look']
    ex = f * 0.35 * u + lx * 1.2 * u
    ey = hy - 0.15 * u + ly * u
    eyes = 'shut' if p['blink'] else p['eyes']
    for sgn in (-1, 1):
        exx = ex + sgn * 0.62 * u
        if eyes == 'happy':
            ctx.new_path(); ctx.arc(exx, ey + 0.1 * u, 0.22 * u, PI * 1.1, PI * 1.9)
            ctx.set_source_rgba(*INK); ctx.set_line_width(0.12 * u); ctx.stroke()
        elif eyes == 'shut':
            line(ctx, [(exx - 0.2 * u, ey), (exx + 0.2 * u, ey)], 0.11 * u)
        else:
            r = 0.2 * u if eyes == 'wide' else 0.16 * u
            if eyes == 'wide':
                shape(ctx, ellipse(exx, ey, 0.36 * u, 0.4 * u), WHITE, lw=ow * 0.6)
            shape(ctx, ellipse(exx, ey, r, r * 1.15), INK, ink=False)
            shape(ctx, ellipse(exx - 0.05 * u, ey - 0.07 * u, r * 0.32, r * 0.32), WHITE, ink=False)
        # brows
        b = p['brow']
        by_ = ey - 0.55 * u
        line(ctx, [(exx - 0.25 * u, by_ + sgn * b * 0.14 * u), (exx + 0.25 * u, by_ - sgn * b * 0.14 * u)], 0.11 * u)
    # cheeks
    for sgn in (-1, 1):
        shape(ctx, ellipse(ex + sgn * 1.05 * u, ey + 0.55 * u, 0.32 * u, 0.18 * u), (1.0, 0.45, 0.45, 0.25), ink=False)
    mx, my = ex, hy + 0.95 * u
    if 'mustache' in acc:
        col = hexc(acc['mustache'] if isinstance(acc.get('mustache'), str) else '#3a2a24')
        for sgn in (-1, 1):
            shape(ctx, ellipse(mx + sgn * 0.35 * u, my - 0.25 * u, 0.42 * u, 0.16 * u), col, lw=ow * 0.5)
    m = p['mouth']
    if m == 'o':
        shape(ctx, ellipse(mx, my + 0.05 * u, 0.2 * u, 0.26 * u), INK, ink=False)
    elif m == 'smile':
        ctx.new_path(); ctx.arc(mx, my - 0.3 * u, 0.42 * u, 0.2 * PI, 0.8 * PI)
        ctx.set_source_rgba(*INK); ctx.set_line_width(0.12 * u); ctx.stroke()
    elif m in ('open', 'laugh'):
        def mo(c):
            c.move_to(mx - 0.45 * u, my - 0.1 * u); c.line_to(mx + 0.45 * u, my - 0.1 * u)
            c.curve_to(mx + 0.45 * u, my + 0.55 * u, mx - 0.45 * u, my + 0.55 * u, mx - 0.45 * u, my - 0.1 * u); c.close_path()
        shape(ctx, mo, INK, ink=False)
        shape(ctx, ellipse(mx, my + 0.25 * u, 0.22 * u, 0.12 * u), hexc('#e05a6a'), ink=False)
    elif m == 'grin':
        shape(ctx, rrect(mx - 0.5 * u, my - 0.2 * u, 1.0 * u, 0.45 * u, 0.15 * u), WHITE, lw=ow * 0.6)
        for k in (-1, 0, 1):
            line(ctx, [(mx + k * 0.22 * u, my - 0.2 * u), (mx + k * 0.22 * u, my + 0.25 * u)], 0.05 * u)
        line(ctx, [(mx - 0.5 * u, my + 0.02 * u), (mx + 0.5 * u, my + 0.02 * u)], 0.05 * u)
    elif m == 'frown':
        ctx.new_path(); ctx.arc(mx, my + 0.35 * u, 0.35 * u, 1.2 * PI, 1.8 * PI)
        ctx.set_source_rgba(*INK); ctx.set_line_width(0.11 * u); ctx.stroke()
    else:
        line(ctx, [(mx - 0.25 * u, my), (mx + 0.25 * u, my)], 0.1 * u)
    # hats: reuse style-1 hats, scaled to the bigger head
    ctx.save(); ctx.translate(0, hy); ctx.scale(1.42, 1.22); ctx.translate(0, -hy + 0.05 * u)
    _hats(ctx, {k: v for k, v in acc.items() if k not in ('beard', 'specs')}, p, u, hy, f, ow / 1.3, ex / 1.42)
    ctx.restore()
    if 'helmet' in acc:
        col = hexc(acc['helmet'] if isinstance(acc.get('helmet'), str) else '#9aa4b4')
        def hm(c):
            c.move_to(-2.15 * u, hy - 0.2 * u)
            c.curve_to(-2.2 * u, hy - 2.9 * u, 2.2 * u, hy - 2.9 * u, 2.15 * u, hy - 0.2 * u); c.close_path()
        shape(ctx, hm, col, lw=ow)
        shape(ctx, rrect(-2.3 * u, hy - 0.55 * u, 4.6 * u, 0.5 * u, 0.2 * u), hexc('#e0b040'), lw=ow * 0.8)
    if 'shako' in acc:
        col = hexc(acc['shako'] if isinstance(acc.get('shako'), str) else '#1e2a3a')
        shape(ctx, poly([(-1.75 * u, hy - 1.0 * u), (1.75 * u, hy - 1.0 * u), (1.95 * u, hy - 3.4 * u), (-1.95 * u, hy - 3.4 * u)]), col, lw=ow)
        shape(ctx, rrect(-1.9 * u, hy - 1.25 * u, 3.8 * u, 0.4 * u, 0.15 * u), hexc('#14141e'), lw=ow * 0.7)
        shape(ctx, poly([(f * 0.3 * u, hy - 0.95 * u), (f * 2.3 * u, hy - 0.75 * u), (f * 1.6 * u, hy - 1.15 * u)]), hexc('#14141e'), lw=ow * 0.6)
        shape(ctx, ellipse(0, hy - 3.65 * u, 0.32 * u, 0.32 * u), hexc(acc.get('pompom', '#2a8a4a')), lw=ow * 0.6)
    if 'specs' in acc:
        for sgn in (-1, 1):
            ctx.new_path(); ctx.arc(ex + sgn * 0.62 * u, ey, 0.42 * u, 0, 2 * PI)
            ctx.set_source_rgba(*INK); ctx.set_line_width(0.1 * u); ctx.stroke()
        line(ctx, [(ex - 0.2 * u, ey), (ex + 0.2 * u, ey)], 0.08 * u)
    # front arm (+ items)
    fr = arm_pts(f, p['armR'] if f > 0 else p['armL'], p['elbR'] if f > 0 else p['elbL'])
    hx_, hy_ = fr[2]
    if p['item'] == 'musket':
        ctx.save(); ctx.translate(hx_, hy_); ctx.rotate(p['item_ang'])
        shape(ctx, rrect(-0.15 * u, -6.0 * u, 0.3 * u, 6.8 * u, 0.1 * u), hexc('#8a5a34'), lw=ow * 0.7)
        line(ctx, [(0, -6.0 * u), (0, -7.0 * u)], 0.14 * u, hexc('#9aa4b4'))
        ctx.restore()
    draw_arm(fr)
    ctx.restore()
    return (x + hx_, y + hy_)

# ---------------- "punch" look: richer colour, deeper blacks (Rick's-Clips-like) ----------------
def punch(rgb, contrast=1.18, vib=0.55, crush=0.03):
    rgb = np.clip(rgb, 0, 1)
    rgb = 0.5 + (rgb - 0.5) * contrast
    mx = rgb.max(axis=2, keepdims=True); mn = rgb.min(axis=2, keepdims=True)
    s = mx - mn
    g = rgb.mean(axis=2, keepdims=True)
    rgb = g + (rgb - g) * (1 + vib * (1 - s))
    return (rgb - crush) / (1 - crush)
