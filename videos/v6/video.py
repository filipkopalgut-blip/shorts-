from common import *
from scenes1 import particles, crowd
from scenes3 import *

DUR = 63.3
TURN, REVEAL, PAYOFF = 26.1, 37.0, 57.5

SNOW = {'tophat': 1, 'tie': '#f4f0e8'}
SNOW_COAT = '#2a2a3a'
OFF = {'tophat': 1, 'mustache': '#5a4a3a', 'buttons': 1}
WIFE = {'bonnet': '#e8c8a0', 'dress': 1}
SICK = '#c8dca8'

def phase(t):
    if t < 26.0:
        return 0.0
    if t < 44.3:
        return 0.5
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#3a78d0')), (0.6, hexc('#8ec4f0')), (1, hexc('#e8f4f8'))],
            0.5: [(0, hexc('#5a4ab0')), (0.5, hexc('#f08aa0')), (1, hexc('#ffd09a'))],
            1.0: [(0, hexc('#0c1440')), (0.6, hexc('#243a8a')), (1, hexc('#5a4a9a'))]}[p]

def terrace(ctx, x0, x1, base, t, lit=False, seed=2, floors=3):
    rng = np.random.default_rng(seed)
    x = x0
    while x < x1:
        w = rng.uniform(300, 380)
        fh = 230
        h = floors * fh + 80
        col = ['#e8d4b0', '#c87a5a', '#d8c0a0', '#a85a4a', '#e0c890', '#b8a898'][int(rng.random() * 6)]
        if col in ('#c87a5a', '#a85a4a'):
            from scenes1 import bricks
            bricks(ctx, x, base - h, x + w, base, col, 60, 24, '#5a2a2a')
            line(ctx, [(x, base - h), (x, base), (x + w, base), (x + w, base - h), (x, base - h)], 5)
        else:
            shape(ctx, rect(x, base - h, w, h), hexc(col), lw=5, tex='noise', tex_alpha=0.35)
        shape(ctx, rect(x - 8, base - h - 24, w + 16, 30), hexc('#5a4a5a'), lw=4)
        for k in range(2):
            shape(ctx, rect(x + 40 + k * (w - 120), base - h - 70, 40, 50), hexc('#8a5a4a'), lw=3)
        for f in range(1, floors):
            for i in range(2):
                wx = x + 50 + i * (w - 170)
                wy = base - (f + 1) * fh + 60
                on = lit and rng.random() < 0.6
                shape(ctx, rrect(wx, wy, 120, 150, 8), hexc('#ffd28a' if on else '#5a6a9a'), lw=4)
                line(ctx, [(wx + 60, wy), (wx + 60, wy + 150)], 4); line(ctx, [(wx, wy + 75), (wx + 120, wy + 75)], 4)
                shape(ctx, rect(wx - 10, wy + 150, 140, 14), hexc('#f4ead2'), lw=3)
                if on:
                    glow(ctx, wx + 60, wy + 75, 160, hexc('#ffc46a'), 0.45)
        # ground floor: door + shop window
        shape(ctx, rrect(x + 40, base - 260, 110, 260, 50), hexc(['#2a4a3a', '#6a2a2a', '#2a3a5a'][int(rng.random() * 3)]), lw=4)
        shape(ctx, ellipse(x + 130, base - 130, 7, 7), hexc('#e0b040'), lw=2)
        shape(ctx, rect(x + 180, base - 220, w - 220, 150), hexc('#ffd28a' if lit else '#7a8ab8'), lw=4)
        if lit:
            glow(ctx, x + 180 + (w - 220) / 2, base - 150, 200, hexc('#ffc46a'), 0.5)
        x += w

def cobbles(ctx, x0, y0, x1, y1, col='#8a8090'):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False,
          grad=lingrad(0, y0, 0, y1, [(0, mix(hexc(col), (0.3, 0.3, 0.5, 1), 0.25)), (1, hexc(col))]))
    yy = y0; r = 0; hh = 18
    while yy < y1:
        ww = hh * 2.2
        xx = x0 - (ww / 2 if r % 2 else 0)
        while xx < x1:
            shape(ctx, rrect(xx + 2, yy + 2, ww - 4, hh - 3, hh * 0.35), mix(hexc(col), (1, 1, 1, 1), 0.08 * ((int(xx / ww) + r) % 3)), lw=1.5)
            xx += ww
        yy += hh; hh *= 1.12; r += 1

