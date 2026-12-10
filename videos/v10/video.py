from common import *
from scenes1 import particles
from scenes3 import *

DUR = 59.5
TURN, REVEAL, PAYOFF = 39.6, 45.5, 55.4

HERD_COAT = '#2a5ab0'
HERDER = {'cap': '#c8323c', 'belt': '#e0b040', 'beard': '#8a6a4a'}
HERDER2 = {'cap': '#2a5ab0', 'belt': '#c8323c'}
TOUR = [('#e8505a', {'cap': '#f4f0e8'}), ('#4c8f6a', {'bowler': '#3a2a24', 'specs': 1}), ('#f0a030', {'cap': '#3a5aa0'})]

def phase(t):
    if t < 15.5:
        return 0.0
    if t < 25.1:
        return 0.5
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#4a86d8')), (0.6, hexc('#a8d4f4')), (1, hexc('#f4f8fa'))],
            0.5: [(0, hexc('#4a4ab0')), (0.5, hexc('#f08aa0')), (1, hexc('#ffc890'))],
            1.0: [(0, hexc('#0a1238')), (0.6, hexc('#1e3478')), (1, hexc('#3a4a8a'))]}[p]

def sky_dress(ctx, t, p, aurora=True):
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(p))
    if p == 0:
        for (x, y, s) in ((-100, 150, 150), (1200, -50, 180), (600, 380, 100)):
            cloud2(ctx, x + t * 10, y, s)
    elif p == 0.5:
        glow(ctx, 1100, 1150, 800, hexc('#ffb070'), 0.8)
    else:
        rng = np.random.default_rng(5)
        for k in range(90):
            x, y = rng.uniform(-1500, 3100), rng.uniform(-1400, 900)
            shape(ctx, ellipse(x, y, 4, 4), hexc('#ffffff', 0.4 + 0.5 * abs(math.sin(t * 2 + k))), ink=False)
        if aurora:
            for k, c in enumerate(('#5af0a0', '#4ad0d8', '#a070f0')):
                ctx.new_path()
                pts = [(x, 150 + k * 120 + 90 * math.sin(x * 0.004 + t * 0.6 + k)) for x in range(-1600, 3200, 80)]
                ctx.move_to(*pts[0])
                for pp in pts[1:]:
                    ctx.line_to(*pp)
                ctx.set_source_rgba(*hexc(c, 0.35)); ctx.set_line_width(110); ctx.stroke()

def snow_ground(ctx, y, p):
    a, b = {0.0: ('#ffffff', '#d8e8f4'), 0.5: ('#ffe0e8', '#c8a8c8'), 1.0: ('#6a7ab0', '#3a4a80')}[p]
    shape(ctx, rect(-1600, y, 4800, 3600 - y), hexc(a), ink=False, grad=lingrad(0, y, 0, y + 1600, [(0, hexc(a)), (1, hexc(b))]))
    rng = np.random.default_rng(2)
    for k in range(30):
        x, yy = rng.uniform(-1500, 3100), rng.uniform(y + 40, y + 1800)
        shape(ctx, ellipse(x, yy, rng.uniform(80, 200), 16), hexc('#ffffff', 0.35 if p < 1 else 0.12), ink=False)

def forest(ctx, y, p, seed=1):
    rng = np.random.default_rng(seed)
    col = {0.0: '#2f6a4a', 0.5: '#3a3a5a', 1.0: '#14243a'}[p]
    for k in range(-8, 18):
        x = k * 130 + rng.uniform(-40, 40)
        s = rng.uniform(260, 420)
        pine(ctx, x, y + rng.uniform(-20, 40), s, col=col)
        # snow caps
        shape(ctx, poly([(x - 0.12 * s, y - 1.05 * s), (x, y - 1.25 * s), (x + 0.12 * s, y - 1.05 * s)]), hexc('#ffffff' if p < 1 else '#8a9ac8'), ink=False)

