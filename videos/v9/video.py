from common import *
from scenes1 import particles, bricks
from scenes3 import *

DUR = 60.4
TURN, REVEAL, PAYOFF = 25.2, 42.0, 56.9

BY_COAT = '#2a4a8a'
BY = {'tophat': 1, 'buttons': 1}
DEAN = ('#1a1a26', {'specs': 1, 'beard': '#d8d8d8'})
FELLOWS = [('#26262e', {'tophat': 1, 'mustache': '#6a6a6a'}), ('#2a2030', {'bowler': '#1a1a22', 'specs': 1}), ('#202a30', {'wig': 1})]
STUD = [('#2a2a32', {'cap': '#1a1a22'}), ('#7a2a34', {'bowler': '#3a2a24'}), ('#2a2a32', {'flatcap': 1}), ('#3a5a3a', {'cap': '#1a1a22'})]

def phase(t):
    if t < 25.2:
        return 0.0
    if t < 42.0:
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
    elif p == 0.5:
        glow(ctx, 1250, 900, 800, hexc('#ffb070'), 0.7)
        for (x, y, s) in ((-100, 250, 140), (900, 100, 160)):
            cloud2(ctx, x + t * 6, y, s, tint='#ffc8b8', shade='#b878a8')
    else:
        rng = np.random.default_rng(5)
        for k in range(80):
            x, y = rng.uniform(-1500, 3100), rng.uniform(-1400, 900)
            shape(ctx, ellipse(x, y, 4, 4), hexc('#ffffff', 0.4 + 0.5 * abs(math.sin(t * 2 + k))), ink=False)
        shape(ctx, ellipse(1350, 150, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1350, 150, 350, hexc('#dfe8ff'), 0.5)

# ---------- animals ----------
def bear(ctx, x, y, s=1.0, f=1, t=0.0, walk=0.0, sit=False, mouth='smile', cap=False):
    """brown bear, feet at y"""
    fur, dark, snout = hexc('#8a5a34'), hexc('#5a3a20'), hexc('#d8b088')
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s)
    if not sit:
        for k, lx in enumerate((-170, -90, 90, 170)):
            sw = 30 * math.sin(walk * 8 + k * PI / 2) if walk else 0
            shape(ctx, rrect(lx - 32 + sw, -170, 64, 170, 28), dark if k in (0, 2) else fur, lw=5)
        shape(ctx, ellipse(0, -230, 260, 150), fur, lw=6, tex='noise', tex_alpha=0.4)
        hx, hy = 230, -300
    else:
        shape(ctx, ellipse(0, -200, 210, 230), fur, lw=6, tex='noise', tex_alpha=0.4)
        shape(ctx, ellipse(0, -170, 130, 150), snout, lw=4)
        for k in (-1, 1):
            shape(ctx, ellipse(k * 150, -30, 80, 50), dark, lw=5)
            shape(ctx, rrect(k * 160 - 40, -330, 80, 200, 40), fur, lw=5)
        hx, hy = 0, -470
    for k in (-1, 1):
        shape(ctx, ellipse(hx + k * 95, hy - 100, 45, 45), fur, lw=5)
        shape(ctx, ellipse(hx + k * 95, hy - 100, 22, 22), snout, ink=False)
    shape(ctx, ellipse(hx, hy, 140, 125), fur, lw=6, tex='noise', tex_alpha=0.4)
    sx = 50 if not sit else 0
    shape(ctx, ellipse(hx + sx, hy + 40, 70, 50), snout, lw=4)
    shape(ctx, ellipse(hx + sx, hy + 15, 24, 16), INK, ink=False)
    if mouth == 'smile':
        ctx.new_path(); ctx.arc(hx + sx, hy + 45, 26, 0.2 * PI, 0.8 * PI); ctx.set_source_rgba(*INK); ctx.set_line_width(5); ctx.stroke()
    else:
        shape(ctx, ellipse(hx + sx, hy + 58, 16, 14), hexc('#5a1a1a'), lw=3)
    for k in (-1, 1):
        ex = hx + sx + k * 55 - (25 if not sit else 0)
        if (t * 0.7) % 3 < 0.08:
            line(ctx, [(ex - 12, hy - 30), (ex + 12, hy - 30)], 5)
        else:
            shape(ctx, ellipse(ex, hy - 30, 13, 15), INK, ink=False)
            shape(ctx, ellipse(ex + 4, hy - 35, 4, 4), hexc('#ffffff'), ink=False)
    if cap:   # scholar's square cap
        shape(ctx, poly([(hx - 160, hy - 120), (hx + 20, hy - 160), (hx + 170, hy - 120), (hx - 10, hy - 80)]), hexc('#1a1a22'), lw=4)
        shape(ctx, rect(hx - 70, hy - 120, 140, 50), hexc('#1a1a22'), lw=4)
        line(ctx, [(hx + 10, hy - 130), (hx + 140, hy - 40)], 5, hexc('#e0b040'))
    ctx.restore()
    return (x + f * (hx + 80) * s, y + (hy + 60) * s)   # collar point

