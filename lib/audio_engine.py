import numpy as np, soundfile as sf, sys, os, importlib
sys.path.insert(0, os.getcwd()); V = importlib.import_module('video')
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
DUR = V.DUR
N = int(DUR * SR)
rng = np.random.default_rng(0)

def t_(n):
    return np.arange(n) / SR

def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)

def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)

def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1, f2], 'band', fs=SR, output='sos'), x)

def env_ad(n, a, d):
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.linspace(0, 1, na)
    e[na:] = np.exp(-np.arange(n - na) / (d * SR))
    return e

def place(buf, x, t, g=1.0):
    i = int(t * SR)
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[:j - i] * g

def midi(m):
    return 440 * 2 ** ((m - 69) / 12)

# ---------------- music ----------------
mus = np.zeros(N)
BPM = 96
beat = 60 / BPM
bar = 4 * beat
# chord roots (midi) and qualities
minor = [(50, [0, 3, 7]), (46, [0, 4, 7]), (53, [0, 4, 7]), (48, [0, 4, 7])]   # Dm Bb F C
major = [(53, [0, 4, 7]), (48, [0, 4, 7]), (50, [0, 3, 7]), (46, [0, 4, 7])]   # F C Dm Bb

def chord_at(t):
    prog = major if t >= V.PAYOFF else minor
    k = int(t / bar) % 4
    return prog[k]

def intensity(t):
    # music bed shape: calm, tension at turn, bright at reveal, swell at payoff
    if t < V.TURN:
        return 0.55
    if t < V.REVEAL:
        return 0.75
    if t < V.PAYOFF:
        return 0.8
    return 0.9 + 0.3 * min(1, (t - V.PAYOFF) / 2.5)

# pad
nb = int(np.ceil(DUR / bar))
for b in range(nb):
    t0 = b * bar
    root, q = chord_at(t0 + 0.01)
    n = int((bar + 0.3) * SR)
    tt = t_(n)
    x = np.zeros(n)
    for iv in q + [12]:
        f = midi(root + iv)
        for det in (-0.12, 0.12):
            ph = rng.random()
            x += ((tt * f * (1 + det / 100) + ph) % 1 * 2 - 1)
    x = lp(x, 900 + 600 * intensity(t0))
    e = np.minimum(1, tt / 0.4) * np.minimum(1, (n / SR - tt) / 0.3)
    place(mus, x * e * 0.035 * intensity(t0), t0)
# bass
for b in range(int(DUR / (2 * beat))):
    t0 = b * 2 * beat
    root, q = chord_at(t0 + 0.01)
    n = int(2 * beat * SR)
    tt = t_(n)
    x = np.sin(2 * np.pi * midi(root - 12) * tt) + 0.3 * np.sin(2 * np.pi * midi(root) * tt)
    place(mus, x * env_ad(n, 0.01, 0.5) * 0.12 * intensity(t0), t0)
# plucks / marimba arpeggio (8ths)
pat = [0, 1, 2, 1, 3, 2, 1, 2]
for k in range(int(DUR / (beat / 2))):
    t0 = k * beat / 2
    if V.TURN <= t0 < V.REVEAL and k % 2:  # sparser at the turn
        continue
    root, q = chord_at(t0 + 0.01)
    notes = [root + 12 + iv for iv in q] + [root + 24]
    m = notes[pat[k % 8]]
    n = int(0.6 * SR)
    tt = t_(n)
    f = midi(m)
    x = np.sin(2 * np.pi * f * tt) * env_ad(n, 0.003, 0.18) + 0.25 * np.sin(2 * np.pi * f * 4 * tt) * env_ad(n, 0.002, 0.04)
    g = 0.07 * intensity(t0) * (1.25 if t0 > V.REVEAL else 1)
    place(mus, x * g, t0)
# ticking at reveal (clock-like)
for k in range(int((V.PAYOFF - V.REVEAL) / (beat / 2))):
    t0 = V.REVEAL + k * beat / 2
    n = int(0.03 * SR)
    x = hp(rng.normal(0, 1, n), 3000) * env_ad(n, 0.001, 0.006)
    place(mus, x, t0, 0.05)
# soft kick pulse at turn
for k in range(int((V.REVEAL - V.TURN) / beat)):
    t0 = V.TURN + k * beat
    n = int(0.4 * SR)
    tt = t_(n)
    f = 50 + 60 * np.exp(-tt * 30)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.15)
    place(mus, x, t0, 0.22)
# final swell into the last word, then stop
end_fade = np.ones(N)
tt = t_(N)
end_fade *= np.clip((DUR - tt) / 0.35, 0, 1)
swell = 1 + 0.6 * np.clip((tt - V.PAYOFF) / 1.8, 0, 1)
mus *= end_fade * swell

# ---------------- sfx ----------------
sfx = np.zeros(N)

def noise(d):
    return rng.normal(0, 1, int(d * SR))

