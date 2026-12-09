from common import *
from scenes1 import sky, cloud, particles, floor_planks, crowd, bricks

DUR = 60.6
TURN, REVEAL, PAYOFF = 37.7, 42.0, 55.9

KEEP = {'flatcap': '#3a3a4a', 'specs': 1}
KEEP_COAT = '#2f4a5a'
STONE = '#d8c090'
COPPER = '#c87a3a'

def phase(t):
    """0 day, 0.5 sunset, 1 night"""
    if t < 20.5:
        return 0.0
    if t < 41.8:
        return 0.5
    return 1.0

def sky_stops(p):
    if p == 0:
        return [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))]
    if p == 0.5:
        return [(0, hexc('#5a4aa0')), (0.55, hexc('#e08aa0')), (1, hexc('#ffc89a'))]
    return [(0, hexc('#0f1640')), (0.6, hexc('#2a3a8a')), (1, hexc('#5a4a90'))]

def clockface(ctx, x, y, r, t, lit=False, wobble=0.0, frame=True):
    if frame:
        shape(ctx, rect(x - r * 1.35, y - r * 1.35, r * 2.7, r * 2.7), hexc('#c8a040'), lw=max(3, r * 0.03), tex='noise')
    shape(ctx, ellipse(x, y, r, r), hexc('#fff4d0' if lit else '#f4ead2'), lw=max(3, r * 0.035))
    if lit:
        glow(ctx, x, y, r * 1.8, hexc('#ffe8a0'), 0.6)
    ctx.new_path(); ctx.arc(x, y, r * 0.78, 0, 2 * PI); ctx.set_source_rgba(*INK[:3], 0.6); ctx.set_line_width(max(2, r * 0.015)); ctx.stroke()
    for k in range(12):
        a = k / 12 * 2 * PI
        line(ctx, [(x + math.sin(a) * r * 0.8, y - math.cos(a) * r * 0.8), (x + math.sin(a) * r * 0.93, y - math.cos(a) * r * 0.93)], max(2, r * 0.05))
    mins = 9 * 60 + 40 + t * 0.6
    am = mins / 60 * 2 * PI + wobble
    ah = mins / 720 * 2 * PI
    line(ctx, [(x, y), (x + math.sin(ah) * r * 0.5, y - math.cos(ah) * r * 0.5)], max(3, r * 0.06))
    line(ctx, [(x, y), (x + math.sin(am) * r * 0.85, y - math.cos(am) * r * 0.85)], max(2, r * 0.035))
    shape(ctx, ellipse(x, y, r * 0.05, r * 0.05), INK, ink=False)

# ================= TOWER =================
TX, TB = 800, 2100

