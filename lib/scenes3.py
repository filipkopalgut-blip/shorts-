"""Rich environment helpers for the style-2 look: layered, lit, textured, hazy."""
from common import *

def sky2(ctx, x0, y0, x1, y1, stops):
    ctx.rectangle(x0, y0, x1 - x0, y1 - y0)
    ctx.set_source(lingrad(0, y0, 0, y1, stops)); ctx.fill()

def cloud2(ctx, x, y, s, a=1.0, tint='#ffffff', shade='#b8c8e8'):
    """puffy cloud with a shaded underside"""
    blobs = [(-1.1, 0.25, 0.65), (-0.45, -0.15, 0.85), (0.35, -0.3, 0.95), (1.1, 0.1, 0.7), (0.1, 0.3, 0.8)]
    for (bx, by, r) in blobs:
        shape(ctx, ellipse(x + bx * s, y + by * s, r * s, r * s * 0.85), hexc(shade, a), ink=False)
    for (bx, by, r) in blobs:
        shape(ctx, ellipse(x + bx * s - 0.08 * s, y + by * s - 0.12 * s, r * s * 0.92, r * s * 0.75), hexc(tint, a), ink=False)

def haze(ctx, x0, y0, x1, y1, col, a0=0.0, a1=0.6):
    ctx.rectangle(x0, y0, x1 - x0, y1 - y0)
    ctx.set_source(lingrad(0, y0, 0, y1, [(0, hexc(col, a0)), (1, hexc(col, a1))])); ctx.fill()

def hills(ctx, y, t, cols=('#7ab0d0', '#6aa86a', '#4f9a4f'), x0=-1600, x1=3200, seed=1):
    rng = np.random.default_rng(seed)
    for i, c in enumerate(cols):
        base = y + i * 140
        amp = 60 + i * 40
        ph = rng.uniform(0, 6)
        def hp(cx, base=base, amp=amp, ph=ph, i=i):
            cx.move_to(x0, base + 900)
            for xx in range(x0, x1 + 1, 40):
                cx.line_to(xx, base - amp * (0.6 + 0.4 * math.sin(xx * 0.002 * (1 + i * 0.4) + ph)))
            cx.line_to(x1, base + 900); cx.close_path()
        shape(ctx, hp, hexc(c), ink=i > 0, lw=3, tex='noise', tex_alpha=0.3)

def tree(ctx, x, y, s, col='#3f8a3f', trunk='#7a4a2a'):
    shape(ctx, rect(x - 0.12 * s, y - 0.9 * s, 0.24 * s, 0.9 * s), hexc(trunk), lw=max(2, s * 0.02), tex='streak')
    for (bx, by, r) in ((-0.35, -1.15, 0.45), (0.35, -1.2, 0.45), (0, -1.55, 0.55), (0, -1.0, 0.5)):
        shape(ctx, ellipse(x + bx * s, y + by * s, r * s, r * s * 0.9), hexc(col), lw=max(2, s * 0.02))
    for (bx, by, r) in ((-0.15, -1.7, 0.18), (0.2, -1.35, 0.12)):
        shape(ctx, ellipse(x + bx * s, y + by * s, r * s, r * s * 0.8), mix(hexc(col), (1, 1, 0.8, 1), 0.35), ink=False)

def pine(ctx, x, y, s, col='#2f6a4a'):
    for k in range(3):
        w = (0.6 - k * 0.15) * s
        yy = y - 0.3 * s - k * 0.45 * s
        shape(ctx, poly([(x - w, yy), (x + w, yy), (x, yy - 0.75 * s)]), hexc(col), lw=max(2, s * 0.02))

def grass(ctx, x0, y0, x1, y1, t, col='#5aa84a', tufts=60, flowers=True, seed=3):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), lw=4, tex='noise', tex_alpha=0.45,
          grad=lingrad(0, y0, 0, y1, [(0, mix(hexc(col), (0.8, 0.9, 1, 1), 0.3)), (1, mix(hexc(col), (0.1, 0.2, 0.05, 1), 0.25))]))
    rng = np.random.default_rng(seed)
    for k in range(tufts):
        x = rng.uniform(x0, x1); y = rng.uniform(y0 + 20, y1)
        s = 0.5 + (y - y0) / max(1, (y1 - y0)) * 1.5
        for d in (-1, 0, 1):
            line(ctx, [(x + d * 8 * s, y), (x + d * 14 * s + 3 * math.sin(t * 2 + k), y - 30 * s)], 3 * s, mix(hexc(col), (0, 0.1, 0, 1), 0.35))
        if flowers and k % 4 == 0:
            shape(ctx, ellipse(x + 10 * s, y - 34 * s, 7 * s, 7 * s), hexc(['#ffd84a', '#ffffff', '#ff7a9a', '#b07aff'][k % 4]), lw=1.5)

