# sound design for v34 (frames come from the s2 engine: scene.js + lib_s2)
import numpy as np
DUR = 56.6
TURN, REVEAL, PAYOFF = 14.0, 28.3, 55.5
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
    for t in (1.24, 2.29, 4.57, 6.02, 7.42, 8.58, 11.70, 12.73, 15.18, 15.94, 17.23, 18.83, 20.27, 22.78, 26.92, 28.32, 30.15, 31.34, 35.48, 37.15, 40.08, 43.55, 45.59, 46.92, 49.47, 52.10, 55.51): whoosh(t-0.1, 0.3, 0.032)
    # hook: airlock
    clank(0.05, 0.08); hiss(0.05, 0.8, 0.05); rumble(0, 7.4, 0.03, 60); tone(1.6, 2.1, 900, 420, 0.025)
    crackle(2.7, 3.4, 0.05); ding(3.05, 0.06, 2093, 6); ding(3.12, 0.04, 2637, 6)
    tone(3.75, 4.0, 300, 900, 0.03); thud(4.03, 0.2, 45); hiss(4.03, 4.5, 0.09, 200, 3000)
    boing(5.2, 0.05); ding(5.3, 0.035, 659); tone(6.2, 7.2, 180, 420, 0.03); heart(6.2, 7.3, 0.07)
    # lungs
    heart(8.6, 11.6, 0.09, 0.6); tone(8.7, 10.1, 140, 330, 0.035); crackle(10.3, 11.5, 0.05); thud(10.35, 0.15, 60)
    hiss(11.8, 12.7, 0.045, 1200, 5000)
    for k in range(9): ding(12.75+k*0.135, 0.02, 1318, 14)
    tone(14.1, 15.1, 420, 130, 0.035); thud(14.9, 0.14, 50)
    ding(15.5, 0.045, 1046.5); ding(15.62, 0.04, 1318); rumble(15.9, 17.2, 0.05, 50); motor(17.3, 18.7, 0.01, 90); ding(17.5, 0.04, 523)
    # swelling
    tone(19.5, 20.2, 200, 420, 0.04); bubbles(20.4, 22.7, 0.035, 16); ding(21.6, 0.045, 1568)
    for t in (22.85, 23.15, 23.45, 23.75): tone(t, t+0.24, 260+(t-22.8)*160, 380+(t-22.8)*180, 0.035)
    boing(25.0, 0.06); ding(25.6, 0.045, 1046.5); hiss(26.95, 27.7, 0.03); ding(28.0, 0.04, 880)
    # 1966
    thud(28.8, 0.16, 70); ding(28.85, 0.04, 784); clank(30.2, 0.05); thud(30.3, 0.14, 65); motor(30.2, 33.5, 0.012, 60); snap(31.9, 0.06)
    tone(33.9, 34.6, 160, 90, 0.03); thud(34.85, 0.26, 48); clank(34.87, 0.1, 500)
    hiss(35.5, 37.1, 0.04, 800, 4000); tone(35.5, 37.1, 520, 150, 0.022); ding(37.1, 0.04, 330)
    motor(37.2, 38.5, 0.012, 60); snap(39.15, 0.09); thud(39.15, 0.16, 80); hiss(39.17, 42.2, 0.06); alarm(39.4, 43.5, 0.016)
    heart(40.2, 43.4, 0.1, 0.62)
    bubbles(43.6, 45.55, 0.04, 20); rumble(43.6, 45.6, 0.05); ding(44.8, 0.04, 1318)
    boing(46.0, 0.03); ding(46.2, 0.035, 392); bubbles(47.0, 49.4, 0.04, 20); crackle(48.6, 49.2, 0.035); ding(48.75, 0.05, 2093, 6)
    alarm(49.5, 50.8, 0.018)
    for t in (49.5, 49.65, 49.8, 49.95, 50.1): thud(t, 0.05, 110)
    clank(50.2, 0.1, 600); hiss(50.25, 51.3, 0.06, 500, 5000)
    for k, f in enumerate((784, 988, 1318)): ding(51.3+k*0.09, 0.035, f, 3)
    ding(52.15, 0.05, 1318); ding(53.3, 0.05, 1568)
    for t in (54.0, 54.25, 54.5, 54.75, 55.0, 55.25): thud(t, 0.05, 110)
    wind(54.55, 54.95, 0.04, 500, 1000); ding(55.6, 0.035, 988); snap(56.1, 0.06); crackle(56.1, 56.5, 0.035); boing(56.15, 0.04)
    buf *= 1.8                                     # no music bed, so effects carry the space
