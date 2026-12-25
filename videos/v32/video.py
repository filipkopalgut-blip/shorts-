# sound design for v32 (frames come from the s2 engine: scene.js + lib_s2)
import numpy as np
DUR = 59.43
TURN, REVEAL, PAYOFF = 19.1, 40.7, 54.1
SHOTS, TRANS, SHAKES = [], {}, []

def sfx(G):
    whoosh, thud, clank, snap, boing, crackle, place, bp, lp, SR, buf = [G[k] for k in
        ('whoosh', 'thud', 'clank', 'snap', 'boing', 'crackle', 'place', 'bp', 'lp', 'SR', 'sfx')]
    rnd = np.random.RandomState(4)
    def ding(t, g=0.05, f=1046.5, d=4):
        n = int(1.0 * SR); tt = np.arange(n) / SR
        place(buf, (np.sin(2*np.pi*f*tt) + 0.5*np.sin(2*np.pi*f*1.5*tt)) * np.exp(-tt*d), t, g)
    def wind(t0, t1, g, f0=350, f1=1100):          # falling air, rises in level and pitch
        n = int((t1-t0)*SR); x = rnd.randn(n); u = np.arange(n)/n
        y = bp(x, f0*0.5, f0*1.6)*(1-u) + bp(x, f1*0.5, f1*1.6)*u
        y *= (0.55+0.45*u)*(1+0.25*np.sin(2*np.pi*1.7*u*(t1-t0)))
        k = int(0.12*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    def tone(t0, t1, fa, fb, g):                   # gliding cartoon whistle
        n = int((t1-t0)*SR); u = np.arange(n)/n; f = fa*(fb/fa)**u
        y = np.sin(2*np.pi*np.cumsum(f)/SR + 0.6*np.sin(2*np.pi*6*u*(t1-t0)))
        y *= np.minimum(1, u*20)*np.minimum(1, (1-u)*12); place(buf, y, t0, g)
    def motor(t0, t1, g, f=46):                    # drill
        n = int((t1-t0)*SR); tt = np.arange(n)/SR
        y = np.sign(np.sin(2*np.pi*f*tt))*0.5 + 0.5*np.sin(2*np.pi*f*2.02*tt)
        y = lp(y*(1+0.4*np.sin(2*np.pi*11*tt)) + 0.35*rnd.randn(n), 900)
        k = int(0.08*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    def waves(t0, t1, g):
        n = int((t1-t0)*SR); u = np.arange(n)/SR
        y = lp(rnd.randn(n), 1400)*(0.6+0.4*np.sin(2*np.pi*0.45*u))
        k = int(0.15*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    # cuts
    for t in (3.74, 6.36, 7.65, 9.35, 11.52, 15.22, 17.02, 19.11, 25.75, 30.89, 35.22, 43.99, 49.77, 54.07, 57.64):
        whoosh(t-0.1, 0.3, 0.035)
    # digging + jump
    for t in (0.35, 0.85, 1.35): snap(t, 0.05); thud(t+0.05, 0.07, 120)
    boing(1.85, 0.05); tone(2.0, 2.6, 1100, 420, 0.03); thud(2.62, 0.12, 80); ding(3.3, 0.04, 330)
    # Kola
    thud(4.5, 0.08, 60); motor(3.8, 9.3, 0.028); clank(6.7, 0.035); clank(7.2, 0.03)
    for k in range(5): thud(7.8+k*0.3, 0.04+0.012*k, 90)
    clank(10.35, 0.07, 900); ding(10.4, 0.05, 1568); boing(11.0, 0.03)
    motor(11.55, 13.6, 0.035, 38); crackle(11.6, 15.2, 0.05); boing(13.9, 0.05); boing(14.5, 0.05)
    # magic
    for k, f in enumerate((784, 988, 1175, 1568, 1976)): ding(16.2+k*0.08, 0.032, f, 3)
    for t in (17.05, 17.55, 17.95): thud(t, 0.12, 95); snap(t, 0.04)
    boing(19.35, 0.06); tone(19.6, 20.2, 1200, 500, 0.03)
    # fall
    wind(20.15, 25.75, 0.05, 300, 900); tone(23.2, 25.6, 900, 500, 0.012); ding(25.2, 0.045, 1568)
    for t in (26.3, 26.8, 27.2, 27.6): thud(t, 0.07, 85)
    wind(28.05, 30.9, 0.06, 500, 1500); wind(32.9, 35.25, 0.08, 900, 2200)
    tone(30.95, 32.8, 420, 900, 0.018); thud(35.25, 0.14, 55)
    ding(35.7, 0.04, 523, 2); ding(36.4, 0.035, 659, 2); ding(37.7, 0.035, 784, 2); ding(39.0, 0.06, 1046.5, 2)
    thud(40.2, 0.14, 70); wind(40.7, 42.0, 0.06, 1600, 900); tone(42.0, 43.9, 900, 380, 0.018)
    wind(44.0, 45.6, 0.035, 800, 400)
    # ocean
    waves(45.6, 57.6, 0.032); whoosh(47.3, 0.4, 0.07); snap(47.5, 0.06); ding(47.6, 0.05, 1318)
    for k, f in enumerate((1046, 1318, 1568)): ding(48.5+k*0.16, 0.025, f, 3)
    thud(50.7, 0.12, 80); ding(50.75, 0.04, 294); ding(53.5, 0.05, 880); thud(53.6, 0.1, 65)
    snap(54.35, 0.08); thud(54.4, 0.1, 110); ding(55.0, 0.03, 330); boing(56.0, 0.03)
    tone(56.4, 57.6, 1100, 380, 0.03); wind(56.4, 57.7, 0.05, 700, 1400)
    wind(57.65, 59.4, 0.05, 900, 1500); thud(58.7, 0.16, 50)
    buf *= 1.8                                     # no music bed, so effects carry the space
