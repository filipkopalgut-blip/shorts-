from common import *
from scenes1 import sky, cloud, particles, floor_planks, crowd, bricks

DUR = 60.8
TURN, REVEAL, PAYOFF = 37.0, 43.7, 56.8

PULL = {'tophat': '#2b2a3a', 'bowtie': '#c8323c'}
PULL_COAT = '#2f3a5a'
FORE = {'flatcap': '#5a4a3a', 'beard': 1}
FORE_COAT = '#6a4a3a'
WORK = [('#5a6a8a', {'flatcap': '#3a3a4a'}), ('#7a5a3a', {'cap': '#c8323c'}), ('#4a6a5a', {'flatcap': '#6a5a3a'}), ('#8a6a4a', {})]

G_OLD, G_NEW = 2000, 1760
LIFT_MAX = G_OLD - G_NEW

def lift(t):
    """height the hotel has been raised (world px)"""
    v = lerp(20, 40, smooth((t - 4.4) / 1.4))
    v += 10 * smooth((t - 41.8) / 1.6)
    v += 110 * smooth((t - 51.9) / 1.4)
    v += (LIFT_MAX - 160) * smooth((t - 56.9) / 1.6)
    return v

def sky_for(t):
    if t < 26:
        return [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))], 0.0
    if t < 50:
        return [(0, hexc('#5a4aa0')), (0.55, hexc('#e08aa0')), (1, hexc('#ffc89a'))], 0.5
    return [(0, hexc('#0f1640')), (0.6, hexc('#2a3a8a')), (1, hexc('#5a4a90'))], 1.0

def jackscrew(ctx, x, y_bot, y_top, s, ang, col='#4a4a5a'):
    """iron jackscrew standing on y_bot, pushing y_top. ang = handle angle (rad)"""
    bw = 46 * s
    shape(ctx, rect(x - bw * 0.8, y_bot - 14 * s, bw * 1.6, 14 * s), hexc('#3a3a44'), lw=3 * s)
    body_top = y_bot - (y_bot - y_top) * 0.55
    shape(ctx, poly([(x - bw / 2, y_bot - 14 * s), (x + bw / 2, y_bot - 14 * s), (x + bw * 0.38, body_top), (x - bw * 0.38, body_top)]), hexc(col), lw=3 * s, tex='noise')
    # threaded shaft
    sw = bw * 0.28
    shape(ctx, rect(x - sw, y_top + 12 * s, 2 * sw, body_top - y_top - 12 * s), hexc('#8a8a96'), lw=2.5 * s)
    yy = y_top + 18 * s
    while yy < body_top - 4:
        line(ctx, [(x - sw, yy), (x + sw, yy + 6 * s)], 2 * s, hexc('#3a3a44', 0.8)); yy += 12 * s
    shape(ctx, rect(x - bw * 0.6, y_top, bw * 1.2, 14 * s), hexc('#3a3a44'), lw=3 * s)
    # handle bar through the nut
    hy = body_top - 10 * s
    L = 90 * s
    dx = math.cos(ang) * L
    line(ctx, [(x - dx, hy + math.sin(ang) * 8 * s), (x + dx, hy - math.sin(ang) * 8 * s)], 9 * s, hexc('#2a2a34'))
    return hy, dx

def crib(ctx, x, y_bot, y_top, s, col='#a8743f'):
    """stack of timber blocks filling y_top..y_bot"""
    h = 22 * s
    yy = y_bot; k = 0
    while yy - h > y_top - 0.5:
        w = 110 * s if k % 2 == 0 else 80 * s
        shape(ctx, rect(x - w / 2, yy - h, w, h), hexc(col), lw=2.5 * s, tex='streak', tex_alpha=0.5)
        yy -= h; k += 1
    if yy > y_top + 1:
        shape(ctx, rect(x - 55 * s, y_top, 110 * s, yy - y_top), hexc(col), lw=2.5 * s, tex='streak', tex_alpha=0.5)

# ================= HOTEL exterior =================
HX0, HX1, FH, NFL = 250, 1350, 165, 5

def hotel_bg(ctx, t):
    stops, nt = sky_for(t)
    sky(ctx, -1400, -1600, 3000, 1900, stops)
    if nt < 1:
        for (x, y, s) in ((0, 250, 150), (1400, 120, 180), (700, -100, 120)):
            cloud(ctx, x + t * 10, y, s, hexc('#ffffff' if nt == 0 else '#f4b0c0'), 0.9)
    else:
        glow(ctx, 1300, 200, 380, hexc('#dfe8ff'), 0.35); shape(ctx, ellipse(1300, 200, 70, 70), hexc('#f4f6ff'), ink=False)
        rng = np.random.default_rng(5)
        for k in range(60):
            shape(ctx, ellipse(rng.uniform(-1200, 2800), rng.uniform(-1500, 900), 3, 3), hexc('#ffffff', 0.7), ink=False)
    if nt == 0.5:
        glow(ctx, 1500, 1500, 600, hexc('#ffe3a0'), 0.7)
    # distant city row
    for i, x in enumerate(range(-1300, 3000, 260)):
        h = 300 + (i * 137) % 260
        shape(ctx, rect(x, 1700 - h, 240, h + 200), hexc(['#8a7aa8', '#7a5a7a', '#2a2a5a'][int(nt * 2)]), lw=4, tex='noise', tex_alpha=0.3)

