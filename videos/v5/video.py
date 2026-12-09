from common import *
from scenes1 import sky, cloud, particles, crowd, floor_planks, bricks

DUR = 60.2
TURN, REVEAL, PAYOFF = 32.5, 40.1, 57.2

ENG = {'specs': 1, 'cap': '#e0b040'}
ENG_COAT = '#3a5a8a'
WORKER = {'cap': '#e0b040'}
WORKER_COAT = '#d8742a'
MARBLE = '#f0ead8'
G = 1900
TXC, TW, TH = 800, 300, 1080

def phase(t):
    if t < 21.4:
        return 0.0
    if t < 29.4:
        return 0.5
    return 1.0

def sky_stops(p):
    return {0.0: [(0, hexc('#3f7fc8')), (0.7, hexc('#9cc8ea')), (1, hexc('#e8f0f2'))],
            0.5: [(0, hexc('#5a4aa0')), (0.55, hexc('#e08aa0')), (1, hexc('#ffc89a'))],
            1.0: [(0, hexc('#0f1640')), (0.6, hexc('#2a3a8a')), (1, hexc('#5a4a90'))]}[p]

def lean(t):
    a = 5.5
    a += 0.5 * smooth((t - 30.5) / 0.35)
    a -= 1.1 * smooth((t - 44.6) / 7.0)
    return a

def tower(ctx, x, base, ang_deg, lit=False, w=TW, h=TH, ghost=False):
    a = math.radians(ang_deg)
    ctx.save(); ctx.translate(x + w / 2, base); ctx.rotate(a); ctx.translate(-(x + w / 2), -base)
    if ghost:
        ctx.new_path(); ctx.rectangle(x - w / 2, base - h, w, h); ctx.rectangle(x - w * 0.4, base - h - 140, w * 0.8, 140)
        ctx.set_source_rgba(1, 0.4, 0.4, 0.9); ctx.set_line_width(8); ctx.set_dash([24, 14]); ctx.stroke(); ctx.set_dash([])
        ctx.restore(); return
    shape(ctx, rect(x - w / 2, base - h, w, h), hexc(MARBLE), lw=6, tex='streak', tex_alpha=0.35)
    # shading for roundness
    ctx.rectangle(x + w * 0.15, base - h, w * 0.35, h); ctx.set_source_rgba(0.5, 0.45, 0.6, 0.18); ctx.fill()
    tiers = 7
    th = h / tiers
    for k in range(tiers):
        y0 = base - (k + 1) * th
        line(ctx, [(x - w / 2, y0), (x + w / 2, y0)], 5)
        n = 3 if k == 0 else 5
        for i in range(n):
            ax = x - w / 2 + (i + 0.5) * w / n
            shape(ctx, rrect(ax - w / n * 0.3, y0 + th * 0.15, w / n * 0.6, th * 0.75, w / n * 0.3),
                  hexc('#ffd28a' if lit and (i + k) % 2 else '#8a8aa0'), lw=3)
    # bell chamber
    shape(ctx, rect(x - w * 0.4, base - h - 140, w * 0.8, 140), hexc(MARBLE), lw=6, tex='streak', tex_alpha=0.35)
    for i in range(4):
        shape(ctx, rrect(x - w * 0.33 + i * w * 0.17, base - h - 120, w * 0.1, 90, 15), hexc('#ffd28a' if lit else '#6a6a80'), lw=3)
    shape(ctx, rect(x - w * 0.44, base - h - 150, w * 0.88, 16), hexc('#d8d0c0'), lw=4)
    if lit:
        glow(ctx, x, base - h / 2, h * 0.8, hexc('#ffe0a0'), 0.35)
    ctx.restore()

def lead_stack(ctx, x, base, n, s=1.0):
    for k in range(n):
        row, col = divmod(k, 3)
        shape(ctx, rect(x - 150 * s + col * 100 * s, base - (row + 1) * 40 * s, 95 * s, 38 * s), hexc('#5a5a6a'), lw=3 * s, tex='noise')

def gauge_arrow(ctx, x0, y0, x1, y1, col, lw=10):
    line(ctx, [(x0, y0), (x1, y1)], lw, col)
    a = math.atan2(y1 - y0, x1 - x0)
    shape(ctx, poly([(x1 + math.cos(a) * 40, y1 + math.sin(a) * 40), (x1 + math.cos(a + 2.4) * 40, y1 + math.sin(a + 2.4) * 40), (x1 + math.cos(a - 2.4) * 40, y1 + math.sin(a - 2.4) * 40)]), col, ink=False)

