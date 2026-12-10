# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 57.9
TURN, REVEAL, PAYOFF = 25.2, 44.4, 50.2
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, noise, bp, lp, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'noise', 'bp', 'lp', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def coins(t0, t1, g=0.02):
        k = 0
        while t0 + k * 0.09 < t1: clank(t0 + k * 0.09, g * (0.6 + 0.4 * ((k * 7) % 5) / 5), 2600 + (k * 37 % 9) * 180); k += 1
    def keys(t0, t1, g=0.025):
        k = 0
        while t0 + k * 0.085 < t1: snap(t0 + k * 0.085, g); k += 1
    def honk(t, g=0.04):
        n = int(0.35 * SR); tt = np.arange(n) / SR
        place(buf, np.sign(np.sin(2 * np.pi * 420 * tt)) * 0.5 * np.minimum(1, (0.35 - tt) * 20), t, g)
    sparkle(0.1); coins(0.2, 2.3, 0.02)
    whoosh(2.4, 0.5, 0.05); coins(2.5, 4.6, 0.03)
    whoosh(4.9, 0.4, 0.04)
    keys(10.5, 11.8)
    ding(11.8, 0.05, 880)
    for k in range(4): clank(16.2 + k * 0.4, 0.015, 900)   # clock ticks
    whoosh(17.6, 0.4, 0.05); sparkle(17.9, 0.03)
    ding(19.9, 0.03, 660); ding(20.3, 0.03, 660)   # phone ring
    whoosh(22.9, 0.5, 0.05); honk(23.4); thud(24.1, 0.08, 160)
    whoosh(25.2, 0.6, 0.05)
    snap(28.2, 0.04); thud(29.9, 0.08, 120)
    whoosh(32.3, 0.4, 0.04); sparkle(32.6, 0.035); crowd(32.4, 35.4, 0.03, 0.3)
    whoosh(35.6, 0.5, 0.05); sparkle(36.0, 0.04)
    whoosh(39.5, 0.8, 0.05)
    for t in (41.0, 41.8, 42.9): ding(t, 0.05, 1318)
    coins(43.0, 44.3, 0.03)
    whoosh(44.4, 0.6, 0.05); coins(44.6, 50.0, 0.025)
    crowd(50.2, 54.5, 0.09, 0.6)
    whoosh(54.5, 0.4, 0.04); sparkle(55.0, 0.04); sparkle(56.5, 0.05)