def hotel(ctx, t, lf):
    _, nt = sky_for(t)
    bot = G_OLD - lf
    top = bot - NFL * FH
    bricks(ctx, HX0, top, HX1, bot, '#b5563f', 64, 26, '#6e3a35')
    line(ctx, [(HX0, top), (HX0, bot), (HX1, bot), (HX1, top), (HX0, top)], 6)
    # cornice + sign
    shape(ctx, rect(HX0 - 30, top - 50, HX1 - HX0 + 60, 54), hexc('#e9d9b0'), lw=5, tex='noise')
    shape(ctx, rect(HX0 + 250, top - 140, 600, 90), hexc('#2a2440'), lw=5)
    text(ctx, 'TREMONT HOUSE', (HX0 + HX1) / 2, top - 95, 58, hexc('#ffe08a'), font='DejaVu Serif')
    rng = np.random.default_rng(11)
    for f in range(NFL):
        for i in range(7):
            wx = HX0 + 50 + i * 150
            wy = bot - (f + 1) * FH + 30
            if f == 0 and i == 3:
                continue
            lit = nt >= 1 and rng.random() < 0.6 or nt == 0.5 and rng.random() < 0.25
            shape(ctx, rrect(wx, wy, 80, 110, 8), hexc('#ffd28a' if lit else '#4a5a8a'), lw=4)
            line(ctx, [(wx + 40, wy), (wx + 40, wy + 110)], 3)
            if lit:
                glow(ctx, wx + 40, wy + 55, 110, hexc('#ffc46a'), 0.4)
            r = rng.random()
            if r < 0.28 and f > 0:
                # guest peeking
                ctx.save(); ctx.rectangle(wx, wy, 80, 110); ctx.clip()
                person(ctx, wx + 40, wy + 190, 150, CROWD_COATS[int(r * 30) % len(CROWD_COATS)], None,
                       dict(look=(0, 0.2), mouth='flat'), shadow=False)
                ctx.restore()
    # front door (center ground floor)
    dx = (HX0 + HX1) / 2
    shape(ctx, rect(dx - 90, bot - 260, 180, 260), hexc('#e9d9b0'), lw=5)
    op = smooth((t - 58.5) / 0.7)
    shape(ctx, rect(dx - 65, bot - 230, 130, 230), hexc('#ffd28a') if op > 0 else hexc('#3a2440'), lw=4)
    if op > 0:
        glow(ctx, dx, bot - 110, 260, hexc('#ffc46a'), 0.6 * op)
        person(ctx, dx + 10, bot, 180, '#7a3a5a', {'bonnet': '#f4e0c0'}, dict(look=(0.2, 0.1), mouth='smile', armR=60), shadow=False)
    ww = 130 * (1 - op)
    shape(ctx, rect(dx - 65, bot - 230, ww, 230), hexc('#6b3f25'), lw=4, tex='streak')
    shape(ctx, ellipse(dx - 65 + ww - 18, bot - 115, 7, 7), hexc('#ffd060'), lw=2)

def hotel_mid(ctx, t):
    _, nt = sky_for(t)
    lf = lift(t)
    bot = G_OLD - lf
    # dirt mass and pit
    dirt = '#7a5a3a' if nt < 1 else '#4a3a3a'
    shape(ctx, rect(-1400, G_NEW, 1600, 2000), hexc(dirt), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(1400, G_NEW, 1600, 2000), hexc(dirt), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(200, G_OLD, 1200, 2000), hexc(dirt), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(200, G_NEW, 1200, G_OLD - G_NEW), hexc('#3a2a2a'), ink=False)
    hotel(ctx, t, lf)
    # jackscrews + cribbing under the hotel
    for i in range(9):
        x = HX0 + 40 + i * 127
        if i % 2 == 0:
            crib(ctx, x, G_OLD, bot, 0.8)
        else:
            jackscrew(ctx, x, G_OLD, bot, 0.55, t * 0.3 + i)
    # new street surface (cobbles) on both sides
    for (x0, x1) in ((-1400, 200), (1400, 3000)):
        shape(ctx, rect(x0, G_NEW - 24, x1 - x0, 30), hexc('#8a8090'), lw=4, tex='noise')
    # plank sidewalk bridging when the hotel arrives
    br = smooth((t - 58.0) / 0.6)
    if br > 0:
        shape(ctx, rect(200, G_NEW - 24, 1200 * br, 26), hexc('#a8743f'), lw=4, tex='streak')
    # lamps
    for lx in (-150, 1750):
        line(ctx, [(lx, G_NEW - 24), (lx, G_NEW - 520)], 12, hexc('#2a2a3a'))
        shape(ctx, rect(lx - 30, G_NEW - 580, 60, 70), hexc('#ffe08a' if nt > 0.4 else '#d8d8c8'), lw=4)
        if nt > 0.4:
            glow(ctx, lx, G_NEW - 545, 320, hexc('#ffc46a'), 0.6 * nt)
    # workers in the pit (front)
    if t < 51 or t > 59.5:
        pass
    for i in range(4):
        coat, acc = WORK[i % 4]
        x = HX0 + 167 + i * 254
        ph = math.sin(t * 3 + i)
        person(ctx, x + 40, G_OLD + 30, 190, coat, acc, dict(face=-1 if i % 2 else 1, armR=95 + 10 * ph, armL=80, elbR=-30, look=(0, 0.2)))
    # crowd on the new street
    if t < 10:
        mood = 'laugh' if t > 7.4 else 'murmur'
    elif t < 50:
        mood = 'murmur'
    else:
        mood = 'cheer'
    cheer = smooth((t - 59.0) / 0.6)
    crowd(ctx, 31, [(G_NEW, 300, 5, -700, 120), (G_NEW, 300, 5, 1480, 2300)], t, mood, 0.4, cheer, bob=0.5)
    crowd(ctx, 32, [(G_NEW + 260, 380, 3, -800, 100), (G_NEW + 260, 380, 3, 1550, 2400)], t, mood, 0.3, cheer, bob=0.5)
    # Pullman at the pit edge
    if 27 < t < 31:
        person(ctx, 1500, G_NEW, 430, PULL_COAT, PULL, dict(face=-1, armL=95, elbL=-60, armR=20, look=(-0.3, 0), mouth='smile'))
        shape(ctx, rect(1300, G_NEW - 290, 120, 85), hexc('#dfe8f4'), lw=4)
        for k in range(4):
            line(ctx, [(1312, G_NEW - 275 + k * 18), (1405, G_NEW - 275 + k * 18)], 3, hexc('#3a5a9a'))
    # rise gauge
    if 41.4 < t < 43.8:
        gx = HX1 + 30
        shape(ctx, rect(gx, bot - 300, 40, 300), hexc('#f4ead2'), lw=4)
        for k in range(12):
            line(ctx, [(gx, bot - 300 + k * 25), (gx + (24 if k % 4 else 40), bot - 300 + k * 25)], 3)
        line(ctx, [(gx - 40, G_OLD - 40 - 160), (gx + 80, G_OLD - 40 - 160)], 6, hexc('#c8323c'))
    particles(ctx, 3, 30, (-400, 800, 2000, 2200), t, size=3, a=0.25)

