from common import *

OTIS = {'tophat': 1, 'beard': 1, 'bowtie': 1}
OTIS_COAT = '#2f6d7a'

def crowd(ctx, seed, rows, t, mood='idle', look_up=0.0, cheer=0.0, bob=0.0, scene_x=(0, 1600)):
    rng = np.random.default_rng(seed)
    for (y, h, n, x0, x1) in rows:
        xs = np.linspace(x0, x1, n) + rng.uniform(-0.18, 0.18, n) * (x1 - x0) / max(n, 1)
        for i, x in enumerate(xs):
            r = rng.random(6)
            coat = CROWD_COATS[int(r[0] * len(CROWD_COATS))]
            acc = dict(CROWD_ACC[int(r[1] * len(CROWD_ACC))])
            hh = h * (0.9 + 0.2 * r[2])
            face = 1 if r[3] > 0.5 else -1
            ph = r[4] * 6.28
            pose = dict(face=face, armL=10 + 8 * r[5], armR=10 + 8 * r[4], look=(0, -0.18 * look_up))
            yy = y + math.sin(t * 9 + ph) * bob * hh * 0.015
            if mood == 'laugh':
                pose['mouth'] = 'smile' if r[5] > 0.35 else 'open'
                yy -= abs(math.sin(t * 11 + ph)) * hh * 0.02
                if r[2] > 0.8:
                    pose['armR' if face > 0 else 'armL'] = 150
            elif mood == 'gasp':
                pose['mouth'] = 'o'
                if r[2] > 0.6:
                    pose['armL'] = 150; pose['elbL'] = 90; pose['armR'] = 150; pose['elbR'] = 90
            elif mood == 'cheer':
                c = clamp(cheer * (1.2 - r[5] * 0.4))
                pose['mouth'] = 'open' if r[3] > 0.3 else 'smile'
                up = c * (150 + 20 * math.sin(t * 12 + ph))
                pose['armL'] = lerp(12, up, c); pose['armR'] = lerp(12, 165, c)
                yy -= abs(math.sin(t * 10 + ph)) * hh * 0.04 * c
            elif mood == 'murmur':
                pose['mouth'] = 'o' if math.sin(t * 6 + ph * 3) > 0.6 else 'flat'
                pose['look'] = (0.1 * math.sin(t + ph), -0.18 * look_up)
            person(ctx, x, yy, hh, coat, acc, pose)

def floor_planks(ctx, y0, y1, vpx, vpy, x0, x1, col='#c98d55', n=26):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False, tex='streak', tex_alpha=0.5, tex_sx=2)
    # converging lines
    for k in range(n + 1):
        xb = lerp(x0 - 1200, x1 + 1200, k / n)
        # intersection with y0 of line from vp to (xb,y1)
        tt = (y0 - vpy) / (y1 - vpy)
        xa = vpx + (xb - vpx) * tt
        line(ctx, [(xa, y0), (xb, y1)], 2.2, hexc('#6b3f25', 0.6))
    # cross seams
    for k in range(1, 9):
        yy = y0 + (y1 - y0) * (k / 9) ** 1.6
        line(ctx, [(x0, yy), (x1, yy)], 1.2, hexc('#6b3f25', 0.25))
    ctx.save(); ctx.rectangle(x0, y0, x1 - x0, y1 - y0); ctx.clip()
    ctx.set_source(lingrad(0, y0, 0, y0 + 300, [(0, hexc('#2a1d3a', 0.35)), (1, hexc('#2a1d3a', 0))])); ctx.paint(); ctx.restore()
    line(ctx, [(x0, y0), (x1, y0)], 4)

def bricks(ctx, x0, y0, x1, y1, col='#b5563f', bw=64, bh=26, mort='#6e3a35'):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False, tex='noise', tex_alpha=0.6, tex_sx=1.5)
    ctx.save(); ctx.rectangle(x0, y0, x1 - x0, y1 - y0); ctx.clip()
    ctx.set_source_rgba(*hexc(mort, 0.55)); ctx.set_line_width(2.2)
    r = 0
    y = y0
    while y < y1:
        ctx.move_to(x0, y); ctx.line_to(x1, y)
        off = (bw / 2) if r % 2 else 0
        x = x0 - off
        while x < x1:
            ctx.move_to(x, y); ctx.line_to(x, y + bh); x += bw
        y += bh; r += 1
    ctx.stroke(); ctx.restore()

def guide_rail(ctx, x, y0, y1, side, w=44, teeth=True, col='#3c5a78', tooth=40):
    shape(ctx, rect(x - w / 2, y0, w, y1 - y0), hexc(col), lw=3.5, tex='noise', tex_alpha=0.35)
    line(ctx, [(x - w / 2 + 8, y0), (x - w / 2 + 8, y1)], 3, hexc('#8fb0cf', 0.6))
    if teeth:
        # side: +1 means teeth on right face
        xf = x + side * w / 2
        pts = [(xf, y0)]
        y = y0
        while y < y1 - tooth:
            pts += [(xf + side * 16, y + tooth * 0.85), (xf, y + tooth)]
            y += tooth
        pts += [(xf, y1)]
        def f(c):
            c.move_to(*pts[0])
            for p in pts[1:]:
                c.line_to(*p)
            c.close_path()
        shape(ctx, f, hexc('#5b7a9a'), lw=2.5)

def spring_arc(ctx, cx, y, half, bend, lw_core=16):
    ctx.new_path()
    ctx.move_to(cx - half, y)
    ctx.curve_to(cx - half * 0.4, y - bend, cx + half * 0.4, y - bend, cx + half, y)
    ctx.set_source_rgba(*INK); ctx.set_line_width(lw_core + 7); ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke_preserve()
    ctx.set_source_rgba(*hexc('#8ea6c4')); ctx.set_line_width(lw_core); ctx.stroke_preserve()
    ctx.set_source_rgba(1, 1, 1, 0.5); ctx.set_line_width(lw_core * 0.25); ctx.stroke()
    return (cx, y - bend * 0.75)

def rope(ctx, pts, lw=9, col='#d9b47a', slack=0.0, t=0.0, waves=3):
    """rope through pts (2 points); slack adds sine wobble"""
    (x0, y0), (x1, y1) = pts
    n = 30
    ctx.new_path()
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) + 1e-6
    nx, ny = -dy / L, dx / L
    for i in range(n + 1):
        u = i / n
        off = math.sin(u * PI * waves + t * 14) * slack * math.sin(u * PI)
        px, py = x0 + dx * u + nx * off, y0 + dy * u + ny * off
        if i == 0:
            ctx.move_to(px, py)
        else:
            ctx.line_to(px, py)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_source_rgba(*INK); ctx.set_line_width(lw + 5); ctx.stroke_preserve()
    ctx.set_source_rgba(*hexc(col)); ctx.set_line_width(lw); ctx.stroke_preserve()
    ctx.set_dash([7, 9], t * 0)
    ctx.set_source_rgba(*hexc('#8a6a3a', 0.7)); ctx.set_line_width(lw * 0.4); ctx.stroke()
    ctx.set_dash([])

def sky(ctx, x0, y0, x1, y1, stops):
    ctx.rectangle(x0, y0, x1 - x0, y1 - y0)
    ctx.set_source(lingrad(0, y0, 0, y1, stops)); ctx.fill()

def cloud(ctx, x, y, s, col, a=1.0):
    def f(c):
        for dx, dy, r in ((0, 0, 1), (0.9, 0.2, 0.75), (-0.9, 0.25, 0.7), (0.4, -0.45, 0.7), (-0.4, -0.35, 0.6)):
            c.new_sub_path(); c.arc(x + dx * s, y + dy * s, r * s, 0, 2 * PI)
    ctx.new_path(); f(ctx); ctx.set_source_rgba(*col[:3], a); ctx.fill()

def particles(ctx, seed, n, box, t, col=(1, 0.95, 0.8), size=3, drift=(8, -10), a=0.5):
    rng = np.random.default_rng(seed)
    x0, y0, x1, y1 = box
    ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD)
    for i in range(n):
        r = rng.random(4)
        x = x0 + ((r[0] * (x1 - x0) + drift[0] * t * (0.5 + r[2])) % (x1 - x0))
        y = y0 + ((r[1] * (y1 - y0) + drift[1] * t * (0.5 + r[3])) % (y1 - y0))
        tw = 0.5 + 0.5 * math.sin(t * 3 + r[2] * 20)
        ctx.arc(x, y, size * (0.5 + r[3]), 0, 2 * PI)
        ctx.set_source_rgba(*col, a * tw); ctx.fill()
    ctx.restore()

