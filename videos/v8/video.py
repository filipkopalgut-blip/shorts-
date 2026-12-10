from common import *
from scenes1 import particles
from scenes3 import *

DUR = 59.2
TURN, REVEAL, PAYOFF = 24.4, 45.7, 54.4

MB_COAT = '#1e2a4a'
MB = {'navycap': '#1e2a4a', 'buttons': 1}
PYKE_COAT = '#7a5a3a'
PYKE = {'beard': '#5a3a2a', 'specs': 1}
GENS = [('#7a6a3a', {'navycap': '#5a4a2a', 'mustache': '#6a6a6a', 'buttons': 1}),
        ('#2a3a5a', {'navycap': '#2a3a5a', 'specs': 1, 'buttons': 1}),
        ('#6a5a3a', {'cap': '#5a4a2a', 'beard': '#8a8a8a', 'buttons': 1}),
        ('#3a4a6a', {'navycap': '#3a4a6a', 'buttons': 1})]

def phase(t):
    if t < 24.4:
        return 0.0
    if t < 45.7:
        return 0.5
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#2f74d0')), (0.6, hexc('#8ec8f4')), (1, hexc('#eaf6fa'))],
            0.5: [(0, hexc('#5a4ab0')), (0.5, hexc('#f08aa0')), (1, hexc('#ffd09a'))],
            1.0: [(0, hexc('#0c1440')), (0.6, hexc('#243a8a')), (1, hexc('#5a4a9a'))]}[p]

