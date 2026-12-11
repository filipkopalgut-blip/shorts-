# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 59.4
TURN, REVEAL, PAYOFF = 28.7, 42.6, 53.8
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def rattle(t0, t1, g=0.018):
        t = t0
        while t < t1: snap(t, g); t += 0.09
    def boing(t, g=0.04):
        n = int(0.25 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (300 - 150 * tt / 0.25) * tt) * np.exp(-tt * 10), t, g)
    def fanfare(t, g=0.04):
        for k, f in enumerate([523, 659, 784, 1046.5]): ding(t + k * 0.12, g, f)
    rattle(1.6, 4.0); ding(2.4, 0.05, 330)
    whoosh(4.0, 0.5, 0.04); ding(4.6, 0.04, 784); whoosh(7.1, 0.4, 0.04); ding(10.0, 0.04, 660)
    whoosh(12.6, 0.5, 0.05)
    for k in range(16): thud(12.9 + k * 0.15, 0.05, 140 + (k % 3) * 20)
    for k in range(10): snap(15.6 + k * 0.3, 0.03)
    snap(18.7, 0.04); whoosh(19.6, 0.4, 0.04)
    for k in range(3): clank(21.4 + k * 0.5, 0.04, 1200)
    ding(27.5, 0.04, 880); whoosh(28.6, 0.5, 0.05); ding(29.5, 0.04, 660)
    whoosh(31.4, 0.4, 0.04); rattle(31.8, 36.6)
    for k in range(12): thud(33.0 + k * 0.12, 0.04, 160)
    ding(35.6, 0.04, 1318); whoosh(37.0, 0.5, 0.04)
    for k in range(14): thud(37.3 + k * 0.33, 0.06, 70)
    rattle(38.4, 41.2, 0.012); boing(40.9); boing(41.4); snap(41.4, 0.04)
    whoosh(42.5, 0.4, 0.04); ding(43.7, 0.04, 523)
    whoosh(46.5, 0.4, 0.04); ding(47.7, 0.03, 330); ding(48.5, 0.03, 523); ding(49.2, 0.03, 330)
    whoosh(50.2, 0.4, 0.04)
    for k in range(10): clank(50.8 + k * 0.1, 0.02, 1600 + k * 50)
    ding(52.8, 0.04, 784)
    whoosh(53.7, 0.5, 0.05); snap(55.0, 0.04)
    fanfare(57.9, 0.05); crowd(58.0, 59.4, 0.05, 0.9)