# ============ HALL: Crystal Palace interior (day) ============
HALL_FLOOR = 1950
PUL = (855, 250, 55)
WINCH = (1180, 2040)

def hall_yp(t):
    if t < 20:
        return 980
    if t < 28.6:
        return 1700
    if t < 30.7:
        return lerp(1700, 980, smooth((t - 28.6) / 2.1))
    yp = 980
    if t >= 33.25:
        yp += 34 * ease_in((t - 33.25) / 0.22) if t < 33.47 else 34
    if t >= 34.38:
        yp += 8 * ease_out((t - 34.38) / 0.08)
    return yp

def hall_bg(ctx, t):
    # back wall & roof
    sky(ctx, -600, -800, 2200, HALL_FLOOR, [(0, hexc('#8fb8e0')), (0.6, hexc('#e6c088')), (1, hexc('#d29a5e'))])
    for cx in (-200, 300, 800, 1300, 1800):
        w = 380
        def win(c, cx=cx):
            c.move_to(cx - w / 2, 1500); c.line_to(cx - w / 2, 300)
            c.arc(cx, 300, w / 2, PI, 2 * PI); c.line_to(cx + w / 2, 1500); c.close_path()
        shape(ctx, win, None, lw=5, grad=lingrad(0, 100, 0, 1500, [(0, hexc('#cfeaff')), (0.5, hexc('#86bfea')), (1, hexc('#5e9bd4'))]))
        ctx.save(); ctx.new_path(); win(ctx); ctx.clip()
        for k in range(1, 4):
            line(ctx, [(cx - w / 2 + k * w / 4, 0), (cx - w / 2 + k * w / 4, 1500)], 6, hexc('#2f5d6b'))
        for yy in range(380, 1500, 150):
            line(ctx, [(cx - w / 2, yy), (cx + w / 2, yy)], 5, hexc('#2f5d6b'))
        ctx.restore()
    # roof ribs
    for k in range(-3, 6):
        ctx.new_path(); ctx.arc(800, 900, 1300 + k * 0, PI * (1.05 + k * 0.1), PI * (1.05 + k * 0.1) + 0.02)
    for r in (1250, 1320):
        ctx.new_path(); ctx.arc(800, 1300, r, PI * 1.02, PI * 1.98)
        ctx.set_source_rgba(*hexc('#2f5d6b')); ctx.set_line_width(22); ctx.stroke()
    # gallery
    shape(ctx, rect(-600, 1560, 2800, 50), hexc('#2f5d6b'), lw=4)
    for x in range(-600, 2200, 40):
        line(ctx, [(x, 1610), (x, 1700)], 4, hexc('#2f5d6b'))
    shape(ctx, rect(-600, 1700, 2800, 28), hexc('#2f5d6b'), lw=4)
    # bunting
    for y0, phase, cols in ((640, 0, ('#d9443a', '#f2c14e', '#3f6fa8')), (820, 1, ('#3f6fa8', '#f0f0f0', '#d9443a'))):
        pts = []
        for i in range(0, 41):
            x = -400 + i * 60
            y = y0 + 60 * math.sin((i / 40) * PI * 3 + phase)
            pts.append((x, y))
        line(ctx, pts, 3, hexc('#4a3a3a'))
        for i in range(len(pts) - 1):
            (xa, ya), (xb, yb) = pts[i], pts[i + 1]
            shape(ctx, poly([(xa, ya), (xb, yb), ((xa + xb) / 2 + 3, (ya + yb) / 2 + 55)]), hexc(cols[i % 3]), lw=2)
    # far crowd on gallery
    crowd(ctx, 11, [(1700, 120, 22, -400, 2000)], t, 'murmur')
    # back wall base
    shape(ctx, rect(-600, 1740, 2800, HALL_FLOOR - 1740), hexc('#b8804e'), lw=3, tex='noise', tex_alpha=0.4)
    # fog
    ctx.rectangle(-600, 200, 2800, 1800)
    ctx.set_source(lingrad(0, 300, 0, 1950, [(0, hexc('#f4dcb0', 0.0)), (1, hexc('#f4dcb0', 0.3))])); ctx.fill()

def hall_tower(ctx, t, yp, cut=False):
    # floor
    floor_planks(ctx, HALL_FLOOR, 3200, 800, 1500, -800, 2400)
    # exhibits: steam engine left, loom right
    shape(ctx, rect(-260, 1640, 420, 330), hexc('#2f5d6b'), lw=4, tex='noise', tex_alpha=0.4)
    shape(ctx, ellipse(-50, 1640, 160, 60), hexc('#d6a24a'), lw=4)
    shape(ctx, rect(60, 1380, 60, 270), hexc('#4a3a3a'), lw=4)
    shape(ctx, ellipse(-170, 1850, 95, 95), hexc('#b5563f'), lw=4)
    for a in range(0, 360, 45):
        line(ctx, [(-170, 1850), (-170 + 90 * math.cos(math.radians(a + t * 60)), 1850 + 90 * math.sin(math.radians(a + t * 60)))], 5)
    # tower base
    shape(ctx, rect(540, 1960, 520, 50), hexc('#6b4a33'), lw=4, tex='streak', tex_alpha=0.4)
    guide_rail(ctx, 610, 280, 1975, +1)
    guide_rail(ctx, 990, 280, 1975, -1)
    shape(ctx, rect(560, 250, 480, 60), hexc('#3c5a78'), lw=4, tex='noise')
    for x in range(575, 1040, 40):
        shape(ctx, ellipse(x, 280, 5, 5), hexc('#c9d6e6'), lw=1.5)
    # pulley
    px, py, pr = PUL
    shape(ctx, ellipse(px, py, pr, pr), hexc('#d6a24a'), lw=4)
    shape(ctx, ellipse(px, py, pr * 0.35, pr * 0.35), hexc('#7a5a2a'), lw=3)
    for a in range(0, 360, 60):
        aa = math.radians(a) + (t * 3 if 28.6 < t < 30.7 else 0)
        line(ctx, [(px + 0.35 * pr * math.cos(aa), py + 0.35 * pr * math.sin(aa)), (px + 0.85 * pr * math.cos(aa), py + 0.85 * pr * math.sin(aa))], 4)
    # winch
    wx, wy = WINCH
    shape(ctx, rect(wx - 90, wy - 120, 180, 120), hexc('#8a5a34'), lw=4, tex='streak', tex_alpha=0.4)
    shape(ctx, ellipse(wx, wy - 110, 60, 60), hexc('#a8743f'), lw=4)
    shape(ctx, ellipse(wx, wy - 110, 40, 40), hexc('#d9b47a'), lw=3)
    line(ctx, [(wx, wy - 110), (wx + 80, wy - 160), (wx + 80, wy - 200)], 8)

def platform(ctx, cx, yp, t, bent=1.0, pawl=0.0, half=168, frame_h=400, rail_gap=190, otis_pose=None, otis_h=270, otis_x=None, deck_col='#b77a45'):
    """platform with spring on top; returns rope attach point"""
    top = yp - frame_h
    # posts
    for sx in (-1, 1):
        shape(ctx, rect(cx + sx * (half - 10) - 9, top, 18, frame_h), hexc('#3a4a66'), lw=3)
    # deck
    shape(ctx, rect(cx - half - 10, yp, 2 * half + 20, 42), hexc(deck_col), lw=4, tex='streak', tex_alpha=0.5)
    for k in range(-3, 4):
        line(ctx, [(cx + k * 48, yp + 4), (cx + k * 48, yp + 40)], 2, hexc('#5a3520', 0.6))
    # rails/railing
    line(ctx, [(cx - half, yp - 120), (cx + half, yp - 120)], 6, hexc('#3a4a66'))
    if otis_pose is not None:
        person(ctx, otis_x if otis_x is not None else cx - 40, yp, otis_h, OTIS_COAT, OTIS, otis_pose)
    line(ctx, [(cx - half, yp - 120), (cx + half, yp - 120)], 6, hexc('#3a4a66'))
    # top crossbar
    shape(ctx, rect(cx - half - 10, top - 10, 2 * half + 20, 26), hexc('#3a4a66'), lw=3.5)
    # pawls
    for sx in (-1, 1):
        px = cx + sx * (half - 2 + pawl * 26)
        shape(ctx, poly([(px - sx * 20, top - 8), (px + sx * 18, top - 2), (px + sx * 8, top + 30), (px - sx * 20, top + 18)]), hexc('#c9d6e6'), lw=3)
    # spring
    att = spring_arc(ctx, cx, top - 12, half - 20, 50 * bent + 4, 13)
    shape(ctx, ellipse(att[0], att[1] - 6, 11, 11), hexc('#d6a24a'), lw=3)
    return (att[0], att[1] - 6)

