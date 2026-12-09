from common import *
from scenes1 import sky, cloud, particles, crowd, bricks

DUR = 62.2
TURN, REVEAL, PAYOFF = 27.3, 36.3, 57.1

FARM = {'flatcap': '#5a4a3a'}
FARM_COAT = '#d8742a'
KING = {'wig': '#3a2a1a', 'crown': '#e0b040'}
KING_COAT = '#3a4aa0'
SOLD = {'tricorn': '#2a2a3a'}
SOLD_COAT = '#c8ccd8'
DUTCH = {'cap': '#d8742a'}
DUTCH_COAT = '#3a4a6a'
WATER = '#4a8ab8'

def light(t):
    """0 day, 0.5 sunset, 0.75 dusk, 1 winter night"""
    if t < 20.4:
        return 0.0
    if t < 36.2:
        return 0.5
    if t < 49.4:
        return 0.75
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))],
            0.5: [(0, hexc('#5a4aa0')), (0.55, hexc('#e08aa0')), (1, hexc('#ffc89a'))],
            0.75: [(0, hexc('#2a2a7a')), (0.6, hexc('#7a5aa0')), (1, hexc('#e8a0a0'))],
            1.0: [(0, hexc('#0f1640')), (0.6, hexc('#2a3a8a')), (1, hexc('#5a4a90'))]}[p]

def wade(ctx, x, y, h, depth, t, col=WATER):
    """water band around a standing figure: depth as a fraction of figure height"""
    d = depth * h
    if d <= 0:
        return
    shape(ctx, rect(x - h * 0.42, y - d, h * 0.84, d + h * 0.04), hexc(col, 0.8), ink=False)
    ctx.new_path(); ctx.save(); ctx.translate(x, y - d); ctx.scale(1, 0.22)
    ctx.arc(0, 0, h * 0.3 + 10 * math.sin(t * 4), 0, 2 * PI); ctx.restore()
    ctx.set_source_rgba(1, 1, 1, 0.8); ctx.set_line_width(max(2, h * 0.008)); ctx.stroke()

def windmill(ctx, x, y, s, t, spin=1.0):
    shape(ctx, poly([(x - 70 * s, y), (x + 70 * s, y), (x + 40 * s, y - 320 * s), (x - 40 * s, y - 320 * s)]), hexc('#6a5a4a'), lw=4 * s, tex='streak')
    shape(ctx, poly([(x - 55 * s, y - 320 * s), (x + 55 * s, y - 320 * s), (x, y - 400 * s)]), hexc('#4a3a3a'), lw=4 * s)
    hx, hy = x, y - 330 * s
    for k in range(4):
        a = t * 1.2 * spin + k * PI / 2
        ex, ey = hx + math.cos(a) * 300 * s, hy + math.sin(a) * 300 * s
        line(ctx, [(hx, hy), (ex, ey)], 8 * s, hexc('#3a2a2a'))
        px, py = -math.sin(a), math.cos(a)
        pts = [(hx + math.cos(a) * 80 * s, hy + math.sin(a) * 80 * s), (ex, ey), (ex + px * 50 * s, ey + py * 50 * s), (hx + math.cos(a) * 80 * s + px * 50 * s, hy + math.sin(a) * 80 * s + py * 50 * s)]
        shape(ctx, poly(pts), hexc('#f4ead2', 0.9), lw=3 * s)
    shape(ctx, ellipse(hx, hy, 14 * s, 14 * s), INK, ink=False)

def cow(ctx, x, y, s, face=1):
    shape(ctx, rrect(x - 110 * s, y - 150 * s, 220 * s, 100 * s, 40 * s), hexc('#ffffff'), lw=4 * s)
    shape(ctx, ellipse(x - 40 * s, y - 115 * s, 30 * s, 22 * s), INK, ink=False)
    shape(ctx, ellipse(x + 40 * s, y - 90 * s, 22 * s, 16 * s), INK, ink=False)
    for lx in (-80, -40, 40, 80):
        line(ctx, [(x + lx * s, y - 60 * s), (x + lx * s, y)], 12 * s)
    hx = x + face * 130 * s
    shape(ctx, rrect(hx - 40 * s, y - 190 * s, 80 * s, 90 * s, 30 * s), hexc('#ffffff'), lw=4 * s)
    shape(ctx, ellipse(hx + face * 10 * s, y - 120 * s, 32 * s, 20 * s), hexc('#f0a0a0'), lw=3 * s)
    shape(ctx, ellipse(hx - face * 5 * s, y - 165 * s, 7 * s, 7 * s), INK, ink=False)

# ================= POLDER =================
DY = 1300           # dike top
FY = 1460           # field horizon

def flood(t):
    if t < 20:
        return smooth((t - 3.2) / 3.0)
    if t < 33:
        return smooth((t - 28.6) / 2.6)
    return 1.0

def polder_bg(ctx, t):
    p = light(t)
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(p))
    for (x, y, s) in ((0, 300, 160), (1400, 150, 180), (700, 700, 110)):
        cloud(ctx, x + t * 12, y, s, hexc('#ffffff' if p == 0 else '#f4b0c0'), 0.9)
    if p == 0.5:
        glow(ctx, 1500, 1150, 600, hexc('#ffe3a0'), 0.8)
    # sea behind the dike, higher than the land
    shape(ctx, rect(-1600, DY - 40, 4800, 200), hexc('#3a6a9a'), ink=False)