def tower_bg(ctx, t):
    p = phase(t)
    sky(ctx, -1600, -2200, 3200, 2400, sky_stops(p))
    if p < 1:
        for (x, y, s) in ((-200, -300, 170), (1500, -700, 200), (300, 900, 120), (1400, 500, 140)):
            cloud(ctx, x + t * 12, y, s, hexc('#ffffff' if p == 0 else '#f4b0c0'), 0.9)
    else:
        rng = np.random.default_rng(3)
        for k in range(80):
            shape(ctx, ellipse(rng.uniform(-1600, 3200), rng.uniform(-2000, 1500), 3, 3), hexc('#ffffff', 0.7), ink=False)
        shape(ctx, ellipse(1500, -600, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1500, -600, 300, hexc('#dfe8ff'), 0.4)
    if p == 0.5:
        glow(ctx, 1600, 1500, 700, hexc('#ffe3a0'), 0.8)

def tower(ctx, t, x=TX, base=TB):
    p = phase(t)
    w = 420
    # shaft
    shape(ctx, rect(x - w / 2, 650, w, base - 650), hexc(STONE), lw=6, tex='streak', tex_alpha=0.5)
    for k in range(5):
        line(ctx, [(x - w / 2 + 50 + k * 80, 700), (x - w / 2 + 50 + k * 80, base)], 6, hexc('#8a7050', 0.6))
    for yy in range(800, base, 260):
        for k in range(4):
            shape(ctx, rrect(x - w / 2 + 70 + k * 80, yy, 40, 120, 20), hexc('#ffd28a' if p == 1 and k % 2 else '#4a5a7a'), lw=3)
    # clock stage
    shape(ctx, rect(x - w / 2 - 30, 150, w + 60, 500), hexc(STONE), lw=6, tex='streak', tex_alpha=0.5)
    clockface(ctx, x, 400, 170, t, lit=p > 0.6)
    # belfry
    shape(ctx, rect(x - w / 2 - 10, -150, w + 20, 300), hexc(STONE), lw=6, tex='streak', tex_alpha=0.5)
    for k in range(3):
        shape(ctx, rrect(x - 150 + k * 110, -110, 80, 220, 40), hexc('#2a2a4a'), lw=4)
    # spire
    shape(ctx, poly([(x - w / 2 - 20, -150), (x + w / 2 + 20, -150), (x + 120, -500), (x - 120, -500)]), hexc('#3a4a6a'), lw=6, tex='noise')
    shape(ctx, poly([(x - 120, -500), (x + 120, -500), (x, -900)]), hexc('#3a4a6a'), lw=6, tex='noise')
    line(ctx, [(x, -900), (x, -1050)], 10, hexc('#c8a040'))
    if p == 1:
        glow(ctx, x, 0, 300, hexc('#ffe08a'), 0.35)

def tower_mid(ctx, t):
    p = phase(t)
    # parliament building
    for side in (-1, 1):
        x0 = TX + side * 260
        x1 = TX + side * 2200
        xa, xb = min(x0, x1), max(x0, x1)
        shape(ctx, rect(xa, 1500, xb - xa, TB - 1500), hexc('#c8b080'), lw=5, tex='streak', tex_alpha=0.5)
        for xx in range(int(xa) + 40, int(xb), 120):
            shape(ctx, rrect(xx, 1620, 50, 140, 25), hexc('#ffd28a' if p == 1 else '#4a5a7a'), lw=3)
            line(ctx, [(xx + 25, 1500), (xx + 25, 1430)], 8, hexc('#8a7050'))
    tower(ctx, t)
    shape(ctx, rect(-1600, TB, 4800, 1500), hexc('#8a8090'), lw=5, tex='noise', tex_alpha=0.5)
    mood = 'laugh' if 7.2 < t < 9.4 else ('cheer' if t > 55.9 else 'murmur')
    crowd(ctx, 41, [(TB + 60, 330, 6, 250, 1350)], t, mood, 0.8, smooth((t - 56) / 1.5) * 0.5, bob=0.4)
    crowd(ctx, 42, [(TB + 300, 420, 4, 150, 1450)], t, mood, 0.6, smooth((t - 56) / 1.5) * 0.5, bob=0.4)
    for lx in (-200, 1800):
        line(ctx, [(lx, TB), (lx, TB - 520)], 12, hexc('#2a2a3a'))
        shape(ctx, rect(lx - 30, TB - 580, 60, 70), hexc('#ffe08a' if p > 0.4 else '#d8d8c8'), lw=4)
        if p > 0.4:
            glow(ctx, lx, TB - 545, 320, hexc('#ffc46a'), 0.6)
    if 11.3 < t < 13.8:
        g = smooth((t - 12.6) / 0.4)
        text(ctx, '1859', TX, 720, 140, hexc('#ffe08a', g), ink=INK, inkw=10)

TOWER = dict(name='tower', bg=tower_bg, mid=tower_mid, p_bg=0.45, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.86, 0.82, 0.84), sat=1.2), bloom=0.4)