def pump(ctx, x, base, t, handle=True, s=1.0):
    col = hexc('#2a3a34')
    shape(ctx, rect(x - 70 * s, base - 40 * s, 140 * s, 40 * s), hexc('#5a5a6a'), lw=4 * s, tex='noise')
    shape(ctx, poly([(x - 45 * s, base - 40 * s), (x + 45 * s, base - 40 * s), (x + 35 * s, base - 420 * s), (x - 35 * s, base - 420 * s)]), col, lw=5 * s)
    for k in range(3):
        line(ctx, [(x - 20 * s + k * 20 * s, base - 50 * s), (x - 15 * s + k * 15 * s, base - 410 * s)], 3 * s, hexc('#4a6a5a'))
    shape(ctx, ellipse(x, base - 440 * s, 55 * s, 34 * s), col, lw=5 * s)
    shape(ctx, ellipse(x, base - 480 * s, 22 * s, 22 * s), hexc('#c8a040'), lw=4 * s)
    # spout
    shape(ctx, poly([(x - 35 * s, base - 250 * s), (x - 130 * s, base - 235 * s), (x - 130 * s, base - 205 * s), (x - 35 * s, base - 215 * s)]), col, lw=4 * s)
    if handle:
        a = 0.35 + 0.25 * math.sin(t * 3)
        hx, hy = x + 40 * s, base - 380 * s
        line(ctx, [(hx, hy), (hx + math.cos(a) * 260 * s, hy + math.sin(a) * 260 * s)], 16 * s, hexc('#1a2a24'))
        shape(ctx, ellipse(hx, hy, 14 * s, 14 * s), hexc('#c8a040'), lw=3 * s)

def bucket(ctx, x, y, s=1.0, full=True):
    shape(ctx, poly([(x - 40 * s, y - 70 * s), (x + 40 * s, y - 70 * s), (x + 32 * s, y), (x - 32 * s, y)]), hexc('#8a5a34'), lw=3 * s, tex='streak')
    for yy in (y - 55 * s, y - 15 * s):
        line(ctx, [(x - 38 * s, yy), (x + 38 * s, yy)], 4 * s, hexc('#5a5a6a'))
    if full:
        shape(ctx, ellipse(x, y - 70 * s, 38 * s, 9 * s), hexc('#8ac0e8'), lw=2 * s)

# ================= STREET (Broad Street) =================
SB = 1750

def street_bg(ctx, t):
    p = phase(t)
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(p))
    if p == 0:
        for (x, y, s) in ((0, 150, 140), (1300, -50, 170), (700, 350, 100)):
            cloud2(ctx, x + t * 10, y, s)
    elif p == 1:
        shape(ctx, ellipse(1400, 100, 70, 70), hexc('#f4f6ff'), ink=False); glow(ctx, 1400, 100, 300, hexc('#dfe8ff'), 0.5)
    terrace(ctx, -1500, 3200, SB - 30, t, lit=p == 1)
    haze(ctx, -1600, 500, 3200, SB, '#f0d8c0' if p == 0 else ('#f0a090' if p == 0.5 else '#3a3a7a'), 0, 0.35)

def street_mid(ctx, t):
    p = phase(t)
    cobbles(ctx, -1600, SB, 3200, 3600, '#9a8a98' if p < 1 else '#4a4a6a')
    shape(ctx, rect(-1600, SB - 10, 4800, 40), hexc('#b8b0a8' if p < 1 else '#5a5a6a'), lw=4)
    handle = t < 49.7
    pump(ctx, 800, SB + 120, t if 8 < t < 10 else 0, handle=handle)
    # gas lamps
    for lx in (-300, 1700):
        line(ctx, [(lx, SB + 60), (lx, SB - 520)], 16, hexc('#2a2a3a'))
        shape(ctx, poly([(lx - 45, SB - 520), (lx + 45, SB - 520), (lx + 30, SB - 620), (lx - 30, SB - 620)]), hexc('#fff0b0' if p > 0 else '#e8e8d8'), lw=4)
        if p > 0:
            glow(ctx, lx, SB - 570, 500, hexc('#ffc46a'), 0.7)
    # queue at the pump (until the handle comes off)
    if t < 49.7:
        mood = 'laugh' if 6.5 < t < 8.4 else 'murmur'
        for k in range(4):
            x = 120 - k * 230
            coat = ['#3f6fa8', '#8a5aa6', '#c0503a', '#4c8f6a'][k]
            acc = [{'bonnet': '#f0b7c6', 'dress': 1}, {'flatcap': 1}, {'bowler': '#3a2a24'}, {'bonnet': '#b9d7ef', 'dress': 1}][k]
            pose = dict(face=1, armR=30, armL=25, mouth='laugh' if mood == 'laugh' else 'flat', eyes='happy' if mood == 'laugh' else 'dot', look=(0.2, 0), skin=SKINS[k + 1])
            person(ctx, x, SB + 260 + (k % 2) * 30, 640, coat, acc, pose)
            bucket(ctx, x + 120, SB + 260 + (k % 2) * 30, 0.9)
    # a woman pumping water (8.4-10.2)
    if 8.3 < t < 10.3:
        person(ctx, 1080, SB + 300, 680, '#c0503a', {'bonnet': '#f4e0c0', 'dress': 1}, dict(face=-1, armL=150, elbL=-40, mouth='smile', eyes='happy'))
        for k in range(6):
            u = ((t * 2 + k / 6) % 1)
            shape(ctx, ellipse(670, SB - 100 + u * 200, 10, 18), hexc('#9ad0ff', 0.9), ink=False)
    # Snow and the official at the pump (hook)
    if t < 6.6:
        person(ctx, 1150, SB + 330, 760, SNOW_COAT, SNOW, dict(face=-1, armL=110 if t > 2.6 else 30, elbL=-20, mouth='open' if (t * 5) % 1 < 0.5 else 'flat', look=(-0.2, 0), brow=1 if t > 4 else 0))
        person(ctx, 1550, SB + 360, 740, '#4a3a5a', OFF, dict(face=-1, mouth='o' if t > 5.2 else 'flat', eyes='wide' if t > 5.2 else 'dot', brow=-1, look=(-0.2, 0)))
    # handle removed (night)
    if t > 49.0:
        off = smooth((t - 49.3) / 0.5)
        if t < 60:
            person(ctx, 1150, SB + 320, 700, '#7a5a3a', {'flatcap': 1}, dict(face=-1, armL=lerp(120, 60, off), elbL=-40, mouth='flat', look=(-0.3, -0.1)))
            ax, ay = lerp(840, 1000, off), lerp(SB - 260, SB - 40, off)
            line(ctx, [(ax, ay), (ax + 240, ay + 60)], 16, hexc('#1a2a24'))
    if t > 59.9:
        person(ctx, 1150, SB + 330, 760, SNOW_COAT, SNOW, dict(face=-1, armR=100, elbR=-60, armL=25, mouth='smile', look=(-0.1, 0)))
        ctx.save(); ctx.translate(1150 + 160, SB + 330 - 380); ctx.rotate(-0.6)
        line(ctx, [(0, 0), (260, 0)], 16, hexc('#1a2a24'))
        ctx.restore()
        glow(ctx, 1300, SB - 80, 300, hexc('#ffe0a0'), 0.4)
    particles(ctx, 4, 40, (-600, 600, 2200, 2400), t, col=(1, 0.95, 0.8), size=3, a=0.3)