def polder_mid(ctx, t):
    p = light(t)
    f = flood(t)
    # field
    shape(ctx, rect(-1600, FY, 4800, 2200), hexc('#6aa04a' if p == 0 else '#7a8a4a'), lw=4, tex='noise', tex_alpha=0.5)
    for k in range(-8, 9):
        line(ctx, [(800 + k * 40, FY), (800 + k * 520, 3600)], 6, hexc('#3a6a8a', 0.7))
    shape(ctx, rect(-1600, FY, 4800, 2200), hexc(WATER, 0.65 * f), ink=False)
    for k in range(12):
        yy = FY + 20 + k * k * 14
        line(ctx, [(x, yy + 5 * math.sin(x * 0.01 + t * 2 + k)) for x in range(-1600, 3200, 60)], 3, hexc('#ffffff', 0.3 * f))
    # dike
    shape(ctx, poly([(-1600, FY), (-1600, DY), (3200, DY), (3200, FY)]), hexc('#5a8a3a'), lw=5, tex='noise', tex_alpha=0.5)
    windmill(ctx, 1550, DY, 1.0, t)
    windmill(ctx, -350, DY, 0.6, t + 1)
    # sluice gate
    gx = 700
    shape(ctx, rect(gx - 120, DY - 60, 240, FY - DY + 60), hexc('#6b3f25'), lw=5, tex='streak')
    op = max(smooth((t - 2.5) / 0.8) if t < 20 else 0, smooth((t - 28.0) / 0.7) if t > 27 else 0)
    if t > 33:
        op = 1
    shape(ctx, rect(gx - 90, DY - 40 - op * 150, 180, FY - DY + 30), hexc('#8a5a34'), lw=4, tex='streak')
    if op > 0.1:
        for k in range(10):
            u = ((t * 1.5 + k / 10) % 1)
            shape(ctx, ellipse(gx + (k % 3 - 1) * 50, FY + u * 300, 40 + 60 * u, 20 + 20 * u), hexc('#dff0ff', 0.7 * (1 - u)), ink=False)
    # wheel
    wa = t * 2 if 1.8 < t < 3.4 or 27.5 < t < 28.8 else 0
    ctx.save(); ctx.translate(gx + 200, DY - 90); ctx.rotate(wa)
    shape(ctx, ellipse(0, 0, 70, 70), (0, 0, 0, 0), lw=10)
    for k in range(4):
        line(ctx, [(0, 0), (math.cos(k * PI / 2) * 70, math.sin(k * PI / 2) * 70)], 8)
    ctx.restore()
    # neighbors on the dike
    mood = 'laugh' if 7.6 < t < 10.4 else 'murmur'
    crowd(ctx, 51, [(DY, 260, 4, -900, 250)], t, mood, 0, 0, bob=0.4)
    # cows in the field
    for (x, y, s) in ((1400, 2050, 1.1), (-250, 1850, 0.8)):
        cow(ctx, x, y, s, -1)
        wade(ctx, x, y, 200 * s, 0.4 * f, t)
    # farmer
    if t < 3.6 or 27 < t < 28.9:
        person(ctx, gx + 330, DY, 300, FARM_COAT, FARM, dict(face=-1, armL=120, elbL=-60 + 30 * math.sin(t * 8), armR=100, look=(-0.3, 0.1)))
    else:
        h = 620
        person(ctx, 500, 2150, h, FARM_COAT, FARM, dict(face=1, armR=150 if 5.8 < t < 7.6 else 20, elbR=-20, armL=20, look=(0.2, 0) if t < 20 else (0.1, 0.1), mouth='smile'))
        wade(ctx, 500, 2150, h, 0.17 * f, t)
        if 30.9 < t < 33.0:
            g = smooth((t - 31.7) / 0.3)
            line(ctx, [(760, 2150), (760, 2150 - 0.17 * h)], 8, hexc('#ffe08a', g))
            text(ctx, 'KNEE DEEP', 800, 2150 - 0.3 * h, 70, hexc('#ffe08a', g), font='DejaVu Sans', ink=INK, inkw=6)

POLDER = dict(name='polder', bg=polder_bg, mid=polder_mid, p_bg=0.5, anchor=(800, 1400),
              grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.86, 0.84, 0.84), sat=1.2), bloom=0.35)

# ================= ARMY =================
def army_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 1600, sky_stops(0))
    for (x, y, s) in ((100, 350, 160), (1400, 200, 180)):
        cloud(ctx, x + t * 12, y, s, hexc('#ffffff'), 0.9)
    for k in range(8):
        shape(ctx, ellipse(-1400 + k * 650, 1500, 500, 160), hexc('#7aa05a'), lw=4, tex='noise')