def dog(ctx, x, y, s=1.0, f=1, t=0.0):
    ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s)
    blk, wht = hexc('#1e1e26'), hexc('#f4f0e8')
    for k, lx in enumerate((-110, -60, 70, 120)):
        shape(ctx, rrect(lx - 18, -110, 36, 110, 14), blk, lw=4)
    shape(ctx, ellipse(0, -150, 170, 90), wht, lw=5)
    shape(ctx, ellipse(-60, -170, 90, 60), blk, ink=False)
    wag = 0.5 * math.sin(t * 12)
    line(ctx, [(-160, -170), (-240, -240 + 40 * wag)], 18, blk)
    shape(ctx, ellipse(160, -240, 80, 70), blk, lw=5)
    shape(ctx, ellipse(205, -215, 45, 32), wht, lw=3)
    shape(ctx, ellipse(240, -228, 12, 9), INK, ink=False)
    shape(ctx, ellipse(150, -260, 10, 11), hexc('#ffffff'), ink=False)
    shape(ctx, ellipse(110, -220, 30, 55), blk, lw=3)
    shape(ctx, ellipse(215, -190, 16, 22), hexc('#e05a6a'), lw=2)
    ctx.restore()

def chain(ctx, a, b, sag=60):
    pts = [(lerp(a[0], b[0], k / 16), lerp(a[1], b[1], k / 16) + sag * math.sin(PI * k / 16)) for k in range(17)]
    for k in range(16):
        line(ctx, [pts[k], pts[k + 1]], 7, hexc('#9aa4b4'))

# ---------- architecture ----------
def college_range(ctx, x0, x1, base, p, seed=1):
    rng = np.random.default_rng(seed)
    stone = '#d8c098' if p < 1 else '#6a6a8a'
    shape(ctx, rect(x0, base - 700, x1 - x0, 700), hexc(stone), lw=5, tex='noise', tex_alpha=0.45)
    x = x0 + 60
    while x < x1 - 120:
        for fl in range(2):
            on = p == 1 and rng.random() < 0.6
            shape(ctx, rrect(x, base - 620 + fl * 300, 110, 200, 50), hexc('#ffd28a' if on else ('#5a6a9a' if p < 1 else '#2a3050')), lw=4)
            line(ctx, [(x + 55, base - 620 + fl * 300), (x + 55, base - 420 + fl * 300)], 4)
            if on:
                glow(ctx, x + 55, base - 520 + fl * 300, 150, hexc('#ffc46a'), 0.45)
        x += 220
    for xx in range(int(x0), int(x1), 80):   # crenellations
        shape(ctx, rect(xx, base - 750, 50, 50), hexc(stone), lw=4)

