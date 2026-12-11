# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.6
TURN, REVEAL, PAYOFF = 24.9, 40.3, 54.7
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def fanfare(t, g=0.04):
        for k, f in enumerate([523, 659, 784, 1046.5]): ding(t + k * 0.12, g, f)
    fanfare(1.2); crowd(1.4, 4.2, 0.04, 0.6); whoosh(4.4, 0.4, 0.04); ding(4.9, 0.04, 660)
    whoosh(10.0, 0.4, 0.04); thud(12.6, 0.12, 90); thud(13.6, 0.18, 70)
    whoosh(15.3, 0.4, 0.04); snap(18.6, 0.04); crowd(22.4, 24.4, 0.06, 0.95); thud(23.6, 0.15, 120)
    whoosh(24.9, 0.5, 0.05); crowd(25.2, 27.2, 0.04, 0.7); ding(29.6, 0.04, 784); clank(32.2, 0.04, 1200)
    fanfare(33.0, 0.035); crowd(33.2, 35.6, 0.05, 0.8)
    whoosh(35.8, 0.4, 0.04); snap(37.6, 0.04); whoosh(40.2, 0.4, 0.04); clank(42.4, 0.04, 1600); ding(43.0, 0.05, 1318)
    whoosh(44.5, 0.4, 0.04); thud(45.0, 0.12, 100); thud(46.5, 0.12, 80); thud(47.5, 0.12, 100)
    whoosh(49.9, 0.5, 0.05); crowd(50.2, 54.4, 0.04, 0.3); ding(51.3, 0.03, 330)
    whoosh(54.6, 0.5, 0.05)
    for k in range(8): clank(55.2 + k * 0.25, 0.03, 700 + k * 80)
    fanfare(57.4, 0.05); crowd(57.4, 58.6, 0.07, 0.9)