# ================= PIAZZA =================
def piazza_bg(ctx, t):
    p = phase(t)
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(p))
    if p == 0:
        for (x, y, s) in ((-100, 300, 160), (1400, 150, 180), (600, -100, 120)):
            cloud(ctx, x + t * 12, y, s, hexc('#ffffff'), 0.9)
    elif p == 0.5:
        glow(ctx, 1600, 1500, 700, hexc('#ffe3a0'), 0.8)
        for (x, y) in ((0, 400), (1300, 200)):
            cloud(ctx, x + t * 8, y, 150, hexc('#f4b0c0'), 0.8)
    else:
        rng = np.random.default_rng(3)
        for k in range(70):
            shape(ctx, ellipse(rng.uniform(-1600, 3200), rng.uniform(-1500, 1300), 3, 3), hexc('#ffffff', 0.7), ink=False)
        shape(ctx, ellipse(1450, 150, 80, 80), hexc('#f4f6ff'), ink=False); glow(ctx, 1450, 150, 300, hexc('#dfe8ff'), 0.4)
    # cathedral on the left, cypresses
    shape(ctx, rect(-1500, 1300, 1100, 600), hexc(MARBLE), lw=5, tex='streak', tex_alpha=0.3)
    shape(ctx, poly([(-1520, 1300), (-950, 1050), (-380, 1300)]), hexc('#d8d0c0'), lw=5)
    for i in range(8):
        shape(ctx, rrect(-1440 + i * 130, 1420, 70, 160, 35), hexc('#ffd28a' if p == 1 else '#8a8aa0'), lw=3)
    for x in (1700, 1850, 2050):
        shape(ctx, ellipse(x, 1650, 60, 260), hexc('#2a4a3a'), lw=4)

