// Victor Lustig "sells" the Eiffel Tower for scrap - twice (Paris, 1925).  3D scenes.
export const DUR = 58.2;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const LUS = { coat: '#2a2a34', pants: '#1a1a22', buttons: null, tie: '#c8323c', hat: 'bowler', hatColor: '#1a1a22', eye: '#2a4a6a', browColor: '#1a1a1a', skin: '#f6d8c0', mustache: '#1a1a1a' };
const POI = { coat: '#6a4a2a', pants: '#3a2a1a', buttons: '#f2c14e', eye: '#4a2a10', browColor: '#3a2a1a', skin: '#f0c8a8', beard: '#5a3a24' };
const DEAL = [
  { coat: '#3a5a8a', pants: '#2a2a34', buttons: null, tie: '#ffd23f', eye: '#3a5a8a', skin: '#f6d8c0', glasses: true },
  { coat: '#5a6a3a', pants: '#2a2a34', buttons: null, tie: '#c8323c', eye: '#4a2a10', skin: '#eac4a0', mustache: '#5a3a24' },
  { coat: '#7a3a5a', pants: '#2a2a34', buttons: null, tie: '#ffffff', eye: '#3a5a8a', skin: '#f6d8c0', hat: 'bowler', hatColor: '#4a3a2a' },
  { coat: '#4a4a4a', pants: '#2a2a34', buttons: null, tie: '#2aa05a', eye: '#4a2a10', skin: '#c89070' },
  { coat: '#8a6a3a', pants: '#2a2a34', buttons: null, tie: '#3a6ad0', eye: '#4a2a10', skin: '#f0c8a8', mustache: '#8a8a8a' },
];
const COP = { coat: '#1a2a5a', pants: '#1a1a2a', buttons: '#f2c14e', hat: 'postal', hatColor: '#1a2a5a', eye: '#3a5a8a', skin: '#f6d8c0', mustache: '#2a1a10' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  const IRON = '#8a5a3a';
  function eiffel(sc = 1) {
    const g = new THREE.Group(); const m = mat(IRON, { metal: 0.6, rough: 0.5 });
    const leg = (x, z) => { for (let k = 0; k < 6; k++) { const y = k * 2.2; const f = 1 - k / 7; const b = mesh(new THREE.BoxGeometry(0.55 * f + 0.2, 2.3, 0.55 * f + 0.2), m); b.position.set(x * (5.2 - k * 0.78), y + 1.1, z * (5.2 - k * 0.78)); b.rotation.set(-z * 0.33, 0, x * 0.33); g.add(b); } };
    for (const x of [-1, 1]) for (const z of [-1, 1]) leg(x, z);
    for (const z of [-1, 1]) { const a = mesh(new THREE.TorusGeometry(3.0, 0.22, 8, 24, Math.PI), m); a.position.set(0, 1.4, z * 4.6); g.add(a); const a2 = a.clone(); a2.rotation.y = Math.PI / 2; a2.position.set(z * 4.6, 1.4, 0); g.add(a2); }
    g.add(at(box(8.6, 0.5, 8.6, IRON, { metal: 0.6 }), 0, 4.6, 0)); g.add(at(box(5.2, 0.4, 5.2, IRON, { metal: 0.6 }), 0, 11.2, 0));
    for (let k = 0; k < 8; k++) { const f = 1 - k / 9; g.add(at(box(1.6 * f + 0.3, 2.2, 1.6 * f + 0.3, IRON, { metal: 0.6, rough: 0.5 }), 0, 13.4 + k * 2.1, 0)); }
    g.add(at(box(1.4, 0.4, 1.4, IRON), 0, 24.6, 0)); g.add(at(cyl(0.08, 0.12, 2.6, IRON), 0, 26.2, 0));
    g.scale.setScalar(sc); return g;
  }
  const paris = (s) => {
    WD.ground(s, '#7ab85a', 200, 30, 'noise');
    const path = at(box(6, 0.05, 80, '#e8d8b0'), 0, 0.03, -20); s.add(path);
    for (let k = 0; k < 8; k++) { const h = WD.house(['#f4ead2', '#e8dcc0', '#f0e0c8'][k % 3], '#5a6a7a', { w: 5, d: 5, h: 6 }); at(h, (k < 4 ? -14 : 14) + (k % 4 - 1.5) * 0.4, 0, -6 - (k % 4) * 7); s.add(h); }
    for (let k = 0; k < 6; k++) { const tr = WD.tree(3, '#4a9a4a'); at(tr, k % 2 ? 4.5 : -4.5, 0, -4 - Math.floor(k / 2) * 6); s.add(tr); }
  };

  // ---------- PARIS: the tower ----------
  function tower() {
    const s = WD.makeScene('sunset', { fogNear: 40, fogFar: 160 }); WD.clouds(s, { y: 30, z: -70, color: '#ffe0e8' }); paris(s);
    const E = eiffel(1.0); at(E, 0, 0, -28); s.add(E);
    const L = man(s, LUS); const poi = man(s, POI); WD.hair(poi, '#5a3a24', 'none');
    const sold = sign('SOLD!', 2.4, 1.0, '#c8323c', '#ffffff', { font: 'bold 210px DejaVu Sans', border: '#ffffff', cw: 760, ch: 320 }); s.add(sold);
    const twice = sign('×2', 1.2, 0.9, '#ffd23f', '#c8323c', { font: 'bold 220px DejaVu Sans', border: '#c8323c', cw: 400, ch: 300 }); s.add(twice);
    const yr = sign(['PARIS', '1925'], 2.8, 1.4, '#ffffff', '#24348a', { font: 'bold 160px DejaVu Sans', border: '#24348a', cw: 800, ch: 400 }); s.add(yr);
    const news = WD.paper(['LE JOURNAL', '— 1925 —', 'TOWER RUSTING!', 'REPAIRS COST', 'A FORTUNE'], 1.6, 1.7, { font: 'bold 50px DejaVu Serif' }); s.add(news);
    const tbl = new THREE.Group(); tbl.add(at(cyl(0.6, 0.6, 0.05, '#ffffff'), 0, 1.5, 0)); tbl.add(at(cyl(0.05, 0.05, 1.5, '#2a2a2a', { metal: 0.6 }), 0, 0.75, 0)); s.add(tbl);
    const cup = cyl(0.1, 0.08, 0.15, '#ffffff'); s.add(cup);
    const limo = WD.car('#1a1a22'); s.add(limo);
    const red = sph(0.15, '#ff4a5a', { seg: 12 }); red.material.transparent = true; red.material.opacity = 0.6; s.add(red);
    const shame = sign('TOO EMBARRASSED', 3.2, 0.8, '#ff8ab0', '#5a1a2a', { font: 'bold 120px DejaVu Sans', border: '#5a1a2a', cw: 1100, ch: 280 }); s.add(shame);
    const cop = man(s, COP); const run = sign('ESCAPED!', 2.6, 0.9, '#1a1a2a', '#ffd23f', { font: 'bold 170px DejaVu Sans', border: '#ffd23f', cw: 900, ch: 300 }); s.add(run);
    const kept = sign(['PARIS KEPT', 'ITS TOWER'], 3.0, 1.5, '#2aa05a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 500 }); s.add(kept);
    s.userData.update.push((t) => {
      const read = t > 9.3 && t < 14.3, tour = t > 26.4 && t < 29.6, shameT = t > 44.4 && t < 47.0, chase = t > 52.6;
      L.root.visible = !shameT && !tour;
      if (read) { at(L.root, 0.4, 0.62, 2.6, 0, 0); L.legs.forEach((l) => (l.rotation.x = -1.4)); L.pose({ mood: t > 11.4 ? 'smug' : 'neutral', armL: [80, 0, 40], armR: [80, 0, 40], look: [0, -10] }, t); }
      else if (chase) { const u = clamp((t - 54.6) / 3.0); at(L.root, 0.6 + u * 6, 0, 2.0, 0, 1.57); L.legs.forEach((l) => (l.rotation.x = 0)); L.pose({ mood: 'shock', armL: [60, 10, 40], armR: [60, 10, 40], look: [0, 0], walk: u > 0 ? t * 14 : 0 }, t); }
      else { at(L.root, 0.4, 0, 2.0, 0, -0.2); L.legs.forEach((l) => (l.rotation.x = 0)); L.pose({ mood: 'smug', armL: [30, 10, 20], armR: t < 5 ? [150, 20, 20] : [30, 10, 20], look: [0, 0], talk: t < 4.4 }, t); }
      tbl.visible = cup.visible = read; at(tbl, 0.4, 0, 3.4); at(cup, 0.9, 1.6, 3.3);
      news.visible = read; { const h0 = L.handPos(0), h1 = L.handPos(1); at(news, (h0.x + h1.x) / 2, (h0.y + h1.y) / 2 + 0.3, (h0.z + h1.z) / 2 + 0.25, -0.2, 0, 0); }
      pop(sold, t, 1.0, 5.0, 0.25, 0.6); at(sold, 1.6, 3.9, 2.0, 0, -0.2);
      pop(twice, t, 3.2, 5.0, 0.2, 0.55); at(twice, 2.4, 3.3, 2.1, 0, -0.2, 0.2);
      pop(yr, t, 5.2, 9.2, 0.25, 0.8); at(yr, 0, 5.4, 0);
      limo.visible = tour; at(limo, -6 + (t - 26.4) * 3.0, 0, -1.0, 0, 0);
      poi.root.visible = shameT; at(poi.root, 0.2, 0, 2.2, 0, -0.1); poi.pose({ mood: 'sad', armL: [130, 30, 150], armR: [130, 30, 150], look: [0, -15] }, t);
      red.visible = shameT; { const hd = new THREE.Vector3(); poi.head.getWorldPosition(hd); for (const sx of [-1]) red.position.set(hd.x + 0.3, hd.y - 0.05, hd.z + 0.55); }
      pop(shame, t, 45.0, 47.0, 0.25, 0.32); at(shame, 0.2, 3.5, 2.4);
      cop.root.visible = chase; at(cop.root, -1.8 + (t > 54.6 ? (t - 54.6) * 1.6 : 0), 0, 2.2, 0, t > 54.6 ? 1.57 : 0.6); cop.pose({ mood: 'angry', armL: [30, 10, 20], armR: [150, 20, 20], look: [0, 0], walk: t > 54.6 ? t * 12 : 0, talk: t < 54.6 }, t);
      pop(run, t, 55.2, 56.6, 0.2, 0.6); at(run, 2.2, 3.6, 2.2);
      pop(kept, t, 56.6, 1e9, 0.25, 0.75); at(kept, 0, 4.6, 5.0, -0.25);
    });
    return s;
  }
  S.tower = tower();

  // ---------- HOTEL: the secret meeting ----------
  function hotel() {
    const s = WD.makeScene('indoorNight', { bg: '#2a1a1a' });
    WD.room(s, { w: 14, d: 11, h: 6.5, wall: '#7a1a2a', motif: '#d8a838', floor: '#5a3a2a', kind: 'fleur', wains: '#3a1a10' });
    const tb = new THREE.Group(); tb.add(at(box(4.4, 0.12, 2.0, '#5a2a10', { rough: 0.3 }), 0, 1.5, 0)); for (const [x, z] of [[-2, -0.8], [2, -0.8], [-2, 0.8], [2, 0.8]]) tb.add(at(cyl(0.06, 0.06, 1.5, '#3a1a08'), x, 0.75, z)); at(tb, 0, 0, -0.6); s.add(tb);
    const ch = new THREE.Group(); ch.add(at(cyl(0.02, 0.02, 1.2, '#d8a838'), 0, 0.6, 0)); for (let k = 0; k < 8; k++) ch.add(at(sph(0.12, '#fff4d0', { emissive: '#ffd890', ei: 3, seg: 10 }), Math.cos(k * 0.785) * 0.7, 0, Math.sin(k * 0.785) * 0.7)); ch.add(at(mesh(new THREE.TorusGeometry(0.7, 0.04, 8, 32), mat('#d8a838', { metal: 0.8 })), 0, 0, 0, Math.PI / 2)); at(ch, 0, 5.2, -0.6); s.add(ch);
    WD.pointLamp(s, 0, 4.8, -0.6, '#ffd890', 22, 14, false); WD.pointLamp(s, 0, 3, 4, '#ffc080', 8, 10, false);
    const L = man(s, LUS); const dl = DEAL.map((C) => man(s, C)); const poi = man(s, POI); WD.hair(poi, '#5a3a24', 'none');
    const letters = []; for (let k = 0; k < 6; k++) { const p = WD.paper(['MINISTRY', 'OF POSTS', '— SECRET —'], 0.5, 0.6, { font: 'bold 58px DejaVu Serif' }); s.add(p); letters.push(p); }
    const scrap = sign(['FOR SCRAP', '7,000 TONS'], 3.4, 1.4, '#ffd23f', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 1000, ch: 420 }); s.add(scrap);
    const secret = sign('TOP SECRET', 2.8, 0.8, '#ffffff', '#c8323c', { font: 'bold 160px DejaVu Sans', border: '#c8323c', cw: 1000, ch: 290 }); s.add(secret);
    const cash = []; for (let k = 0; k < 10; k++) { const b = box(0.36, 0.02, 0.18, '#7ac85a'); s.add(b); cash.push(b); }
    const bribe = sign('+ BRIBE', 2.0, 0.7, '#2aa05a', '#ffffff', { font: 'bold 160px DejaVu Sans', border: '#ffffff', cw: 800, ch: 280 }); s.add(bribe);
    const again = sign('AGAIN!', 2.2, 0.8, '#c8323c', '#ffffff', { font: 'bold 180px DejaVu Sans', border: '#ffffff', cw: 800, ch: 290 }); s.add(again);
    s.userData.update.push((t) => {
      const second = t > 46.9;
      at(L.root, 0, 0, -2.2, 0, 0);
      const talk = (t > 20.4 && t < 32.5) || second;
      L.pose({ mood: t > 29.6 && t < 32 ? 'smug' : 'happy', armL: [40, 10, 30], armR: t > 29.6 && t < 32 ? [130, -20, 150] : (talk ? [110 + 20 * Math.sin(t * 4), 10, 30] : [40, 10, 30]), look: [0, 0], talk }, t);
      const seats = [[-2.6, 0.4, 2.4], [-1.6, 1.0, 2.8], [1.6, 1.0, 3.5], [2.6, 0.4, 3.9], [-3.3, -0.6, 2.0]];
      dl.forEach((d, k) => { const [x, z, ry] = seats[k]; at(d.root, x, 0, z, 0, ry); const wow = t > 22.0 && t < 26 || second; d.pose({ mood: wow ? 'shock' : 'neutral', armL: [30, 10, 20], armR: wow ? [140, 30, 30] : [30, 10, 20], look: [0, 0] }, t + k); d.root.visible = !(second && k === 4) || true; });
      poi.root.visible = !second; at(poi.root, 3.6, 0, -1.4, 0, 0.3);
      const pay = t > 35.6 && t < 38.2;
      poi.pose({ mood: t > 33 ? 'happy' : 'neutral', armL: [30, 10, 20], armR: pay ? [80, -10, 30] : [30, 10, 20], look: [-20, 0], talk: t > 34 && t < 35.6 }, t);
      letters.forEach((p, k) => { const u = clamp((t - 14.8 - k * 0.15) / 0.6); p.visible = t > 14.6 && t < 20.4; const [x, z] = seats[k % 5]; at(p, -0.0 + (x - 0) * u, 2.0 + Math.sin(u * Math.PI) * 1.2, -2.0 + (z * 0.7 + 2.0) * u, -1.2 * u, k, 0); });
      pop(scrap, t, 22.0, 26.4, 0.25, 0.7); at(scrap, 0, 4.6, -3.0);
      pop(secret, t, 29.8, 32.5, 0.2, 0.3); at(secret, 0.1, 3.62, -1.3, 0, 0, -0.1);
      cash.forEach((b, k) => { b.visible = t > 35.8 && t < 38.3; const h = poi.handPos(1); at(b, h.x + (k % 3) * 0.02, h.y + 0.05 + k * 0.025, h.z + 0.1, 0, k * 0.3, 0); });
      pop(bribe, t, 36.4, 38.3, 0.2, 0.42); at(bribe, 3.9, 3.7, -0.8, 0, 0.6);
      pop(again, t, 49.4, 52.6, 0.2, 1.1); at(again, 0, 4.5, -1.8);
    });
    return s;
  }
  S.hotel = hotel();

  // ---------- TRAIN to Austria ----------
  function train() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 160 }); WD.clouds(s, { y: 22, z: -50 });
    WD.ground(s, '#6aa84a', 300, 40, 'noise'); WD.mountains(s, { z: -70, h: 24, color: '#5a7a9a', snow: '#ffffff' });
    s.add(at(box(300, 0.1, 2.0, '#6a5a4a'), 0, 0.05, 0)); for (let k = -60; k < 60; k++) s.add(at(box(0.25, 0.08, 2.4, '#4a3a2a'), k * 1.2, 0.1, 0));
    const tr = new THREE.Group();
    tr.add(at(cyl(0.7, 0.7, 3.4, '#1a1a22', { metal: 0.5, rough: 0.3 }), 1.2, 1.5, 0, 0, 0, Math.PI / 2)); tr.add(at(box(1.6, 2.2, 1.7, '#1a1a22'), -1.2, 1.7, 0)); tr.add(at(cyl(0.2, 0.25, 0.9, '#1a1a22'), 2.4, 2.6, 0)); tr.add(at(box(3.4, 0.2, 1.8, '#c8323c'), 0.6, 0.75, 0));
    for (const x of [-1.2, 0, 1.2, 2.4]) for (const z of [-0.8, 0.8]) tr.add(at(cyl(0.45, 0.45, 0.12, '#c8323c', { seg: 16 }), x, 0.5, z, Math.PI / 2));
    for (let c = 0; c < 3; c++) { tr.add(at(box(4.2, 1.9, 1.8, ['#2a5a3a', '#7a1a2a', '#2a5a3a'][c]), -4.6 - c * 4.6, 1.5, 0)); for (let k = 0; k < 4; k++) tr.add(at(box(0.6, 0.5, 1.82, '#ffe8a0', { emissive: '#ffd070', ei: 0.4 }), -6.0 - c * 4.6 + k * 0.95, 1.8, 0)); }
    s.add(tr);
    const smoke = []; for (let k = 0; k < 12; k++) { const q = sph(0.5, '#e8e8f0', { seg: 10 }); q.material.transparent = true; s.add(q); smoke.push(q); }
    const to = sign('→ AUSTRIA', 3.0, 1.0, '#ffffff', '#c8323c', { font: 'bold 170px DejaVu Sans', border: '#c8323c', cw: 1000, ch: 320 }); s.add(to);
    s.userData.update.push((t) => {
      const x = -8 + (t - 38.2) * 6; at(tr, x, 0, 0);
      smoke.forEach((q, k) => { const v = ((t * 1.5 + k / 12) % 1); at(q, x + 2.4 - v * 6, 3.0 + v * 3, 0, 0, 0, 0, 0.6 + v * 2); q.material.opacity = 0.7 * (1 - v); });
      pop(to, t, 39.6, 41.2, 0.2, 0.8); at(to, x + 1, 5.0, 0.6);
    });
    return s;
  }
  S.train = train();

  // ---------- VIENNA: waiting for the police ----------
  function vienna() {
    const s = WD.makeScene('indoor', { bg: '#e8d8c0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#e8d0a0', motif: '#d8c090', floor: '#7a5a3a', kind: 'fleur', wains: '#5a3a20' });
    const L = man(s, LUS); const clock = WD.dynTex(500, 500); const cm = mesh(new THREE.CircleGeometry(0.9, 40), WD.screenMat(clock, 0.5), { cast: false }); at(cm, -1.8, 3.8, -4.4); s.add(cm);
    s.add(at(mesh(new THREE.TorusGeometry(0.9, 0.08, 8, 40), mat('#d8a838', { metal: 0.8 })), -1.8, 3.8, -4.42));
    const door = at(box(1.4, 2.6, 0.12, '#6a3a1a'), 2.2, 1.3, -4.4); s.add(door);
    const none = sign('NOBODY CAME', 3.2, 0.9, '#ffffff', '#1a1a2a', { font: 'bold 150px DejaVu Sans', cw: 1100, ch: 300 }); s.add(none);
    s.userData.update.push((t) => {
      clock.draw((x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a1a2a'; x.lineWidth = 12; const a = (t - 41) * 3, b = (t - 41) * 0.25; x.beginPath(); x.moveTo(250, 250); x.lineTo(250 + Math.sin(a) * 180, 250 - Math.cos(a) * 180); x.stroke(); x.lineWidth = 20; x.beginPath(); x.moveTo(250, 250); x.lineTo(250 + Math.sin(b) * 120, 250 - Math.cos(b) * 120); x.stroke(); }, Math.floor(t * 10));
      at(L.root, 0.2, 0.62, 0.2, 0, 0.2); L.legs.forEach((l) => (l.rotation.x = -1.4));
      L.pose({ mood: t > 43.4 ? 'happy' : 'shock', armL: [40, 10, 30], armR: [40, 10, 30], look: [t < 43.3 ? 40 : 0, 0] }, t);
      pop(none, t, 43.5, 44.5, 0.2, 0.36); at(none, 0.2, 3.8, 0.8);
    });
    return s;
  }
  S.vienna = vienna();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'tower', t: 0.0, from: P([1.0, 2.6, 8.5], [0.6, 4.0, -6], 50), to: P([0.8, 2.6, 7.2], [0.6, 3.4, -4], 48) },
  { s: 'tower', t: 5.1, from: P([0, 4, 14], [0, 8, -28], 50), to: P([0, 3, 12], [0, 10, -28], 50) },
  { s: 'tower', t: 9.3, from: P([0.4, 3.0, 8.0], [0.2, 2.5, 2.8], 44), to: P([0.4, 2.95, 7.4], [0.2, 2.5, 2.8], 42) },
  { s: 'hotel', t: 14.3, from: P([0, 5.6, 8.5], [0, 2.2, -1.0], 48), to: P([0, 5.2, 7.4], [0, 2.2, -1.0], 46) },
  { s: 'hotel', t: 20.4, from: P([0.6, 3.4, 1.2], [0, 2.8, -2.2], 42), to: P([0.5, 3.35, 0.8], [0, 2.8, -2.2], 40) },
  { s: 'hotel', t: 23.9, from: P([-4.2, 4.4, -3.6], [0.4, 2.0, 1.4], 48), to: P([-3.8, 4.2, -3.4], [0.4, 2.0, 1.4], 46) },
  { s: 'tower', t: 26.4, from: P([-3, 4.4, 10], [0, 3, -8], 50), to: P([2, 4.2, 9], [0, 5, -14], 50) },
  { s: 'hotel', t: 29.6, from: P([0.6, 3.4, 1.4], [0, 2.9, -2.2], 42), to: P([0.5, 3.35, 1.0], [0, 2.9, -2.2], 40) },
  { s: 'hotel', t: 32.5, from: P([5.0, 3.4, 2.6], [3.6, 2.6, -1.4], 44), to: P([4.8, 3.3, 2.0], [3.6, 2.6, -1.4], 42) },
  { s: 'train', t: 38.2, from: P([-4, 3, 12], [0, 2, 0], 46), to: P([4, 3, 12], [6, 2, 0], 46) },
  { s: 'vienna', t: 41.1, from: P([0.4, 3.2, 5.0], [0.2, 2.8, 0.2], 44), to: P([0.3, 3.1, 4.2], [0.2, 2.8, 0.2], 42) },
  { s: 'tower', t: 44.4, from: P([0.4, 3.0, 6.0], [0.2, 2.7, 2.2], 42), to: P([0.3, 2.95, 5.4], [0.2, 2.7, 2.2], 40) },
  { s: 'hotel', t: 46.9, from: P([0, 5.6, 8.5], [0, 2.2, -1.0], 48), to: P([0, 5.2, 7.4], [0, 2.2, -1.0], 46) },
  { s: 'tower', t: 52.6, from: P([0, 3.2, 8.0], [-0.6, 2.6, 2.0], 44), to: P([0.4, 3.1, 7.2], [-0.4, 2.6, 2.0], 42) },
  // payoff: Paris kept its tower
  { s: 'tower', t: 54.8, from: P([2, 2.8, 9], [2, 3.0, 2], 46), to: P([0, 2.0, 12], [0, 9, -28], 50) },
];
