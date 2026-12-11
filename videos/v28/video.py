# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 58.9
TURN, REVEAL, PAYOFF = 24.7, 40.7, 53.1
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def bark(t, g=0.035):
        n = int(0.12 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (420 - 600 * tt) * tt) * np.exp(-tt * 25), t, g)
    def train(t0, t1, g=0.04):
        t = t0
        while t < t1: thud(t, g, 55); thud(t + 0.12, g * 0.7, 60); t += 0.5
    def chime(t, g=0.035):
        for k, f in enumerate([659, 523, 587, 392]): ding(t + k * 0.35, g, f)
    ding(1.0, 0.03, 523); ding(4.8, 0.03, 392)
    whoosh(5.5, 0.4, 0.04); ding(6.0, 0.04, 784); bark(10.4); bark(10.6); ding(12.0, 0.04, 1046.5)
    whoosh(12.6, 0.4, 0.04); for_k = [thud(13.0 + k * 0.5, 0.03, 120) for k in range(6)]
    whoosh(15.8, 0.4, 0.04); chime(16.2); train(16.0, 18.4); bark(18.1); bark(18.4)
    whoosh(19.5, 0.4, 0.04); thud(22.4, 0.14, 70)
    whoosh(23.5, 0.5, 0.04); ding(24.0, 0.03, 330)
    whoosh(24.6, 0.4, 0.04); chime(27.6, 0.03); train(26.8, 30.0, 0.03)
    whoosh(30.4, 0.4, 0.04); crowd(30.8, 33.0, 0.04, 0.95); snap(32.0, 0.04); bark(32.4, 0.03)
    whoosh(33.4, 0.4, 0.04); chime(36.2, 0.03)
    for k in range(7): ding(34.6 + k * 0.78, 0.02, 880)
    whoosh(40.5, 0.4, 0.04); snap(41.0, 0.04); crowd(42.8, 44.4, 0.03, 0.6)
    whoosh(44.6, 0.4, 0.04); crowd(44.8, 47.8, 0.04, 0.7)
    whoosh(48.0, 0.4, 0.04); ding(49.4, 0.04, 523); ding(52.2, 0.03, 330)
    whoosh(53.0, 0.5, 0.05); crowd(53.4, 58.9, 0.03, 0.5); chime(57.2, 0.045)