def sky_dress(ctx, t, p):
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(p))
    if p == 0:
        for (x, y, s) in ((-100, 150, 150), (1200, -50, 180), (600, 380, 100)):
            cloud2(ctx, x + t * 10, y, s)
        glow(ctx, 1400, 0, 400, hexc('#fff8d0'), 0.6)
    elif p == 0.5:
        shape(ctx, ellipse(1250, 980, 160, 160), hexc('#ffd27a'), ink=False); glow(ctx, 1250, 980, 700, hexc('#ffb070'), 0.8)
    else:
        rng = np.random.default_rng(5)
        for k in range(80):
            x, y = rng.uniform(-1500, 3100), rng.uniform(-1400, 900)
            shape(ctx, ellipse(x, y, 4, 4), hexc('#ffffff', 0.4 + 0.5 * abs(math.sin(t * 2 + k))), ink=False)
        shape(ctx, ellipse(1350, 150, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1350, 150, 350, hexc('#dfe8ff'), 0.5)

def sea(ctx, y0, t, p, y1=3600):
    a, b = {0.0: ('#3aa0d8', '#1a5a9a'), 0.5: ('#c87a9a', '#4a3a7a'), 1.0: ('#2a4a8a', '#0a1430')}[p]
    shape(ctx, rect(-1600, y0, 4800, y1 - y0), hexc(a), ink=False, grad=lingrad(0, y0, 0, y0 + 1400, [(0, hexc(a)), (1, hexc(b))]))
    for k in range(16):
        yy = y0 + 10 + k * k * 7
        line(ctx, [(x, yy + 5 * math.sin(x * 0.01 + t * 1.5 + k)) for x in range(-1600, 3200, 60)], 2 + k * 0.35, hexc('#ffffff', 0.25))

def ice_block(ctx, x, y, s=1.0, kind='pyk'):
    """block resting on (x,y) bottom centre"""
    w = 260 * s
    if kind == 'pyk':
        col, top, side = '#e8e2d0', '#f8f4ea', '#c8c0a8'
    else:
        col, top, side = '#a8dcff', '#e0f4ff', '#78b8e8'
    shape(ctx, rect(x - w / 2, y - w, w, w), hexc(col), lw=5 * s, tex='noise', tex_alpha=0.4)
    shape(ctx, poly([(x - w / 2, y - w), (x - w / 2 + 50 * s, y - w - 40 * s), (x + w / 2 + 50 * s, y - w - 40 * s), (x + w / 2, y - w)]), hexc(top), lw=4 * s)
    shape(ctx, poly([(x + w / 2, y - w), (x + w / 2 + 50 * s, y - w - 40 * s), (x + w / 2 + 50 * s, y - 40 * s), (x + w / 2, y)]), hexc(side), lw=4 * s)
    rng = np.random.default_rng(3 if kind == 'pyk' else 4)
    if kind == 'pyk':
        for k in range(26):
            xx, yy = x + rng.uniform(-0.45, 0.45) * w, y - rng.uniform(0.05, 0.95) * w
            a = rng.uniform(0, PI)
            line(ctx, [(xx, yy), (xx + math.cos(a) * 18 * s, yy + math.sin(a) * 18 * s)], 3 * s, hexc('#a8845a'))
    else:
        line(ctx, [(x - w * 0.3, y - w * 0.8), (x - w * 0.1, y - w * 0.55)], 8 * s, hexc('#ffffff', 0.7))
        line(ctx, [(x - w * 0.32, y - w * 0.6), (x - w * 0.22, y - w * 0.48)], 6 * s, hexc('#ffffff', 0.6))

def shards(ctx, x, y, u, s=1.0):
    rng = np.random.default_rng(9)
    for k in range(18):
        vx, vy = rng.uniform(-700, 700), rng.uniform(-900, -200)
        px, py = x + vx * u, y - 130 * s + vy * u + 1400 * u * u
        py = min(py, y + 30)
        r = rng.uniform(20, 50) * s
        a = rng.uniform(0, 6) + u * 8
        shape(ctx, poly([(px + math.cos(a + j * 2.1) * r, py + math.sin(a + j * 2.1) * r) for j in range(3)]), hexc('#bfe6ff'), lw=3 * s)

def pistol(ctx, hx, hy, f=1, flash=0.0):
    ctx.save(); ctx.translate(hx, hy); ctx.scale(f, 1)
    shape(ctx, poly([(-10, -12), (70, -12), (70, 6), (12, 6), (6, 40), (-14, 40), (-10, 6)]), hexc('#2a2a32'), lw=3)
    if flash > 0:
        glow(ctx, 90, -3, 160 * flash, hexc('#ffe08a'), 0.9 * flash)
        shape(ctx, poly([(70, -3)] + [(70 + (60 if j % 2 == 0 else 25) * flash * math.cos(j * PI / 4 - PI / 2), -3 + (60 if j % 2 == 0 else 25) * flash * math.sin(j * PI / 4 - PI / 2)) for j in range(9)]), hexc('#fff0a0'), ink=False)
    ctx.restore()

def streak(ctx, x0, y0, x1, y1, u):
    if 0 < u < 1:
        xa, ya = lerp(x0, x1, max(0, u - 0.35)), lerp(y0, y1, max(0, u - 0.35))
        xb, yb = lerp(x0, x1, u), lerp(y0, y1, u)
        line(ctx, [(xa, ya), (xb, yb)], 10, hexc('#fff4b0', 0.9))
        glow(ctx, xb, yb, 70, hexc('#ffe08a'), 0.8)

def spark(ctx, x, y, a):
    if a <= 0:
        return
    for j in range(8):
        ang = j * PI / 4
        line(ctx, [(x, y), (x + math.cos(ang) * 90 * a, y + math.sin(ang) * 90 * a)], 6, hexc('#fff0a0', a))
    glow(ctx, x, y, 200, hexc('#ffe08a'), a)

# ================= MEET: the secret war meeting =================
MF = 1650

def meet_bg(ctx, t):
    p = phase(t)
    wallpaper(ctx, -1600, -800, 3200, 1400, '#2a5a5a', 'fleur', '#d8c890', 120)
    wainscot(ctx, -1600, 1100, 3200, 380, '#5a3020')
    window_lit(ctx, 1150, 150, 380, 600, sky_stops(p), floor_y=MF, a=0.25 if p < 1 else 0.05)
    curtain(ctx, 1050, 100, 200, 760, '#8a1e2c')
    curtain(ctx, 1430, 100, 200, 760, '#8a1e2c', side=-1)
    # war map on the wall
    shape(ctx, rect(-350, 150, 900, 600), hexc('#f0dcae'), lw=6, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(-320, 180, 840, 540), hexc('#9ac8d8'), lw=3)
    shape(ctx, ellipse(-150, 350, 120, 140), hexc('#8ab86a'), lw=3); shape(ctx, ellipse(420, 480, 110, 180), hexc('#a8c870'), lw=3)
    for k in range(5):
        shape(ctx, ellipse(80 + k * 50, 400 + 30 * math.sin(k), 12, 12), hexc('#c8323c'), lw=2)
    for x in (-500, 800):
        lamp(ctx, x, 250, 40, a=0.4 if p < 1 else 0.75)

def gen_row(ctx, t, duck):
    for k, (coat, acc) in enumerate(GENS):
        x = 250 + k * 330
        d = duck if k > 0 else duck * 0.6
        person(ctx, x, MF - 60 + d * 140, 760, coat, acc,
               dict(face=-1 if x > 700 else 1, mouth='o' if d > 0.2 else ('smile' if t > 47 else 'flat'), eyes='wide' if d > 0.2 else ('happy' if t > 47.3 else 'dot'),
                    brow=-1 if d > 0.2 else 0, armL=150 if d > 0.4 else 25, elbL=-160 if d > 0.4 else 0, armR=150 if d > 0.4 else 25, elbR=-160 if d > 0.4 else 0,
                    look=(0.3 if x < 700 else -0.3, 0.1), skin=SKINS[k]), shadow=False)
    shape(ctx, rect(-100, MF - 350, 1500, 50), hexc('#5a3020'), lw=5, tex='streak')
    shape(ctx, rect(-80, MF - 300, 1460, 320), hexc('#6b3f25'), lw=5, tex='streak')
    shape(ctx, rect(-80, MF - 300, 1460, 16), hexc('#2a6a3a'), lw=3)
    for k in range(3):
        shape(ctx, rect(80 + k * 420, MF - 380, 160, 30), hexc('#f4ead2'), lw=3)

def meet_mid(ctx, t):
    p = phase(t)
    wood_floor(ctx, -1600, MF, 3200, 3600, 800, 1000, '#9a6a40')
    # who ducks: hook whizz 9.3-11.5, reprise 45.0-46.5
    duck = max(smooth((t - 9.2) / 0.3) * (1 - smooth((t - 11.3) / 0.5)), smooth((t - 45.0) / 0.3) * (1 - smooth((t - 46.4) / 0.5)))
    gen_row(ctx, t, duck)
    # stand with the blocks
    bx_p, bx_i, by = 1350, 950, 2150
    shape(ctx, rect(820, by, 700, 40), hexc('#6b3f25'), lw=4, tex='streak')
    for lx in (850, 1470):
        shape(ctx, rect(lx, by + 40, 30, 300), hexc('#5a3520'), lw=3)
    two = t > 37.8
    if two:
        if t < 41.65:
            ice_block(ctx, bx_i, by, 0.95, 'ice')
        else:
            shards(ctx, bx_i, by, clamp((t - 41.65) / 0.9), 0.95)
    ice_block(ctx, bx_p, by, 0.95, 'pyk')
    # shots: (fire time, target x, kind)
    shots = [(5.6, bx_p, 'b'), (40.7, bx_i, 's'), (43.6, bx_p, 'b')]
    flash = 0.0; aim_y = 1950
    for (tf, tx, kind) in shots:
        if tf - 0.05 < t < tf + 0.18:
            flash = 1 - abs(t - tf - 0.05) / 0.15
        streak(ctx, 620, aim_y - 120, tx - 120, by - 130, (t - tf) / 0.12)
        if kind == 'b':
            spark(ctx, tx - 120, by - 130, 1 - (t - tf - 0.1) / 0.5 if t > tf + 0.1 else 0)
    # ricochet past the generals
    for tw in (9.2, 45.0):
        streak(ctx, 1100, 1700, -400, 900, (t - tw) / 0.45)
    # Mountbatten, foreground left, pistol
    aiming = 4.8 < t < 10.5 or 39.8 < t < 45.6
    hand = person(ctx, 280, 2600, 1150, MB_COAT, MB,
                  dict(face=1, armR=95 if aiming else 30, elbR=-5 if aiming else 0, armL=25, brow=1 if aiming else 0,
                       mouth='flat' if aiming else ('smile' if (t * 4) % 1 < 0.5 else 'open'), look=(0.4, 0.05)))
    if aiming:
        pistol(ctx, hand[0], hand[1] - 10, 1, flash)
    if 0.6 < t < 4.6:
        text(ctx, 'TOP SECRET', 700, 600, 110, hexc('#c8323c'), font='DejaVu Sans', ink=INK, inkw=8, rot=-0.1)
    if 10.8 < t < 12.0:
        text(ctx, '?', 1350, 1500, 260, hexc('#ffe08a'), ink=INK, inkw=12)
    particles(ctx, 4, 30, (-600, 400, 2200, 2400), t, col=(1, 0.95, 0.8), size=3, a=0.3)

MEET = dict(name='meet', bg=meet_bg, mid=meet_mid, p_bg=0.8, anchor=(800, 1500),
            grade=dict(lift=(0.06, 0.04, 0.1), gain=(0.97, 0.90, 0.86), sat=1.2), bloom=0.5)

# ================= ATLANTIC: U-boats, convoy, plane turns back =================
def cargo(ctx, x, y, s, t, sink=0.0):
    ctx.save(); ctx.translate(x, y + sink * 200 * s); ctx.rotate(-sink * 0.35); ctx.scale(s, s)
    shape(ctx, poly([(-400, -120), (420, -120), (340, 40), (-340, 40)]), hexc('#5a5a6a'), lw=6, tex='noise')
    shape(ctx, rect(-400, -120, 820, 30), hexc('#c8323c'), lw=4)
    shape(ctx, rect(-260, -260, 260, 140), hexc('#e8e4d8'), lw=5)
    shape(ctx, rect(80, -330, 70, 210), hexc('#2a2a32'), lw=5)
    for k in range(3):
        shape(ctx, rect(120 + k * 60 - 80, -190, 50, 70), hexc('#8a5a34'), lw=3)
    ctx.restore()
    for k in range(4):
        u = ((t * 0.5 + k / 4) % 1)
        shape(ctx, ellipse(x + 120 * s - u * 200 * s, y - 360 * s - u * 300 * s, (30 + 60 * u) * s, (24 + 40 * u) * s), hexc('#6a6a7a' if sink == 0 else '#3a3a3a', 0.6 * (1 - u)), ink=False)

def plane(ctx, x, y, s, f=1):
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s)
    shape(ctx, rrect(-120, -22, 240, 44, 22), hexc('#8a9a7a'), lw=4)
    shape(ctx, poly([(-30, 0), (30, 0), (10, -130), (-10, -130)]), hexc('#7a8a6a'), lw=4)
    shape(ctx, poly([(-30, 0), (30, 0), (10, 130), (-10, 130)]), hexc('#7a8a6a'), lw=4)
    shape(ctx, poly([(-120, 0), (-150, -50), (-100, -10)]), hexc('#7a8a6a'), lw=3)
    shape(ctx, ellipse(130, 0, 8, 50), hexc('#d8d8d8', 0.6), ink=False)
    ctx.restore()