def reindeer(ctx, x, y, s=1.0, f=1, t=0.0, glow_a=0.0, paint=0.0, head_down=0.0, dark=False):
    """side view reindeer, hooves at y. glow_a: reflective antler glow 0..1"""
    fur = hexc('#3a3040' if dark else '#8a6a4a'); belly = hexc('#4a4458' if dark else '#e8dcc8'); legc = hexc('#2a2430' if dark else '#5a4030')
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s)
    for k, lx in enumerate((-150, -100, 110, 160)):
        shape(ctx, rrect(lx - 16, -300, 32, 300, 12), legc, lw=4)
        shape(ctx, rect(lx - 20, -30, 40, 30), hexc('#2a2a2a'), lw=3)
    shape(ctx, ellipse(0, -360, 230, 110), fur, lw=6, tex='noise', tex_alpha=0.4)
    shape(ctx, ellipse(0, -310, 170, 50), belly, ink=False)
    shape(ctx, poly([(-230, -400), (-260, -440), (-245, -380)]), belly, lw=3)   # tail
    # neck + head
    hd = head_down
    nx, ny = 200, -420
    hx, hy = 320, lerp(-600, -250, hd)
    shape(ctx, poly([(nx - 60, ny + 40), (nx + 40, ny + 60), (hx + 10, hy + 40), (hx - 50, hy - 10)]), fur, lw=5)
    shape(ctx, ellipse(nx + 20, ny + 30, 70, 60), belly, ink=False)   # ruff
    # antlers
    ax, ay = hx - 10, hy - 50
    acol = mix(hexc('#d8c8a8') if not dark else hexc('#5a5060'), hexc('#ffffff'), glow_a)
    branches = [[(0, 0), (-60, -120), (-130, -230), (-210, -290)], [(-60, -120), (20, -200)], [(-130, -230), (-90, -330)], [(-130, -230), (-230, -200)],
                [(0, 0), (40, -110), (10, -230), (-30, -330)], [(40, -110), (110, -170)], [(10, -230), (80, -300)]]
    if glow_a > 0:
        for b in branches:
            line(ctx, [(ax + px, ay + py) for (px, py) in b], 46, hexc('#eaf4ff', 0.35 * glow_a))
        glow(ctx, ax - 60, ay - 180, 300, hexc('#eaf4ff'), 0.7 * glow_a)
    for b in branches:
        line(ctx, [(ax + px, ay + py) for (px, py) in b], 22, INK)
        line(ctx, [(ax + px, ay + py) for (px, py) in b], 14, acol)
    if paint > 0:
        for b in branches[:int(paint * 7) + 1]:
            line(ctx, [(ax + px, ay + py) for (px, py) in b], 8, hexc('#c8d8e8', 0.8))
    shape(ctx, ellipse(hx, hy, 70, 60), fur, lw=5)
    shape(ctx, ellipse(hx + 70, hy + 25, 55, 38), belly if not dark else fur, lw=4)
    shape(ctx, ellipse(hx + 115, hy + 20, 14, 12), INK, ink=False)
    shape(ctx, poly([(hx - 40, hy - 40), (hx - 110, hy - 60), (hx - 50, hy - 10)]), fur, lw=3)   # ear
    if dark:
        shape(ctx, ellipse(hx + 15, hy - 10, 11, 11), hexc('#ffe08a'), ink=False)
        glow(ctx, hx + 15, hy - 10, 40, hexc('#ffe08a'), 0.6)
    else:
        if (t * 0.6 + x * 0.001) % 3 < 0.08:
            line(ctx, [(hx + 5, hy - 10), (hx + 30, hy - 10)], 5)
        else:
            shape(ctx, ellipse(hx + 15, hy - 10, 12, 14), INK, ink=False)
            shape(ctx, ellipse(hx + 19, hy - 15, 4, 4), hexc('#ffffff'), ink=False)
    if hd > 0.5:   # licking salt
        shape(ctx, ellipse(hx + 120, hy + 50, 14, 22), hexc('#e05a6a'), lw=2)
    ctx.restore()