def hall_mid(ctx, t):
    yp = hall_yp(t)
    hall_tower(ctx, t, yp)
    # otis pose
    if t < 20:
        op = dict(face=1, armR=55, elbR=-10, armL=20, look=(0.15, 0.25), mouth='flat')
    elif t < 30.8:
        op = dict(face=1, armR=25, armL=25, elbL=60, look=(0.1, 0.2))
    elif t < 35.3:
        sq = 0.0
        if 33.25 < t < 33.7:
            sq = 0.12 * math.sin((t - 33.25) / 0.45 * PI)
        op = dict(face=1, armR=25, armL=20, look=(0.1, 0.25), squash=sq, mouth='flat')
    else:
        hl = smooth((t - 35.35) / 0.45)
        op = dict(face=1, armR=lerp(25, 170, hl), elbR=lerp(0, 40, hl), armL=20, hat_lift=hl * 0.55, mouth='smile' if t > 35.6 else 'flat', look=(0.25, 0))
    snapped = 32.3 <= t < 40
    att = platform(ctx, 800, yp, t, bent=1.0 if not (snapped and t > 32.6) else 1.0, otis_pose=op, otis_h=255, otis_x=770)
    # rope to pulley
    px, py, pr = PUL
    if not snapped:
        rope(ctx, [att, (px - pr, py)])
        # over pulley
        ctx.new_path(); ctx.arc(px, py, pr + 2, PI, 2 * PI); ctx.set_source_rgba(*INK); ctx.set_line_width(14); ctx.stroke_preserve()
        ctx.set_source_rgba(*hexc('#d9b47a')); ctx.set_line_width(9); ctx.stroke()
        wx, wy = WINCH
        rope(ctx, [(px + pr, py), (wx - 50, wy - 110)])
    else:
        u = clamp((t - 32.3) / 0.6)
        wx, wy = WINCH
        # platform side: rope falls slack, flicks
        cut_y = lerp(1860, 1500, ease_out(u))
        ctx.new_path(); ctx.arc(px, py, pr + 2, PI, 2 * PI); ctx.set_source_rgba(*INK); ctx.set_line_width(14); ctx.stroke_preserve()
        ctx.set_source_rgba(*hexc('#d9b47a')); ctx.set_line_width(9); ctx.stroke()
        rope(ctx, [att, (px - pr, py)], slack=lerp(30, 12, u) * (1 if t < 34.5 else 0.4), t=t, waves=2)
        end = (lerp(1135, 1010, ease_out(u)), cut_y)
        rope(ctx, [(px + pr, py), end], slack=lerp(60, 20, u), t=t, waves=2)
        rope(ctx, [(wx - 50, wy - 110), (lerp(1140, 1120, u), lerp(1890, 1990, u))], slack=10, t=t)

def hall_people(ctx, t):
    # axeman
    if t < 20:
        ang, arm = -0.5, 160
    elif t < 30.6:
        ang, arm = 1.4, 40
    elif t < 31.15:
        k = smooth((t - 30.6) / 0.5)
        ang, arm = lerp(1.4, -0.6, k), lerp(40, 170, k)
    elif t < 31.5:
        k = ease_in((t - 31.15) / 0.35)
        ang, arm = lerp(-0.6, 1.25, k), lerp(170, 85, k)
    else:
        ang, arm = 1.25, 85
    person(ctx, 1290, 2230, 470, '#c0503a', {'cap': '#d9443a', 'stripes': 1}, dict(face=-1, armL=arm, elbL=-10, armR=30, item='axe', item_ang=-ang, look=(-0.2, -0.1), mouth='flat'))
    # impact flash
    if 31.48 < t < 31.7:
        glow(ctx, 1135, 1900, 120, hexc('#fff3c0'), 0.9 * (1 - (t - 31.48) / 0.22))
    # crowd
    if t < 5.0:
        mood, lu, ch = 'murmur', 1, 0
    elif t < 7.5:
        mood, lu, ch = 'laugh', 1, 0
    elif t < 31.4:
        mood, lu, ch = 'murmur', 1, 0
    elif t < 36.2:
        mood, lu, ch = 'gasp', 1, 0
    else:
        mood, lu, ch = 'cheer', 1, smooth((t - 36.2) / 0.5)
    crowd(ctx, 21, [(2300, 330, 9, -300, 1150), (2480, 400, 8, -350, 1900), (2700, 470, 7, -300, 1900)], t, mood, lu, ch, bob=1)
    # flying hats on cheer
    if t > 36.4:
        rng = np.random.default_rng(5)
        for i in range(9):
            r = rng.random(4)
            tt = (t - 36.4 - r[0] * 0.6)
            if tt < 0:
                continue
            x = 100 + r[1] * 1300 + tt * 40 * (r[2] - 0.5)
            y = 2200 - tt * 900 + 600 * tt * tt
            ctx.save(); ctx.translate(x, y); ctx.rotate(tt * 6 * (r[3] - 0.5))
            shape(ctx, rrect(-45, 0, 90, 14, 6), hexc('#2b2230'), lw=3)
            def dome(c):
                c.move_to(-30, 4); c.curve_to(-30, -50, 30, -50, 30, 4); c.close_path()
            shape(ctx, dome, hexc('#2b2230' if i % 2 else '#5a3b2b'), lw=3)
            ctx.restore()
    # light shafts from windows
    shaft(ctx, [(220, 200), (420, 200)], [(820, 2600), (1300, 2600)], hexc('#ffe0a0'), 0.25)
    shaft(ctx, [(1220, 200), (1400, 200)], [(1500, 2600), (1950, 2600)], hexc('#fff1c9'), 0.25)
    particles(ctx, 4, 60, (-200, 300, 1800, 2400), t, size=3, a=0.35)

HALL = dict(name='hall', bg=hall_bg, mid=lambda c, t: (hall_mid(c, t), hall_people(c, t)), p_bg=0.8, anchor=(800, 1300),
            grade=dict(lift=(0.06, 0.04, 0.12), gain=(0.78, 0.75, 0.74), sat=1.3), bloom=0.3)

# ============ WAREHOUSE: hoist (dim blue, warm window shaft) ============
def wh_bg(ctx, t):
    bricks(ctx, -600, -600, 2200, 2400, '#7d5a8a', 70, 28, '#3a2a4a')
    # high window
    shape(ctx, rrect(1050, 150, 320, 420, 20), hexc('#ffe2a8'), lw=6)
    for k in (1, 2):
        line(ctx, [(1050 + k * 320 / 3, 150), (1050 + k * 320 / 3, 570)], 7, hexc('#3a2a4a'))
    line(ctx, [(1050, 360), (1370, 360)], 7, hexc('#3a2a4a'))
    glow(ctx, 1210, 360, 420, hexc('#ffd28a'), 0.35)
    # upper gallery floor
    shape(ctx, rect(-600, 980, 900, 60), hexc('#6b4a33'), lw=4, tex='streak')
    for x in range(-600, 300, 50):
        line(ctx, [(x, 900), (x, 980)], 4, hexc('#3a2a4a'))
    line(ctx, [(-600, 900), (300, 900)], 7, hexc('#3a2a4a'))
    # crates stacked on ground background
    for (x, y, s) in ((-150, 2150, 240), (90, 2150, 200), (-60, 1910, 210), (1350, 2150, 250)):
        shape(ctx, rect(x, y - s, s, s), hexc('#a8743f'), lw=4, tex='streak', tex_alpha=0.45)
        line(ctx, [(x, y - s), (x + s, y)], 5, hexc('#6b4a2a'))
    ctx.rectangle(-600, -600, 2800, 3000)
    ctx.set_source(lingrad(0, 0, 0, 2400, [(0, hexc('#2a2350', 0.0)), (1, hexc('#2a2350', 0.35))])); ctx.fill()