STREET = dict(name='street', bg=street_bg, mid=street_mid, p_bg=0.55, anchor=(800, 1600),
              grade=dict(lift=(0.05, 0.03, 0.1), gain=(0.9, 0.86, 0.86), sat=1.3), bloom=0.45)

# ================= ROOM: sick family, windows shut =================
def room_bg(ctx, t):
    wallpaper(ctx, -1600, -800, 3200, 1500, '#4a7a6a', 'fleur', '#d8c890', 120)
    wainscot(ctx, -1600, 1150, 3200, 380, '#6b3f25')
    window_lit(ctx, 1150, 250, 380, 560, sky_stops(0), floor_y=1550, a=0.3)
    shut = smooth((t - 19.8) / 0.5) if t > 19 else 0
    curtain(ctx, 1110 + (1 - shut) * -260, 200, 230, 680, '#8a2a3a')
    curtain(ctx, 1320 + (1 - shut) * 260, 200, 230, 680, '#8a2a3a', side=-1)
    lamp(ctx, 500, 220, 36, a=0.35)

def room_mid(ctx, t):
    wood_floor(ctx, -1600, 1530, 3200, 3400, 800, 1100, '#a87448')
    # bed with sick man
    shape(ctx, rect(-300, 1350, 60, 500), hexc('#6b3f25'), lw=4, tex='streak')
    shape(ctx, rrect(-260, 1560, 900, 220, 30), hexc('#f4ead2'), lw=5)
    shape(ctx, ellipse(60, 1560, 130, 60), hexc('#ffffff'), lw=4)
    person(ctx, 600, 1600, 560, '#f4ead2', None, dict(face=1, lean=-1.5, eyes='shut', mouth='frown', skin=SICK), shadow=False)
    shape(ctx, rrect(220, 1470, 460, 190, 60), hexc('#6a8ac8'), lw=5, tex='noise')
    # table + candle + bowl
    shape(ctx, rect(900, 1500, 500, 36), hexc('#6b3f25'), lw=4, tex='streak')
    for lx in (930, 1360):
        shape(ctx, rect(lx, 1536, 24, 260), hexc('#5a3520'), lw=3)
    shape(ctx, rect(1000, 1400, 26, 100), hexc('#f4f0e0'), lw=3)
    shape(ctx, ellipse(1013, 1385, 10, 18), hexc('#ffd060'), ink=False); glow(ctx, 1013, 1385, 220, hexc('#ffc46a'), 0.6)
    # mother covering her nose / child
    cover = 19.5 < t < 23.5
    person(ctx, 900, 1950, 820, '#7a3a5a', WIFE, dict(face=-1, armL=160 if cover else 40, elbL=-150 if cover else -30, eyes='dot', brow=-1, mouth='frown', look=(-0.3, 0.1)))
    person(ctx, 1350, 1980, 520, '#3f6fa8', {'cap': '#c0503a'}, dict(face=-1, armL=160 if cover else 20, elbL=-150 if cover else 0, brow=-1, mouth='o', skin=SICK if t > 21.8 else None))
    # stink wisps
    if 14 < t < 24:
        for k in range(5):
            u = ((t * 0.3 + k / 5) % 1)
            ctx.new_path()
            for j in range(20):
                yy = 1700 - u * 900 - j * 20
                xx = 300 + k * 240 + 40 * math.sin(j * 0.5 + t * 2 + k)
                (ctx.move_to if j == 0 else ctx.line_to)(xx, yy)
            ctx.set_source_rgba(0.55, 0.75, 0.35, 0.55 * math.sin(u * PI)); ctx.set_line_width(14); ctx.stroke()

