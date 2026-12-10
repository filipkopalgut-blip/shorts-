# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.6
TURN, REVEAL, PAYOFF = 33.9, 42.9, 53.1
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def jet(t0, t1, g=0.04):
        x = lp(noise(t1 - t0), 500) + 0.3 * bp(noise(t1 - t0), 2000, 5000); n = len(x); tt = np.arange(n) / SR
        x *= np.minimum(1, np.minimum(tt / 0.6, (t1 - t0 - tt) / 0.6)); place(buf, x, t0, g)
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def flap(t0, t1, g=0.03):
        k = 0
        while t0 + k * 0.07 < t1: clank(t0 + k * 0.07, g, 2600 + (k % 3) * 300); k += 1
    sparkle(0.1); whoosh(0.95, 0.4, 0.05); ding(1.2, 0.04)
    jet(2.35, 4.3, 0.06)
    sparkle(4.3, 0.035)
    whoosh(5.75, 0.6, 0.05); crowd(5.75, 9.2, 0.04, 0.2)
    for k in range(4): clank(6.6 + k * 1.0, 0.03, 1800)   # tea cup
    jet(8.4, 9.2, 0.05)
    ding(9.3, 0.04); crowd(9.2, 13.4, 0.03, 0.1)
    whoosh(13.5, 0.4, 0.05); flap(13.6, 15.6, 0.025)
    crowd(13.5, 16.6, 0.05, 0.2)
    whoosh(16.6, 0.4, 0.05); thud(19.3, 0.12, 80)
    whoosh(21.0, 0.6, 0.06); sparkle(21.6, 0.04)
    snap(24.3, 0.05); sparkle(27.7, 0.035)
    whoosh(29.0, 0.4, 0.05); thud(29.6, 0.15, 120)
    sparkle(30.4, 0.03); sparkle(31.3, 0.035)
    crowd(33.8, 36.5, 0.1, 0.5)
    for k in range(6): clank(36.6 + k * 0.1, 0.04, 2200 + k * 150)
    jet(38.9, 40.3, 0.06)
    crowd(40.3, 42.8, 0.015, 0.0)
    whoosh(42.8, 0.4, 0.05); thud(43.1, 0.12, 90)
    for k in range(14): clank(44.8 + k * 0.12, 0.025, 3200)   # clock spinning
    for k in range(20): snap(46.5 + k * 0.1, 0.02)   # tickets
    whoosh(50.2, 0.4, 0.04); crowd(50.2, 53.0, 0.03, 0.1)
    whoosh(53.0, 0.5, 0.05); flap(53.1, 53.8, 0.025)
    thud(55.1, 0.1, 140)
    thud(56.3, 0.25, 110); snap(56.3, 0.08)
    jet(56.8, 58.6, 0.035)
