# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 56.7
TURN, REVEAL, PAYOFF = 23.0, 33.6, 51.4
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, place, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'place', 'SR', 'sfx')]
    def ding(t, g=0.05, f=1046.5):
        n = int(0.8 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 4), t, g)
    def boom(t, g=0.08):
        thud(t, g, 55); thud(t + 0.05, g * 0.6, 40)
    def growl(t, g=0.03):
        n = int(0.5 * SR); tt = np.arange(n) / SR
        place(buf, np.sin(2 * np.pi * (90 + 30 * np.sin(2 * np.pi * 9 * tt)) * tt) * np.sin(np.pi * tt / tt[-1]), t, g)
    boom(0.8, 0.06); boom(2.6, 0.05); growl(1.6); whoosh(4.4, 0.4, 0.04)
    ding(4.8, 0.04, 660); whoosh(7.4, 0.3, 0.03); growl(9.5, 0.025); snap(12.0, 0.04); ding(12.4, 0.04, 880)
    whoosh(13.6, 0.3, 0.04); ding(14.4, 0.05, 1046.5); ding(14.6, 0.04, 1318)
    whoosh(15.0, 0.4, 0.04); growl(17.0, 0.03); crowd(17.0, 18.5, 0.05, 0.8); thud(19.2, 0.1, 120); ding(19.3, 0.04, 1318)
    snap(20.3, 0.04); crowd(21.8, 22.8, 0.05, 0.9)
    whoosh(22.9, 0.5, 0.05); thud(25.6, 0.15, 80); growl(25.8, 0.03)
    whoosh(26.9, 0.4, 0.04); thud(28.7, 0.18, 120); thud(29.0, 0.15, 120); ding(31.8, 0.04, 784)
    whoosh(33.6, 0.5, 0.05)
    for t in (34.5, 36.0, 38.2, 40.0, 43.4, 46.6): boom(t, 0.05)
    for k in range(6): thud(41.2 + k * 0.6, 0.06, 140)
    ding(43.3, 0.05, 1046.5); whoosh(44.9, 0.4, 0.04); ding(46.2, 0.04, 1318)
    whoosh(48.6, 0.5, 0.05); crowd(49.0, 52.0, 0.02, 0.5)
    whoosh(52.2, 0.3, 0.03); crowd(55.0, 56.7, 0.07, 0.9); ding(55.4, 0.05, 1046.5); ding(55.6, 0.04, 1568)