def atl_bg(ctx, t):
    sky_dress(ctx, t, phase(t))

def atl_mid(ctx, t):
    p = phase(t)
    sea(ctx, 1200, t, p)
    if t < 17.7:
        sink = smooth((t - 15.0) / 2.0) if t > 14.8 else 0
        cargo(ctx, -300, 1300, 0.45, t)
        cargo(ctx, 900, 1500, 0.9, t, sink)
        cargo(ctx, 1800, 1280, 0.35, t)
        # periscope + torpedo
        px = 200
        shape(ctx, rect(px, 1700, 18, 160), hexc('#3a3a42'), lw=3)
        shape(ctx, rect(px, 1690, 60, 24), hexc('#3a3a42'), lw=3)
        shape(ctx, ellipse(px + 10, 1860, 80, 12), hexc('#ffffff', 0.5), ink=False)
        if 13.2 < t < 14.9:
            u = (t - 13.2) / 1.7
            for k in range(14):
                xx = lerp(px + 60, 820, min(1, u)) - k * 40
                if xx > px + 40:
                    shape(ctx, ellipse(xx, lerp(1850, 1560, min(1, u)) + k * 12, 10, 6), hexc('#ffffff', 0.7), ink=False)
        if 14.8 < t < 16.5:
            a = 1 - (t - 14.8) / 1.7
            glow(ctx, 850, 1450, 700, hexc('#ff8a3a'), a)
            shape(ctx, ellipse(850, 1400, 200 * (1.5 - a), 150 * (1.5 - a)), hexc('#ffb05a', a), ink=False)
        # plane arrives and turns back
        if t > 15.6:
            u = (t - 15.6) / 2.0
            if u < 0.5:
                plane(ctx, lerp(2300, 1400, u * 2), 500, 1.0, -1)
            else:
                plane(ctx, lerp(1400, 2300, (u - 0.5) * 2), 520, 1.0, 1)
            if 16.2 < t < 17.7:
                text(ctx, 'NO FUEL', 1500, 720, 80, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=6)
    else:
        # the dream: a floating airfield (day) / the ice carrier (night)
        night = p == 1
        L = 1900 if night else 1700
        shape(ctx, poly([(800 - L / 2, 1450), (800 + L / 2, 1450), (800 + L / 2 - 120, 1650), (800 - L / 2 + 120, 1650)]),
              hexc('#cfe8f4' if night else '#8a8a9a'), lw=6, tex='noise', tex_alpha=0.4)
        shape(ctx, poly([(800 - L / 2 - 40, 1400), (800 + L / 2 + 40, 1400), (800 + L / 2, 1450), (800 - L / 2, 1450)]),
              hexc('#e8f6ff' if night else '#6a6a7a'), lw=5)
        line(ctx, [(800 - L / 2 + 100, 1425), (800 + L / 2 - 100, 1425)], 6, hexc('#ffffff', 0.8))
        shape(ctx, rect(1300, 1250, 140, 150), hexc('#e8f6ff' if night else '#6a6a7a'), lw=5)
        for k in range(4):
            plane(ctx, 0 + k * 330, 1390, 0.6, 1)
        u = ((t - 17.8) / 2.5) % 1
        plane(ctx, lerp(-300, 500, u), lerp(900, 1380, u), 0.8, 1)
        if night:
            glow(ctx, 800, 1450, 900, hexc('#bfe6ff'), 0.35)
            for k in range(5):
                lx = 100 + k * 340
                glow(ctx, lx, 1380, 80, hexc('#ffe08a'), 0.8)
        if t > 56.4:
            g = smooth((t - 56.5) / 0.3)
            text(ctx, 'PYKRETE', 800, 900, 190, hexc('#bfe6ff', g), font='DejaVu Sans', ink=INK, inkw=12)
    particles(ctx, 6, 40, (-600, 600, 2200, 2400), t, col=(1, 1, 1), size=3, a=0.3)

