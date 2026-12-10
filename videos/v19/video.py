# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 64.0
TURN, REVEAL, PAYOFF = 25.5, 41.1, 58.0
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def sparkle(t, g=0.03):
        for k in range(5): ding(t + k * 0.06, g * (1 - k * 0.15), 1568 + k * 220)
    def beep(t, g=0.03, f=1800, d=0.09):
        n = int(d * SR); tt = np.arange(n) / SR; place(buf, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 20), t, g)
    def roar(t0, t1, g=0.03):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR; r = np.convolve(np.random.default_rng(5).standard_normal(n), np.ones(60) / 60, 'same')
        place(buf, r * np.minimum(1, tt / 0.5) * np.minimum(1, (tt[-1] - tt) / 0.6) * 3, t0, g)
    roar(0.0, 2.6, 0.04); sparkle(1.0, 0.05); whoosh(2.6, 0.4, 0.04)
    whoosh(8.8, 0.4, 0.03)
    beep(13.9); beep(14.3); ding(15.4, 0.05, 1318); ding(17.4, 0.04, 1568); thud(19.4, 0.15, 90); sparkle(19.5, 0.05)
    whoosh(22.4, 0.4, 0.04); ding(24.6, 0.05, 1318)
    whoosh(25.4, 0.5, 0.05); beep(26.4, 0.04); beep(26.6, 0.04)
    roar(27.6, 31.4, 0.04); whoosh(27.6, 0.6, 0.04)
    for k in range(30): clank(31.8 + k * 0.1, 0.008, 1800 + (k * 137) % 900)
    for k in range(12): beep(32.3 + k * 0.1, 0.02, 2200)
    sparkle(35.0, 0.05); thud(37.2, 0.2, 70)
    whoosh(41.1, 0.5, 0.05); crowd(41.1, 51.8, 0.04, 0.4)
    for k in range(20): snap(44.8 + k * 0.17, 0.02)
    sparkle(48.7, 0.05)
    roar(52.4, 57.0, 0.035); for_k = [beep(53.2 + k * 0.1, 0.015, 2400) for k in range(20)]; sparkle(55.7, 0.06)
    whoosh(58.0, 0.6, 0.05); crowd(62.3, 64.0, 0.08, 0.9); thud(62.6, 0.15, 90); sparkle(62.8, 0.06)