def army_mid(ctx, t):
    g = 1700
    shape(ctx, rect(-1600, g - 60, 4800, 2200), hexc('#8ab05a'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, poly([(-1600, g + 40), (3200, g - 40), (3200, g + 220), (-1600, g + 300)]), hexc('#b8a070'), lw=4, tex='noise')
    if t < 17.3:
        march = (t - 10) * 90
        for row, (yy, h) in enumerate(((g - 20, 260), (g + 120, 320), (g + 260, 380))):
            for k in range(14):
                x = -1500 + k * 180 + march + row * 60
                person(ctx, x, yy, h, SOLD_COAT, SOLD, dict(face=1, walk=t * 1.8 + k * 0.1, armL=170, elbL=-10, armR=20))
                line(ctx, [(x - h * 0.08, yy - h * 0.6), (x - h * 0.12, yy - h * 1.05)], max(3, h * 0.02), hexc('#3a2a2a'))
            fx = -900 + march + row * 400
            line(ctx, [(fx, yy - h * 0.5), (fx, yy - h * 1.6)], 6)
            shape(ctx, rect(fx, yy - h * 1.6, 160, 100), hexc('#f4f0e8'), lw=4)
            shape(ctx, ellipse(fx + 80, yy - h * 1.55 + 50, 20, 20), hexc('#e0b040'), ink=False)
        # the king on the hill
        person(ctx, 1500, g + 480, 640, KING_COAT, KING, dict(face=-1, armR=110, elbR=-20, armL=30, look=(-0.3, -0.1), mouth='flat'))
    else:
        for k in range(5):
            x = 300 + k * 230
            person(ctx, x, g + 300, 420, DUTCH_COAT, DUTCH, dict(face=-1, walk=t * 1.4 + k * 0.3, look=(0.3, 0), mouth='o' if k % 2 else 'flat'))
            line(ctx, [(x + 30, g + 300 - 250), (x + 60, g + 300 - 470)], 6, hexc('#3a2a2a'))

ARMY = dict(name='army', bg=army_bg, mid=army_mid, p_bg=0.5, anchor=(800, 1400),
            grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.86, 0.84, 0.84), sat=1.2), bloom=0.35)

# ================= MAP =================
CITIES = [(1150, 1500), (1300, 1250), (1000, 1150), (1250, 1000)]
AMS = (650, 600)

def map_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#5a3a2a'), ink=False, tex='streak')
    glow(ctx, 800, 1100, 1200, hexc('#ffc46a'), 0.3)

def map_mid(ctx, t):
    shape(ctx, rect(-1000, -800, 3600, 3800), hexc('#f0dcae'), lw=8, tex='noise', tex_alpha=0.5)
    # sea (north/west)
    shape(ctx, poly([(-100, 0), (1700, 0), (1700, 300), (900, 450), (700, 350), (500, 700), (300, 1200), (200, 3000), (-1000, 3000), (-1000, -800), (1700, -800)]), hexc('#8ab8d8'), lw=5)
    # Zuiderzee
    shape(ctx, poly([(800, 300), (1300, 280), (1250, 650), (900, 700)]), hexc('#8ab8d8'), lw=5)
    for (x, y) in CITIES:
        pass
    # cities fall to the French
    for i, (x, y) in enumerate(CITIES):
        fall = smooth((t - 15.5 - i * 0.35) / 0.3)
        shape(ctx, ellipse(x, y, 26, 26), hexc('#c8323c') if fall > 0.5 else hexc('#d8742a'), lw=4)
        if fall > 0.5:
            line(ctx, [(x, y), (x, y - 90)], 4)
            shape(ctx, rect(x, y - 90, 60, 40), hexc('#f4f0e8'), lw=3)
    shape(ctx, ellipse(*AMS, 40, 40), hexc('#d8742a'), lw=5)
    text(ctx, 'AMSTERDAM', AMS[0], AMS[1] - 80, 64, hexc('#3a2a1a'), font='DejaVu Serif')
    # French arrow
    u = smooth((t - 14.0) / 3.0) * 0.8
    stop = 1 if t > 28.0 else 0
    sx, sy = 1600, 2050
    ex, ey = lerp(sx, AMS[0] + 220, u), lerp(sy, AMS[1] + 420, u)
    line(ctx, [(sx, sy), (ex, ey)], 40, hexc('#2a4aa0', 0.85))
    ang = math.atan2(ey - sy, ex - sx)
    shape(ctx, poly([(ex + math.cos(ang) * 70, ey + math.sin(ang) * 70), (ex + math.cos(ang + 2.3) * 70, ey + math.sin(ang + 2.3) * 70), (ex + math.cos(ang - 2.3) * 70, ey + math.sin(ang - 2.3) * 70)]), hexc('#2a4aa0'), lw=4)
    # Dutch army: tiny
    if t > 17.3:
        shape(ctx, rect(820, 960, 50, 30), hexc('#d8742a'), lw=3)
    # the water line
    w = smooth((t - 27.6) / 1.2)
    if w > 0:
        pts = [(1050, 680), (1000, 900), (950, 1100), (900, 1350), (850, 1600)]
        n = 2 + int(w * (len(pts) - 2))
        line(ctx, pts[:n], 70, hexc('#3a8ae0', 0.8))
    if stop:
        text(ctx, 'STOP', ex + 60, ey + 150, 90, hexc('#c8323c'), font='DejaVu Sans', ink=INK, inkw=6)