def gatehouse(ctx, x, base, p, open_=1.0):
    col = '#c07850' if p < 1 else '#5a4060'
    bricks(ctx, x - 420, base - 1500, x + 420, base, col, 64, 26, '#6e3a35')
    line(ctx, [(x - 420, base), (x - 420, base - 1500), (x + 420, base - 1500), (x + 420, base)], 6)
    for k in (-1, 1):   # turrets
        tx = x + k * 470
        shape(ctx, rect(tx - 90, base - 1800, 180, 1800), hexc(col), lw=6, tex='noise', tex_alpha=0.35)
        for yy in range(int(base - 1800), int(base), 220):
            line(ctx, [(tx - 90, yy), (tx + 90, yy)], 4, hexc('#8a4a3a'))
        for j in range(3):
            shape(ctx, rect(tx - 90 + j * 66, base - 1850, 44, 50), hexc(col), lw=4)
        shape(ctx, rrect(tx - 25, base - 1500, 50, 120, 25), hexc('#ffd28a' if p == 1 else '#3a3a50'), lw=3)
    for j in range(12):
        shape(ctx, rect(x - 420 + j * 72, base - 1550, 44, 50), hexc(col), lw=4)
    # crest panel
    shape(ctx, rect(x - 200, base - 1250, 400, 260), hexc('#e8d8a8'), lw=5)
    shape(ctx, poly([(x, base - 1220), (x + 90, base - 1180), (x + 80, base - 1060), (x, base - 1010), (x - 80, base - 1060), (x - 90, base - 1180)]), hexc('#c8323c'), lw=4)
    line(ctx, [(x - 70, base - 1130), (x + 70, base - 1130)], 10, hexc('#f4e0a0'))
    # arch
    shape(ctx, rrect(x - 230, base - 760, 460, 760, 230), hexc('#2a2030' if p < 1 else '#ffd28a'), lw=6)
    if p == 1:
        glow(ctx, x, base - 300, 500, hexc('#ffc46a'), 0.5)
    w = 230 * (1 - open_)
    if w > 2:
        shape(ctx, rect(x - 230, base - 600, w, 600), hexc('#6b3f25'), lw=5, tex='streak')
        shape(ctx, rect(x + 230 - w, base - 600, w, 600), hexc('#6b3f25'), lw=5, tex='streak')

def lawn(ctx, y, p, t):
    grass(ctx, -1600, y, 3200, 3600, t, col=['#5aa84a', '#7a9a4a', '#2a4a4a'][int(p * 2)], tufts=50, flowers=p < 1)
    # gravel path
    shape(ctx, poly([(500, y), (1100, y), (1600, 3600), (0, 3600)]), hexc(['#e8dcc0', '#e0c0a0', '#6a6a8a'][int(p * 2)]), lw=4, tex='noise', tex_alpha=0.5)

# ================= COURT =================
CY = 1700

def court_bg(ctx, t):
    p = phase(t)
    sky_dress(ctx, t, p)
    college_range(ctx, -1600, 3200, CY, p)
    gatehouse(ctx, 800, CY, p)

