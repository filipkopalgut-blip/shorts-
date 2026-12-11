# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 57.7
TURN, REVEAL, PAYOFF = 31.1, 42.2, 52.1
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def horn(t, g=0.03, f=110):
        n = int(1.2 * SR); tt = np.arange(n) / SR
        place(buf, (np.sign(np.sin(2 * np.pi * f * tt)) * 0.5 + np.sin(2 * np.pi * f * 2 * tt)) * np.minimum(1, tt / 0.1) * np.minimum(1, (tt[-1] - tt) / 0.2), t, g)
    def splash(t, g=0.04):
        n = int(1.5 * SR); tt = np.arange(n) / SR
        place(buf, np.random.default_rng(3).normal(0, 1, n) * np.exp(-tt * 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * tt)), t, g)
    crowd(0.2, 4.4, 0.04, 0.6); whoosh(4.6, 0.4, 0.04); ding(4.9, 0.04, 660)
    whoosh(9.5, 0.4, 0.04); thud(10.4, 0.15, 60); splash(10.6, 0.02)
    whoosh(14.8, 0.4, 0.04); ding(15.5, 0.05, 880); snap(17.1, 0.04)
    whoosh(18.7, 0.5, 0.04); ding(22.0, 0.03, 330); whoosh(24.9, 0.3, 0.03); ding(28.5, 0.05, 1318); clank(29.6, 0.04, 1500)
    whoosh(31.0, 0.5, 0.05)
    for k in range(10): thud(33.5 + k * 0.32, 0.05, 110 + k * 5)
    for k in range(6): clank(34.6 + k * 0.3, 0.02, 1200 + k * 100)
    whoosh(36.9, 0.5, 0.05); horn(37.2, 0.03); ding(39.5, 0.03, 784); ding(40.3, 0.03, 880)
    whoosh(42.1, 0.5, 0.05)
    for k in range(10): thud(42.5 + k * 0.18, 0.05, 120)
    whoosh(45.4, 0.4, 0.04); splash(45.8, 0.06)
    whoosh(48.3, 0.5, 0.05); crowd(48.6, 57.7, 0.06, 0.8); ding(48.7, 0.05, 1046.5); ding(48.9, 0.04, 1318)
    whoosh(52.0, 0.4, 0.04); ding(56.4, 0.05, 1568)
