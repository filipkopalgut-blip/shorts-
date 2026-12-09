from common import *
from scenes1 import sky, cloud, particles, rope, floor_planks, crowd, shaft, bricks

DUR = 58.2
TURN, REVEAL, PAYOFF = 27.1, 42.0, 53.8

WILK = {'navycap': '#f4f0e8'}
WILK_COAT = '#1e3a6a'
CAPT = {'navycap': '#2b2a3a', 'beard': 1}
CAPT_COAT = '#3a3a4a'

# ---------------- ship ----------------
def ship_path(x, wl, L, face):
    hh = 0.11 * L
    def f(c):
        c.move_to(x - face * L / 2, wl - hh * 0.9)
        c.line_to(x + face * L * 0.36, wl - hh)
        c.line_to(x + face * L / 2, wl - hh * 1.25)
        c.line_to(x + face * L * 0.42, wl + 10)
        c.line_to(x - face * L * 0.47, wl + 10)
        c.close_path()
    return f

def super_paths(x, wl, L, face):
    hh = 0.11 * L
    top = wl - hh
    out = []
    out.append(rect(x - L * 0.22, top - 0.09 * L, L * 0.36, 0.09 * L + 2))
    out.append(rect(x - L * 0.12, top - 0.15 * L, L * 0.16, 0.07 * L))
    out.append(rect(x + face * L * 0.17 - L * 0.06, top - 0.06 * L, L * 0.12, 0.06 * L + 2))
    return out

DAZ = ['#1a1a2a', '#f4f4f0', '#5a7aa8', '#f4f4f0', '#1a1a2a', '#9ab0c8']

def dazzle(ctx, x, wl, L, seed=1, explode=0.0):
    rng = np.random.default_rng(seed)
    hh = 0.11 * L
    k = 0
    xx = x - L * 0.6
    while xx < x + L * 0.6:
        w = L * (0.05 + 0.07 * rng.random())
        a = (rng.random() - 0.5) * 2.2
        col = DAZ[k % len(DAZ)]
        dx = explode * (rng.random() - 0.5) * 80
        dy = explode * (rng.random() - 0.5) * 80
        top, bot = wl - 0.35 * L, wl + 20
        pts = [(xx + dx, top + dy), (xx + w + dx, top + dy), (xx + w + a * (bot - top) * 0.25 + dx, bot + dy), (xx + a * (bot - top) * 0.25 + dx, bot + dy)]
        ctx.new_path(); poly(pts)(ctx); ctx.set_source_rgba(*hexc(col)); ctx.fill()
        xx += w; k += 1
    # cross chevrons
    for j in range(3):
        cx_ = x + (rng.random() - 0.5) * L * 0.8
        ctx.new_path()
        ctx.move_to(cx_ - 0.08 * L, wl - hh * 1.1); ctx.line_to(cx_, wl - 0.02 * L); ctx.line_to(cx_ + 0.08 * L, wl - hh * 1.1)
        ctx.set_source_rgba(*hexc(DAZ[(j * 2) % 6])); ctx.set_line_width(0.025 * L); ctx.stroke()

def ship(ctx, x, wl, L, t, dazz=False, face=1, smoke=1.0, seed=1, col='#7a8a9a', explode=0.0, ink_alpha=1.0):
    hh = 0.11 * L
    top = wl - hh
    lw = max(2, L * 0.006)
    # masts
    for mx in (x - face * L * 0.32, x + face * L * 0.28):
        line(ctx, [(mx, top), (mx, top - 0.3 * L)], lw * 1.3, INK)
    line(ctx, [(x - face * L * 0.32, top - 0.27 * L), (x + face * L * 0.28, top - 0.27 * L)], lw * 0.6, hexc('#1a1430', 0.7))
    # funnel
    fx = x - face * L * 0.05
    funnel = poly([(fx - 0.035 * L, top - 0.15 * L), (fx + 0.035 * L, top - 0.15 * L), (fx + 0.04 * L, top - 0.26 * L), (fx - 0.03 * L, top - 0.26 * L)])
    paths = [ship_path(x, wl, L, face)] + super_paths(x, wl, L, face) + [funnel]
    for p in paths:
        shape(ctx, p, hexc(col), lw=lw, tex='noise', tex_alpha=0.3)
    if dazz:
        ctx.save(); ctx.new_path()
        for p in paths:
            p(ctx)
        ctx.clip()
        dazzle(ctx, x, wl, L, seed, explode)
        texture(ctx, 'noise', 0.25, 1.0)
        ctx.restore()
    if ink_alpha > 0:
        for p in paths:
            ctx.new_path(); p(ctx); ctx.set_source_rgba(*INK[:3], ink_alpha); ctx.set_line_width(lw); ctx.stroke()
    # portholes
    for i in range(8):
        px = x - L * 0.35 + i * L * 0.09
        shape(ctx, ellipse(px, wl - hh * 0.55, L * 0.008, L * 0.008), hexc('#ffe0a0'), lw=lw * 0.5)
    # smoke
    if smoke > 0:
        for k in range(9):
            a = ((t * 0.25 + k / 9) % 1)
            sx = fx - face * a * L * 0.8
            sy = top - 0.28 * L - a * 0.15 * L
            shape(ctx, ellipse(sx, sy, L * (0.03 + 0.06 * a), L * (0.025 + 0.04 * a)), hexc('#6a6a7a', 0.6 * (1 - a) * smoke), ink=False)