WH_PLAT_Y0 = 1350
def wh_yp(t):
    if t < 11.3:
        return WH_PLAT_Y0 + math.sin(t * 2.2) * 6
    return WH_PLAT_Y0 + min(1, ((t - 11.3) / 1.2) ** 2) * (2380 - WH_PLAT_Y0)

def wh_mid(ctx, t):
    floor_planks(ctx, 2150, 3200, 800, 1300, -600, 2200, col='#8a6a4a')
    # beam & pulley
    shape(ctx, rect(300, 220, 1000, 70), hexc('#6b4a33'), lw=4, tex='streak')
    shape(ctx, ellipse(800, 330, 50, 50), hexc('#a8a8b8'), lw=4)
    shape(ctx, ellipse(800, 330, 16, 16), hexc('#5a5a6a'), lw=3)
    yp = wh_yp(t)
    # rope
    snap = t >= 11.1
    if not snap:
        rope(ctx, [(800, 380), (800, yp - 170)], lw=10)
        # fray: thin section
        fr = clamp((t - 8.6) / 2.4)
        if fr > 0:
            fy = 560
            shape(ctx, ellipse(800, fy, 10 - 5 * fr, 26), hexc('#e8c890'), lw=3)
            for k in range(int(3 + 8 * fr)):
                a = (k * 0.9) + t * 0.5
                line(ctx, [(800, fy), (800 + math.cos(a) * 30 * fr, fy + math.sin(a) * 30 * fr)], 2.5, hexc('#e8c890'))
    else:
        u = clamp((t - 11.1) / 0.5)
        rope(ctx, [(800, 380), (800 + 30 * u, 560 - 60 * u)], lw=10, slack=10 * u, t=t)
        rope(ctx, [(800, yp - 170 - (560 - 380) * 0 - (yp - 170 - 560) * 0), (800, yp - 170)], lw=10)
        top = min(yp - 170, 560 + (yp - WH_PLAT_Y0))
        rope(ctx, [(800 - 20 * u, top - 10), (800, yp - 170)], lw=10, slack=14 * u, t=t)
        if t < 11.35:
            glow(ctx, 800, 560, 90, hexc('#fff0c0'), 0.8)
    # platform with crates
    shape(ctx, rect(560, yp, 480, 40), hexc('#8a5a34'), lw=4, tex='streak')
    for sx in (-1, 1):
        line(ctx, [(800, yp - 170), (800 + sx * 230, yp)], 5, hexc('#3a2a4a'))
    for (dx, s, lab) in ((-200, 190, '1854'), (10, 160, ''), (40, 120, '')):
        yy = yp - (0 if dx != 40 else 160)
        shape(ctx, rect(800 + dx, yy - s, s, s), hexc('#c98d55'), lw=4, tex='streak', tex_alpha=0.45)
        line(ctx, [(800 + dx, yy - s), (800 + dx + s, yy)], 5, hexc('#7a4a2a'))
        if lab:
            text(ctx, lab, 800 + dx + s / 2, yy - s / 2, 58, hexc('#3a1e18', 0.85), font='DejaVu Serif')
    # crash dust
    if t > 12.5:
        u = clamp((t - 12.45) / 0.9)
        rng = np.random.default_rng(2)
        for i in range(26):
            r = rng.random(3)
            x = 800 + (r[0] - 0.5) * 900 * ease_out(u)
            y = 2380 - r[1] * 260 * ease_out(u)
            shape(ctx, ellipse(x, y, 50 + r[2] * 70 * u, 40 + r[2] * 50 * u), hexc('#d8c8b8', 0.55 * (1 - u)), ink=False)
    # worker on gallery
    person(ctx, 100, 980, 230, '#6b8f5a', {'flatcap': 1}, dict(face=1, look=(0.2, 0.3 if t > 11.2 else 0.1), mouth='o' if t > 11.2 else 'flat', armR=50 if t > 11.2 else 15, armL=50 if t > 11.2 else 15, elbR=-60, elbL=-60))
    shaft(ctx, [(1080, 380), (1360, 380)], [(500, 2300), (1000, 2300)], hexc('#ffd89a'), 0.5)
    particles(ctx, 9, 70, (300, 400, 1400, 2200), t, col=(1, 0.9, 0.7), size=3, drift=(5, 8), a=0.5)

WAREHOUSE = dict(name='warehouse', bg=wh_bg, mid=wh_mid, p_bg=0.85, anchor=(800, 1300),
                 grade=dict(lift=(0.07, 0.05, 0.16), gain=(1.02, 1.0, 1.08), sat=1.05), bloom=0.5)

# ============ STREET 1850s (sunset) ============
def street_bg(ctx, t):
    sky(ctx, -800, -1000, 2600, 1700, [(0, hexc('#6c5ca8')), (0.35, hexc('#c27aa6')), (0.62, hexc('#f2a36b')), (0.8, hexc('#ffd48a')), (1, hexc('#ffe9b8'))])
    glow(ctx, 820, 1180, 520, hexc('#ffe3a0'), 0.9)
    shape(ctx, ellipse(820, 1180, 110, 110), hexc('#fff4d6'), ink=False)
    # sun rays
    ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD)
    for k in range(14):
        a = k / 14 * 2 * PI + t * 0.03
        ctx.move_to(820, 1180)
        ctx.line_to(820 + math.cos(a - 0.05) * 2200, 1180 + math.sin(a - 0.05) * 2200)
        ctx.line_to(820 + math.cos(a + 0.05) * 2200, 1180 + math.sin(a + 0.05) * 2200)
        ctx.close_path()
    ctx.set_source(radgrad(820, 1180, 100, 1600, [(0, hexc('#fff0c0', 0.25)), (1, hexc('#fff0c0', 0))])); ctx.fill(); ctx.restore()
    for (x, y, s) in ((150, 380, 120), (1300, 260, 150), (500, 120, 90), (1100, 620, 80)):
        cloud(ctx, x + t * 6, y, s, hexc('#b78bc4'), 0.85)
        cloud(ctx, x + t * 6, y + s * 0.3, s * 0.8, hexc('#f4b0a0'), 0.5)

def bldg(ctx, x, w, floors, base, col, fh=165, roofcol='#5a3a5a', cut=False, nums=False, t=0):
    top = base - floors * fh
    if cut:
        shape(ctx, rect(x, top, w, floors * fh), hexc('#e9c9a0'), lw=4, tex='noise', tex_alpha=0.4)
        for f in range(floors + 1):
            shape(ctx, rect(x, base - f * fh - 14, w, 16), hexc('#7a5a4a'), lw=3)
        for f in range(floors):
            y1, y0 = base - f * fh - 14, base - (f + 1) * fh
            # stairs zigzag
            if f % 2 == 0:
                sx0, sx1 = x + 40, x + w * 0.55
            else:
                sx0, sx1 = x + w * 0.55, x + 40
            n = 7
            pts = []
            for i in range(n + 1):
                xx = lerp(sx0, sx1, i / n); yy = lerp(y1, y0 + 14, i / n)
                pts += [(xx, yy)]
            line(ctx, pts, 8, hexc('#7a5a4a'))
            if nums:
                text(ctx, str(f + 1), x + w - 70, (y0 + y1) / 2, 64, hexc('#7a4a3a', 0.9), font='DejaVu Serif')
        line(ctx, [(x, top), (x, base), (x + w, base), (x + w, top), (x, top)], 5)
    else:
        bricks(ctx, x, top, x + w, base, col, 54, 22, '#5a2a3a')
        line(ctx, [(x, top), (x, base), (x + w, base), (x + w, top), (x, top)], 5)
        for f in range(floors):
            for i in range(max(1, int(w / 110))):
                wx = x + 30 + i * (w - 60) / max(1, int(w / 110))
                wy = base - (f + 1) * fh + 40
                lit = ((i * 7 + f * 3) % 5) == 0
                shape(ctx, rrect(wx, wy, 60, 95, 6), hexc('#ffd28a' if lit else '#4a3a6a'), lw=3)
                if lit:
                    glow(ctx, wx + 30, wy + 45, 80, hexc('#ffc46a'), 0.35)
    shape(ctx, rect(x - 15, top - 30, w + 30, 34), hexc(roofcol), lw=4)
    return top