ROOM = dict(name='room', bg=room_bg, mid=room_mid, p_bg=0.85, anchor=(800, 1400),
            grade=dict(lift=(0.06, 0.04, 0.1), gain=(0.98, 0.92, 0.86), sat=1.25), bloom=0.5)

# ================= RIVER: the "bad air" =================
def river_bg(ctx, t):
    sky2(ctx, -1600, -1500, 3200, 2400, [(0, hexc('#7a90b0')), (0.6, hexc('#c8c8b0')), (1, hexc('#e8d8a8'))])
    for (x, y, s) in ((100, 200, 160), (1300, 50, 180)):
        cloud2(ctx, x + t * 8, y, s, tint='#e8e4d8', shade='#a8a8a0')
    # far bank: warehouses and a church spire
    for i, x in enumerate(range(-1500, 3200, 260)):
        h = 260 + (i * 97) % 220
        shape(ctx, rect(x, 1250 - h, 240, h), hexc(['#8a7a6a', '#7a6a7a', '#9a8a70'][i % 3]), lw=4, tex='noise')
    shape(ctx, poly([(820, 1250), (980, 1250), (900, 500)]), hexc('#8a8a9a'), lw=4)
    haze(ctx, -1600, 400, 3200, 1260, '#c8c8a0', 0, 0.5)

def river_mid(ctx, t):
    shape(ctx, rect(-1600, 1250, 4800, 2400), hexc('#6a6a40'), ink=False,
          grad=lingrad(0, 1250, 0, 2600, [(0, hexc('#8a8a5a')), (1, hexc('#4a4a2a'))]))
    for k in range(14):
        yy = 1260 + k * k * 8
        line(ctx, [(x, yy + 4 * math.sin(x * 0.01 + t + k)) for x in range(-1600, 3200, 60)], 2 + k * 0.2, hexc('#c8c890', 0.3))
    rng = np.random.default_rng(7)
    for k in range(14):
        x = (rng.uniform(-1500, 3000) + t * 20) % 4600 - 1500; y = rng.uniform(1350, 2300)
        shape(ctx, rrect(x, y, rng.uniform(30, 90), 20, 6), hexc(['#5a4a3a', '#8a7a5a', '#3a4a3a'][k % 3]), lw=2)
    # stench wisps
    for k in range(7):
        u = ((t * 0.25 + k / 7) % 1)
        ctx.new_path()
        for j in range(24):
            yy = 1900 - u * 1100 - j * 22
            xx = -200 + k * 300 + 50 * math.sin(j * 0.45 + t * 2 + k)
            (ctx.move_to if j == 0 else ctx.line_to)(xx, yy)
        ctx.set_source_rgba(0.5, 0.75, 0.3, 0.6 * math.sin(u * PI)); ctx.set_line_width(18); ctx.stroke()
    # embankment with people covering noses
    shape(ctx, rect(-1600, 2250, 4800, 1400), hexc('#9a8a7a'), lw=5, tex='noise')
    shape(ctx, rect(-1600, 2230, 4800, 40), hexc('#b8b0a0'), lw=4)
    for k in range(4):
        x = 150 + k * 380
        person(ctx, x, 2750, 820 - k * 20, CROWD_COATS[k], [{'tophat': 1}, {'bonnet': '#f0b7c6', 'dress': 1}, {'bowler': '#2b2230'}, {'flatcap': 1}][k],
               dict(face=1 if k % 2 else -1, armR=165, elbR=-160, armL=165, elbL=-160, brow=-1, eyes='shut' if k == 1 else 'dot', mouth='frown', skin=SKINS[k]))
        shape(ctx, ellipse(x + (40 if k % 2 else -40), 2750 - (820 - k * 20) * 0.7, 50, 32), hexc('#f4f0e8'), lw=3)

RIVER = dict(name='river', bg=river_bg, mid=river_mid, p_bg=0.5, anchor=(800, 1500),
             grade=dict(lift=(0.05, 0.04, 0.08), gain=(0.95, 0.92, 0.86), sat=1.2), bloom=0.35)

