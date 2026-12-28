# sound design for v36 (frames come from the s2 engine: scene.js + lib_s2)
import numpy as np
DUR = 53.05
TURN, REVEAL, PAYOFF = 18.4, 36.6, 52.6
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
    def rumble(t0, t1, g, f=70):                   # underwater / big room
        n = int((t1-t0)*SR); u = np.arange(n)/SR
        y = lp(rnd.randn(n), f*2)*(0.7+0.3*np.sin(2*np.pi*0.7*u))
        k = int(0.15*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    def heart(t0, t1, g=0.1, gap=0.75):
        t = t0
        while t < t1: thud(t, g, 62); thud(t+0.17, g*0.7, 54); t += gap
    def bubbles(t0, t1, g=0.02, rate=9):           # short rising blips
        for t in np.arange(t0, t1, 1/rate):
            t += rnd.rand()*0.08; f = 380+rnd.rand()*900; n = int((0.05+rnd.rand()*0.06)*SR); u = np.arange(n)/n
            y = np.sin(2*np.pi*np.cumsum(f*(1+0.9*u))/SR)*np.sin(np.pi*u)**0.7; place(buf, y, t, g*(0.5+rnd.rand()))
    def hiss(t0, t1, g, lo=2500, hi=8000):
        n = int((t1-t0)*SR); u = np.arange(n)/n; y = bp(rnd.randn(n), lo, hi)*(1-0.6*u)
        k = int(0.03*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    def alarm(t0, t1, g):
        for i, t in enumerate(np.arange(t0, t1-0.2, 0.25)):
            n = int(0.23*SR); tt = np.arange(n)/SR; y = np.sin(2*np.pi*(760 if i%2 else 570)*tt)*np.minimum(1, tt*80)*np.minimum(1, (0.23-tt)*80)
            place(buf, y, t, g)
    def splash(t, g=0.1):
        hiss(t, t+0.7, g, 500, 5000); thud(t, g*1.1, 80); bubbles(t+0.15, t+0.9, g*0.25, 14)
    def zap(t, d=0.3, g=0.07):                     # electric buzz
        n = int(d*SR); tt = np.arange(n)/SR
        y = np.sign(np.sin(2*np.pi*118*tt))*rnd.rand(n) + 0.7*bp(rnd.randn(n), 1800, 7000)*(rnd.rand(n//400+1).repeat(400)[:n] > 0.4)
        y *= np.minimum(1, tt*300)*np.minimum(1, (d-tt)*30); place(buf, y/np.max(np.abs(y)), t, g)
    def thunder(t, g=0.2, d=1.4):                  # crack, then a rolling tail
        hiss(t, t+0.16, g*0.55, 900, 7000); thud(t, g*0.9, 44); n = int(d*SR); u = np.arange(n)/n
        y = lp(rnd.randn(n), 170)*np.exp(-u*3.4)*(0.7+0.3*np.sin(2*np.pi*5*u)); place(buf, y/np.max(np.abs(y)), t+0.03, g*0.7)
    def rain(t0, t1, g): 
        n = int((t1-t0)*SR); y = bp(rnd.randn(n), 900, 6500); k = int(0.1*SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k)
        place(buf, y/np.max(np.abs(y)), t0, g)
    def steps(t0, t1, gap, g=0.06, f=90):
        for t in np.arange(t0, t1, gap): thud(t, g, f)
    def pop(t, g=0.09): snap(t, g); thud(t, g*0.9, 190); hiss(t, t+0.09, g*0.4, 900, 6000)
    for t in (2.32, 3.26, 4.97, 6.51, 8.48, 10.23, 11.35, 11.99, 12.96, 14.11, 15.50, 16.44, 18.36, 19.48, 21.05, 22.05, 22.89, 25.63, 27.50, 29.28, 30.19, 31.58, 32.97, 34.14, 35.38, 36.60, 38.24, 42.15, 43.77, 45.16, 46.53, 48.84, 51.02, 51.71): whoosh(t-0.1, 0.3, 0.032)

    # yard
    tone(0.15, 1.1, 300, 820, 0.032); ding(0.85, 0.045, 1046.5); hiss(0.1, 0.9, 0.018); boing(1.4, 0.03); thud(2.62, 0.14, 80); boing(2.65, 0.055)
    for k, f in enumerate((784, 988, 1175)): ding(3.8+k*0.09, 0.035, f)
    ding(5.25, 0.045, 1318); hiss(6.55, 8.4, 0.05, 1500, 7000); tone(6.6, 8.3, 200, 560, 0.026); ding(7.75, 0.04, 880); snap(8.75, 0.05); thud(9.75, 0.09, 110)
    snap(10.65, 0.05); crackle(10.9, 11.25, 0.025); bubbles(11.45, 11.95, 0.022, 14); clank(12.1, 0.07, 600); clank(12.35, 0.05, 800)
    crackle(12.96, 13.2, 0.02); ding(13.6, 0.035, 784); tone(14.15, 15.3, 380, 760, 0.028); ding(14.66, 0.045, 1318); wind(15.5, 18.3, 0.018, 300, 420); ding(16.0, 0.03, 988)
    for t in (16.99, 17.29, 17.59): pop(t, 0.07)
    tone(18.4, 18.95, 90, 170, 0.045); crackle(18.5, 18.95, 0.03); snap(19.05, 0.14); thud(19.05, 0.18, 70); boing(19.1, 0.05)
    tone(19.5, 21.0, 260, 1500, 0.035); wind(19.5, 23.8, 0.055, 350, 1200)
    for t, f in ((21.07, 784), (22.07, 988), (22.9, 1175), (24.32, 1568)): ding(t, 0.05, f); thud(t, 0.09, 80)
    tone(23.9, 24.3, 900, 500, 0.025); wind(24.3, 31.5, 0.02, 420, 380); tone(26.0, 27.2, 700, 260, 0.02)
    for k in range(9): ding(27.6+k*0.13, 0.014, 2637, 14)
    crackle(28.2, 29.2, 0.025); ding(28.45, 0.035, 1760, 6)
    rumble(29.28, 31.0, 0.12, 110); hiss(29.4, 30.2, 0.03, 300, 2500); hiss(30.25, 30.4, 0.03); ding(30.25, 0.03, 1500, 14); ding(30.85, 0.035, 659)
    rumble(31.58, 32.9, 0.05, 110); boing(32.3, 0.035)
    # popping, dropping, waiting
    clank(33.2, 0.06, 600); clank(33.7, 0.05, 800)
    for t in (34.29, 34.56, 34.82, 35.06): pop(t, 0.1)
    boing(35.6, 0.03); tone(36.0, 36.6, 1100, 420, 0.035); wind(36.6, 40.6, 0.016, 380, 320); ding(37.2, 0.03, 330); tone(37.3, 38.1, 300, 190, 0.02)
    hiss(38.3, 40.5, 0.035, 2000, 7500); tone(38.4, 40.6, 720, 260, 0.022)
    thud(40.98, 0.2, 60); zap(40.98, 1.0, 0.075); crackle(41.0, 42.1, 0.06); hiss(40.98, 41.3, 0.06, 600, 6000)
    zap(42.75, 0.3, 0.04); thud(43.05, 0.2, 48); tone(43.05, 43.7, 240, 60, 0.05)
    steps(43.8, 45.0, 0.2, 0.05, 210); ding(44.65, 0.045, 1318); alarm(45.2, 46.5, 0.017); tone(45.7, 46.2, 420, 260, 0.022)
    thud(46.65, 0.08, 120); crackle(46.8, 47.4, 0.03); ding(47.4, 0.04, 659); boing(48.2, 0.035); ding(48.95, 0.03, 988); ding(49.95, 0.045, 784)
    ding(51.1, 0.025, 659); tone(52.2, 53.0, 300, 900, 0.03); ding(52.62, 0.045, 1318); boing(52.7, 0.04)
    buf *= 1.8                                     # no music bed, so effects carry the space