# ================= STAIRS: spiral climb =================
def stairs_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#8a7060'), ink=False, tex='streak', tex_alpha=0.4)
    bricks(ctx, -1600, -1000, 3200, 3600, '#9a7a60', 90, 40, '#5a4038')
    p = phase(t)
    shape(ctx, rrect(1150, 300, 220, 420, 110), (0, 0, 0, 0), lw=0)
    ctx.save(); ctx.new_path(); rrect(1150, 300, 220, 420, 110)(ctx); ctx.clip()
    sky(ctx, 1150, 300, 1370, 720, sky_stops(p))
    ctx.restore()
    ctx.new_path(); rrect(1150, 300, 220, 420, 110)(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(8); ctx.stroke()
    glow(ctx, 1260, 500, 500, hexc('#ffe8c0' if p == 0 else '#ffb07a'), 0.4)

def stairs_mid(ctx, t):
    # steps climbing to upper right, repeating (spiral feel)
    off = (t * 140) % 140
    for k in range(-6, 22):
        x = -200 + k * 120
        y = 2300 - k * 100 + off * 0.71
        shape(ctx, rect(x, y, 160, 40), hexc('#b8a890'), lw=4, tex='noise')
        shape(ctx, rect(x, y + 40, 160, 100 + 2000), hexc('#9a8a78'), lw=4, tex='noise', tex_alpha=0.4)
    # iron rail
    line(ctx, [(-400, 2100 + off * 0.71), (2600, -400 + off * 0.71)], 10, hexc('#2a2a3a'))
    for k in range(-4, 24):
        x = -300 + k * 120
        line(ctx, [(x, 2160 - k * 100 + off * 0.71 - 20 + 0), (x, 2160 - k * 100 + off * 0.71 - 260)], 6, hexc('#2a2a3a'))
    person(ctx, 820, 1330, 520, KEEP_COAT, KEEP, dict(face=1, walk=t * 1.6, armR=40 + 20 * math.sin(t * 10), armL=20, lean=0.1, look=(0.3, -0.2), mouth='flat'))
    # step counter
    if t < 4.2:
        n = int(lerp(1, 334, smooth((t - 1.5) / 2.3)))
    else:
        n = int(lerp(1, 334, smooth((t - 29.2) / 1.6)))
    text(ctx, str(n), 800, 650, 220, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=12)
    particles(ctx, 7, 40, (-200, 300, 1800, 2200), t, col=(1, 0.9, 0.7), size=3, a=0.35)

STAIRS = dict(name='stairs', bg=stairs_bg, mid=stairs_mid, p_bg=0.6, anchor=(800, 1300),
              grade=dict(lift=(0.07, 0.05, 0.12), gain=(0.92, 0.86, 0.82), sat=1.15), bloom=0.45)

# ================= PEND: pendulum room =================
PIV = (800, 250)
PLEN = 1500

def pend_angle(t):
    per = 4.0 if t < 38.9 else 3.85
    return 0.13 * math.sin(2 * PI * t / per)

def pendulum(ctx, t, coins=0, tray_open=0.0):
    a = pend_angle(t)
    ctx.save(); ctx.translate(*PIV); ctx.rotate(-a)
    shape(ctx, rect(-14, 0, 28, PLEN - 120), hexc('#8a8a96'), lw=4, tex='noise')
    # bob
    shape(ctx, ellipse(0, PLEN, 150, 150), hexc('#c8a040'), lw=7, tex='noise', tex_alpha=0.4)
    shape(ctx, ellipse(-40, PLEN - 40, 40, 30), hexc('#ffffff', 0.35), ink=False)
    # tray on top of the bob
    ty = PLEN - 175
    shape(ctx, rect(-90, ty, 180, 26), hexc('#5a5a66'), lw=4)
    for k in range(coins):
        shape(ctx, ellipse(-30 + k * 30, ty - 6 - k * 4, 34, 10), hexc(COPPER), lw=3)
    if tray_open > 0:
        ctx.save(); ctx.translate(90, ty); ctx.rotate(-1.2 * tray_open)
        shape(ctx, rect(-180, -8, 180, 10), hexc('#7a7a86'), lw=3)
        ctx.restore()
    else:
        shape(ctx, rect(-90, ty - 10, 180, 10), hexc('#7a7a86'), lw=3)
    ctx.restore()

def pend_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#5a4a5a'), ink=False)
    bricks(ctx, -1600, -1000, 3200, 2200, '#8a5a4a', 90, 36, '#3a2a30')
    for lx in (150, 1450):
        line(ctx, [(lx, -1000), (lx, 300)], 4)
        shape(ctx, rrect(lx - 35, 300, 70, 90, 12), hexc('#ffd28a'), lw=4)
        glow(ctx, lx, 345, 650, hexc('#ffb05a'), 0.6)

def pend_mid(ctx, t):
    floor_planks(ctx, 2000, 3600, 800, 1300, -1600, 3200, col='#8a6a4a')
    # iron frame / beam
    shape(ctx, rect(-1600, 150, 4800, 120), hexc('#3a3a4a'), lw=5, tex='noise')
    for x in (300, 1300):
        shape(ctx, rect(x - 30, 270, 60, 1730), hexc('#3a3a4a'), lw=5, tex='noise')
    # movement gears up top
    for (gx, gy, r) in ((550, 80, 90), (1050, 60, 120)):
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * 0.4 * (1 if r < 100 else -0.75))
        shape(ctx, ellipse(0, 0, r, r), hexc('#c8a040'), lw=5)
        for k in range(10):
            a = k / 10 * 2 * PI
            line(ctx, [(0, 0), (math.cos(a) * r * 0.8, math.sin(a) * r * 0.8)], 6)
        ctx.restore()
    coins = 2 if t < 38.6 else 3
    if t > 55:
        coins = 3
    op = smooth((t - 36.0) / 0.5) * (1 - smooth((t - 40.1) / 0.5))
    pendulum(ctx, t, coins, op)
    # keeper
    if 35 < t < 42:
        kx = 1180 if t < 40.4 else lerp(1180, 2100, smooth((t - 40.6) / 1.2))
        person(ctx, kx, 2060, 620, KEEP_COAT, KEEP, dict(face=-1, armL=120 if t < 40.4 else 20, elbL=-40, armR=20, walk=(t * 1.5 if t > 40.6 else 0), look=(-0.4, 0.2), mouth='flat'))
    elif t < 7:
        person(ctx, 1180, 2060, 620, KEEP_COAT, KEEP, dict(face=-1, armL=120, elbL=-40, look=(-0.4, 0.2)))
        shape(ctx, ellipse(990, 1650, 26, 26), hexc(COPPER), lw=3)
    particles(ctx, 8, 40, (-200, 300, 1800, 2000), t, col=(1, 0.85, 0.6), size=3, drift=(3, -5), a=0.4)

