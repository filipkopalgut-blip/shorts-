# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.8
TURN, REVEAL, PAYOFF = 27.0, 38.2, 51.6
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def keys(t0, t1, g=0.025):
        k = 0
        while t0 + k * 0.085 < t1: snap(t0 + k * 0.085, g); k += 1
    def click(t, g=0.05): snap(t, g); snap(t + 0.06, g * 0.6)
    def beep(t, g=0.03, f=880, d=0.12):
        n = int(d * SR); tt = np.arange(n) / SR; place(buf, np.sign(np.sin(2 * np.pi * f * tt)) * 0.4, t, g)
    def glitchz(t0, t1, g=0.03):
        k = 0
        while t0 + k * 0.11 < t1: beep(t0 + k * 0.11, g * (0.5 + (k * 7 % 5) / 10), 200 + (k * 137 % 9) * 160, 0.05); k += 1
    click(0.6); click(1.2); whoosh(2.0, 0.5, 0.05); thud(3.85, 0.15, 90); ding(3.9, 0.05, 1318)
    whoosh(5.0, 0.4, 0.04)
    for k in range(3): clank(9.8 + k * 0.5, 0.012, 900)
    keys(13.4, 14.6); ding(15.7, 0.05, 1318); ding(15.85, 0.05, 1568)
    click(18.4, 0.06); beep(19.4, 0.03, 1200); beep(19.6, 0.03, 1600)
    whoosh(20.8, 0.5, 0.05); crowd(20.8, 23.3, 0.04, 0.4)
    for k in range(7): ding(23.5 + k * 0.45, 0.025, 1760)
    whoosh(27.0, 0.6, 0.05); glitchz(27.0, 31.2)
    whoosh(31.3, 0.3, 0.03)
    keys(33.4, 34.3); whoosh(34.3, 0.5, 0.05)
    for k in range(16): beep(35.0 + k * 0.1, 0.025, 1000 if k % 2 else 700, 0.08)
    thud(36.2, 0.2, 80); for_k = [clank(36.9 + k * 0.07, 0.02, 2600) for k in range(12)]
    whoosh(38.2, 0.6, 0.05); sparkle(38.9, 0.04)
    sparkle(44.7, 0.04); sparkle(45.3, 0.04)
    whoosh(46.4, 0.5, 0.04); crowd(46.4, 51.5, 0.04, 0.3)
    whoosh(51.6, 0.5, 0.05); thud(52.15, 0.15, 100); sparkle(52.2, 0.05)
    thud(53.85, 0.12, 90); ding(53.9, 0.04, 1318)
    click(54.6, 0.06)
    crowd(55.3, 58.8, 0.1, 0.7); sparkle(56.0, 0.05); sparkle(57.6, 0.05)
