# builds shots.json (camera shots per paragraph) + rewind times from words.json, and sets DUR in scene3d.js
import json, re
W = json.load(open('words.json'))
OFF, TAIL = 6.0, 12.0
for w in W: w['s'] += OFF; w['e'] += OFF
DUR = round(W[-1]['e'] + TAIL, 2)
starts = {}
for w in W: starts.setdefault(w['line'], w['s'])
N = max(starts) + 1
pst = [starts[i] for i in range(N)] + [DUR]
pst[0] = 0.0

def P(p, l, fov=34): return {'p': p, 'l': l, 'fov': fov}
import math
ARC = [0]
def push(a, b, k=0.25):  # push-in toward the look point plus a slow sideways arc around it (alternating direction)
    ARC[0] += 1; ang = (0.11 if ARC[0] % 2 else -0.11)
    def rot(p, g):
        dx, dz = p[0] - a['l'][0], p[2] - a['l'][2]; c, sn = math.cos(g), math.sin(g)
        return [a['l'][0] + dx * c - dz * sn, p[1], a['l'][2] + dx * sn + dz * c]
    f = rot(a['p'], -ang); q = [a['p'][i] + (a['l'][i] - a['p'][i]) * k for i in range(3)]; q = rot(q, ang); q[1] += 0.08 if ARC[0] % 3 == 0 else -0.04
    return {'from': {'p': f, 'l': a['l'], 'fov': a['fov']}, 'to': {'p': q, 'l': a['l'], 'fov': a['fov'] * 0.93}}