HOTEL = dict(name='hotel', bg=hotel_bg, mid=hotel_mid, p_bg=0.5, anchor=(800, 1400),
             grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.86, 0.82, 0.84), sat=1.2), bloom=0.4)

# ================= UNDER: basement with rows of jackscrews =================
def turn_ang(t, i):
    a = 0.4 + i * 0.7
    a += (PI / 2) * smooth((t - 38.4) / 1.1)
    a += (PI / 2) * smooth((t - 40.0) / 0.9)
    return a

def under_bg(ctx, t):
    shape(ctx, rect(-1400, -600, 4400, 4000), hexc('#3a2a3a'), ink=False)
    bricks(ctx, -1400, 300, 3000, 1500, '#6a3a3a', 80, 32, '#2a1a24')
    for lx in (100, 800, 1500):
        line(ctx, [(lx, 900), (lx, 1060)], 4)
        shape(ctx, rrect(lx - 30, 1060, 60, 80, 10), hexc('#ffd28a'), lw=4)
        glow(ctx, lx, 1100, 520, hexc('#ffb05a'), 0.55)

def under_mid(ctx, t):
    up = 12 * smooth((t - 38.4) / 1.1) + 12 * smooth((t - 40.0) / 0.9)
    base_up = 26 * smooth((t - 50.5) / 0.7)
    # floor
    shape(ctx, poly([(-1400, 1480), (3000, 1480), (3000, 3500), (-1400, 3500)]), hexc('#5a4040'), ink=False, tex='noise', tex_alpha=0.5)
    # ceiling = underside of hotel (beams)
    ceil = 1000 - up
    shape(ctx, rect(-1400, -600, 4400, ceil + 600), hexc('#5a3a2a'), lw=5, tex='streak', tex_alpha=0.5)
    for x in range(-1400, 3000, 180):
        shape(ctx, rect(x, ceil - 50, 90, 50), hexc('#6b4a2a'), lw=3)
    rows = ((1520, 0.55, 10, -500, 2100), (1680, 0.75, 7, -300, 1900), (1900, 1.0, 5, -150, 1750))
    for ri, (yf, s, n, x0, x1) in enumerate(rows):
        top = ceil + (yf - 1480) * 0.25
        xs = np.linspace(x0, x1, n)
        for i, x in enumerate(xs):
            if i % 2 == 1 and ri < 2 or ri == 2 and i in (1, 3):
                # cribbing stack, grows while new timbers slide in
                g = smooth((t - 48.6 - i * 0.15) / 0.6)
                crib(ctx, x, yf, top + (1 - g) * 40 * s, s)
                continue
            bu = base_up * s
            if bu > 0:
                crib(ctx, x, yf, yf - bu, s)
            hy, dx = jackscrew(ctx, x, yf - bu, top, s * 1.15, turn_ang(t, i + ri))
            coat, acc = WORK[(i + ri) % 4]
            if not (t < 3.2 and ri == 2):
                tt = smooth((t - 38.4) / 1.1) - smooth((t - 39.5) / 0.6) + smooth((t - 40.0) / 0.9) - smooth((t - 40.9) / 0.5)
                person(ctx, x + 150 * s, yf + 10, 430 * s, coat, acc,
                       dict(face=-1, armL=lerp(80, 120, tt), elbL=-20, armR=40, look=(-0.3, 0.35 if t < 37 else 0.1), mouth='o' if 37.0 < t < 38 else 'flat', lean=-0.1))
    # crawler in the hook
    if t < 3.3:
        cx_ = 1900 - (t - 1.8) * 320
        person(ctx, cx_, 2050, 300, '#5a6a8a', {'flatcap': '#3a3a4a'}, dict(face=-1, lean=-1.15, armL=170, armR=150, walk=t * 2, look=(-0.5, 0)))
        person(ctx, cx_ + 420, 2080, 300, '#7a5a3a', {'cap': '#c8323c'}, dict(face=-1, lean=-1.15, armL=150, armR=170, walk=t * 2 + 0.5, look=(-0.5, 0)))
    # man sliding a timber
    if 47.4 < t < 50.4:
        u = smooth((t - 47.6) / 2.2)
        mx = lerp(2300, 1200, u)
        shape(ctx, rect(mx - 260, 1800, 280, 34), hexc('#a8743f'), lw=4, tex='streak')
        person(ctx, mx + 60, 2010, 430, '#4a6a5a', {'flatcap': '#6a5a3a'}, dict(face=-1, armL=60, elbL=-70, armR=50, elbR=-60, lean=-0.25, walk=t * 1.5, look=(-0.2, 0.3)))
    particles(ctx, 9, 50, (-400, 400, 2000, 2000), t, col=(1, 0.8, 0.5), size=3, drift=(3, 4), a=0.35)

