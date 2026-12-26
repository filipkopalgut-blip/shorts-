# sound design for v33 (frames come from the s2 engine: scene.js + lib_s2)
import numpy as np
DUR = 56.16
TURN, REVEAL, PAYOFF = 14.4, 45.3, 55.4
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
    for t in (1.42, 3.44, 7.57, 10.06, 11.77, 12.97, 15.74, 17.87, 22.25, 23.24, 26.31, 32.93, 38.93, 41.65, 44.11, 49.96, 51.47, 52.78): whoosh(t-0.1, 0.3, 0.035)
    # hook under water, harbour, dive
    rumble(0, 1.45, 0.07); bubbles(0.1, 1.3, 0.02); thud(0.75, 0.16, 48); snap(0.8, 0.05)
    waves(1.45, 6.3, 0.035); ding(2.5, 0.035, 784); boing(5.05, 0.05); tone(5.2, 5.9, 1000, 480, 0.025); splash(5.95, 0.1)
    rumble(7.6, 10.1, 0.06); bubbles(7.7, 8.8, 0.02); wind(8.2, 8.95, 0.05, 300, 900); thud(8.95, 0.24, 46); clank(9.0, 0.05); boing(9.3, 0.04)
    thud(10.75, 0.2, 40); heart(10.4, 11.7, 0.1)
    rumble(11.8, 14.4, 0.05); tone(12.55, 12.9, 300, 180, 0.03); ding(13.6, 0.03, 330)
    heart(14.4, 15.5, 0.08); ding(15.2, 0.05, 1318); tone(16.4, 17.8, 170, 330, 0.05); thud(17.3, 0.14, 48)
    # the gulp
    rumble(17.9, 23.2, 0.055); tone(18.9, 19.9, 120, 210, 0.05); ding(19.5, 0.04, 880); wind(20.3, 21.9, 0.06, 300, 1100); thud(21.95, 0.22, 48); bubbles(20.4, 22.2, 0.025, 14)
    boing(22.8, 0.04); thud(23.7, 0.1, 90); clank(24.3, 0.045); boing(24.6, 0.04)
    for k, f in enumerate((784, 988, 1318)): ding(25.3+k*0.09, 0.03, f, 3)
    rumble(26.3, 33.0, 0.04); ding(27.0, 0.04, 880); snap(28.2, 0.05); boing(29.3, 0.05); tone(30.3, 30.9, 240, 480, 0.035); ding(31.3, 0.045, 1046.5); thud(32.4, 0.12, 95); boing(32.45, 0.05)
    for t in np.arange(33.1, 35.4, 0.3): snap(t, 0.03)
    tone(34.1, 35.3, 200, 150, 0.035)
    # up and out
    rumble(35.7, 36.6, 0.06); bubbles(35.7, 36.5, 0.03, 16); splash(36.45, 0.1)
    for t in (36.65, 36.85, 37.05): wind(t-0.05, t+0.2, 0.06, 400, 900)
    snap(37.42, 0.1); thud(37.42, 0.18, 70); hiss(37.42, 38.2, 0.06, 500, 5000); tone(37.6, 38.8, 420, 1300, 0.03)
    # hospital
    for t in (39.0, 39.8, 40.6, 41.4): ding(t, 0.022, 988, 9)
    boing(39.7, 0.03); ding(41.1, 0.05, 1568); clank(42.0, 0.03)
    for t in (42.4, 42.7, 43.0, 43.3, 43.6): thud(t, 0.05, 110)
    ding(43.7, 0.04, 1318); tone(44.9, 45.3, 520, 300, 0.03)
    # sperm whale
    rumble(45.3, 52.8, 0.075, 50); thud(46.3, 0.24, 40); tone(47.0, 47.9, 90, 60, 0.07)
    for t in (47.2, 47.35, 47.5, 47.65, 47.8): snap(t, 0.045)          # its clicks
    bubbles(48.1, 49.9, 0.022); thud(49.4, 0.18, 52); boing(48.8, 0.035)
    tone(50.5, 51.5, 700, 160, 0.03); heart(50.9, 51.5, 0.07); waves(51.5, 52.8, 0.04); ding(52.3, 0.04, 1046.5)
    rumble(52.8, 56.0, 0.045); thud(53.7, 0.12, 60); bubbles(53, 55.8, 0.012, 5); ding(54.4, 0.04, 784); ding(55.4, 0.05, 1568); snap(55.6, 0.06); boing(55.65, 0.05)
    buf *= 1.8                                     # no music bed, so effects carry the space