PEND = dict(name='pend', bg=pend_bg, mid=pend_mid, p_bg=0.75, anchor=(800, 1300),
            grade=dict(lift=(0.08, 0.04, 0.12), gain=(1.02, 0.94, 0.88), sat=1.1), bloom=0.55)

# ================= COIN: macro of penny + tray =================
def coin_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a3a4a'), ink=False)
    glow(ctx, 800, 900, 1200, hexc('#ffb05a'), 0.5)

def penny(ctx, x, y, r, tilt=1.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(1, tilt)
    shape(ctx, ellipse(0, 0, r, r), hexc(COPPER), lw=max(4, r * 0.04), tex='noise', tex_alpha=0.4)
    ctx.new_path(); ctx.arc(0, 0, r * 0.85, 0, 2 * PI); ctx.set_source_rgba(0.4, 0.2, 0.1, 0.6); ctx.set_line_width(r * 0.03); ctx.stroke()
    if tilt > 0.5:
        text(ctx, 'ONE PENNY', 0, -r * 0.45, r * 0.2, hexc('#5a2a10'), font='DejaVu Serif')
        text(ctx, '1', 0, r * 0.1, r * 0.7, hexc('#5a2a10'), font='DejaVu Serif')
    ctx.restore()

def coin_mid(ctx, t):
    sw = math.sin(2 * PI * t / 3.9) * 140 if t > 50 else 0
    ctx.save(); ctx.translate(sw, 0)
    # tray (big)
    shape(ctx, rect(150, 1550, 1300, 120), hexc('#5a5a66'), lw=8, tex='noise')
    shape(ctx, ellipse(800, 2400, 700, 700), hexc('#c8a040'), lw=10, tex='noise', tex_alpha=0.4)
    for k in range(2):
        penny(ctx, 520 + k * 330, 1530 - k * 30, 170, 0.28)
    if t < 50:
        u = smooth((t - 37.9) / 0.7)
        y = lerp(600, 1480, u)
        tilt = lerp(1.0, 0.28, u)
        penny(ctx, 1150, y, 170, tilt)
        if u < 0.3:
            # fingers
            shape(ctx, ellipse(1150, y - 190, 110, 70), WHITE, lw=6)
            line(ctx, [(1150, y - 250), (1400, -400)], 40)
    else:
        penny(ctx, 1150, 1480, 170, 0.28)
    ctx.restore()
    if t > 58.4:
        glow(ctx, 1150 + sw, 1480, 400, hexc('#ffe08a'), 0.4)

COIN = dict(name='coin', bg=coin_bg, mid=coin_mid, p_bg=0.6, anchor=(800, 1300),
            grade=dict(lift=(0.08, 0.04, 0.12), gain=(1.02, 0.94, 0.88), sat=1.1), bloom=0.55)

# ================= BUS: minute hand vs double-decker =================
def bus_bg(ctx, t):
    sky(ctx, -1600, -1000, 3200, 1900, sky_stops(0))
    for (x, y, s) in ((0, 300, 160), (1400, 150, 180)):
        cloud(ctx, x + t * 12, y, s, hexc('#ffffff'), 0.9)
    for i, x in enumerate(range(-1500, 3200, 300)):
        h = 700 + (i * 137) % 300
        shape(ctx, rect(x, 1800 - h, 280, h), hexc(['#c8b090', '#b5563f', '#d8c8a8'][i % 3]), lw=5, tex='noise')
        for f in range(3):
            shape(ctx, rect(x + 50, 1800 - h + 80 + f * 200, 70, 110), hexc('#4a5a8a'), lw=3)
            shape(ctx, rect(x + 160, 1800 - h + 80 + f * 200, 70, 110), hexc('#4a5a8a'), lw=3)

def bus_mid(ctx, t):
    g = 1900
    shape(ctx, rect(-1600, g, 4800, 1700), hexc('#8a8090'), lw=5, tex='noise', tex_alpha=0.5)
    bx = 150
    shape(ctx, rrect(bx, g - 860, 760, 800, 40), hexc('#d03a3a'), lw=7, tex='noise', tex_alpha=0.3)
    for row in (g - 790, g - 420):
        for k in range(4):
            shape(ctx, rrect(bx + 40 + k * 175, row, 150, 150, 14), hexc('#bfe0f4'), lw=4)
    shape(ctx, rect(bx, g - 470, 760, 26), hexc('#f4ead2'), lw=4)
    for wx in (bx + 150, bx + 610):
        shape(ctx, ellipse(wx, g - 50, 85, 85), hexc('#2a2a34'), lw=5)
        shape(ctx, ellipse(wx, g - 50, 35, 35), hexc('#9a9aa8'), lw=3)
    # giant minute hand standing beside it, held by a worker
    hx = 1200
    sh = smooth((t - 14.2) / 0.6)
    top = g - 860 * sh
    shape(ctx, poly([(hx - 30, g), (hx + 30, g), (hx + 14, top + 80), (hx, top), (hx - 14, top + 80)]), hexc('#2a2a34'), lw=4)
    if sh > 0.95:
        ctx.save(); ctx.set_dash([24, 14]); line(ctx, [(bx - 60, g - 860), (hx + 300, g - 860)], 6, hexc('#ffe08a')); ctx.restore()
    person(ctx, 1450, g, 430, '#3a5a6a', {'bowler': '#2b2a3a'}, dict(face=-1, look=(-0.3, -0.5), mouth='o', armL=60))

BUS = dict(name='bus', bg=bus_bg, mid=bus_mid, p_bg=0.5, anchor=(800, 1300),
           grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.86, 0.82, 0.84), sat=1.2), bloom=0.35)