ATL = dict(name='atl', bg=atl_bg, mid=atl_mid, p_bg=0.4, anchor=(800, 1500),
           grade=dict(lift=(0.05, 0.04, 0.1), gain=(0.95, 0.93, 0.90), sat=1.2), bloom=0.45)

# ================= YARD: no steel, years to build =================
def yard_bg(ctx, t):
    sky_dress(ctx, t, 0.0)
    hills(ctx, 1000, t, cols=('#8ab0c8', '#7a98a8', '#6a8898'))
    for x in (-200, 1500):   # cranes
        line(ctx, [(x, 1500), (x, 200)], 30, hexc('#c8a040'))
        line(ctx, [(x - 200, 220), (x + 500, 220)], 24, hexc('#c8a040'))
        line(ctx, [(x + 400, 220), (x + 400, 700)], 4)

def yard_mid(ctx, t):
    shape(ctx, rect(-1600, 1500, 4800, 2400), hexc('#8a8a8a'), lw=4, tex='noise', tex_alpha=0.5)
    # unfinished hull skeleton
    for k in range(9):
        x = -300 + k * 220
        ctx.new_path(); ctx.arc(x, 1100, 360, 0.15 * PI, 0.85 * PI)
        ctx.set_source_rgba(*hexc('#8a5a4a')); ctx.set_line_width(22); ctx.stroke()
    line(ctx, [(-400, 1450), (1600, 1450)], 26, hexc('#6a4a3a'))
    # empty steel rack
    shape(ctx, rect(950, 1750, 700, 40), hexc('#5a5a6a'), lw=4)
    for lx in (980, 1600):
        shape(ctx, rect(lx, 1550, 30, 200), hexc('#5a5a6a'), lw=3)
    shape(ctx, rect(1080, 1710, 420, 40), hexc('#9aa4b4'), lw=3)
    if 20.6 < t < 23.0:
        text(ctx, 'STEEL', 1300, 1500, 90, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=6)
        line(ctx, [(1120, 1420), (1480, 1500)], 14, hexc('#c8323c'))
    # worker shrugging, foreman
    person(ctx, 600, 2350, 980, '#3f6fa8', {'flatcap': 1, 'belt': '#3a2a20'},
           dict(face=1, armR=60, elbR=-90, armL=60, elbL=-90, brow=-1, mouth='frown', look=(0.3, 0), skin=SKINS[3]))
    # calendar flipping
    if t > 22.6:
        n = min(4, int((t - 22.6) / 0.35) + 1)
        shape(ctx, rect(-150, 650, 360, 420), hexc('#f4ead2'), lw=5)
        shape(ctx, rect(-150, 650, 360, 90), hexc('#c8323c'), lw=5)
        text(ctx, str(1942 + n), 30, 950, 110, INK, font='DejaVu Sans')