def piazza_mid(ctx, t):
    p = phase(t)
    shape(ctx, rect(-1600, G, 4800, 1700), hexc('#6aa04a' if p == 0 else ('#7a8a4a' if p == 0.5 else '#2a4a3a')), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, poly([(-1600, G + 260), (3200, G + 200), (3200, G + 420), (-1600, G + 480)]), hexc('#d8c8a8' if p < 1 else '#6a6a7a'), lw=4, tex='noise')
    lit = p == 1
    # ghost of the old lean during the comeback
    if t > 49.3:
        tower(ctx, TXC, G, 5.5 + 0.5, ghost=True)
    tower(ctx, TXC, G, lean(t), lit=lit)
    # lead on the north (left) side
    if t > 21.4:
        n = int(lerp(0, 12, smooth((t - 22.2) / 2.0)))
        lead_stack(ctx, TXC - 330, G, n)
        if 21.4 < t < 24.6:
            line(ctx, [(TXC - 900, -1500), (TXC - 900, G)], 22, hexc('#e0b040'))
            line(ctx, [(TXC - 900, -400), (TXC - 250, -400)], 18, hexc('#e0b040'))
            line(ctx, [(TXC - 250, -400), (TXC - 250, G - 600 + 300 * math.sin(t * 2))], 4)
            shape(ctx, rect(TXC - 300, G - 600 + 300 * math.sin(t * 2), 100, 40), hexc('#5a5a6a'), lw=3)
    # freezing pipes
    if 27.4 < t < 32.5:
        for k in range(4):
            line(ctx, [(TXC - 700 + k * 30, G + 60), (TXC - 400, G - 10)], 10, hexc('#dfe8f4'))
        for k in range(8):
            u = ((t * 0.7 + k / 8) % 1)
            shape(ctx, ellipse(TXC - 450 + k * 30, G - 30 - u * 200, 50 + 60 * u, 30 + 30 * u), hexc('#ffffff', 0.6 * (1 - u)), ink=False)
    if 30.5 < t < 32.5:
        g = smooth((t - 30.6) / 0.2)
        gauge_arrow(ctx, TXC + 500, 800, TXC + 720, 800, hexc('#ff5a5a', g), 14)
    # drill rig at north side
    if t < 7.8 or 32.4 < t < 40:
        line(ctx, [(TXC - 900, G - 200), (TXC - 420, G + 60)], 30, hexc('#5a6a7a'))
        shape(ctx, rect(TXC - 1050, G - 300, 250, 300), hexc('#e0b040'), lw=5, tex='noise')
        if p == 1:
            glow(ctx, TXC - 900, G - 500, 600, hexc('#fff0c0'), 0.5)
            line(ctx, [(TXC - 1100, G), (TXC - 1100, G - 600)], 10)
            shape(ctx, rect(TXC - 1160, G - 660, 120, 60), hexc('#fff4d0'), lw=4)
    # closed gate (1990)
    if 15.3 < t < 19.4:
        for k in range(14):
            line(ctx, [(-400 + k * 150, G + 500), (-400 + k * 150, G + 120)], 12, hexc('#3a3a4a'))
        line(ctx, [(-450, G + 160), (1700, G + 160)], 12, hexc('#3a3a4a'))
        shape(ctx, rect(450, G + 180, 360, 150), hexc('#c8323c'), lw=5)
        text(ctx, 'CHIUSO', 630, G + 255, 80, hexc('#ffffff'), font='DejaVu Sans')
        if t > 15.5:
            text(ctx, '1990', TXC, 400, 160, hexc('#ffe08a'), ink=INK, inkw=10)
    # top displacement label
    if 49.3 < t < 52.5:
        g = smooth((t - 50.4) / 0.4)
        y = G - TH - 80
        gauge_arrow(ctx, TXC + 270, y - 200, TXC + 160, y - 200, hexc('#8aff9a', g), 14)
        text(ctx, '-40 cm', TXC + 230, y - 300, 90, hexc('#8aff9a', g), font='DejaVu Sans', ink=INK, inkw=8)
    # tourists
    mood = 'laugh' if 7.7 < t < 10.2 else ('cheer' if t > 52.5 else 'murmur')
    rng = np.random.default_rng(12)
    if not (15.3 < t < 19.4):
        for k in range(5):
            x = 1150 + k * 200 if k < 3 else -350 + (k - 3) * 220
            y = G + 380 + (k % 2) * 50
            hold = k in (0, 3)
            pose = dict(face=-1 if x > TXC else 1, mouth='smile', look=(0, -0.2))
            if hold:
                pose.update(armR=150, elbR=-20) if x < TXC else pose.update(armL=150, elbL=-20)
            if mood == 'laugh':
                pose['mouth'] = 'open'
            person(ctx, x, y, 380, CROWD_COATS[k % len(CROWD_COATS)], CROWD_ACC[(k + 2) % len(CROWD_ACC)], pose)
    crowd(ctx, 61, [(G + 560, 460, 4, -800, 1800)], t, mood, 0.6, smooth((t - 56.5) / 1.5) * 0.6, bob=0.4)
    for lx in (-600, 2200):
        line(ctx, [(lx, G + 300), (lx, G - 260)], 12, hexc('#2a2a3a'))
        shape(ctx, rect(lx - 30, G - 320, 60, 70), hexc('#ffe08a' if p > 0.4 else '#d8d8c8'), lw=4)
        if p > 0.4:
            glow(ctx, lx, G - 285, 320, hexc('#ffc46a'), 0.6)
    particles(ctx, 4, 30, (-400, 600, 2000, 2400), t, size=3, a=0.25)

PIAZZA = dict(name='piazza', bg=piazza_bg, mid=piazza_mid, p_bg=0.5, anchor=(800, 1500),
              grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.84, 0.82, 0.84), sat=1.2), bloom=0.4)

# ================= SECTION: under the tower =================
SG = 1300

def section_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(phase(t)))