# ================= RADIO: bongs + setting watches =================
def radio_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#6a8a7a'), ink=False, tex='streak', tex_alpha=0.35, tex_sx=1.5)
    for x in range(-1600, 3200, 140):
        line(ctx, [(x, -1000), (x, 1700)], 6, hexc('#8aaa98', 0.5))
    shape(ctx, rrect(1150, 300, 420, 620, 20), hexc('#9cc8ea'), lw=8)
    line(ctx, [(1360, 300), (1360, 920)], 8); line(ctx, [(1150, 610), (1570, 610)], 8)
    glow(ctx, 1360, 610, 600, hexc('#fff4d6'), 0.4)

def radio_mid(ctx, t):
    floor_planks(ctx, 1700, 3600, 800, 1200, -1600, 3200, col='#a8743f')
    # radio cabinet
    shape(ctx, rrect(250, 1050, 420, 650, 60), hexc('#8a5a34'), lw=6, tex='streak')
    shape(ctx, ellipse(460, 1250, 140, 140), hexc('#d8c090'), lw=5, tex='noise')
    for k in range(5):
        line(ctx, [(340, 1180 + k * 35), (580, 1180 + k * 35)], 3, hexc('#6a4a2a'))
    shape(ctx, rect(320, 1460, 280, 60), hexc('#f4ead2'), lw=4)
    for k in range(3):
        r = 180 + k * 90 + ((t * 200) % 90)
        ctx.new_path(); ctx.arc(460, 1250, r, -0.6, 0.6); ctx.set_source_rgba(1, 1, 0.9, 0.7 - k * 0.2); ctx.set_line_width(10); ctx.stroke()
    if 16.2 < t < 18.7 and (t * 1.0) % 1 < 0.6:
        text(ctx, 'BONG', 900, 1000, 120, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=8)
    # family
    person(ctx, 1000, 1800, 560, '#3a5a8a', {'bowler': '#2b2a3a'}, dict(face=-1, armR=110, elbR=-110, armL=20, look=(0.1, 0.3), mouth='flat'))
    person(ctx, 1450, 1820, 540, '#7a3a5a', {'bonnet': '#f4e0c0'}, dict(face=-1, armL=60, elbL=-90, look=(-0.3, 0.2), mouth='smile'))
    # pocket watch in man's hand
    shape(ctx, ellipse(1110, 1270, 60, 60), hexc('#c8a040'), lw=5)
    clockface(ctx, 1110, 1270, 48, t * 30, frame=False)

