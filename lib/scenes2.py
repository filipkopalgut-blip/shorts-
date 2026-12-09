from common import *
import sys
from scenes1 import crowd, floor_planks, sky, cloud, particles, rope, bricks

BRO = {'tricorn': 1, 'wig': 1}
BRO2 = {'tricorn': 1}
BRO_COAT = '#3f6fa8'
BRO2_COAT = '#b5465f'

# ---------------- animals ----------------
def blob(ctx, circles, fill, ow):
    ctx.new_path()
    for (x, y, r) in circles:
        ctx.new_sub_path(); ctx.arc(x, y, r + ow / 2, 0, 2 * PI)
    ctx.set_source_rgba(*INK); ctx.fill()
    ctx.new_path()
    for (x, y, r) in circles:
        ctx.new_sub_path(); ctx.arc(x, y, r - ow / 2, 0, 2 * PI)
    ctx.set_source_rgba(*fill); ctx.fill()

def sheep(ctx, x, y, h, face=1, breathe=0.0, walk=0.0, look=(0, 0), shadow=True):
    u = h / 10; ow = max(1.5, 0.35 * u)
    if shadow:
        shape(ctx, ellipse(x, y, 6 * u, 1.1 * u), (0.08, 0.05, 0.2, 0.3), ink=False)
    sw = math.sin(walk * 2 * PI) * 0.8 * u
    for dx, ph in ((-3.2, sw), (-1.6, -sw), (1.6, sw), (3.2, -sw)):
        line(ctx, [(x + dx * u, y - 4 * u), (x + dx * u + ph, y)], 0.9 * u)
    b = 1 + 0.06 * breathe
    cy = y - 6 * u
    circ = [(x + dx * u * b, cy + dy * u * b, r * u * b) for dx, dy, r in
            ((0, 0, 3.2), (-2.8, 0.4, 2.4), (2.8, 0.4, 2.4), (-1.5, -2.2, 2.2), (1.5, -2.2, 2.2), (0, 1.4, 2.4), (-3.6, -1.2, 1.7), (3.4, -1.3, 1.7))]
    blob(ctx, circ, hexc('#fbf8f2'), ow)
    ctx.save(); ctx.new_path()
    for (cx_, cy_, r) in circ:
        ctx.new_sub_path(); ctx.arc(cx_, cy_, r - ow / 2, 0, 2 * PI)
    ctx.clip(); texture(ctx, 'noise', 0.35, 0.6); ctx.restore()
    hx, hy = x + face * 5.2 * u, cy - 1.8 * u
    shape(ctx, ellipse(hx - face * 1.1 * u, hy - 1.2 * u, 1.0 * u, 0.5 * u), hexc('#3a3040'), lw=ow * 0.6)
    shape(ctx, ellipse(hx, hy, 1.7 * u, 2.1 * u), hexc('#3a3040'), lw=ow)
    for sgn in (-1, 1):
        shape(ctx, ellipse(hx + sgn * 0.6 * u + face * 0.3 * u + look[0] * u, hy - 0.5 * u + look[1] * u, 0.38 * u, 0.42 * u), WHITE, ink=False)
        shape(ctx, ellipse(hx + sgn * 0.6 * u + face * 0.42 * u + look[0] * u, hy - 0.45 * u + look[1] * u, 0.17 * u, 0.2 * u), INK, ink=False)
    blob(ctx, [(hx + i * 0.8 * u, hy - 2.0 * u, 0.75 * u) for i in (-1, 0, 1)], hexc('#fbf8f2'), ow * 0.7)

def duck(ctx, x, y, h, face=1, flap=0.0, look=(0, 0), shadow=True):
    u = h / 10; ow = max(1.5, 0.35 * u)
    if shadow:
        shape(ctx, ellipse(x, y, 4.5 * u, 0.9 * u), (0.08, 0.05, 0.2, 0.3), ink=False)
    for dx in (-0.8, 0.8):
        line(ctx, [(x + dx * u, y - 2.4 * u), (x + dx * u, y - 0.2 * u)], 0.55 * u, hexc('#e8902a'))
        shape(ctx, ellipse(x + dx * u + face * 0.6 * u, y - 0.2 * u, 0.9 * u, 0.3 * u), hexc('#e8902a'), lw=ow * 0.6)
    def body(c):
        c.move_to(x - face * 4.8 * u, y - 6.2 * u)
        c.curve_to(x - face * 3.5 * u, y - 1.0 * u, x + face * 3.8 * u, y - 1.2 * u, x + face * 3.6 * u, y - 4.6 * u)
        c.curve_to(x + face * 2.0 * u, y - 5.2 * u, x - face * 2.0 * u, y - 4.4 * u, x - face * 4.8 * u, y - 6.2 * u)
        c.close_path()
    shape(ctx, body, hexc('#b8b4b0'), lw=ow, tex='noise', tex_alpha=0.3)
    shape(ctx, ellipse(x + face * 2.4 * u, y - 4.3 * u, 1.6 * u, 1.3 * u), hexc('#8a4a2a'), lw=ow * 0.8)
    hx, hy = x + face * 2.8 * u, y - 7.0 * u
    shape(ctx, rect(hx - 0.7 * u, hy, 1.4 * u, 2.4 * u), hexc('#2a7a4a'), lw=ow * 0.8)
    line(ctx, [(hx - 0.8 * u, hy + 1.9 * u), (hx + 0.8 * u, hy + 1.9 * u)], 0.35 * u, hexc('#fbf8f2'))
    shape(ctx, ellipse(hx, hy, 1.7 * u, 1.6 * u), hexc('#2a7a4a'), lw=ow)
    shape(ctx, poly([(hx + face * 1.3 * u, hy - 0.1 * u), (hx + face * 3.4 * u, hy + 0.3 * u), (hx + face * 1.3 * u, hy + 0.8 * u)]), hexc('#f2a33a'), lw=ow * 0.8)
    shape(ctx, ellipse(hx + face * 0.5 * u + look[0] * u, hy - 0.4 * u + look[1] * u, 0.32 * u, 0.36 * u), WHITE, ink=False)
    shape(ctx, ellipse(hx + face * 0.58 * u + look[0] * u, hy - 0.38 * u + look[1] * u, 0.16 * u, 0.19 * u), INK, ink=False)
    a = flap * 1.0
    ctx.save(); ctx.translate(x - face * 0.4 * u, y - 4.2 * u); ctx.rotate(-face * a)
    shape(ctx, ellipse(-face * 1.0 * u, 0, 2.4 * u, 1.2 * u), hexc('#8a8a96'), lw=ow * 0.8)
    shape(ctx, ellipse(-face * 1.6 * u, 0.3 * u, 0.9 * u, 0.4 * u), hexc('#3a5ac8'), lw=ow * 0.5)
    ctx.restore()

