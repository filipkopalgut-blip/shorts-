# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 59.7
TURN, REVEAL, PAYOFF = 26.0, 45.2, 53.7
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def engine(t0, t1, g=0.04, rate=22):
        n = int((t1 - t0) * SR); tt = np.arange(n) / SR
        x = lp(noise(t1 - t0), 160) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * rate * tt)))
        x *= np.minimum(1, np.minimum(tt / 0.3, (t1 - t0 - tt) / 0.3))
        place(buf, x, t0, g)
    def honk(t, g=0.06, d=0.28):
        n = int(d * SR); tt = np.arange(n) / SR
        x = np.sign(np.sin(2 * np.pi * 370 * tt)) + 0.7 * np.sign(np.sin(2 * np.pi * 466 * tt))
        x = lp(x, 2200) * np.minimum(1, np.minimum(tt / 0.02, (d - tt) / 0.05))
        place(buf, x, t, g)
    def tick(t0, t1, g=0.03, step=0.5):
        k = 0
        while t0 + k * step < t1: clank(t0 + k * step, g, 3200); k += 1
    def boom(t, g=0.12): thud(t, g, 45)
    def march(t0, t1, g=0.05):
        k = 0
        while t0 + k * 0.42 < t1: thud(t0 + k * 0.42, g, 140); k += 1
    crowd(0.0, 8.0, 0.035, 0.1)
    honk(0.4); engine(0.0, 4.0, 0.025)
    clank(3.15, 0.08, 2000); tick(3.3, 4.2, 0.03, 0.3)
    whoosh(4.2, 0.4, 0.05)
    crowd(8.2, 16.9, 0.06, 0.3)
    honk(8.4); honk(9.2, 0.05); engine(11.2, 12.9, 0.05, 30); honk(11.4)
    whoosh(11.3, 0.5, 0.06)
    crowd(14.9, 16.9, 0.1, 0.4)
    whoosh(17.0, 0.4, 0.05); march(17.0, 19.1, 0.06); march(20.4, 21.7, 0.06)
    boom(17.3); boom(19.4, 0.08)
    snap(23.7, 0.05)
    whoosh(26.0, 0.4, 0.05); snap(27.3, 0.08)
    whoosh(28.1, 0.4, 0.05); engine(28.1, 30.6, 0.03)
    for k in range(3): snap(30.7 + k * 0.18, 0.07)   # police whistle-ish
    honk(31.3, 0.05)
    whoosh(36.7, 0.5, 0.06); engine(36.7, 43.8, 0.05, 26)
    honk(38.9, 0.04); honk(41.0, 0.04)
    boom(43.9); boom(44.8, 0.09); march(44.0, 45.2, 0.05)
    whoosh(45.2, 0.4, 0.05); boom(46.2, 0.08)
    crowd(47.2, 50.6, 0.12, 0.5)
    whoosh(50.6, 0.4, 0.05)
    crowd(52.0, 53.6, 0.07, 0.3)
    tick(54.6, 56.3, 0.035, 0.14)
    for k in range(5): clank(56.6 + k * 0.08, 0.05, 2600 + k * 200)   # coins
    clank(57.85, 0.1, 1800); thud(57.85, 0.12, 120)