MAP = dict(name='map', bg=map_bg, mid=map_mid, p_bg=0.8, anchor=(800, 1100),
           grade=dict(lift=(0.07, 0.05, 0.12), gain=(0.95, 0.9, 0.86), sat=1.1), bloom=0.3)

# ================= SECTION: land below sea level =================
def section_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(0.5))
    glow(ctx, 1500, 900, 500, hexc('#ffe3a0'), 0.8)

def section_mid(ctx, t):
    sea_y, land_y = 1050, 1400
    # sea (left) and dike
    shape(ctx, rect(-1600, sea_y, 1700, 2600), hexc('#3a6aaa'), ink=False)
    for k in range(8):
        line(ctx, [(x, sea_y + 20 + k * 60 + 5 * math.sin(x * 0.02 + t * 2 + k)) for x in range(-1600, 100, 40)], 3, hexc('#ffffff', 0.25))
    shape(ctx, poly([(0, 3600), (0, sea_y - 60), (250, sea_y - 60), (500, land_y), (500, 3600)]), hexc('#6a9a4a'), lw=5, tex='noise')
    # land
    shape(ctx, rect(500, land_y, 2700, 2300), hexc('#6a5a3a'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(500, land_y - 20, 2700, 40), hexc('#7aa04a'), lw=4)
    # ditch with water
    shape(ctx, rect(1200, land_y, 160, 120), hexc('#3a6aaa'), lw=4)
    windmill(ctx, 1000, land_y, 0.9, t, spin=1.5)
    # pumping arc
    for k in range(6):
        u = ((t * 0.8 + k / 6) % 1)
        x, y = lerp(1100, 150, u), lerp(land_y - 50, sea_y - 100, u) - 200 * math.sin(u * PI)
        shape(ctx, ellipse(x, y, 20, 20), hexc('#8ac8ff', 0.8), lw=2)
    # house + cow
    shape(ctx, rect(1700, land_y - 220, 260, 200), hexc('#b5563f'), lw=5, tex='noise')
    shape(ctx, poly([(1680, land_y - 220), (1830, land_y - 340), (1980, land_y - 220)]), hexc('#5a3a5a'), lw=5)
    cow(ctx, 2200, land_y - 10, 0.8, -1)
    # sea level line
    g = smooth((t - 23.3) / 0.6)
    if g > 0:
        ctx.save(); ctx.set_dash([30, 18]); line(ctx, [(-400, sea_y), (-400 + 3400 * g, sea_y)], 8, hexc('#ffe08a')); ctx.restore()
        text(ctx, 'SEA LEVEL', 1700, sea_y - 70, 70, hexc('#ffe08a', g), font='DejaVu Sans', ink=INK, inkw=6)
        line(ctx, [(2400, sea_y + 20), (2400, land_y - 30)], 8, hexc('#ff6a5a', g))

SECTION = dict(name='section', bg=section_bg, mid=section_mid, p_bg=0.4, anchor=(800, 1300),
               grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.4)

# ================= LAKE: French arrive =================
LW = 1500

def lake_bg(ctx, t):
    p = light(t)
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(p))
    if p == 0.5:
        glow(ctx, 1200, LW - 50, 600, hexc('#ffe3a0'), 0.9)
        shape(ctx, ellipse(1200, LW - 50, 110, 110), hexc('#fff4d6'), ink=False)
    else:
        glow(ctx, 1200, LW - 50, 500, hexc('#ffb0a0'), 0.4)
    for k in range(10):
        shape(ctx, ellipse(-1400 + k * 500, LW - 20, 220, 70), hexc('#4a5a5a'), lw=3)
    for x in (-600, 300, 1900):
        windmill(ctx, x, LW - 10, 0.35, t)