UNDER = dict(name='under', bg=under_bg, mid=under_mid, p_bg=0.7, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.04, 0.12), gain=(1.08, 0.98, 0.9), sat=1.1), bloom=0.55)

# ================= WHISTLE: foreman close =================
def whistle_mid(ctx, t):
    shape(ctx, rect(-1400, 1480, 4400, 2000), hexc('#5a4040'), ink=False, tex='noise')
    person(ctx, 800, 2100, 1150, FORE_COAT, FORE, dict(face=1, armR=165, elbR=-140, armL=15, look=(0.2, 0), mouth='o'))
    # whistle near mouth
    hx, hy = 960, 1220
    shape(ctx, rrect(hx, hy - 22, 110, 44, 16), hexc('#d8c060'), lw=5)
    shape(ctx, ellipse(hx + 110, hy, 30, 30), hexc('#d8c060'), lw=5)
    if t > 37.15:
        for k in range(3):
            r = 80 + k * 70 + ((t * 300) % 70)
            ctx.new_path(); ctx.arc(hx + 150, hy, r, -0.7, 0.7)
            ctx.set_source_rgba(1, 1, 0.9, 0.85 - k * 0.2); ctx.set_line_width(12); ctx.stroke()

WHISTLE = dict(name='whistle', bg=under_bg, mid=whistle_mid, p_bg=0.6, anchor=(800, 1300),
               grade=dict(lift=(0.07, 0.04, 0.12), gain=(1.08, 0.98, 0.9), sat=1.1), bloom=0.55)

# ================= INTERIOR: guests carry on =================
def interior_bg(ctx, t):
    night = t > 50
    shape(ctx, rect(-1400, -600, 4400, 4000), hexc('#7a4a5a' if night else '#8a5a6a'), ink=False, tex='streak', tex_alpha=0.35, tex_sx=1.5)
    for x in range(-1400, 3000, 120):
        line(ctx, [(x, -600), (x, 1600)], 6, hexc('#a06a7a', 0.5))
    # window
    shape(ctx, rrect(1150, 300, 420, 620, 20), hexc('#1e2a6a' if night else '#9cc8ea'), lw=8)
    if night:
        shape(ctx, ellipse(1450, 420, 40, 40), hexc('#f4f6ff'), ink=False)
    line(ctx, [(1360, 300), (1360, 920)], 8); line(ctx, [(1150, 610), (1570, 610)], 8)
    shape(ctx, rect(-1400, 1500, 4400, 30), hexc('#5a3020'), lw=4)

def interior_mid(ctx, t):
    night = t > 50
    floor_planks(ctx, 1530, 3400, 800, 1100, -1400, 3000, col='#a8743f')
    # chandelier
    line(ctx, [(500, -600), (500, 380)], 5)
    shape(ctx, ellipse(500, 400, 120, 26), hexc('#d8b040'), lw=4)
    for k in range(5):
        shape(ctx, ellipse(400 + k * 50, 365, 9, 18), hexc('#fff0c0'), lw=2)
    glow(ctx, 500, 380, 700, hexc('#ffc46a'), 0.6 if night else 0.35)
    # table + guests
    shape(ctx, rect(80, 1420, 900, 40), hexc('#f4ead2'), lw=5)
    shape(ctx, poly([(80, 1460), (980, 1460), (960, 1620), (100, 1620)]), hexc('#f4ead2'), lw=5)
    guests = ((180, '#2f4a5a', {'tophat': '#2b2a3a', 'beard': 1}), (520, '#7a3a5a', {'bonnet': '#f4e0c0'}), (860, '#3a5a3a', {'bowler': '#2b2a3a', 'specs': 1}))
    for i, (x, coat, acc) in enumerate(guests):
        ch = math.sin(t * 5 + i * 2)
        person(ctx, x, 1700, 560, coat, acc, dict(face=1 if i == 0 else -1, armR=100 + 25 * ch, elbR=-70, armL=40, mouth='smile' if ch > 0.3 else 'flat', look=(0.1, 0.1)))
    # teacups (ripple while lifting)
    rip = 1 if (4.4 < t < 7.4 or 51.9 < t < 53.4) else 0
    for x in (330, 700):
        shape(ctx, poly([(x - 34, 1380), (x + 34, 1380), (x + 24, 1420), (x - 24, 1420)]), hexc('#ffffff'), lw=3)
        shape(ctx, ellipse(x, 1380, 34, 8), hexc('#8a5a3a'), lw=2)
        if rip:
            ctx.new_path(); ctx.save(); ctx.translate(x, 1380); ctx.scale(1, 0.24)
            ctx.arc(0, 0, 12 + (t * 40) % 20, 0, 2 * PI); ctx.restore()
            ctx.set_source_rgba(1, 1, 1, 0.8); ctx.set_line_width(2); ctx.stroke()
    # bed with sleeper (right)
    shape(ctx, rect(1250, 1380, 650, 220), hexc('#f4ead2'), lw=5)
    shape(ctx, rect(1250, 1300, 40, 380), hexc('#6b3f25'), lw=4)
    shape(ctx, rect(1880, 1240, 40, 440), hexc('#6b3f25'), lw=4)
    shape(ctx, ellipse(1780, 1360, 90, 50), hexc('#ffffff'), lw=4)
    shape(ctx, ellipse(1770, 1310, 70, 60), WHITE, lw=5)
    line(ctx, [(1745, 1305), (1765, 1305)], 4); line(ctx, [(1780, 1305), (1800, 1305)], 4)
    shape(ctx, rect(1260, 1360, 470, 140), hexc('#6a8ac8'), lw=4, tex='noise')
    if t > 54:
        for k in range(3):
            a = ((t * 0.6 + k / 3) % 1)
            text(ctx, 'z', 1720 - a * 120 + k * 10, 1200 - a * 260, 40 + 40 * a, hexc('#ffffff', 1 - a), font='DejaVu Sans')