YARD = dict(name='yard', bg=yard_bg, mid=yard_mid, p_bg=0.5, anchor=(800, 1500),
            grade=dict(lift=(0.05, 0.04, 0.1), gain=(0.95, 0.93, 0.90), sat=1.2), bloom=0.4)

# ================= LAB: Pyke's ice workshop (sunset) =================
LF = 1650

def lab_bg(ctx, t):
    wallpaper(ctx, -1600, -800, 3200, 1400, '#6a4a7a', 'stripe', '#8a6a9a', 120)
    wainscot(ctx, -1600, 1100, 3200, 380, '#5a3020')
    window_lit(ctx, 1150, 150, 380, 600, sky_stops(0.5), light_col='#ffd0a0', floor_y=LF, a=0.35)
    # shelves with jars
    for sy in (300, 600):
        shape(ctx, rect(-500, sy, 900, 26), hexc('#6b3f25'), lw=4)
        for k in range(6):
            shape(ctx, rrect(-460 + k * 140, sy - 130, 90, 130, 14), hexc(['#a8dcff', '#e8d8a0', '#c8e8b0'][k % 3], 0.85), lw=3)
    lamp(ctx, 500, 220, 36, a=0.5)

def lab_mid(ctx, t):
    wood_floor(ctx, -1600, LF, 3200, 3600, 800, 1000, '#9a6a40')
    # sacks of wood pulp
    for k, x in enumerate((-350, -120)):
        shape(ctx, rrect(x - 110, LF - 60, 220, 260, 70), hexc('#d8c090'), lw=5, tex='noise')
        if k == 1:
            text(ctx, 'PULP', x, LF + 90, 50, hexc('#5a3a1a'), font='DejaVu Sans')
    # workbench
    shape(ctx, rect(700, LF - 20, 1000, 40), hexc('#6b3f25'), lw=5, tex='streak')
    for lx in (730, 1640):
        shape(ctx, rect(lx, LF + 20, 30, 320), hexc('#5a3520'), lw=3)
    # bench contents per beat
    if t < 31.4:
        if t < 29.4:
            # toy ice ship
            shape(ctx, poly([(900, LF - 20), (1350, LF - 20), (1300, LF - 120), (950, LF - 120)]), hexc('#bfe6ff'), lw=4)
            shape(ctx, rect(1180, LF - 200, 60, 80), hexc('#bfe6ff'), lw=3)
        else:
            # crack / shatter / melt
            u = (t - 29.4)
            if u < 0.65:
                ice_block(ctx, 1150, LF - 20, 0.8, 'ice')
                line(ctx, [(1080, LF - 220), (1130, LF - 150), (1100, LF - 90), (1160, LF - 40)], 6)
            elif u < 1.35:
                shards(ctx, 1150, LF - 20, (u - 0.65) / 0.7, 0.8)
            else:
                shape(ctx, ellipse(1150, LF - 18, 220, 26), hexc('#a8dcff', 0.9), lw=3)
    elif t < 33.8:
        # tub of slush, Pyke stirring in pulp
        shape(ctx, poly([(880, LF - 260), (1420, LF - 260), (1380, LF - 20), (920, LF - 20)]), hexc('#8a5a34'), lw=5, tex='streak')
        shape(ctx, ellipse(1150, LF - 260, 270, 40), hexc('#d8e8e0'), lw=4)
        for k in range(10):
            a = t * 3 + k
            line(ctx, [(1150 + math.cos(a) * 180, LF - 262 + math.sin(a) * 20), (1150 + math.cos(a + 0.4) * 160, LF - 258 + math.sin(a + 0.4) * 20)], 4, hexc('#a8845a'))
    else:
        # concrete vs pykrete, then melting race
        ice_block(ctx, 1000, LF - 20, 0.75, 'pyk')
        shape(ctx, rect(1300, LF - 215, 195, 195), hexc('#9a9a9a'), lw=5, tex='noise', tex_alpha=0.6)
        if t < 35.8:
            ha = 0.6 * math.sin(t * 8)
            line(ctx, [(1000, LF - 330 - 60 * ha), (1150, LF - 450 - 60 * ha)], 14, hexc('#6b3f25'))
            shape(ctx, rect(960, LF - 360 - 60 * ha, 90, 50), hexc('#4a4a55'), lw=3)
            text(ctx, '=', 1220, LF - 80, 110, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=6)
        else:
            m = smooth((t - 35.8) / 2.0)
            shape(ctx, rect(1300, LF - 215, 195, 195), hexc('#9a9a9a'), lw=5)
            ctx.save(); ctx.rectangle(1280, LF - 20 - 220 * (1 - m), 260, 220 * (1 - m)); ctx.clip()
            ice_block(ctx, 1400, LF - 20, 0.75, 'ice'); ctx.restore()
            shape(ctx, ellipse(1400, LF - 18, 120 + 120 * m, 20), hexc('#a8dcff', 0.9), lw=3)
            shape(ctx, ellipse(1220, LF - 400, 70, 70), hexc('#f4ead2'), lw=5)   # clock
            line(ctx, [(1220, LF - 400), (1220 + 50 * math.sin(t * 4), LF - 400 - 50 * math.cos(t * 4))], 6)
    # Pyke
    idea = 25.6 < t < 28.3
    stir = 31.4 < t < 33.8
    person(ctx, 450, 2450, 1050, PYKE_COAT, PYKE,
           dict(face=1, armR=165 if idea else (110 if stir else 40), elbR=-150 if idea else (30 * math.sin(t * 6) if stir else -20), armL=25,
                mouth='grin' if idea else ('smile' if (t * 4) % 1 < 0.5 else 'open'), eyes='wide' if idea else 'dot', brow=1 if idea else 0, look=(0.3, -0.05)))
    if idea:
        g = smooth((t - 25.7) / 0.3)
        shape(ctx, ellipse(560, 880, 70 * g, 80 * g), hexc('#fff4a0'), lw=5); glow(ctx, 560, 880, 300 * g, hexc('#fff0a0'), 0.8)
    # laughing officers
    if 28.4 < t < 29.5:
        for k in range(2):
            coat, acc = GENS[k]
            person(ctx, 1250 + k * 330, 2450, 980, coat, acc, dict(face=-1, mouth='laugh', eyes='happy', armL=160, elbL=-170, skin=SKINS[k]))