def wood_floor(ctx, x0, y0, x1, y1, vpx, vpy, col='#b8844f', n=24):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False, tex='streak', tex_alpha=0.5, tex_sx=2,
          grad=lingrad(0, y0, 0, y1, [(0, mix(hexc(col), (0.2, 0.1, 0.2, 1), 0.3)), (1, hexc(col))]))
    for k in range(-n, n + 1):
        xb = vpx + k * (x1 - x0) / n * 1.2
        xt = vpx + (xb - vpx) * (y0 - vpy) / max(1, (y1 - vpy))
        line(ctx, [(xt, y0), (xb, y1)], 3, hexc('#3a2418', 0.5))
    yy = y0; step = 30
    while yy < y1:
        line(ctx, [(x0, yy), (x1, yy)], 2, hexc('#3a2418', 0.25)); step *= 1.25; yy += step

def wallpaper(ctx, x0, y0, x1, y1, col='#b8323c', motif='fleur', mcol='#e8b84a', cell=110):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False, tex='noise', tex_alpha=0.3)
    ctx.save(); ctx.rectangle(x0, y0, x1 - x0, y1 - y0); ctx.clip()
    r = 0
    yy = y0
    while yy < y1 + cell:
        xx = x0 + (cell / 2 if r % 2 else 0)
        while xx < x1 + cell:
            if motif == 'fleur':
                c = hexc(mcol, 0.8)
                shape(ctx, ellipse(xx, yy - 12, 8, 18), c, ink=False)
                shape(ctx, ellipse(xx - 14, yy - 2, 12, 7), c, ink=False)
                shape(ctx, ellipse(xx + 14, yy - 2, 12, 7), c, ink=False)
                shape(ctx, rect(xx - 12, yy + 6, 24, 5), c, ink=False)
            elif motif == 'dots':
                shape(ctx, ellipse(xx, yy, 10, 10), hexc(mcol, 0.6), ink=False)
            elif motif == 'stripe':
                ctx.rectangle(xx, y0, cell * 0.35, y1 - y0); ctx.set_source_rgba(*hexc(mcol, 0.25)); ctx.fill()
            xx += cell
        yy += cell; r += 1
    ctx.restore()

def wainscot(ctx, x0, y, x1, h, col='#6b3f25'):
    shape(ctx, rect(x0, y, x1 - x0, h), hexc(col), lw=4, tex='streak', tex_alpha=0.5)
    for xx in range(int(x0) + 40, int(x1), 220):
        shape(ctx, rrect(xx, y + 30, 170, h - 60, 10), mix(hexc(col), (1, 0.9, 0.7, 1), 0.12), lw=3)
    shape(ctx, rect(x0, y - 16, x1 - x0, 22), mix(hexc(col), (1, 0.9, 0.6, 1), 0.3), lw=3)

def curtain(ctx, x, y, w, h, col='#b8202c', tie='#e8b84a', side=1):
    folds = 6
    for k in range(folds):
        fx = x + k * w / folds
        c = mix(hexc(col), (0.1, 0, 0.1, 1), 0.3 if k % 2 else 0.0)
        def cp(c_, fx=fx):
            c_.move_to(fx, y); c_.line_to(fx + w / folds, y)
            c_.curve_to(fx + w / folds + side * 20, y + h * 0.5, fx + w / folds - side * w * 0.25, y + h * 0.6, fx + w / folds, y + h)
            c_.line_to(fx, y + h); c_.close_path()
        shape(ctx, cp, c, lw=3)
    shape(ctx, rrect(x - 10, y + h * 0.55, w + 20, 30, 12), hexc(tie), lw=3)
    # valance
    for k in range(int(w / 80) + 1):
        ctx.new_path(); ctx.arc(x + k * 80 + 40, y, 42, 0, PI)
        ctx.set_source_rgba(*mix(hexc(col), (0.1, 0, 0.1, 1), 0.15)); ctx.fill_preserve()
        ctx.set_source_rgba(*INK); ctx.set_line_width(3); ctx.stroke()