INTERIOR = dict(name='interior', bg=interior_bg, mid=interior_mid, p_bg=0.85, anchor=(800, 1300),
                grade=dict(lift=(0.08, 0.04, 0.12), gain=(0.95, 0.88, 0.82), sat=1.1), bloom=0.5)

# ================= SWAMP: city at lake level =================
def swamp_bg(ctx, t):
    sky(ctx, -1400, -1600, 3000, 1500, [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))])
    for (x, y, s) in ((100, 400, 160), (1300, 250, 170)):
        cloud(ctx, x + t * 10, y, s, hexc('#ffffff'), 0.95)

def swamp_mid(ctx, t):
    wl = 1500
    # lake (left)
    shape(ctx, rect(-1400, wl, 1800, 2000), hexc('#3a7aaa'), ink=False)
    for k in range(10):
        yy = wl + 20 + k * k * 8
        line(ctx, [(x, yy + 4 * math.sin(x * 0.02 + t * 2 + k)) for x in range(-1400, 420, 40)], 2 + k * 0.2, hexc('#ffffff', 0.25))
    # land (right) barely above water, water table beneath
    shape(ctx, rect(400, wl - 8, 2600, 2000), hexc('#7a6a3a'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(400, wl + 40, 2600, 2000), hexc('#3a6a8a', 0.8), ink=False)
    for k in range(8):
        line(ctx, [(x, wl + 60 + k * 50 + 6 * math.sin(x * 0.02 + t + k)) for x in range(400, 3000, 50)], 2, hexc('#9ac8ff', 0.3))
    # reeds
    for k in range(30):
        x = 420 + k * 70
        line(ctx, [(x, wl), (x + 10 * math.sin(t + k), wl - 60 - (k * 37) % 60)], 4, hexc('#4a6a3a'))
    # little houses
    for i, x in enumerate((700, 1050, 1400, 1750)):
        shape(ctx, rect(x, wl - 220, 220, 214), hexc(['#c8a070', '#b5563f', '#a8b0c0', '#c8a070'][i]), lw=5, tex='noise')
        shape(ctx, poly([(x - 20, wl - 220), (x + 110, wl - 320), (x + 240, wl - 220)]), hexc('#5a3a5a'), lw=5)
        shape(ctx, rect(x + 80, wl - 110, 60, 104), hexc('#4a3a6a'), lw=4)
    # level line
    g = smooth((t - 11.6) / 0.6)
    if g > 0:
        ctx.save(); ctx.set_dash([30, 18]); line(ctx, [(-1400, wl - 4), (-1400 + 4400 * g, wl - 4)], 8, hexc('#ffe08a')); ctx.restore()
        text(ctx, 'LAKE LEVEL', 0, wl - 70, 60, hexc('#ffe08a', g), ink=INK, inkw=6)

SWAMP = dict(name='swamp', bg=swamp_bg, mid=swamp_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.05, 0.14), gain=(0.86, 0.84, 0.86), sat=1.2), bloom=0.35)

# ================= MUD: streets of mud =================
def mud_bg(ctx, t):
    sky(ctx, -1400, -1600, 3000, 1500, [(0, hexc('#6a7a9a')), (1, hexc('#c8ccd8'))])
    for (x, y, s) in ((0, 300, 200), (1200, 200, 220), (600, 600, 150)):
        cloud(ctx, x + t * 6, y, s, hexc('#9aa4b8'), 0.95)
    for i, x in enumerate(range(-1300, 3000, 330)):
        h = 520 + (i * 97) % 200
        shape(ctx, rect(x, 1500 - h, 310, h), hexc(['#a08060', '#8a6a5a', '#b09070'][i % 3]), lw=5, tex='streak', tex_alpha=0.5)
        shape(ctx, rect(x + 110, 1500 - 200, 90, 200), hexc('#4a3a4a'), lw=4)
        shape(ctx, rect(x + 40, 1500 - h + 60, 90, 110), hexc('#4a5a8a'), lw=4)