def rooster(ctx, x, y, h, face=1, shake=0.0, look=(0, 0), shadow=True, t=0.0):
    u = h / 10; ow = max(1.5, 0.35 * u)
    jx = math.sin(t * 60) * shake * 0.3 * u
    x = x + jx
    if shadow:
        shape(ctx, ellipse(x, y, 4 * u, 0.8 * u), (0.08, 0.05, 0.2, 0.3), ink=False)
    for dx in (-0.6, 0.6):
        line(ctx, [(x + dx * u, y - 3.0 * u), (x + dx * u, y)], 0.45 * u, hexc('#e8b02a'))
    # tail
    for k, col in enumerate(('#1f4a3a', '#2a6a4a', '#1a2a3a')):
        ctx.new_path()
        ctx.move_to(x - face * 2.0 * u, y - 5.0 * u)
        ctx.curve_to(x - face * (4.5 + k) * u, y - (9 - k) * u, x - face * (6 - k * 0.5) * u, y - (6 - k) * u, x - face * (5 - k * 0.6) * u, y - (3.5 - k * 0.3) * u)
        ctx.set_source_rgba(*INK); ctx.set_line_width(1.3 * u); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke_preserve()
        ctx.set_source_rgba(*hexc(col)); ctx.set_line_width(0.9 * u); ctx.stroke()
    shape(ctx, ellipse(x, y - 4.6 * u, 3.0 * u, 2.3 * u), hexc('#c8622a'), lw=ow, tex='noise', tex_alpha=0.3)
    shape(ctx, ellipse(x - face * 0.6 * u, y - 4.4 * u, 1.8 * u, 1.0 * u), hexc('#9a3a1a'), lw=ow * 0.7)
    hx, hy = x + face * 2.2 * u, y - 7.6 * u
    shape(ctx, rrect(hx - 0.9 * u, hy, 1.8 * u, 2.8 * u, 0.8 * u), hexc('#d9742a'), lw=ow)
    for i in range(3):
        shape(ctx, ellipse(hx - 0.6 * u + i * 0.6 * u, hy - 1.4 * u, 0.5 * u, 0.6 * u), hexc('#e23a3a'), lw=ow * 0.6)
    shape(ctx, ellipse(hx, hy, 1.4 * u, 1.4 * u), hexc('#d9742a'), lw=ow)
    shape(ctx, poly([(hx + face * 1.2 * u, hy - 0.2 * u), (hx + face * 2.4 * u, hy + 0.3 * u), (hx + face * 1.2 * u, hy + 0.6 * u)]), hexc('#f2c14e'), lw=ow * 0.7)
    shape(ctx, ellipse(hx + face * 0.9 * u, hy + 1.2 * u, 0.4 * u, 0.6 * u), hexc('#e23a3a'), lw=ow * 0.6)
    shape(ctx, ellipse(hx + face * 0.4 * u + look[0] * u, hy - 0.3 * u + look[1] * u, 0.32 * u, 0.36 * u), WHITE, ink=False)
    shape(ctx, ellipse(hx + face * 0.5 * u + look[0] * u, hy - 0.25 * u + look[1] * u, 0.15 * u, 0.17 * u), INK, ink=False)

# ---------------- balloon ----------------
def balloon_path(cx, top, w, h, sx=1.0):
    nw = 0.16 * w; ny = top + h
    def f(c):
        c.move_to(cx - nw * sx, ny)
        c.curve_to(cx - (nw + 40) * sx, ny - 0.25 * h, cx - w / 2 * sx, top + 0.62 * h, cx - w / 2 * sx, top + 0.42 * h)
        c.curve_to(cx - w / 2 * sx, top + 0.05 * h, cx - 0.3 * w * sx, top, cx, top)
        c.curve_to(cx + 0.3 * w * sx, top, cx + w / 2 * sx, top + 0.05 * h, cx + w / 2 * sx, top + 0.42 * h)
        c.curve_to(cx + w / 2 * sx, top + 0.62 * h, cx + (nw + 40) * sx, ny - 0.25 * h, cx + nw * sx, ny)
        c.close_path()
    return f

