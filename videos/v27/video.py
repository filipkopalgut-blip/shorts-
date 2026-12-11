# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.9
TURN, REVEAL, PAYOFF = 19.0, 38.6, 53.8
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def drone(t0, t1, g=0.02, f=110):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        x = np.sin(2 * np.pi * f * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * tt))
        place(buf, x * np.minimum(1, tt / 0.5) * np.minimum(1, (tt[-1] - tt) / 0.5), t0, g)
    def birds(t0, t1, g=0.012):
        t = t0
        while t < t1:
            n = int(0.12 * SR); tt = np.arange(n) / SR; f = 2400 + 900 * np.sin(t * 7)
            place(buf, np.sin(2 * np.pi * (f + 1500 * tt) * tt) * np.exp(-tt * 30), t, g); t += 0.7 + 0.5 * abs(np.sin(t * 3))
    birds(0.0, 3.4); thud(1.4, 0.12, 80); whoosh(3.3, 0.4, 0.04)
    ding(3.6, 0.04, 660); whoosh(8.0, 0.4, 0.03); thud(11.6, 0.15, 90); thud(13.7, 0.12, 110)
    whoosh(15.8, 0.4, 0.04); birds(15.8, 19.0); ding(16.5, 0.04, 523)
    whoosh(19.0, 0.4, 0.05); drone(20.8, 24.6, 0.03, 120); snap(23.6, 0.05); thud(23.7, 0.12, 100)
    whoosh(25.1, 0.4, 0.04); snap(28.6, 0.05); whoosh(28.7, 0.3, 0.04); thud(28.8, 0.12, 100)
    whoosh(30.3, 0.4, 0.04); birds(30.3, 38.6)
    for k in range(8): clank(30.8 + k * 0.85, 0.012, 1800 + k * 60)
    ding(37.0, 0.03, 330)
    whoosh(38.6, 0.5, 0.05); birds(38.6, 49.4); snap(44.2, 0.05); thud(44.4, 0.15, 90)
    whoosh(45.0, 0.4, 0.04); thud(46.7, 0.12, 100)
    whoosh(49.4, 0.5, 0.05); drone(49.4, 53.7, 0.03, 140)
    whoosh(53.7, 0.5, 0.05); ding(54.7, 0.04, 784)
    whoosh(56.3, 0.4, 0.04); clank(57.3, 0.06, 900); ding(57.7, 0.05, 1046.5); ding(57.9, 0.04, 1568)