def court_mid(ctx, t):
    p = phase(t)
    lawn(ctx, CY, p, t)
    if p == 1:
        for lx in (-200, 1800):
            line(ctx, [(lx, CY + 400), (lx, CY - 300)], 16, hexc('#2a2a3a'))
            shape(ctx, poly([(lx - 45, CY - 300), (lx + 45, CY - 300), (lx + 30, CY - 400), (lx - 30, CY - 400)]), hexc('#fff0b0'), lw=4)
            glow(ctx, lx, CY - 350, 500, hexc('#ffc46a'), 0.7)
    # Byron + bear walking in through the gate (hook 0-7, march 31.7-36.9, night stroll 53.3+)
    if t < 7.0:
        u = t / 7.0
        bx = lerp(800, 900, u); by = lerp(CY + 250, CY + 750, u)
        sc = lerp(0.75, 1.15, u)
    elif 31.6 < t < 37.0:
        u = (t - 31.6) / 5.4
        bx = lerp(800, 950, u); by = lerp(CY + 250, CY + 750, u); sc = lerp(0.75, 1.15, u)
    else:
        u = (t - 53.3) / 7.0 if t > 53.3 else 0
        bx = lerp(350, 850, u); by = CY + 700; sc = 1.1
    show_pair = t < 7.0 or 31.6 < t < 37.0 or t > 53.3
    # watching students
    shock = 9.6 < t < 13.1 or 33.5 < t < 37.0
    for k in range(4):
        coat, acc = STUD[k]
        x = [-250, 1700, -500, 1950][k]
        y = CY + [420, 480, 650, 700][k]
        if show_pair or shock:
            person(ctx, x, y, 800, coat, acc,
                   dict(face=1 if x < 800 else -1, mouth='o' if shock else 'flat', eyes='wide' if shock else 'dot', brow=-1 if shock else 0,
                        armR=150 if shock and k % 2 else 25, elbR=-150 if shock and k % 2 else 0, look=(0.3 if x < 800 else -0.3, 0), skin=SKINS[k + 1]))
    if 9.6 < t < 13.1:
        for k in range(2):
            coat, acc = STUD[k]
            person(ctx, 450 + k * 700, CY + 900, 1000, coat, acc, dict(face=1 if k == 0 else -1, mouth='o', eyes='wide', brow=-1, armL=160, elbL=-160, armR=160, elbR=-160, skin=SKINS[k + 3]))
        text(ctx, '!?', 800, 1050, 260, hexc('#ffe08a'), ink=INK, inkw=12)
    if show_pair:
        collar = bear(ctx, bx + 280 * sc, by, 1.1 * sc, f=1, t=t, walk=t)
        hand = person(ctx, bx - 300 * sc, by + 20, 900 * sc, BY_COAT, BY,
                      dict(face=1, armR=70, elbR=-20, walk=t * 1.5, mouth='smile' if (t * 4) % 1 < 0.5 else 'grin', eyes='happy' if t > 53.3 else 'dot', look=(0.2, 0)))
        chain(ctx, hand, collar, 50 * sc)
    particles(ctx, 4, 30, (-600, 400, 2200, 2400), t, col=(1, 0.95, 0.8), size=3, a=0.3)

COURT = dict(name='court', bg=court_bg, mid=court_mid, p_bg=0.5, anchor=(800, 1500),
             grade=dict(lift=(0.05, 0.03, 0.1), gain=(0.92, 0.88, 0.86), sat=1.25), bloom=0.45)

# ================= ROOM: Byron's college room =================
RF = 1650

def room_bg(ctx, t):
    p = phase(t)
    wallpaper(ctx, -1600, -800, 3200, 1400, '#2a5a4a', 'fleur', '#d8c890', 120)
    wainscot(ctx, -1600, 1100, 3200, 380, '#6b3f25')
    window_lit(ctx, 1200, 150, 360, 560, sky_stops(p), floor_y=RF, a=0.3 if p < 1 else 0.05)
    curtain(ctx, 1110, 100, 200, 720, '#8a2a3a'); curtain(ctx, 1450, 100, 200, 720, '#8a2a3a', side=-1)
    # bookshelf
    shape(ctx, rect(-550, 0, 700, 1100), hexc('#5a3520'), lw=6, tex='streak')
    rng = np.random.default_rng(2)
    for sy in range(4):
        y = 60 + sy * 260
        x = -520
        while x < 110:
            w = rng.uniform(30, 60); h = rng.uniform(150, 210)
            shape(ctx, rect(x, y + 210 - h, w, h), hexc(['#c8323c', '#2a6a4a', '#3a5aa0', '#c89040', '#7a3a6a'][int(rng.random() * 5)]), lw=3)
            x += w + 4
        shape(ctx, rect(-550, y + 210, 700, 24), hexc('#6b3f25'), lw=3)
    lamp(ctx, 600, 200, 36, a=0.4 if p < 1 else 0.8)