def balloon(ctx, cx, top, w, h, t, cut=False, deflate=0.0):
    ny = top + h; nw = 0.16 * w
    p = balloon_path(cx, top, w, h)
    if cut:
        shape(ctx, p, hexc('#2a3a7a', 0.55), lw=7)
        return (cx, ny, nw)
    shape(ctx, p, None, lw=6, grad=lingrad(cx - w / 2, top, cx + w / 2, ny, [(0, hexc('#4a7fd0')), (0.6, hexc('#2f5aa8')), (1, hexc('#1f3a7a'))]))
    ctx.save(); ctx.new_path(); p(ctx); ctx.clip()
    texture(ctx, 'noise', 0.3, 1.5)
    for s in (0.25, 0.5, 0.75):
        ctx.new_path(); balloon_path(cx, top, w, h, s)(ctx)
        ctx.set_source_rgba(*hexc('#1a2a5a', 0.6)); ctx.set_line_width(3); ctx.stroke()
    for (yy, hh) in ((top + 0.30 * h, 50), (top + 0.55 * h, 70), (top + 0.78 * h, 36)):
        ctx.rectangle(cx - w, yy, 2 * w, hh); ctx.set_source_rgba(*hexc('#f2c14e')); ctx.fill()
        ctx.move_to(cx - w, yy); ctx.line_to(cx + w, yy); ctx.move_to(cx - w, yy + hh); ctx.line_to(cx + w, yy + hh)
        ctx.set_source_rgba(*INK); ctx.set_line_width(3); ctx.stroke()
    for i in range(-3, 4):
        sx_ = cx + i * w * 0.14
        shape(ctx, ellipse(sx_, top + 0.585 * h, 22, 22), hexc('#c8323c'), lw=3)
    for i in range(-2, 3):
        sx_ = cx + i * w * 0.17
        yy = top + 0.16 * h
        pts = []
        for k in range(10):
            r = 34 if k % 2 == 0 else 15
            a = k / 10 * 2 * PI - PI / 2
            pts.append((sx_ + r * math.cos(a), yy + r * math.sin(a)))
        shape(ctx, poly(pts), hexc('#f2c14e'), lw=2.5)
    # highlight
    ctx.set_source(radgrad(cx - w * 0.2, top + h * 0.25, 10, w * 0.5, [(0, hexc('#ffffff', 0.35)), (1, hexc('#ffffff', 0))]))
    ctx.paint()
    ctx.restore()
    shape(ctx, p, (0, 0, 0, 0), lw=6)
    shape(ctx, rrect(cx - nw - 14, ny - 10, 2 * nw + 28, 30, 10), hexc('#8a5a34'), lw=4, tex='streak')
    return (cx, ny, nw)

def flames(ctx, x, y, s, t, glow_a=0.6):
    glow(ctx, x, y - s * 0.6, s * 3.2, hexc('#ffb04a'), glow_a)
    for k, (col, sc) in enumerate((('#e8502a', 1.0), ('#f2a33a', 0.72), ('#fff0a0', 0.42))):
        for j in range(3):
            ph = t * 9 + j * 2.1 + k
            fx = x + (j - 1) * s * 0.35 * sc
            hh = s * sc * (1.2 + 0.25 * math.sin(ph))
            ww = s * 0.36 * sc
            def fl(c, fx=fx, hh=hh, ww=ww, ph=ph):
                c.move_to(fx - ww, y)
                c.curve_to(fx - ww * 1.2, y - hh * 0.5, fx + math.sin(ph) * ww * 0.6, y - hh * 0.7, fx + math.sin(ph * 1.3) * ww * 0.4, y - hh)
                c.curve_to(fx + ww * 0.3, y - hh * 0.6, fx + ww * 1.2, y - hh * 0.4, fx + ww, y)
                c.close_path()
            shape(ctx, fl, hexc(col), ink=(k == 0), lw=3)

def cage(ctx, x, y, w, h, t, animals=True, door=0.0, close=False, sheep_in=True):
    """cage hanging; (x,y) = bottom center"""
    shape(ctx, rrect(x - w / 2, y - h, w, h, 18), hexc('#c99a55', 0.35), lw=4)
    if animals:
        if sheep_in:
            sheep(ctx, x - w * 0.12, y - 6, h * 0.55, face=-1, breathe=math.sin(t * 5), look=(-0.2, 0))
        duck(ctx, x + w * 0.3, y - 6, h * 0.36, face=-1, flap=0.3 * max(0, math.sin(t * 7)))
        line(ctx, [(x + w * 0.12, y - h * 0.5), (x + w * 0.48, y - h * 0.5)], 7, hexc('#8a5a34'))
        rooster(ctx, x + w * 0.3, y - h * 0.5, h * 0.38, face=-1, shake=0.6, t=t)
    for k in range(9):
        xx = x - w / 2 + 10 + k * (w - 20) / 8
        line(ctx, [(xx, y - h + 8), (xx, y - 4)], 6, hexc('#8a5a34'))
    for yy in (y - h + 10, y - h * 0.5, y - 6):
        line(ctx, [(x - w / 2, yy), (x + w / 2, yy)], 8, hexc('#a8743f'))
    ctx.new_path(); ctx.arc(x, y - h - 30, 24, 0, 2 * PI); ctx.set_source_rgba(*INK); ctx.set_line_width(6); ctx.stroke()

