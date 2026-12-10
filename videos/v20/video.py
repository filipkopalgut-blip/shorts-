# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 61.6
TURN, REVEAL, PAYOFF = 25.1, 44.9, 53.9
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def blip(t, g=0.02, f=1400, d=0.05):
        n = int(d * SR); tt = np.arange(n) / SR; place(buf, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 40), t, g)
    def pixels(t0, t1, g=0.018, dt=0.07):
        k = 0
        while t0 + k * dt < t1: blip(t0 + k * dt, g, 900 + (k * 263) % 1500); k += 1
    pixels(0.2, 3.9); sparkle(3.4, 0.05)
    whoosh(4.1, 0.4, 0.04); for_k = [snap(7.4 + k * 0.15, 0.03) for k in range(7)]
    whoosh(10.1, 0.4, 0.04); for_k = [snap(10.4 + k * 0.085, 0.025) for k in range(18)]
    whoosh(12.4, 0.5, 0.04); thud(12.95, 0.12, 100); thud(15.35, 0.12, 100); thud(17.3, 0.15, 90); ding(18.4, 0.05, 1318)
    crowd(23.0, 24.6, 0.05, 0.9)
    whoosh(25.1, 0.5, 0.05); ding(26.0, 0.04, 1318)
    whoosh(28.2, 0.3, 0.03); thud(29.4, 0.15, 90); whoosh(30.1, 0.3, 0.03); ding(30.2, 0.04, 880)
    crowd(31.0, 34.6, 0.06, 0.5); pixels(31.0, 44.4, 0.012, 0.09)
    sparkle(44.4, 0.05)
    whoosh(44.9, 0.5, 0.05); whoosh(46.9, 0.4, 0.04); crowd(50.1, 52.9, 0.07, 0.7)
    for k in range(3): thud(52.95 + k * 0.2, 0.25, 140)
    sparkle(53.1, 0.05)
    whoosh(53.9, 0.6, 0.05); pixels(54.8, 57.1, 0.02, 0.06); thud(57.2, 0.15, 90); sparkle(57.3, 0.06)
    crowd(58.0, 61.6, 0.07, 0.9); sparkle(60.3, 0.06)