# ================= DOORS: Snow goes door to door (sunset) =================
def doors_bg(ctx, t):
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(0.5))
    glow(ctx, 1500, 1300, 700, hexc('#ffe3a0'), 0.8)
    terrace(ctx, -1500, 3200, 1300, t, lit=True, seed=9, floors=2)

def doors_mid(ctx, t):
    cobbles(ctx, -1600, 1800, 3200, 3600, '#a08a90')
    # close house front
    shape(ctx, rect(-600, -400, 1500, 2200), hexc('#e0c890'), lw=6, tex='noise', tex_alpha=0.35)
    shape(ctx, rect(-640, 1760, 1580, 50), hexc('#b8b0a8'), lw=4)
    for (wx, wy) in ((-450, 300), (450, 300), (-450, 900), (450, 900)):
        shape(ctx, rrect(wx, wy, 230, 320, 10), hexc('#ffd28a'), lw=5)
        glow(ctx, wx + 115, wy + 160, 260, hexc('#ffc46a'), 0.4)
        line(ctx, [(wx + 115, wy), (wx + 115, wy + 320)], 5); line(ctx, [(wx, wy + 160), (wx + 230, wy + 160)], 5)
    op = smooth((t - 26.8) / 0.5)
    shape(ctx, rrect(80, 1300, 260, 460, 120), hexc('#ffd28a'), lw=5)
    if op > 0:
        person(ctx, 210, 1760, 600, '#8a5aa6', {'bonnet': '#f4e0c0', 'dress': 1}, dict(face=1, mouth='o' if t > 29 else 'flat', look=(0.3, 0), eyes='wide' if t > 29 else 'dot'))
    shape(ctx, rrect(80, 1300, 260 * (1 - op) + 4, 460, 30), hexc('#2a4a3a'), lw=5)
    shape(ctx, ellipse(150, 1060, 70, 50), hexc('#e0b040'), lw=3)   # fanlight
    # Snow with notebook
    person(ctx, 820, 1990, 860, SNOW_COAT, SNOW, dict(face=-1, armL=60, elbL=-90, armR=120 if t < 27 else 30, elbR=-30, mouth='open' if 29 < t < 30.3 and (t * 5) % 1 < 0.5 else 'flat', look=(-0.3, -0.1)))
    shape(ctx, rrect(560, 1440, 120, 150, 8), hexc('#f4ead2'), lw=3)
    if t > 29.1:
        text(ctx, '?', 300, 900, 260, hexc('#ffe08a'), ink=INK, inkw=12)

DOORS = dict(name='doors', bg=doors_bg, mid=doors_mid, p_bg=0.5, anchor=(800, 1500),
             grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.92, 0.86, 0.86), sat=1.25), bloom=0.5)

# ================= MAP: the death map =================
DOTS = None

def map_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a2a20'), ink=False, tex='streak')
    glow(ctx, 1300, 500, 900, hexc('#ffb05a'), 0.3)

def map_mid(ctx, t):
    shape(ctx, rect(-700, 100, 3000, 2800), hexc('#6b3f25'), ink=False, tex='streak', tex_alpha=0.6)
    shape(ctx, rect(-200, 300, 2000, 2000), hexc('#f0dcae'), lw=6, tex='noise', tex_alpha=0.5)
    # streets
    for k in range(7):
        line(ctx, [(-200, 450 + k * 280), (1800, 380 + k * 300)], 26, hexc('#c8b088'))
        line(ctx, [(-50 + k * 300, 300), (100 + k * 270, 2300)], 26, hexc('#c8b088'))
    text(ctx, 'BROAD ST', 500, 1180, 50, hexc('#5a4a30'), font='DejaVu Serif')
    px, py = 820, 1260
    # pump marker
    shape(ctx, ellipse(px, py, 34, 34), hexc('#3a7ad0'), lw=5)
    rng = np.random.default_rng(11)
    n = int(lerp(0, 150, smooth((t - 31.2) / 3.2)))
    for k in range(n):
        r = abs(rng.normal(0, 240)) + 30
        a = rng.uniform(0, 2 * PI)
        x, y = px + math.cos(a) * r, py + math.sin(a) * r * 0.9
        shape(ctx, rect(x - 9, y - 6, 18, 12), INK, ink=False)
    if t > 35.5:
        g = smooth((t - 35.6) / 0.4)
        ctx.new_path(); ctx.arc(px, py, 160 + 20 * math.sin(t * 6), 0, 2 * PI)
        ctx.set_source_rgba(0.9, 0.2, 0.2, g); ctx.set_line_width(14); ctx.stroke()
        text(ctx, 'PUMP', px, py - 230, 90, hexc('#c8323c', g), font='DejaVu Sans', ink=INK, inkw=6)
    # brewery marker (no deaths)
    if t > 37.4:
        g = smooth((t - 38.6) / 0.4)
        shape(ctx, rect(1080, 1060, 160, 110), hexc('#e0b040', g), lw=4)
        text(ctx, 'BREWERY', 1160, 1010, 46, hexc('#3a2a1a', g), font='DejaVu Sans')
    # candle + quill
    shape(ctx, rect(1700, 500, 50, 220), hexc('#f4f0e0'), lw=4)
    shape(ctx, ellipse(1725, 470, 16, 30), hexc('#ffd060'), ink=False); glow(ctx, 1725, 470, 400, hexc('#ffc46a'), 0.7)
    qx = 700 + 200 * math.sin(t * 1.3) if t < 34 else 600
    line(ctx, [(qx, 1500), (qx + 260, 1050)], 10, hexc('#f4f0e8'))
    shape(ctx, ellipse(qx + 60, 1430, 40, 40), hexc('#fdf8f0'), lw=4)