def spray_can(ctx, x, y, s=1.0, mist=0.0, t=0.0):
    shape(ctx, rrect(x - 26 * s, y - 40 * s, 52 * s, 110 * s, 10 * s), hexc('#c8d0d8'), lw=4 * s)
    shape(ctx, rect(x - 10 * s, y - 60 * s, 20 * s, 22 * s), hexc('#3a3a42'), lw=3 * s)
    if mist > 0:
        rng = np.random.default_rng(int(t * 30))
        for k in range(16):
            u = rng.random()
            shape(ctx, ellipse(x + 30 * s + u * 220 * s, y - 50 * s - u * 120 * s + rng.normal(0, 30) * u * s, 8 + 20 * u, 8 + 20 * u), hexc('#e8f0f8', 0.7 * (1 - u) * mist), ink=False)

def car(ctx, x, y, s, lights=True, beam=0.0):
    """front view car, wheels on y"""
    if lights and beam > 0:
        shaft(ctx, [(x - 130 * s, y - 120 * s), (x + 130 * s, y - 120 * s)], [(x - 1600 * s, y + 900 * s), (x + 1600 * s, y + 900 * s)], hexc('#fff4c8'), 0.9 * beam)
    for k in (-1, 1):
        shape(ctx, rrect(x + k * 150 * s - 35 * s, y - 70 * s, 70 * s, 70 * s, 14 * s), hexc('#1a1a22'), lw=3 * s)
    shape(ctx, rrect(x - 210 * s, y - 230 * s, 420 * s, 170 * s, 40 * s), hexc('#c8323c'), lw=5 * s)
    shape(ctx, poly([(x - 150 * s, y - 230 * s), (x + 150 * s, y - 230 * s), (x + 110 * s, y - 340 * s), (x - 110 * s, y - 340 * s)]), hexc('#a82a34'), lw=5 * s)
    shape(ctx, poly([(x - 130 * s, y - 238 * s), (x + 130 * s, y - 238 * s), (x + 100 * s, y - 325 * s), (x - 100 * s, y - 325 * s)]), hexc('#2a3a5a'), lw=3 * s)
    shape(ctx, rect(x - 90 * s, y - 120 * s, 180 * s, 30 * s), hexc('#3a3a42'), lw=3 * s)
    for k in (-1, 1):
        shape(ctx, ellipse(x + k * 150 * s, y - 155 * s, 38 * s, 26 * s), hexc('#fff8d0' if lights else '#d8d8d8'), lw=4 * s)
        if lights:
            glow(ctx, x + k * 150 * s, y - 155 * s, 160 * s, hexc('#fff4c8'), 0.9)

# ================= PEN: herders paint antlers (day) =================
PY_ = 1500

def pen_bg(ctx, t):
    sky_dress(ctx, t, 0.0)
    hills(ctx, 1000, t, cols=('#c8d8ec', '#b8cce0', '#e8f0f8'))
    forest(ctx, 1350, 0.0)
    house(ctx, -350, 1450, 420, 300, wall='#b8323c', roof='#f4f8fa', door='#5a3520')
    house(ctx, 1500, 1430, 380, 270, wall='#c8823c', roof='#f4f8fa', door='#5a3520')

def pen_mid(ctx, t):
    snow_ground(ctx, PY_, 0.0)
    fence(ctx, -1600, 3200, PY_ + 120, 150, '#8a6a4a')
    # herd behind
    reindeer(ctx, -150, PY_ + 400, 0.75, f=1, t=t)
    reindeer(ctx, 1750, PY_ + 380, 0.7, f=-1, t=t, head_down=0.3)
    # main reindeer + herder spraying
    spraying = 4.0 < t < 11.5
    reindeer(ctx, 950, PY_ + 900, 1.25, f=-1, t=t, paint=clamp((t - 4.5) / 6.0) if t > 4.5 else 0)
    hand = person(ctx, 250, PY_ + 950, 1000, HERD_COAT, HERDER,
                  dict(face=1, armR=135 if spraying else 40, elbR=-30 if spraying else 0, mouth='smile', look=(0.3, -0.2), skin=SKINS[3]))
    if spraying or t < 4.0:
        spray_can(ctx, hand[0] + 10, hand[1] - 20, 1.2, 1.0 if spraying else 0.0, t)
    if 8.3 < t < 11.4:
        text(ctx, 'SILVER?', 1100, 600, 120, hexc('#e8f0f8'), font='DejaVu Sans', ink=INK, inkw=8)
    # tourists
    if t > 11.7:
        for k, (coat, acc) in enumerate(TOUR):
            x = [1250, 1600, 1950][k]
            hand2 = person(ctx, x, PY_ + 1050 + (k % 2) * 40, 900, coat, acc,
                           dict(face=-1, armL=110 if k == 0 else 25, elbL=-60, mouth='laugh' if k == 1 else 'o', eyes='happy' if k == 1 else 'wide',
                                brow=-1 if k != 1 else 0, look=(-0.3, 0), skin=SKINS[k * 2 % 6]))
            if k == 0:
                shape(ctx, rrect(hand2[0] - 60, hand2[1] - 50, 120, 80, 10), hexc('#2a2a32'), lw=3)
                shape(ctx, ellipse(hand2[0] - 20, hand2[1] - 10, 22, 22), hexc('#5a7ab8'), lw=3)
                if (t * 2) % 1 < 0.08:
                    glow(ctx, hand2[0] + 30, hand2[1] - 40, 200, hexc('#ffffff'), 0.9)
        if t > 13.8:
            text(ctx, '?', 1300, 900, 260, hexc('#ffe08a'), ink=INK, inkw=12)
    particles(ctx, 7, 60, (-600, 0, 2200, 2400), t, col=(1, 1, 1), size=5, drift=(6, 40), a=0.7)