def street_mid(ctx, t):
    base = 2000
    # far row (fogged)
    for i, (x, w, f) in enumerate(((-500, 300, 4), (-200, 260, 5), (1500, 300, 5), (1800, 260, 4))):
        bldg(ctx, x, w, f, base - 120, '#8a5a7a', fh=140)
    ctx.rectangle(-800, 0, 2600, 2000); ctx.set_source(lingrad(0, 800, 0, 1900, [(0, hexc('#f2b38a', 0)), (1, hexc('#f2b38a', 0.6))])); ctx.fill()
    # main row
    bldg(ctx, -380, 380, 5, base, '#a04a4a')
    bldg(ctx, 20, 330, 4, base, '#8a4a6a')
    bldg(ctx, 370, 520, 6, base, '#b5563f', cut=True, nums=True)
    bldg(ctx, 910, 330, 5, base, '#7a4a6a')
    bldg(ctx, 1260, 420, 4, base, '#a04a4a')
    # street
    shape(ctx, rect(-800, base, 2600, 1200), hexc('#8a6a7a'), lw=4, tex='noise', tex_alpha=0.6, tex_sx=2)
    for k in range(10):
        yy = base + 30 + k * k * 9
        line(ctx, [(-800, yy), (2600, yy)], 2, hexc('#5a3a5a', 0.4))
    ctx.rectangle(-800, base, 2600, 1200)
    ctx.set_source(lingrad(0, base, 0, base + 900, [(0, hexc('#ffc88a', 0.35)), (1, hexc('#3a2a5a', 0.2))])); ctx.fill()
    # climber on 5th floor (cut building floors: base - f*165)
    fh = 165
    f5_y = base - 4 * fh - 14
    u = (t * 0.25) % 1
    climb_x = lerp(370 + 40, 370 + 520 * 0.55, 1 - u) if True else 0
    person(ctx, 370 + 520 * 0.55 - 60, f5_y, 140, '#5a7fbf', {'bowler': '#2b2230'}, dict(face=-1, lean=0.25, armL=100, elbL=40, armR=60, mouth='open', walk=t * 0.8, shadow=False), shadow=False)
    # sweat drops
    for k in range(3):
        a = (t * 2 + k * 0.33) % 1
        shape(ctx, ellipse(370 + 520 * 0.55 - 40 + k * 14, f5_y - 120 + a * 40, 5, 8), hexc('#bfe6ff', 1 - a), lw=1.5)
    # top floor "TO LET"
    shape(ctx, rect(370 + 200, base - 6 * fh + 40, 150, 70), hexc('#f4ead2'), lw=3)
    text(ctx, 'TO LET', 370 + 275, base - 6 * fh + 75, 34, hexc('#a03a2a'), font='DejaVu Serif')
    # hoist on right building + gentleman
    shape(ctx, rect(1170, 1180, 240, 30), hexc('#6b4a33'), lw=4)
    rope(ctx, [(1380, 1210), (1380, 1840)], lw=7, slack=6, t=t * 0.3)
    shape(ctx, rect(1300, 1840, 160, 26), hexc('#8a5a34'), lw=4)
    for sx in (-1, 1):
        line(ctx, [(1380, 1760), (1380 + sx * 80, 1840)], 4)
    g_x = 1210 + (-30 * smooth((t - 17.6) / 0.6) if t > 17.6 else 0)
    person(ctx, g_x, 2140, 330, '#6a5a8a', {'tophat': 1}, dict(face=1, look=(0.25, -0.35), mouth='flat' if t < 17.4 else 'o', armL=20, armR=20 + 50 * smooth((t - 17.6) / 0.4), elbR=-80, lean=-0.08 * smooth((t - 17.6) / 0.5)))
    person(ctx, 120, 2210, 360, '#4c8f6a', {'bonnet': '#f0b7c6'}, dict(face=1, look=(0.1, -0.2)))
    person(ctx, -120, 2260, 380, '#d99a3b', {'bowler': '#5a3b2b'}, dict(face=1, walk=t * 1.2))
    # lamp post
    shape(ctx, rect(880, 1600, 18, 560), hexc('#2b2230'), lw=3)
    shape(ctx, poly([(860, 1560), (918, 1560), (930, 1620), (848, 1620)]), hexc('#ffe2a0'), lw=3)

STREET = dict(name='street', bg=street_bg, mid=street_mid, p_bg=0.5, anchor=(800, 1300),
              grade=dict(lift=(0.08, 0.04, 0.15), gain=(0.76, 0.72, 0.75), sat=1.3), bloom=0.35)

# ============ WORKSHOP: Yonkers bed factory (warm lamp interior) ============
def ws_bg(ctx, t):
    shape(ctx, rect(-600, -600, 2800, 2600), hexc('#8a5a3a'), ink=False, tex='streak', tex_alpha=0.55, tex_sx=1.5)
    for x in range(-600, 2200, 110):
        line(ctx, [(x, -600), (x, 1900)], 3, hexc('#4a2a2a', 0.6))
    # sign
    shape(ctx, rrect(250, 300, 1100, 170, 14), hexc('#2f4a5a'), lw=5)
    text(ctx, 'YONKERS BEDSTEAD CO.', 800, 385, 66, hexc('#f2d08a'), font='DejaVu Serif', spacing=2)
    # shelves w/ tools
    shape(ctx, rect(-300, 900, 700, 24), hexc('#5a3520'), lw=4)
    for i in range(6):
        shape(ctx, rect(-260 + i * 110, 790, 40, 110), hexc(['#b9c4d6', '#a8743f', '#c0503a'][i % 3]), lw=3)
    # stacked iron bed frames
    for k in range(4):
        x0 = 1150 + k * 22; y0 = 1150 - k * 30
        line(ctx, [(x0, y0), (x0 + 420, y0)], 10, hexc('#3a3a4a'))
        line(ctx, [(x0, y0 - 200), (x0, y0 + 300)], 10, hexc('#3a3a4a'))
        line(ctx, [(x0 + 420, y0 - 150), (x0 + 420, y0 + 300)], 10, hexc('#3a3a4a'))
        ctx.new_path(); ctx.arc(x0 + 60, y0 - 200, 60, PI, 1.5 * PI); ctx.set_source_rgba(*hexc('#3a3a4a')); ctx.set_line_width(8); ctx.stroke()
    # window (night, blue)
    shape(ctx, rrect(-420, 1050, 300, 380, 10), hexc('#2b3a7a'), lw=5)
    shape(ctx, ellipse(-300, 1150, 30, 30), hexc('#e8f0ff'), ink=False)
    line(ctx, [(-270, 1050), (-270, 1430)], 6); line(ctx, [(-420, 1240), (-120, 1240)], 6)

def ws_mid(ctx, t):
    floor_planks(ctx, 1900, 3200, 800, 1300, -600, 2200, col='#a8743f')
    # workbench
    shape(ctx, rect(200, 1540, 760, 50), hexc('#6b3f25'), lw=4, tex='streak')
    for x in (230, 900):
        shape(ctx, rect(x, 1590, 36, 330), hexc('#5a3520'), lw=4)
    # items on bench: springs, vise, gears
    spring_arc(ctx, 380, 1530, 110, 34, 11)
    shape(ctx, ellipse(560, 1515, 34, 34), hexc('#d6a24a'), lw=3)
    for a in range(0, 360, 30):
        aa = math.radians(a + t * 20)
        line(ctx, [(560 + 34 * math.cos(aa), 1515 + 34 * math.sin(aa)), (560 + 44 * math.cos(aa), 1515 + 44 * math.sin(aa))], 6)
    shape(ctx, rect(820, 1460, 90, 80), hexc('#5b7a9a'), lw=4)
    # hoist model right
    mx = 1300
    guide_rail(ctx, mx - 140, 980, 1930, +1, w=26, tooth=30)
    guide_rail(ctx, mx + 140, 980, 1930, -1, w=26, tooth=30)
    shape(ctx, rect(mx - 170, 950, 340, 40), hexc('#3c5a78'), lw=4)
    yy = 1560 + math.sin(t * 1.5) * 8
    att = platform(ctx, mx, yy, t, half=112, frame_h=220, otis_pose=None)
    rope(ctx, [att, (mx, 990)], lw=7)
    # otis
    if t < 23.4:
        x = lerp(620, 600, smooth((t - 19) / 2))
        pose = dict(face=1, item='spring', armR=100, elbR=-35, armL=15, look=(0.25, 0.15), mouth='flat')
        if t < 20.9:
            pose = dict(face=1, armR=15, armL=15, look=(0.2, 0))
        person(ctx, x, 1980, 560, OTIS_COAT, OTIS, pose)
    else:
        pat = math.sin((t - 23.4) * 9) * 10 if t < 24.8 else 0
        person(ctx, 1030, 1980, 560, OTIS_COAT, OTIS, dict(face=1, armR=95 + pat, elbR=-20, armL=15, look=(0.2, -0.05), mouth='smile' if t > 24.0 else 'flat'))
    # lamps
    for lx in (420, 1180):
        line(ctx, [(lx, -600), (lx, 640)], 4)
        shape(ctx, poly([(lx - 70, 700), (lx + 70, 700), (lx + 30, 640), (lx - 30, 640)]), hexc('#2f4a5a'), lw=3)
        shape(ctx, ellipse(lx, 715, 26, 22), hexc('#fff0c0'), lw=3)
        glow(ctx, lx, 715, 600, hexc('#ffc46a'), 0.45)
    particles(ctx, 13, 50, (-200, 500, 1800, 2000), t, col=(1, 0.85, 0.6), size=3, drift=(4, -6), a=0.4)