CAM = {
 'bank':  {'wide': P([0, 1.8, 9.5], [0, 2.6, -1], 36), 'med': P([1.6, 1.6, 3.2], [0, 1.35, 0.2], 32), 'close': P([0.55, 1.72, 1.45], [0, 1.62, 0.2], 28), 'sign': P([0, 3.5, 3], [0, 6.1, -2.3], 34)},
 'shop':  {'wide': P([0.3, 2.0, 3.6], [0, 2.1, -2.9], 38), 'ots': P([0.75, 1.78, 2.0], [0, 1.45, -1.6], 32), 'rev': P([-0.5, 1.55, -1.35], [0.2, 1.65, 0.6], 30), 'watch': P([0.05, 1.45, -0.45], [-0.2, 1.13, -0.9], 30), 'keeper': P([0.9, 1.55, 0.3], [0, 1.6, -1.9], 28), 'clocks': P([-1.5, 2.2, -1.2], [-2.5, 2.4, -2.9], 40)},
 'room':  {'wide': P([1.9, 1.75, 2.6], [-0.4, 1.0, -0.4], 38), 'table': P([-0.15, 1.15, 0.15], [-0.55, 0.82, -0.5], 32), 'face': P([-0.75, 1.62, -0.55], [-0.1, 1.62, 0.45], 30), 'floor': P([0.4, 0.55, 0.9], [-0.2, 0.1, 0.1], 34), 'window': P([-1.6, 1.5, 1.8], [1.2, 1.8, -2.3], 36)},
 'club':  {'wide': P([2.3, 2.3, 3.0], [0, 1.1, 0], 38), 'face': P([0.1, 1.5, -0.9], [0, 1.62, 1.75], 30), 'cards': P([0.25, 1.3, 0.85], [0, 0.95, 0.1], 32), 'grey': P([-0.9, 1.7, 0.6], [-3.2, 1.55, -2.6], 28), 'side': P([2.4, 1.4, 2.4], [0, 1.2, 0.6], 34)},
 'pent':  {'back': P([0.9, 1.75, 2.6], [0, 1.9, -3], 38), 'face': P([1.3, 1.65, -2.0], [0.3, 1.62, -1.2], 30)},
 'river': {'water': P([1.6, 1.3, 5.2], [0, 1.4, 0.9], 34), 'back': P([-0.9, 1.9, -1.6], [0.5, 0.4, 5], 36), 'close': P([0.6, 1.72, 2.1], [0, 1.65, 0.9], 28)},
 'cross': {'wide': P([6.5, 2.4, 8.5], [0, 0.8, 0], 38), 'boy': P([4.2, 0.65, 2.6], [2.8, 0.55, 0.6], 32), 'carpov': P([-9, 1.0, -0.3], [2, 0.8, 0], 34), 'hero': P([1.0, 1.7, 4.6], [-1.5, 1.4, 2.0], 30), 'save': P([4.2, 1.5, 2.2], [0.6, 1.2, -0.3], 34), 'face': P([2.6, 1.68, 0.4], [1.6, 1.62, -0.3], 28)},
 'dusty': {'wide': P([0.3, 2.0, 3.6], [0, 2.1, -2.9], 38), 'counter': P([0.05, 1.45, -0.2], [-0.2, 1.13, -0.9], 32), 'refl': P([-0.4, 1.6, -1.6], [0.2, 1.65, 0.6], 30), 'clocks': P([-1.5, 2.2, -1.2], [-2.5, 2.4, -2.9], 40)},
}
# paragraph -> list of (scene, cam, extras)
B = {
 0:  [('shop', 'watch', {}), ('street', 'shopfront', {}), ('cross', 'wide', {'cross': 'boy'})],
 1:  [('bank', 'wide', {'anim': 'sad'}), ('bank', 'close', {'anim': 'sad'}), ('bank', 'sign', {}), ('bank', 'med', {'anim': 'sad'}), ('bank', 'close', {'anim': 'no'})],
 2:  [('street', 'walk', {'walk': [-8, 0.5]}), ('street', 'walk2', {'walk': [-2, 2.6]}), ('street', 'shopfront', {})],
 3:  [('shop', 'wide', {}), ('shop', 'clocks', {}), ('shop', 'rev', {}), ('shop', 'ots', {}), ('shop', 'keeper', {})],
 4:  [('shop', 'watch', {}), ('shop', 'keeper', {}), ('shop', 'rev', {'anim': 'agree'}), ('shop', 'watch', {}), ('shop', 'rev', {'anim': 'no'})],
 5:  [('room', 'wide', {}), ('room', 'table', {}), ('room', 'floor', {'broken': True}), ('room', 'table', {}), ('room', 'face', {})],
 6:  [('room', 'table', {}), ('room', 'face', {'anim': 'agree'}), ('room', 'wide', {})],
 7:  [('room', 'window', {'anim': 'sad'}), ('room', 'face', {'anim': 'sad'})],
 8:  [('street', 'walk', {'walk': [-6, 2]}), ('club', 'wide', {}), ('club', 'side', {})],
 9:  [('club', 'cards', {}), ('club', 'face', {'anim': 'agree'}), ('club', 'wide', {}), ('club', 'face', {}), ('club', 'cards', {})],
 10: [('pent', 'back', {}), ('pent', 'face', {}), ('pent', 'back', {'anim': 'no'}), ('pent', 'face', {'anim': 'sad'})],
 11: [('club', 'wide', {'grey': True}), ('club', 'grey', {'grey': True}), ('club', 'face', {'grey': True}), ('club', 'grey', {'grey': True})],
 12: [('room', 'window', {'anim': 'sad'}), ('room', 'face', {'anim': 'sad'}), ('room', 'table', {})],
 13: [('street', 'shopfront', {}), ('shop', 'ots', {}), ('shop', 'keeper', {}), ('shop', 'rev', {'anim': 'sad'})],
 14: [('street', 'walk', {'walk': [2.6, 9]}), ('river', 'close', {'anim': 'sad'}), ('street', 'wide', {})],
 15: [('river', 'water', {}), ('river', 'back', {'throw': 1.5}), ('river', 'close', {}), ('room', 'table', {})],
 16: [('room', 'wide', {}), ('room', 'window', {}), ('room', 'face', {'anim': 'agree'})],
 17: [('cross', 'wide', {'cross': 'boy'}), ('cross', 'boy', {'cross': 'boy'}), ('cross', 'carpov', {'cross': 'car'}), ('cross', 'boy', {'cross': 'boy'})],
 18: [('cross', 'carpov', {'cross': 'car'}), ('cross', 'hero', {'cross': 'run'})],
 19: [('cross', 'boy', {'cross': 'boy'}), ('cross', 'hero', {'cross': 'run'}), ('cross', 'wide', {'cross': 'car'}), ('cross', 'hero', {'cross': 'run'})],
 20: [('cross', 'hero', {'cross': 'run'}), ('cross', 'face', {'cross': 'boy', 'anim': 'sad', 'heroPos': [1.6, 0.9, 1.57]})],
 21: [('cross', 'wide', {'cross': 'car'}), ('cross', 'face', {'cross': 'boy', 'anim': 'sad', 'heroPos': [1.6, 0.9, 1.57]})],
 22: [('cross', 'save', {'cross': 'save', 'anim': 'idle', 'heroPos': [1.6, -0.3, -1.57]}), ('cross', 'carpov', {'cross': 'save', 'anim': 'idle', 'heroPos': [1.6, -0.3, -1.57]}), ('cross', 'boy', {'cross': 'boy', 'anim': 'idle', 'heroPos': [1.6, -0.3, -1.57]})],
 23: [('cross', 'face', {'cross': 'boy', 'anim': 'sad', 'heroPos': [1.6, -0.3, -1.57]})],
 24: [('street', 'shopfront', {}), ('dusty', 'wide', {'noHero': True}), ('dusty', 'clocks', {'noHero': True})],
 25: [('dusty', 'refl', {'anim': 'sad'}), ('dusty', 'counter', {}), ('shop', 'keeper', {'noHero': True})],
 26: [('dusty', 'clocks', {'noHero': True}), ('shop', 'keeper', {'noHero': True}), ('dusty', 'refl', {'anim': 'sad'})],
 27: [('street', 'wide', {}), ('street', 'shopfront', {}), ('shop', 'watch', {})],
}
def cam(scene, name, ex, t0, t1):
    if scene == 'street':
        if name in ('walk', 'walk2'):
            x0, x1 = ex['walk']; xe = min(x1, x0 + (t1 - t0) * 1.15)
            return {'from': P([x0 + 1.5, 1.6, 4.2], [x0 + 0.5, 1.4, -0.6], 34), 'to': P([xe + 1.5, 1.6, 4.2], [xe + 0.5, 1.4, -0.6], 34)}
        if name == 'shopfront': return push(P([2.0, 1.6, 3.4], [3.2, 2.0, -3.8], 36), None, 0.3)
        return push(P([-4, 2.2, 9], [1, 1.8, -3], 38), None, 0.15)
    c = CAM[scene][name]
    return push(c, None, 0.2 if name in ('wide', 'back', 'water') else 0.32)