def lake_mid(ctx, t):
    p = light(t)
    shape(ctx, rect(-1600, LW, 4800, 2400), hexc('#5a8ab8' if p == 0.5 else '#4a6a9a'), ink=False)
    glow(ctx, 1200, LW + 300, 500, hexc('#ffe3a0'), 0.4)
    for k in range(18):
        yy = LW + 10 + k * k * 7
        line(ctx, [(x, yy + 4 * math.sin(x * 0.01 + t * 1.5 + k)) for x in range(-1600, 3200, 60)], 2 + k * 0.2, hexc('#ffffff', 0.3))
    # grass tufts sticking out (shallow)
    for k in range(40):
        x = -1500 + (k * 211) % 4600; y = LW + 100 + (k * 97) % 1600
        line(ctx, [(x, y), (x - 6, y - 30)], 4, hexc('#4a6a3a'))
        line(ctx, [(x + 8, y), (x + 14, y - 26)], 4, hexc('#4a6a3a'))
    # shore foreground with French soldiers (arrival)
    if t < 36.3:
        shape(ctx, poly([(-1600, 2300), (3200, 2400), (3200, 3600), (-1600, 3600)]), hexc('#6a7a3a'), lw=5, tex='noise')
        for k in range(7):
            x = -200 + k * 260
            person(ctx, x, 2380, 440, SOLD_COAT, SOLD, dict(face=1, look=(0.2, 0), mouth='o' if k % 3 == 0 else 'flat', armR=20, armL=20))
    # barge aground
    if 38.4 < t < 40.6:
        ctx.save(); ctx.translate(800, 1950); ctx.rotate(0.06)
        shape(ctx, poly([(-500, -80), (500, -80), (420, 40), (-420, 40)]), hexc('#8a5a34'), lw=6, tex='streak')
        for k in range(5):
            person(ctx, -320 + k * 160, -80, 300, SOLD_COAT, SOLD, dict(face=1, armR=60 + 20 * math.sin(t * 6 + k), elbR=-60, mouth='o' if k % 2 else 'flat'))
        line(ctx, [(300, -80), (650, 120)], 12, hexc('#6b3f25'))   # pole
        ctx.restore()
        shape(ctx, rect(200, 1990, 1200, 80), hexc('#5a8ab8', 0.85), ink=False)
        if t > 39.8:
            text(ctx, 'AGROUND', 800, 1450, 100, hexc('#ff6a5a'), font='DejaVu Sans', ink=INK, inkw=8)
    # soldiers wading + cannon stuck
    if 40.6 < t < 47.4:
        for k in range(6):
            x = -300 + k * 300 + (t - 40.6) * 25
            y = 2000 + (k % 2) * 150
            h = 480 + (k % 2) * 60
            person(ctx, x, y, h, SOLD_COAT, SOLD, dict(face=1, walk=0.25 * math.sin(t * 2 + k), lean=0.15, armL=150, elbL=-20, mouth='o', look=(0.2, 0.3)))
            wade(ctx, x, y, h, 0.2, t, '#5a7aa0')
        cx = 1350
        ctx.save(); ctx.translate(cx, 2300); ctx.rotate(-0.12 + 0.02 * math.sin(t * 5))
        shape(ctx, rrect(-300, -150, 420, 70, 30), hexc('#3a3a44'), lw=6)
        shape(ctx, ellipse(-60, -60, 110, 110), hexc('#6b3f25'), lw=6)
        ctx.restore()
        shape(ctx, rect(1000, 2280, 700, 120), hexc('#6a5a3a'), lw=0, ink=False)
        wade(ctx, 1350, 2330, 700, 0.12, t, '#5a7aa0')
        person(ctx, 1650, 2350, 560, SOLD_COAT, SOLD, dict(face=-1, armL=110, elbL=-20, armR=100, lean=-0.3, mouth='o'))
        wade(ctx, 1650, 2350, 560, 0.2, t, '#5a7aa0')
    # soldier vanishes in a hidden ditch
    if t > 47.3:
        sink = smooth((t - 48.6) / 0.35)
        x, y, h = 800, 2100, 600
        ctx.save(); ctx.new_path()
        ctx.rectangle(-1600, -2000, 4800, (y - 0.2 * h) + 2000)
        ctx.clip()
        person(ctx, x, y + sink * h * 0.85, h, SOLD_COAT, SOLD, dict(face=1, walk=0.25, armL=170 * sink, armR=160 * sink, mouth='o', look=(0, -0.3 * sink)))
        ctx.restore()
        ctx.new_path(); ctx.save(); ctx.translate(x, y - 0.2 * h); ctx.scale(1, 0.22); ctx.arc(0, 0, 150 + 120 * sink, 0, 2 * PI); ctx.restore()
        ctx.set_source_rgba(1, 1, 1, 0.8); ctx.set_line_width(5); ctx.stroke()
        if sink > 0.3:
            for k in range(10):
                a = k / 10 * PI
                shape(ctx, ellipse(x + math.cos(a) * 140, y - 0.2 * h - math.sin(a) * 200 * sink, 18, 18), hexc('#dff0ff', 1 - sink * 0.6), ink=False)
        person(ctx, 1300, 2150, 560, SOLD_COAT, SOLD, dict(face=-1, armL=150, elbL=90, armR=150, elbR=90, mouth='o'))
        wade(ctx, 1300, 2150, 560, 0.2, t, '#5a7aa0')

LAKE = dict(name='lake', bg=lake_bg, mid=lake_mid, p_bg=0.4, anchor=(800, 1400),
            grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.45)

# ================= UNDER: cross-section of the flood =================
def under_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(0.75))

