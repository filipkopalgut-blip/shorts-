// The Dancing Plague of 1518 (Strasbourg).  3D scenes.
export const DUR = 56.6;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const TROF = { coat: '#a83a3a', pants: '#a83a3a', apron: '#f4ead2', buttons: null, eye: '#3a5a8a', browColor: '#5a3a24', skin: '#f6d8c0' };
const LEAD = { coat: '#5a2a6a', pants: '#2a1a2a', buttons: '#f2c14e', hat: 'tophat', hatColor: '#2a1a2a', eye: '#3a2a1a', browColor: '#8a8a8a', skin: '#f2d2b8', beard: '#9a9a9a' };
const DOC = { coat: '#1a1a22', pants: '#1a1a22', buttons: null, hat: 'bowler', hatColor: '#1a1a22', eye: '#3a2a1a', browColor: '#3a2a1a', skin: '#f2d2b8', beard: '#5a3a24', glasses: true };
const MUS = { coat: '#3a6a3a', pants: '#3a3a2a', buttons: null, hat: 'cap', hatColor: '#c8323c', eye: '#3a2a1a', skin: '#eac4a0' };
const STRONG = { coat: '#6a4a2a', pants: '#3a2a1a', buttons: null, eye: '#3a2a1a', skin: '#c89070', beard: '#2a1a10', scale: 1.15 };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign, lerp } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  const dance = (p, t, k, mood = 'shut', x = 0, z = 0, ry = 0, amp = 1) => {
    const ph = t * 6 + k * 1.3;
    p.root.position.set(x + Math.sin(ph * 0.5) * 0.15 * amp, Math.abs(Math.sin(ph)) * 0.25 * amp, z);
    p.root.rotation.set(0, ry + Math.sin(ph * 0.5) * 0.8 * amp, Math.sin(ph) * 0.1 * amp);
    p.pose({ mood, armL: [140 + 15 * Math.sin(ph), 75 + 15 * Math.sin(ph), 30], armR: [140 + 15 * Math.sin(ph + 2), 75 + 15 * Math.sin(ph + 2), 30], look: [Math.sin(ph) * 25, -5] }, t);
    if (p.legs) { p.legs[0].rotation.x = Math.sin(ph) * 0.5 * amp; p.legs[1].rotation.x = -Math.sin(ph) * 0.5 * amp; }
  };
  function timbered(wall, roof, w, h) {
    const g = WD.house(wall, roof, { w, d: 5, h, door: '#5a3a1a' });
    const bm = '#4a2a1a'; for (let k = 0; k <= 4; k++) g.add(at(box(0.14, h, 0.06, bm), -w / 2 + k * w / 4, h / 2, 2.53));
    g.add(at(box(w, 0.14, 0.06, bm), 0, h * 0.5, 2.53)); g.add(at(box(w, 0.14, 0.06, bm), 0, h - 0.07, 2.53));
    for (let k = 0; k < 4; k++) g.add(at(box(0.1, Math.hypot(w / 4, h / 2), 0.06, bm), -w / 2 + w / 8 + k * w / 4, h * 0.25, 2.54, 0, 0, (k % 2 ? 1 : -1) * Math.atan2(w / 4, h / 2)));
    return g;
  }
  function city(s) {
    WD.ground(s, '#9a9088', 200, 60, 'noise');
    const cols = ['#f4ead2', '#f4d8a8', '#e8d0c0', '#f0e0b0'];
    for (let k = 0; k < 10; k++) { const left = k < 5; const h = timbered(cols[k % 4], ['#8a3a2a', '#5a3a2a'][k % 2], 5, 5 + (k % 3)); at(h, left ? -7 : 7, 0, 2 - (k % 5) * 5.4, 0, left ? 1.57 : -1.57); s.add(h); }
    // cathedral at the end of the street
    const c = new THREE.Group(); c.add(at(box(8, 12, 5, '#c89a8a', { rough: 0.8 }), 0, 6, 0)); c.add(at(box(2.6, 10, 2.6, '#c89a8a'), 2, 17, 0)); c.add(at(mesh(new THREE.ConeGeometry(1.6, 8, 8), mat('#b88a7a')), 2, 26, 0));
    const rose = mesh(new THREE.CircleGeometry(1.4, 24), mat('#4a6ad0', { extra: { emissive: new THREE.Color('#2a3a8a'), emissiveIntensity: 0.5 } })); at(rose, 0, 8, 2.52); c.add(rose);
    at(c, 0, 0, -30); s.add(c);
  }

  // ---------- STREET: it starts with one woman ----------
  function street() {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 120 }); WD.clouds(s, { y: 30, z: -60 }); city(s);
    const T = man(s, TROF); WD.hair(T, '#5a3a24', 'bob');
    const many = WD.crowd(s, 34, { x0: -5, x1: 5, z0: -10, z1: 4, seed: 71 });
    const watchers = WD.crowd(s, 6, { x0: -5, x1: 5, z0: 4.8, z1: 6.0, seed: 72 });
    watchers.forEach((p) => (p.root.rotation.y = Math.PI));
    const yr = sign(['STRASBOURG', 'JULY 1518'], 3.4, 1.4, '#ffffff', '#24348a', { font: 'bold 130px DejaVu Sans', border: '#24348a', cw: 1000, ch: 420 }); s.add(yr);
    const nomu = sign('NO MUSIC', 2.4, 0.8, '#1a1a2a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 850, ch: 280 }); s.add(nomu);
    const nosm = sign('NOT SMILING', 2.6, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 130px DejaVu Sans', cw: 900, ch: 280 }); s.add(nosm);
    const hrs = WD.counter(2.4, 0.9, { bg: '#1a1a2a', fg: '#ffd23f', font: 'bold 130px DejaVu Sans', cw: 800 }); s.add(hrs);
    const cnt = WD.counter(3.0, 1.0, { bg: '#c8323c', fg: '#ffffff', font: 'bold 140px DejaVu Sans', cw: 900 }); s.add(cnt);
    const why = sign(['WHY?'], 2.6, 1.3, '#ffd23f', '#1a1a2a', { font: 'bold 260px DejaVu Sans', cw: 800, ch: 400 }); s.add(why);
    const nob = sign('NOBODY KNOWS', 3.0, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 108px DejaVu Sans', cw: 1000, ch: 270 }); s.add(nob);
    const hook = sign("CAN'T STOP!", 2.6, 0.8, '#c8323c', '#ffffff', { font: 'bold 115px DejaVu Sans', border: '#ffffff', cw: 900, ch: 280 }); s.add(hook);
    s.userData.update.push((t) => {
      const ending = t > 51.3;
      // Frau Troffea
      const fallen = t > 15.0 && t < 16.2;
      if (t < 7.4 && t > 3.3) { at(T.root, 0, 0, 1.0 - clamp((t - 3.4) / 3.6) * 0.6, 0, 0); T.pose({ mood: 'neutral', armL: [20, 10, 20], armR: [20, 10, 20], look: [0, 0], walk: t * 6 }, t); }
      else if (fallen) { at(T.root, 0, 0.35, 0.6, -1.45, 0.4); T.pose({ mood: 'shut', armL: [160, 30, 30], armR: [160, 30, 30], look: [0, 0] }, t); }
      else dance(T, t, 0, ending ? 'sad' : 'shut', 0, 0.6, 0, 1);
      // crowd joins
      const n = t < 17.5 ? 0 : Math.floor(clamp((t - 17.6) / 5.0) * many.length);
      many.forEach((p, k) => { p.root.visible = k < n && !ending; if (p.root.visible) { const hx = ((k * 37) % 21 - 10) * 0.5, hz = -10 + ((k * 13) % 29) * 0.5; dance(p, t, k + 1, k % 3 ? 'shut' : 'shock', hx, hz, 0, 0.9); } });
      watchers.forEach((p, k) => { p.root.visible = t > 9.0 && t < 17.5; p.pose({ mood: 'shock', armL: [30, 10, 20], armR: k % 2 ? [140, 30, 150] : [30, 10, 20], look: [0, 0] }, t); });
      pop(hook, t, 0.6, 3.3, 0.2, 0.5); at(hook, 0, 3.9, 1.4);
      pop(yr, t, 3.6, 7.4, 0.25, 0.9); at(yr, 0, 5.4, -2);
      pop(nomu, t, 11.0, 12.7, 0.2, 0.5); at(nomu, 0, 3.8, 1.4);
      pop(nosm, t, 11.8, 12.7, 0.2, 0.42); at(nosm, 0, 3.3, 1.6);
      hrs.visible = t > 13.4 && t < 15.0; if (hrs.visible) hrs.set(Math.floor(1 + clamp((t - 13.6) / 1.2) * 11) + ' HOURS'); at(hrs, 0, 3.8, 1.4); hrs.scale.setScalar(0.5);
      cnt.visible = t > 17.9 && t < 23.2; if (cnt.visible) { const v = t < 20.9 ? Math.round(1 + clamp((t - 18.0) / 1.4) * 33) : Math.round(34 + clamp((t - 21.0) / 1.4) * 366); cnt.set(String(v), t < 20.9 ? 'IN A WEEK' : 'IN A MONTH'); } at(cnt, 0, 5.6, -2); cnt.scale.setScalar(1.0);
      pop(why, t, 53.6, 1e9, 0.25, 0.8); at(why, 0, 4.6, 0.6);
      pop(nob, t, 52.6, 1e9, 0.25, 0.6); at(nob, 0, 3.5, 1.2);
    });
    return s;
  }
  S.street = street();

  // ---------- COUNCIL: doctors prescribe more dancing ----------
  function council() {
    const s = WD.makeScene('indoor', { bg: '#3a2a1a' });
    WD.room(s, { w: 12, d: 9, h: 6, wall: '#6a3a2a', motif: '#c89a4a', floor: '#5a3a2a', kind: 'fleur', wains: '#3a1a10' });
    const tb = new THREE.Group(); tb.add(at(box(4.4, 0.12, 1.6, '#4a2a10'), 0, 1.45, 0)); tb.add(at(box(4.2, 1.4, 1.4, '#3a1a08'), 0, 0.7, 0)); at(tb, 0, 0, -1.6); s.add(tb);
    WD.pointLamp(s, 0, 4.5, 0, '#ffd890', 18, 14, false);
    const L1 = man(s, LEAD), L2 = man(s, { ...LEAD, coat: '#8a2a2a', beard: null, mustache: '#5a3a24', hat: 'bowler' });
    const D1 = man(s, DOC), D2 = man(s, { ...DOC, beard: null, mustache: '#8a8a8a', glasses: false });
    const scroll = WD.paper(['CAUSE:', 'HOT BLOOD'], 0.9, 0.7, { font: 'bold 70px DejaVu Serif' }); s.add(scroll);
    const ask = sign('WHAT DO WE DO?', 3.0, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 104px DejaVu Sans', cw: 1000, ch: 270 }); s.add(ask);
    const hot = sign('HOT BLOOD', 2.4, 0.8, '#c8323c', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 850, ch: 280 }); s.add(hot);
    const cure = sign(['CURE:', 'MORE DANCING!'], 3.0, 1.3, '#ffd23f', '#1a1a2a', { font: 'bold 102px DejaVu Sans', cw: 950, ch: 410 }); s.add(cure);
    s.userData.update.push((t) => {
      at(L1.root, -1.3, 0, -2.6, 0, 0.3); at(L2.root, 1.3, 0, -2.6, 0, -0.3);
      L1.pose({ mood: t < 25.9 ? 'sad' : 'shock', armL: [30, 10, 20], armR: t < 25.5 ? [110, -10, 30] : [30, 10, 20], look: [0, 0], talk: t < 25.5 }, t);
      L2.pose({ mood: t < 25.9 ? 'sad' : 'shock', armL: [30, 10, 20], armR: [30, 10, 20], look: [-10, 0] }, t);
      const fc = t > 25.9 && t < 28.7; at(D1.root, -1.9, 0, 0.6, 0, fc ? 0.3 : Math.PI - 0.6); at(D2.root, 1.9, 0, 0.8, 0, fc ? -0.3 : Math.PI + 0.6);
      D1.pose({ mood: 'smug', armL: [30, 10, 20], armR: t > 28.5 ? [150, 20, 20] : [80, -10, 30], look: [0, 0], talk: t > 25.9 }, t);
      D2.pose({ mood: 'smug', armL: [30, 10, 20], armR: [30, 10, 20], look: [0, 0] }, t);
      scroll.visible = t > 26.0 && t < 28.6; { const h = D1.handPos(1); at(scroll, h.x, h.y + 0.3, h.z - 0.15, 0, Math.PI, 0); }
      pop(ask, t, 24.4, 25.8, 0.2, 0.7); at(ask, 0, 4.4, -2.0);
      pop(hot, t, 27.4, 28.6, 0.2, 0.5); at(hot, 0, 4.3, -1.0);
      pop(cure, t, 28.8, 32.4, 0.25, 0.6); at(cure, 0, 4.3, -1.0);
    });
    return s;
  }
  S.council = council();

  // ---------- HALL: stage, musicians and strong men ----------
  function hall() {
    const s = WD.makeScene('indoor', { bg: '#3a2a1a' });
    WD.room(s, { w: 16, d: 12, h: 7, wall: '#8a6a4a', motif: '#a88a5a', floor: '#6a4a2a', kind: 'fleur', wains: '#4a2a1a' });
    const stage = at(box(8, 0.6, 5, '#a87448', { map: WD.planksTex('#a87448', 4, 2, 10) }), 0, 0.3, -1.0); s.add(stage);
    WD.pointLamp(s, 0, 5, 1, '#ffd890', 22, 16, false);
    const m1 = man(s, MUS), m2 = man(s, { ...MUS, coat: '#3a3a8a', hatColor: '#f2c14e' });
    const drum = at(cyl(0.35, 0.35, 0.5, '#c8323c', { seg: 18 }), 0, 0, 0); s.add(drum);
    const lute = new THREE.Group(); const lb = mesh(new THREE.SphereGeometry(0.28, 14, 10), mat('#c88a3a')); lb.scale.set(1, 1.3, 0.4); lute.add(lb); lute.add(at(box(0.08, 0.7, 0.04, '#5a3a1a'), 0, 0.6, 0)); s.add(lute);
    const dn = []; for (let k = 0; k < 7; k++) { const p = man(s, { coat: ['#a83a3a', '#3a6a8a', '#8a6a2a', '#5a2a6a', '#2a7a5a', '#c86a3a', '#6a6a6a'][k], pants: '#3a2a2a', buttons: null, apron: k % 2 ? '#f4ead2' : null, skin: ['#f6d8c0', '#eac4a0', '#f2d2b8'][k % 3], eye: '#3a2a1a' }); WD.hair(p, ['#5a3a24', '#2a1a10', '#c8902a'][k % 3], k % 2 ? 'bob' : 'none'); dn.push(p); }
    const sm = [man(s, STRONG), man(s, { ...STRONG, coat: '#4a4a3a', beard: null, mustache: '#1a1a1a' })];
    const notes = []; for (let k = 0; k < 6; k++) { const n = sign('♪', 0.4, 0.4, '#ffd23f', '#1a1a2a', { font: 'bold 220px DejaVu Sans', border: '#ffd23f', cw: 220, ch: 220 }); s.add(n); notes.push(n); }
    const st = sign(['STAGE · MUSICIANS', 'STRONG MEN'], 3.6, 1.2, '#ffffff', '#1a1a2a', { font: 'bold 105px DejaVu Sans', cw: 1200, ch: 400 }); s.add(st);
    const worse = sign('WORSE!', 2.2, 0.8, '#c8323c', '#ffffff', { font: 'bold 170px DejaVu Sans', border: '#ffffff', cw: 800, ch: 290 }); s.add(worse);
    const ban = sign(['MUSIC & DANCING', 'BANNED'], 3.6, 1.3, '#c8323c', '#ffffff', { font: 'bold 98px DejaVu Sans', border: '#ffffff', cw: 1200, ch: 430 }); s.add(ban);
    s.userData.update.push((t) => {
      const banned = t > 46.4;
      at(m1.root, -3.0, 0.6, -2.6, 0, 0.5); at(m2.root, 3.0, 0.6, -2.6, 0, -0.5);
      m1.pose({ mood: banned ? 'shock' : 'happy', armL: [80, -10, 30], armR: banned ? [30, 10, 20] : [90 + 25 * Math.sin(t * 9), -10, 30], look: [0, -10] }, t);
      m2.pose({ mood: banned ? 'shock' : 'happy', armL: [80, -20, 30], armR: banned ? [30, 10, 20] : [80 + 15 * Math.sin(t * 12), -20, 30], look: [0, -10] }, t);
      at(drum, -2.6, 0.6, -2.0); { const h = m2.handPos(0); at(lute, h.x - 0.1, h.y, h.z + 0.15, 0, 0, 0.8); }
      dn.forEach((p, k) => { const col = k > 4 && t > 42.6 && t < 46.4; const x = -2.4 + k * 0.8, z = -0.4 + (k % 2) * 1.0;
        if (col) { at(p.root, x, 0.95, z, -1.45, 0.3 * k); p.pose({ mood: 'shut', armL: [160, 20, 20], armR: [160, 20, 20] }, t); }
        else if (banned) { at(p.root, x, 0.6, z, 0, 0); p.pose({ mood: 'sad', armL: [20, 10, 20], armR: [20, 10, 20], look: [0, -10] }, t); }
        else { dance(p, t, k, 'shut', x, z, 0, 0.8); p.root.position.y += 0.6; } p.root.visible = k < (t > 41.4 ? 7 : 5); });
      sm.forEach((p, k) => { at(p.root, k ? 3.3 : -3.3, 0.6, 0.6, 0, k ? -0.6 : 0.6); p.pose({ mood: 'angry', armL: [100, -20, 30], armR: [100, -20, 30], look: [0, 0] }, t); p.root.visible = t > 37.4 && !banned; });
      notes.forEach((n, k) => { const v = ((t * 0.5 + k / 6) % 1); n.visible = !banned && t > 36.6; at(n, -3 + (k % 2) * 6 + Math.sin(v * 6) * 0.3, 2.6 + v * 2.4, -2.2); });
      pop(st, t, 35.8, 39.6, 0.25, 0.6); at(st, 0, 5.0, -2.4);
      pop(worse, t, 40.6, 42.4, 0.2, 0.7); at(worse, 0, 4.8, -1.0);
      pop(ban, t, 47.9, 49.3, 0.25, 0.7); at(ban, 0, 4.8, -1.0);
    });
    return s;
  }
  S.hall = hall();

  // ---------- SHRINE in the mountains ----------
  function shrine() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 140 }); WD.clouds(s, { y: 24, z: -60, color: '#ffe0e0' });
    WD.ground(s, '#6a9a4a', 200, 30, 'noise'); WD.mountains(s, { z: -40, h: 22, color: '#6a7a9a' });
    const ch = new THREE.Group(); ch.add(at(box(3, 3, 4, '#e8e0d0'), 0, 1.5, 0)); const rf = mesh(new THREE.ConeGeometry(2.6, 2, 4), mat('#8a3a2a')); rf.rotation.y = Math.PI / 4; rf.position.y = 4; ch.add(rf);
    ch.add(at(box(0.15, 1.2, 0.15, '#f2c14e', { metal: 0.6 }), 0, 5.6, 0)); ch.add(at(box(0.6, 0.15, 0.15, '#f2c14e', { metal: 0.6 }), 0, 5.8, 0)); ch.add(at(box(1.0, 1.8, 0.1, '#5a3a1a'), 0, 0.9, 2.02));
    at(ch, 0, 0, -6); s.add(ch);
    const ppl = WD.crowd(s, 9, { x0: -2.5, x1: 2.5, z0: -2.6, z1: 1.5, seed: 81 });
    const pray = sign('TO A SHRINE, TO PRAY', 3.4, 0.7, '#ffffff', '#5a2a6a', { font: 'bold 84px DejaVu Sans', border: '#5a2a6a', cw: 1200, ch: 250 }); s.add(pray);
    s.userData.update.push((t) => {
      ppl.forEach((p, k) => { p.root.rotation.y = Math.PI; p.pose({ mood: 'shut', armL: [70, -40, 80], armR: [70, -40, 80], look: [0, -12] }, t); });
      pop(pray, t, 49.6, 51.4, 0.25, 0.6); at(pray, 0, 4.4, 1.0);
    });
    return s;
  }
  S.shrine = shrine();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'street', t: 0.0, from: P([0.4, 3.3, 8.2], [0, 2.6, 0.6], 46), to: P([0.3, 3.2, 7.2], [0, 2.6, 0.6], 44) },
  { s: 'street', t: 3.4, from: P([0, 5, 16], [0, 5, -10], 50), to: P([0, 4, 12], [0, 4, -10], 48) },
  { s: 'street', t: 9.0, from: P([0.6, 3.4, 8.4], [0, 2.4, 0.6], 46), to: P([0.4, 3.2, 7.2], [0, 2.5, 0.6], 44) },
  { s: 'street', t: 12.7, from: P([0.4, 3.0, 5.6], [0, 2.4, 0.6], 44), to: P([0.3, 2.9, 5.0], [0, 2.3, 0.6], 42) },
  { s: 'street', t: 17.4, from: P([0, 6, 13], [0, 2, -4], 50), to: P([0, 8, 15], [0, 2, -4], 52) },
  { s: 'council', t: 23.3, from: P([0.4, 5.2, 4.6], [0, 2.4, -2.6], 46), to: P([0.3, 5.0, 4.0], [0, 2.4, -2.6], 44) },
  { s: 'council', t: 25.9, from: P([0.3, 3.4, 7.0], [0, 2.6, 0.7], 48), to: P([0.2, 3.3, 6.2], [0, 2.6, 0.7], 46) },
  { s: 'council', t: 28.7, from: P([0, 5.0, 5.4], [0, 2.8, -1.0], 48), to: P([0, 4.8, 4.8], [0, 2.8, -1.0], 46) },
  { s: 'street', t: 30.2, from: P([0, 4, 10], [0, 2.2, -2], 48), to: P([0, 3.6, 9], [0, 2.2, -2], 46) },
  { s: 'hall', t: 32.6, from: P([0, 5.5, 11], [0, 2.6, -1], 50), to: P([0, 5, 9.6], [0, 2.6, -1], 48) },
  { s: 'hall', t: 37.4, from: P([0, 4.2, 7.4], [0, 2.8, -0.4], 48), to: P([0, 4.0, 6.6], [0, 2.8, -0.4], 46) },
  { s: 'hall', t: 40.1, from: P([0, 5.5, 10], [0, 2.6, -1], 50), to: P([0, 5.2, 9], [0, 2.6, -1], 48) },
  { s: 'hall', t: 44.5, from: P([0, 4.6, 8.6], [0, 2.8, -1], 48), to: P([0, 4.4, 7.8], [0, 2.8, -1], 46) },
  { s: 'shrine', t: 49.4, from: P([0, 3.6, 9], [0, 2.6, -4], 48), to: P([0, 3.4, 8], [0, 2.8, -4], 46) },
  { s: 'street', t: 51.4, from: P([0, 3.4, 8.0], [0, 2.8, 0.6], 46), to: P([0, 3.3, 7.0], [0, 3.0, 0.6], 44) },
];