def mud_mid(ctx, t):
    y0 = 1500
    shape(ctx, rect(-1400, y0, 4400, 2200), hexc('#6a4a2a'), lw=5, tex='noise', tex_alpha=0.6)
    for k in range(14):
        yy = y0 + 30 + k * k * 9
        line(ctx, [(x, yy + 5 * math.sin(x * 0.015 + k * 2)) for x in range(-1400, 3000, 50)], 3, hexc('#3a2a1a', 0.4))
    # sunk cart
    cx, cy = 400, 1900
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12)
    shape(ctx, rect(-300, -260, 600, 160), hexc('#a8743f'), lw=5, tex='streak')
    for wx in (-200, 200):
        shape(ctx, ellipse(wx, -60, 120, 120), hexc('#6b3f25'), lw=6)
        for a in range(6):
            line(ctx, [(wx, -60), (wx + 110 * math.cos(a + 0.3), -60 + 110 * math.sin(a + 0.3))], 5)
    ctx.restore()
    shape(ctx, rect(-1400, 1880, 4400, 900), hexc('#6a4a2a'), ink=False, tex='noise', tex_alpha=0.6)
    line(ctx, [(x, 1880 + 6 * math.sin(x * 0.02 + t)) for x in range(-1400, 3000, 40)], 5, hexc('#3a2a1a'))
    # man stuck in mud
    person(ctx, 1150, 2020, 560, '#3a5a6a', {'bowler': '#2b2a3a'}, dict(face=-1, armL=150, elbL=-30, armR=120, mouth='o', look=(-0.2, -0.1), lean=0.1 * math.sin(t * 3)))
    shape(ctx, rect(700, 1900, 900, 400), hexc('#6a4a2a'), ink=False, tex='noise', tex_alpha=0.6)
    line(ctx, [(x, 1900 + 8 * math.sin(x * 0.03 + t * 2)) for x in range(700, 1600, 30)], 5, hexc('#3a2a1a'))
    # sick man (right)
    sick = smooth((t - 16.2) / 0.5)
    person(ctx, 1800, 1840, 520, '#5a7a4a', {'flatcap': '#4a4a3a'}, dict(face=-1, armL=60, elbL=-90, armR=20, mouth='o', look=(-0.1, 0.3), lean=0.12))
    if sick > 0:
        shape(ctx, ellipse(1795, 1840 - 520 * 0.82, 120, 110), hexc('#8ac860', 0.45 * sick), ink=False)
    # flies
    for k in range(10):
        a = t * 3 + k
        shape(ctx, ellipse(1500 + 300 * math.sin(a * 1.3) + k * 20, 1650 + 120 * math.cos(a * 1.7), 6, 6), INK, ink=False)
    # rain
    rng = np.random.default_rng(4)
    for k in range(90):
        x = rng.uniform(-1400, 3000); y = (rng.uniform(0, 3000) + t * 1400) % 3000 - 400
        line(ctx, [(x, y), (x - 10, y + 60)], 3, hexc('#dfe8ff', 0.5))

MUD = dict(name='mud', bg=mud_bg, mid=mud_mid, p_bg=0.5, anchor=(800, 1300),
           grade=dict(lift=(0.07, 0.06, 0.12), gain=(0.95, 0.92, 0.92), sat=1.25), bloom=0.3)

# ================= SEWER: cross-section, pipe + raised street =================
OL, NL = 1900, 1480

def sewer_bg(ctx, t):
    sky(ctx, -1400, -1600, 3000, 2100, [(0, hexc('#4a7ac0')), (0.7, hexc('#a8c8e0')), (1, hexc('#f0e0c8'))])
    for (x, y, s) in ((1300, 350, 160), (300, 150, 130)):
        cloud(ctx, x + t * 8, y, s, hexc('#ffffff'), 0.9)

def sewer_mid(ctx, t):
    # building (left) cut open on ground floor
    bx0, bx1 = -700, 600
    bricks(ctx, bx0, 600, bx1, OL, '#b5563f', 64, 26, '#6e3a35')
    shape(ctx, rect(bx0 - 20, 560, bx1 - bx0 + 40, 50), hexc('#5a3a5a'), lw=5)
    for f in range(3):
        for i in range(3):
            shape(ctx, rrect(bx0 + 120 + i * 400, 700 + f * 250, 100, 140, 8), hexc('#4a5a8a'), lw=4)
    # ground floor room cut-away
    shape(ctx, rect(bx0 + 60, OL - 330, bx1 - bx0 - 80, 330), hexc('#d8b890'), lw=5, tex='streak', tex_alpha=0.4)
    line(ctx, [(bx0, 600), (bx0, OL), (bx1, OL), (bx1, 600)], 6)
    # old street + ground
    shape(ctx, rect(-1400, OL, 4400, 2000), hexc('#5a4030'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(bx1, OL - 18, 2400, 20), hexc('#8a8090'), lw=4)
    # pipe drops in
    pd = smooth((t - 19.2) / 0.7)
    px, pr = 1300, 120
    py = lerp(OL - pr - 900, OL - pr, pd)
    # dirt fill rises
    fill = smooth((t - 21.2) / 2.2)
    fy = lerp(OL, NL, fill)
    if fill > 0:
        shape(ctx, rect(bx1, fy, 2400, OL - fy + 2), hexc('#8a6a3a'), lw=5, tex='noise', tex_alpha=0.6)
    shape(ctx, ellipse(px, py, pr, pr), hexc('#9a9aa8'), lw=6, tex='noise')
    shape(ctx, ellipse(px, py, pr * 0.75, pr * 0.75), hexc('#2a2030'), lw=4)
    if fill > 0.95:
        shape(ctx, rect(bx1, NL - 26, 2400, 30), hexc('#8a8090'), lw=4, tex='noise')
        for k in range(3):
            x = 900 + k * 380 + (t - 23.5) * 40
            person(ctx, x, NL - 22, 330, CROWD_COATS[k + 2], CROWD_ACC[k + 1], dict(walk=t * 1.3 + k, face=1))
    # height arrow
    if 22.0 < t < 24.2:
        a = smooth((t - 22.2) / 0.4)
        line(ctx, [(2000, OL - 20), (2000, NL + 20)], 10, hexc('#ffe08a', a))
        shape(ctx, poly([(1970, NL + 40), (2030, NL + 40), (2000, NL - 10)]), hexc('#ffe08a', a), lw=3)
    # door in building wall + resident
    dop = smooth((t - 26.0) / 0.5)
    person(ctx, 380, OL, 300, '#7a3a5a', {'bonnet': '#f4e0c0'}, dict(face=1, armR=lerp(20, 80, dop), mouth='o' if t > 26.6 else 'flat', look=(0.4, 0)))
    shape(ctx, rect(bx1 - 10, OL - 280, 20, 280), hexc('#3a2440'), lw=3)
    ctx.save(); ctx.translate(bx1, OL - 280)
    shape(ctx, rect(-130 * dop - 8, 0, max(16, 130 * dop), 280), hexc('#6b3f25'), lw=4, tex='streak')
    ctx.restore()
    # dirt wall visible through the open door
    if dop > 0 and fill > 0.95:
        shape(ctx, rect(bx1 - 4, OL - 280, 10, 280), hexc('#8a6a3a'), ink=False)

SEWER = dict(name='sewer', bg=sewer_bg, mid=sewer_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.05, 0.14), gain=(0.86, 0.84, 0.86), sat=1.2), bloom=0.35)

