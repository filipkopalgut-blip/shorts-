# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 57.4
TURN, REVEAL, PAYOFF = 16.1, 31.9, 51.2
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def cluck(t, g=0.03):
        n = int(0.09 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (600 + 900 * tt / 0.09) * tt) * np.exp(-tt * 30), t, g)
    def fanfare(t, g=0.04):
        for k, f in enumerate([523, 659, 784, 1046.5]): ding(t + k * 0.12, g, f)
    crowd(0.2, 3.0, 0.05, 0.9); ding(1.9, 0.05, 1046.5)
    whoosh(2.9, 0.4, 0.04); for_k = [cluck(4.0 + k * 0.6) for k in range(6)]; ding(3.4, 0.04, 660)
    whoosh(8.5, 0.4, 0.04); whoosh(10.3, 0.4, 0.04); whoosh(10.8, 0.25, 0.06); thud(11.05, 0.2, 80)
    whoosh(11.6, 0.4, 0.04); snap(12.3, 0.04); snap(14.4, 0.04)
    whoosh(16.0, 0.4, 0.04); thud(16.5, 0.06, 140)
    for k in range(10): snap(17.3 + k * 0.05, 0.015)
    for k in range(4): cluck(18.3 + k * 0.25)
    for k in range(8): snap(19.5 + k * 0.18, 0.02)
    for k in range(5): cluck(21.1 + k * 0.12, 0.04)
    whoosh(23.2, 0.4, 0.04); ding(23.7, 0.04, 784); ding(27.0, 0.04, 1046.5)
    whoosh(27.6, 0.4, 0.04)
    for k in range(5): ding(28.8 + k * 0.7, 0.015, 1800)
    whoosh(31.8, 0.4, 0.04); ding(32.7, 0.04, 660); fanfare(35.0, 0.03); snap(36.1, 0.04)
    whoosh(38.1, 0.5, 0.05); crowd(38.4, 48.6, 0.05, 0.8)
    for k in range(3): clank(41.3 + k * 0.15, 0.03, 2400)
    snap(43.8, 0.04); snap(44.2, 0.04)
    for k in range(10): clank(46.5 + k * 0.16, 0.025, 1800 + k * 60)
    whoosh(49.0, 0.4, 0.04); ding(49.7, 0.04, 523)
    whoosh(51.1, 0.5, 0.05); crowd(51.3, 57.4, 0.05, 0.9); ding(52.6, 0.04, 784)
    fanfare(54.7, 0.05); crowd(55.6, 57.4, 0.07, 1.0)