MAP = dict(name='map', bg=map_bg, mid=map_mid, p_bg=0.8, anchor=(800, 1300),
           grade=dict(lift=(0.06, 0.03, 0.08), gain=(0.88, 0.82, 0.76), sat=1.25), bloom=0.5)

# ================= BREWERY =================
def brewery_bg(ctx, t):
    stone_wall(ctx, -1600, -800, 3200, 1500, '#9a7a6a')
    window_lit(ctx, 1200, 200, 320, 480, sky_stops(0.5), light_col='#ffd0a0', floor_y=1550, a=0.4)
    for x in (-400, 900):
        lamp(ctx, x, 300, 40, a=0.5)

def barrel(ctx, x, y, s=1.0, lying=True):
    if lying:
        shape(ctx, ellipse(x, y, 150 * s, 110 * s), hexc('#a8743f'), lw=5 * s, tex='streak')
        for k in (-1, 1):
            ctx.new_path(); ctx.save(); ctx.translate(x + k * 80 * s, y); ctx.scale(0.35, 1); ctx.arc(0, 0, 110 * s, -PI / 2, PI / 2) if k > 0 else ctx.arc(0, 0, 110 * s, PI / 2, 3 * PI / 2); ctx.restore()
            ctx.set_source_rgba(0.3, 0.3, 0.35, 1); ctx.set_line_width(10 * s); ctx.stroke()
        shape(ctx, ellipse(x + 150 * s * 0.0 + 140 * s, y, 30 * s, 100 * s), hexc('#c89058'), lw=4 * s)

def brewery_mid(ctx, t):
    wood_floor(ctx, -1600, 1500, 3200, 3400, 800, 1100, '#9a6a40')
    for (x, y) in ((-500, 1380), (-200, 1380), (-350, 1180)):
        barrel(ctx, x, y, 1.0)
    # workers with tankards
    cheers = 0.5 + 0.5 * math.sin(t * 4)
    for k, (x, h) in enumerate(((300, 780), (750, 820), (1200, 760))):
        coat = ['#7a5a3a', '#5a7a4a', '#8a4a3a'][k]
        person(ctx, x, 2050 + (k % 2) * 40, h, coat, {'flatcap': 1, 'belt': '#3a2a20'},
               dict(face=1 if k == 0 else -1, armR=150 if k != 1 else 120, elbR=-30, armL=150 if k == 1 else 25, elbL=-30, mouth='laugh', eyes='happy', skin=SKINS[k + 2]))
        hx = x + (1 if k == 0 else -1) * h * 0.2
        hy = 2050 - h * 0.83 - 20 * cheers
        shape(ctx, rrect(hx - 34, hy - 50, 68, 90, 10), hexc('#c8a040'), lw=4)
        shape(ctx, ellipse(hx, hy - 50, 36, 16), hexc('#fff8e8'), lw=3)
    if 43.3 < t:
        text(ctx, 'BEER', 760, 700, 150, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=10)

BREWERY = dict(name='brewery', bg=brewery_bg, mid=brewery_mid, p_bg=0.8, anchor=(800, 1400),
               grade=dict(lift=(0.07, 0.04, 0.1), gain=(1.0, 0.92, 0.86), sat=1.2), bloom=0.5)

# ================= BOARD: officials =================
def board_bg(ctx, t):
    wallpaper(ctx, -1600, -800, 3200, 1500, '#8a1e2c', 'fleur', '#e8b84a', 120)
    wainscot(ctx, -1600, 1150, 3200, 380, '#5a3020')
    curtain(ctx, -500, -200, 420, 1300, '#6a1420')
    curtain(ctx, 1700, -200, 420, 1300, '#6a1420', side=-1)
    for x in (300, 1300):
        lamp(ctx, x, 200, 40, a=0.55)