def sea(ctx, y0, t, top_col, bot_col, x0=-1200, x1=2800, y1=3600, wave='#ffffff'):
    ctx.rectangle(x0, y0, x1 - x0, y1 - y0)
    ctx.set_source(lingrad(0, y0, 0, y0 + 1600, [(0, hexc(top_col)), (1, hexc(bot_col))])); ctx.fill()
    for k in range(26):
        yy = y0 + 12 + (k ** 1.6) * 6
        amp = 3 + k * 0.6
        pts = [(x, yy + amp * math.sin(x * 0.01 + t * 2 + k)) for x in range(x0, x1 + 1, 40)]
        line(ctx, pts, 1.5 + k * 0.12, hexc(wave, 0.25))
    line(ctx, [(x0, y0), (x1, y0)], 3, hexc('#1a1430', 0.5))

def wake(ctx, x0, x1, y, t, a=0.7):
    for k in range(14):
        u = k / 13
        xx = lerp(x0, x1, u)
        shape(ctx, ellipse(xx, y + math.sin(t * 6 + k) * 3, 26 + 30 * u, 8 + 6 * u), hexc('#ffffff', a * (1 - u)), ink=False)

def uboat(ctx, x, wl, s, t, periscope=0.0):
    tower = poly([(x - 1.2 * s, wl), (x - 0.9 * s, wl - 1.1 * s), (x + 0.7 * s, wl - 1.1 * s), (x + 1.1 * s, wl)])
    shape(ctx, rect(x - 3.5 * s, wl - 0.25 * s, 7 * s, 0.35 * s), hexc('#4a5a6a'), lw=4)
    shape(ctx, tower, hexc('#4a5a6a'), lw=4, tex='noise')
    line(ctx, [(x + 0.3 * s, wl - 1.1 * s), (x + 0.3 * s, wl - (1.1 + periscope) * s)], 0.12 * s)

# ============ DOCK (day) ============
def dock_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1700, [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))])
    for (x, y, s) in ((0, 250, 150), (1400, 150, 180)):
        cloud(ctx, x + t * 10, y, s, hexc('#ffffff'), 0.95); cloud(ctx, x + t * 10 + 20, y + s * 0.35, s * 0.8, hexc('#d6e2f4'), 0.8)
    # cranes
    for cx in (-300, 1900):
        line(ctx, [(cx, 1600), (cx, 300), (cx + 500, 300)], 22, hexc('#c0503a'))
        line(ctx, [(cx + 450, 300), (cx + 450, 700)], 5)
    bricks(ctx, -1200, 1350, 2800, 1700, '#8a5a6a', 80, 30, '#4a2a3a')