PEN = dict(name='pen', bg=pen_bg, mid=pen_mid, p_bg=0.5, anchor=(800, 1500),
           grade=dict(lift=(0.05, 0.04, 0.1), gain=(0.88, 0.86, 0.86), sat=1.3), bloom=0.4)

# ================= LAPLAND: the sun barely rises =================
def lap_bg(ctx, t):
    u = clamp((t - 15.5) / 4.5)
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(0.5) if u < 0.6 else sky_stops(1.0))
    sx = lerp(-200, 1800, u); sy = 1150 - 140 * math.sin(PI * u)
    shape(ctx, ellipse(sx, sy, 130, 130), hexc('#ffd27a'), ink=False); glow(ctx, sx, sy, 700, hexc('#ffb070'), 0.8 * (1 - u * 0.6))
    hills(ctx, 1150, t, cols=('#c8a8d8', '#a888c0', '#f0d8e8'))

def lap_mid(ctx, t):
    snow_ground(ctx, 1450, 0.5)
    forest(ctx, 1500, 0.5, seed=4)
    for k, x in enumerate((100, 600, 1300)):
        reindeer(ctx, x, 2100 + k * 60, 0.8, f=1 if k != 1 else -1, t=t, head_down=0.4 if k == 1 else 0)
    # clock face: short day
    shape(ctx, ellipse(800, 700, 160, 160), hexc('#f4ead2', 0.95), lw=6)
    shape(ctx, poly([(800, 700)] + [(800 + 150 * math.sin(a), 700 - 150 * math.cos(a)) for a in np.linspace(1.6, 2.6, 12)]), hexc('#ffd27a'), ink=False)
    a = (t - 15.5) * 1.4
    line(ctx, [(800, 700), (800 + 120 * math.sin(a), 700 - 120 * math.cos(a))], 8)
    if t > 17.8:
        text(ctx, 'DARK', 800, 1030, 120, hexc('#c8d8ff'), font='DejaVu Sans', ink=INK, inkw=8)

LAP = dict(name='lap', bg=lap_bg, mid=lap_mid, p_bg=0.5, anchor=(800, 1500),
           grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.92, 0.88, 0.9), sat=1.25), bloom=0.5)

# ================= ROAD =================
RY = 1350

def road_bg(ctx, t):
    p = phase(t)
    sky_dress(ctx, t, p, aurora=t > 47)
    forest(ctx, RY + 20, p, seed=2)

