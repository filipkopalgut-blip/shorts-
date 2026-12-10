from common import *
from scenes1 import particles
from scenes3 import *

DUR = 59.0
TURN, REVEAL, PAYOFF = 31.8, 39.6, 52.6

COOK_COAT = '#1f3a72'
COOK = {'tricorn': 1, 'buttons': 1}
OFFS = [('#2a4a86', {'tricorn': 1, 'buttons': 1, 'mustache': '#5a3a2a'}),
        ('#7a2a34', {'wig': 1, 'buttons': 1}),
        ('#2a5a5a', {'tricorn': 1, 'specs': 1, 'buttons': 1})]
SAIL = [('#f4f0e8', {'stripes': 1, 'flatcap': 1}), ('#c0503a', {'cap': '#2a3a6a', 'beard': '#6a4a2a'}),
        ('#3f6fa8', {'stripes': 1, 'cap': '#c8323c'}), ('#8a6a3a', {'flatcap': 1, 'belt': '#3a2a20'}),
        ('#f4f0e8', {'stripes': 1, 'beard': '#3a2a1a'}), ('#4c8f6a', {'cap': '#e0b040'})]
SICK = '#c8dca8'

def phase(t):
    if t < 31.8:
        return 0.0
    if t < 45.2:
        return 0.5
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#2f74d0')), (0.6, hexc('#8ec8f4')), (1, hexc('#eaf6fa'))],
            0.5: [(0, hexc('#5a4ab0')), (0.5, hexc('#f08aa0')), (1, hexc('#ffd09a'))],
            1.0: [(0, hexc('#0c1440')), (0.6, hexc('#243a8a')), (1, hexc('#5a4a9a'))]}[p]

def sea_cols(p):
    return {0.0: ('#3aa0d8', '#1a5a9a'), 0.5: ('#c87a9a', '#4a3a7a'), 1.0: ('#2a3a7a', '#0a1430')}[p]

