# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 59.3
TURN, REVEAL, PAYOFF = 32.0, 45.8, 54.6
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def wind(t0, t1, g=0.03):
        x = bp(noise(t1 - t0), 300, 1400); n = len(x); tt = np.arange(n) / SR
        x *= (0.6 + 0.4 * np.sin(tt * 1.3)) * np.minimum(1, np.minimum(tt / 0.5, (t1 - t0 - tt) / 0.5)); place(buf, x, t0, g)
    def rails(t0, t1, g=0.05, step=0.55):
        k = 0
        while t0 + k * step < t1: thud(t0 + k * step, g, 110); thud(t0 + k * step + 0.12, g * 0.8, 120); k += 1
    def chime(t, g=0.05):
        for i, f in enumerate((880, 698.5, 587.3, 440)):
            n = int(0.6 * SR); tt = np.arange(n) / SR
            place(buf, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5), t + i * 0.22, g)
    def door(t, g=0.06):
        x = lp(noise(0.35), 900) * np.exp(-np.arange(int(0.35 * SR)) / SR * 8); place(buf, x, t, g)
    wind(0.0, 17.8, 0.025)
    rails(0.0, 3.1, 0.05); snap(3.2, 0.03); door(3.3); chime(1.0, 0.035)
    whoosh(4.2, 0.6, 0.05)
    whoosh(6.1, 0.5, 0.04)
    rails(11.6, 13.3, 0.05); door(13.5); chime(14.0, 0.03)
    whoosh(17.8, 0.4, 0.05); crowd(17.8, 23.0, 0.03, 0.1)
    thud(19.4, 0.1, 90)
    wind(23.0, 25.0, 0.02); door(24.6)
    rails(25.0, 26.6, 0.04, 0.45)
    whoosh(26.6, 0.4, 0.04); door(27.4)
    wind(28.4, 32.0, 0.02)
    whoosh(32.0, 0.4, 0.05); thud(33.3, 0.2, 120)
    snap(33.9, 0.06)
    whoosh(36.8, 0.4, 0.04); chime(37.2, 0.03)
    wind(38.9, 45.8, 0.06); rails(39.0, 41.5, 0.06); door(41.9)
    clank(41.9, 0.04, 3000)
    whoosh(45.8, 0.4, 0.05)
    for k in range(4): clank(47.6 + k * 0.4, 0.03, 1500 - k * 200)
    crowd(51.9, 54.5, 0.12, 0.5)
    whoosh(54.5, 0.5, 0.05); rails(54.8, 57.4, 0.04, 0.6); wind(54.5, 59.3, 0.03)
    chime(56.1, 0.035)
    snap(57.55, 0.06)