def road_mid(ctx, t):
    p = phase(t)
    snow_ground(ctx, RY, p)
    # road to the vanishing point
    rc = {0.0: '#7a7a8a', 0.5: '#7a6a8a', 1.0: '#2a2a3a'}[p]
    shape(ctx, poly([(760, RY), (840, RY), (2300, 3600), (-700, 3600)]), hexc(rc), lw=5, tex='noise', tex_alpha=0.5)
    for k in range(8):
        y0 = RY + 30 + k * k * 40
        y1 = y0 + 20 + k * 25
        w0 = 4 + k * 3
        shape(ctx, poly([(800 - w0, y0), (800 + w0, y0), (800 + w0 + 4, y1), (800 - w0 - 4, y1)]), hexc('#f4e08a' if p < 1 else '#8a8050'), ink=False)
    # salt crystals
    rng = np.random.default_rng(3)
    for k in range(40):
        yy = rng.uniform(RY + 300, 3000)
        xx = 800 + rng.uniform(-1, 1) * (yy - RY) * 0.65
        shape(ctx, ellipse(xx, yy, 6, 4), hexc('#ffffff', 0.6 if p < 1 else 0.25), ink=False)
    # posts with reflectors
    for side in (-1, 1):
        for k in range(5):
            yy = RY + 60 + k * k * 70
            xx = 800 + side * (yy - RY) * 0.75
            sc = 0.2 + (yy - RY) / 1600
            shape(ctx, rect(xx - 8 * sc * 3, yy - 160 * sc * 3, 16 * sc * 3, 160 * sc * 3), hexc('#f4f4f4' if p < 1 else '#5a5a6a'), lw=2)
            shape(ctx, rect(xx - 8 * sc * 3, yy - 140 * sc * 3, 16 * sc * 3, 30 * sc * 3), hexc('#ff8a3a'), ink=False)
    night = p == 1
    beam = 0.0
    if t < 25.1:
        # reindeer wander onto the salty road
        u = clamp((t - 20.0) / 4.0)
        reindeer(ctx, lerp(-200, 350, u), 2250, 1.15, f=1, t=t, head_down=0.8 if t > 21.3 else 0.1)
        reindeer(ctx, 1350, 2050, 0.9, f=-1, t=t, head_down=0.8)
        reindeer(ctx, 1900, 2350, 1.0, f=-1, t=t)
    elif t < 33.0:
        # dark, invisible reindeer, car comes around the bend
        if t > 27.7:
            u = clamp((t - 27.7) / 3.4)
            cx = lerp(1150, 950, u); cy = lerp(RY + 30, 1800, u ** 1.6); cs = lerp(0.15, 0.85, u ** 1.6)
            car(ctx, cx, cy, cs, beam=1.0)
        reindeer(ctx, 650, 2350, 1.1, f=1, t=t, dark=t < 30.0, head_down=0.6 if t < 30.0 else 0.0)
        if t > 30.0:
            glow(ctx, 650, 2000, 500, hexc('#fff4c8'), 0.35)
            if t > 31.0:
                text(ctx, '!', 800, 900, 300, hexc('#ff5a5a'), ink=INK, inkw=12)
    else:
        # reflective antlers glow in the headlights
        u = clamp((t - 47.5) / 2.0)
        lit = smooth((t - 48.4) / 0.5)
        cx = 820; cy = lerp(RY + 30, 1500, smooth(u)); cs = lerp(0.15, 0.55, smooth(u))
        if t > 51.4:   # car slows and stops well before
            cy = 1500; cs = 0.55
        car(ctx, cx, cy, cs, beam=1.0 if t > 47.5 else 0.0, lights=t > 47.5)
        reindeer(ctx, 250, 2300, 1.1, f=1, t=t, dark=True, glow_a=lit, head_down=0.0)
        reindeer(ctx, 1550, 2150, 0.85, f=-1, t=t, dark=True, glow_a=lit * 0.9)
        reindeer(ctx, -350, 2050, 0.75, f=1, t=t, dark=True, glow_a=lit * 0.9)
        if t > 52.6:
            text(ctx, 'SLOW', 820, 1050, 110, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=8)
    particles(ctx, 7, 50, (-600, 0, 2200, 2400), t, col=(1, 1, 1), size=5, drift=(6, 40), a=0.6)

ROAD = dict(name='road', bg=road_bg, mid=road_mid, p_bg=0.5, anchor=(800, 1500),
            grade=dict(lift=(0.06, 0.05, 0.12), gain=(0.95, 0.92, 0.95), sat=1.25), bloom=0.55)

# ================= COUNT: 4000 a year, fences, signs (night) =================
def count_bg(ctx, t):
    sky_dress(ctx, t, 1.0, aurora=False)
    forest(ctx, 1350, 1.0, seed=6)