def board_mid(ctx, t):
    wood_floor(ctx, -1600, 1530, 3200, 3400, 800, 1100, '#7a5030')
    # officials behind long table
    for k, x in enumerate((150, 550, 950, 1350)):
        person(ctx, x, 1900, 760, ['#3a3a4a', '#4a3a5a', '#2a3a4a', '#4a4a3a'][k], [OFF, {'bowler': '#2b2230', 'beard': '#8a8a8a'}, {'tophat': 1, 'specs': 1}, {'wig': 1}][k],
               dict(face=-1 if x > 700 else 1, brow=1 if t < 47.8 else 0, mouth='frown' if t < 47.8 else 'flat', look=(0.2 if x < 700 else -0.2, 0.1), armL=30, armR=30, skin=SKINS[k]))
    shape(ctx, rect(-300, 1560, 2200, 70), hexc('#5a3020'), lw=5, tex='streak')
    shape(ctx, rect(-280, 1630, 2160, 360), hexc('#6b3f25'), lw=5, tex='streak')
    shape(ctx, rect(-280, 1560, 2160, 18), hexc('#2a6a3a'), lw=3)
    # Snow pleading (foreground, back to camera-ish)
    person(ctx, 800, 2600, 1100, SNOW_COAT, SNOW, dict(face=1, armR=140, elbR=-60, armL=140, elbL=-60, brow=-1, mouth='open' if (t * 4) % 1 < 0.5 else 'flat', look=(0, -0.2)))

BOARD = dict(name='board', bg=board_bg, mid=board_mid, p_bg=0.8, anchor=(800, 1400),
             grade=dict(lift=(0.07, 0.04, 0.12), gain=(0.98, 0.9, 0.86), sat=1.15), bloom=0.55)

# ================= WELL: cross-section under the pump (night) =================
def well_bg(ctx, t):
    sky2(ctx, -1600, -1500, 3200, 2400, sky_stops(1.0))
    terrace(ctx, -1500, 3200, 900, t, lit=True, seed=4, floors=2)

def well_mid(ctx, t):
    gy = 900
    shape(ctx, rect(-1600, gy, 4800, 3000), hexc('#7a5a3a'), lw=5, tex='noise', tex_alpha=0.6,
          grad=lingrad(0, gy, 0, gy + 2000, [(0, hexc('#8a6a44')), (1, hexc('#4a3424'))]))
    for k in range(8):
        line(ctx, [(x, gy + 150 + k * 220 + 20 * math.sin(x * 0.004 + k)) for x in range(-1600, 3200, 80)], 4, hexc('#3a2a1a', 0.4))
    cobbles(ctx, -1600, gy - 40, 3200, gy + 20, '#6a6a7a')
    pump(ctx, 800, gy, t, handle=False, s=0.8)
    # well shaft
    shape(ctx, rect(700, gy + 20, 200, 1500), hexc('#2a2a3a'), lw=6)
    stone_wall(ctx, 660, gy + 20, 700, gy + 1520, '#8a8a9a'); stone_wall(ctx, 900, gy + 20, 940, gy + 1520, '#8a8a9a')
    shape(ctx, rect(700, gy + 900, 200, 620), hexc('#4a8ab8'), ink=False)
    # cesspit (house basement, left)
    cx, cy = 150, gy + 650
    shape(ctx, rrect(cx - 250, cy - 200, 500, 400, 40), hexc('#6a5020'), lw=6, tex='noise', tex_alpha=0.6)
    text(ctx, 'CESSPIT', cx, cy - 260, 70, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=6)
    leak = smooth((t - 55.5) / 1.5)
    for k in range(10):
        u = ((t * 0.4 + k / 10) % 1) * leak
        x = lerp(cx + 230, 700, u); y = lerp(cy + 50, gy + 1000, u) + 30 * math.sin(k + t)
        shape(ctx, ellipse(x, y, 22, 16), hexc('#6a5a20', 0.9), lw=2)
    if leak > 0.6:
        shape(ctx, rect(700, gy + 900, 200, 620), hexc('#7a7a30', 0.5 * leak), ink=False)
    # "3 ft"
    if t > 55.0:
        g = smooth((t - 55.0) / 0.4)
        line(ctx, [(cx + 260, cy - 300), (660, cy - 300)], 8, hexc('#ffe08a', g))
        text(ctx, '3 FT', (cx + 660) / 2 + 130, cy - 370, 80, hexc('#ffe08a', g), font='DejaVu Sans', ink=INK, inkw=6)
    # diggers with lantern
    person(ctx, 1400, gy + 600, 620, '#7a5a3a', {'flatcap': 1}, dict(face=-1, armL=150, elbL=-30, mouth='o', look=(-0.4, 0.1)))
    shape(ctx, rrect(1180, gy + 60, 50, 70, 8), hexc('#ffe08a'), lw=4); glow(ctx, 1205, gy + 95, 400, hexc('#ffc46a'), 0.7)
    if t > 59.0:
        text(ctx, 'WATER', 800, gy + 1700, 130, hexc('#9ad0ff'), font='DejaVu Sans', ink=INK, inkw=10)