# ================= DIAG: blueprint, even vs uneven lift =================
def diag_bg(ctx, t):
    shape(ctx, rect(-1400, -800, 4400, 4400), hexc('#1e3a6a'), ink=False, tex='noise', tex_alpha=0.5)
    for x in range(-1400, 3000, 120):
        line(ctx, [(x, -800), (x, 3400)], 2, hexc('#9ab8ff', 0.25))
    for y in range(-800, 3400, 120):
        line(ctx, [(-1400, y), (3000, y)], 2, hexc('#9ab8ff', 0.25))
    glow(ctx, 800, 1300, 1000, hexc('#ffc46a'), 0.15)

def diag_mid(ctx, t):
    gy = 1800
    even = 40 * smooth((t - 43.9) / 0.9)
    tilt = 0.07 * smooth((t - 45.5) / 1.0)
    x0, x1 = 350, 1250
    ctx.save()
    ctx.translate(x0, gy - 120 - even); ctx.rotate(-tilt)
    shape(ctx, rect(0, -700, x1 - x0, 700), hexc('#ffffff', 0.08), lw=7, ink=False)
    ctx.new_path(); ctx.rectangle(0, -700, x1 - x0, 700); ctx.set_source_rgba(1, 1, 1, 0.95); ctx.set_line_width(7); ctx.stroke()
    for f in range(4):
        for i in range(5):
            ctx.new_path(); ctx.rectangle(50 + i * 170, -650 + f * 170, 90, 110); ctx.set_source_rgba(1, 1, 1, 0.7); ctx.set_line_width(4); ctx.stroke()
    cr = smooth((t - 46.4) / 0.5)
    if cr > 0:
        pts = [(140, 0), (190, -90), (150, -170), (230, -260), (200, -350), (280, -450), (250, -560)]
        n = max(2, int(len(pts) * cr))
        line(ctx, pts[:n], 10, hexc('#ff5a5a'))
    ctx.restore()
    # jacks
    for i, x in enumerate((400, 1200)):
        h = 120 + even + (tilt / 0.07) * (0 if i == 0 else 63)
        line(ctx, [(x, gy), (x, gy - h)], 18, hexc('#ffe08a'))
        shape(ctx, poly([(x - 40, gy - h + 50), (x + 40, gy - h + 50), (x, gy - h - 10)]), hexc('#ffe08a'), ink=False)
    line(ctx, [(200, gy), (1400, gy)], 6, hexc('#ffffff', 0.9))
    ok = smooth((t - 44.3) / 0.3) * (1 - smooth((t - 45.3) / 0.3))
    if ok > 0:
        text(ctx, 'EVEN', 800, 1950, 90, hexc('#8aff9a', ok), font='DejaVu Sans', ink=INK, inkw=6)
    if t > 46.5:
        text(ctx, 'CRACK', 800, 1950, 90, hexc('#ff5a5a'), font='DejaVu Sans', ink=INK, inkw=6)

DIAG = dict(name='diag', bg=diag_bg, mid=diag_mid, p_bg=0.7, anchor=(800, 1300),
            grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.0), bloom=0.5)

