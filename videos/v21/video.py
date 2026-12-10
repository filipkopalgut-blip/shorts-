# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 61.0
TURN, REVEAL, PAYOFF = 34.2, 48.1, 57.0
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def crunch(t, g=0.03):
        for k in range(4): clank(t + k * 0.05, g * (1 - k * 0.2), 1500 + k * 400)
    def saw(t0, t1, g=0.025):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * 220 * tt)) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * tt))
        place(buf, x * np.minimum(1, tt / 0.1) * np.minimum(1, (tt[-1] - tt) / 0.2), t0, g)
    crunch(0.7); crunch(1.6); whoosh(2.6, 0.4, 0.04); thud(2.9, 0.15, 90)
    whoosh(7.4, 0.5, 0.04); crowd(7.4, 9.0, 0.04, 0.4)
    crunch(12.2, 0.04); clank(12.7, 0.04, 900); thud(13.3, 0.12, 120)
    whoosh(14.0, 0.4, 0.04); ding(16.9, 0.04, 880); ding(19.2, 0.04, 1318)
    whoosh(20.7, 0.5, 0.05); crowd(20.9, 25.2, 0.06, 0.7); sparkle(21.0, 0.05)
    for k, t in enumerate([26.4, 27.3, 28.4, 29.7]): thud(t, 0.15, 100); ding(t + 0.05, 0.035, 1318 + k * 200)
    crowd(29.8, 30.8, 0.06, 0.9)
    whoosh(30.8, 0.5, 0.04); thud(33.4, 0.12, 90)
    whoosh(34.2, 0.5, 0.05); crunch(35.3, 0.04)
    saw(36.4, 38.2, 0.03); whoosh(38.2, 0.4, 0.04)
    for k in range(8): crunch(39.0 + k * 0.5, 0.025)
    thud(44.6, 0.12, 80); ding(45.9, 0.04, 440)
    whoosh(48.1, 0.5, 0.05); for_k = [crunch(48.4 + k * 0.35, 0.02) for k in range(8)]; thud(51.1, 0.2, 80); sparkle(51.2, 0.05)
    whoosh(51.9, 0.5, 0.05); crowd(52.4, 56.6, 0.06, 0.7); sparkle(55.5, 0.06)
    whoosh(57.0, 0.4, 0.04); crunch(59.35, 0.06); crunch(59.7, 0.06); crunch(60.05, 0.06)
    crowd(59.8, 61.0, 0.08, 0.9)
