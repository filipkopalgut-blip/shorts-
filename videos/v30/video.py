# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.1
TURN, REVEAL, PAYOFF = 29.9, 41.0, 51.0
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def pop_(t, g=0.04):
        n = int(0.06 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * 900 * tt) * np.exp(-tt * 60), t, g)
    ding(1.0, 0.03, 523); ding(3.4, 0.04, 784)
    whoosh(3.9, 0.4, 0.04); ding(4.4, 0.04, 660); whoosh(8.2, 0.4, 0.04)
    for k in range(6): snap(10.5 + k * 0.15, 0.03)
    whoosh(11.8, 0.4, 0.04); ding(13.7, 0.05, 1318); ding(13.9, 0.04, 1568)
    whoosh(15.6, 0.4, 0.04)
    for k in range(24): pop_(15.8 + k * (5.6 / 24) + 0.25, 0.025)
    ding(20.4, 0.04, 784); whoosh(22.4, 0.5, 0.05); thud(23.8, 0.1, 120); snap(25.8, 0.04); clank(26.6, 0.04, 900)
    ding(27.3, 0.04, 1046.5); ding(28.7, 0.05, 784); ding(28.9, 0.05, 1046.5)
    whoosh(29.8, 0.5, 0.05); ding(34.8, 0.04, 660); crowd(36.9, 38.4, 0.04, 0.8); thud(38.7, 0.08, 90); snap(39.9, 0.04)
    whoosh(40.9, 0.5, 0.04); ding(41.6, 0.03, 392); ding(44.2, 0.03, 523)
    whoosh(45.3, 0.4, 0.04); ding(47.9, 0.03, 1318); crowd(48.6, 50.4, 0.03, 0.5); ding(49.8, 0.04, 660)
    whoosh(50.9, 0.5, 0.05); ding(53.0, 0.04, 784)
    for k, f in enumerate([523, 659, 784, 1046.5]): ding(55.8 + k * 0.18, 0.04, f)