WORKSHOP = dict(name='workshop', bg=ws_bg, mid=ws_mid, p_bg=0.85, anchor=(800, 1300),
                grade=dict(lift=(0.08, 0.04, 0.12), gain=(1.05, 0.98, 0.9), sat=1.05), bloom=0.55)

# ============ LEDGER insert (flat 2D prop) ============
def ledger_bg(ctx, t):
    shape(ctx, rect(-600, -600, 2800, 3600), hexc('#6b3f25'), ink=False, tex='streak', tex_alpha=0.6, tex_sx=2)

def ledger_mid(ctx, t):
    ctx.save(); ctx.translate(800, 1350); ctx.rotate(-0.06)
    shape(ctx, rrect(-500, -720, 1000, 1440, 18), hexc('#7a2a2a'), lw=6)
    shape(ctx, rect(-470, -690, 940, 1380), hexc('#f4e6c4'), lw=5, tex='noise', tex_alpha=0.4)
    text(ctx, 'ORDERS', 0, -580, 92, hexc('#3a1e18'), font='DejaVu Serif', spacing=6)
    line(ctx, [(-400, -510), (400, -510)], 4, hexc('#3a1e18'))
    for k in range(12):
        y = -430 + k * 92
        line(ctx, [(-400, y), (400, y)], 2.5, hexc('#7a9ab8', 0.7))
    line(ctx, [(-300, -560), (-300, 640)], 2.5, hexc('#c0503a', 0.6))
    # one entry writes itself
    u = clamp((t - 25.2) / 0.8)
    s = '1 hoist'
    n = int(len(s) * u)
    text(ctx, s[:n], -270, -455, 56, hexc('#2a2050'), font='DejaVu Serif', bold=False, align='l')
    ctx.restore()
    # quill
    qx = 800 - 270 + 210 * u + 40
    qy = 1350 - 455 - 40 - 10 * math.sin(t * 20)
    ctx.save(); ctx.translate(qx, qy + 20); ctx.rotate(1.25)
    def fe(c):
        c.move_to(0, 0); c.curve_to(60, -200, 120, -420, 40, -560); c.curve_to(-30, -400, -30, -200, 0, 0); c.close_path()
    shape(ctx, fe, hexc('#f8f4ec'), lw=4)
    line(ctx, [(0, 0), (40, -540)], 3)
    ctx.restore()

LEDGER = dict(name='ledger', bg=ledger_bg, mid=ledger_mid, p_bg=1.0, anchor=(800, 1300),
              grade=dict(lift=(0.07, 0.05, 0.12), gain=(0.8, 0.75, 0.68), sat=1.25), bloom=0.2)

# ============ EXTERIOR: Crystal Palace (day) ============
def ext_bg(ctx, t):
    sky(ctx, -800, -1200, 2600, 1800, [(0, hexc('#3f86c8')), (0.6, hexc('#8cc4ea')), (1, hexc('#e6f2f8'))])
    for (x, y, s) in ((100, 300, 140), (1300, 150, 170), (700, 520, 100)):
        cloud(ctx, x + t * 10, y, s, hexc('#ffffff'), 0.95)
        cloud(ctx, x + t * 10 + 20, y + s * 0.35, s * 0.8, hexc('#d6e2f4'), 0.8)

def ext_mid(ctx, t):
    base = 1900
    # palace body
    shape(ctx, rect(-200, 1100, 2000, 800), None, lw=5, grad=lingrad(0, 1100, 0, 1900, [(0, hexc('#d8eef8')), (1, hexc('#9ec4de'))]))
    for x in range(-200, 1800, 80):
        line(ctx, [(x, 1100), (x, 1900)], 4, hexc('#2f5d6b'))
    for y in range(1100, 1900, 110):
        line(ctx, [(-200, y), (1800, y)], 4, hexc('#2f5d6b'))
    # dome
    def dome(c):
        c.move_to(350, 1100); c.curve_to(350, 560, 1250, 560, 1250, 1100); c.close_path()
    shape(ctx, dome, None, lw=6, grad=lingrad(500, 650, 1100, 1100, [(0, hexc('#f4fbff')), (1, hexc('#8cb8d8'))]))
    ctx.save(); ctx.new_path(); dome(ctx); ctx.clip()
    for k in range(-6, 7):
        ctx.new_path(); ctx.move_to(800, 700); ctx.line_to(800 + k * 110, 1100)
        ctx.set_source_rgba(*hexc('#2f5d6b')); ctx.set_line_width(4); ctx.stroke()
    for r in (200, 300, 400):
        ctx.new_path(); ctx.arc(800, 1100, r, PI, 2 * PI); ctx.set_line_width(4); ctx.stroke()
    ctx.restore()
    # flags
    for i, x in enumerate((360, 800, 1240, 0, 1600)):
        y = 1100 if i != 1 else 690
        line(ctx, [(x, y), (x, y - 180)], 5)
        wav = math.sin(t * 6 + i) * 10
        shape(ctx, poly([(x, y - 180), (x + 110, y - 165 + wav), (x, y - 120)]), hexc(['#d9443a', '#3f6fa8', '#f2c14e'][i % 3]), lw=3)
    # entrance & banner
    def arch(c):
        c.move_to(640, 1900); c.line_to(640, 1600); c.arc(800, 1600, 160, PI, 2 * PI); c.line_to(960, 1900); c.close_path()
    shape(ctx, arch, hexc('#3a2a5a'), lw=5)
    shape(ctx, rrect(380, 1260, 840, 130, 14), hexc('#c0503a'), lw=5)
    text(ctx, 'CRYSTAL PALACE', 800, 1325, 70, hexc('#fff4d6'), font='DejaVu Serif', spacing=3)
    # ground
    shape(ctx, rect(-800, base, 2600, 1300), hexc('#b8a68a'), lw=4, tex='noise', tex_alpha=0.6, tex_sx=2)
    # crowd streaming in + Otis
    crowd(ctx, 31, [(2120, 280, 8, -300, 600), (2120, 280, 6, 1050, 1900), (2350, 360, 7, -400, 450), (2350, 360, 5, 1150, 2000), (2620, 440, 6, -500, 2100)], t, 'murmur', 0, 0, bob=1)
    x = lerp(760, 800, (t - 26.6) / 2)
    person(ctx, x, 2050, 300, OTIS_COAT, OTIS, dict(face=1, walk=t * 1.4, armR=20, armL=20, look=(0.15, -0.1)))
    shaft(ctx, [(-200, -200), (300, -200)], [(400, 2600), (1200, 2600)], hexc('#fff6d8'), 0.2)

EXTERIOR = dict(name='exterior', bg=ext_bg, mid=ext_mid, p_bg=0.5, anchor=(800, 1300),
                grade=dict(lift=(0.05, 0.04, 0.12), gain=(0.76, 0.76, 0.79), sat=1.35), bloom=0.25)

# ============ MECHANISM: inside the safety hoist (night blue + warm lamp) ============
MX_TOP = 1000
def mech_state(t):
    # returns bent (0..1), pawl (0..1), yp offset, rope tension
    if t < 43.75:
        return 1.0, 0.0, 0.0, 1.0
    slack = smooth((t - 43.75) / 0.3)
    bent = 1 - ease_out((t - 44.85) / 0.25) if t > 44.85 else 1.0
    pawl = smooth((t - 45.6) / 0.9)
    drop = 0.0
    if t > 44.0:
        drop = min(t - 44.0, 3.4) * 18.0  # slow-mo slide
    if t >= 47.4:
        drop = 3.4 * 18.0
    return bent, pawl, drop, 1 - slack