def window_lit(ctx, x, y, w, h, sky_stops, light_col='#fff0c8', floor_y=None, a=0.35):
    shape(ctx, rrect(x - 14, y - 14, w + 28, h + 28, 12), hexc('#f4ead2'), lw=5)
    ctx.save(); ctx.new_path(); ctx.rectangle(x, y, w, h); ctx.clip()
    sky2(ctx, x, y, x + w, y + h, sky_stops)
    ctx.restore()
    ctx.new_path(); ctx.rectangle(x, y, w, h); ctx.set_source_rgba(*INK); ctx.set_line_width(5); ctx.stroke()
    line(ctx, [(x + w / 2, y), (x + w / 2, y + h)], 8, hexc('#f4ead2')); line(ctx, [(x, y + h / 2), (x + w, y + h / 2)], 8, hexc('#f4ead2'))
    if floor_y:
        ctx.save(); ctx.set_operator(cairo.OPERATOR_ADD)
        ctx.move_to(x, y); ctx.line_to(x + w, y); ctx.line_to(x + w + w * 1.2, floor_y + 200); ctx.line_to(x + w * 0.4, floor_y + 200); ctx.close_path()
        ctx.set_source(lingrad(0, y, 0, floor_y + 200, [(0, hexc(light_col, a)), (1, hexc(light_col, 0))])); ctx.fill(); ctx.restore()

def lamp(ctx, x, y, r=40, col='#ffd28a', a=0.6):
    line(ctx, [(x, y - 400), (x, y - r)], 4)
    shape(ctx, poly([(x - r * 1.4, y), (x + r * 1.4, y), (x + r * 0.6, y - r), (x - r * 0.6, y - r)]), hexc('#c8a040'), lw=3)
    shape(ctx, ellipse(x, y + 8, r * 0.5, r * 0.4), hexc('#fff4d0'), ink=False)
    glow(ctx, x, y + 40, r * 14, hexc(col), a)

def house(ctx, x, y, w, h, wall='#e8d4b0', roof='#b8503a', door='#6b3f25', lit=False):
    shape(ctx, rect(x, y - h, w, h), hexc(wall), lw=5, tex='streak', tex_alpha=0.35)
    for k in range(int(h / 40)):
        line(ctx, [(x, y - h + k * 40), (x + w, y - h + k * 40)], 2, hexc('#000000', 0.12))
    shape(ctx, poly([(x - 40, y - h), (x + w + 40, y - h), (x + w / 2, y - h - w * 0.45)]), hexc(roof), lw=5, tex='noise')
    shape(ctx, rrect(x + w * 0.4, y - h * 0.5, w * 0.2, h * 0.5, 10), hexc(door), lw=4)
    for wx in (x + w * 0.12, x + w * 0.7):
        shape(ctx, rect(wx, y - h * 0.75, w * 0.18, h * 0.25), hexc('#ffd28a' if lit else '#6a8ac8'), lw=4)
        if lit:
            glow(ctx, wx + w * 0.09, y - h * 0.62, w * 0.3, hexc('#ffc46a'), 0.5)

def fence(ctx, x0, x1, y, h=120, col='#f4f0e8'):
    for xx in range(int(x0), int(x1), 50):
        shape(ctx, poly([(xx, y), (xx + 30, y), (xx + 30, y - h), (xx + 15, y - h - 20), (xx, y - h)]), hexc(col), lw=3)
    for yy in (y - h * 0.3, y - h * 0.75):
        shape(ctx, rect(x0, yy, x1 - x0, 14), hexc(col), lw=3)

def stone_wall(ctx, x0, y0, x1, y1, col='#a8a0a0'):
    shape(ctx, rect(x0, y0, x1 - x0, y1 - y0), hexc(col), ink=False, tex='noise', tex_alpha=0.4)
    rng = np.random.default_rng(5)
    yy = y0; r = 0
    while yy < y1:
        hh = 70
        xx = x0 - (60 if r % 2 else 0)
        while xx < x1:
            ww = rng.uniform(110, 170)
            c = mix(hexc(col), (0.2, 0.15, 0.25, 1), rng.uniform(0, 0.25))
            shape(ctx, rrect(xx + 4, yy + 4, ww - 8, hh - 8, 12), c, lw=3)
            xx += ww
        yy += hh; r += 1