def dock_mid(ctx, t):
    ground = 1950
    shape(ctx, rect(-1200, 1650, 4000, 2000), hexc('#8a8090'), lw=4, tex='noise', tex_alpha=0.5, tex_sx=2)
    # hull wall (close side of a ship in dry dock): from x=-1200 to bow at 2100
    def hull(c):
        c.move_to(-1400, 1880); c.line_to(-1400, 150); c.line_to(1900, 150); c.line_to(2300, 80)
        c.curve_to(2200, 900, 2050, 1600, 1850, 1880); c.close_path()
    shape(ctx, hull, hexc('#8a96a8'), lw=8, tex='noise', tex_alpha=0.35)
    prog_x = lerp(640, 780, smooth(t / 5.5))
    ctx.save(); ctx.new_path(); hull(ctx); ctx.clip(); ctx.rectangle(-1400, 0, prog_x + 1400, 2000); ctx.clip()
    rng = np.random.default_rng(3)
    xx = -1500; k = 0
    while xx < 2400:
        w = 120 + 160 * rng.random(); a = (rng.random() - 0.5) * 1.6
        pts = [(xx, 100), (xx + w, 100), (xx + w + a * 450, 1900), (xx + a * 450, 1900)]
        ctx.new_path(); poly(pts)(ctx); ctx.set_source_rgba(*hexc(DAZ[k % 6])); ctx.fill(); xx += w; k += 1
    texture(ctx, 'noise', 0.3, 1.0)
    ctx.restore()
    # wet edge of paint
    line(ctx, [(prog_x, 150), (prog_x, 1880)], 6, hexc('#1a1a2a', 0.5))
    ctx.new_path(); hull(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(8); ctx.stroke()
    for i in range(14):
        shape(ctx, ellipse(-1200 + i * 240, 420, 26, 26), hexc('#ffe0a0'), lw=4)
    for yy in (650, 1250):
        line(ctx, [(-1400, yy), (1950, yy)], 4, hexc('#1a1430', 0.35))
    # scaffold at the paint edge
    sx = prog_x - 60
    for k in range(3):
        line(ctx, [(sx + k * 170, 700), (sx + k * 170, ground)], 12, hexc('#8a5a34'))
    for yy in (980, 1460):
        shape(ctx, rect(sx - 40, yy, 420, 28), hexc('#a8743f'), lw=4, tex='streak')
    bob = math.sin(t * 6) * 50
    person(ctx, sx + 220, 1460, 420, WILK_COAT, WILK, dict(face=-1, armL=150, elbL=-25, armR=20, look=(-0.3, -0.15), mouth='flat'))
    bx, by = prog_x + 20, 1160 + bob
    line(ctx, [(sx + 120, 1190), (bx, by)], 12, hexc('#a8743f'))
    shape(ctx, rrect(bx - 30, by - 26, 44, 52, 6), hexc('#1a1a2a'), lw=3)
    shape(ctx, rect(sx + 300, 1400, 70, 60), hexc('#1a1a2a'), lw=3)
    mood = 'laugh' if t > 5.8 else 'murmur'
    crowd(ctx, 77, [(2150, 400, 7, -600, 1900), (2420, 480, 6, -700, 2000)], t, mood, 0.6, 0, bob=1)
    particles(ctx, 2, 30, (-400, 400, 2000, 2200), t, size=3, a=0.25)

# ============ HARBOR: striped ship sails out ============
def harbor_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1500, [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))])
    for (x, y, s) in ((100, 400, 150), (1400, 250, 170)):
        cloud(ctx, x + t * 10, y, s, hexc('#ffffff'), 0.95)

def harbor_mid(ctx, t):
    wl = 1400
    sea(ctx, wl, t, '#3a7aaa', '#1e3a6a')
    # pier + lighthouse
    shape(ctx, rect(-1200, 1650, 1300, 120), hexc('#8a7a6a'), lw=4, tex='noise')
    shape(ctx, poly([(1500, 1500), (1640, 1500), (1610, 900), (1530, 900)]), hexc('#f4f0e8'), lw=5)
    for yy in (1050, 1250):
        shape(ctx, rect(1515, yy, 110, 70), hexc('#c8323c'), lw=3)
    shape(ctx, rect(1510, 840, 120, 70), hexc('#ffe08a'), lw=4); glow(ctx, 1570, 875, 200, hexc('#ffe08a'), 0.5)
    x = 500 + (t - 2.55) * 60
    ship(ctx, x, wl + 200, 1000, t, dazz=True, seed=3, smoke=1.0)
    wake(ctx, x - 480, x - 1000, wl + 206, t)
    sea(ctx, wl + 260, t, '#3a7aaa', '#1e3a6a', y1=wl + 380)
    crowd(ctx, 78, [(1650, 200, 6, -800, 50)], t, 'murmur', 0, 0, bob=0.4)

HARBOR = dict(name='harbor', bg=harbor_bg, mid=harbor_mid, p_bg=0.4, anchor=(800, 1300),
              grade=dict(lift=(0.06, 0.05, 0.14), gain=(0.86, 0.84, 0.86), sat=1.2), bloom=0.35)

DOCK = dict(name='dock', bg=dock_bg, mid=dock_mid, p_bg=0.6, anchor=(800, 1300),
            grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.8, 0.78, 0.8), sat=1.25), bloom=0.3)

# ============ NIGHT SEA: U-boat attack ============
def night_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1500, [(0, hexc('#0f1640')), (0.7, hexc('#2a3a8a')), (1, hexc('#6a5aa0'))])
    glow(ctx, 1200, 300, 400, hexc('#dfe8ff'), 0.35)
    shape(ctx, ellipse(1200, 300, 80, 80), hexc('#f4f6ff'), ink=False)