def mech_bg(ctx, t):
    bricks(ctx, -600, -600, 2200, 3200, '#3a4a8a', 80, 32, '#1e2550')
    glow(ctx, 1250, 520, 700, hexc('#ffb86a'), 0.45)
    shape(ctx, ellipse(1250, 520, 28, 24), hexc('#fff0c0'), lw=3)
    line(ctx, [(1250, -600), (1250, 495)], 4)
    ctx.rectangle(-600, -600, 2800, 3800)
    ctx.set_source(radgrad(800, 1000, 200, 1600, [(0, hexc('#1e2550', 0)), (1, hexc('#141a40', 0.55))])); ctx.fill()

def mech_mid(ctx, t):
    bent, pawl, drop, ten = mech_state(t)
    # rails with big teeth
    TOOTH = 72
    guide_rail(ctx, 290, -600, 3200, +1, w=80, tooth=TOOTH)
    guide_rail(ctx, 1310, -600, 3200, -1, w=80, tooth=TOOTH)
    cx = 800
    yp = 1700 + drop
    top = MX_TOP + drop
    half = 420
    # platform body
    for sx in (-1, 1):
        shape(ctx, rect(cx + sx * (half - 20) - 16, top, 32, yp - top), hexc('#3a4a66'), lw=4)
    shape(ctx, rect(cx - half - 20, yp, 2 * half + 40, 70), hexc('#b77a45'), lw=5, tex='streak', tex_alpha=0.5)
    line(ctx, [(cx - half, yp - 220), (cx + half, yp - 220)], 10, hexc('#3a4a66'))
    person(ctx, 760, yp, 470, OTIS_COAT, OTIS, dict(face=1, look=(0.1, -0.3), armR=20, armL=20, mouth='flat' if t < 44 else 'o'))
    line(ctx, [(cx - half, yp - 220), (cx + half, yp - 220)], 10, hexc('#3a4a66'))
    shape(ctx, rect(cx - half - 30, top - 20, 2 * half + 60, 48), hexc('#3a4a66'), lw=4, tex='noise')
    for x in range(int(cx - half), int(cx + half), 60):
        shape(ctx, ellipse(x, top + 4, 7, 7), hexc('#c9d6e6'), lw=2)
    # pawl hooks: pivot near ends, swing out
    for sx in (-1, 1):
        ext = pawl * 48
        px = cx + sx * (half - 60 + ext)
        def hook(c, px=px, sx=sx):
            c.move_to(px - sx * 120, top - 40)
            c.line_to(px + sx * 30, top - 20)
            c.line_to(px + sx * 60, top + 22)
            c.line_to(px + sx * 10, top + 16)
            c.line_to(px - sx * 120, top + 10)
            c.close_path()
        shape(ctx, hook, hexc('#d8e2ee'), lw=5)
        shape(ctx, ellipse(px - sx * 100, top - 15, 12, 12), hexc('#5b7a9a'), lw=3)
        # rod to spring end
        line(ctx, [(px - sx * 110, top - 20), (cx + sx * (half - 60), top - 40 - 0 * bent)], 7, hexc('#5b7a9a'))
    # spring
    att = spring_arc(ctx, cx, top - 40, half - 40, 130 * bent + 6, 26)
    shape(ctx, ellipse(att[0], att[1] - 10, 20, 20), hexc('#d6a24a'), lw=4)
    # rope up
    if ten > 0.02:
        rope(ctx, [(att[0], att[1] - 18), (att[0], -700)], lw=18, slack=(1 - ten) * 40, t=t)
    else:
        u = clamp((t - 44.05) / 1.2)
        rope(ctx, [(att[0], att[1] - 18), (att[0] + 60 * u, att[1] - 18 - lerp(900, 300, u))], lw=18, slack=50, t=t, waves=2)
    # catch flash + sparks
    if 47.35 < t < 47.8:
        a = 1 - (t - 47.35) / 0.45
        for sx in (-1, 1):
            glow(ctx, cx + sx * (half + 40), top, 200, hexc('#fff0b0'), 0.9 * a)
            rng = np.random.default_rng(int(t * 30))
            for i in range(10):
                ang = rng.random() * 2 * PI
                r = 40 + 140 * (1 - a)
                line(ctx, [(cx + sx * (half + 40) + math.cos(ang) * r * 0.5, top + math.sin(ang) * r * 0.5), (cx + sx * (half + 40) + math.cos(ang) * r, top + math.sin(ang) * r)], 4, hexc('#ffe08a', a))
    if 44.85 < t < 45.15:
        glow(ctx, cx, top - 60, 260, hexc('#cfe6ff'), 0.6)
    particles(ctx, 21, 50, (-200, -200, 1800, 2600), t, col=(0.6, 0.75, 1.0), size=3, drift=(3, -8), a=0.35)

MECH = dict(name='mech', bg=mech_bg, mid=mech_mid, p_bg=0.7, anchor=(800, 1200),
            grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.02, 1.08), sat=0.92), bloom=0.6)

# ============ BROADWAY 1857 (night) ============
def bw_bg(ctx, t):
    sky(ctx, -800, -1200, 2600, 1800, [(0, hexc('#141a4a')), (0.6, hexc('#2f3a8a')), (1, hexc('#6a5aa8'))])
    glow(ctx, 1300, 250, 400, hexc('#cfe0ff'), 0.4)
    shape(ctx, ellipse(1300, 250, 80, 80), hexc('#f4f6ff'), ink=False)
    rng = np.random.default_rng(1)
    for i in range(80):
        x, y = rng.uniform(-600, 2200), rng.uniform(-900, 900)
        shape(ctx, ellipse(x, y, 2.5, 2.5), hexc('#ffffff', 0.4 + 0.5 * abs(math.sin(t * 2 + i))), ink=False)

def bw_mid(ctx, t):
    base = 2000
    for (x, w, f) in ((-500, 380, 4), (1450, 400, 4)):
        bldg(ctx, x, w, f, base, '#5a3a6a', fh=170)
    # Haughwout: cast-iron, 5 floors, arched windows
    x0, x1 = -110, 1450
    fh = 230
    top = base - 5 * fh
    shape(ctx, rect(x0, top, x1 - x0, 5 * fh), hexc('#e8dcc0'), lw=5, tex='noise', tex_alpha=0.4)
    for f in range(5):
        yb = base - f * fh
        line(ctx, [(x0, yb - 8), (x1, yb - 8)], 8, hexc('#9a8a6a'))
        for i in range(7):
            wx = x0 + 60 + i * (x1 - x0 - 120) / 6.0 - 60
            wy = yb - fh + 50
            def win(c, wx=wx, wy=wy):
                c.move_to(wx, wy + 160); c.line_to(wx, wy + 50); c.arc(wx + 60, wy + 50, 60, PI, 2 * PI); c.line_to(wx + 120, wy + 160); c.close_path()
            lit = ((i + f * 2) % 3) != 0
            shape(ctx, win, hexc('#ffd28a' if lit else '#3a3a7a'), lw=4)
            if lit:
                glow(ctx, wx + 60, wy + 100, 120, hexc('#ffb86a'), 0.3)
            shape(ctx, rect(wx - 22, wy - 10, 14, 180), hexc('#d0c4a4'), lw=2.5)
    shape(ctx, rect(x0 - 30, top - 50, x1 - x0 + 60, 56), hexc('#cfc2a2'), lw=5)
    shape(ctx, rrect(250, top - 160, 840, 100, 10), hexc('#2b2a5a'), lw=4)
    text(ctx, 'E.V. HAUGHWOUT & CO.', 670, top - 110, 54, hexc('#f2d08a'), font='DejaVu Serif', spacing=2)
    # street
    shape(ctx, rect(-800, base, 2600, 1300), hexc('#3a3a6a'), lw=4, tex='noise', tex_alpha=0.6, tex_sx=2)
    shape(ctx, rrect(1240, 1700, 260, 70, 8), hexc('#e8dcc0'), lw=3)
    text(ctx, 'BROADWAY', 1370, 1736, 40, hexc('#2b2a5a'), font='DejaVu Serif')
    line(ctx, [(1370, 1770), (1370, 2120)], 8)
    # lamps
    for lx in (-60, 1600):
        shape(ctx, rect(lx - 9, 1650, 18, 520), hexc('#2b2230'), lw=3)
        shape(ctx, poly([(lx - 30, 1600), (lx + 30, 1600), (lx + 40, 1660), (lx - 40, 1660)]), hexc('#fff0c0'), lw=3)
        glow(ctx, lx, 1630, 380, hexc('#ffc46a'), 0.6)
    crowd(ctx, 41, [(2200, 330, 6, -200, 600), (2200, 330, 4, 950, 1700), (2480, 420, 5, -400, 2000)], t, 'murmur', 0.6, 0, bob=0.5)
    person(ctx, 780, 2230, 380, OTIS_COAT, OTIS, dict(face=-1, look=(-0.1, -0.3), mouth='smile'))