# ============ COURT: Versailles launch (day) ============
CAGE = (1000, 1620, 260, 200)

def court_bg(ctx, t):
    sky(ctx, -800, -1500, 2600, 1700, [(0, hexc('#3f7fc8')), (0.7, hexc('#8cc0e8')), (1, hexc('#d8ecf6'))])
    for (x, y, s) in ((0, 250, 140), (1450, 120, 170), (900, 700, 90)):
        cloud(ctx, x + t * 12, y, s, hexc('#ffffff'), 0.95)
        cloud(ctx, x + t * 12 + 20, y + s * 0.35, s * 0.8, hexc('#d6e2f4'), 0.8)
    # palace facade
    base = 1700
    shape(ctx, rect(-900, 1150, 3000, base - 1150), hexc('#e8d2a8'), lw=5, tex='noise', tex_alpha=0.45)
    shape(ctx, poly([(-920, 1150), (2120, 1150), (2050, 1030), (-850, 1030)]), hexc('#4a5a8a'), lw=5)
    for x in range(-860, 2100, 110):
        shape(ctx, rrect(x, 1220, 60, 150, 26), hexc('#7aa6d0'), lw=3)
        shape(ctx, rrect(x, 1430, 60, 190, 26), hexc('#7aa6d0'), lw=3)
        line(ctx, [(x - 25, 1180), (x - 25, base)], 5, hexc('#c9b088'))
    line(ctx, [(-900, 1400), (2100, 1400)], 6, hexc('#c9a35a'))
    shape(ctx, poly([(400, 1030), (1200, 1030), (800, 900)]), hexc('#e8d2a8'), lw=5)
    shape(ctx, ellipse(800, 985, 30, 30), hexc('#f2c14e'), lw=3)
    crowd(ctx, 61, [(base + 30, 150, 26, -700, 2000)], t, 'murmur', 0.5, 0)
    ctx.rectangle(-900, 800, 3000, 1000)
    ctx.set_source(lingrad(0, 900, 0, 1750, [(0, hexc('#eaf2f8', 0)), (1, hexc('#eaf2f8', 0.35))])); ctx.fill()

def court_mid(ctx, t):
    ground = 1950
    shape(ctx, rect(-900, 1720, 3000, 1600), hexc('#d8c090'), lw=4, tex='noise', tex_alpha=0.6, tex_sx=2)
    for k in range(12):
        yy = 1740 + k * k * 12
        line(ctx, [(-900, yy), (2100, yy)], 2, hexc('#a88a5a', 0.45))
    # scaffold poles
    for x in (330, 1270):
        shape(ctx, rect(x - 18, 150, 36, ground - 150), hexc('#8a5a34'), lw=4, tex='streak')
    line(ctx, [(330, 170), (1270, 170)], 10, hexc('#6b4a33'))
    # balloon (tethered, gentle sway; lifts at end? no)
    sway = math.sin(t * 1.3) * 8
    cx, ny, nw = balloon(ctx, 800 + sway, 230, 760, 980, t)
    for sx in (-1, 1):
        rope(ctx, [(330, 300), (cx - 300, 600)], lw=5)
        rope(ctx, [(1270, 300), (cx + 300, 600)], lw=5)
    # brazier fire under neck
    shape(ctx, poly([(700, 1700), (900, 1700), (860, 1800), (740, 1800)]), hexc('#4a4a5a'), lw=4)
    shape(ctx, rect(780, 1800, 40, 150), hexc('#4a4a5a'), lw=4)
    flames(ctx, 800, 1700, 120, t, 0.55)
    # smoke/heat into neck
    for k in range(6):
        a = ((t * 0.8 + k / 6) % 1)
        shape(ctx, ellipse(800 + math.sin(t * 2 + k) * 20, 1650 - a * 360, 40 + 40 * a, 30 + 30 * a), hexc('#d8d0d8', 0.5 * (1 - a)), ink=False)
    # cage hanging from neck ring
    x, y, w, h = CAGE
    rope(ctx, [(cx + nw, ny + 10), (x, y - h - 50)], lw=5)
    cage(ctx, x, y, w, h, t, animals=True, sheep_in=t > 1.05)
    # brother lifting sheep in (frame 0 act), second brother tending fire
    if t < 1.1:
        k = smooth(t / 1.1)
        person(ctx, 1260, ground, 360, BRO_COAT, BRO, dict(face=-1, armL=lerp(100, 135, k), elbL=-25, armR=-lerp(80, 120, k), elbR=25, look=(-0.3, -0.2), mouth='flat', lean=-0.05))
        sheep(ctx, lerp(1150, x - w * 0.12, k), lerp(1760, y - 6, k), h * 0.55, face=-1, breathe=0, look=(-0.2, -0.1), shadow=False)
    else:
        person(ctx, 1260, ground, 360, BRO_COAT, BRO, dict(face=-1, armL=20, armR=20, look=(-0.2, -0.25), mouth='smile' if t > 13 else 'flat'))
    person(ctx, 560, ground + 20, 370, BRO2_COAT, BRO2, dict(face=1, armR=70, elbR=-30, armL=20, look=(0.2, -0.1)))
    # king & queen dais (left foreground)
    shape(ctx, rect(-560, 2040, 520, 90), hexc('#b5465f'), lw=4, tex='noise')
    shape(ctx, rect(-560, 2130, 520, 60), hexc('#8a3050'), lw=4)
    shape(ctx, poly([(-600, 1580), (0, 1580), (-40, 1640), (-560, 1640)]), hexc('#3f5fa8'), lw=4)
    for x in (-560, -60):
        line(ctx, [(x, 1640), (x, 2040)], 8, hexc('#d6a24a'))
    person(ctx, -400, 2050, 360, '#3f5fa8', {'crown': 1, 'wig': 1, 'buttons': 1}, dict(face=1, look=(0.25, -0.2), mouth='o' if t > 6.2 else 'flat', armR=30, armL=20))
    person(ctx, -200, 2050, 330, '#e7a6b8', {'tallwig': 1, 'dress': 1}, dict(face=1, look=(0.25, -0.2), mouth='flat', armR=60, elbR=-80))
    # front crowd
    crowd(ctx, 62, [(2350, 420, 7, -500, 2100), (2620, 500, 6, -500, 2100)], t, 'murmur', 1, 0, bob=0.6)
    particles(ctx, 6, 40, (-200, 300, 1800, 2200), t, size=3, a=0.3)

