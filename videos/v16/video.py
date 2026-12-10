# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 56.9
TURN, REVEAL, PAYOFF = 21.9, 43.1, 52.8
SHOTS, TRANS, SHAKES = [], {}, []
POPS = [2.3, 4.3, 15.6, 17.2, 18.7, 20.5, 30.5, 32.8, 34.0, 34.45, 34.85, 35.8, 38.4, 40.5, 41.5, 48.0]

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def pop(t, g=0.05):
        n = int(0.12 * SR); tt = np.arange(n) / SR; f = 300 + 1500 * tt / 0.12
        place(buf, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def keys(t0, t1, g=0.025):
        k = 0
        while t0 + k * 0.085 < t1: snap(t0 + k * 0.085, g); k += 1
    def riff(t, g=0.05):   # crunchy guitar chord
        n = int(0.9 * SR); tt = np.arange(n) / SR; x = 0
        for f in (82.4, 123.5, 164.8): x = x + np.sign(np.sin(2 * np.pi * f * tt))
        place(buf, np.tanh(x * 0.8) * np.exp(-tt * 2.5) * 0.5, t, g)
    sparkle(0.1); whoosh(2.1, 0.4, 0.05)
    for t in POPS: pop(t); sparkle(t + 0.05, 0.02)
    keys(10.6, 13.2); ding(13.4, 0.04, 880)
    crowd(14.2, 17.0, 0.03, 0.2)
    whoosh(21.9, 0.6, 0.05)
    for k in range(5): ding(23.5 + k * 0.35, 0.035, 523 * 2 ** (k * 2 / 12))   # rising steps
    crowd(25.6, 29.8, 0.08, 0.4)
    riff(38.4); riff(39.3, 0.04)
    whoosh(43.1, 0.6, 0.05)
    for k in range(18): pop(43.2 + k * 0.12, 0.02)
    crowd(48.4, 52.7, 0.09, 0.5); sparkle(50.6, 0.04)
    whoosh(52.8, 0.6, 0.05)
    crowd(54.4, 56.9, 0.1, 0.6); sparkle(55.4, 0.05)
