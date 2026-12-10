# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 65.6
TURN, REVEAL, PAYOFF = 28.3, 39.9, 58.2
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def jetroar(t0, t1, g=0.04):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR; r = np.random.default_rng(3).standard_normal(n)
        k = np.ones(40) / 40; r = np.convolve(r, k, 'same'); env = np.minimum(1, tt / 0.6) * np.minimum(1, (tt[-1] - tt) / 0.8)
        place(buf, r * env * 3, t0, g)
    jetroar(0.0, 2.4, 0.05); crowd(0.0, 2.4, 0.04, 0.5); whoosh(2.4, 0.4, 0.04)
    whoosh(9.3, 0.4, 0.04); [snap(11.4 + k * 0.6, 0.05) for k in range(3)]
    ding(14.6, 0.04, 1318); ding(16.7, 0.04, 1568)
    whoosh(18.3, 0.5, 0.05); jetroar(18.3, 23.2, 0.06); crowd(21.6, 26.0, 0.06, 0.6); thud(22.6, 0.2, 70)
    thud(23.4, 0.15, 90); sparkle(23.5, 0.05)
    crowd(26.0, 27.2, 0.05, 0.9)
    for k in range(6): snap(27.2 + k * 0.12, 0.03)
    whoosh(28.3, 0.5, 0.05); ding(32.7, 0.05, 1318)
    for k in range(18): clank(32.7 + k * 0.08, 0.012, 2400)
    sparkle(36.0, 0.05); thud(37.0, 0.15, 90); thud(37.6, 0.15, 70); sparkle(38.8, 0.04)
    whoosh(39.9, 0.5, 0.05); crowd(40.0, 42.5, 0.04, 0.5)
    whoosh(42.7, 0.5, 0.05); thud(43.5, 0.12, 100); sparkle(45.6, 0.05)
    whoosh(48.2, 0.6, 0.05); [snap(49.4 + k * 0.07, 0.03) for k in range(8)]
    thud(50.8, 0.2, 80); whoosh(51.4, 0.4, 0.04)
    for k in range(3): thud(53.5 + k * 0.17, 0.25, 140)
    thud(54.05, 0.2, 90)
    whoosh(58.2, 0.5, 0.05); ding(62.6, 0.05, 1568); ding(63.0, 0.06, 2093); thud(63.7, 0.2, 90); sparkle(64.3, 0.06)
    crowd(64.0, 65.6, 0.05, 0.9)