def under_mid(ctx, t):
    sy, by = 1100, 1450
    shape(ctx, rect(-1600, sy, 4800, 2600), hexc('#4a7ab0'), ink=False)
    for k in range(5):
        line(ctx, [(x, sy + 4 * math.sin(x * 0.02 + t * 2)) for x in range(-1600, 3200, 40)], 5, hexc('#ffffff', 0.6))
    # bottom with ditches
    def ground(c):
        c.move_to(-1600, by); c.line_to(150, by); c.line_to(200, by + 380); c.line_to(420, by + 380); c.line_to(470, by)
        c.line_to(1250, by); c.line_to(1300, by + 420); c.line_to(1520, by + 420); c.line_to(1570, by)
        c.line_to(3200, by); c.line_to(3200, 3600); c.line_to(-1600, 3600); c.close_path()
    shape(ctx, ground, hexc('#6a5038'), lw=6, tex='noise', tex_alpha=0.6)
    for k in range(30):
        x = -1500 + k * 160
        line(ctx, [(x, by), (x - 8, by - 40)], 5, hexc('#3a6a3a'))
    # depth label
    g = smooth((t - 36.8) / 0.4)
    line(ctx, [(-200, sy), (-200, by)], 8, hexc('#ffe08a', g))
    text(ctx, '50 cm', -200, sy - 70, 70, hexc('#ffe08a', g), font='DejaVu Sans', ink=INK, inkw=6)
    if t < 44:
        # barge hull scraping bottom
        bx = 800 + (t - 36.2) * 30
        shape(ctx, poly([(bx - 400, sy - 180), (bx + 400, sy - 180), (bx + 330, by), (bx - 330, by)]), hexc('#8a5a34'), lw=6, tex='streak')
        shape(ctx, rect(-1600, sy, 4800, 8), hexc('#ffffff', 0.5), ink=False)
        if t > 37.6:
            for k in range(6):
                shape(ctx, ellipse(bx - 300 + k * 120, by - 10, 40, 16), hexc('#8a7050', 0.8), ink=False)
            text(ctx, 'TOO SHALLOW', 800, 750, 90, hexc('#ff6a5a'), font='DejaVu Sans', ink=INK, inkw=8)
    else:
        # soldiers' legs; one stepping over the hidden ditch
        for (x, h) in ((-500, 900), (800, 900)):
            person(ctx, x, by, h, SOLD_COAT, SOLD, dict(face=1, walk=0.2, look=(0, 0.3)))
        step = smooth((t - 45.8) / 0.6)
        x = lerp(950, 1390, step)
        person(ctx, x, by + 380 * step, 900, SOLD_COAT, SOLD, dict(face=1, walk=0.3, armL=150 * step, armR=150 * step, mouth='o' if step > 0.5 else 'flat'))
        g2 = smooth((t - 46.2) / 0.4)
        text(ctx, 'HIDDEN DITCH', 1300, 850, 90, hexc('#ff6a5a', g2), font='DejaVu Sans', ink=INK, inkw=6)
        shape(ctx, rect(-1600, sy, 4800, by - sy), hexc('#4a7ab0', 0.45), ink=False)

UNDER = dict(name='under', bg=under_bg, mid=under_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.94, 0.9, 0.92), sat=1.12), bloom=0.35)

# ================= ICE: winter night =================
IY = 1500

def ice_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(1.0))
    shape(ctx, ellipse(1300, 400, 90, 90), hexc('#f4f6ff'), ink=False); glow(ctx, 1300, 400, 400, hexc('#dfe8ff'), 0.5)
    rng = np.random.default_rng(6)
    for k in range(60):
        shape(ctx, ellipse(rng.uniform(-1600, 3200), rng.uniform(-1500, 1200), 3, 3), hexc('#ffffff', 0.7), ink=False)
    for k in range(10):
        shape(ctx, ellipse(-1400 + k * 500, IY - 20, 220, 70), hexc('#2a3a5a'), lw=3)

def ice_mid(ctx, t):
    shape(ctx, rect(-1600, IY, 4800, 2400), hexc('#8aa8cc'), lw=4, tex='noise', tex_alpha=0.4)
    for k in range(10):
        yy = IY + 40 + k * k * 12
        line(ctx, [(-1600, yy), (3200, yy + 20)], 3, hexc('#ffffff', 0.5))
    # shore + camp
    shape(ctx, poly([(-1600, 2200), (300, 2350), (300, 3600), (-1600, 3600)]), hexc('#9aa8c0'), lw=5, tex='noise')
    for (x, y) in ((-900, 2300), (-400, 2380)):
        shape(ctx, poly([(x - 200, y), (x + 200, y), (x, y - 300)]), hexc('#c8a070'), lw=5)
        shape(ctx, poly([(x - 40, y), (x + 40, y), (x, y - 120)]), hexc('#3a3a4a'), lw=3)
    glow(ctx, -150, 2350, 300, hexc('#ffb05a'), 0.7)
    for k in range(5):
        shape(ctx, ellipse(-150 + 20 * math.sin(t * 9 + k), 2330 - k * 18, 30 - k * 5, 30 - k * 4), hexc('#ffb040', 0.9), ink=False)
    # cracks
    cr = smooth((t - 54.9) / 0.6)
    if cr > 0:
        rng = np.random.default_rng(2)
        for b in range(6):
            pts = [(1000, 2100)]
            a = b / 6 * 2 * PI
            for s in range(int(1 + 6 * cr)):
                x, y = pts[-1]
                a += rng.uniform(-0.6, 0.6)
                pts.append((x + math.cos(a) * 160, y + math.sin(a) * 60))
            line(ctx, pts, 8, hexc('#1a2a4a'))
        if cr > 0.6:
            shape(ctx, ellipse(1000, 2100, 260 * cr, 80 * cr), hexc('#2a4a7a'), lw=5)
    # soldiers
    if t < 52.4:
        for k in range(3):
            person(ctx, -700 + k * 300, 2450, 500, SOLD_COAT, SOLD, dict(face=1, armL=60, elbL=-90, armR=60, elbR=-90, look=(0.3, 0.1), mouth='flat'))
    else:
        run = t > 55.3
        for k in range(4):
            if not run:
                x = lerp(-150 + k * 160, 650 + k * 200, smooth((t - 53.2) / 1.6))
            else:
                x = 1100 + k * 180 - (t - 55.3) * 900
            person(ctx, x, 2150 + k * 60, 480, SOLD_COAT, SOLD, dict(face=-1 if run else 1, walk=t * (2.4 if run else 1.2) + k * 0.3, armL=150 if run else 30, armR=150 if run else 30, mouth='o' if run else 'smile', look=(0.3, 0)))
    # snow
    rng = np.random.default_rng(8)
    for k in range(90):
        x = rng.uniform(-1600, 3200) + math.sin(t + k) * 30; y = (rng.uniform(0, 3600) + t * 120) % 3600 - 600
        shape(ctx, ellipse(x, y, 7, 7), hexc('#ffffff', 0.8), ink=False)