def night_mid(ctx, t):
    wl = 1400
    sea(ctx, wl, t, '#2a3a7a', '#141a40', wave='#9ab8ff')
    # merchant ship hit at 10.0, sinking
    hit = 10.0
    sink = clamp((t - hit) / 3.5)
    ctx.save(); ctx.translate(500, wl); ctx.rotate(-0.25 * sink); ctx.translate(-500, -wl + 260 * sink)
    ship(ctx, 500, wl, 900, t, col='#6a5a5a', face=1, smoke=1 - sink)
    ctx.restore()
    sea(ctx, wl + 40, t, '#2a3a7a', '#141a40', wave='#9ab8ff', y1=wl + 140)
    if t > hit:
        a = clamp(1 - (t - hit) / 1.2)
        glow(ctx, 560, wl - 40, 500, hexc('#ffb04a'), 0.9 * a)
        for k in range(12):
            ang = k / 12 * PI
            r = 80 + 300 * (1 - a)
            shape(ctx, ellipse(560 + math.cos(ang) * r, wl - 40 - math.sin(ang) * r, 40, 40), hexc('#ffe0a0', a), ink=False)
        glow(ctx, 560, wl - 20, 260, hexc('#ff7a3a'), 0.4 * sink)
    # floating crates/barrels (food)
    for k in range(6):
        x = 250 + k * 130 + math.sin(t + k) * 10
        y = wl + 120 + k % 2 * 70 + math.sin(t * 2 + k) * 6
        if t > 11.5:
            shape(ctx, rect(x, y, 70, 50), hexc('#a8743f'), lw=3, tex='streak')
            if k % 2 == 0:
                text(ctx, 'FLOUR', x + 35, y + 25, 16, hexc('#3a1e18'), font='DejaVu Serif')
    uboat(ctx, 1200, wl + 260, 160, t, periscope=0.8)
    person(ctx, 1150, wl + 85, 200, CAPT_COAT, CAPT, dict(face=-1, look=(-0.3, 0), mouth='flat', armL=110, elbL=-80))

NIGHT = dict(name='night', bg=night_bg, mid=night_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.0), bloom=0.6)

# ============ OCEAN: plain ship, sky changes ============
def ocean_sky(t):
    if t < 15.7:
        return [(0, hexc('#3f7fc8')), (1, hexc('#cfe6f4'))], '#3a6a9a', '#1e3a6a'
    if t < 16.5:
        return [(0, hexc('#7a8aa8')), (1, hexc('#c8ccd8'))], '#5a6a8a', '#2a3a5a'
    return [(0, hexc('#5a4aa0')), (0.6, hexc('#e08aa0')), (1, hexc('#ffc89a'))], '#8a6a9a', '#2a2a6a'

def ocean_bg(ctx, t):
    stops, _, _ = ocean_sky(t)
    sky(ctx, -1200, -1500, 2800, 1500, stops)
    for (x, y, s) in ((200, 500, 140), (1300, 300, 160)):
        cloud(ctx, x + t * 8, y, s, hexc('#ffffff'), 0.7)

def ocean_mid(ctx, t):
    _, a, b = ocean_sky(t)
    wl = 1500
    sea(ctx, wl, t, a, b)
    ship(ctx, 800, wl, 900, t, col='#8a96a8', smoke=1.6 if t > 17.3 else 0.8)
    wake(ctx, 380, 0, wl + 6, t)

OCEAN = dict(name='ocean', bg=ocean_bg, mid=ocean_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.05, 0.14), gain=(0.86, 0.84, 0.86), sat=1.2), bloom=0.4)

# ============ STUDIO: models on turntable ============
def studio_bg(ctx, t):
    shape(ctx, rect(-1200, -600, 4000, 2600), hexc('#7a5a6a'), ink=False, tex='streak', tex_alpha=0.4, tex_sx=1.5)
    # framed dazzle sketches on wall
    for i, (x, y) in enumerate(((-150, 500), (300, 420), (1200, 450), (1650, 520))):
        shape(ctx, rect(x, y, 300, 200), hexc('#f4ead2'), lw=6)
        ctx.save(); ctx.rectangle(x + 10, y + 10, 280, 180); ctx.clip()
        ship(ctx, x + 150, y + 140, 240, 0, dazz=True, seed=10 + i, smoke=0)
        ctx.restore()
    shape(ctx, rrect(650, 300, 420, 520, 20), hexc('#7ab0e0'), lw=6)
    line(ctx, [(860, 300), (860, 820)], 8); line(ctx, [(650, 560), (1070, 560)], 8)