COURT = dict(name='court', bg=court_bg, mid=court_mid, p_bg=0.75, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.74, 0.72, 0.72), sat=1.35), bloom=0.25)

# ============ HIGH SKY (dusk) ============
def high_bg(ctx, t):
    sky(ctx, -800, -2600, 2600, 2400, [(0, hexc('#0c1238')), (0.35, hexc('#1e2a70')), (0.6, hexc('#5a4aa0')), (0.85, hexc('#e08a9a')), (1, hexc('#ffc89a'))])
    rng = np.random.default_rng(4)
    for i in range(140):
        x, y = rng.uniform(-800, 2400), rng.uniform(-2600, 300)
        shape(ctx, ellipse(x, y, 2.5, 2.5), hexc('#ffffff', (0.3 + 0.6 * abs(math.sin(t * 2 + i))) * clamp((600 - y) / 1200)), ink=False)

def high_mid(ctx, t):
    for (x, y, s, c) in ((-200, 1950, 260, '#f4b0c0'), (500, 2050, 300, '#f8c0b0'), (1300, 1950, 280, '#f4b0c0'), (900, 2250, 320, '#ffd0b0'), (100, 2300, 300, '#ffd0b0'), (1700, 2250, 300, '#f8c0b0')):
        cloud(ctx, x + t * 8, y, s, hexc(c), 1.0)
        cloud(ctx, x + t * 8 + 30, y - s * 0.3, s * 0.7, hexc('#ffffff'), 0.5)
    # birds far below upper sky (they turn back)
    for k in range(6):
        bx = 300 + k * 90 + t * 30
        by = 1600 + 30 * math.sin(k)
        w = 22
        line(ctx, [(bx - w, by - 8 * math.sin(t * 12 + k)), (bx, by), (bx + w, by - 8 * math.sin(t * 12 + k))], 4)
    # dotted ceiling line: where birds stop
    glow(ctx, 800, 300, 900, hexc('#8a9aff'), 0.12)

HIGH = dict(name='high', bg=high_bg, mid=high_mid, p_bg=0.6, anchor=(800, 1300),
            grade=dict(lift=(0.07, 0.06, 0.18), gain=(0.8, 0.8, 0.86), sat=1.2), bloom=0.4)

# ============ OBSERVATORY roof (sunset) ============
def obs_bg(ctx, t):
    sky(ctx, -800, -1500, 2600, 1900, [(0, hexc('#5a4aa0')), (0.4, hexc('#c27aa6')), (0.7, hexc('#f2a36b')), (1, hexc('#ffe0a0'))])
    glow(ctx, 300, 1400, 600, hexc('#ffe3a0'), 0.8)
    shape(ctx, ellipse(300, 1400, 120, 120), hexc('#fff4d6'), ink=False)
    for (x, y, s) in ((1200, 400, 150), (300, 200, 110)):
        cloud(ctx, x + t * 6, y, s, hexc('#b78bc4'), 0.85)
    # paris rooftops silhouettes
    for i in range(14):
        x = -700 + i * 220
        hh = 250 + (i * 97 % 180)
        shape(ctx, rect(x, 1750 - hh, 200, hh + 300), hexc('#6a4a7a'), lw=3)
        shape(ctx, poly([(x - 10, 1750 - hh), (x + 210, 1750 - hh), (x + 150, 1680 - hh), (x + 50, 1680 - hh)]), hexc('#4a3a6a'), lw=3)
    ctx.rectangle(-800, 1000, 2600, 1100)
    ctx.set_source(lingrad(0, 1100, 0, 1900, [(0, hexc('#f2b38a', 0)), (1, hexc('#f2b38a', 0.55))])); ctx.fill()

