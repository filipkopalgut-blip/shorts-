# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 56.6
TURN, REVEAL, PAYOFF = 23.3, 40.1, 51.4
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def steps(t0, t1, g=0.03, dt=0.33):
        t = t0
        while t < t1: thud(t, g, 150); t += dt
    def tune(t0, t1, g=0.02):
        notes = [392, 440, 494, 523, 494, 440]; t = t0; k = 0
        while t < t1: ding(t, g, notes[k % 6]); t += 0.3; k += 1
    steps(0.2, 3.3); ding(0.6, 0.04, 660)
    whoosh(3.3, 0.5, 0.04); ding(3.8, 0.04, 784); steps(9.2, 15.0, 0.025)
    ding(11.1, 0.03, 330); thud(15.0, 0.12, 90); steps(16.4, 17.4, 0.025)
    whoosh(17.4, 0.5, 0.05); crowd(17.8, 23.2, 0.04, 0.4)
    for k in range(20): thud(17.8 + k * 0.27, 0.03 + k * 0.002, 140)
    whoosh(23.2, 0.4, 0.04); ding(24.6, 0.03, 523); whoosh(25.8, 0.4, 0.04); snap(26.2, 0.04)
    ding(27.6, 0.04, 330); whoosh(28.6, 0.4, 0.04); ding(29.1, 0.05, 1046.5)
    whoosh(30.1, 0.4, 0.04); steps(30.3, 32.5, 0.03, 0.25)
    whoosh(32.5, 0.5, 0.05)
    for k in range(4): thud(33.4 + k * 0.6, 0.06, 110)
    tune(36.6, 46.4); steps(37.0, 46.4, 0.025, 0.3)
    ding(40.7, 0.05, 220); thud(43.2, 0.1, 80); thud(43.6, 0.1, 80)
    whoosh(44.4, 0.4, 0.04); snap(46.5, 0.05); thud(48.0, 0.14, 70)
    whoosh(49.3, 0.5, 0.04); ding(50.6, 0.03, 523); ding(50.9, 0.03, 659)
    whoosh(51.3, 0.5, 0.05); ding(52.8, 0.04, 392); ding(53.7, 0.05, 330); ding(54.7, 0.05, 262)