LAB = dict(name='lab', bg=lab_bg, mid=lab_mid, p_bg=0.8, anchor=(800, 1500),
           grade=dict(lift=(0.06, 0.04, 0.1), gain=(0.97, 0.90, 0.86), sat=1.2), bloom=0.5)

# ================= LAKE: test ship on a frozen Canadian lake (night) =================
def lake_bg(ctx, t):
    sky_dress(ctx, t, 1.0)
    # aurora
    for k, c in enumerate(('#5af0a0', '#4ad0d8', '#a070f0')):
        ctx.new_path()
        pts = [(x, 200 + k * 120 + 90 * math.sin(x * 0.004 + t * 0.6 + k)) for x in range(-1600, 3200, 80)]
        ctx.move_to(*pts[0])
        for pp in pts[1:]:
            ctx.line_to(*pp)
        ctx.set_source_rgba(*hexc(c, 0.35)); ctx.set_line_width(110); ctx.stroke()
    hills(ctx, 900, t, cols=('#2a3a6a', '#1e2e52', '#162442'))
    for k in range(-6, 16):
        pine(ctx, k * 160, 1250 + (k % 3) * 20, 300 + (k % 4) * 40, col='#1a3a3a')

def lake_mid(ctx, t):
    shape(ctx, rect(-1600, 1300, 4800, 2400), hexc('#9ac0e0'), ink=False,
          grad=lingrad(0, 1300, 0, 2600, [(0, hexc('#8ab0d8')), (1, hexc('#4a6aa0'))]))
    for k in range(12):
        line(ctx, [(-1600 + k * 400, 1300 + k * 90), (-1000 + k * 400, 1400 + k * 110)], 3, hexc('#ffffff', 0.3))
    # test ship (boxy hut-like hull)
    shape(ctx, poly([(300, 1700), (1350, 1700), (1280, 1500), (370, 1500)]), hexc('#9cc4e0'), lw=6, tex='noise', tex_alpha=0.4)
    shape(ctx, poly([(420, 1500), (1230, 1500), (1180, 1330), (470, 1330)]), hexc('#c8a070'), lw=5, tex='streak')
    shape(ctx, rect(760, 1380, 100, 120), hexc('#ffd28a'), lw=4); glow(ctx, 810, 1440, 250, hexc('#ffc46a'), 0.6)
    # workers with lantern
    for k, x in enumerate((-100, 1700)):
        person(ctx, x, 2250, 900, ['#c0503a', '#3f6fa8'][k], [{'cap': '#2a3a6a', 'beard': '#6a4a2a'}, {'flatcap': 1}][k],
               dict(face=1 if k == 0 else -1, armR=120, elbR=-30, armL=120, elbL=-30, mouth='smile', eyes='happy', skin=SKINS[k + 2]))
    lantern_x = 120
    line(ctx, [(lantern_x, 1500), (lantern_x, 1580)], 5)
    shape(ctx, rrect(lantern_x - 36, 1580, 72, 100, 12), hexc('#ffe08a'), lw=4); glow(ctx, lantern_x, 1630, 400, hexc('#ffc46a'), 0.7)
    # summer time-lapse calendar
    if t > 52.3:
        mon = ['JUN', 'JUL', 'AUG', 'SEP'][min(3, int((t - 52.3) / 0.45))]
        shape(ctx, rect(1150, 700, 320, 360), hexc('#f4ead2'), lw=5)
        shape(ctx, rect(1150, 700, 320, 80), hexc('#c8323c'), lw=5)
        text(ctx, mon, 1310, 960, 100, INK, font='DejaVu Sans')
    particles(ctx, 8, 60, (-600, 0, 2200, 2400), t, col=(1, 1, 1), size=4, drift=(10, 40), a=0.6)