def obs_mid(ctx, t):
    roof = 1950
    shape(ctx, rect(-800, roof, 2600, 1200), hexc('#7a5a7a'), lw=4, tex='noise', tex_alpha=0.5, tex_sx=1.5)
    for x in range(-800, 1800, 60):
        line(ctx, [(x, roof), (x - 100, roof + 1200)], 2, hexc('#4a3a5a', 0.5))
    # dome
    def dome(c):
        c.move_to(900, roof); c.line_to(900, 1500); c.arc(1250, 1500, 350, PI, 2 * PI); c.line_to(1600, roof); c.close_path()
    shape(ctx, dome, hexc('#c9b8d8'), lw=5, tex='noise', tex_alpha=0.4)
    shape(ctx, rect(1200, 1150, 100, 800), hexc('#3a2a4a'), lw=4)
    # telescope + scientist
    ctx.save(); ctx.translate(560, 1620); ctx.rotate(-0.95)
    shape(ctx, rrect(-40, -40, 520, 80, 30), hexc('#d6a24a'), lw=4)
    shape(ctx, rrect(440, -55, 90, 110, 20), hexc('#b8862a'), lw=4)
    ctx.restore()
    line(ctx, [(560, 1620), (480, roof), (640, roof)], 8)
    line(ctx, [(560, 1620), (560, roof)], 8)
    look_up = smooth((t - 9.6) / 0.4)
    person(ctx, 420, roof, 430, '#4c8f6a', {'wig': 1, 'specs': 1}, dict(face=1, look=(0.2, lerp(0, -0.35, look_up)), mouth='o' if t > 11.0 else 'flat', armR=lerp(30, 120, look_up), elbR=-40, armL=20))
    # papers flying
    for k in range(3):
        a = ((t * 0.4 + k / 3) % 1)
        ctx.save(); ctx.translate(200 + a * 900, 1900 - a * 700 + 60 * math.sin(a * 9 + k)); ctx.rotate(a * 5 + k)
        shape(ctx, rect(-40, -50, 80, 100), hexc('#f4ead2'), lw=3)
        for j in range(4):
            line(ctx, [(-28, -32 + j * 20), (28, -32 + j * 20)], 2, hexc('#6a5a8a'))
        ctx.restore()

OBS = dict(name='obs', bg=obs_bg, mid=obs_mid, p_bg=0.5, anchor=(800, 1300),
           grade=dict(lift=(0.08, 0.04, 0.15), gain=(0.78, 0.72, 0.76), sat=1.3), bloom=0.35)

# ============ SECTION: inside the balloon (night blue) ============
def sec_rise(t):
    return -ease_in((t - 20.85) / 1.0) * 700 if t > 20.85 else 0.0

def sec_bg(ctx, t):
    sky(ctx, -800, -2000, 2600, 3200, [(0, hexc('#0f1640')), (0.6, hexc('#24307a')), (1, hexc('#3a3a8a'))])
    rng = np.random.default_rng(8)
    for i in range(100):
        x, y = rng.uniform(-800, 2400), rng.uniform(-2000, 2800)
        shape(ctx, ellipse(x, y, 2.4, 2.4), hexc('#ffffff', 0.3 + 0.5 * abs(math.sin(t * 2 + i))), ink=False)

def sec_mid(ctx, t):
    dy = sec_rise(t)
    rng = np.random.default_rng(12)
    # cold air outside: dense blue dots, slow
    top, w, h, cx = 300 + dy, 900, 1150, 800
    ctx.save()
    ctx.rectangle(-900, -2500, 3000, 6000)
    ctx.new_sub_path(); balloon_path(cx, top, w, h)(ctx)
    ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.clip()
    for i in range(700):
        r = rng.random(3)
        x = -700 + r[0] * 3100 + math.sin(t * 1.5 + i) * 6
        y = -800 + r[1] * 3600 + math.cos(t * 1.3 + i) * 6
        shape(ctx, ellipse(x, y, 9, 9), hexc('#7ab8ff', 0.85), ink=False)
    ctx.restore()
    balloon(ctx, cx, top, w, h, t, cut=True)
    # hot air inside: sparse orange dots, fast
    ctx.save(); ctx.new_path(); balloon_path(cx, top, w, h)(ctx); ctx.clip()
    glow(ctx, cx, top + h, 900, hexc('#ff8a3a'), 0.35)
    heat = smooth((t - 16.8) / 1.2)
    n = int(20 + 70 * heat)
    for i in range(n):
        r = rng.random(4)
        x = cx - w / 2 + ((r[0] * w + math.sin(t * 7 + i * 3) * 60 * (1 + r[2])) % w)
        y = top + ((r[1] * h - t * 260 * (0.5 + r[3])) % h)
        shape(ctx, ellipse(x, y, 10, 10), hexc('#ffb04a', 0.95), ink=False)
        line(ctx, [(x, y + 12), (x - math.sin(t * 7 + i * 3) * 10, y + 34)], 4, hexc('#ffb04a', 0.4))
    ctx.restore()
    shape(ctx, balloon_path(cx, top, w, h), (0, 0, 0, 0), lw=8)
    # neck & brazier
    ny = top + h
    shape(ctx, rrect(cx - 160, ny - 12, 320, 34, 12), hexc('#8a5a34'), lw=4, tex='streak')
    shape(ctx, poly([(cx - 90, ny + 120), (cx + 90, ny + 120), (cx + 60, ny + 190), (cx - 60, ny + 190)]), hexc('#4a4a5a'), lw=4)
    for sx in (-1, 1):
        line(ctx, [(cx + sx * 150, ny + 20), (cx + sx * 80, ny + 120)], 4)
    flames(ctx, cx, ny + 120, 90, t, 0.7)
    # scale arrows rising
    if t > 20.85:
        a = clamp((t - 20.85) / 0.3)
        for sx in (-1, 1):
            x = cx + sx * 560
            shape(ctx, poly([(x - 30, top + 600), (x + 30, top + 600), (x + 30, top + 450), (x + 60, top + 450), (x, top + 360), (x - 60, top + 450), (x - 30, top + 450)]), hexc('#ffd28a', a), lw=4)