ICE = dict(name='ice', bg=ice_bg, mid=ice_mid, p_bg=0.4, anchor=(800, 1400),
           grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.05), bloom=0.55)

# ================= AMS: Amsterdam across the water (payoff) =================
AY = 1350

def ams_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(1.0))
    shape(ctx, ellipse(1350, 300, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1350, 300, 350, hexc('#dfe8ff'), 0.5)
    rng = np.random.default_rng(4)
    for k in range(60):
        shape(ctx, ellipse(rng.uniform(-1600, 3200), rng.uniform(-1500, 1100), 3, 3), hexc('#ffffff', 0.7), ink=False)
    # canal houses
    for i, x in enumerate(range(-1500, 3200, 150)):
        h = 360 + (i * 73) % 180
        col = ['#8a5a4a', '#5a4a6a', '#7a6a5a', '#4a5a6a'][i % 4]
        shape(ctx, poly([(x, AY), (x, AY - h), (x + 40, AY - h - 40), (x + 70, AY - h - 90), (x + 100, AY - h - 40), (x + 140, AY - h), (x + 140, AY)]), hexc(col), lw=4, tex='noise')
        for f in range(3):
            lit = (i * 3 + f) % 4 != 0
            shape(ctx, rect(x + 30, AY - h + 40 + f * 110, 30, 50), hexc('#ffd28a' if lit else '#2a2a4a'), lw=2)
            shape(ctx, rect(x + 80, AY - h + 40 + f * 110, 30, 50), hexc('#ffd28a' if not lit else '#2a2a4a'), lw=2)
    # church tower
    shape(ctx, rect(700, AY - 900, 140, 900), hexc('#6a5a6a'), lw=5, tex='noise')
    shape(ctx, poly([(690, AY - 900), (850, AY - 900), (770, AY - 1150)]), hexc('#3a4a6a'), lw=5)
    glow(ctx, 800, AY - 200, 1400, hexc('#ffc46a'), 0.3)

def ams_mid(ctx, t):
    shape(ctx, rect(-1600, AY, 4800, 2400), hexc('#2a3a6a'), ink=False)
    for k in range(16):
        yy = AY + 10 + k * k * 8
        line(ctx, [(x, yy + 4 * math.sin(x * 0.01 + t * 1.5 + k)) for x in range(-1600, 3200, 60)], 2 + k * 0.2, hexc('#ffd28a', 0.3))
    # French army on the near shore, stopped
    shape(ctx, poly([(-1600, 2500), (3200, 2450), (3200, 3600), (-1600, 3600)]), hexc('#3a4a3a'), lw=5, tex='noise')
    for k in range(10):
        x = -900 + k * 280
        person(ctx, x, 2560 + (k % 2) * 40, 420, SOLD_COAT, SOLD, dict(face=1, look=(0, -0.1), mouth='flat'))
        line(ctx, [(x - 34, 2560 - 250), (x - 50, 2560 - 440)], 5, hexc('#3a2a2a'))
    # the farmer, knee deep, with a lantern
    fx, fy, h = 800, 2000, 520
    person(ctx, fx, fy, h, FARM_COAT, FARM, dict(face=-1, armL=110, elbL=-30, look=(-0.2, 0.1), mouth='smile'))
    shape(ctx, rrect(fx - 220, fy - 330, 50, 70, 8), hexc('#ffe08a'), lw=4)
    glow(ctx, fx - 195, fy - 295, 300, hexc('#ffc46a'), 0.7)
    wade(ctx, fx, fy, h, 0.17, t, '#3a5a9a')

AMSD = dict(name='ams', bg=ams_bg, mid=ams_mid, p_bg=0.4, anchor=(800, 1400),
            grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.05), bloom=0.6)