def whoosh(t, d=0.35, g=0.25, up=True):
    x = noise(d)
    n = len(x)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    lo = bp(x, 400, 2500) * e
    place(sfx, lo, t - d / 2, g)

def snap(t, g=0.6):
    n = int(0.25 * SR)
    x = hp(noise(0.25), 1500) * env_ad(n, 0.0005, 0.02)
    x2 = bp(noise(0.25), 200, 900) * env_ad(n, 0.001, 0.06)
    place(sfx, x + x2 * 0.6, t, g)

def thud(t, g=0.8, f0=70):
    n = int(0.8 * SR)
    tt = t_(n)
    f = f0 + 80 * np.exp(-tt * 25)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.18)
    x += lp(noise(0.8), 600) * env_ad(n, 0.002, 0.12) * 0.5
    place(sfx, x, t, g)

def clank(t, g=0.5, base=420):
    n = int(1.2 * SR)
    tt = t_(n)
    x = np.zeros(n)
    for r, a, d in ((1, 1, 0.35), (2.76, 0.6, 0.2), (5.4, 0.4, 0.12), (8.93, 0.25, 0.07)):
        x += a * np.sin(2 * np.pi * base * r * tt) * np.exp(-tt / d)
    x += hp(noise(1.2), 2000) * env_ad(n, 0.0005, 0.01) * 0.8
    place(sfx, x, t, g)

def crowd(t0, t1, g=0.1, bright=0.0):
    n = int((t1 - t0) * SR)
    x = bp(noise(t1 - t0), 250, 1400 + 2000 * bright)
    tt = t_(n)
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * tt) * np.sin(2 * np.pi * 1.3 * tt + 1)
    e = np.minimum(1, tt / 0.3) * np.minimum(1, (n / SR - tt) / 0.3)
    place(sfx, x * am * e, t0, g)

def crash(t, g=0.7):
    thud(t, g, 55)
    for k in range(10):
        clank(t + rng.random() * 0.4, g * 0.1, 300 + rng.random() * 500)
    n = int(1.0 * SR)
    place(sfx, lp(noise(1.0), 2500) * env_ad(n, 0.005, 0.25), t, g * 0.5)

def boing(t, g=0.35):
    n = int(0.6 * SR)
    tt = t_(n)
    f = 180 + 120 * np.exp(-tt * 6) * np.sin(2 * np.pi * 14 * tt)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ad(n, 0.002, 0.2)
    place(sfx, x, t, g)

def ratchet(t0, t1, rate=14, g=0.12):
    k = 0
    while t0 + k / rate < t1:
        clank(t0 + k / rate, g, 1400)
        k += 1

def crackle(t0, t1, g=0.06):
    n = int((t1 - t0) * SR)
    x = lp(noise(t1 - t0), 900) * 0.4
    k = 0
    while k < n:
        k += int(rng.exponential(0.05) * SR)
        if k < n:
            m = min(n - k, 300)
            x[k:k + m] += hp(noise((m + 2) / SR), 2000)[:m] * np.exp(-np.arange(m) / 40) * 3
    place(sfx, x, t0, g)

def baa(t, g=0.25):
    n = int(0.6 * SR); tt = t_(n)
    f = 300 + 40 * np.sin(2 * np.pi * 7 * tt)
    ph = np.cumsum(f) / SR
    x = sum(np.sin(2 * np.pi * ph * h) / h for h in range(1, 8)) * env_ad(n, 0.05, 0.25)
    place(sfx, bp(x, 300, 3000), t, g)

def quack(t, g=0.25):
    n = int(0.22 * SR); tt = t_(n)
    ph = np.cumsum(500 - 200 * tt / tt[-1]) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * env_ad(n, 0.01, 0.08)
    place(sfx, bp(x, 700, 2500), t, g)

def squawk(t, g=0.22):
    n = int(0.45 * SR); tt = t_(n)
    f = 700 + 500 * np.sin(np.pi * tt / tt[-1]) + 60 * np.sin(2 * np.pi * 30 * tt)
    ph = np.cumsum(f) / SR
    x = np.sign(np.sin(2 * np.pi * ph)) * env_ad(n, 0.02, 0.2)
    place(sfx, bp(x, 800, 4000), t, g)

V.sfx(globals())

# ---------------- voice ----------------
vo, vsr = sf.read('vo.wav')
vo = resample_poly(vo, SR, vsr)
voice = np.zeros(N)
place(voice, vo, 0.0)

# duck music under voice a little (sidechain-ish)
env = np.abs(voice)
env = lp(env, 4)
env = env / (env.max() + 1e-9)
duck = 1 - 0.35 * np.clip(env * 4, 0, 1)

mus = mus * (0 if os.environ.get('NOMUSIC') else 1)
mixed = voice * 1.0 + mus * duck * 0.55 + sfx * 0.55
mixed = np.tanh(mixed * 1.2) / 1.2
st = np.stack([mixed, mixed], 1)
sf.write('mix_raw.wav', st.astype(np.float32), SR)
print('ok', np.abs(mixed).max())