def studio_mid(ctx, t):
    floor_planks(ctx, 1700, 3200, 800, 1200, -1200, 2800, col='#a8743f')
    # table with turntable
    shape(ctx, rect(150, 1520, 1100, 50), hexc('#6b3f25'), lw=4, tex='streak')
    for x in (190, 1180):
        shape(ctx, rect(x, 1570, 34, 330), hexc('#5a3520'), lw=4)
    shape(ctx, ellipse(700, 1505, 300, 40), hexc('#3a3a4a'), lw=4)
    ang = t * 1.6
    sc = math.cos(ang)
    ctx.save(); ctx.translate(700, 1480); ctx.scale(sc if abs(sc) > 0.08 else 0.08, 1)
    ship(ctx, 0, 0, 520, t, dazz=True, seed=4, smoke=0, face=1)
    ctx.restore()
    # periscope on stand (right)
    line(ctx, [(1500, 1900), (1500, 1250)], 26, hexc('#3a4a5a'))
    shape(ctx, rrect(1440, 1180, 160, 90, 20), hexc('#3a4a5a'), lw=4)
    shape(ctx, ellipse(1460, 1225, 26, 30), hexc('#9ab8d8'), lw=3)
    # wilkinson
    if t < 21.75:
        person(ctx, 1000, 1950, 620, WILK_COAT, WILK, dict(face=-1, armL=150, elbL=-140, armR=15, look=(-0.2, -0.2), mouth='flat'))
    elif t < 24.2:
        person(ctx, 1080, 1950, 620, WILK_COAT, WILK, dict(face=-1, armL=70, elbL=-20, armR=15, look=(-0.3, 0.2), mouth='flat'))
    else:
        person(ctx, 1640, 1950, 620, WILK_COAT, WILK, dict(face=-1, armL=110, elbL=-50, armR=30, look=(-0.4, -0.05), mouth='flat'))
    for lx in (400, 1300):
        line(ctx, [(lx, -600), (lx, 640)], 4)
        shape(ctx, poly([(lx - 70, 700), (lx + 70, 700), (lx + 30, 640), (lx - 30, 640)]), hexc('#2f4a5a'), lw=3)
        glow(ctx, lx, 715, 600, hexc('#ffc46a'), 0.45)
    particles(ctx, 13, 40, (-200, 500, 1800, 2000), t, col=(1, 0.85, 0.6), size=3, drift=(4, -6), a=0.4)

STUDIO = dict(name='studio', bg=studio_bg, mid=studio_mid, p_bg=0.85, anchor=(800, 1300),
              grade=dict(lift=(0.08, 0.04, 0.12), gain=(0.95, 0.88, 0.82), sat=1.1), bloom=0.5)

# ============ CONTROL ROOM: captain at periscope ============
def ctrl_bg(ctx, t):
    shape(ctx, rect(-1200, -600, 4000, 3600), hexc('#2a4a5a'), ink=False, tex='noise', tex_alpha=0.5)
    for x in range(-1200, 2800, 160):
        line(ctx, [(x, -600), (x, 3000)], 6, hexc('#1e3040'))
    for i in range(8):
        shape(ctx, ellipse(100 + i * 200, 700 + (i % 2) * 120, 50, 50), hexc('#d8e2c8'), lw=5)
        line(ctx, [(100 + i * 200, 700 + (i % 2) * 120), (100 + i * 200 + 30 * math.cos(t + i), 700 + (i % 2) * 120 - 30 * math.sin(t + i))], 4)
    for x in range(-1200, 2800, 300):
        line(ctx, [(x, 1100), (x + 300, 1100)], 18, hexc('#8a5a34'))

def ctrl_mid(ctx, t):
    shape(ctx, rect(-1200, 1900, 4000, 1600), hexc('#3a3a4a'), lw=4, tex='noise')
    line(ctx, [(800, -600), (800, 1350)], 60, hexc('#5a6a7a'))
    shape(ctx, rrect(700, 1250, 200, 130, 20), hexc('#5a6a7a'), lw=5)
    for sx in (-1, 1):
        line(ctx, [(800 + sx * 90, 1320), (800 + sx * 200, 1420)], 16, hexc('#5a6a7a'))
    person(ctx, 640, 1950, 720, CAPT_COAT, CAPT, dict(face=1, armR=110, elbR=-30, armL=100, elbL=-30, look=(0.4, 0), mouth='flat'))
    for lx in (200, 1400):
        glow(ctx, lx, 300, 500, hexc('#ff9a5a'), 0.4)
        shape(ctx, ellipse(lx, 300, 30, 30), hexc('#ffd0a0'), lw=3)