def section_mid(ctx, t):
    p = phase(t)
    # strata
    shape(ctx, rect(-1600, SG, 4800, 300), hexc('#c8a870'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, rect(-1600, SG + 300, 4800, 700), hexc('#7a8a9a'), lw=5, tex='noise', tex_alpha=0.6)
    shape(ctx, rect(-1600, SG + 1000, 4800, 2000), hexc('#a89070'), lw=5, tex='noise', tex_alpha=0.5)
    text(ctx, 'SAND', -300, SG + 150, 60, hexc('#5a4a30', 0.8), font='DejaVu Sans')
    text(ctx, 'SOFT CLAY', -300, SG + 650, 60, hexc('#2a3a4a', 0.8), font='DejaVu Sans')
    # tower foundation + tower (leaning right/south)
    a = lean(t)
    ctx.save(); ctx.translate(TXC + 300, SG); ctx.rotate(math.radians(a)); ctx.translate(-(TXC + 300), -SG)
    shape(ctx, rect(TXC - 300, SG, 600, 160), hexc('#b8b0a0'), lw=5, tex='noise')
    ctx.restore()
    tower(ctx, TXC, SG, a, lit=p == 1, w=500, h=1800)
    # holes where clay was removed (north side)
    gone = smooth((t - 36.5) / 3.0) if t > 36 else 0
    if t > 4.4:
        dr = smooth((t - 4.8) / 2.0) if t < 30 else 1
        ex, ey = lerp(-400, TXC - 250, dr), lerp(SG - 200, SG + 380, dr)
        line(ctx, [(-700, SG - 330), (ex, ey)], 36, hexc('#5a6a7a'))
        line(ctx, [(-700, SG - 330), (ex, ey)], 12, hexc('#8a9aaa'))
        shape(ctx, rect(-950, SG - 460, 300, 260), hexc('#e0b040'), lw=5, tex='noise')
        # clay chunks travelling out
        if 4.8 < t < 9 or 40 < t < 49 or t > 58:
            for k in range(6):
                u = ((t * 0.7 + k / 6) % 1)
                shape(ctx, ellipse(lerp(ex, -700, u), lerp(ey, SG - 330, u), 22, 16), hexc('#5a6a7a'), lw=2)
    for k in range(5):
        if gone > k / 5:
            shape(ctx, ellipse(TXC - 280 + k * 40, SG + 380 + (k % 2) * 30, 34, 22), hexc('#2a2a3a', 0.85), ink=False)
    # labels
    if 40.0 < t < 43.8:
        g1 = smooth((t - 41.3) / 0.3)
        text(ctx, 'LOW SIDE', TXC + 450, SG - 160, 120, hexc('#ffe08a', g1), font='DejaVu Sans', ink=INK, inkw=6)
        g2 = smooth((t - 42.1) / 0.3)
        text(ctx, 'TOO FIRM', TXC - 350, SG - 160, 120, hexc('#ff6a5a', g2), font='DejaVu Sans', ink=INK, inkw=6)
    if t > 45.4:
        g = smooth((t - 45.5) / 0.4)
        for k in range(3):
            yy = SG - 100 + ((t * 120 + k * 60) % 180)
            gauge_arrow(ctx, TXC - 250 + k * 70, yy - 80, TXC - 250 + k * 70, yy, hexc('#8aff9a', g), 10)

SECTION = dict(name='section', bg=section_bg, mid=section_mid, p_bg=0.4, anchor=(800, 1300),
               grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.92, 0.88, 0.9), sat=1.12), bloom=0.35)

# ================= TIMELINE: 800 years of leaning =================
def timeline_bg(ctx, t):
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#5a3a2a'), ink=False, tex='streak')
    glow(ctx, 800, 1200, 1200, hexc('#ffc46a'), 0.3)

def timeline_mid(ctx, t):
    shape(ctx, rect(-600, 200, 2800, 2400), hexc('#f0dcae'), lw=8, tex='noise', tex_alpha=0.5)
    u = smooth((t - 10.4) / 4.6)
    yr = int(lerp(1173, 1990, u))
    a = lerp(0.0, 5.5, u)
    sink = 120 * u
    shape(ctx, rect(-600, 1750, 2800, 850), hexc('#9aa0a8'), lw=5, tex='noise', tex_alpha=0.5)
    ctx.save(); ctx.rectangle(-600, 200, 2800, 1550 + sink * 0.0 + 1750 - 200 - 1550 + 0); ctx.restore()
    tower(ctx, TXC, 1750 + sink * 0.3, a, w=260, h=940)
    text(ctx, str(yr), TXC, 450, 170, hexc('#3a2a1a'))
    # angle readout
    text(ctx, f'{a:.1f}°', TXC + 600, 900, 110, hexc('#c8323c'), font='DejaVu Sans')

TIMELINE = dict(name='timeline', bg=timeline_bg, mid=timeline_mid, p_bg=0.8, anchor=(800, 1300),
                grade=dict(lift=(0.07, 0.05, 0.12), gain=(0.92, 0.88, 0.85), sat=1.1), bloom=0.3)

