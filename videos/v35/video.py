# sound design for v35 (frames come from the s2 engine: scene.js + lib_s2)
import numpy as np
DUR = 51.2
TURN, REVEAL, PAYOFF = 16.3, 33.9, 50.0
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
    for t in (1.68, 3.22, 5.43, 6.79, 8.55, 11.27, 14.47, 16.26, 18.18, 19.40, 25.18, 26.81, 28.85, 31.75, 33.85, 35.51, 37.52, 41.22, 42.77, 43.88, 45.65, 48.57, 50.0): whoosh(t-0.1, 0.3, 0.032)

    # hook and the physics of a strike
    rain(0, 1.68, 0.016); thunder(0.6, 0.2); zap(1.72, 1.35, 0.045); tone(3.25, 3.7, 300, 900, 0.03); ding(3.75, 0.045, 1046.5)
    tone(4.2, 4.9, 180, 560, 0.03); thud(4.95, 0.12, 60); ding(5.0, 0.045, 1318)
    for k in range(9): ding(6.95+k*0.12, 0.022, 784+60*k, 12)
    rain(8.55, 11.2, 0.014); thunder(8.65, 0.17); ding(10.2, 0.035, 988); zap(11.3, 1.25, 0.05); hiss(12.65, 14.4, 0.05, 1500, 7000); tone(12.7, 14.3, 260, 620, 0.02)
    thud(14.95, 0.2, 70); snap(14.97, 0.08); tone(15.0, 15.9, 420, 1300, 0.03); boing(15.6, 0.05)
    ding(16.4, 0.035, 784); ding(18.6, 0.045, 1046.5); ding(18.72, 0.04, 1318); boing(20.0, 0.03)
    for k in range(7): zap(21.48+k*0.17, 0.12, 0.05); ding(21.48+k*0.17, 0.025, 660*2**(k/12), 10)
    # one strike after another
    rain(22.9, 24.9, 0.014); thunder(23.38, 0.19, 0.5); zap(23.85, 0.3, 0.06); thud(23.85, 0.16, 90); tone(24.1, 24.7, 700, 300, 0.025)
    motor(25.2, 25.75, 0.012, 60); thunder(25.56, 0.17); hiss(26.0, 26.7, 0.03); thunder(27.26, 0.17); boing(27.5, 0.05); ding(28.2, 0.035, 392)
    clank(28.95, 0.04); thunder(29.8, 0.15); clank(29.83, 0.07, 500); crackle(30.33, 31.7, 0.055); hiss(30.33, 30.75, 0.05, 400, 4000); clank(31.9, 0.07, 700); ding(32.6, 0.04, 880)
    rain(33.85, 35.5, 0.014); thunder(34.25, 0.17, 0.8); crackle(34.3, 34.85, 0.05); splash(34.9, 0.07)
    tone(35.6, 37.3, 220, 150, 0.03); steps(35.6, 37.4, 0.2, 0.05, 120); rumble(35.5, 37.5, 0.04, 60)
    waves(37.5, 39.8, 0.03); bubbles(38.2, 39.6, 0.014, 5); thunder(39.80, 0.21); ding(40.38, 0.05, 1318); zap(40.33, 0.3, 0.03)
    crackle(41.2, 42.7, 0.06); tone(41.3, 41.9, 500, 900, 0.022); steps(42.85, 43.8, 0.32, 0.13, 52); tone(43.0, 43.7, 95, 70, 0.05)
    splash(44.8, 0.05); tone(45.0, 45.5, 500, 260, 0.022); snap(46.6, 0.05); tone(47.45, 47.8, 300, 700, 0.03); thud(47.82, 0.2, 130); clank(47.83, 0.09, 420); boing(47.86, 0.07)
    for k in range(6): snap(48.7+k*0.17, 0.04); ding(48.7+k*0.17, 0.016, 1318, 12)
    steps(50.05, 51.1, 0.27, 0.13, 52); tone(50.3, 50.9, 100, 72, 0.045); ding(50.7, 0.03, 988)
    buf *= 1.8                                     # no music bed, so effects carry the space
