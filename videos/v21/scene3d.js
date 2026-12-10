// Michel Lotito, "Monsieur Mangetout", eats a Cessna 150 (1978-1980).  3D scenes.
export const DUR = 61.0;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const MICH = { coat: '#1a4ad0', pants: '#2a2a34', buttons: null, stripes: '#ffffff', eye: '#4a2a10', browColor: '#1a1a1a', skin: '#f6d8c0', mustache: '#1a1a1a' };
const DOC = { coat: '#ffffff', pants: '#3a3a4a', buttons: '#c8ccd4', glasses: true, eye: '#3a6a9a', skin: '#fde2cc' };
const HOST = { coat: '#1a1a22', pants: '#1a1a22', buttons: null, tie: '#ffd23f', eye: '#4a2a10', skin: '#c89070' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};
  const sign = (txt, w, h, bg, fg, font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300) => WD.textPlane([txt], w, h, { bg, fg, font, border, w: cw, h: ch });
  const RED = '#e0303c', BRASS = '#d8a838';

  // small high-wing plane (nose toward +x); parts list lets us "eat" it piece by piece
  function cessna() {
    const g = new THREE.Group(); const parts = []; const add = (m) => { g.add(m); parts.push(m); return m; };
    const w = '#f4f6fa', r = RED;
    add(at(box(3.4, 1.0, 1.0, w, { rough: 0.35 }), 0, 1.3, 0));
    add(at(cyl(0.2, 0.5, 1.2, w, { rough: 0.35 }), -2.2, 1.45, 0, 0, 0, Math.PI / 2));
    add(at(box(0.9, 0.7, 0.96, '#8ad0ff', { metal: 0.5, rough: 0.1, emissive: '#2a6aa0', ei: 0.2 }), 0.7, 1.75, 0));
    add(at(box(1.3, 0.08, 7.0, w, { rough: 0.35 }), 0.4, 2.2, 0));
    for (const s of [-1, 1]) add(at(box(0.6, 0.08, 1.2, r), 0.4, 2.25, s * 2.9));
    add(at(box(0.9, 1.0, 0.08, r), -2.8, 2.1, 0, 0, 0, -0.3));
    add(at(box(0.7, 0.06, 2.2, w), -2.7, 1.55, 0));
    add(at(box(3.4, 0.15, 1.02, r), 0, 1.15, 0));
    add(at(cyl(0.25, 0.3, 0.3, '#c8ccd4', { metal: 0.8 }), 1.85, 1.3, 0, 0, 0, Math.PI / 2));
    const prop = new THREE.Group(); prop.add(at(box(0.06, 1.8, 0.14, '#2a2a2a'), 0, 0, 0)); prop.position.set(2.05, 1.3, 0); g.add(prop); parts.push(prop);
    for (const s of [-1, 1]) { add(at(cyl(0.03, 0.03, 0.9, '#8a8a94'), 0.3, 0.6, s * 0.6, s * 0.4, 0, 0)); add(at(cyl(0.25, 0.25, 0.15, '#1a1a1e'), 0.3, 0.25, s * 0.8, Math.PI / 2)); }
    add(at(cyl(0.18, 0.18, 0.12, '#1a1a1e'), 1.5, 0.2, 0, Math.PI / 2));
    g.userData.parts = parts; g.userData.prop = prop;
    g.eaten = (f) => { const n = parts.length; parts.forEach((p, k) => { const order = (k * 7) % n; p.visible = order >= Math.floor(clamp(f) * n); }); };
    return g;
  }
  function plate() { const g = new THREE.Group(); g.add(cyl(0.5, 0.42, 0.06, '#ffffff', { rough: 0.3 })); g.add(at(cyl(0.38, 0.38, 0.065, '#f0f0f4'), 0, 0.005, 0)); return g; }
  function cutlery() { const g = new THREE.Group(); g.add(at(box(0.05, 0.02, 0.6, '#c8ccd4', { metal: 0.9, rough: 0.2 }), -0.65, 0, 0)); g.add(at(box(0.07, 0.02, 0.6, '#c8ccd4', { metal: 0.9, rough: 0.2 }), 0.65, 0, 0)); return g; }
  function table(cloth = '#ffffff') { const g = new THREE.Group(); g.add(at(cyl(1.3, 1.3, 0.08, cloth, { rough: 0.8 }), 0, 1.55, 0)); g.add(at(cyl(1.32, 1.32, 0.3, cloth, { rough: 0.8 }), 0, 1.42, 0)); g.add(at(cyl(0.1, 0.1, 1.4, '#5a3a24'), 0, 0.7, 0)); g.add(at(cyl(0.6, 0.6, 0.06, '#5a3a24'), 0, 0.03, 0)); return g; }
  function bits(s, n, color = '#c8ccd4') { const out = []; for (let k = 0; k < n; k++) { const m = box(0.08 + (k % 3) * 0.04, 0.04, 0.06 + (k % 2) * 0.05, k % 4 === 0 ? RED : color, { metal: 0.85, rough: 0.25 }); s.add(m); out.push(m); } return out; }
  const michel = (s) => { const p = WD.person(MICH); WD.hair(p, '#1a1a1a', 'none'); s.add(p.root); const nap = box(0.5, 0.4, 0.02, '#ffffff'); p.g.add(at(nap, 0, 1.6, 0.43, 0.1)); return p; };

  // ---------- AIRFIELD: dinner with a plane ----------
  function field() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 }); WD.clouds(s, { y: 24, z: -40 });
    WD.ground(s, '#7ac85a', 200, 30, 'noise');
    const hang = new THREE.Group(); hang.add(at(box(14, 6, 8, '#c8ccd4', { metal: 0.5, rough: 0.4 }), 0, 3, 0)); hang.add(at(cyl(7, 7, 8, '#a8acb4', { seg: 32, metal: 0.5 }), 0, 6, 0, Math.PI / 2, 0, 0, [1, 1, 0.3])); hang.add(at(box(9, 5, 0.1, '#2a2a34'), 0, 2.5, 4.02)); at(hang, -2, 0, -14); s.add(hang);
    const pl = cessna(); at(pl, -2.8, 0, -1.6, 0, 0.45); pl.scale.setScalar(1.3); s.add(pl);
    const tb = table(); at(tb, 0.9, 0, 1.6); s.add(tb);
    const pt = plate(); at(pt, 0.9, 1.62, 1.3); s.add(pt); const ct = cutlery(); at(ct, 0.9, 1.6, 1.3); s.add(ct);
    const chunk = bits(s, 10);
    const m = michel(s);
    const fork = new THREE.Group(); fork.add(at(box(0.05, 0.6, 0.05, '#c8ccd4', { metal: 0.9 }), 0, 0, 0)); for (let k = -1; k <= 1; k++) fork.add(at(box(0.02, 0.22, 0.02, '#c8ccd4', { metal: 0.9 }), k * 0.04, 0.38, 0)); s.add(fork);
    const yr = WD.textPlane(['1978'], 2.4, 1.1, { bg: '#ffd23f', fg: RED, font: 'bold 220px DejaVu Sans', border: RED, w: 600, h: 280 }); s.add(yr);
    const yr2 = WD.textPlane(['1980'], 2.4, 1.1, { bg: '#2aa05a', fg: '#ffffff', font: 'bold 220px DejaVu Sans', border: '#ffffff', w: 600, h: 280 }); s.add(yr2);
    const gone = sign('GONE!', 3.2, 1.2, RED, '#ffffff', 'bold 200px DejaVu Sans', '#ffffff', 900, 330); s.add(gone);
    s.userData.update.push((t, sh) => {
      const late = t > 48;
      pl.eaten(late ? clamp((t - 48.2) / 2.8) : (t < 2.6 ? 0 : 0.05));
      pl.userData.prop.rotation.x = t * (late ? 0 : 20);
      at(m.root, 0.9, 0.62, 0.4, 0, 0); m.legs.forEach((l) => (l.rotation.x = -1.4));
      const chew = Math.sin(t * 11) > 0;
      m.pose({ mood: late && t > 50.6 ? 'laugh' : (chew ? 'happy' : 'smug'), armL: [70, 10, 60], armR: [100 + 20 * Math.max(0, Math.sin(t * 5)), 10, 70], look: [0, 0], talk: true }, t);
      const h = m.handPos(1); fork.position.set(h.x, h.y + 0.3, h.z + 0.1); fork.rotation.set(0.6, 0, 0);
      chunk.forEach((b, k) => at(b, 0.7 + (k % 5) * 0.1, 1.67, 1.2 + Math.floor(k / 5) * 0.15, 0, k, 0));
      yr.visible = t > 2.8 && t < 7.4; at(yr, 2.6, 5.2, 0, 0, -0.2, -0.08); yr.scale.setScalar(ease(t, 2.8, 0.3));
      yr2.visible = t > 49.8; at(yr2, 2.6, 5.2, 0, 0, -0.2, -0.08); yr2.scale.setScalar(ease(t, 49.8, 0.3));
      gone.visible = t > 51.0; at(gone, -2.4, 4.2, 0.4, 0, 0.2, 0.08); gone.scale.setScalar(ease(t, 51.0, 0.25));
    });
    return s;
  }
  S.field = field();

  // ---------- STAGE: Monsieur Mangetout performs ----------
  function stage() {
    const s = WD.makeScene('indoorNight', { bg: '#140a14' });
    WD.room(s, { w: 18, d: 14, h: 8, wall: '#3a0a2a', motif: '#5a1a3a', floor: '#6a3a2a', kind: 'stripe', wains: '#2a0a1a' });
    s.add(at(box(12, 0.8, 6, '#8a5a34'), 0, 0.4, -3));
    for (const x of [-5.6, 5.6]) s.add(at(box(1.2, 7.5, 0.4, '#c81a2a', { rough: 0.9 }), x, 3.75, -5.6));
    s.add(at(box(12.4, 1.0, 0.4, '#c81a2a', { rough: 0.9 }), 0, 7.4, -5.6));
    const nm = WD.textPlane(['MONSIEUR', 'MANGETOUT'], 6.0, 2.0, { bg: '#ffd23f', fg: '#c81a2a', font: 'bold 150px DejaVu Sans', border: '#c81a2a', w: 1024, h: 340 }); s.add(nm);
    const sub = sign('= MISTER EATS EVERYTHING', 6.6, 0.7, '#1a1a2a', '#ffffff', 'bold 90px DejaVu Sans', '#ffd23f', 1400, 150); s.add(sub);
    const m = michel(s);
    const tb = table('#ff6aa8'); at(tb, 0, 0.8, -1.6); s.add(tb); const pt = plate(); at(pt, 0, 2.42, -1.2); s.add(pt);
    // the menu: glass pane, metal bolt, rubber tyre
    const glass = box(0.5, 0.5, 0.04, '#bfe6ff', { metal: 0.2, rough: 0.05 }); glass.material.transparent = true; glass.material.opacity = 0.55; s.add(glass);
    const bolt = new THREE.Group(); bolt.add(cyl(0.06, 0.06, 0.6, '#c8ccd4', { metal: 0.9, rough: 0.2 })); bolt.add(at(cyl(0.14, 0.14, 0.1, '#c8ccd4', { metal: 0.9, rough: 0.2, seg: 6 }), 0, 0.3, 0)); s.add(bolt);
    const tyre = mesh(new THREE.TorusGeometry(0.28, 0.11, 12, 24), mat('#1a1a1e', { rough: 0.9 })); s.add(tyre);
    // the record: bikes, carts, TVs, coffin
    function bike() { const g = new THREE.Group(); for (const x of [-0.55, 0.55]) g.add(at(mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 24), mat('#1a1a1e')), x, 0.4, 0)); g.add(at(box(1.0, 0.06, 0.06, RED, { metal: 0.6 }), 0, 0.65, 0)); g.add(at(box(0.06, 0.5, 0.06, RED, { metal: 0.6 }), 0.3, 0.55, 0, 0, 0, -0.4)); g.add(at(box(0.3, 0.05, 0.12, '#1a1a1e'), -0.15, 0.95, 0)); return g; }
    function cart() { const g = new THREE.Group(); g.add(at(box(0.9, 0.55, 0.6, '#c8ccd4', { metal: 0.8, rough: 0.3 }), 0, 0.75, 0)); for (const [x, z] of [[-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]]) g.add(at(sph(0.08, '#1a1a1e'), x, 0.1, z)); g.add(at(cyl(0.025, 0.025, 0.6, '#c8ccd4', { metal: 0.8 }), 0.2, 0.42, 0)); return g; }
    function tv() { const g = new THREE.Group(); g.add(at(box(0.9, 0.7, 0.6, '#6a4a2a'), 0, 0.5, 0)); g.add(at(box(0.6, 0.45, 0.02, '#3a6aa0', { emissive: '#3a8ad0', ei: 0.8 }), -0.08, 0.52, 0.31)); return g; }
    function coffin() { const g = new THREE.Group(); g.add(at(box(0.8, 0.4, 2.0, '#5a2a10', { rough: 0.5 }), 0, 0.25, 0)); g.add(at(box(0.08, 0.02, 0.5, BRASS, { metal: 0.9 }), 0, 0.46, 0.2)); g.add(at(box(0.3, 0.02, 0.08, BRASS, { metal: 0.9 }), 0, 0.46, 0.3)); return g; }
    const items = [[bike, '18', 26.4], [cart, '15', 27.3], [tv, '7', 28.4], [coffin, '1', 29.7]].map(([fn, n, t0], i) => { const g = fn(); s.add(g); const lb = sign('× ' + n, 1.1, 0.55, '#ffd23f', '#1a1a2a', 'bold 150px DejaVu Sans', '#1a1a2a', 500, 250); s.add(lb); return { g, lb, t0, i }; });
    const aud = WD.crowd(s, 12, { x0: -6, x1: 6, z0: 3.2, z1: 5.5, seed: 21, scale: 0.9 });
    const spot = new THREE.SpotLight('#fff4d0', 80, 20, 0.45, 0.5, 1.2); spot.position.set(0, 7.5, 3); spot.target.position.set(0, 1, -2); s.add(spot); s.add(spot.target);
    WD.pointLamp(s, 0, 4, 4, '#ffb070', 8, 12, false);
    s.userData.update.push((t, sh) => {
      at(m.root, 0, 0.8, -2.6); const show = t > 20.7;
      const chew = Math.sin(t * 11) > 0;
      m.pose({ mood: t > 12 && t < 13.9 ? (chew ? 'laugh' : 'happy') : (show ? 'laugh' : 'happy'), armL: show ? [150, 30, 20] : [70, 10, 50], armR: t > 12 && t < 14 ? [120, 10, 80] : (show ? [150, 30, 20] : [70, 10, 50]), look: [0, 0], talk: true, bob: show ? 6 : 0 }, t);
      const h = m.handPos(1);
      glass.visible = t > 12.1 && t < 12.7; bolt.visible = t > 12.6 && t < 13.3; tyre.visible = t > 13.2 && t < 14.0;
      [glass, bolt, tyre].forEach((o) => o.position.set(h.x, h.y + 0.25, h.z + 0.15)); glass.rotation.set(0, 0, 0.3); bolt.rotation.set(0, 0, 0.6); tyre.rotation.set(0, 0, 0);
      nm.visible = t > 20.9; at(nm, 0, 5.9, -5.2); nm.scale.setScalar(ease(t, 20.9, 0.3));
      sub.visible = t > 23.3 && t < 25.2; at(sub, 0, 4.4, -5.0); sub.scale.setScalar(ease(t, 23.3, 0.25));
      items.forEach(({ g, lb, t0, i }) => { const on = t > t0 - 0.1 && t < 30.8; g.visible = lb.visible = on; const x = -3.0 + i * 2.0; at(g, x, 0.8, 0.2, 0, 0.5, 0); g.scale.setScalar(ease(t, t0 - 0.1, 0.25) * (i === 3 ? 1.0 : 1.15)); at(lb, x, 2.9, 0.4); lb.scale.setScalar(ease(t, t0, 0.2)); });
      aud.forEach((p, k) => { at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.PI); const wow = t > 12 && t < 14 || t > 21; p.pose({ mood: wow ? (k % 3 ? 'shock' : 'laugh') : 'happy', armL: wow ? [150, 30, 30] : [40, 10, 30], armR: wow ? [150, 30, 30] : [40, 10, 30], look: [0, 6], bob: wow ? 8 : 0 }, t + k); });
    });
    return s;
  }
  S.stage = stage();

  // ---------- CLINIC: the x-ray ----------
  function clinic() {
    const s = WD.makeScene('indoor', { bg: '#e8f4f8' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#c8e8f0', motif: '#b8dce8', floor: '#d8e0e8', kind: 'stripe', wains: '#2a8aa0' });
    const dt = WD.dynTex(900, 1100); const xr = mesh(new THREE.PlaneGeometry(3.6, 4.4), WD.screenMat(dt, 0.6), { cast: false }); at(xr, -1.4, 3.3, -4.85); s.add(xr);
    s.add(at(box(3.9, 4.7, 0.08, '#e8e8f0'), -1.4, 3.3, -4.92));
    const doc = WD.person(DOC); WD.hair(doc, '#8a8a8a', 'none'); s.add(doc.root);
    const m = michel(s);
    const board = new THREE.Group(); board.add(box(0.45, 0.6, 0.03, '#8a5a34')); board.add(at(box(0.38, 0.5, 0.032, '#ffffff'), 0, -0.02, 0)); s.add(board);
    WD.pointLamp(s, 0, 5.6, 1, '#ffffff', 14, 14, false);
    s.userData.update.push((t) => {
      const thick = clamp((t - 16.6) / 1.0), acid = t > 18.6;
      dt.draw((x, w, h) => {
        x.fillStyle = '#0a1420'; x.fillRect(0, 0, w, h); x.strokeStyle = '#bfe6ff'; x.lineWidth = 10; x.globalAlpha = 0.8;
        x.beginPath(); x.ellipse(w / 2, 260, 230, 200, 0, 0, 7); x.stroke(); for (let k = 0; k < 6; k++) { x.beginPath(); x.ellipse(w / 2, 520 + k * 60, 300, 26, 0, 0, Math.PI); x.stroke(); }
        x.globalAlpha = 1; const lw = 18 + thick * 30; x.lineWidth = lw; x.strokeStyle = '#ff8ab0'; x.beginPath(); x.ellipse(w / 2 + 40, 800, 190, 150, 0.3, 0, 7); x.stroke();
        x.fillStyle = acid ? '#7aff3a' : '#3a5a2a'; x.beginPath(); x.ellipse(w / 2 + 40, 830, 150 - lw / 2, 100, 0.3, 0, Math.PI); x.fill();
        x.fillStyle = '#ffd23f'; x.font = 'bold 70px DejaVu Sans'; x.textAlign = 'center'; if (thick > 0.5) x.fillText('2× THICK', w / 2, 1040); if (acid) { x.fillStyle = '#7aff3a'; x.fillText('ACID: STRONG', w / 2, 110); } x.textAlign = 'left';
      }, Math.floor(thick * 10) + '' + acid);
      at(doc.root, 1.6, 0, -2.6, 0, -0.6); doc.pose({ mood: t > 16.6 ? 'shock' : 'neutral', armL: [70, 20, 80], armR: [120, -10, 10], look: [-35, 0], talk: true }, t);
      const h = doc.handPos(0); board.position.set(h.x, h.y + 0.2, h.z + 0.12); board.rotation.set(-0.3, -0.6, 0);
      at(m.root, 3.4, 0, -0.4, 0, -0.9); m.pose({ mood: 'smug', armL: [40, 10, 20], armR: [40, 10, 20], look: [-20, 0] }, t);
    });
    return s;
  }
  S.clinic = clinic();

  // ---------- WORKSHOP: cutting the plane, a kilo a day ----------
  function workshop() {
    const s = WD.makeScene('indoor', { bg: '#e8e0d0' });
    WD.room(s, { w: 16, d: 12, h: 7, wall: '#8a9aaa', motif: '#7a8a9a', floor: '#6a6a74', kind: 'stripe', wains: '#3a4a5a' });
    const pl = cessna(); at(pl, -3.4, 0, -2.6, 0, 0.4); pl.scale.setScalar(1.2); s.add(pl);
    const saw = new THREE.Group(); saw.add(at(cyl(0.6, 0.6, 0.05, '#c8ccd4', { metal: 0.9, rough: 0.2 }), 0, 0, 0, Math.PI / 2)); saw.add(at(box(0.5, 0.4, 0.3, '#ffd23f'), 0, 0.3, -0.2)); s.add(saw);
    const sparks = []; for (let k = 0; k < 40; k++) { const m = sph(0.035, '#ffd060', { emissive: '#ffb020', ei: 5, seg: 6 }); s.add(m); sparks.push(m); }
    const pileB = bits(s, 70);
    const tb = table('#ffffff'); at(tb, 2.6, 0, 0.6); s.add(tb); const pt = plate(); at(pt, 2.6, 1.62, 1.0); s.add(pt);
    const onPlate = bits(s, 14);
    const oil = new THREE.Group(); oil.add(cyl(0.16, 0.16, 0.55, '#e8c040', { rough: 0.2 })); oil.add(at(cyl(0.06, 0.06, 0.15, '#e8c040'), 0, 0.35, 0)); const ol = sign('OIL', 0.3, 0.16, '#ffffff', '#1a1a2a', 'bold 140px DejaVu Sans', '#ffffff', 400, 200); ol.position.z = 0.165; oil.add(ol); at(oil, 3.4, 1.9, 0.4); s.add(oil);
    const water = cyl(0.13, 0.11, 0.36, '#bfe6ff', { rough: 0.05 }); water.material.transparent = true; water.material.opacity = 0.6; at(water, 1.8, 1.8, 0.5); s.add(water);
    const kg = WD.dynTex(600, 400); const kgm = mesh(new THREE.PlaneGeometry(2.2, 1.45), WD.screenMat(kg, 0.6), { cast: false }); s.add(kgm);
    const m = michel(s);
    const fruit = new THREE.Group(); for (let k = 0; k < 3; k++) { const b = mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 16, 2.2), mat('#ffe040')); at(b, k * 0.08, 0, k * 0.05, 0, 0, 2.5); fruit.add(b); } for (let k = 0; k < 2; k++) fruit.add(at(sph(0.13, '#ffffff', { seg: 16 }), 0.6 + k * 0.28, -0.05, 0.2, 0, 0, 0, [1, 1.3, 1])); s.add(fruit);
    const no = sign('✗', 1.0, 1.0, RED, '#ffffff', 'bold 300px DejaVu Sans', '#ffffff', 300, 300); s.add(no);
    WD.pointLamp(s, 0, 6.4, 1, '#fff0d0', 16, 16, false);
    s.userData.update.push((t) => {
      const cut = t > 36.1 && t < 38.2;
      pl.eaten(clamp((t - 36.6) / 1.6) * 0.5 + 0.05);
      at(saw, -1.6, 2.0, -1.6, 0, 0.4, 0); saw.children[0].rotation.y = t * 30; saw.visible = t < 38.8;
      sparks.forEach((sp, k) => { const u = (t * 2 + k * 0.025) % 1; sp.visible = cut; at(sp, -1.6 + u * (Math.sin(k * 3.7) * 1.6), 2.0 + Math.sin(u * Math.PI) * 0.9 - u * 1.2, -1.6 + u * (1 + Math.cos(k * 2.1))); });
      pileB.forEach((b, k) => { const a = k * 2.4, r = Math.sqrt(k / 70) * 1.3; b.visible = t > 36.6; at(b, -0.6 + Math.cos(a) * r, 0.05 + (1 - r / 1.3) * 0.3 * clamp((t - 36.6) / 1.4), -0.4 + Math.sin(a) * r, k, k * 2, 0); });
      const eat = t > 38.2; onPlate.forEach((b, k) => { b.visible = eat && k >= Math.floor(clamp((t - 39.0) / 4) * 14); at(b, 2.4 + (k % 5) * 0.1, 1.68, 0.9 + Math.floor(k / 5) * 0.12, 0, k, 0); });
      const day = Math.max(1, Math.floor((t - 38.2) * 1.5));
      kgm.visible = t > 38.4 && t < 43.8; at(kgm, 2.6, 4.4, -0.8);
      kg.draw((x, w, h) => { x.fillStyle = '#1a1a2a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 80px DejaVu Sans'; x.fillText('DAY ' + day, w / 2, 130); x.fillStyle = '#ffd23f'; x.font = 'bold 140px DejaVu Sans'; x.fillText('1 kg', w / 2, 310); x.textAlign = 'left'; }, day);
      at(m.root, 2.6, 0.62, 2.0, 0, Math.PI); m.legs.forEach((l) => (l.rotation.x = -1.4));
      const sick = t > 45.3 && t < 47.9; const chew = Math.sin(t * 11) > 0;
      m.pose({ mood: sick ? 'sad' : (eat ? (chew ? 'happy' : 'smug') : 'shock'), armL: [70, 10, 60], armR: eat && !sick ? [100 + 20 * Math.max(0, Math.sin(t * 5)), 10, 70] : [70, 10, 60], look: [0, sick ? -10 : 0], talk: true }, t);
      fruit.visible = no.visible = t > 44.4 && t < 47.9; at(fruit, 2.2, 1.75, 1.0); at(no, 3.6, 4.5, 1.2, 0, Math.PI); no.scale.setScalar(ease(t, 45.9, 0.2));
      oil.visible = water.visible = t > 40.8;
    });
    return s;
  }
  S.workshop = workshop();

  // ---------- RECORD: the brass plaque ----------
  function record() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 });
    s.add(at(cyl(9, 9, 0.4, '#5a2a6a', { seg: 64 }), 0, -0.2, 0));
    WD.mountains(s, { z: -70, h: 20, color: '#7a4a8a', snow: '#ffc0d0' });
    const host = WD.person(HOST); WD.hair(host, '#1a1a1a', 'none'); s.add(host.root);
    const m = michel(s);
    const plq = new THREE.Group(); const pdt = WD.dynTex(800, 560); const face = mesh(new THREE.BoxGeometry(1.6, 1.12, 0.06), [mat(BRASS, { metal: 0.9, rough: 0.25 }), mat(BRASS, { metal: 0.9, rough: 0.25 }), mat(BRASS, { metal: 0.9, rough: 0.25 }), mat(BRASS, { metal: 0.9, rough: 0.25 }), new THREE.MeshStandardMaterial({ map: pdt.tex, metalness: 0.7, roughness: 0.3, transparent: true }), mat(BRASS, { metal: 0.9 })]); plq.add(face); s.add(plq);
    const big = WD.textPlane(['WORLD RECORD', 'STRANGEST DIET'], 5.6, 1.8, { bg: '#ffd23f', fg: '#5a2a08', font: 'bold 120px DejaVu Sans', border: '#5a2a08', w: 1100, h: 360 }); s.add(big);
    const conf = WD.confetti(s, { n: 300, cx: 0, cy: 0.5, cz: 0, w: 12, h: 6, d: 6 });
    const sp = []; for (let k = 0; k < 20; k++) { const q = sph(0.06, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(q); sp.push(q); }
    WD.pointLamp(s, 0, 7, 7, '#ffe8c0', 40, 25, false); WD.pointLamp(s, -6, 3, 3, '#ff6ac8', 20, 14, false);
    s.userData.update.push((t, sh) => {
      const bites = t < 59.3 ? 0 : Math.min(3, 1 + Math.floor((t - 59.3) / 0.35));
      pdt.draw((x, w, h) => { x.fillStyle = '#e8b848'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a10'; x.lineWidth = 16; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#5a3a08'; x.textAlign = 'center'; x.font = 'bold 76px DejaVu Serif'; x.fillText('MICHEL LOTITO', w / 2, 170); x.font = 'bold 56px DejaVu Serif'; x.fillText('Strangest Diet', w / 2, 290); x.fillText('in History', w / 2, 370);
        x.globalCompositeOperation = 'destination-out'; for (let b = 0; b < bites; b++) { for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(w - 60 - b * 140, 40 + k * 60, 70, 0, 7); x.fill(); } } x.globalCompositeOperation = 'source-over'; x.textAlign = 'left'; }, bites);
      at(host.root, -2.2, 0, 0.6, 0, 0.5); host.pose({ mood: 'happy', armL: [60, 10, 40], armR: t < 56.5 ? [90, 10, 20] : [40, 10, 30], look: [20, 0], talk: t < 57 }, t);
      at(m.root, 1.4, 0, 0.8, 0, -0.4);
      const bite = t > 59.0; const chew = Math.sin(t * 12) > 0;
      m.pose({ mood: bite ? (chew ? 'laugh' : 'happy') : (t > 56.3 ? 'happy' : 'smug'), armL: [60, 10, 40], armR: t > 55.4 ? (bite ? [120, 10, 110] : [90, 10, 40]) : [60, 10, 40], look: [t > 57.6 && !bite ? 10 : -20, bite ? 0 : 6], talk: true }, t);
      const hh = t < 55.4 ? host.handPos(1) : m.handPos(1);
      plq.position.set(hh.x, hh.y + 0.45, hh.z + 0.25); plq.rotation.set(0, t < 55.4 ? 0.5 : -0.4, 0);
      if (bite) { const head = new THREE.Vector3(); m.root.getWorldPosition(head); plq.position.set(head.x - 0.15, 2.55, head.z + 0.75); }
      big.visible = t > 52.0 && t < 57; at(big, 0, 6.0, -0.5); big.scale.setScalar(ease(t, 52.0, 0.3));
      conf.visible = t > 52.5; if (conf.visible) conf.userData.update(t);
      sp.forEach((q, k) => { const a = k * 0.6 + t * 1.2; q.position.set(plq.position.x + Math.cos(a) * 1.0, plq.position.y + Math.sin(a * 1.3) * 0.7, plq.position.z + 0.2); q.visible = t > 55.4 && t < 59; });
    });
    return s;
  }
  S.record = record();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// field: Michel seated at (0,*,3.4) facing -z toward table & plane.
