# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.2
TURN, REVEAL, PAYOFF = 32.6, 41.2, 52.7
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def chug(t0, t1, g=0.05):
        t = t0
        while t < t1: thud(t, g, 60); t += 0.32
    ding(1.0, 0.05, 784); thud(1.1, 0.12, 110); ding(3.3, 0.05, 1046.5)
    whoosh(5.0, 0.4, 0.04); crowd(5.4, 9.0, 0.03, 0.4); whoosh(9.2, 0.4, 0.04); snap(9.6, 0.04)
    whoosh(14.2, 0.4, 0.04)
    for k in range(6): snap(14.9 + k * 0.15, 0.03)
    whoosh(20.3, 0.4, 0.04); thud(22.0, 0.15, 90); crowd(22.2, 25.0, 0.05, 0.9)
    whoosh(23.8, 0.4, 0.04); whoosh(26.3, 0.6, 0.05); whoosh(29.5, 0.4, 0.04); ding(29.9, 0.04, 330)
    whoosh(32.5, 0.5, 0.05); for_k = [clank(36.4 + k * 0.12, 0.03, 1500 + k * 100) for k in range(5)]; ding(36.5, 0.04, 1318)
    whoosh(38.1, 0.4, 0.04); chug(38.3, 41.1, 0.06); ding(39.7, 0.04, 660)
    whoosh(41.0, 0.4, 0.04)
    for k in range(6): clank(41.3 + k * 0.4, 0.02, 2200)
    ding(43.6, 0.04, 330); whoosh(44.3, 0.4, 0.04); thud(45.1, 0.1, 80)
    whoosh(46.8, 0.4, 0.04); crowd(47.0, 52.4, 0.04, 0.6); thud(49.5, 0.15, 120)
    whoosh(52.5, 0.5, 0.05); ding(53.0, 0.04, 880); ding(53.3, 0.04, 880)
    for k in range(8): thud(54.6 + k * 0.18, 0.06, 140)
    whoosh(55.1, 0.4, 0.05); thud(56.6, 0.15, 90); ding(56.7, 0.05, 1046.5); crowd(56.8, 58.2, 0.06, 0.9)