CTRL = dict(name='ctrl', bg=ctrl_bg, mid=ctrl_mid, p_bg=0.8, anchor=(800, 1300),
            grade=dict(lift=(0.06, 0.06, 0.14), gain=(1.0, 0.98, 0.98), sat=1.05), bloom=0.5)

# ============ PERISCOPE VIEW ============
def scope_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1500, [(0, hexc('#5a4aa0')), (0.6, hexc('#e08aa0')), (1, hexc('#ffc89a'))])

def reticle(ctx, t, ghost=0.0):
    ctx.save(); ctx.identity_matrix()
    ctx.rectangle(0, 0, W, H)
    ctx.new_sub_path(); ctx.arc(W / 2, H / 2 - 60, 500, 0, 2 * PI)
    ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); ctx.set_source_rgba(*hexc('#140f2a')); ctx.fill()
    ctx.new_path(); ctx.arc(W / 2, H / 2 - 60, 500, 0, 2 * PI); ctx.set_source_rgba(*hexc('#3a4a5a')); ctx.set_line_width(22); ctx.stroke()
    line(ctx, [(W / 2 - 480, H / 2 - 60), (W / 2 + 480, H / 2 - 60)], 3, hexc('#14142a', 0.8))
    line(ctx, [(W / 2, H / 2 - 540), (W / 2, H / 2 + 420)], 3, hexc('#14142a', 0.8))
    for k in range(-8, 9):
        x = W / 2 + k * 55
        line(ctx, [(x, H / 2 - 75), (x, H / 2 - 45)], 3, hexc('#14142a', 0.8))
    ctx.restore()

def scope_mid(ctx, t):
    wl = 1350
    sea(ctx, wl, t, '#8a6a9a', '#2a2a6a')
    dz = t > 42.0
    if t < 50.5:
        x = 800 + (t - 30) * 12 if not dz else 800
        ship(ctx, x, wl, 700, t, dazz=dz, seed=6, smoke=0.8, explode=(smooth((t - 43.9) / 0.4) - smooth((t - 44.9) / 0.4)) if dz else 0,
             ink_alpha=1.0 if not (45.0 < t < 48.4) else 0.15)
    else:
        # heading left really, but looks like turning right
        x = 800 - (t - 50.5) * 25
        ship(ctx, x, wl, 700, t, dazz=True, seed=6, smoke=0.8, face=-1)
        # ghost outline of what the captain thinks
        g = smooth((t - 52.0) / 0.6)
        if g > 0:
            ctx.save(); ctx.translate(x + 120 * g, 0)
            ctx.new_path(); ship_path(0, wl, 700, 1)(ctx); ctx.set_source_rgba(1, 0.35, 0.35, 0.95 * g); ctx.set_line_width(12); ctx.set_dash([26, 14]); ctx.stroke(); ctx.set_dash([])
            ctx.restore()
    if 48.4 < t < 50.5:
        # front looks like back: mirror flicker
        g = smooth((t - 48.9) / 0.5)
        ctx.save(); ctx.new_path(); ship_path(800, wl, 700, -1)(ctx); ctx.set_source_rgba(1, 0.35, 0.35, 0.95 * g); ctx.set_line_width(12); ctx.set_dash([26, 14]); ctx.stroke(); ctx.set_dash([]); ctx.restore()
    reticle(ctx, t)

SCOPE = dict(name='scope', bg=scope_bg, mid=scope_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.4)