BROADWAY = dict(name='broadway', bg=bw_bg, mid=bw_mid, p_bg=0.4, anchor=(800, 1300),
                grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.05), bloom=0.6)

# ============ SHAFT: elevator cage rising, floor numbers ============
def shaft_floor(t):
    # floor value as function of time
    keys = [(53.0, 1.0), (55.5, 4.0), (55.85, 10.0), (56.25, 20.0), (56.7, 50.0), (60, 52.0)]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            return lerp(va, vb, smooth((t - a) / (b - a)) if b - a > 1 else (t - a) / (b - a))
    return 52

def shaft_bg(ctx, t):
    shape(ctx, rect(-600, -800, 2800, 3800), hexc('#5a3a6a'), ink=False, tex='noise', tex_alpha=0.5)

def shaft_mid(ctx, t):
    fv = shaft_floor(t)
    FH = 900
    # floors scroll down past the cage; cage fixed in world at y ~ 1500
    off = (fv % 1) * FH
    for k in range(-2, 4):
        fnum = int(math.floor(fv)) + k
        if fnum < 1:
            continue
        y = 1700 - k * FH + off  # floor slab y
        modern = fnum >= 15
        wall = '#3a5a8a' if modern else '#a04a4a'
        if modern:
            shape(ctx, rect(-600, y - FH, 2800, FH - 60), hexc(wall), lw=4, tex='noise', tex_alpha=0.4)
            for x in range(-600, 2200, 160):
                line(ctx, [(x, y - FH), (x, y - 60)], 4, hexc('#1e2a50', 0.6))
        else:
            bricks(ctx, -600, y - FH, 2200, y - 60, wall, 70, 28, '#5a2a3a')
        shape(ctx, rect(-600, y - 60, 2800, 60), hexc('#6b4a33'), lw=4, tex='streak')
        text(ctx, str(fnum), 330, y - FH / 2, 150, hexc('#fff4d6', 0.95), font='DejaVu Serif', ink=INK, inkw=8)
        text(ctx, str(fnum), 1270, y - FH / 2, 150, hexc('#fff4d6', 0.95), font='DejaVu Serif', ink=INK, inkw=8)
        glow(ctx, 1420, y - FH + 120, 300, hexc('#ffc46a'), 0.35)
    # cage
    cx, cy = 800, 1500
    shape(ctx, rect(cx - 330, cy - 760, 660, 760), hexc('#3a2a1a', 0.35), ink=False)
    person(ctx, 640, cy, 470, OTIS_COAT, OTIS, dict(face=1, look=(0, -0.3), mouth='smile'))
    person(ctx, 860, cy, 440, '#b5465f', {'bonnet': '#f0b7c6'}, dict(face=-1, look=(0, -0.3), mouth='o'))
    person(ctx, 1020, cy, 460, '#3f6fa8', {'bowler': '#2b2230'}, dict(face=-1, look=(0, -0.35), mouth='o'))
    for k in range(9):
        x = cx - 330 + k * 82.5
        line(ctx, [(x, cy - 760), (x, cy)], 7, hexc('#d6a24a'))
        line(ctx, [(x, cy - 760), (x, cy)], 2, hexc('#fff0b0', 0.6))
    shape(ctx, rect(cx - 350, cy - 800, 700, 50), hexc('#d6a24a'), lw=5)
    shape(ctx, rect(cx - 350, cy, 700, 50), hexc('#d6a24a'), lw=5)
    rope(ctx, [(cx, cy - 800), (cx, -1000)], lw=16)
    glow(ctx, cx, cy - 700, 260, hexc('#ffd28a'), 0.4)

SHAFT = dict(name='shaft', bg=shaft_bg, mid=shaft_mid, p_bg=1.0, anchor=(800, 1200),
             grade=dict(lift=(0.08, 0.05, 0.15), gain=(1.04, 0.99, 0.95), sat=1.05), bloom=0.5)

# ============ SKYLINE (night, payoff) ============
def sky_bg(ctx, t):
    sky(ctx, -800, -2000, 2600, 2200, [(0, hexc('#0f1640')), (0.55, hexc('#2a3a8a')), (0.85, hexc('#8a5aa8')), (1, hexc('#e08aa0'))])
    rng = np.random.default_rng(3)
    for i in range(120):
        x, y = rng.uniform(-800, 2400), rng.uniform(-2000, 1200)
        shape(ctx, ellipse(x, y, 2.5, 2.5), hexc('#ffffff', 0.3 + 0.6 * abs(math.sin(t * 2 + i))), ink=False)
    glow(ctx, 1150, 300, 500, hexc('#dfe8ff'), 0.45)
    shape(ctx, ellipse(1150, 300, 120, 120), hexc('#f6f7ff'), ink=False)

def tower(ctx, x, w, hgt, base, col, t, spire=False, seed=0):
    top = base - hgt
    def body(c):
        c.rectangle(x, top, w, hgt)
    shape(ctx, body, hexc(col), lw=5, tex='noise', tex_alpha=0.35)
    rng = np.random.default_rng(seed)
    cols = max(2, int(w / 46))
    rows = int(hgt / 60)
    for r in range(rows):
        for cidx in range(cols):
            lit = rng.random() < 0.45
            wx = x + 14 + cidx * (w - 28) / cols
            wy = base - 50 - r * 60
            ctx.rectangle(wx, wy, (w - 28) / cols - 12, 34)
            ctx.set_source_rgba(*hexc('#ffd28a' if lit else '#2a2a5a', 0.95 if lit else 0.8)); ctx.fill()
    if spire:
        shape(ctx, poly([(x + w * 0.2, top), (x + w * 0.8, top), (x + w * 0.65, top - 120), (x + w * 0.35, top - 120)]), hexc(col), lw=5)
        shape(ctx, poly([(x + w * 0.38, top - 120), (x + w * 0.62, top - 120), (x + w * 0.55, top - 240), (x + w * 0.45, top - 240)]), hexc(col), lw=5)
        line(ctx, [(x + w / 2, top - 240), (x + w / 2, top - 460)], 8)
        glow(ctx, x + w / 2, top - 460, 70, hexc('#ff6a6a'), 0.9)

def sky_mid(ctx, t):
    base = 2100
    g = smooth((t - 57.6) / 1.6)
    specs = [(-500, 220, 500, 1100, '#3a3a7a'), (-260, 200, 450, 1500, '#4a3a8a'), (-40, 240, 520, 1900, '#3a4a8a'),
             (1080, 230, 500, 1700, '#4a3a7a'), (1320, 210, 450, 1300, '#3a3a7a'), (1540, 260, 480, 1000, '#4a4a8a')]
    for i, (x, w, h0, h1, col) in enumerate(specs):
        tower(ctx, x, w, lerp(h0, h1, smooth((t - 57.6 - i * 0.08) / 1.4)), base, col, t, seed=i)
    # hero skyscraper rises last
    hh = lerp(500, 2650, smooth((t - 58.2) / 1.25))
    tower(ctx, 600, 400, hh, base, '#5a4a9a', t, spire=True, seed=9)
    # little 1857 building at base for scale
    bldg(ctx, 250, 300, 5, base, '#b5563f', fh=70)
    shape(ctx, rect(-800, base, 2600, 1000), hexc('#2a2a5a'), lw=4, tex='noise')
    ctx.rectangle(-800, 1200, 2600, 900)
    ctx.set_source(lingrad(0, 1300, 0, 2100, [(0, hexc('#c07aa8', 0)), (1, hexc('#c07aa8', 0.45))])); ctx.fill()

SKYLINE = dict(name='skyline', bg=sky_bg, mid=sky_mid, p_bg=0.45, anchor=(800, 1200),
               grade=dict(lift=(0.07, 0.06, 0.18), gain=(1.0, 1.0, 1.05), sat=1.05), bloom=0.65)