shots = []
for i in range(N):
    beats = B[i]; t0, t1 = pst[i], pst[i + 1]
    n = max(len(beats), round((t1 - t0) / 4.6)); d = (t1 - t0) / n
    for k in range(n):
        sc, nm, ex = beats[k % len(beats)]; a = t0 + k * d
        sh = {'t': round(a, 2), 's': sc, **cam(sc, nm, ex, a, a + d)}
        for kk, v in ex.items():
            if kk == 'throw': sh['throwAt'] = round(a + v, 2)
            elif kk != 'walk' or nm.startswith('walk'): sh[kk] = v
        if sc == 'street' and nm.startswith('walk'): sh['ry'] = 1.57
        shots.append(sh)
# rewinds: "turn(s) the crown", "turn it again", "One minute back"
rew = []
txt = [re.sub(r'[^a-z]', '', w['w'].lower()) for w in W]
for j, w in enumerate(txt):
    if (w == 'crown' and txt[j - 2] in ('turn', 'turns') and 'backwards' not in ''.join(txt[j-12:j-2])) or (w == 'back' and txt[j - 1] == 'minute' and txt[j - 2] == 'one' and W[j]['line'] >= 19) or (w == 'again' and txt[j - 1] == 'it' and txt[j - 2] == 'turn'):
        t = round(W[j]['e'] + 0.1, 2)
        if not rew or t - rew[-1] > 2: rew.append(t)
json.dump({'shots': shots, 'rewinds': rew}, open('shots.json', 'w'))
src = open('scene3d.js').read(); src = re.sub(r'export const DUR = [\d.]+;', f'export const DUR = {DUR};', src); open('scene3d.js', 'w').write(src)
print('DUR', DUR, 'shots', len(shots), 'rewinds', rew)