RADIO = dict(name='radio', bg=radio_bg, mid=radio_mid, p_bg=0.85, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.04, 0.12), gain=(0.95, 0.9, 0.86), sat=1.15), bloom=0.45)

# ================= WEATHER on the dial =================
def weather_bg(ctx, t):
    sky(ctx, -1600, -1000, 3200, 3600, sky_stops(0.5))
    if t < 23.1:
        glow(ctx, 1300, 300, 600, hexc('#ffb05a'), 0.9)
        shape(ctx, ellipse(1300, 300, 140, 140), hexc('#fff0b0'), ink=False)

def weather_mid(ctx, t):
    tower(ctx, t, x=800, base=3400)
    wob = 0.0
    if t > 23.9:
        wob = 0.08 * math.sin(t * 9)
        clockface(ctx, 800, 400, 170, t, wobble=wob)
        rng = np.random.default_rng(int(t * 30) % 1000)
        for k in range(18):
            x = (rng.uniform(-1600, 3200) - t * 1000) % 4800 - 1600
            y = rng.uniform(-600, 1400)
            line(ctx, [(x, y), (x + 260, y - 20)], 5, hexc('#ffffff', 0.6))
    if t < 23.1:
        for k in range(6):
            y = 1000 - ((t * 200 + k * 120) % 700)
            line(ctx, [(x, y + 20 * math.sin(x * 0.03 + k)) for x in range(400, 1200, 40)], 5, hexc('#ffd0a0', 0.5))
    elif t < 23.9:
        ctx.rectangle(-1600, -1000, 4800, 4600); ctx.set_source_rgba(0.6, 0.8, 1.0, 0.25); ctx.fill()
        rng = np.random.default_rng(9)
        for k in range(70):
            x = rng.uniform(-400, 2000); y = (rng.uniform(-600, 1600) + t * 300) % 2200 - 600
            shape(ctx, ellipse(x, y, 10, 10), hexc('#ffffff', 0.9), ink=False)
        for k in range(10):
            a = k / 10 * 2 * PI
            line(ctx, [(800 + math.cos(a) * 150, 400 + math.sin(a) * 150), (800 + math.cos(a) * 175, 400 + math.sin(a) * 175)], 8, hexc('#dff0ff'))

WEATHER = dict(name='weather', bg=weather_bg, mid=weather_mid, p_bg=0.4, anchor=(800, 1300),
               grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.45)

# ================= DIAL: behind the clock face =================
def dial_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a3a4a'), ink=False)
    bricks(ctx, -1600, -1000, 3200, 3600, '#7a5a5a', 90, 36, '#3a2a30')

def dial_mid(ctx, t):
    cx, cy, r = 800, 1000, 760
    glow(ctx, cx, cy, r * 1.4, hexc('#ffb07a'), 0.7)
    shape(ctx, ellipse(cx, cy, r, r), hexc('#ffe6c0'), lw=12)
    for k in range(12):
        a = k / 12 * 2 * PI
        line(ctx, [(cx, cy), (cx + math.sin(a) * r, cy - math.cos(a) * r)], 14, hexc('#3a2a2a'))
    ctx.new_path(); ctx.arc(cx, cy, r * 0.55, 0, 2 * PI); ctx.set_source_rgba(0.23, 0.16, 0.16, 1); ctx.set_line_width(14); ctx.stroke()
    # mirrored numerals (seen from behind)
    for k, s in enumerate(['XII', 'III', 'VI', 'IX']):
        a = -k * PI / 2
        ctx.save(); ctx.translate(cx + math.sin(a) * r * 0.78, cy - math.cos(a) * r * 0.78); ctx.scale(-1, 1)
        text(ctx, s, 0, 0, 90, hexc('#3a2a2a', 0.6))
        ctx.restore()
    # hand shaft hub
    shape(ctx, ellipse(cx, cy, 70, 70), hexc('#3a3a4a'), lw=6)
    line(ctx, [(cx, cy), (cx, 2300)], 40, hexc('#3a3a4a'))
    # seconds drift labels
    if 27.0 < t < 29.2:
        if t > 27.3:
            text(ctx, '+3 s', 450, 700, 120, hexc('#ff6a5a'), font='DejaVu Sans', ink=INK, inkw=8)
        if t > 28.2:
            text(ctx, '-2 s', 1150, 1300, 120, hexc('#6ab0ff'), font='DejaVu Sans', ink=INK, inkw=8)
    floor_planks(ctx, 2000, 3600, 800, 1300, -1600, 3200, col='#7a5a40')
    if t > 30:
        no = 32.8 < t < 35.2
        person(ctx, 1150, 2050, 700, KEEP_COAT, KEEP, dict(face=-1, armL=120 if not no else 20, elbL=-110, armR=20, look=(-0.3 if not no else 0.4 * math.sin(t * 10), 0.1), mouth='flat'))
        if not no:
            shape(ctx, ellipse(1020, 1420, 60, 60), hexc('#c8a040'), lw=5)
            clockface(ctx, 1020, 1420, 48, t, frame=False)

