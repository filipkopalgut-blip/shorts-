// Mike the Headless Chicken (Fruita, Colorado, 1945-47).  3D scenes.
export const DUR = 57.4;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const LLOYD = { coat: '#c8323c', pants: '#2a4a8a', apron: '#3a6ad0', buttons: null, hat: 'cap', hatColor: '#3a6ad0', eye: '#3a5a8a', browColor: '#5a3a24', skin: '#f6d8c0' };
const WIFE = { coat: '#ff8ab0', pants: '#ff8ab0', buttons: null, apron: '#ffffff', eye: '#3a5a8a', skin: '#f6d8c0' };
const SCI = { coat: '#ffffff', pants: '#3a3a4a', buttons: null, tie: '#3a6ad0', eye: '#3a5a8a', skin: '#f6d8c0', glasses: true };
const SCI2 = { coat: '#ffffff', pants: '#3a3a4a', buttons: null, tie: '#c8323c', eye: '#4a2a10', skin: '#eac4a0', mustache: '#5a3a24', glasses: true };
const MC = { coat: '#c8323c', pants: '#1a1a22', buttons: '#f2c14e', hat: 'tophat', hatColor: '#1a1a22', eye: '#4a2a10', skin: '#f0c8a8', mustache: '#1a1a1a' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  // cartoon headless chicken (faces +z). .pose({walk,peck,flap,lie,bob}, t)
  function chicken(sc = 1) {
    const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); g.scale.setScalar(sc);
    const white = mat('#fbf6ee', { rough: 0.8 }), yel = mat('#f2b632', { rough: 0.5 });
    const body = new THREE.Group(); body.position.y = 0.55; g.add(body);
    const b = mesh(new THREE.SphereGeometry(0.42, 28, 18), white); b.scale.set(0.95, 0.85, 1.15); body.add(b);
    for (let k = 0; k < 3; k++) { const f = mesh(new THREE.SphereGeometry(0.2, 14, 10), white); f.scale.set(0.35, 1.0, 0.6); f.position.set((k - 1) * 0.1, 0.3, -0.42); f.rotation.x = -0.5; f.rotation.z = (k - 1) * 0.3; body.add(f); }
    const neck = new THREE.Group(); neck.position.set(0, 0.22, 0.3); body.add(neck);
    neck.add(at(cyl(0.11, 0.14, 0.42, '#fbf6ee'), 0, 0.2, 0));
    neck.add(at(sph(0.13, '#fbf6ee', { seg: 14 }), 0, 0.42, 0));
    for (let k = 0; k < 5; k++) neck.add(at(sph(0.05, '#fff8f0', { seg: 8 }), Math.cos(k * 1.25) * 0.09, 0.5, Math.sin(k * 1.25) * 0.09));
    const wings = []; for (const sx of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * 0.36, 0.08, 0); body.add(w); const wm = mesh(new THREE.SphereGeometry(0.28, 16, 10), white); wm.scale.set(0.25, 0.7, 1.0); wm.position.set(sx * 0.04, -0.05, -0.05); w.add(wm); wings.push(w); }
    const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.14, 0.3, 0); g.add(l); l.add(at(cyl(0.035, 0.035, 0.32, '#f2b632'), 0, -0.16, 0)); for (const a of [-0.5, 0, 0.5]) { const toe = mesh(new THREE.BoxGeometry(0.04, 0.03, 0.18), yel); toe.position.set(Math.sin(a) * 0.07, -0.31, Math.cos(a) * 0.07); toe.rotation.y = a; l.add(toe); } legs.push(l); }
    const C = { root, g, body, neck, wings, legs };
    C.pose = (q = {}, t = 0) => {
      const { walk = 0, peck = 0, flap = 0, lie = 0, crow = 0, shake = 0 } = q;
      legs[0].rotation.x = Math.sin(walk) * 0.5; legs[1].rotation.x = -Math.sin(walk) * 0.5;
      body.position.y = 0.55 + Math.abs(Math.sin(walk)) * 0.04 - lie * 0.25;
      body.rotation.x = peck * 0.7 * (0.5 + 0.5 * Math.sin(t * 12)) - crow * 0.35;
      body.rotation.z = lie * 1.45 + Math.sin(t * 40) * 0.08 * shake;
      neck.rotation.x = -crow * 0.3 + Math.sin(walk * 2) * 0.1;
      wings.forEach((w, k) => (w.rotation.z = (k ? -1 : 1) * flap * (0.4 + 0.6 * Math.abs(Math.sin(t * 14)))));
      legs.forEach((l) => (l.visible = lie < 0.5));
    };
    C.pose(); return C;
  }
  function axe() { const g = new THREE.Group(); g.add(at(cyl(0.04, 0.045, 1.1, '#8a5a34'), 0, 0.55, 0)); g.add(at(box(0.05, 0.28, 0.32, '#a8b0b8', { metal: 0.8, rough: 0.3 }), 0, 1.0, 0.12)); return g; }
  const placeAt = (o, h, dy = 0) => o.position.set(h.x, h.y + dy, h.z);

  // ---------- TOUR: the freak-show stage (hook + fame) ----------
  function tour() {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 120 }); WD.clouds(s, { y: 24, z: -50 });
    WD.ground(s, '#8ac85a', 200, 30, 'noise');
    // striped tent backdrop
    for (let k = 0; k < 9; k++) s.add(at(box(1.2, 7, 0.2, k % 2 ? '#ffffff' : '#c8323c'), -4.8 + k * 1.2, 3.5, -3.2));
    const roof = mesh(new THREE.ConeGeometry(7.4, 3, 18, 1, true), mat('#c8323c', { extra: { side: THREE.DoubleSide } })); at(roof, 0, 8.4, -3.2); s.add(roof);
    s.add(at(box(8, 1.0, 4, '#8a5a34', { map: WD.planksTex('#8a5a34', 3, 1, 9) }), 0, 0.5, -1.0));
    const ped = at(cyl(0.6, 0.7, 0.8, '#f2c14e', { metal: 0.3 }), 0, 1.4, -0.6); s.add(ped);
    const title = sign(['MIKE THE', 'HEADLESS CHICKEN'], 4.4, 1.5, '#ffd23f', '#c8323c', { font: 'bold 105px DejaVu Sans', border: '#c8323c', cw: 1200, ch: 410 }); at(title, 0, 5.7, -3.0); s.add(title);
    for (let k = 0; k < 10; k++) s.add(at(sph(0.12, '#fff4c0', { emissive: '#ffd070', ei: 2, seg: 10 }), -2.25 + k * 0.5, 6.6, -2.9));
    const M = chicken(1.25); s.add(M.root);
    const mc = man(s, MC);
    const fans = WD.crowd(s, 14, { x0: -4.5, x1: 4.5, z0: 6.0, z1: 8.4, seed: 41 });
    fans.forEach((p) => (p.root.rotation.y += Math.PI));
    const fam = sign('FAMOUS!', 2.6, 0.9, '#c8323c', '#ffffff', { font: 'bold 180px DejaVu Sans', border: '#ffffff', cw: 900, ch: 300 }); s.add(fam);
    const yr = sign(['1945'], 1.6, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 180px DejaVu Sans', cw: 600, ch: 300 }); s.add(yr);
    const cents = sign('25¢', 1.4, 0.9, '#2aa05a', '#ffffff', { font: 'bold 220px DejaVu Sans', border: '#ffffff', cw: 500, ch: 320 }); s.add(cents);
    const mags = ['TIME', 'LIFE'].map((n, k) => { const p = sign([n, 'MAGAZINE'], 0.9, 1.2, k ? '#ffffff' : '#c8323c', k ? '#c8323c' : '#ffffff', { font: 'bold 80px DejaVu Sans', border: k ? '#c8323c' : '#ffffff', cw: 450, ch: 600 }); s.add(p); return p; });
    const cash = WD.counter(3.2, 1.0, { bg: '#1a1a2a', fg: '#7ad85a', font: 'bold 150px DejaVu Sans', cw: 900 }); s.add(cash);
    const mo = sign(['18 MONTHS', 'NO HEAD'], 3.4, 1.4, '#ffffff', '#24348a', { font: 'bold 140px DejaVu Sans', border: '#24348a', cw: 1000, ch: 410 }); s.add(mo);
    s.userData.update.push((t) => {
      at(M.root, 0, 1.8, -0.6, 0, 0.3 * Math.sin(t * 0.8)); M.pose({ walk: 0, flap: t < 3 || (t > 46.3 && t < 48.6) ? 1 : 0.15, crow: t < 3 ? 0.6 : 0.2 }, t);
      at(mc.root, -2.2, 1.0, 0.0, 0, 0.5); mc.pose({ mood: 'laugh', armL: [30, 10, 20], armR: [150 + 10 * Math.sin(t * 3), 20, 20], look: [10, 0], talk: true }, t);
      fans.cheer(t, t > 40 ? 'laugh' : 'shock');
      pop(fam, t, 1.9, 3.0, 0.2, 0.55); at(fam, 0, 3.5, 0.0);
      pop(yr, t, 0.2, 3.0, 0.2, 0.0); yr.visible = false;
      pop(cents, t, 41.3, 43.2, 0.2, 0.6); at(cents, 1.5, 3.6, 0.2, 0, -0.2);
      mags.forEach((m, k) => { pop(m, t, 43.8 + k * 0.4, 45.7, 0.2, 0.5); at(m, (k ? 0.6 : -0.6), 3.5, 0.8, 0, (k ? -0.25 : 0.25), (k ? -0.1 : 0.1)); });
      cash.visible = t > 46.4 && t < 48.9; if (cash.visible) { const v = Math.round(4500 * clamp((t - 46.5) / 1.6)); cash.set('$' + v.toLocaleString('en-US'), 'PER MONTH'); } at(cash, 0, 3.6, 0.6); cash.scale.setScalar(0.6);
      pop(mo, t, 49.6, 51.1, 0.25, 0.65); at(mo, 0, 3.7, 0.6);
    });
    return s;
  }
  S.tour = tour();

  // ---------- FARM ----------
  function farm() {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 140 }); WD.clouds(s, { y: 24, z: -60 }); WD.mountains(s, { z: -80, h: 22, color: '#7a8aa8' });
    WD.ground(s, '#8ac85a', 200, 30, 'noise');
    const home = WD.house('#f4ead2', '#5a6a7a', { w: 6, d: 5, h: 3.4, door: '#3a6ad0' }); at(home, -5, 0, -7); s.add(home);
    const barn = WD.house('#c8323c', '#5a3a2a', { w: 6, d: 6, h: 4.2, door: '#ffffff' }); at(barn, 5.5, 0, -8); s.add(barn);
    for (let k = 0; k < 12; k++) { s.add(at(box(0.12, 1.0, 0.12, '#f4ead2'), -7 + k * 1.3, 0.5, -3.4)); }
    for (const y of [0.4, 0.8]) s.add(at(box(15, 0.08, 0.06, '#f4ead2'), 0.2, y, -3.4));
    const stump = at(cyl(0.45, 0.5, 0.7, '#8a5a34'), 0.9, 0.35, 0.4); s.add(stump);
    const L = man(s, LLOYD); const W = man(s, WIFE); WD.hair(W, '#c8902a', 'bob');
    const ax = axe(); s.add(ax);
    const M = chicken(1.0); s.add(M.root);
    const yr = sign(['COLORADO', '1945'], 3.0, 1.4, '#ffffff', '#24348a', { font: 'bold 150px DejaVu Sans', border: '#24348a', cw: 900, ch: 420 }); s.add(yr);
    const sup = sign('CHICKEN DINNER?', 3.4, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 115px DejaVu Sans', cw: 1100, ch: 270 }); s.add(sup);
    const miss = sign(['MISSED', 'THE VEIN'], 2.6, 1.2, '#c8323c', '#ffffff', { font: 'bold 140px DejaVu Sans', border: '#ffffff', cw: 800, ch: 370 }); s.add(miss);
    const stem = sign(['BRAIN STEM ✓', 'ONE EAR ✓'], 2.8, 1.2, '#ffffff', '#2aa05a', { font: 'bold 105px DejaVu Sans', border: '#2aa05a', cw: 900, ch: 390 }); s.add(stem);
    const gurg = sign('GURGLE?', 2.0, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 160px DejaVu Sans', cw: 700, ch: 280 }); s.add(gurg);
    const morn = sign(['NEXT MORNING:', 'STILL ALIVE!'], 3.2, 1.4, '#2aa05a', '#ffffff', { font: 'bold 115px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 440 }); s.add(morn);
    const keep = sign('KEEP HIM!', 2.4, 0.8, '#ffffff', '#c8323c', { font: 'bold 160px DejaVu Sans', border: '#c8323c', cw: 800, ch: 270 }); s.add(keep);
    const grain = []; for (let k = 0; k < 14; k++) { const q = sph(0.04, '#f2c14e', { seg: 6 }); at(q, -1.2 + (k % 7) * 0.25, 0.04, 1.6 + Math.floor(k / 7) * 0.3); s.add(q); grain.push(q); }
    s.userData.update.push((t) => {
      // Lloyd
      const swing = t > 10.3 && t < 11.7;
      if (t < 8.5) { at(L.root, -2.0 + clamp((t - 5.8) / 2.4) * 2.0, 0, 0.6, 0, 1.2); L.pose({ mood: 'happy', armL: [20, 10, 20], armR: [20, 10, 20], look: [0, 0], walk: t > 5.8 && t < 8.2 ? t * 6 : 0 }, t); }
      else if (t < 16) { at(L.root, 0.0, 0, 0.6, 0, 0.5); const u = swing ? clamp((t - 10.6) / 0.45) : (t > 11.7 ? 1 : 0); L.pose({ mood: t > 11.7 ? 'shock' : 'neutral', armL: [20, 10, 20], armR: [170 - u * 110, 10, 10], look: [0, t > 11.7 ? -10 : 0] }, t); }
      else if (t < 23.3) { at(L.root, -0.6, 0, 0.6, 0, 0.6); L.pose({ mood: 'shock', armL: [130, 30, 150], armR: [130, 30, 150], look: [20, -10] }, t); }
      else { at(L.root, -0.8, 0, 0.8, 0, 0.5); L.pose({ mood: t > 25 ? 'laugh' : 'shock', armL: [30, 10, 20], armR: t > 25 ? [150, 20, 20] : [40, 10, 20], look: [20, -5], talk: t > 26 }, t); }
      ax.visible = t > 8.5 && t < 16.0; { const h = L.handPos(1); if (t < 11.7) { placeAt(ax, h, -0.55); ax.rotation.set(0, 0.5, 0); } else { at(ax, 0.9, 0.7, 0.4, 0, 0.3, 1.3); } }
      // wife at door
      W.root.visible = t > 8.4 && t < 11.0; at(W.root, -4.4, 0, -4.2, 0, 0.5); W.pose({ mood: 'happy', armL: [30, 10, 20], armR: [150, 20, 20], look: [0, 0], talk: true }, t);
      // chicken
      if (t < 10.8) { at(M.root, 1.4 - Math.sin(t) * 0.3, 0, 1.4, 0, -0.8 + Math.sin(t * 0.7)); M.pose({ walk: t * 8, peck: 0.3 }, t); }
      else if (t < 16.1) { at(M.root, 1.4, 0, 1.4, 0, -0.6); M.pose({ lie: 1 }, t); }
      else if (t < 18.2) { const u = clamp((t - 16.1) / 0.8); at(M.root, 1.4, 0, 1.4, 0, -0.6); M.pose({ lie: 1 - u, shake: t > 17.2 ? 1 : 0, flap: t > 17.2 ? 0.8 : 0 }, t); }
      else if (t < 19.3) { const u = (t - 18.2); at(M.root, 1.4 - u * 1.2, 0, 1.4 + u * 0.2, 0, -1.3); M.pose({ walk: t * 9 }, t); }
      else if (t < 21.0) { at(M.root, 0.1, 0, 1.6, 0, 0.4); M.pose({ peck: 1 }, t); }
      else if (t < 23.3) { at(M.root, 0.1, 0, 1.6, 0, 0.2); M.pose({ crow: 1, flap: 1 }, t); }
      else { at(M.root, 0.6, 0, 1.6, 0, -0.5 + Math.sin(t) * 0.3); M.pose({ walk: t * 7, flap: 0.2 }, t); }
      grain.forEach((q) => (q.visible = t > 18.5 && t < 21.2));
      pop(yr, t, 3.2, 8.5, 0.25, 0.75); at(yr, 0, 4.6, -1);
      pop(sup, t, 9.0, 10.6, 0.2, 0.5); at(sup, -3.4, 3.9, -3.2);
      pop(miss, t, 12.3, 14.4, 0.2, 0.36); at(miss, 1.3, 2.15, 2.6, -0.2);
      pop(stem, t, 14.4, 16.0, 0.2, 0.36); at(stem, 1.3, 2.15, 2.6, -0.2);
      pop(gurg, t, 22.2, 23.3, 0.2, 0.35); at(gurg, 0.6, 1.9, 2.3);
      pop(morn, t, 23.6, 25.1, 0.25, 0.45); at(morn, 0.2, 3.1, 1.8);
      pop(keep, t, 27.0, 27.7, 0.2, 0.5); at(keep, -0.4, 3.9, 0.8);
    });
    return s;
  }
  S.farm = farm();

  // ---------- KITCHEN: eye-dropper feeding ----------
  function kitchen() {
    const s = WD.makeScene('indoor', { bg: '#f0e0c0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#f4e4a8', motif: '#e8c878', floor: '#a87448', kind: 'fleur', wains: '#8a5a34' });
    const tb = new THREE.Group(); tb.add(at(box(2.6, 0.1, 1.6, '#c8323c'), 0, 1.4, 0)); for (const [x, z] of [[-1.1, -0.6], [1.1, -0.6], [-1.1, 0.6], [1.1, 0.6]]) tb.add(at(cyl(0.05, 0.05, 1.4, '#8a5a34'), x, 0.7, z)); s.add(tb);
    const L = man(s, LLOYD); const M = chicken(0.9); s.add(M.root);
    const drop = new THREE.Group(); drop.add(at(cyl(0.025, 0.012, 0.3, '#cfefff', { rough: 0.05 }), 0, 0, 0)); drop.add(at(sph(0.055, '#c8323c', { seg: 10 }), 0, 0.18, 0)); s.add(drop);
    const drips = []; for (let k = 0; k < 3; k++) { const d = sph(0.025, '#9ad8ff', { seg: 8 }); s.add(d); drips.push(d); }
    const lab = sign('EYE DROPPER', 2.6, 0.7, '#ffffff', '#24348a', { font: 'bold 115px DejaVu Sans', border: '#24348a', cw: 900, ch: 250 }); s.add(lab);
    s.userData.update.push((t) => {
      at(M.root, 0.2, 1.45, 0, 0, -0.4); M.pose({ flap: 0.15, crow: 0.4 }, t);
      at(L.root, -0.9, 0, 0.9, 0, 0.7); L.pose({ mood: 'happy', armL: [30, 10, 20], armR: [95, -15, 20], look: [20, -15] }, t);
      const nk = new THREE.Vector3(); M.neck.getWorldPosition(nk);
      at(drop, nk.x - 0.05, nk.y + 0.75, nk.z + 0.18, 0, 0, 0.2);
      drips.forEach((d, k) => { const v = ((t * 1.4 + k / 3) % 1); d.position.set(nk.x - 0.03, nk.y + 0.6 - v * 0.15, nk.z + 0.18); d.visible = v < 0.95; });
      pop(lab, t, 28.6, 31.3, 0.2, 0.28); at(lab, 0.0, 3.25, 0.6);
    });
    return s;
  }
  S.kitchen = kitchen();

  // ---------- LAB: University of Utah ----------
  function lab() {
    const s = WD.makeScene('indoor', { bg: '#e8f0f4' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#dceaf0', motif: '#c8dce4', floor: '#8a9aa8', kind: 'fleur', wains: '#5a7a8a' });
    s.add(at(box(2.8, 1.3, 1.4, '#e8e8ee', { metal: 0.4, rough: 0.3 }), 0, 0.65, 0));
    for (let k = 0; k < 4; k++) s.add(at(cyl(0.08, 0.08, 0.35, ['#5ad87a', '#ffd23f', '#6aa8ff', '#ff6a8a'][k], { emissive: ['#2aa05a', '#c89a00', '#2a6ad0', '#c82a4a'][k], ei: 0.6 }), 0.8 + k * 0.18, 1.48, -0.4));
    const A = man(s, SCI), B = man(s, SCI2); WD.hair(A, '#8a8a8a', 'none');
    const M = chicken(0.9); s.add(M.root);
    const uni = sign(['UNIVERSITY', 'OF UTAH'], 3.0, 1.3, '#c8323c', '#ffffff', { font: 'bold 140px DejaVu Sans', border: '#ffffff', cw: 900, ch: 400 }); s.add(uni);
    const real = sign("IT'S REAL!", 2.4, 0.8, '#2aa05a', '#ffffff', { font: 'bold 160px DejaVu Sans', border: '#ffffff', cw: 800, ch: 270 }); s.add(real);
    const clot = sign(['A BLOOD CLOT', 'SAVED HIM'], 2.8, 1.2, '#ffffff', '#c8323c', { font: 'bold 105px DejaVu Sans', border: '#c8323c', cw: 900, ch: 380 }); s.add(clot);
    const lens = new THREE.Group(); lens.add(at(mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 24), mat('#2a2a2a')), 0, 0, 0)); lens.add(at(cyl(0.02, 0.02, 0.35, '#2a2a2a'), 0, -0.35, 0)); const gl = mesh(new THREE.CircleGeometry(0.17, 24), mat('#cfefff', { rough: 0.05, extra: { transparent: true, opacity: 0.4 } })); lens.add(gl); s.add(lens);
    s.userData.update.push((t) => {
      at(M.root, 0, 1.3, 0.1, 0, Math.sin(t * 0.6) * 0.5); M.pose({ walk: t > 34 ? t * 6 : 0, flap: 0.2 }, t);
      at(A.root, -1.3, 0, 1.0, 0, 0.6); A.pose({ mood: t > 34.8 ? 'shock' : 'neutral', armL: [30, 10, 20], armR: [100, -10, 20], look: [20, -15] }, t);
      at(B.root, 1.4, 0, 0.9, 0, -0.6); B.pose({ mood: t > 34.8 ? 'happy' : 'neutral', armL: [30, 10, 20], armR: t > 35 ? [160, 20, 20] : [40, 10, 20], look: [-20, -15], talk: t > 35 && t < 37.5 }, t);
      const h = A.handPos(1); at(lens, h.x + 0.05, h.y + 0.35, h.z + 0.05, 0, 0.6, 0);
      pop(uni, t, 32.6, 34.9, 0.25, 0.6); at(uni, 0, 3.8, -0.4);
      pop(real, t, 35.0, 36.0, 0.2, 0.45); at(real, 0, 3.4, -0.2);
      pop(clot, t, 36.0, 38.3, 0.2, 0.27); at(clot, 0, 2.95, 0.7);
    });
    return s;
  }
  S.lab = lab();

  // ---------- FESTIVAL in Fruita today ----------
  function fest() {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 140 }); WD.clouds(s, { y: 24, z: -60 });
    WD.ground(s, '#c8b8a0', 200, 30, 'noise');
    for (let k = 0; k < 8; k++) { const h = WD.house(['#f4d8a8', '#bfe0f4', '#f4c8d8', '#d8f0c0'][k % 4], ['#c84a3a', '#3a6ad0'][k % 2], { w: 5, d: 5, h: 3.6 }); at(h, k < 4 ? -8 : 8, 0, -2 - (k % 4) * 6, 0, k < 4 ? 1.57 : -1.57); s.add(h); }
    const big = chicken(3.2); s.add(big.root); at(big.root, 0, 0.8, -8, 0, 0.0);
    s.add(at(box(3.2, 0.8, 3.2, '#8a8a8a'), 0, 0.4, -8));
    for (const x of [-5.4, 5.4]) s.add(at(cyl(0.12, 0.12, 6, '#5a3a24'), x, 3, -4));
    const ban = sign(['MIKE THE HEADLESS', 'CHICKEN FESTIVAL'], 10, 2.2, '#ffd23f', '#c8323c', { font: 'bold 130px DejaVu Sans', border: '#c8323c', cw: 1400, ch: 320 }); s.add(ban);
    const town = sign(['FRUITA,', 'COLORADO'], 3.2, 1.4, '#ffffff', '#24348a', { font: 'bold 140px DejaVu Sans', border: '#24348a', cw: 900, ch: 400 }); s.add(town);
    const yr = sign('EVERY YEAR', 2.8, 0.8, '#2aa05a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 900, ch: 270 }); s.add(yr);
    const fans = WD.crowd(s, 26, { x0: -6, x1: 6, z0: -3, z1: 3, seed: 51 });
    const conf = WD.confetti(s, { n: 300, cx: 0, cy: 3, cz: 0, w: 14, h: 8, d: 8 });
    s.userData.update.push((t) => {
      big.pose({ flap: 0.6, crow: 0.4 }, t);
      fans.cheer(t, 'laugh');
      pop(town, t, 52.5, 54.3, 0.25, 0.7); at(town, 0, 4.6, 2.5);
      pop(yr, t, 53.6, 54.6, 0.2, 0.6); at(yr, 0, 3.6, 2.8);
      pop(ban, t, 54.6, 1e9, 0.3, 0.78); at(ban, 0, 5.4, -4);
      conf.visible = t > 55.6; if (conf.visible) conf.userData.update(t);
    });
    return s;
  }
  S.fest = fest();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'tour', t: 0.0, from: P([0.4, 3.0, 5.2], [0, 2.6, -0.6], 46), to: P([0.3, 2.9, 4.4], [0, 2.6, -0.6], 44) },
  { s: 'farm', t: 3.0, from: P([-1, 5, 12], [0, 2.4, -3], 50), to: P([0, 4.4, 10], [0, 2.2, -2], 48) },
  { s: 'farm', t: 8.6, from: P([-1.6, 3.4, 7.0], [-3.0, 2.4, -3], 48), to: P([-1.4, 3.2, 6.4], [-2.6, 2.4, -2.5], 46) },
  { s: 'farm', t: 10.4, from: P([-2.2, 3.1, 5.8], [0, 2.7, 0.6], 44), to: P([-2.0, 3.0, 5.2], [0, 2.8, 0.6], 42) },
  { s: 'farm', t: 11.7, from: P([1.0, 2.4, 6.0], [1.2, 1.2, 1.4], 44), to: P([1.2, 2.2, 5.2], [1.3, 1.2, 1.4], 42) },
  { s: 'farm', t: 16.0, from: P([2.2, 1.6, 5.2], [1.2, 0.8, 1.4], 44), to: P([1.6, 1.5, 4.8], [0.6, 0.8, 1.5], 42) },
  { s: 'farm', t: 21.0, from: P([0.4, 1.4, 4.6], [0.1, 1.1, 1.6], 42), to: P([0.3, 1.4, 4.0], [0.1, 1.1, 1.6], 40) },
  { s: 'farm', t: 23.3, from: P([0.2, 2.8, 7.4], [0, 1.8, 1.2], 46), to: P([0.2, 2.7, 6.6], [0, 1.8, 1.2], 44) },
  { s: 'kitchen', t: 27.7, from: P([0.4, 3.2, 4.4], [-0.25, 2.2, 0.2], 44), to: P([0.3, 3.0, 3.8], [-0.25, 2.2, 0.2], 42) },
  { s: 'lab', t: 31.9, from: P([0, 3.6, 6.4], [0, 2.2, 0.2], 46), to: P([0, 3.4, 5.6], [0, 2.2, 0.2], 44) },
  { s: 'lab', t: 35.9, from: P([0.4, 2.6, 3.6], [0, 2.1, 0.1], 42), to: P([0.3, 2.6, 3.2], [0, 2.1, 0.1], 40) },
  { s: 'tour', t: 38.2, from: P([-3, 7.0, 14], [0, 2.6, -1], 48), to: P([-1, 6.5, 12.5], [0, 2.6, -1], 46) },
  { s: 'tour', t: 41.0, from: P([0.4, 3.0, 5.4], [0, 2.8, -0.4], 46), to: P([0.3, 2.9, 4.8], [0, 2.8, -0.4], 44) },
  { s: 'tour', t: 49.1, from: P([0, 3.2, 6.2], [0, 2.8, -0.4], 46), to: P([0, 3.1, 5.6], [0, 2.8, -0.4], 44) },
  { s: 'fest', t: 51.2, from: P([0, 3.4, 12], [0, 3.6, -2], 48), to: P([0, 3.0, 10], [0, 3.8, -3], 48) },
  { s: 'fest', t: 54.6, from: P([0, 2.6, 10], [0, 4.4, -4], 50), to: P([0, 2.4, 12], [0, 4.6, -5], 52) },
];