SHOTS = [
    (POLDER, 0.0, (800, 1350, 0.58), (850, 1350, 0.62), 0),
    (POLDER, 1.85, (850, 1400, 1.1), (850, 1420, 1.2), 0),
    (POLDER, 3.95, (700, 1600, 0.55), (700, 1650, 0.6), 0),
    (POLDER, 5.85, (550, 1850, 1.0), (550, 1830, 1.08), 0),
    (POLDER, 7.75, (-350, 1150, 1.0), (-300, 1150, 1.08), 0),
    (ARMY, 10.35, (1350, 1750, 0.85), (1300, 1720, 0.92), 0),
    (ARMY, 12.65, (500, 1500, 0.6), (550, 1500, 0.66), 0),
    (MAP, 14.6, (900, 1200, 0.62), (850, 1150, 0.68), 0),
    (MAP, 15.35, (1100, 1250, 0.95), (1100, 1200, 1.02), 0),
    (ARMY, 17.45, (750, 1750, 0.78), (750, 1720, 0.84), 0),
    (SECTION, 20.45, (900, 1250, 0.58), (900, 1250, 0.64), 0),
    (SECTION, 22.95, (1500, 1150, 0.85), (1500, 1150, 0.92), 0),
    (SECTION, 25.0, (1000, 1200, 1.0), (950, 1150, 1.08), 0),
    (MAP, 27.25, (900, 1100, 0.7), (900, 1100, 0.76), 0),
    (POLDER, 28.6, (700, 1500, 0.6), (700, 1550, 0.66), 0),
    (POLDER, 30.95, (650, 1850, 0.95), (650, 1840, 1.02), 0),
    (LAKE, 32.95, (700, 1700, 0.62), (700, 1680, 0.68), 0),
    (UNDER, 36.25, (800, 1150, 0.68), (850, 1150, 0.74), 0),
    (LAKE, 38.65, (800, 1850, 0.85), (800, 1830, 0.92), 0),
    (LAKE, 40.55, (700, 1800, 0.62), (750, 1800, 0.68), 0),
    (LAKE, 43.45, (1400, 2050, 1.05), (1400, 2030, 1.12), 0),
    (UNDER, 44.55, (900, 1350, 0.62), (950, 1350, 0.68), 0),
    (LAKE, 47.35, (900, 1850, 0.8), (900, 1850, 0.88), 0),
    (ICE, 49.45, (-300, 2000, 0.8), (-200, 2000, 0.86), 0),
    (ICE, 52.45, (600, 1900, 0.6), (700, 1900, 0.66), 0),
    (ICE, 54.45, (900, 2000, 0.78), (850, 2000, 0.84), 0),
    (AMSD, 57.05, (800, 1500, 0.52), (800, 1550, 0.58), 0),
    (AMSD, 59.7, (780, 1750, 0.9), (780, 1740, 0.98), 0),
]
TRANS = {1: 'whipL', 2: 'dissolve', 4: 'whipL', 5: 'dissolve', 7: 'dissolve', 9: 'dissolve', 10: 'dissolve', 13: 'dissolve', 14: 'dissolve',
         16: 'dissolve', 17: 'whipU', 18: 'whipU', 21: 'whipU', 22: 'whipU', 23: 'dissolve', 26: 'dissolve', 27: 'dissolve'}
SHAKES = [(55.0, 14, 0.4)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, crash, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'crash', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def water(t0, t1, g=0.05, f=900):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        x = lp(noise(t1 - t0), f)[:n]
        place(buf, x * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * tt)), t0, g)
    def splash(t0, g=0.3):
        place(buf, bp(noise(0.6), 300, 3000) * env_ad(int(0.6 * SR), 0.02, 0.98), t0, g); thud(t0, g * 0.5, 70)
    def drum(t0, n, gap=0.5, g=0.14):
        for k in range(n):
            thud(t0 + k * gap, g, 110); clank(t0 + k * gap + gap / 2, g * 0.3, 1300)
    def creak(t0, d=0.6, g=0.05, f=180):
        n = int(d * SR); tt = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * (f + 40 * np.sin(2 * np.pi * 3 * tt)) * tt)) * env_ad(n, 0.1, 0.5)
        place(buf, bp(x, 150, 900), t0, g)
    creak(1.9, 1.4, 0.06)
    water(2.6, 7.7, 0.12, 1500)
    crowd(7.7, 10.3, 0.12, 0.6)
    drum(10.4, 14, 0.5)
    for k in range(4):
        thud(15.5 + k * 0.35, 0.25, 60)
    whoosh(20.4, 0.5, 0.1)
    water(25.0, 27.2, 0.04)
    creak(27.6, 1.0, 0.06)
    water(28.1, 33.0, 0.12, 1500)
    crowd(33.0, 36.2, 0.07, 0.2)
    water(36.2, 49.4, 0.05, 700)
    for k in range(3):
        creak(38.7 + k * 0.4, 0.4, 0.06, 120)
    for k in range(8):
        splash(40.7 + k * 0.4, 0.08)
    thud(43.6, 0.3, 50)
    splash(46.2, 0.15)
    splash(48.6, 0.35)
    whoosh(49.4, 3.0, 0.06)
    crackle(49.6, 52.4, 0.04)
    for k in range(5):
        thud(53.3 + k * 0.3, 0.07, 140)
    snap(55.0, 0.4); crash(55.1, 0.35)
    for k in range(6):
        thud(55.4 + k * 0.18, 0.08, 120)
    water(57.0, 62.2, 0.04, 600)