WELL = dict(name='well', bg=well_bg, mid=well_mid, p_bg=0.4, anchor=(800, 1300),
            grade=dict(lift=(0.06, 0.05, 0.14), gain=(1.0, 0.96, 0.98), sat=1.15), bloom=0.5)

SHOTS = [
    (STREET, 0.0, (800, 1450, 0.55), (850, 1500, 0.6), 0),
    (STREET, 2.75, (800, 1500, 1.0), (780, 1480, 1.08), 0),
    (STREET, 4.15, (1300, 1700, 1.15), (1320, 1690, 1.22), 0),
    (STREET, 6.55, (-150, 1750, 0.95), (-100, 1740, 1.02), 0),
    (STREET, 8.35, (950, 1650, 0.85), (950, 1640, 0.92), 0),
    (ROOM, 10.15, (500, 1400, 0.75), (500, 1400, 0.82), 0),
    (ROOM, 12.05, (300, 1650, 1.25), (300, 1640, 1.33), 0),
    (RIVER, 14.05, (700, 1500, 0.55), (700, 1520, 0.6), 0),
    (RIVER, 16.65, (600, 2100, 0.95), (650, 2100, 1.02), 0),
    (ROOM, 19.45, (1200, 1150, 0.8), (1200, 1150, 0.86), 0),
    (ROOM, 21.95, (1100, 1600, 1.0), (1100, 1590, 1.08), 0),
    (DOORS, 23.65, (800, 1400, 0.62), (800, 1400, 0.66), 0),
    (DOORS, 26.05, (450, 1450, 0.85), (450, 1450, 0.92), 0),
    (DOORS, 28.45, (650, 1350, 1.0), (650, 1340, 1.08), 0),
    (MAP, 30.35, (800, 1200, 0.6), (800, 1250, 0.66), 0),
    (MAP, 33.35, (820, 1260, 0.95), (820, 1260, 1.05), 0),
    (STREET, 35.55, (800, 1550, 0.75), (800, 1500, 0.82), 0),
    (MAP, 36.95, (1000, 1150, 0.85), (1050, 1150, 0.92), 0),
    (BREWERY, 38.65, (600, 1400, 0.62), (600, 1400, 0.68), 0),
    (BREWERY, 41.85, (750, 1450, 0.9), (750, 1440, 0.98), 0),
    (BOARD, 44.35, (750, 1350, 0.58), (750, 1400, 0.64), 0),
    (BOARD, 46.55, (750, 1400, 0.85), (750, 1380, 0.92), 0),
    (STREET, 48.95, (900, 1550, 0.8), (900, 1540, 0.88), 0),
    (STREET, 50.75, (800, 1450, 0.55), (800, 1450, 0.6), 0),
    (WELL, 52.45, (800, 1300, 0.55), (800, 1300, 0.6), 0),
    (WELL, 55.15, (450, 1600, 0.85), (500, 1650, 0.92), 0),
    (WELL, 57.45, (800, 1700, 0.62), (800, 1750, 0.66), 0),
    (STREET, 59.95, (1100, 1500, 0.95), (1100, 1490, 1.02), 0),
]
TRANS = {1: 'whipL', 3: 'whipL', 5: 'dissolve', 7: 'dissolve', 9: 'dissolve', 11: 'dissolve', 14: 'dissolve', 16: 'whipU', 17: 'whipU',
         18: 'dissolve', 20: 'dissolve', 22: 'dissolve', 24: 'whipU', 26: 'dissolve', 27: 'dissolve'}
SHAKES = []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def water(t0, t1, g=0.05, f=1400):
        place(buf, lp(noise(t1 - t0), f), t0, g)
    def squeak(t0, g=0.05):
        n = int(0.3 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (700 + 300 * tt / 0.3) * tt) * env_ad(n, 0.1, 0.9), t0, g)
    crowd(0.0, 6.5, 0.05)
    crowd(6.5, 8.4, 0.13, 0.6)
    for k in range(4):
        squeak(8.5 + k * 0.45, 0.05)
    water(8.6, 10.2, 0.08)
    whoosh(10.2, 0.5, 0.08)
    water(14.0, 19.4, 0.04, 500)
    thud(20.0, 0.2, 120); thud(20.3, 0.2, 120)   # windows shut
    for k in range(3):
        thud(26.3 + k * 0.25, 0.2, 160)   # knocking
    clank(27.0, 0.06, 500)
    crackle(30.4, 35.5, 0.02)   # quill scratching
    crowd(38.6, 44.3, 0.1, 0.7)
    for t0 in (39.5, 41.0, 42.6):
        clank(t0, 0.1, 900)
    crowd(44.3, 48.9, 0.04, 0.0)
    clank(49.6, 0.25, 350); thud(49.9, 0.25, 90)
    whoosh(50.8, 1.4, 0.05)
    for k in range(5):
        thud(52.6 + k * 0.35, 0.12, 80)   # digging
    water(55.5, 59.5, 0.04, 400)
    clank(61.9, 0.12, 400)