# ============ CHART (top-down, night blue) ============
def topship(ctx, x, y, L, ang, dazz=True):
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang)
    p = poly([(-L / 2, -L * 0.07), (L * 0.3, -L * 0.08), (L / 2, 0), (L * 0.3, L * 0.08), (-L / 2, L * 0.07)])
    shape(ctx, p, hexc('#8a96a8'), lw=4)
    if dazz:
        ctx.save(); ctx.new_path(); p(ctx); ctx.clip()
        for k in range(12):
            ctx.new_path(); ctx.rectangle(-L / 2 + k * L / 12, -L, L / 24, 2 * L); ctx.set_source_rgba(*hexc('#1a1a2a')); ctx.fill()
        ctx.restore(); ctx.new_path(); p(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()

def chart_bg(ctx, t):
    shape(ctx, rect(-1200, -800, 4000, 4000), hexc('#1e3a6a'), ink=False, tex='noise', tex_alpha=0.5)
    for x in range(-1200, 2800, 120):
        line(ctx, [(x, -800), (x, 3200)], 2, hexc('#9ab8ff', 0.25))
    for y in range(-800, 3200, 120):
        line(ctx, [(-1200, y), (2800, y)], 2, hexc('#9ab8ff', 0.25))
    glow(ctx, 800, 1200, 1100, hexc('#ffc46a'), 0.18)

def chart_mid(ctx, t):
    # ship moving right across top; torpedo from bottom aims at predicted point but ship slower than guessed -> passes behind
    sx = 300 + (t - 35.6) * 70
    topship(ctx, sx, 900, 700, 0, dazz=True)
    wake(ctx, sx - 260, sx - 700, 900, t, 0.5)
    # torpedo track
    tx0, ty0 = 900, 2100
    u = clamp((t - 35.8) / 3.0)
    tx, ty = lerp(tx0, 1080, u), lerp(ty0, 700, u)
    line(ctx, [(tx0, ty0), (tx, ty)], 10, hexc('#ffffff', 0.6))
    shape(ctx, ellipse(tx, ty, 14, 30), hexc('#c9d6e6'), lw=3)
    # predicted aim cross
    shape(ctx, ellipse(1080, 900, 40, 40), (0, 0, 0, 0), lw=5)
    line(ctx, [(1040, 900), (1120, 900)], 5); line(ctx, [(1080, 860), (1080, 940)], 5)
    uboat_top = poly([(820, 2160), (980, 2160), (1010, 2100), (980, 2040), (820, 2040)])
    shape(ctx, uboat_top, hexc('#4a5a6a'), lw=4)

CHART = dict(name='chart', bg=chart_bg, mid=chart_mid, p_bg=0.7, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.0), bloom=0.5)

# ============ FLEET (day, many dazzle ships) ============
def fleet_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1300, [(0, hexc('#3f7fc8')), (1, hexc('#d8ecf6'))])
    for (x, y, s) in ((100, 400, 160), (1400, 250, 170), (800, 700, 100)):
        cloud(ctx, x + t * 8, y, s, hexc('#ffffff'), 0.95)

def fleet_mid(ctx, t):
    wl = 1250
    sea(ctx, wl, t, '#3a7aaa', '#1e3a6a')
    for i, (x, y, L) in enumerate(((200, wl + 40, 380), (1300, wl + 70, 420), (700, wl + 180, 560), (-100, wl + 380, 700), (1250, wl + 560, 820), (600, wl + 900, 1100))):
        ship(ctx, x + t * 20 * (1 + i * 0.1), y, L, t, dazz=True, seed=20 + i, smoke=0.8)
        wake(ctx, x + t * 20 * (1 + i * 0.1) - L * 0.45, x + t * 20 * (1 + i * 0.1) - L * 1.1, y + 6, t, 0.5)

FLEET = dict(name='fleet', bg=fleet_bg, mid=fleet_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.06, 0.05, 0.14), gain=(0.84, 0.82, 0.84), sat=1.2), bloom=0.35)

# ============ CLOSE: dazzle ship side (sunset) ============
def close_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1700, [(0, hexc('#4a4aa0')), (0.6, hexc('#d08ab0')), (1, hexc('#ffc89a'))])
    glow(ctx, 300, 1300, 500, hexc('#ffe3a0'), 0.7)

def close_mid(ctx, t):
    wl = 1600
    sea(ctx, wl, t, '#8a6a9a', '#2a2a6a')
    ex = smooth((t - 43.9) / 0.5) * (1 - smooth((t - 44.9) / 0.6))
    ship(ctx, 800, wl, 1700, t, dazz=True, seed=8, smoke=0.6, explode=ex, ink_alpha=1 - 0.85 * smooth((t - 46.5) / 0.5))
    sea(ctx, wl + 30, t, '#8a6a9a', '#2a2a6a', y1=wl + 200)

CLOSE = dict(name='close', bg=close_bg, mid=close_mid, p_bg=0.4, anchor=(800, 1300),
             grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.4)

# ============ PAYOFF: torpedo passes behind stern (sunset, low angle) ============
def pay_bg(ctx, t):
    sky(ctx, -1200, -1500, 2800, 1500, [(0, hexc('#4a3a9a')), (0.55, hexc('#e08aa0')), (1, hexc('#ffd09a'))])
    glow(ctx, 1300, 1250, 500, hexc('#ffe3a0'), 0.8)
    shape(ctx, ellipse(1300, 1250, 100, 100), hexc('#fff4d6'), ink=False)