DIAL = dict(name='dial', bg=dial_bg, mid=dial_mid, p_bg=0.7, anchor=(800, 1300),
            grade=dict(lift=(0.08, 0.04, 0.12), gain=(0.98, 0.9, 0.85), sat=1.1), bloom=0.55)

# ================= DIAG: blueprint pendulum physics =================
def diag_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#1e3a6a'), ink=False, tex='noise', tex_alpha=0.5)
    for x in range(-1600, 3200, 120):
        line(ctx, [(x, -1000), (x, 3600)], 2, hexc('#9ab8ff', 0.25))
    for y in range(-1000, 3600, 120):
        line(ctx, [(-1600, y), (3200, y)], 2, hexc('#9ab8ff', 0.25))
    glow(ctx, 800, 1300, 1000, hexc('#ffc46a'), 0.15)

def diag_mid(ctx, t):
    px, py, L = 700, 300, 1400
    a = pend_angle(t) * 1.4
    bx, by = px + math.sin(a) * L, py + math.cos(a) * L
    line(ctx, [(px - 120, py), (px + 120, py)], 10, hexc('#ffffff'))
    line(ctx, [(px, py), (bx, by)], 8, hexc('#ffffff'))
    ctx.new_path(); ctx.arc(bx, by, 120, 0, 2 * PI); ctx.set_source_rgba(1, 1, 1, 1); ctx.set_line_width(8); ctx.stroke()
    # length label
    g = smooth((t - 43.3) / 0.5)
    if g > 0:
        ctx.save(); ctx.set_dash([20, 14]); line(ctx, [(1250, py), (1250, py + L)], 6, hexc('#ffe08a', g)); ctx.restore()
        text(ctx, '13 ft', 1420, py + L / 2, 120, hexc('#ffe08a', g), font='DejaVu Sans', ink=INK, inkw=6)
    # coins + centre of weight
    nc = 0
    if t > 46.7:
        nc = 1
    if t > 54.1:
        nc = 2
    lift_ = 70 * smooth((t - 47.3) / 0.7) + 60 * smooth((t - 54.3) / 0.6)
    for k in range(nc):
        cxx = px + math.sin(a) * (L - 160 - k * 26)
        cyy = py + math.cos(a) * (L - 160 - k * 26)
        shape(ctx, ellipse(cxx, cyy, 60, 18), hexc(COPPER), lw=4)
    if t > 46.7:
        ll = L - lift_
        dx, dy = px + math.sin(a) * ll, py + math.cos(a) * ll
        shape(ctx, ellipse(dx, dy, 26, 26), hexc('#ff6a5a'), lw=4)
        ctx.save(); ctx.set_dash([20, 14]); line(ctx, [(200, py), (200, py + ll)], 6, hexc('#ff6a5a')); ctx.restore()
        line(ctx, [(180, py + ll), (220, py + ll)], 6, hexc('#ff6a5a'))
    if 48.6 < t:
        f = smooth((t - 48.7) / 0.4)
        text(ctx, 'FASTER', 1250, 800, 120, hexc('#8aff9a', f), font='DejaVu Sans', ink=INK, inkw=8)
    if t > 52.2:
        s = '+0.4 s / day' if t < 54.3 else '+0.8 s / day'
        text(ctx, s, 1150, 1000, 110, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=8)

DIAG = dict(name='diag', bg=diag_bg, mid=diag_mid, p_bg=0.7, anchor=(800, 1300),
            grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.0), bloom=0.5)