SHOTS = [
    (HOTEL, 0.0, (800, 1350, 0.58), (800, 1400, 0.64), 0),
    (UNDER, 1.85, (1200, 1650, 0.8), (1000, 1600, 0.88), 0),
    (HOTEL, 3.15, (800, 1700, 0.85), (800, 1680, 0.92), 0),
    (INTERIOR, 5.85, (550, 1300, 0.85), (550, 1280, 0.95), 0),
    (HOTEL, 7.45, (1850, 1550, 1.0), (1900, 1520, 1.1), 0),
    (SWAMP, 9.85, (500, 1300, 0.62), (600, 1300, 0.68), 0),
    (SWAMP, 11.65, (200, 1450, 0.95), (300, 1440, 1.02), 0),
    (MUD, 13.25, (800, 1500, 0.72), (800, 1480, 0.8), 0),
    (MUD, 14.85, (600, 1650, 1.1), (650, 1640, 1.18), 0),
    (MUD, 16.55, (1750, 1500, 1.35), (1760, 1480, 1.45), 0),
    (SEWER, 18.05, (1250, 1300, 0.62), (1250, 1300, 0.66), 0),
    (SEWER, 21.25, (1400, 1450, 0.8), (1400, 1420, 0.86), 0),
    (SEWER, 24.05, (500, 1500, 0.7), (450, 1500, 0.76), 0),
    (SEWER, 25.95, (500, 1720, 1.4), (520, 1720, 1.5), 0),
    (HOTEL, 27.95, (1450, 1500, 1.0), (1420, 1480, 1.08), 0),
    (UNDER, 30.75, (800, 1400, 0.62), (800, 1420, 0.68), 0),
    (UNDER, 33.15, (550, 1500, 1.1), (580, 1480, 1.2), 0),
    (UNDER, 34.85, (800, 1650, 1.35), (790, 1640, 1.45), 5),
    (WHISTLE, 36.95, (800, 1250, 0.9), (800, 1220, 1.0), 0),
    (UNDER, 37.95, (800, 1450, 0.66), (800, 1450, 0.7), 0),
    (UNDER, 39.95, (650, 1500, 1.25), (650, 1490, 1.32), 0),
    (HOTEL, 41.55, (1150, 1600, 0.95), (1150, 1600, 1.02), 0),
    (DIAG, 43.65, (800, 1400, 0.85), (800, 1400, 0.9), 0),
    (DIAG, 45.1, (800, 1350, 1.0), (750, 1300, 1.1), 0),
    (UNDER, 47.55, (1300, 1550, 0.85), (1100, 1550, 0.9), 0),
    (UNDER, 50.35, (650, 1600, 1.15), (650, 1580, 1.22), 0),
    (HOTEL, 51.75, (800, 1350, 0.62), (800, 1350, 0.66), 0),
    (INTERIOR, 53.35, (550, 1300, 0.8), (600, 1300, 0.88), 0),
    (INTERIOR, 54.95, (1600, 1350, 1.2), (1620, 1340, 1.3), 0),
    (HOTEL, 56.75, (800, 1400, 0.6), (800, 1450, 0.68), 0),
    (HOTEL, 58.55, (800, 1650, 1.0), (800, 1640, 1.1), 0),
]
TRANS = {1: 'whipL', 3: 'dissolve', 5: 'dissolve', 7: 'dissolve', 10: 'dissolve', 14: 'dissolve', 15: 'whipU', 18: 'whipL', 19: 'whipL',
         21: 'dissolve', 22: 'dissolve', 24: 'dissolve', 26: 'dissolve', 27: 'dissolve', 29: 'dissolve'}
SHAKES = [(38.45, 10, 0.3), (40.05, 10, 0.3)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def creak(t0, d=0.6, g=0.05, f=180):
        n = int(d * SR); tt = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * (f + 40 * np.sin(2 * np.pi * 3 * tt)) * tt)) * env_ad(n, 0.1, 0.5)
        place(buf, bp(x, 150, 900), t0, g)
    def whistle(t0, d=0.9, g=0.12):
        n = int(d * SR); tt = np.arange(n) / SR
        f = 2600 + 60 * np.sin(2 * np.pi * 28 * tt)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.03, 0.97)
        place(buf, x + 0.2 * bp(noise(d), 2000, 3500)[:n], t0, g)
    def squelch(t0, g=0.25):
        place(buf, lp(noise(0.25), 400) * env_ad(int(0.25 * SR), 0.05, 0.95), t0, g); thud(t0, g * 0.6, 60)
    def rain(t0, t1, g=0.03):
        place(buf, bp(noise(t1 - t0), 2000, 7000), t0, g)
    crowd(0.0, 7.4, 0.05)
    crowd(7.4, 9.8, 0.12, 0.6)
    for k in range(6):
        thud(2.0 + k * 0.22, 0.12, 90)   # crawling
    creak(4.6, 0.9, 0.05)
    rain(13.25, 18.0, 0.04)
    for t0 in (13.6, 14.4, 15.3, 16.0):
        squelch(t0, 0.2)
    whoosh(19.2, 0.6, 0.15); thud(19.9, 0.7, 50)
    for k in range(10):
        thud(21.3 + k * 0.22, 0.12, 70)   # dirt shovelled
    creak(26.0, 0.5, 0.05, 260); thud(26.6, 0.4, 80)
    for k in range(10):
        clank(31.9 + k * 0.18, 0.06, 500 + 60 * (k % 3))
    whistle(37.2, 0.9)
    for burst in (38.45, 40.05):
        for k in range(14):
            clank(burst + 0.012 * k, 0.05, 380 + 40 * (k % 5))
        creak(burst + 0.2, 0.9, 0.06, 120)
    creak(41.8, 1.4, 0.06, 140)
    crackle(46.4, 47.4, 0.08); snap(46.5, 0.35)
    for t0 in (47.8, 49.2):
        whoosh(t0, 1.0, 0.08)
    for k in range(4):
        thud(50.5 + k * 0.2, 0.2, 110)
    for k in range(6):
        creak(52.0 + k * 0.22, 0.3, 0.04, 150)
    clank(54.2, 0.05, 1800); clank(55.2, 0.04, 2100)   # teacups
    creak(56.9, 1.6, 0.05, 120)
    creak(58.6, 0.6, 0.06, 300)
    crowd(59.0, 60.8, 0.12, 0.9)