# ================= OFFICE: engineers, alarms, waiting =================
def office_bg(ctx, t):
    night = t > 29.4
    shape(ctx, rect(-1600, -1000, 4800, 4600), hexc('#4a5a7a' if night else '#7a8aaa'), ink=False, tex='streak', tex_alpha=0.3)
    shape(ctx, rrect(1150, 300, 420, 620, 20), (0, 0, 0, 0), lw=0)
    ctx.save(); ctx.new_path(); rrect(1150, 300, 420, 620, 20)(ctx); ctx.clip()
    sky(ctx, 1150, 300, 1570, 920, sky_stops(1.0 if night else 0.5))
    tower(ctx, 1360, 980, lean(t), lit=night, w=90, h=320)
    ctx.restore()
    ctx.new_path(); rrect(1150, 300, 420, 620, 20)(ctx); ctx.set_source_rgba(*INK); ctx.set_line_width(8); ctx.stroke()

def office_mid(ctx, t):
    night = t > 29.4
    floor_planks(ctx, 1700, 3600, 800, 1200, -1600, 3200, col='#8a6a4a')
    # chart on wall
    shape(ctx, rect(-100, 350, 900, 600), hexc('#f4ead2'), lw=6)
    pts = [(-50 + k * 40, 900 - 12 * k - (k * k) * 0.6) for k in range(21)]
    line(ctx, pts, 8, hexc('#c8323c'))
    if 19.3 < t < 21.5 and (t * 3) % 1 < 0.6:
        glow(ctx, 350, 300, 500, hexc('#ff4a4a'), 0.6)
        shape(ctx, ellipse(350, 280, 50, 50), hexc('#ff4a4a'), lw=4)
    # desk + lamp
    shape(ctx, rect(-200, 1500, 1300, 50), hexc('#6b3f25'), lw=4, tex='streak')
    line(ctx, [(900, 1500), (950, 1250)], 8); shape(ctx, poly([(880, 1250), (1040, 1250), (990, 1190)]), hexc('#3a5a4a'), lw=3)
    if night:
        glow(ctx, 960, 1300, 600, hexc('#ffc46a'), 0.6)
    # engineers
    alarm = 19.3 < t < 21.5
    idea = 32.4 < t < 34.6
    wait = t > 39
    person(ctx, 150, 1800, 620, ENG_COAT, ENG, dict(face=1, armR=150 if alarm or idea else 30, elbR=-20, armL=30, mouth='o' if alarm else ('smile' if idea else 'flat'), look=(0.3, -0.2)))
    person(ctx, 650, 1820, 600, '#5a4a6a', {'specs': 1, 'beard': 1}, dict(face=-1, armL=110 if alarm else 30, elbL=-120, mouth='o' if alarm else 'flat', look=(-0.3, 0)))
    if idea:
        g = smooth((t - 32.6) / 0.3)
        shape(ctx, ellipse(200, 950, 80 * g + 1, 100 * g + 1), hexc('#fff0a0'), lw=5)
        glow(ctx, 200, 950, 300, hexc('#fff0a0'), 0.7 * g)
    if wait:
        shape(ctx, poly([(560, 1460), (620, 1460), (610, 1500), (570, 1500)]), hexc('#ffffff'), lw=3)
        text(ctx, '...', 400, 1000, 140, hexc('#ffffff'), font='DejaVu Sans', ink=INK, inkw=6)

OFFICE = dict(name='office', bg=office_bg, mid=office_mid, p_bg=0.85, anchor=(800, 1300),
              grade=dict(lift=(0.08, 0.04, 0.12), gain=(0.98, 0.92, 0.88), sat=1.1), bloom=0.5)

# ================= SEESAW =================
def seesaw_bg(ctx, t):
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(0.5))
    glow(ctx, 1500, 1500, 600, hexc('#ffe3a0'), 0.8)

def seesaw_mid(ctx, t):
    shape(ctx, rect(-1600, 1800, 4800, 1800), hexc('#7a8a4a'), lw=5, tex='noise', tex_alpha=0.5)
    shape(ctx, poly([(700, 1800), (900, 1800), (800, 1600)]), hexc('#c8323c'), lw=5)
    tilt = lerp(0.22, 0.06, smooth((t - 25.2) / 0.8))
    ctx.save(); ctx.translate(800, 1600); ctx.rotate(-tilt)
    shape(ctx, rect(-650, -30, 1300, 40), hexc('#a8743f'), lw=5, tex='streak')
    # tower-ish heavy kid on right (low), weight being placed on left
    person(ctx, 520, -30, 420, '#3a5a8a', {'cap': '#c8323c'}, dict(face=-1, mouth='o', armL=60))
    if t > 25.0:
        lead_stack(ctx, -470, -30, 5, 0.9)
    ctx.restore()

