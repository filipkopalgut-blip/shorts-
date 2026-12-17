# builds mix.wav: vo (offset 6 s) + soft rain bed + rewind whoosh/ticks at each rewind
import json, numpy as np, soundfile as sf
import re; SR = 48000; DUR = float(re.search(r'DUR = ([\d.]+)', open('scene3d.js').read()).group(1)); OFF = 6.0
REW = json.load(open('shots.json'))['rewinds']; SH = json.load(open('shots.json'))['shots']
vo, sr = sf.read('vo.wav');
if vo.ndim > 1: vo = vo.mean(1)
idx = np.arange(int(len(vo) * SR / sr)); vo = np.interp(idx * sr / SR, np.arange(len(vo)), vo)
N = int(DUR * SR); out = np.zeros(N); out[int(OFF*SR):int(OFF*SR)+len(vo)] += vo[:N-int(OFF*SR)]
rng = np.random.default_rng(1)
def lp(x, a): y = np.empty_like(x); s = 0.0
for _ in []: pass
def onepole(x, a):
    from scipy.signal import lfilter; return lfilter([1 - a], [1, -a], x)
# rain bed: filtered noise, louder in outdoor scenes
rain = onepole(rng.standard_normal(N), 0.6) - onepole(rng.standard_normal(N), 0.995)
rain /= np.abs(rain).max(); env = np.full(N, 0.02)
for i, s in enumerate(SH):
    t0 = s['t']; t1 = SH[i+1]['t'] if i + 1 < len(SH) else DUR
    env[int(t0*SR):int(t1*SR)] = 0.07 if s['s'] in ('bank','street','river','cross') else 0.018
from scipy.ndimage import uniform_filter1d
env = uniform_filter1d(env, int(0.8*SR)); out += rain * env
# rewind: reversed swelling whoosh + fast ticks
L = int(1.6*SR); tt = np.arange(L)/SR
for r in REW:
    a = int(r*SR); w = onepole(rng.standard_normal(L), 0.9) * np.sin(np.pi*tt/1.6)**2 * 0.18
    w *= 0.6 + 0.4*np.sin(2*np.pi*tt*(3+8*tt))
    tick = np.zeros(L)
    for k in np.arange(0, 1.6, 0.09): j = int(k*SR); tick[j:j+300] += np.exp(-np.arange(300)/40) * rng.standard_normal(300) * 0.25
    seg = (w + tick)[:max(0, min(L, N-a))]; out[a:a+len(seg)] += seg
# a slow clock tick under the intro title
for k in np.arange(0.5, 6, 1.0): j = int(k*SR); out[j:j+400] += np.exp(-np.arange(400)/50) * rng.standard_normal(400) * 0.2
out = np.tanh(out * 1.1) / np.tanh(1.1) * 0.9
sf.write('mix.wav', out.astype(np.float32), SR)
print('ok', len(out)/SR)