def pay_mid(ctx, t):
    wl = 1350
    sea(ctx, wl, t, '#8a6a9a', '#2a2a6a')
    swl = wl + 230
    sx = 1000 + (t - 53.8) * 70
    stern = sx - 500
    # torpedo track: from front-left, crossing behind the stern into the distance
    u = clamp((t - 54.6) / 3.0)
    x0, y0 = -200, 2700
    xe, ye = stern - 260, swl - 120
    x1, y1 = lerp(x0, xe, u), lerp(y0, ye, u)
    for k in range(40):
        v = k / 39
        xx, yy = lerp(x0, x1, v), lerp(y0, y1, v)
        sz = lerp(1.0, 0.45, (yy - ye) / (y0 - ye) if y0 != ye else 0) if False else 1 - 0.55 * (1 - (yy - ye) / (y0 - ye))
        shape(ctx, ellipse(xx + math.sin(t * 9 + k) * 4, yy, 34 * sz, 12 * sz), hexc('#ffffff', 0.7 * v), ink=False)
    ship(ctx, sx, swl, 1000, t, dazz=True, seed=6, smoke=1.0)
    wake(ctx, sx - 480, sx - 1000, swl + 8, t)
    if 0 < u < 1:
        shape(ctx, ellipse(x1, y1, 26, 10), hexc('#c9d6e6'), lw=3)

PAY = dict(name='pay', bg=pay_bg, mid=pay_mid, p_bg=0.4, anchor=(800, 1300),
           grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.45)

SHOTS = [
    (DOCK, 0.0, (520, 1250, 1.0), (560, 1230, 1.1), 0),
    (HARBOR, 2.55, (800, 1450, 0.75), (850, 1420, 0.82), 0),
    (DOCK, 5.75, (700, 2050, 1.0), (900, 2030, 1.08), 5),
    (NIGHT, 8.45, (800, 1350, 0.8), (750, 1350, 0.9), 0),
    (NIGHT, 11.6, (560, 1550, 1.4), (580, 1540, 1.5), 0),
    (OCEAN, 13.25, (800, 1350, 0.7), (800, 1330, 0.85), 0),
    (OCEAN, 15.5, (800, 1300, 1.0), (780, 1280, 1.1), 0),
    (STUDIO, 18.6, (900, 1450, 0.75), (900, 1400, 0.85), 0),
    (STUDIO, 21.7, (700, 1400, 1.6), (700, 1380, 1.75), 5),
    (STUDIO, 24.15, (1450, 1400, 1.2), (1470, 1380, 1.3), 5),
    (CTRL, 27.05, (720, 1300, 1.0), (720, 1260, 1.1), 0),
    (SCOPE, 30.1, (800, 1300, 1.0), (800, 1300, 1.0), 0),
    (CHART, 35.6, (900, 1350, 0.72), (900, 1300, 0.8), 0),
    (FLEET, 39.2, (800, 1500, 0.62), (800, 1450, 0.7), 0),
    (CLOSE, 42.0, (800, 1350, 0.75), (800, 1350, 0.82), 0),
    (CLOSE, 44.95, (1450, 1430, 1.6), (1490, 1420, 1.7), 0),
    (SCOPE, 48.4, (800, 1300, 1.0), (800, 1300, 1.0), 0),
    (PAY, 53.8, (750, 1500, 0.75), (900, 1500, 0.8), 0),
]
TRANS = {1: 'whipL', 2: 'whipL', 3: 'dissolve', 5: 'dissolve', 7: 'dissolve', 10: 'dissolve', 11: 'whipL', 12: 'dissolve', 13: 'dissolve', 14: 'dissolve', 16: 'whipL', 17: 'dissolve'}
SHAKES = [(10.0, 20, 0.4)]

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, env_ad, SR, sfx_buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'env_ad', 'SR', 'sfx')]
    def seawash(t0, t1, g=0.05):
        n = int((t1 - t0) * SR)
        x = G['lp'](noise(t1 - t0), 700)
        tt = np.arange(n) / SR
        place(sfx_buf, x * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * tt)), t0, g)
    crowd(0.0, 5.8, 0.04)
    for k in range(8):
        whoosh(0.3 + k * 0.33, 0.2, 0.03)   # brush strokes
    crowd(5.8, 8.5, 0.12, 0.6)
    seawash(8.45, 18.6, 0.06)
    thud(10.0, 0.8, 50); whoosh(10.0, 1.2, 0.2)
    whoosh(13.25, 0.5, 0.1)
    seawash(27.0, 58.2, 0.04)
    for k in range(6):
        clank(21.8 + k * 0.4, 0.04, 900)  # turntable clicks
    clank(29.3, 0.15, 600)  # periscope up
    whoosh(30.1, 0.3, 0.2); whoosh(48.4, 0.3, 0.2)
    whoosh(36.0, 2.5, 0.05)
    whoosh(44.1, 0.4, 0.15); whoosh(44.9, 0.4, 0.12)
    thud(54.6, 0.35, 90)   # torpedo launch
    whoosh(56.5, 1.8, 0.12)