def room_mid(ctx, t):
    p = phase(t)
    wood_floor(ctx, -1600, RF, 3200, 3600, 800, 1000, '#a87448')
    # rug
    shape(ctx, ellipse(800, RF + 500, 900, 220), hexc('#8a2a3a'), lw=5, tex='noise')
    shape(ctx, ellipse(800, RF + 500, 760, 170), hexc('#c8a040', 0.6), ink=False)
    if t < 13:
        # bear sniffing around, Byron proud
        bear(ctx, 950, RF + 600, 1.05, f=-1, t=t, walk=t * 0.5)
        person(ctx, 200, RF + 750, 980, BY_COAT, BY, dict(face=1, armR=110, elbR=-20, mouth='grin', eyes='happy', look=(0.3, 0)))
    else:
        # study: bear at desk with cap and books, candle
        shape(ctx, rect(450, RF + 150, 800, 40), hexc('#6b3f25'), lw=5, tex='streak')
        for lx in (480, 1190):
            shape(ctx, rect(lx, RF + 190, 30, 350), hexc('#5a3520'), lw=3)
        bear(ctx, 850, RF + 260, 0.85, sit=True, t=t, cap=True)
        shape(ctx, rect(560, RF + 60, 300, 90), hexc('#f4ead2'), lw=4)
        line(ctx, [(710, RF + 60), (710, RF + 150)], 4)
        for k in range(3):
            shape(ctx, rect(1000, RF + 110 - k * 40, 200, 40), hexc(['#c8323c', '#2a6a4a', '#3a5aa0'][k]), lw=3)
        shape(ctx, rect(1230, RF + 40, 26, 110), hexc('#f4f0e0'), lw=3)
        shape(ctx, ellipse(1243, RF + 25, 10, 18), hexc('#ffd060'), ink=False); glow(ctx, 1243, RF + 25, 320, hexc('#ffc46a'), 0.7)
        hand = person(ctx, 150, RF + 800, 1000, BY_COAT, BY, dict(face=1, armR=100, elbR=-10, mouth='smile', eyes='happy', look=(0.3, -0.05)))

ROOM = dict(name='room', bg=room_bg, mid=room_mid, p_bg=0.8, anchor=(800, 1500),
            grade=dict(lift=(0.06, 0.04, 0.1), gain=(0.98, 0.92, 0.86), sat=1.2), bloom=0.5)

# ================= HOME: Byron and his dog (day) =================
def home_bg(ctx, t):
    sky_dress(ctx, t, 0.0)
    hills(ctx, 1050, t)
    for (x, s) in ((-300, 500), (1700, 600), (300, 380)):
        tree(ctx, x, 1300, s)

def home_mid(ctx, t):
    grass(ctx, -1600, 1400, 3200, 3600, t, tufts=70)
    dog(ctx, 1050, 2150, 1.5, f=-1, t=t)
    person(ctx, 450, 2250, 1000, BY_COAT, BY, dict(face=1, armR=80, elbR=60, mouth='smile', eyes='happy', look=(0.3, 0.1)))
    for k in range(3):
        u = ((t * 0.6 + k / 3) % 1)
        x, y = 800 + 60 * math.sin(k * 2 + t), 1400 - u * 300
        shape(ctx, poly([(x, y + 20), (x - 30, y - 10), (x - 15, y - 30), (x, y - 15), (x + 15, y - 30), (x + 30, y - 10)]), hexc('#e8505a', 1 - u), lw=2)

HOME = dict(name='home', bg=home_bg, mid=home_mid, p_bg=0.5, anchor=(800, 1500),
            grade=dict(lift=(0.05, 0.04, 0.1), gain=(0.95, 0.92, 0.88), sat=1.2), bloom=0.4)

# ================= OFFICE: dean, rules, officials =================
OF = 1650

def office_bg(ctx, t):
    p = phase(t)
    wallpaper(ctx, -1600, -800, 3200, 1400, '#6a1e2c', 'stripe', '#8a2e3c', 110)
    wainscot(ctx, -1600, 1100, 3200, 380, '#4a2818')
    window_lit(ctx, 1200, 150, 360, 560, sky_stops(p), light_col='#ffd0a0' if p == 0.5 else '#fff0c8', floor_y=OF, a=0.3 if p < 1 else 0.05)
    # portrait of a founder
    shape(ctx, rect(-300, 150, 420, 520), hexc('#c8a040'), lw=6)
    shape(ctx, rect(-270, 180, 360, 460), hexc('#3a3a4a'), lw=3)
    shape(ctx, ellipse(-90, 360, 90, 100), hexc('#e8d0b0'), lw=3)
    shape(ctx, ellipse(-90, 600, 150, 90), hexc('#1a1a26'), lw=3)
    for x in (300, 900):
        lamp(ctx, x, 200, 36, a=0.5 if p < 1 else 0.8)