SECTION = dict(name='section', bg=sec_bg, mid=sec_mid, p_bg=0.4, anchor=(800, 1200),
               grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=0.8), bloom=0.6)

# ============ FLIGHT over countryside (sunset) ============
def fl_bg(ctx, t):
    sky(ctx, -800, -1500, 2600, 1700, [(0, hexc('#5a5ab0')), (0.45, hexc('#d08ab0')), (0.75, hexc('#f8b07a')), (1, hexc('#ffe0a0'))])
    glow(ctx, 1200, 1350, 600, hexc('#ffe3a0'), 0.7)
    shape(ctx, ellipse(1200, 1350, 110, 110), hexc('#fff4d6'), ink=False)
    for (x, y, s) in ((200, 500, 160), (1300, 300, 140), (700, 900, 100)):
        cloud(ctx, x - t * 10, y, s, hexc('#c89ac8'), 0.85)
        cloud(ctx, x - t * 10, y + s * 0.3, s * 0.8, hexc('#f8c0a0'), 0.55)

def fl_mid(ctx, t):
    # hills & fields
    base = 1700
    for k, (col, yy, amp) in enumerate((('#8a7ab8', base - 60, 60), ('#6a9a6a', base + 80, 90), ('#4f8a5a', base + 260, 120))):
        pts = [(-900, 3400)]
        for i in range(0, 41):
            x = -900 + i * 80
            pts.append((x, yy + amp * math.sin(i * 0.4 + k * 2)))
        pts.append((2300, 3400))
        shape(ctx, poly(pts), hexc(col), lw=4, tex='noise', tex_alpha=0.4)
    for i in range(12):
        line(ctx, [(-900 + i * 280, base + 400), (-600 + i * 280, 3400)], 3, hexc('#3f7a4a', 0.5))
    # river
    ctx.new_path(); ctx.move_to(-900, base + 600); ctx.curve_to(200, base + 400, 600, base + 1200, 2200, base + 800)
    ctx.set_source_rgba(*INK); ctx.set_line_width(70); ctx.stroke_preserve(); ctx.set_source_rgba(*hexc('#ffc89a')); ctx.set_line_width(60); ctx.stroke()
    # trees (forest patch)
    rng = np.random.default_rng(5)
    for i in range(40):
        x = 900 + rng.random() * 900; y = base + 120 + rng.random() * 260
        shape(ctx, ellipse(x, y, 40, 46), hexc('#2f6a4a'), lw=3)
    # balloon descending toward forest
    u = clamp((t - 21.75) / 1.6)
    bx = lerp(500, 820, u); by = lerp(200, 520, u)
    cx, ny, nw = balloon(ctx, bx, by, 420, 540, t)
    rope(ctx, [(cx + nw, ny + 10), (cx + 40, ny + 120)], lw=4)
    cage(ctx, cx + 40, ny + 250, 140, 110, t)

FLIGHT = dict(name='flight', bg=fl_bg, mid=fl_mid, p_bg=0.4, anchor=(800, 1200),
              grade=dict(lift=(0.08, 0.04, 0.15), gain=(0.76, 0.72, 0.75), sat=1.3), bloom=0.4)

# ============ FOREST landing (golden evening) ============
def fo_bg(ctx, t):
    sky(ctx, -800, -1500, 2600, 1700, [(0, hexc('#4a5aa0')), (0.5, hexc('#e8a07a')), (1, hexc('#ffd89a'))])
    for i in range(16):
        x = -800 + i * 180
        shape(ctx, rect(x + 70, 900, 40, 900), hexc('#5a3a4a'), lw=3)
        shape(ctx, ellipse(x + 90, 900, 150, 260), hexc('#5a7a6a'), lw=3, tex='noise', tex_alpha=0.4)
    ctx.rectangle(-800, 300, 2600, 1600)
    ctx.set_source(lingrad(0, 500, 0, 1800, [(0, hexc('#ffd8a0', 0.1)), (1, hexc('#ffd8a0', 0.5))])); ctx.fill()