SHOTS = [
    (TOWER, 0.0, (800, 300, 0.55), (800, 360, 0.6), 0),
    (STAIRS, 1.45, (800, 1100, 0.8), (820, 1080, 0.88), 0),
    (TOWER, 3.85, (800, 450, 0.9), (800, 430, 1.0), 0),
    (PEND, 5.45, (800, 1250, 0.6), (800, 1300, 0.66), 0),
    (TOWER, 7.25, (800, 1650, 0.75), (800, 1600, 0.8), 0),
    (TOWER, 9.35, (800, 600, 0.5), (800, 560, 0.54), 0),
    (TOWER, 11.35, (800, 650, 1.0), (800, 640, 1.08), 0),
    (BUS, 13.75, (750, 1300, 0.66), (750, 1300, 0.72), 0),
    (RADIO, 16.15, (700, 1300, 0.8), (680, 1280, 0.88), 0),
    (RADIO, 18.65, (1100, 1350, 1.35), (1100, 1340, 1.45), 5),
    (WEATHER, 20.8, (800, 700, 0.6), (800, 560, 0.75), 0),
    (WEATHER, 23.85, (800, 420, 1.2), (800, 410, 1.3), 0),
    (DIAL, 27.05, (800, 1100, 0.62), (800, 1100, 0.68), 0),
    (STAIRS, 29.15, (800, 1000, 0.75), (820, 980, 0.82), 0),
    (DIAL, 30.75, (900, 1350, 0.85), (950, 1350, 0.95), 0),
    (DIAL, 32.75, (1100, 1500, 1.1), (1100, 1490, 1.2), 0),
    (PEND, 35.35, (800, 1200, 0.6), (800, 1250, 0.66), 0),
    (PEND, 36.15, (900, 1550, 1.15), (900, 1540, 1.25), 0),
    (COIN, 37.65, (800, 1200, 0.85), (800, 1250, 0.95), 0),
    (PEND, 39.15, (900, 1300, 0.62), (900, 1300, 0.66), 0),
    (DIAG, 41.95, (800, 1100, 0.6), (800, 1150, 0.64), 0),
    (DIAG, 46.45, (650, 1300, 0.85), (650, 1300, 0.92), 0),
    (PEND, 48.55, (800, 1250, 0.6), (800, 1250, 0.64), 0),
    (DIAG, 50.75, (800, 1500, 0.66), (800, 1500, 0.7), 0),
    (DIAG, 54.05, (750, 1500, 0.62), (750, 1450, 0.66), 0),
    (TOWER, 55.85, (800, 500, 0.5), (800, 450, 0.56), 0),
    (COIN, 58.35, (950, 1300, 0.8), (950, 1300, 0.86), 0),
]
TRANS = {1: 'whipU', 2: 'whipU', 3: 'dissolve', 4: 'whipU', 7: 'dissolve', 8: 'dissolve', 10: 'dissolve', 12: 'dissolve', 13: 'whipU',
         14: 'dissolve', 16: 'dissolve', 18: 'whipL', 19: 'dissolve', 20: 'dissolve', 22: 'dissolve', 23: 'dissolve', 25: 'dissolve', 26: 'dissolve'}
SHAKES = []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def bong(t0, f=164.8, g=0.18, d=3.5):
        n = int(d * SR); tt = np.arange(n) / SR
        x = sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt * (1.2 + m * 0.6)) for m, a in ((0.5, 0.5), (1, 1), (2.0, 0.5), (2.4, 0.35), (3.0, 0.2)))
        place(buf, x * env_ad(n, 0.002, 0.998), t0, g)
    def tick(t0, g=0.08):
        clank(t0, g, 1500)
    def coin(t0, g=0.25):
        n = int(0.6 * SR); tt = np.arange(n) / SR
        x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) for f in (3200, 4700, 6100))
        place(buf, x, t0, g)
    crowd(0.0, 7.2, 0.04)
    for k in range(10):
        thud(1.6 + k * 0.24, 0.08, 120)   # footsteps
    for k in range(6):
        tick(5.4 + k * 0.33, 0.06)
    crowd(7.2, 9.4, 0.12, 0.6)
    bong(9.4, g=0.14)
    for k in range(3):
        bong(16.3 + k * 0.9, f=[329.6, 261.6, 293.7][k], g=0.08, d=1.2)
    whoosh(23.9, 2.5, 0.12)
    for k in range(8):
        thud(29.2 + k * 0.22, 0.08, 120)
    for k in range(5):
        tick(35.3 + k * 0.5, 0.06)
    clank(36.1, 0.15, 700)   # tray opens
    coin(38.55, 0.3)
    clank(40.1, 0.15, 650)
    for k in range(8):
        thud(40.6 + k * 0.25, 0.07, 120)
    for k in range(10):
        tick(48.6 + k * 0.48, 0.06)
    coin(54.1, 0.18)
    bong(55.9, g=0.2, d=4.5)
    crowd(56.0, 60.6, 0.08, 0.7)
    coin(59.45, 0.16)