def office_mid(ctx, t):
    p = phase(t)
    wood_floor(ctx, -1600, OF, 3200, 3600, 800, 1000, '#7a5030')
    angry = 36.8 < t < 42.0
    check = t > 49.8
    # officials behind desk
    people = [DEAN] + (FELLOWS if (angry or check or t > 42) else [])
    xs = [800, 330, 1270, 1650][:len(people)]
    for k, ((coat, acc), x) in enumerate(zip(people, xs)):
        if check:
            mood = dict(mouth='frown', brow=-1, eyes='dot', look=(0, 0.3))
        elif angry:
            mood = dict(mouth='open' if (t * 4 + k) % 1 < 0.5 else 'frown', brow=1, eyes='dot', armL=120, elbL=-60)
        elif t > 42:
            mood = dict(mouth='o', brow=-1, eyes='wide')
        else:
            mood = dict(mouth='frown', brow=1, eyes='dot', armR=25)
        person(ctx, x, OF + 80, 900, coat, acc, dict(face=-1 if x > 800 else 1, skin=SKINS[(k * 2) % 6], **{'look': (0.0, 0.1), **mood}), shadow=False)
    shape(ctx, rect(100, OF - 280, 1400, 50), hexc('#4a2818'), lw=5, tex='streak')
    shape(ctx, rect(120, OF - 230, 1360, 330), hexc('#5a3520'), lw=5, tex='streak')
    # the rulebook on the desk
    shape(ctx, poly([(560, OF - 280), (1040, OF - 280), (1000, OF - 330), (600, OF - 330)]), hexc('#f4ead2'), lw=4)
    if 18.6 < t < 21.5:
        # NO DOGS sign
        shape(ctx, rect(450, 250, 700, 360), hexc('#f4ead2'), lw=6, tex='noise', tex_alpha=0.3)
        text(ctx, 'NO DOGS', 800, 480, 130, hexc('#c8323c'), font='DejaVu Serif', ink=INK, inkw=6)
    if check:
        text(ctx, 'BEARS?', 800, 620, 140, hexc('#ffe08a'), font='DejaVu Sans', ink=INK, inkw=10)
        text(ctx, '...', 800, 760, 140, hexc('#ffffff'), font='DejaVu Sans', ink=INK, inkw=8)
    # Byron in foreground
    if 21.5 < t < 25.2:   # begging / arguing
        arg = t > 22.4
        person(ctx, 450, OF + 900, 1050, BY_COAT, BY, dict(face=1, armR=150 if not arg else 120, elbR=-60 if not arg else 30, armL=150 if not arg else 60, elbL=-60 if not arg else -90,
                                                             brow=-1 if not arg else 1, mouth='open' if (t * 5) % 1 < 0.5 else 'frown', look=(0.3, -0.2)))
    elif t > 36.8 and t < 49.8:
        calm = t > 41.0
        person(ctx, 450, OF + 900, 1050, BY_COAT, BY, dict(face=1, armR=25, armL=25, mouth='smile' if calm else 'flat', eyes='happy' if calm and t > 44 else 'dot', look=(0.3, -0.2)))

OFFICE = dict(name='office', bg=office_bg, mid=office_mid, p_bg=0.8, anchor=(800, 1500),
              grade=dict(lift=(0.07, 0.04, 0.1), gain=(0.98, 0.9, 0.86), sat=1.2), bloom=0.5)

# ================= READ: Byron studies the rules at sunset =================
def read_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a2a20'), ink=False, tex='streak')
    glow(ctx, 1300, 300, 1000, hexc('#ffb05a'), 0.4)