SEESAW = dict(name='seesaw', bg=seesaw_bg, mid=seesaw_mid, p_bg=0.4, anchor=(800, 1300),
              grade=dict(lift=(0.07, 0.05, 0.15), gain=(0.9, 0.86, 0.88), sat=1.15), bloom=0.4)

# ================= DRILL: close on the rig =================
def drill_bg(ctx, t):
    night = t > 29.4
    sky(ctx, -1600, -1500, 3200, 3000, sky_stops(1.0 if night else 0.0))
    # the tower base looms on the right
    shape(ctx, rect(1300, -1500, 900, 3200), hexc(MARBLE), lw=6, tex='streak', tex_alpha=0.35)
    for k in range(3):
        shape(ctx, rrect(1380 + k * 260, 200, 160, 500, 80), hexc('#8a8aa0'), lw=4)
    if night:
        glow(ctx, 900, 900, 900, hexc('#fff0c0'), 0.5)

def drill_mid(ctx, t):
    shape(ctx, rect(-1600, 1700, 4800, 1900), hexc('#c8a870'), lw=5, tex='noise', tex_alpha=0.5)
    # trench + angled tube going under the tower
    shape(ctx, poly([(300, 1700), (1500, 1700), (1500, 2300), (500, 2300)]), hexc('#7a8a9a'), lw=5, tex='noise')
    push = smooth((t - 34.6) / 1.2) if t > 30 else smooth((t - 1.9) / 1.2)
    tip = (lerp(800, 1450, push), lerp(1750, 2150, push))
    line(ctx, [(-200, 1350), tip], 60, hexc('#5a6a7a'))
    # auger spiral
    for k in range(18):
        u = k / 17
        x, y = lerp(-200, tip[0], u), lerp(1350, tip[1], u)
        off = 30 * math.sin(k * 1.4 + t * 12)
        line(ctx, [(x - 10, y - off), (x + 10, y + off)], 8, hexc('#c8ccd8'))
    shape(ctx, rect(-600, 1150, 500, 380), hexc('#e0b040'), lw=6, tex='noise')
    shape(ctx, ellipse(-350, 1340, 70, 70), hexc('#3a3a4a'), lw=5)
    # buckets of clay
    nb = int(lerp(0, 4, smooth((t - 37.3) / 1.6))) if t > 30 else 0
    for k in range(nb):
        bx = -500 + k * 170
        shape(ctx, poly([(bx - 60, 1580), (bx + 60, 1580), (bx + 45, 1700), (bx - 45, 1700)]), hexc('#3a6a9a'), lw=4)
        shape(ctx, ellipse(bx, 1580, 60, 22), hexc('#7a8a9a'), lw=3)
    if t > 36.8 or t < 7:
        person(ctx, 250, 1720, 560, WORKER_COAT, WORKER, dict(face=-1, armL=70, elbL=-80, armR=60, elbR=-80, look=(-0.3, 0.3), mouth='flat'))

DRILL = dict(name='drill', bg=drill_bg, mid=drill_mid, p_bg=0.5, anchor=(800, 1400),
             grade=dict(lift=(0.07, 0.05, 0.14), gain=(0.95, 0.92, 0.92), sat=1.12), bloom=0.5)

