# audio/timing for the 3D video (frames come from scene3d.js)
import numpy as np
DUR = 59.9
TURN, REVEAL, PAYOFF = 27.1, 42.6, 54.0
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    crowd, whoosh, thud, clank, snap, crackle, place, noise, bp, lp, env_ad, SR, buf = [G[k] for k in ('crowd', 'whoosh', 'thud', 'clank', 'snap', 'crackle', 'place', 'noise', 'bp', 'lp', 'env_ad', 'SR', 'sfx')]
    def hooves(t0, t1, g=0.05):
        k = 0
        while t0 + k * 0.22 < t1:
            thud(t0 + k * 0.22, g * (0.7 + 0.3 * (k % 2)), 300); k += 1
    crowd(0.0, 11.6, 0.04, 0.0)
    for k in range(10):
        thud(0.2 + k * 0.45, 0.12, 180)   # stamping
    for k in range(8):
        thud(7.0 + k * 0.12, 0.08, 120)   # crates landing
    whoosh(9.9, 0.4, 0.06)
    hooves(9.9, 11.7, 0.04)
    crowd(11.7, 14.3, 0.1, 0.2)
    thud(15.3, 0.25, 90)
    whoosh(16.9, 0.4, 0.05)
    whoosh(20.9, 0.4, 0.05)
    clank(23.5, 0.08, 1800)
    whoosh(27.1, 0.4, 0.05)
    crackle(27.3, 29.4, 0.012)
    snap(29.9, 0.06)
    for k in range(6):
        thud(34.3 + k * 0.35, 0.1, 220)
    clank(36.6, 0.06, 2400)
    hooves(37.9, 42.5, 0.05)
    whoosh(42.6, 0.4, 0.06)
    clank(43.0, 0.1, 600)
    for k in range(10):
        clank(46.8 + k * 0.32, 0.03, 1500)   # trowels
    whoosh(50.2, 0.6, 0.05)
    for k in range(3):
        thud(55.7 + k * 0.25, 0.15, 160)   # nailing the sign