export const SHOTS = [
  { s: 'field', t: 0.0, from: P([3.0, 3.8, 10.5], [-0.8, 2.4, 0], 46), to: P([2.4, 3.6, 9.0], [-0.8, 2.4, 0], 44) },
  { s: 'field', t: 2.6, from: P([1.8, 3.3, 4.6], [0.9, 2.8, 0.4], 40), to: P([1.6, 3.25, 4.0], [0.9, 2.8, 0.4], 38) },
  { s: 'field', t: 5.4, from: P([-2, 4.6, 11], [-1.0, 2.2, -1], 46), to: P([-1.5, 4.2, 9.5], [-1.0, 2.2, -1], 44) },
  { s: 'stage', t: 7.4, from: P([0, 4.0, 7], [0, 3.2, -2.6], 46), to: P([0, 3.8, 5.5], [0, 3.2, -2.6], 44) },
  { s: 'stage', t: 12.0, from: P([0.8, 3.7, 1.4], [0, 3.4, -2.6], 42), to: P([0.6, 3.6, 0.8], [0, 3.4, -2.6], 38) },
  { s: 'clinic', t: 14.0, from: P([2.6, 3.6, 5.2], [-0.4, 3.0, -2.6], 46), to: P([2.0, 3.4, 4.4], [-0.4, 3.0, -2.6], 44) },
  { s: 'clinic', t: 16.0, from: P([-1.4, 3.3, 0.6], [-1.4, 3.3, -4.85], 46), to: P([-1.4, 3.3, -0.2], [-1.4, 3.3, -4.85], 44) },
  { s: 'clinic', t: 19.4, from: P([1.2, 3.1, 2.8], [3.4, 2.7, -0.4], 40), to: P([1.4, 3.05, 2.3], [3.4, 2.7, -0.4], 36) },
  { s: 'stage', t: 20.7, from: P([0, 4.8, 9], [0, 4.2, -3], 48), to: P([0, 4.6, 7.5], [0, 4.2, -3], 46) },
  { s: 'stage', t: 25.3, from: P([0, 3.8, 14], [0, 2.0, 0], 50), to: P([0, 3.6, 12.5], [0, 2.0, 0], 48) },
  { s: 'field', t: 30.8, from: P([-2, 4.6, 11], [-1.5, 2.2, -1], 46), to: P([-2, 3.8, 8], [-2.0, 2.0, -1.4], 42) },
  { s: 'field', t: 33.0, from: P([2.4, 2.6, 4.4], [-2.6, 1.7, -1.4], 44), to: P([2.0, 2.5, 3.8], [-2.6, 1.7, -1.4], 42) },
  // You see (turn)
  { s: 'field', t: 34.2, from: P([1.8, 3.3, 4.6], [0.9, 2.8, 0.4], 40), to: P([1.6, 3.25, 4.0], [0.9, 2.8, 0.4], 38) },
  { s: 'workshop', t: 36.1, from: P([1.4, 4.2, 6.5], [-1.6, 2.0, -1.6], 46), to: P([0.8, 3.8, 5.4], [-1.6, 2.0, -1.6], 44) },
  { s: 'workshop', t: 38.2, from: P([1.2, 3.5, -1.0], [2.6, 2.8, 2.0], 42), to: P([1.4, 3.4, -0.6], [2.6, 2.8, 2.0], 40) },
  { s: 'workshop', t: 40.8, from: P([4.4, 3.4, -0.6], [2.6, 2.3, 1.2], 44), to: P([4.1, 3.3, -0.2], [2.6, 2.3, 1.2], 42) },
  { s: 'workshop', t: 43.9, from: P([1.0, 3.8, -1.8], [2.5, 2.7, 1.4], 46), to: P([1.2, 3.7, -1.4], [2.5, 2.7, 1.4], 44) },
  { s: 'field', t: 48.1, from: P([0, 4.6, 12], [-0.6, 2.4, -0.6], 46), to: P([0, 4.4, 10.5], [-0.6, 2.4, -0.6], 44) },
  { s: 'record', t: 51.9, from: P([0, 4.6, 11], [0, 4.0, 0], 46), to: P([0, 4.2, 9.5], [0, 3.6, 0], 44) },
  { s: 'record', t: 55.2, from: P([-0.4, 3.4, 5.6], [0.4, 2.9, 0.8], 42), to: P([-0.2, 3.3, 4.8], [0.4, 2.9, 0.8], 40) },
  // payoff: he ate the plaque
  { s: 'record', t: 58.8, from: P([0.4, 3.0, 4.4], [1.2, 2.7, 0.8], 40), to: P([0.6, 2.95, 3.6], [1.2, 2.7, 0.8], 36) },
];