def read_mid(ctx, t):
    shape(ctx, rect(-700, 100, 3000, 2800), hexc('#6b3f25'), ink=False, tex='streak', tex_alpha=0.6)
    # open book
    for k in (-1, 1):
        shape(ctx, poly([(800, 500), (800 + k * 760, 440), (800 + k * 760, 2040), (800, 2100)]), hexc('#f4e8c8'), lw=6, tex='noise', tex_alpha=0.4)
    line(ctx, [(800, 500), (800, 2100)], 8, hexc('#c8b088'))
    text(ctx, 'STATUTES', 420, 640, 70, hexc('#5a3a1a'), font='DejaVu Serif')
    rng = np.random.default_rng(3)
    for side in (-1, 1):
        for r in range(14):
            y = 760 + r * 90
            w = rng.uniform(400, 620)
            x0 = 800 + side * 80 if side > 0 else 800 - 80 - w
            line(ctx, [(x0, y), (x0 + w, y)], 10, hexc('#8a7a60', 0.6))
    # finger tracing lines
    if t < 28.4:
        fy = 760 + ((t - 25.2) / 3.0) * 1100
        shape(ctx, ellipse(1500, fy, 40, 50), hexc('#fdf8f0'), lw=4)
        line(ctx, [(1500, fy + 40), (1650, fy + 300)], 60, hexc(BY_COAT))
    else:
        g = smooth((t - 28.5) / 0.3)
        shape(ctx, rect(860, 1150, 640, 120), hexc('#fff0a0', 0.7 * g), ink=False)
        text(ctx, 'NO DOGS', 1180, 1240, 80, hexc('#c8323c', g), font='DejaVu Serif')
        if t > 29.4:
            g2 = smooth((t - 29.5) / 0.3)
            shape(ctx, rect(860, 1450, 640, 120), hexc('#fff0a0', 0.5 * g2), ink=False)
            text(ctx, 'BEARS: ?', 1180, 1540, 80, hexc('#3a5aa0', g2), font='DejaVu Serif')
            shape(ctx, ellipse(1180, 1515, 330, 90 * g2 + 1), hexc('#000000', 0.0), lw=0)
            ctx.new_path(); ctx.save(); ctx.translate(1180, 1515); ctx.scale(1, 0.3); ctx.arc(0, 0, 340, 0, 2 * PI); ctx.restore()
            ctx.set_source_rgba(0.85, 0.2, 0.2, g2); ctx.set_line_width(10); ctx.stroke()
    shape(ctx, rect(-400, 300, 60, 260), hexc('#f4f0e0'), lw=4)
    shape(ctx, ellipse(-370, 270, 18, 32), hexc('#ffd060'), ink=False); glow(ctx, -370, 270, 450, hexc('#ffc46a'), 0.7)

READ = dict(name='read', bg=read_bg, mid=read_mid, p_bg=0.8, anchor=(800, 1300),
            grade=dict(lift=(0.06, 0.03, 0.08), gain=(0.95, 0.88, 0.82), sat=1.2), bloom=0.4)