def sky_dress(ctx, t, p):
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(p))
    if p == 0:
        for (x, y, s) in ((-100, 150, 150), (1200, -50, 180), (600, 380, 100)):
            cloud2(ctx, x + t * 10, y, s)
        glow(ctx, 1400, 0, 400, hexc('#fff8d0'), 0.6)
    elif p == 0.5:
        shape(ctx, ellipse(1250, 980, 160, 160), hexc('#ffd27a'), ink=False); glow(ctx, 1250, 980, 700, hexc('#ffb070'), 0.8)
        for (x, y, s) in ((-100, 300, 140), (900, 120, 160)):
            cloud2(ctx, x + t * 6, y, s, tint='#ffc8b8', shade='#b878a8')
    else:
        rng = np.random.default_rng(5)
        for k in range(70):
            x, y = rng.uniform(-1500, 3100), rng.uniform(-1400, 900)
            shape(ctx, ellipse(x, y, 4, 4), hexc('#ffffff', 0.4 + 0.5 * abs(math.sin(t * 2 + k))), ink=False)
        shape(ctx, ellipse(1350, 150, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1350, 150, 350, hexc('#dfe8ff'), 0.5)

def sea(ctx, y0, t, p, y1=3600):
    a, b = sea_cols(p)
    shape(ctx, rect(-1600, y0, 4800, y1 - y0), hexc(a), ink=False, grad=lingrad(0, y0, 0, y0 + 1400, [(0, hexc(a)), (1, hexc(b))]))
    for k in range(16):
        yy = y0 + 10 + k * k * 7
        line(ctx, [(x, yy + 5 * math.sin(x * 0.01 + t * 1.5 + k)) for x in range(-1600, 3200, 60)], 2 + k * 0.35, hexc('#ffffff', 0.25))

def ship(ctx, x, y, s, t, p, flag=True):
    """side view sailing ship, waterline at y"""
    bob = 8 * s * math.sin(t * 1.6)
    ctx.save(); ctx.translate(x, y + bob); ctx.rotate(0.02 * math.sin(t * 1.2)); ctx.scale(s, s)
    for mx, mh in ((-260, 760), (20, 880), (280, 640)):
        line(ctx, [(mx, -120), (mx, -120 - mh)], 22, hexc('#6b3f25'))
        for k, (w, yy) in enumerate(((300, -120 - mh * 0.35), (240, -120 - mh * 0.62), (170, -120 - mh * 0.86))):
            hgt = mh * 0.22
            shape(ctx, poly([(mx - w / 2, yy - hgt), (mx + w / 2, yy - hgt), (mx + w / 2 + 14, yy), (mx - w / 2 - 14, yy)]),
                  hexc('#fbf4e2' if p < 1 else '#c8c8e0'), lw=5, tex='noise', tex_alpha=0.25)
            line(ctx, [(mx - w / 2 - 20, yy - hgt), (mx + w / 2 + 20, yy - hgt)], 9, hexc('#5a3520'))
    line(ctx, [(-560, -150), (-260, -840)], 4); line(ctx, [(560, -160), (280, -720)], 4)
    line(ctx, [(380, -170), (700, -260)], 14, hexc('#6b3f25'))   # bowsprit
    if flag:
        f = [(20, -1000), (140 + 10 * math.sin(t * 5), -985), (20, -950)]
        shape(ctx, poly(f), hexc('#c8323c'), lw=3)
    hull = [(-560, -190), (620, -190), (520, 40), (-480, 40)]
    shape(ctx, poly(hull), hexc('#7a4a2a'), lw=6, tex='streak')
    shape(ctx, rect(-560, -190, 1180, 60), hexc('#e8c070'), lw=4)
    for k in range(7):
        shape(ctx, rrect(-420 + k * 140, -110, 50, 40, 6), hexc('#ffd28a' if p == 1 else '#2a2a3a'), lw=3)
        if p == 1:
            glow(ctx, -395 + k * 140, -90, 90, hexc('#ffc46a'), 0.5)
    shape(ctx, rect(-620, -330, 150, 150), hexc('#8a5a34'), lw=5, tex='streak')
    ctx.restore()
    shape(ctx, ellipse(x, y + 40 * s, 640 * s, 30 * s), hexc('#ffffff', 0.35), ink=False)

def bowl(ctx, x, y, s=1.0):
    shape(ctx, ellipse(x, y, 110 * s, 34 * s), hexc('#f0e4a8'), lw=3 * s)
    rng = np.random.default_rng(int(x) % 97)
    for k in range(14):
        a = rng.uniform(0, 2 * PI); r = rng.uniform(0, 80 * s)
        xx, yy = x + math.cos(a) * r, y - 6 * s + math.sin(a) * r * 0.25
        line(ctx, [(xx - 18 * s, yy), (xx + 18 * s, yy - 8 * s)], 3 * s, hexc('#c8b05a'))
    shape(ctx, poly([(x - 120 * s, y), (x + 120 * s, y), (x + 80 * s, y + 70 * s), (x - 80 * s, y + 70 * s)]), hexc('#e8ecf4'), lw=4 * s)
    line(ctx, [(x - 100 * s, y + 20 * s), (x + 100 * s, y + 20 * s)], 6 * s, hexc('#3a6ab8'))

def keg(ctx, x, y, s=1.0, label=True, lid=True):
    """standing barrel, bottom centre at (x,y)"""
    shape(ctx, poly([(x - 95 * s, y - 280 * s), (x + 95 * s, y - 280 * s), (x + 115 * s, y - 140 * s), (x + 95 * s, y), (x - 95 * s, y), (x - 115 * s, y - 140 * s)]),
          hexc('#a8743f'), lw=5 * s, tex='streak')
    for yy in (y - 240 * s, y - 40 * s):
        line(ctx, [(x - 106 * s, yy), (x + 106 * s, yy)], 10 * s, hexc('#4a4a55'))
    if lid:
        shape(ctx, ellipse(x, y - 280 * s, 95 * s, 22 * s), hexc('#c89058'), lw=4 * s)
    if label:
        shape(ctx, rect(x - 70 * s, y - 175 * s, 140 * s, 60 * s), hexc('#f4ead2'), lw=3 * s)
        text(ctx, 'KRAUT', x, y - 132 * s, 34 * s, hexc('#5a2a1a'), font='DejaVu Sans')

def deck_floor(ctx, y0, p):
    col = ['#c89058', '#b87a58', '#5a4a6a'][int(p * 2)]
    wood_floor(ctx, -1600, y0, 3200, 3600, 800, y0 - 600, col, n=30)

def bulwark(ctx, y, p):
    col = ['#8a5a34', '#7a4a3a', '#3a3050'][int(p * 2)]
    shape(ctx, rect(-1600, y - 220, 4800, 220), hexc(col), lw=6, tex='streak')
    shape(ctx, rect(-1600, y - 250, 4800, 40), hexc('#e8c070' if p < 1 else '#7a6a6a'), lw=4)
    for x in range(-1500, 3200, 260):
        shape(ctx, rect(x, y - 240, 30, 240), hexc('#6b3f25'), lw=3)

def mast(ctx, x, y, p):
    line(ctx, [(x, y), (x, y - 3500)], 70, hexc('#6b3f25'))
    line(ctx, [(x - 20, y), (x - 20, y - 3500)], 12, hexc('#8a5a34'))
    for k in range(-6, 7):
        line(ctx, [(x, y - 1800), (x + k * 220, y - 40)], 5, hexc('#3a2a1a', 0.8))
    for j in range(5):
        line(ctx, [(x - 6 * 220 * (1 - j / 6), y - 40 - j * 330), (x + 6 * 220 * (1 - j / 6), y - 40 - j * 330)], 4, hexc('#3a2a1a', 0.7))

def lantern(ctx, x, y, s=1.0, a=0.8):
    line(ctx, [(x, y - 160 * s), (x, y - 60 * s)], 5 * s)
    shape(ctx, rrect(x - 40 * s, y - 70 * s, 80 * s, 110 * s, 12 * s), hexc('#ffe08a'), lw=5 * s)
    for k in (-1, 1):
        line(ctx, [(x + k * 20 * s, y - 70 * s), (x + k * 20 * s, y + 40 * s)], 4 * s)
    glow(ctx, x, y - 15 * s, 520 * s, hexc('#ffc46a'), a)

# ================= TABLE: officers eat on the quarterdeck, crew watches =================
TY = 1700

def table_bg(ctx, t):
    p = phase(t)
    sky_dress(ctx, t, p)
    sea(ctx, 1150, t, p)
    ship(ctx, 1500, 1170, 0.35, t + 2, p)
    mast(ctx, -350, TY - 100, p)

def table_mid(ctx, t):
    p = phase(t)
    deck_floor(ctx, TY - 300, p)
    bulwark(ctx, TY - 280, p)
    if p > 0:
        lantern(ctx, 1450, 650, 1.1, 0.7 if p == 1 else 0.45)
    # watching crew behind (left, peeking over barrels)
    demand = 45.2 < t < 48.6
    lean = t > 39.6
    for k in range(4):
        coat, acc = SAIL[k]
        x = -250 + k * 230 + (120 if demand else 0)
        if demand:
            x = 80 + k * 260
        mood = 'laugh' if 8.0 < t < 10.5 else ('o' if lean else 'flat')
        person(ctx, x, TY + 60 + (k % 2) * 40, 700, coat, acc,
               dict(face=1, mouth='open' if demand and (t * 4 + k) % 1 < 0.5 else mood, eyes='happy' if mood == 'laugh' else ('wide' if lean else 'dot'),
                    brow=1 if demand else (0 if mood == 'laugh' else -1), look=(0.4, 0), skin=SKINS[(k + 1) % 6],
                    armR=150 if demand else (165 if 8.0 < t < 10.5 and k == 1 else 25), elbR=-40 if demand else (-160 if k == 1 else 0)))
    if not demand:
        keg(ctx, -150, TY + 170, 0.95, label=False); keg(ctx, 220, TY + 190, 0.9, label=False)
    # officers behind table eating
    for k, (coat, acc) in enumerate(OFFS):
        x = 960 + k * 300
        chew = (t * 3 + k) % 1 < 0.5
        hand = person(ctx, x, TY + 20, 720, coat, acc,
                      dict(face=-1, armL=100 + 40 * math.sin(t * 3 + k), elbL=-70, mouth='smile' if chew else 'grin', eyes='happy' if k == 1 else 'dot',
                           look=(-0.3 if lean else 0, 0), skin=SKINS[k * 2 % 6]), shadow=False)
        line(ctx, [hand, (hand[0] - 40, hand[1] - 30)], 8, hexc('#d8d8e0'))
    # table (front panel hides the officers' legs)
    shape(ctx, rect(760, TY - 290, 1040, 40), hexc('#f4f0e8'), lw=5)
    shape(ctx, poly([(760, TY - 250), (1800, TY - 250), (1780, TY + 40), (780, TY + 40)]), hexc('#f4f0e8'), lw=5, tex='noise', tex_alpha=0.2)
    shape(ctx, rect(760, TY - 30, 1040, 22), hexc('#c8323c'), ink=False)
    for k in range(3):
        bowl(ctx, 960 + k * 300, TY - 300, 0.8)
    # rationing: Cook ladles small portions
    if demand or 46.8 < t < 48.6:
        pass
    if t < 2.0 or 33.2 < t < 34.2:
        g = 1.0
        glow(ctx, 1260, TY - 60, 300, hexc('#fff0a0'), 0.5 * g)
    particles(ctx, 4, 30, (-600, 400, 2200, 2400), t, col=(1, 0.95, 0.8), size=3, a=0.3)

TABLE = dict(name='table', bg=table_bg, mid=table_mid, p_bg=0.55, anchor=(800, 1500),
             grade=dict(lift=(0.05, 0.03, 0.1), gain=(0.83, 0.78, 0.77), sat=1.25), bloom=0.45)

# ================= COOK close-up / portrait on deck (hook + turn) =================
def cook_bg(ctx, t):
    p = phase(t)
    sky_dress(ctx, t, p)
    sea(ctx, 1250, t, p)
    ship(ctx, 100, 1270, 0.3, t + 5, p)
    mast(ctx, 1700, 2000, p)

def cook_mid(ctx, t):
    p = phase(t)
    deck_floor(ctx, 1500, p)
    bulwark(ctx, 1520, p)
    think = 31.8 < t < 33.3
    hand = person(ctx, 800, 2150, 1000, COOK_COAT, COOK,
                  dict(face=-1, armL=150 if think else 60, elbL=-150 if think else -80, armR=25, brow=1 if think else 0,
                       mouth='open' if (t * 5) % 1 < 0.5 and not think else ('flat' if think else 'smile'), look=(-0.2, -0.1) if think else (-0.1, 0)))
    if not think:
        shape(ctx, rrect(hand[0] - 70, hand[1] - 70, 140, 100, 12), hexc('#f4ead2'), lw=4)   # log book
    else:
        text(ctx, '!', 1150, 700, 260, hexc('#ffe08a'), ink=INK, inkw=12)
    if p > 0:
        lantern(ctx, 1350, 900, 1.1, 0.5)

COOK_S = dict(name='cook', bg=cook_bg, mid=cook_mid, p_bg=0.5, anchor=(800, 1500),
              grade=dict(lift=(0.05, 0.03, 0.1), gain=(0.83, 0.78, 0.77), sat=1.25), bloom=0.45)

# ================= OCEAN: wide ship, storms and cannons =================
def ocean_bg(ctx, t):
    storm = 13.5 < t < 15.5
    if storm:
        sky2(ctx, -1600, -1500, 3200, 2400, [(0, hexc('#2a2a4a')), (0.6, hexc('#5a6a8a')), (1, hexc('#9aa8b8'))])
        for (x, y, s) in ((0, 150, 200), (1100, 50, 220)):
            cloud2(ctx, x + t * 20, y, s, tint='#8a90a8', shade='#4a4a6a')
        if (t * 3) % 1 < 0.12:
            line(ctx, [(900, 0), (840, 300), (930, 420), (860, 900)], 14, hexc('#fff8c0'))
    else:
        sky_dress(ctx, t, phase(t))

def ocean_mid(ctx, t):
    p = phase(t)
    storm = 13.5 < t < 15.5
    sea(ctx, 1300, t * (3 if storm else 1), p)
    ship(ctx, 800, 1650, 0.95, t * (3 if storm else 1), p)
    if 14.3 < t < 15.5:   # cannon smoke from an enemy ship
        ship(ctx, -500, 1500, 0.45, t, p, flag=False)
        for k in range(4):
            u = (t - 14.3) * 0.8 + k * 0.1
            shape(ctx, ellipse(-200 + u * 200 + k * 40, 1420 - k * 30, 60 + 80 * u, 50 + 60 * u), hexc('#f0f0f0', max(0, 0.8 - u * 0.5)), ink=False)
    if t > 51:
        glow(ctx, 800, 1200, 700, hexc('#ffe0a0'), 0.3)
    particles(ctx, 6, 40, (-600, 600, 2200, 2400), t, col=(1, 1, 1), size=3, a=0.3)

OCEAN = dict(name='ocean', bg=ocean_bg, mid=ocean_mid, p_bg=0.4, anchor=(800, 1500),
             grade=dict(lift=(0.05, 0.04, 0.1), gain=(0.83, 0.80, 0.78), sat=1.2), bloom=0.45)

# ================= SICK: below deck, scurvy =================
def sick_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#5a3a24'), ink=False, tex='streak')
    for k in range(-6, 14):
        line(ctx, [(k * 220, -1000), (k * 220, 3000)], 8, hexc('#3a2414', 0.6))
    for x in (-200, 500, 1200):
        shape(ctx, rect(x - 50, -900, 100, 3000), hexc('#4a2a18'), lw=4, tex='streak')
    shape(ctx, ellipse(1350, 500, 70, 70), hexc('#bfe0ff'), lw=8)   # porthole
    glow(ctx, 1350, 500, 260, hexc('#d8f0ff'), 0.4)

def hammock(ctx, x0, x1, y, sag, col='#e8dcc0'):
    pts = [(x0 + (x1 - x0) * k / 20, y + sag * math.sin(PI * k / 20)) for k in range(21)]
    ctx.new_path(); ctx.move_to(*pts[0])
    for pp in pts[1:]:
        ctx.line_to(*pp)
    for pp in reversed(pts):
        ctx.line_to(pp[0], pp[1] + 60)
    ctx.close_path()
    ctx.set_source_rgba(*hexc(col)); ctx.fill_preserve(); ctx.set_source_rgba(*INK); ctx.set_line_width(5); ctx.stroke()
    line(ctx, [(x0 - 80, y - 100), (x0, y)], 4); line(ctx, [(x1 + 80, y - 100), (x1, y)], 4)

def sick_mid(ctx, t):
    wood_floor(ctx, -1600, 1700, 3200, 3600, 800, 1100, '#7a5030')
    lantern(ctx, 800, 450, 1.2, 0.8)
    # hammocks with sick sailors
    hammock(ctx, -300, 500, 900, 160)
    person(ctx, 100, 1080, 520, '#f4f0e8', {'stripes': 1}, dict(face=1, lean=-1.5, eyes='shut', mouth='frown', skin=SICK), shadow=False)
    shape(ctx, rrect(-180, 960, 560, 120, 50), hexc('#8a9ab8'), lw=4)
    hammock(ctx, 1000, 1800, 950, 160, '#d8c8a8')
    # main sick sailor, sitting, gums bleeding / weak
    weak = t > 17.6
    person(ctx, 700, 2300, 980, SAIL[1][0], SAIL[1][1],
           dict(face=1, lean=0.15 if weak else 0, armR=20, armL=20, brow=-1, eyes='shut' if weak else 'dot',
                mouth='open' if 16.0 < t < 16.6 else 'frown', skin=SICK, look=(0.2, 0.1)))
    if 16.2 < t < 17.6:   # old wound opens on arm
        shape(ctx, ellipse(880, 1700, 30, 12), hexc('#c8323c'), lw=3)
    if 15.5 < t < 16.4:
        text(ctx, 'SCURVY', 800, 1150, 150, hexc('#c8e08a'), font='DejaVu Sans', ink=INK, inkw=10)
    keg(ctx, 1450, 2250, 1.3, label=False)

SICK_S = dict(name='sick', bg=sick_bg, mid=sick_mid, p_bg=0.8, anchor=(800, 1500),
              grade=dict(lift=(0.06, 0.05, 0.1), gain=(0.87, 0.84, 0.75), sat=1.15), bloom=0.55)

# ================= MAP: the voyage =================
ROUTE = [(250, 700), (330, 1100), (420, 1500), (600, 1750), (900, 1700), (1150, 1500), (1300, 1250), (1320, 950), (1100, 800), (800, 900), (520, 850), (250, 700)]

def map_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a2a20'), ink=False, tex='streak')
    glow(ctx, 1400, 300, 900, hexc('#ffb05a'), 0.25)

def map_mid(ctx, t):
    shape(ctx, rect(-700, 100, 3000, 2800), hexc('#6b3f25'), ink=False, tex='streak', tex_alpha=0.6)
    shape(ctx, rect(-50, 350, 1700, 1800), hexc('#f0dcae'), lw=6, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(-20, 380, 1640, 1740), hexc('#9ac8d8'), lw=3)
    for (x, y, rx, ry, c) in ((250, 650, 160, 150, '#8ab86a'), (420, 1250, 110, 260, '#a8c870'), (1000, 1000, 90, 120, '#8ab86a'),
                              (1350, 1800, 140, 110, '#c8b070'), (1520, 1450, 70, 140, '#8ab86a'), (900, 520, 300, 120, '#a8c870')):
        shape(ctx, ellipse(x, y, rx, ry), hexc(c), lw=4, tex='noise')
    text(ctx, 'ENGLAND', 250, 560, 40, hexc('#3a2a1a'), font='DejaVu Sans')
    text(ctx, 'NEW ZEALAND', 1520, 1640, 34, hexc('#3a2a1a'), font='DejaVu Sans')
    # route draw: first leg 19.7-23.3, full loop 48.6-52.5
    if t < 40:
        u = smooth((t - 19.9) / 3.0) * 0.55
    else:
        u = 0.55 + 0.45 * smooth((t - 48.8) / 3.0)
    n = len(ROUTE) - 1
    m = u * n
    pts = [ROUTE[i] for i in range(int(m) + 1)]
    if int(m) < n:
        a, b = ROUTE[int(m)], ROUTE[int(m) + 1]; f = m - int(m)
        pts.append((lerp(a[0], b[0], f), lerp(a[1], b[1], f)))
    ctx.set_dash([26, 18]); line(ctx, pts, 12, hexc('#c8323c')); ctx.set_dash([])
    sx, sy = pts[-1]
    ship(ctx, sx, sy, 0.12, t, 0.0)
    # compass rose
    shape(ctx, ellipse(1450, 600, 110, 110), hexc('#f4ead2'), lw=4)
    shape(ctx, poly([(1450, 470), (1475, 600), (1450, 730), (1425, 600)]), hexc('#c8323c'), lw=3)
    if t > 51.2:
        text(ctx, '0 LOST', 800, 1300, 170, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=12)
    shape(ctx, rect(1800, 500, 50, 220), hexc('#f4f0e0'), lw=4)
    shape(ctx, ellipse(1825, 470, 16, 30), hexc('#ffd060'), ink=False); glow(ctx, 1825, 470, 400, hexc('#ffc46a'), 0.6)

MAP = dict(name='map', bg=map_bg, mid=map_mid, p_bg=0.8, anchor=(800, 1300),
           grade=dict(lift=(0.06, 0.03, 0.08), gain=(0.77, 0.73, 0.70), sat=1.25), bloom=0.4)

# ================= HOLD: barrel after barrel =================
def hold_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#6a4428'), ink=False, tex='streak')
    for k in range(-8, 16):
        line(ctx, [(-1600, k * 180), (3200, k * 180 + 40)], 7, hexc('#3a2414', 0.5))
    shape(ctx, rect(500, -1000, 600, 900), hexc('#ffe8b0'), lw=6)   # open hatch light
    shaft(ctx, [(500, -100), (1100, -100)], [(250, 1900), (1350, 1900)], hexc('#fff0c0'), 0.3)

def hold_mid(ctx, t):
    wood_floor(ctx, -1600, 1700, 3200, 3600, 800, 1100, '#8a5a34')
    for row in range(2):
        for k in range(6):
            x = -600 + k * 260 + row * 130
            if row == 0 or k < 5:
                keg(ctx, x, 1550 + row * 250, 1.0, label=row == 1)
    # barrel being lowered on a rope
    u = ((t - 23.4) * 0.9) % 1 if t > 23.4 else 0
    by = lerp(400, 1500, smooth(u))
    line(ctx, [(800, -400), (800, by - 290)], 8, hexc('#d9b47a'))
    keg(ctx, 800, by, 1.1)
    # Cook pointing, a sailor hauling
    person(ctx, 1450, 2350, 980, COOK_COAT, COOK, dict(face=-1, armL=110, elbL=-10, mouth='open' if (t * 5) % 1 < 0.5 else 'smile', look=(-0.3, -0.1)))
    person(ctx, 200, 2420, 900, SAIL[3][0], SAIL[3][1], dict(face=1, armR=165, elbR=-150, armL=165, elbL=-150, mouth='grin', brow=1, skin=SKINS[3]))

HOLD = dict(name='hold', bg=hold_bg, mid=hold_mid, p_bg=0.8, anchor=(800, 1500),
            grade=dict(lift=(0.06, 0.04, 0.08), gain=(0.87, 0.82, 0.75), sat=1.2), bloom=0.55)

# ================= DECK: sailors refuse / tip it overboard; night ending =================
DY = 1650

def deck_bg(ctx, t):
    p = phase(t)
    sky_dress(ctx, t, p)
    sea(ctx, 1150, t, p)
    mast(ctx, 1650, DY + 200, p)

def deck_mid(ctx, t):
    p = phase(t)
    deck_floor(ctx, DY - 260, p)
    bulwark(ctx, DY - 240, p)
    if p < 1:
        # refusing (27.7-30.2): sailors push bowls away
        for k in range(3):
            coat, acc = SAIL[k + 2]
            x = 0 + k * 330
            person(ctx, x, DY + 300 + (k % 2) * 40, 820, coat, acc,
                   dict(face=1 if k < 2 else -1, armR=90, elbR=40, armL=30, brow=-1, mouth='frown', eyes='shut' if k == 1 else 'dot', skin=SKINS[(k + 3) % 6]))
        bowl(ctx, 500, DY + 20, 0.9)
        # tipping a barrel over the side (30.3-31.8)
        tip = smooth((t - 30.4) / 1.0) if t > 30.2 else 0
        ctx.save(); ctx.translate(1250, DY - 260); ctx.rotate(-tip * 1.9)
        keg(ctx, 0, 0, 1.0)
        ctx.restore()
        if tip > 0.5:
            for k in range(10):
                u = (tip - 0.5) * 2
                shape(ctx, ellipse(1330 + k * 18 + u * 120, DY - 520 + u * 300 + k * 20, 16, 10), hexc('#d8c870'), lw=2)
        person(ctx, 1500, DY + 360, 860, SAIL[0][0], SAIL[0][1],
               dict(face=-1, armL=140 if tip < 0.6 else 100, elbL=-20, mouth='grin', eyes='happy', skin=SKINS[0]))
    else:
        # night: sailors happily eating under the lantern
        lantern(ctx, 800, 700, 1.4, 0.9)
        keg(ctx, 1250, DY + 60, 0.85)
        for k in range(4):
            coat, acc = SAIL[k]
            x = 50 + k * 470 - (130 if k > 1 else 0)
            hand = person(ctx, x, DY + 380 + (k % 2) * 60, 860, coat, acc,
                          dict(face=1 if k < 2 else -1, armR=110 + 30 * math.sin(t * 3 + k), elbR=-80, armL=110 + 30 * math.sin(t * 3 + k), elbL=-80,
                               mouth='smile' if (t * 3 + k) % 1 < 0.5 else 'grin', eyes='happy', skin=SKINS[(k + 1) % 6]))
            bowl(ctx, hand[0], hand[1] + 20, 0.6)
        if t > 57.5:
            person(ctx, 1700, DY + 560, 900, COOK_COAT, COOK, dict(face=-1, armL=25, armR=25, mouth='smile', eyes='happy', look=(-0.3, 0)))

DECK = dict(name='deck', bg=deck_bg, mid=deck_mid, p_bg=0.5, anchor=(800, 1500),
            grade=dict(lift=(0.05, 0.03, 0.1), gain=(0.83, 0.78, 0.77), sat=1.25), bloom=0.5)

SHOTS = [
    (TABLE, 0.0, (800, 1350, 0.55), (850, 1400, 0.6), 0),
    (TABLE, 2.0, (1260, 1450, 1.0), (1260, 1440, 1.08), 0),
    (TABLE, 4.2, (1250, 1350, 0.72), (1200, 1350, 0.78), 0),
    (TABLE, 5.9, (200, 1500, 0.95), (220, 1490, 1.02), 0),
    (TABLE, 8.0, (300, 1450, 1.05), (300, 1440, 1.12), 0),
    (OCEAN, 10.5, (800, 1200, 0.55), (800, 1250, 0.6), 0),
    (OCEAN, 12.3, (700, 1300, 0.75), (700, 1300, 0.82), 0),
    (OCEAN, 13.6, (400, 1200, 0.62), (450, 1220, 0.68), 0),
    (SICK_S, 15.4, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (SICK_S, 16.6, (750, 1550, 1.0), (750, 1540, 1.08), 0),
    (SICK_S, 18.0, (400, 1300, 0.72), (450, 1300, 0.78), 0),
    (COOK_S, 19.6, (800, 1450, 0.65), (800, 1430, 0.72), 0),
    (MAP, 21.1, (800, 1250, 0.62), (800, 1250, 0.68), 0),
    (HOLD, 23.3, (700, 1700, 0.75), (750, 1700, 0.8), 0),
    (HOLD, 25.4, (1250, 1500, 0.9), (1250, 1480, 0.98), 0),
    (DECK, 27.6, (600, 1450, 0.62), (600, 1450, 0.68), 0),
    (DECK, 29.1, (250, 1350, 0.95), (250, 1340, 1.02), 0),
    (DECK, 30.4, (1300, 1250, 0.75), (1350, 1300, 0.8), 0),
    (COOK_S, 31.8, (800, 1350, 0.95), (800, 1340, 1.02), 0),
    (TABLE, 33.2, (1260, 1500, 0.95), (1260, 1490, 1.02), 0),
    (TABLE, 34.9, (1200, 1350, 0.62), (1150, 1350, 0.68), 0),
    (TABLE, 36.5, (250, 1450, 0.9), (300, 1440, 0.96), 0),
    (TABLE, 38.2, (900, 1400, 0.58), (900, 1400, 0.62), 0),
    (TABLE, 39.6, (300, 1350, 1.05), (300, 1340, 1.12), 0),
    (TABLE, 41.7, (1250, 1450, 1.0), (1250, 1440, 1.06), 0),
    (TABLE, 43.0, (450, 1450, 0.9), (450, 1440, 0.96), 0),
    (TABLE, 45.2, (700, 1450, 0.82), (700, 1440, 0.88), 0),
    (TABLE, 46.6, (450, 1350, 0.9), (450, 1340, 0.98), 0),
    (OCEAN, 48.6, (800, 1250, 0.6), (800, 1250, 0.66), 0),
    (MAP, 50.2, (800, 1250, 0.6), (800, 1250, 0.66), 0),
    (DECK, 52.5, (800, 1450, 0.6), (800, 1450, 0.66), 0),
    (DECK, 54.4, (400, 1350, 0.95), (400, 1340, 1.02), 0),
    (DECK, 56.2, (1200, 1350, 0.75), (1150, 1350, 0.68), 0),
]
TRANS = {5: 'dissolve', 8: 'whipL', 11: 'dissolve', 12: 'whipU', 13: 'dissolve', 15: 'dissolve', 18: 'whipL', 19: 'dissolve',
         26: 'dissolve', 28: 'dissolve', 29: 'whipU', 30: 'dissolve'}
SHAKES = [(13.6, 0.6, 14), (14.4, 0.5, 18)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def waves(t0, t1, g=0.04, f=600):
        place(buf, lp(noise(t1 - t0), f), t0, g)
    waves(0.0, 10.5, 0.03)
    for k in range(6):
        clank(0.4 + k * 1.1, 0.04, 1200)   # spoons
    crowd(8.0, 10.5, 0.13, 0.6)
    whoosh(10.5, 0.5, 0.08)
    waves(10.5, 15.4, 0.06, 900)
    thud(13.7, 0.35, 70); thud(14.5, 0.4, 60); thud(14.9, 0.3, 60)   # thunder + cannons
    whoosh(15.4, 0.4, 0.06)
    for k in range(5):
        thud(23.6 + k * 0.8, 0.15, 110)   # barrels landing
    crowd(27.7, 30.2, 0.06, 0.0)
    whoosh(30.6, 0.6, 0.07)
    waves(31.1, 32.0, 0.12, 1500)   # splash
    for k in range(10):
        clank(33.3 + k * 0.9, 0.035, 1200)
    crowd(45.2, 48.6, 0.14, 0.8)
    whoosh(48.6, 0.5, 0.06)
    waves(48.6, 52.4, 0.05)
    waves(52.5, 59.0, 0.03, 400)
    crowd(52.6, 58.0, 0.07, 0.6)
    clank(57.7, 0.1, 500)