LAKE = dict(name='lake', bg=lake_bg, mid=lake_mid, p_bg=0.5, anchor=(800, 1500),
            grade=dict(lift=(0.06, 0.05, 0.12), gain=(1.07, 1.07, 1.10), sat=1.2), bloom=0.5)

SHOTS = [
    (MEET, 0.0, (700, 1500, 0.55), (750, 1550, 0.6), 0),
    (MEET, 3.3, (450, 1700, 0.95), (470, 1690, 1.02), 0),
    (MEET, 5.5, (1050, 1900, 0.85), (1100, 1900, 0.9), 0),
    (MEET, 7.6, (1250, 1950, 1.15), (1250, 1940, 1.22), 0),
    (MEET, 9.1, (600, 1450, 0.78), (600, 1450, 0.84), 0),
    (MEET, 10.8, (1150, 1700, 0.9), (1150, 1690, 0.96), 0),
    (ATL, 12.2, (800, 1450, 0.62), (800, 1450, 0.68), 0),
    (ATL, 13.8, (600, 1550, 0.85), (650, 1550, 0.92), 0),
    (ATL, 15.6, (1300, 1000, 0.7), (1350, 1000, 0.76), 0),
    (ATL, 17.8, (800, 1350, 0.6), (800, 1350, 0.66), 0),
    (YARD, 19.7, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (YARD, 21.4, (1000, 1700, 0.9), (1000, 1690, 0.98), 0),
    (YARD, 22.6, (300, 1400, 0.8), (300, 1400, 0.86), 0),
    (LAB, 24.4, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (LAB, 25.6, (500, 1500, 0.9), (520, 1490, 0.98), 0),
    (LAB, 27.0, (1050, 1550, 0.85), (1100, 1550, 0.92), 0),
    (LAB, 28.4, (1100, 1800, 0.62), (1100, 1800, 0.66), 0),
    (LAB, 29.4, (1150, 1700, 1.15), (1150, 1700, 1.22), 0),
    (LAB, 31.4, (800, 1600, 0.75), (800, 1600, 0.8), 0),
    (LAB, 33.8, (1200, 1550, 1.0), (1200, 1540, 1.06), 0),
    (LAB, 35.8, (1200, 1500, 0.9), (1200, 1500, 0.96), 0),
    (MEET, 37.9, (900, 1700, 0.6), (900, 1700, 0.66), 0),
    (MEET, 39.8, (550, 1900, 0.75), (550, 1900, 0.8), 0),
    (MEET, 41.5, (950, 1950, 1.0), (950, 1950, 1.06), 0),
    (MEET, 43.0, (900, 1850, 0.72), (900, 1850, 0.76), 0),
    (MEET, 44.9, (700, 1450, 0.75), (700, 1450, 0.8), 0),
    (MEET, 46.6, (450, 1700, 0.9), (450, 1690, 0.98), 0),
    (MEET, 48.2, (700, 1400, 0.72), (700, 1400, 0.78), 0),
    (LAKE, 49.7, (800, 1650, 0.6), (800, 1650, 0.66), 0),
    (LAKE, 51.6, (950, 1500, 0.8), (980, 1490, 0.86), 0),
    (ATL, 54.4, (800, 1300, 0.55), (800, 1300, 0.6), 0),
    (ATL, 56.4, (800, 1150, 0.75), (800, 1150, 0.82), 0),
]
TRANS = {6: 'dissolve', 9: 'dissolve', 10: 'whipL', 13: 'dissolve', 21: 'dissolve', 28: 'dissolve', 30: 'dissolve'}
SHAKES = [(5.65, 0.4, 14), (14.85, 0.6, 18), (40.75, 0.4, 14), (43.65, 0.4, 14)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def waves(t0, t1, g=0.04, f=600):
        place(buf, lp(noise(t1 - t0), f), t0, g)
    def shot(t0):
        snap(t0, 0.35); thud(t0, 0.3, 90)
    def ping(t0, g=0.12):
        n = int(0.5 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (2400 - 1400 * tt / 0.5) * tt) * env_ad(n, 0.01, 0.49), t0, g)
    crowd(0.0, 5.5, 0.04, 0.0)
    shot(5.65); ping(5.75)
    whoosh(9.2, 0.45, 0.1)
    crowd(9.3, 11.5, 0.08, 0.4)
    waves(12.2, 19.7, 0.05)
    thud(14.85, 0.5, 60)
    whoosh(15.6, 2.0, 0.05)
    for k in range(4):
        clank(19.8 + k * 0.6, 0.05, 700)
    for k in range(4):
        snap(22.7 + k * 0.35, 0.05)
    whoosh(24.4, 0.4, 0.06)
    crowd(28.4, 29.5, 0.13, 0.6)
    snap(29.6, 0.1); clank(30.1, 0.08, 2400)
    waves(31.4, 33.8, 0.05, 1200)
    for k in range(4):
        clank(34.0 + k * 0.4, 0.07, 1500)
    shot(40.75); clank(41.7, 0.12, 2600); crackle(41.7, 42.5, 0.04)
    shot(43.65); ping(43.75)
    whoosh(45.0, 0.45, 0.1)
    crowd(46.6, 49.6, 0.07, 0.6)
    whoosh(49.7, 0.5, 0.05)
    waves(54.4, 59.2, 0.04)
    whoosh(56.4, 1.0, 0.05)