def fo_mid(ctx, t):
    ground = 1950
    shape(ctx, rect(-800, 1750, 2600, 1500), hexc('#7a9a4a'), lw=4, tex='noise', tex_alpha=0.6, tex_sx=2)
    # deflated balloon draped over trees, right
    def drape(c):
        c.move_to(900, 1760); c.curve_to(950, 1100, 1500, 950, 1700, 1300); c.curve_to(1800, 1500, 1700, 1700, 1500, 1760); c.close_path()
    defl = smooth((t - 23.3) / 1.4)
    ctx.save(); ctx.translate(0, (1 - defl) * -300); ctx.scale(1, 1)
    shape(ctx, drape, None, lw=6, grad=lingrad(900, 1000, 1700, 1760, [(0, hexc('#4a7fd0')), (1, hexc('#1f3a7a'))]))
    ctx.save(); ctx.new_path(); drape(ctx); ctx.clip()
    for yy in (1300, 1500):
        ctx.rectangle(800, yy, 1100, 50); ctx.set_source_rgba(*hexc('#f2c14e')); ctx.fill()
    ctx.restore()
    shape(ctx, drape, (0, 0, 0, 0), lw=6)
    ctx.restore()
    # foreground trees
    for (x, s) in ((-300, 1.3), (1750, 1.4)):
        shape(ctx, rect(x - 40 * s, 900, 80 * s, 1100), hexc('#5a3a3a'), lw=4, tex='streak')
        shape(ctx, ellipse(x, 900, 300 * s, 380 * s), hexc('#3f6a4a'), lw=4, tex='noise', tex_alpha=0.45)
    # cage on ground, door open, animals step out
    cy = min(ground, lerp(1400, ground, smooth((t - 23.25) / 1.2)))
    cx = 560
    shape(ctx, ellipse(cx, ground + 6, 190, 26), (0.08, 0.05, 0.2, 0.3), ink=False)
    out = smooth((t - 25.2) / 0.9)
    cage(ctx, cx, cy, 300, 230, t, animals=out < 0.05)
    if out >= 0.05:
        sheep(ctx, lerp(cx - 40, cx + 120, out), ground + 40, 150, face=1, walk=t * 1.5, breathe=math.sin(t * 5))
        duck(ctx, lerp(cx + 20, cx + 330, out), ground + 70, 95, face=1, flap=abs(math.sin(t * 8)) * 0.6)
        rooster(ctx, lerp(cx, cx + 230, out), ground + 120, 120, face=1, t=t)
    particles(ctx, 15, 50, (-300, 600, 1800, 2200), t, col=(1, 0.9, 0.6), size=3, drift=(5, -6), a=0.45)
    shaft_ = [(1300, 300), (1500, 300)]
    from scenes1 import shaft
    shaft(ctx, shaft_, [(400, 2400), (900, 2400)], hexc('#ffe0a0'), 0.35)

FOREST = dict(name='forest', bg=fo_bg, mid=fo_mid, p_bg=0.6, anchor=(800, 1300),
              grade=dict(lift=(0.07, 0.04, 0.13), gain=(0.84, 0.8, 0.77), sat=1.2), bloom=0.45)

# ============ PARIS night: first humans ============
def pa_bg(ctx, t):
    sky(ctx, -800, -2200, 2600, 2400, [(0, hexc('#0f1640')), (0.6, hexc('#2a3a8a')), (1, hexc('#8a6ab0'))])
    rng = np.random.default_rng(9)
    for i in range(120):
        x, y = rng.uniform(-800, 2400), rng.uniform(-2200, 1400)
        shape(ctx, ellipse(x, y, 2.5, 2.5), hexc('#ffffff', 0.3 + 0.6 * abs(math.sin(t * 2 + i))), ink=False)
    glow(ctx, 1250, 300, 450, hexc('#dfe8ff'), 0.45)
    shape(ctx, ellipse(1250, 300, 110, 110), hexc('#f6f7ff'), ink=False)

def pa_mid(ctx, t):
    base = 2150
    for i in range(16):
        x = -800 + i * 190
        hh = 260 + (i * 131 % 220)
        shape(ctx, rect(x, base - hh, 180, hh + 600), hexc('#3a3a6a'), lw=3)
        shape(ctx, poly([(x - 10, base - hh), (x + 190, base - hh), (x + 130, base - hh - 70), (x + 50, base - hh - 70)]), hexc('#2a2a5a'), lw=3)
        for r in range(3):
            if (i + r) % 2:
                shape(ctx, rect(x + 40, base - hh + 60 + r * 90, 40, 50), hexc('#ffd28a'), lw=2)
                glow(ctx, x + 60, base - hh + 85 + r * 90, 60, hexc('#ffb86a'), 0.3)
    ctx.rectangle(-800, 1200, 2600, 1300)
    ctx.set_source(lingrad(0, 1300, 0, 2200, [(0, hexc('#b07ab0', 0)), (1, hexc('#b07ab0', 0.4))])); ctx.fill()
    rise = smooth((t - 26.55) / 2.9) * 700
    cx, ny, nw = balloon(ctx, 800, 500 - rise, 640, 820, t)
    # gallery ring with two men
    shape(ctx, rrect(cx - 260, ny + 10, 520, 50, 20), hexc('#a8743f'), lw=5, tex='streak')
    for sx in (-1, 1):
        line(ctx, [(cx + sx * nw, ny), (cx + sx * 240, ny + 15)], 4)
    flames(ctx, cx, ny + 70, 50, t, 0.6)
    wave = math.sin(t * 8) * 25
    person(ctx, cx - 180, ny + 18, 230, BRO2_COAT, {'tricorn': 1, 'wig': 1}, dict(face=1, armR=150 + wave, elbR=20, armL=20, mouth='smile', look=(0.1, 0.2)))
    person(ctx, cx + 180, ny + 18, 230, '#4c8f6a', {'tricorn': 1}, dict(face=-1, armL=150 - wave, elbL=20, armR=20, mouth='open', look=(-0.1, 0.2)))
    shape(ctx, rrect(cx - 260, ny + 40, 520, 40, 16), hexc('#8a5a34'), lw=5)

PARIS = dict(name='paris', bg=pa_bg, mid=pa_mid, p_bg=0.45, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.05), bloom=0.6)