SHOTS = [
    (PIAZZA, 0.0, (800, 1250, 0.55), (800, 1300, 0.6), 0),
    (DRILL, 1.85, (500, 1500, 0.75), (550, 1500, 0.82), 0),
    (PIAZZA, 3.15, (850, 1200, 0.8), (850, 1350, 0.88), 0),
    (SECTION, 4.45, (500, 1200, 0.6), (450, 1250, 0.66), 0),
    (PIAZZA, 7.85, (1350, 2050, 1.0), (1350, 2030, 1.08), 0),
    (TIMELINE, 10.15, (800, 1300, 0.66), (800, 1300, 0.72), 0),
    (TIMELINE, 12.45, (850, 1300, 0.9), (850, 1300, 0.98), 0),
    (PIAZZA, 15.35, (700, 1700, 0.62), (700, 1720, 0.68), 0),
    (OFFICE, 19.35, (500, 1150, 0.75), (500, 1150, 0.82), 0),
    (PIAZZA, 21.45, (500, 1350, 0.6), (500, 1400, 0.66), 0),
    (PIAZZA, 23.4, (500, 1800, 1.1), (520, 1800, 1.18), 0),
    (SEESAW, 24.65, (800, 1500, 0.85), (800, 1500, 0.92), 0),
    (PIAZZA, 26.25, (850, 1300, 0.6), (850, 1300, 0.64), 0),
    (PIAZZA, 27.45, (400, 1750, 1.0), (380, 1750, 1.08), 0),
    (PIAZZA, 29.45, (850, 1250, 0.6), (900, 1250, 0.64), 0),
    (OFFICE, 32.45, (400, 1150, 0.8), (400, 1150, 0.88), 0),
    (DRILL, 34.55, (600, 1500, 0.7), (650, 1520, 0.76), 0),
    (DRILL, 37.25, (-200, 1550, 1.05), (-150, 1550, 1.12), 0),
    (OFFICE, 39.15, (500, 1200, 0.8), (500, 1200, 0.86), 0),
    (SECTION, 40.05, (700, 1100, 0.58), (700, 1100, 0.62), 0),
    (SECTION, 43.85, (550, 1500, 0.95), (550, 1480, 1.02), 0),
    (PIAZZA, 47.2, (850, 1250, 0.58), (850, 1250, 0.62), 0),
    (PIAZZA, 49.35, (950, 900, 0.95), (950, 900, 1.02), 0),
    (PIAZZA, 52.55, (800, 1500, 0.6), (800, 1500, 0.65), 0),
    (PIAZZA, 54.95, (1300, 1950, 0.95), (1300, 1930, 1.02), 0),
    (PIAZZA, 57.15, (800, 1250, 0.52), (800, 1300, 0.58), 0),
    (SECTION, 58.4, (650, 1300, 0.75), (650, 1300, 0.8), 0),
]
TRANS = {1: 'whipL', 2: 'whipL', 3: 'dissolve', 5: 'dissolve', 7: 'dissolve', 8: 'dissolve', 9: 'dissolve', 11: 'whipL', 12: 'whipL',
         14: 'dissolve', 15: 'dissolve', 16: 'dissolve', 18: 'dissolve', 19: 'dissolve', 21: 'dissolve', 23: 'dissolve', 25: 'dissolve', 26: 'dissolve'}
SHAKES = [(30.6, 22, 0.5)]

def sfx(G_):
    crowd, whoosh, thud, clank, snap, crackle, crash, place, noise, bp, lp, env_ad, SR, buf = [G_[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'crash', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def drill(t0, t1, g=0.05):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * 95 * tt)) * 0.5 + bp(noise(t1 - t0), 400, 1600)[:n]
        place(buf, lp(x, 1800) * (0.8 + 0.2 * np.sin(2 * np.pi * 6 * tt)), t0, g)
    def hiss(t0, t1, g=0.04):
        place(buf, bp(noise(t1 - t0), 3000, 8000), t0, g)
    def alarm(t0, t1, g=0.05):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        f = np.where((tt * 3) % 1 < 0.5, 880, 660)
        place(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6, t0, g)
    crowd(0.0, 7.8, 0.04)
    drill(1.9, 3.1, 0.06); drill(4.5, 7.8, 0.04)
    crowd(7.8, 10.1, 0.12, 0.6)
    for k in range(5):
        clank(15.6 + k * 0.25, 0.08, 300)   # gate
    alarm(19.4, 21.4, 0.04)
    for k in range(10):
        thud(22.2 + k * 0.2, 0.12, 90); clank(22.25 + k * 0.2, 0.05, 260)
    thud(25.3, 0.25, 70)
    hiss(27.5, 30.5, 0.03)
    thud(30.6, 0.9, 45); crash(30.65, 0.25); whoosh(30.5, 0.6, 0.15)
    snap(32.7, 0.15)
    drill(34.6, 39.1, 0.05)
    for k in range(4):
        thud(37.5 + k * 0.4, 0.1, 160)
    drill(40.1, 43.8, 0.02)
    for k in range(6):
        thud(45.4 + k * 0.5, 0.06, 60)
    whoosh(47.2, 4.0, 0.05)
    crowd(52.5, 60.2, 0.07, 0.7)
    thud(59.1, 0.3, 55)