def count_mid(ctx, t):
    snow_ground(ctx, 1350, 1.0)
    if t < 36.8:
        n = int(lerp(0, 4000, smooth((t - 33.3) / 2.6)))
        text(ctx, f'{n:,}', 800, 800, 260, hexc('#ff6a5a'), font='DejaVu Sans', ink=INK, inkw=14)
        text(ctx, 'A YEAR', 800, 1000, 100, hexc('#f4f0e8'), font='DejaVu Sans', ink=INK, inkw=8)
        for k in range(min(12, int((t - 33.3) * 5))):
            x = -150 + (k % 6) * 380; y = 1700 + (k // 6) * 450
            reindeer(ctx, x, y + 300, 0.55, f=1, t=t, dark=True)
            line(ctx, [(x - 120, y - 120), (x + 260, y + 220)], 18, hexc('#ff5a5a', 0.85))
    elif t < 38.1:
        fence(ctx, -400, 2000, 2000, 400, '#8a8aa8')
        shape(ctx, rrect(500, 900, 600, 300, 30), hexc('#e0b040'), lw=6)
        text(ctx, '€€€', 800, 1110, 170, hexc('#5a3a1a'), font='DejaVu Sans')
        line(ctx, [(450, 850), (1150, 1250)], 22, hexc('#ff5a5a'))
    else:
        # warning sign, cars whoosh past
        line(ctx, [(800, 2300), (800, 1300)], 30, hexc('#8a8a9a'))
        shape(ctx, poly([(800, 700), (1150, 1300), (450, 1300)]), hexc('#c8323c'), lw=8)
        shape(ctx, poly([(800, 820), (1060, 1250), (540, 1250)]), hexc('#f4e08a'), lw=5)
        reindeer(ctx, 780, 1210, 0.45, f=1, t=t)
        u = ((t - 38.1) * 1.3) % 1
        glow(ctx, lerp(-600, 2400, u), 2100, 400, hexc('#fff4c8'), 0.9)
        shape(ctx, rrect(lerp(-600, 2400, u) - 300, 2050, 500, 150, 40), hexc('#3a5aa0'), lw=5)

COUNT = dict(name='count', bg=count_bg, mid=count_mid, p_bg=0.5, anchor=(800, 1500),
             grade=dict(lift=(0.07, 0.06, 0.14), gain=(1.0, 0.98, 1.0), sat=1.2), bloom=0.5)

# ================= SHED: reflective paint demo (night, lamp) =================
SF = 1650

def shed_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#7a4a2a'), ink=False, tex='streak')
    for k in range(-8, 16):
        line(ctx, [(k * 200, -1000), (k * 200, 3000)], 8, hexc('#4a2a14', 0.6))
    window_lit(ctx, 1200, 200, 320, 420, sky_stops(1.0), floor_y=SF, a=0.05)
    lamp(ctx, 400, 150, 40, a=0.8)

def shed_mid(ctx, t):
    shape(ctx, rect(-1600, SF, 4800, 2000), hexc('#5a3a24'), lw=4, tex='streak')
    torch = t > 42.6
    # road sign + safety vest on the wall
    shape(ctx, rect(820, 650, 300, 300), hexc('#3a5aa0'), lw=6)
    text(ctx, 'E8', 970, 850, 120, hexc('#f4f4f4'), font='DejaVu Sans')
    vx = 1350
    shape(ctx, poly([(vx - 150, 600), (vx + 150, 600), (vx + 170, 1000), (vx - 170, 1000)]), hexc('#e8ff3a'), lw=5)
    for yy in (750, 880):
        shape(ctx, rect(vx - 160, yy, 320, 40), hexc('#d8d8d8'), lw=3)
    if torch:
        g = 0.7 + 0.3 * math.sin(t * 3)
        glow(ctx, 970, 800, 300, hexc('#ffffff'), 0.6 * g)
        for yy in (770, 900):
            glow(ctx, vx, yy, 200, hexc('#ffffff'), 0.7 * g)
            shape(ctx, rect(vx - 160, yy - 20, 320, 40), hexc('#ffffff'), lw=3)
    # paint tin on the bench
    shape(ctx, rect(200, SF - 220, 900, 40), hexc('#6b3f25'), lw=5, tex='streak')
    shape(ctx, rrect(800, SF - 380, 160, 160, 14), hexc('#c8d0d8'), lw=4)
    text(ctx, 'REFLECT', 880, SF - 285, 30, hexc('#2a2a32'), font='DejaVu Sans')
    hand = person(ctx, 250, SF + 800, 1050, HERD_COAT, HERDER,
                  dict(face=1, armR=110 if torch else 150, elbR=-10 if torch else -60, mouth='smile' if (t * 4) % 1 < 0.5 else 'grin', look=(0.3, -0.2), skin=SKINS[3]))
    if torch:
        shape(ctx, rrect(hand[0] - 10, hand[1] - 25, 110, 50, 12), hexc('#3a3a42'), lw=3)
        shaft(ctx, [(hand[0] + 100, hand[1] - 20), (hand[0] + 100, hand[1] + 20)], [(1500, 500), (1500, 1100)], hexc('#fff8d0'), 0.8)
    else:
        spray_can(ctx, hand[0], hand[1] - 20, 1.3, 0.0, t)
        if t > 40.5:
            text(ctx, '!', 600, 700, 240, hexc('#ffe08a'), ink=INK, inkw=12)

SHED = dict(name='shed', bg=shed_bg, mid=shed_mid, p_bg=0.8, anchor=(800, 1500),
            grade=dict(lift=(0.07, 0.05, 0.1), gain=(1.0, 0.94, 0.9), sat=1.2), bloom=0.55)

# ================= END: herd of shining antlers under the aurora =================
def end_bg(ctx, t):
    sky_dress(ctx, t, 1.0)
    hills(ctx, 1150, t, cols=('#2a3a6a', '#1e2e52', '#3a4a80'))
    forest(ctx, 1350, 1.0, seed=8)

def end_mid(ctx, t):
    snow_ground(ctx, 1400, 1.0)
    shaft(ctx, [(1700, 1450), (1750, 1450)], [(-400, 3000), (1900, 3000)], hexc('#fff4c8'), 0.7)
    for k, (x, y, s, f) in enumerate(((-100, 1900, 0.75, 1), (500, 2100, 0.95, -1), (1100, 1950, 0.8, 1), (1650, 2250, 1.05, -1), (200, 2500, 1.15, 1), (1000, 2600, 1.2, -1))):
        reindeer(ctx, x + 20 * math.sin(t + k), y, s, f=f, t=t + k, dark=True, glow_a=0.85 + 0.15 * math.sin(t * 2 + k))
    hand = person(ctx, 1950, 2700, 1000, HERD_COAT, HERDER, dict(face=-1, armL=25, armR=25, mouth='smile', eyes='happy', look=(-0.3, 0), skin=SKINS[3]))
    if t > 56.3:
        spray_can(ctx, hand[0] - 10, hand[1] - 20, 1.2, 0.0, t)
    particles(ctx, 7, 60, (-600, 0, 2200, 2400), t, col=(1, 1, 1), size=5, drift=(6, 40), a=0.6)

END = dict(name='end', bg=end_bg, mid=end_mid, p_bg=0.5, anchor=(800, 1500),
           grade=dict(lift=(0.07, 0.06, 0.14), gain=(1.0, 0.98, 1.02), sat=1.2), bloom=0.55)

SHOTS = [
    (PEN, 0.0, (800, 1700, 0.55), (800, 1750, 0.6), 0),
    (PEN, 2.3, (900, 2000, 0.72), (900, 1990, 0.78), 0),
    (PEN, 4.2, (600, 1700, 0.95), (620, 1690, 1.02), 0),
    (PEN, 5.9, (900, 1550, 1.0), (900, 1530, 1.08), 0),
    (PEN, 8.3, (900, 1500, 0.8), (900, 1490, 0.86), 0),
    (PEN, 10.1, (600, 1800, 0.95), (600, 1790, 1.02), 0),
    (PEN, 11.8, (1400, 2000, 0.72), (1400, 1990, 0.78), 0),
    (PEN, 13.9, (1200, 1700, 0.62), (1200, 1700, 0.66), 0),
    (LAP, 15.5, (800, 1400, 0.58), (800, 1400, 0.62), 0),
    (LAP, 17.9, (800, 1200, 0.85), (800, 1190, 0.92), 0),
    (ROAD, 20.1, (800, 1700, 0.58), (800, 1700, 0.62), 0),
    (ROAD, 21.4, (450, 1950, 0.95), (470, 1940, 1.02), 0),
    (ROAD, 23.0, (900, 1800, 0.7), (900, 1800, 0.75), 0),
    (ROAD, 25.1, (700, 1950, 0.75), (700, 1950, 0.8), 0),
    (ROAD, 27.6, (900, 1700, 0.6), (900, 1700, 0.64), 0),
    (ROAD, 29.9, (800, 1850, 0.72), (800, 1850, 0.8), 0),
    (ROAD, 31.7, (800, 1700, 0.6), (800, 1700, 0.62), 0),
    (COUNT, 33.1, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (COUNT, 36.8, (800, 1500, 0.62), (800, 1500, 0.66), 0),
    (COUNT, 38.1, (800, 1550, 0.62), (800, 1550, 0.68), 0),
    (SHED, 39.6, (650, 1500, 0.6), (650, 1500, 0.66), 0),
    (SHED, 41.3, (800, 1350, 0.75), (800, 1350, 0.8), 0),
    (SHED, 43.6, (1150, 1000, 0.9), (1150, 1000, 0.98), 0),
    (ROAD, 45.5, (800, 1900, 0.65), (800, 1900, 0.7), 0),
    (ROAD, 47.5, (800, 1750, 0.6), (800, 1750, 0.62), 0),
    (ROAD, 49.3, (450, 1850, 0.9), (450, 1840, 0.98), 0),
    (ROAD, 51.4, (900, 1700, 0.6), (900, 1700, 0.64), 0),
    (ROAD, 53.3, (1000, 1600, 0.75), (1000, 1600, 0.8), 0),
    (END, 55.4, (800, 1700, 0.55), (800, 1700, 0.6), 0),
    (END, 57.5, (800, 1900, 0.65), (800, 1880, 0.7), 0),
]
TRANS = {8: 'dissolve', 10: 'dissolve', 13: 'dissolve', 17: 'whipL', 20: 'dissolve', 23: 'dissolve', 28: 'dissolve'}
SHAKES = [(32.3, 0.4, 12)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def hiss(t0, d, g=0.05):
        place(buf, bp(noise(d), 3000, 8000), t0, g)
    def wind(t0, t1, g=0.03):
        place(buf, lp(noise(t1 - t0), 500), t0, g)
    def engine(t0, t1, g=0.05):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * 70 * tt) + 0.5 * np.sin(2 * np.pi * 140 * tt)) * np.linspace(0.2, 1, n), t0, g)
    wind(0.0, 59.5, 0.025)
    for k in range(5):
        hiss(4.2 + k * 1.4, 0.8, 0.05)
    crowd(11.8, 15.5, 0.08, 0.5)
    snap(12.4, 0.05); snap(13.4, 0.05)
    whoosh(15.5, 0.5, 0.06)
    whoosh(20.1, 0.4, 0.05)
    engine(27.7, 31.5, 0.06)
    place(buf, bp(noise(1.0), 1500, 4000) * np.linspace(1, 0, int(1.0 * SR)), 31.2, 0.12)   # brakes
    thud(32.3, 0.3, 80)
    for k in range(10):
        clank(33.3 + k * 0.28, 0.03, 1600)
    snap(36.9, 0.08)
    whoosh(38.4, 0.6, 0.08); whoosh(39.0, 0.5, 0.06)
    hiss(40.3, 0.6, 0.05)
    clank(42.6, 0.06, 900)
    whoosh(45.5, 0.4, 0.05)
    engine(47.5, 52.0, 0.05)
    place(buf, np.sin(2 * np.pi * 1760 * np.arange(int(0.6 * SR)) / SR) * np.linspace(1, 0, int(0.6 * SR)), 48.5, 0.05)   # shimmer
    whoosh(55.4, 0.5, 0.05)