SHOTS = [
    (COURT, 0.0, (800, 1350, 0.55), (800, 1400, 0.6), 0),
    (COURT, 2.8, (800, 1050, 0.62), (800, 1100, 0.66), 0),
    (COURT, 5.0, (950, 2050, 0.8), (980, 2040, 0.86), 0),
    (ROOM, 7.0, (700, 1600, 0.65), (700, 1600, 0.7), 0),
    (ROOM, 8.4, (900, 1650, 0.95), (900, 1640, 1.02), 0),
    (COURT, 9.6, (800, 1900, 0.6), (800, 1900, 0.66), 0),
    (COURT, 11.6, (800, 2100, 0.9), (800, 2090, 0.98), 0),
    (HOME, 13.1, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (HOME, 15.1, (650, 1650, 0.85), (650, 1640, 0.92), 0),
    (HOME, 17.1, (1050, 1850, 0.95), (1050, 1840, 1.02), 0),
    (OFFICE, 18.6, (800, 1300, 0.6), (800, 1300, 0.66), 0),
    (OFFICE, 20.4, (800, 800, 0.85), (800, 800, 0.92), 0),
    (OFFICE, 21.5, (650, 1650, 0.62), (650, 1650, 0.68), 0),
    (OFFICE, 23.1, (800, 1300, 0.85), (800, 1290, 0.92), 0),
    (READ, 25.2, (900, 1250, 0.6), (900, 1250, 0.66), 0),
    (READ, 27.4, (1150, 1350, 1.0), (1150, 1350, 1.08), 0),
    (READ, 29.4, (1150, 1450, 1.1), (1150, 1450, 1.18), 0),
    (COURT, 31.6, (800, 1450, 0.55), (800, 1450, 0.6), 0),
    (COURT, 33.5, (800, 1900, 0.75), (800, 1890, 0.8), 0),
    (COURT, 35.4, (750, 2050, 0.8), (750, 2040, 0.86), 0),
    (OFFICE, 36.9, (800, 1500, 0.6), (800, 1500, 0.66), 0),
    (OFFICE, 38.5, (900, 1450, 0.75), (900, 1440, 0.8), 0),
    (OFFICE, 40.2, (500, 1900, 0.85), (500, 1890, 0.92), 0),
    (OFFICE, 42.0, (450, 1800, 1.0), (450, 1790, 1.08), 0),
    (ROOM, 44.2, (800, 1650, 0.62), (800, 1650, 0.68), 0),
    (ROOM, 46.2, (850, 1500, 0.95), (850, 1490, 1.02), 0),
    (OFFICE, 47.8, (800, 1400, 0.62), (800, 1400, 0.66), 0),
    (OFFICE, 49.8, (800, 1250, 0.8), (800, 1250, 0.86), 0),
    (OFFICE, 51.4, (1100, 1300, 0.9), (1100, 1290, 0.96), 0),
    (COURT, 53.3, (650, 1650, 0.58), (700, 1650, 0.62), 0),
    (COURT, 55.4, (750, 2050, 0.8), (850, 2040, 0.86), 0),
    (COURT, 57.4, (800, 1500, 0.58), (800, 1500, 0.62), 0),
]
TRANS = {3: 'dissolve', 5: 'whipL', 7: 'dissolve', 10: 'dissolve', 14: 'dissolve', 17: 'dissolve', 20: 'whipL', 24: 'dissolve', 26: 'whipU', 29: 'dissolve'}
SHAKES = []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def growl(t0, g=0.1):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, lp(noise(0.8), 300) * (1 + 0.5 * np.sin(2 * np.pi * 9 * tt)) * env_ad(n, 0.1, 0.7), t0, g)
    def bark(t0, g=0.08):
        n = int(0.15 * SR); tt = np.arange(n) / SR
        place(buf, bp(noise(0.15), 500, 1500) * env_ad(n, 0.01, 0.14), t0, g)
    crowd(0.0, 7.0, 0.04, 0.0)
    for k in range(10):
        clank(0.3 + k * 0.65, 0.025, 1800)   # chain
    growl(5.5, 0.12)
    whoosh(7.0, 0.4, 0.06)
    thud(7.6, 0.12, 100); thud(8.3, 0.12, 100)
    crowd(9.6, 13.1, 0.12, 0.3)
    whoosh(13.1, 0.4, 0.06)
    bark(14.5); bark(14.75); bark(17.5)
    whoosh(18.6, 0.4, 0.06)
    thud(20.6, 0.2, 140)   # stamp
    crackle(25.3, 28.3, 0.015)   # page rustle
    snap(29.0, 0.06); snap(30.6, 0.06)
    whoosh(31.6, 0.5, 0.06)
    for k in range(8):
        clank(31.9 + k * 0.65, 0.025, 1800)
    growl(33.2, 0.1)
    crowd(33.5, 36.9, 0.1, 0.4)
    crowd(36.9, 42.0, 0.08, 0.2)
    thud(37.6, 0.2, 120)   # fist on desk
    whoosh(44.2, 0.4, 0.05)
    crackle(49.9, 51.5, 0.015)
    whoosh(53.3, 0.5, 0.05)
    for k in range(9):
        clank(53.6 + k * 0.7, 0.02, 1800)
    growl(58.4, 0.07)
