// Taxis of the Marne (September 1914): Paris taxis drive soldiers to the front, meters running.  3D scenes.
export const DUR = 59.7;

const DRV = { coat: '#7a4a2a', hat: 'flatcap', hatColor: '#3a2a24', mustache: '#2a1a14', pants: '#2a2a34', buttons: '#f2c14e' };
const SOLD = { coat: '#3a50a8', pants: '#d0303c', hat: 'postal', hatColor: '#d0303c', mustache: '#4a3020', buttons: '#f2c14e' };
const SOLD2 = { ...SOLD, mustache: null, skin: '#f0c8a0' };
const GENT = { coat: '#2a2a34', hat: 'tophat', hatColor: '#1a1a22', tie: '#c8323c', pants: '#2a2a34', mustache: '#5a3a2a' };
const LADY = { coat: '#c85a9a', hat: 'bowler', hatColor: '#f2c14e', pants: '#c85a9a', buttons: '#ffffff', skin: '#f6d8c0' };
const COP = { coat: '#1a2a5a', hat: 'postal', hatColor: '#1a2a5a', mustache: '#3a2a1a', buttons: '#e8e8e8', pants: '#1a2a5a' };
const GAL = { coat: '#2a3a6a', hat: 'postal', hatColor: '#d0303c', mustache: '#ecebe4', glasses: true, buttons: '#f2c14e', pants: '#d0303c' };
const AIDE = { coat: '#3a50a8', hat: 'postal', hatColor: '#d0303c', pants: '#d0303c', skin: '#f0c8a0', buttons: '#f2c14e' };
const GER = { coat: '#7d8068', pants: '#5d604c', hat: 'hardhat', hatColor: '#1e1e1e', mustache: '#3a2a1a', buttons: '#c0c0b0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, ease, lerp, clamp } = WD;
  const S = {};
  const deg = Math.PI / 180;

  // ---------- reusable props ----------
  function meterTex() {
    const c = document.createElement('canvas'); c.width = 320; c.height = 200;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; let last = '';
    tex.set = (txt, sub, col = '#ffd23a') => {
      const key = txt + sub + col; if (key === last) return; last = key;
      const g = c.getContext('2d');
      g.fillStyle = '#121418'; g.fillRect(0, 0, 320, 200);
      g.strokeStyle = '#c8a040'; g.lineWidth = 12; g.strokeRect(6, 6, 308, 188);
      g.fillStyle = col; g.font = 'bold 84px DejaVu Sans Mono'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(txt, 160, 88);
      g.fillStyle = '#f4ead2'; g.font = 'bold 34px DejaVu Sans'; g.fillText(sub, 160, 160);
      tex.needsUpdate = true;
    };
    tex.set('0.75', 'FRANCS'); return tex;
  }
  function meter() {
    const g = new THREE.Group();
    g.add(at(box(0.62, 0.5, 0.36, '#c8a040', { metal: 0.6, rough: 0.3 }), 0, 0, 0));
    const tex = meterTex();
    const face = mesh(new THREE.PlaneGeometry(0.5, 0.31), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), { cast: false });
    face.position.set(0, 0.02, 0.185); g.add(face);
    const arm = new THREE.Group(); arm.position.set(0.31, 0.15, 0.1); g.add(arm);
    arm.add(at(box(0.05, 0.5, 0.05, '#2a2a2a'), 0, 0.25, 0));
    arm.add(at(box(0.32, 0.2, 0.03, '#d0303c'), 0.17, 0.42, 0));
    const lbl = WD.textPlane('TAXI', 0.3, 0.17, { bg: '#d0303c', fg: '#fff4d8', font: 'bold 80px DejaVu Sans', border: null, w: 256, h: 140 });
    at(lbl, 0.17, 0.42, 0.02); arm.add(lbl);
    g.userData = { tex, arm };
    return g;
  }
  // Paris taxi, 1910s style: red body, black cab, open driver seat. Points +x.
  function taxi(color = '#d0303c', opts = {}) {
    const g = new THREE.Group();
    const red = mat(color, { rough: 0.35 }), blk = mat('#1a1a20', { rough: 0.4 }), brass = mat('#d8a840', { metal: 0.7, rough: 0.25 });
    g.add(at(mesh(new THREE.BoxGeometry(4.4, 0.25, 1.9), blk), 0, 0.85, 0));          // chassis
    g.add(at(mesh(new THREE.BoxGeometry(2.6, 0.85, 1.9), red), -0.9, 1.4, 0));        // rear tub
    // cab: pillars + roof, open windows so heads show
    for (const x of [-2.15, -0.95, 0.35]) for (const z of [-0.9, 0.9]) g.add(at(mesh(new THREE.BoxGeometry(0.12, 1.25, 0.1), blk), x, 2.42, z));
    g.add(at(mesh(new THREE.BoxGeometry(2.75, 0.14, 2.05), blk), -0.9, 3.1, 0));
    g.add(at(mesh(new THREE.BoxGeometry(0.1, 1.25, 1.9), blk), -2.2, 2.42, 0));
    for (let k = 0; k < 6; k++) g.add(at(mesh(new THREE.BoxGeometry(0.06, 0.18, 1.9), brass), -2.1 + k * 0.48, 3.25, 0)); // roof rail
    g.add(at(mesh(new THREE.BoxGeometry(2.2, 0.06, 0.06), brass), -0.9, 3.34, 0.9));
    g.add(at(mesh(new THREE.BoxGeometry(2.2, 0.06, 0.06), brass), -0.9, 3.34, -0.9));
    g.add(at(mesh(new THREE.BoxGeometry(0.06, 0.95, 1.9), mat('#9ad0ff', { transparent: true, opacity: 0.25 })), 0.38, 2.4, 0)); // partition glass
    // driver bench + wheel
    g.add(at(mesh(new THREE.BoxGeometry(0.7, 0.3, 1.7), mat('#5a2a1a')), 0.75, 1.2, 0));
    g.add(at(mesh(new THREE.BoxGeometry(0.15, 0.7, 1.7), mat('#5a2a1a')), 0.45, 1.6, 0));
    const sw = mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 20), blk); at(sw, 1.35, 1.95, 0.35, 0, Math.PI / 2 - 0.4); g.add(sw);
    g.add(at(cyl(0.03, 0.03, 0.7, '#1a1a20'), 1.45, 1.65, 0.35, 0, 0, 0.5));
    // coal-scuttle hood + dash
    const hood = mesh(new THREE.CylinderGeometry(0.55, 0.85, 1.2, 4, 1), blk); hood.rotation.set(0, Math.PI / 4, Math.PI / 2); hood.scale.set(1, 1, 1.05); hood.position.set(1.85, 1.45, 0); g.add(hood);
    g.add(at(mesh(new THREE.BoxGeometry(0.1, 0.9, 1.9), red), 1.22, 1.45, 0));
    // mudguards
    for (const x of [-1.45, 1.45]) for (const z of [-1.0, 1.0]) g.add(at(mesh(new THREE.BoxGeometry(1.3, 0.06, 0.4), blk), x, 1.22, z));
    g.add(at(mesh(new THREE.BoxGeometry(1.2, 0.08, 0.35), blk), 0.0, 0.95, 1.05));  // running board
    g.add(at(mesh(new THREE.BoxGeometry(1.2, 0.08, 0.35), blk), 0.0, 0.95, -1.05));
    // lamps
    const lamps = [];
    for (const z of [-0.7, 0.7]) {
      g.add(at(cyl(0.17, 0.17, 0.26, '#d8a840', { metal: 0.7, rough: 0.25 }), 2.3, 1.55, z, 0, 0, Math.PI / 2));
      const l = sph(0.15, '#fff4c8', { emissive: '#ffe08a', ei: opts.lit ? 4 : 0.4, seg: 16 }); at(l, 2.42, 1.55, z, 0, 0, 0, [0.5, 1, 1]); g.add(l); lamps.push(l);
    }
    // wheels
    const wheels = [];
    for (const [x, z] of [[-1.45, -1.0], [-1.45, 1.0], [1.45, -1.0], [1.45, 1.0]]) {
      const w = new THREE.Group(); w.position.set(x, 0.62, z); g.add(w);
      w.add(at(mesh(new THREE.TorusGeometry(0.5, 0.11, 10, 28), mat('#1a1a1a', { rough: 0.8 })), 0, 0, 0));
      w.add(at(cyl(0.12, 0.12, 0.18, '#d8a840', { metal: 0.7 }), 0, 0, 0, Math.PI / 2));
      for (let k = 0; k < 6; k++) { const s = box(0.06, 0.84, 0.05, '#e8c070'); s.rotation.z = k * Math.PI / 6; w.add(s); }
      wheels.push(w);
    }
    // spare tyre + door stripe
    g.add(at(mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 24), mat('#1a1a1a')), -2.35, 1.7, 0, 0, Math.PI / 2));
    g.add(at(box(2.5, 0.08, 0.02, '#f2c14e'), -0.9, 1.65, 0.96));
    g.add(at(box(2.5, 0.08, 0.02, '#f2c14e'), -0.9, 1.65, -0.96));
    let mt = null;
    if (opts.meter) { mt = meter(); at(mt, 0.55, 2.15, 1.05); g.add(mt); }
    g.userData = { wheels, lamps, meter: mt };
    g.roll = (dist) => wheels.forEach((w) => (w.rotation.z = -dist / 0.6));
    return g;
  }
  // cheap seated passengers (heads + kepis) for crowd taxis
  function heads(g, n = 3, kepi = true, seed = 1) {
    for (let k = 0; k < n; k++) {
      const x = -1.9 + (k % 3) * 0.75, z = (k % 2 ? 0.35 : -0.35);
      g.add(at(sph(0.42, ['#fdf6ec', '#f0c8a0', '#f6dcc0'][(k + seed) % 3], { seg: 20 }), x, 2.3, z));
      for (const sx of [-0.13, 0.13]) g.add(at(sph(0.06, '#141018', { seg: 10 }), x + 0.36, 2.35, z + sx));
      if (kepi) g.add(at(cyl(0.36, 0.4, 0.28, '#d0303c'), x, 2.66, z));
    }
  }
  function seat(p, g, x, z, ry = Math.PI / 2) { at(p.root, x, 0.55, z, 0, ry); g.add(p.root); p.legs.forEach((l) => (l.rotation.x = -1.4)); }
  function rifle() { const r = new THREE.Group(); r.add(at(box(0.07, 1.6, 0.1, '#6a4020'), 0, 0, 0)); r.add(at(box(0.04, 0.5, 0.04, '#4a4a50', { metal: 0.6 }), 0, 1.0, 0)); return r; }
  function flag(h = 2.6) {
    const g = new THREE.Group(); g.add(at(cyl(0.04, 0.04, h, '#e8e0d0'), 0, h / 2, 0));
    const cl = ['#1a3aa8', '#ffffff', '#d0303c'];
    const strips = cl.map((c, k) => { const s = box(0.4, 0.8, 0.03, c); s.position.set(0.22 + k * 0.4, h - 0.45, 0); g.add(s); return s; });
    g.userData.wave = (t) => strips.forEach((s, k) => { s.position.z = Math.sin(t * 6 - k) * 0.08 * (k + 1) / 3; s.rotation.y = Math.sin(t * 6 - k) * 0.25; });
    return g;
  }
  function eiffel(sc, x, z, s = 1) {
    const g = new THREE.Group(); const m = mat('#9a5a36', { rough: 0.7 });
    const leg = (a, b, r) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A);
      const L = mesh(new THREE.BoxGeometry(r, d.length(), r), m); L.position.copy(A.clone().add(B).multiplyScalar(0.5));
      L.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(L);
    };
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { leg([sx * 7, 0, sz * 7], [sx * 3, 10, sz * 3], 1.4); leg([sx * 3, 10, sz * 3], [sx * 1.2, 20, sz * 1.2], 0.9); leg([sx * 1.2, 20, sz * 1.2], [sx * 0.3, 32, sz * 0.3], 0.6); }
    g.add(at(mesh(new THREE.BoxGeometry(8.5, 0.9, 8.5), m), 0, 10, 0));
    g.add(at(mesh(new THREE.BoxGeometry(3.4, 0.7, 3.4), m), 0, 20, 0));
    g.add(at(mesh(new THREE.BoxGeometry(1.2, 0.8, 1.2), m), 0, 32, 0));
    g.add(at(cyl(0.12, 0.2, 4, '#9a5a36'), 0, 34.5, 0));
    for (const r of [0, Math.PI / 2]) { const a = mesh(new THREE.TorusGeometry(4.2, 0.45, 8, 24, Math.PI), m); at(a, 0, 4.6, 0, 0, r); a.position.set(r ? 6.2 : 0, 4.6, r ? 0 : 6.2); g.add(a); const b = a.clone(); b.position.set(r ? -6.2 : 0, 4.6, r ? 0 : -6.2); g.add(b); }
    g.position.set(x, 0, z); g.scale.setScalar(s); sc.add(g); return g;
  }
  function facade(sc, x, z, w, h, col, night, seed = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); sc.add(g);
    g.add(at(box(w, h, 1.4, col, { map: WD.noiseTex(col, 2, 2, 0.08, seed) }), 0, h / 2, 0));
    const roof = mesh(new THREE.CylinderGeometry(0.01, 1.0, w, 3, 1), mat('#5a6a8a', { rough: 0.6 })); roof.rotation.set(0, 0, Math.PI / 2); roof.scale.set(1.4, 1, 1); roof.position.set(0, h + 0.5, -0.1); g.add(roof);
    g.add(at(box(w + 0.2, 0.18, 1.6, '#e8dcc0'), 0, h, 0));
    const cols = Math.max(2, Math.floor(w / 1.4)), rows = Math.max(2, Math.floor((h - 2.4) / 1.7));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const lit = night && ((r * 5 + c * 3 + seed) % 3 !== 0);
      const wc = lit ? '#ffd27a' : (night ? '#1a2440' : '#5a88b8');
      g.add(at(box(0.62, 1.0, 0.06, wc, { emissive: lit ? '#ffc060' : null, ei: 1.6 }), -w / 2 + (c + 0.5) * (w / cols), 3.0 + r * 1.7, 0.72));
      g.add(at(box(0.9, 0.08, 0.3, '#1e1e24'), -w / 2 + (c + 0.5) * (w / cols), 2.45 + r * 1.7, 0.82));
    }
    // shop front + striped awning
    const aw = ['#d0303c', '#2a8a5a', '#f2a02c', '#1a5ab8'][seed % 4];
    g.add(at(box(w * 0.8, 1.5, 0.06, night ? '#ffcf7a' : '#3a2a24', { emissive: night ? '#ffb050' : null, ei: 1.2 }), 0, 0.9, 0.72));
    for (let k = 0; k < 6; k++) g.add(at(box(w * 0.8 / 6, 0.08, 1.1, k % 2 ? '#fff4e0' : aw), -w * 0.4 + (k + 0.5) * w * 0.8 / 6, 2.0, 1.2, 0.35));
    return g;
  }
  function street(kind) {
    const night = kind === 'night', sunset = kind === 'sunset';
    const s = WD.makeScene(kind === 'day' ? 'day' : kind, { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#8a8478', 200, 60);
    s.add(at(box(80, 0.02, 9, '#6a6458', { map: WD.noiseTex('#6a6458', 30, 4, 0.25, 3) }), 0, 0.01, 0));   // cobbles
    for (const z of [-5.5, 5.5]) s.add(at(box(80, 0.25, 2.4, '#c8beb0'), 0, 0.12, z));
    const cols = ['#f0e0c0', '#f4d4b0', '#e8dcc8', '#f6e4c8', '#ecd0a8'];
    let x = -40, k = 0;
    while (x < 40) { const w = 6 + (k % 3); if (!(x > -9 && x < -1)) facade(s, x + w / 2, -8, w, 9 + (k % 2) * 2, cols[k % 5], night, k + 1); x += w + 0.2; k++; }
    eiffel(s, -6, -60, 1.25);
    for (const lx of [-14, -2, 10]) WD.lampPost(s, lx, -5.2, night);
    if (night) { WD.pointLamp(s, -2, 4.2, -4.6, '#ffc46a', 22, 14, false); WD.pointLamp(s, 10, 4.2, -4.6, '#ffc46a', 22, 14, false); }
    for (const tx of [-20, 16, 22]) { const tr = WD.tree(4.2, '#4a9a4a'); at(tr, tx, 0.2, -5.6); s.add(tr); }
    return s;
  }

  // ---------- STREET DAY: the hook ----------
  {
    const s = street('day'); S.st = s;
    const tx = taxi('#d0303c', { meter: true }); at(tx, 0, 0, 1.5); s.add(tx);
    const dr = WD.person(DRV); seat(dr, tx, 0.8, 0.05); dr.root.position.y = 0.45;
    const so = WD.person(SOLD); s.add(so.root);
    const rf = rifle(); s.add(rf);
    const t2 = taxi('#2a7ad0'); at(t2, -10, 0, 1.6); s.add(t2);
    const t3 = taxi('#d0303c'); at(t3, 11, 0, 1.8); s.add(t3);
    const pf = flag(); at(pf, 3.6, 0.25, -5.4); s.add(pf);
    s.userData.update.push((t) => {
      const mt = tx.userData.meter;
      const run = t > 3.1;
      mt.userData.arm.rotation.z = run ? -Math.PI / 2 - 0.1 : 0;
      mt.userData.tex.set((0.75 + Math.max(0, t - 3.1) * 0.35).toFixed(2), 'FRANCS');
      dr.pose({ armL: [60, 0, 40], armR: [60, 0, 40], mood: t < 3.4 ? 'happy' : 'smug', talk: t > 0.3 && t < 3.6, look: t < 1.9 ? [-20, 0] : [-50, -5] }, t);
      dr.legs.forEach((l) => (l.rotation.x = -1.4));
      // soldier walks to the cab and climbs in
      const u = clamp((t - 0.2) / 2.8);
      at(so.root, lerp(4.5, -1.6, u), 0, lerp(4.6, 3.0, u), 0, lerp(-1.5, -1.9, u));
      so.pose({ walk: u < 1 ? 1 : 0, armL: [20, 10, 20], armR: [30, 10, 60], mood: t > 4.2 ? 'happy' : 'neutral', look: [0, 0] }, t);
      const h = so.handPos(1); rf.position.set(h.x, h.y + 0.1, h.z + 0.1); rf.rotation.set(0.3, 0, 0.2);
      pf.userData.wave(t);
    });
  }
  // ---------- STREET SUNSET: lined up, boarding, police stop ----------
  {
    const s = street('sunset'); S.stS = s;
    const cabs = [];
    for (let k = 0; k < 7; k++) { const c = taxi(k % 3 === 1 ? '#2a7ad0' : '#d0303c'); at(c, -26 + k * 5.2, 0, 1.4); s.add(c); heads(c, k === 4 ? 0 : 3, true, k); cabs.push(c); }
    // hero cab (k=4) gets real soldiers squeezed in + one on the running board
    const hero = cabs[4];
    const sq = [SOLD, SOLD2, SOLD, SOLD2].map((c, i) => { const p = WD.person(c); seat(p, hero, -1.9 + (i % 2) * 0.85, i < 2 ? -0.4 : 0.4); p.root.position.y = 0.3; return p; });
    const rb = WD.person(SOLD); at(rb.root, 0, 0.98, 1.3, 0, 0.0); hero.add(rb.root);
    const dr = WD.person(DRV); seat(dr, hero, 0.8, 0.05); dr.root.position.y = 0.45;
    // boarding line of soldiers
    const line = []; for (let k = 0; k < 5; k++) { const p = WD.person(k % 2 ? SOLD2 : SOLD); s.add(p.root); line.push(p); }
    // bystanders
    const gent = WD.person(GENT); at(gent.root, 6.5, 0.25, 4.8, 0, -0.5); s.add(gent.root);
    const lady = WD.person(LADY); at(lady.root, 8.2, 0.25, 4.4, 0, -0.7); s.add(lady.root);
    // police stop: cop, a passenger getting out of cab 5
    const cop = WD.person(COP); s.add(cop.root);
    const pas = WD.person(GENT); s.add(pas.root);
    const sign = WD.textPlane(['MARNE', '→'], 1.6, 1.0, { bg: '#1a3aa8', fg: '#ffffff', font: 'bold 90px DejaVu Sans', border: '#ffffff', w: 400, h: 250 });
    s.add(sign);
    const fl = flag(); at(fl, 2.0, 0.25, -5.2); s.add(fl);
    s.userData.update.push((t, sh) => {
      fl.userData.wave(t);
      const drive = t >= 11.3 && t < 12.9;
      const d = drive ? Math.pow(t - 11.3, 2) * 2.2 : 0;
      hero.position.x = -26 + 4 * 5.2 + d; hero.roll(d);
      sq.forEach((p, i) => p.pose({ mood: i % 2 ? 'happy' : 'laugh', armL: [40, 30, 30], armR: [40, 30, 30], look: [90, 0] }, t + i));
      rb.pose({ armL: [150, 10, 10], armR: [20, 30, 20], mood: 'laugh', look: [0, 0], lean: -5 }, t);
      dr.pose({ armL: [60, 0, 40], armR: [60, 0, 40], mood: t > 33.8 ? 'happy' : 'smug', look: t > 33.8 ? [-15, 0] : [-40, 0], talk: t > 33.9 && t < 36.4 }, t);
      dr.legs.forEach((l) => (l.rotation.x = -1.4));
      line.forEach((p, k) => {
        const u = clamp((t - 8.2 - k * 0.3) / 3);
        at(p.root, lerp(-8 + k * 1.3, -12 + k * 1.3, 0), 0.25, lerp(5.2, 3.2, u), 0, Math.PI);
        p.pose({ walk: u < 1 ? 1 : 0, armR: [30, 10, 60], mood: 'neutral' }, t + k);
        p.root.visible = t < 12.9;
      });
      const shock = t > 14.9;
      gent.pose({ mood: shock ? 'shock' : 'neutral', armL: shock ? [140, 30, 20] : [8, 10, 10], armR: shock ? [140, 30, 20] : [8, 10, 10], look: [-30, 0] }, t);
      lady.pose({ mood: shock ? 'shock' : 'happy', armL: [100, 0, 120], armR: [100, 0, 120], look: [-35, 0] }, t);
      // police stop scene (30.6+): cop whistles, raises hand at cab 5
      at(cop.root, 7.8, 0.25, 4.2, 0, -0.9);
      cop.pose({ armR: [170, 10, 0], armL: [80, 0, 100], mood: 'angry', talk: t > 30.7 && t < 32, look: [-20, 0] }, t);
      cop.root.visible = t > 28;
      const out = clamp((t - 32.2) / 1.2);
      at(pas.root, lerp(6.0, 6.6, out), 0.25, lerp(1.4, 4.3, out), 0, 0.2);
      pas.pose({ mood: 'shock', walk: out > 0 && out < 1 ? 1 : 0, armL: [60, 40, 30], armR: [60, 40, 30], look: [20, 0] }, t);
      pas.root.visible = t > 28; gent.root.visible = lady.root.visible = t < 28;
      at(sign, -3.0, 4.3, -5.0); sign.visible = t > 33;
    });
  }
  // ---------- STREET NIGHT: Paris cheers ----------
  {
    const s = street('night'); S.stN = s;
    const crowd = [];
    const C = [GENT, LADY, DRV, { ...LADY, coat: '#2a8a5a', hatColor: '#d0303c' }, { ...GENT, coat: '#5a3a7a', hat: 'bowler' }, { ...DRV, coat: '#2a6ad0' }];
    for (let k = 0; k < 6; k++) { const p = WD.person(C[k]); at(p.root, -6 + k * 2.3, 0.25, 3.5 + (k % 2) * 1.2, 0, 0); s.add(p.root); crowd.push(p); }
    const fls = [0, 3].map((k) => { const f = flag(3.2); s.add(f); return f; });
    const cab = taxi('#d0303c', { lit: true }); at(cab, -3, 0, -1.8); s.add(cab); heads(cab, 3, true, 2);
    s.userData.update.push((t) => {
      crowd.forEach((p, k) => p.pose({ mood: 'laugh', armL: [150 + 20 * Math.sin(t * 7 + k), 30, 10], armR: [150 + 20 * Math.sin(t * 7 + k + 1), 30, 10], bob: 9, look: [0, 5] }, t + k));
      fls.forEach((f, i) => { const h = crowd[i * 3 + 1].handPos(1); f.position.set(h.x - 0.05, h.y - 1.6, h.z); f.userData.wave(t + i); });
      const d = (t - 47) * 4; cab.position.x = -8 + d; cab.roll(d);
    });
  }
  // ---------- HQ (Gallieni's office) ----------
  function hq(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor');
    WD.room(s, { w: 16, d: 12, h: 6.5, wall: '#7a2a3a', motif: '#f2c14e', floor: '#a8703c', wains: '#4a2418' });
    // map on the wall
    const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const g = c.getContext('2d');
    g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, 1024, 768);
    g.fillStyle = '#bcdca0'; g.beginPath(); g.moveTo(60, 120); g.bezierCurveTo(300, 40, 700, 60, 980, 140); g.lineTo(990, 720); g.bezierCurveTo(600, 760, 300, 740, 40, 700); g.closePath(); g.fill();
    g.strokeStyle = '#3a7ad0'; g.lineWidth = 14; g.lineCap = 'round';
    g.beginPath(); g.moveTo(40, 520); g.bezierCurveTo(200, 470, 260, 560, 380, 470); g.bezierCurveTo(460, 420, 520, 520, 640, 640); g.stroke();   // Seine
    g.beginPath(); g.moveTo(420, 455); g.bezierCurveTo(520, 360, 620, 420, 720, 340); g.bezierCurveTo(800, 280, 880, 330, 980, 260); g.stroke();  // Marne
    g.fillStyle = '#d0303c'; g.beginPath(); g.arc(380, 470, 34, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1a1a2a'; g.font = 'bold 64px DejaVu Serif'; g.fillText('PARIS', 250, 580);
    g.fillStyle = '#1a3aa8'; g.font = 'italic bold 52px DejaVu Serif'; g.fillText('Marne', 700, 430);
    g.strokeStyle = '#5a4a30'; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 756);
    const mtex = new THREE.CanvasTexture(c); mtex.colorSpace = THREE.SRGBColorSpace;
    const map = mesh(new THREE.PlaneGeometry(6.4, 4.8), mat('#ffffff', { map: mtex, rough: 0.8 }), { cast: false }); at(map, 0, 3.4, -5.92); s.add(map);
    // map arrows (German grey, moving towards Paris)
    const arrow = (col) => { const a = new THREE.Group(); a.add(at(box(0.9, 0.22, 0.06, col), -0.45, 0, 0)); a.add(at(mesh(new THREE.ConeGeometry(0.28, 0.45, 3), mat(col)), 0.15, 0, 0, 0, 0, -Math.PI / 2)); return a; };
    const arrows = [0, 1, 2].map(() => { const a = arrow('#3a3a44'); s.add(a); return a; });
    const blue = arrow('#1a5ad0'); s.add(blue); blue.scale.setScalar(1.3);
    // chalkboard
    const board = WD.textPlane(['TRAINS:', 'FULL!'], 2.2, 1.6, { bg: '#1e3a2a', fg: '#f4f4ec', font: 'bold 100px DejaVu Sans', border: '#8a5a30', w: 512, h: 380 });
    at(board, -5.2, 3.2, -5.9); s.add(board);
    const clk = new THREE.Group(); s.add(clk); clk.position.set(5.0, 4.4, -5.9);
    clk.add(mesh(new THREE.CircleGeometry(0.6, 32), mat('#f8f4e8'))); clk.add(at(mesh(new THREE.TorusGeometry(0.6, 0.06, 8, 32), mat('#c8a040', { metal: 0.6 })), 0, 0, 0));
    const hh = box(0.06, 0.35, 0.02, '#1a1a1a'); hh.geometry.translate(0, 0.17, 0); at(hh, 0, 0, 0.03); clk.add(hh);
    const mh = box(0.04, 0.5, 0.02, '#1a1a1a'); mh.geometry.translate(0, 0.25, 0); at(mh, 0, 0, 0.04); clk.add(mh);
    const fl = flag(3.4); at(fl, 4.6, 0, -4.8); s.add(fl);
    // desk
    s.add(at(box(4, 0.2, 1.8, '#6a3a20', { map: WD.planksTex('#6a3a20', 2, 1, 5) }), 0, 1.4, -0.5));
    for (const [x, z] of [[-1.8, -1.2], [1.8, -1.2], [-1.8, 0.2], [1.8, 0.2]]) s.add(at(box(0.18, 1.4, 0.18, '#4a2412'), x, 0.7, z));
    s.add(at(cyl(0.2, 0.25, 0.1, '#c8a040', { metal: 0.6 }), 1.4, 1.55, -0.6));
    s.add(at(cyl(0.03, 0.03, 0.7, '#c8a040', { metal: 0.6 }), 1.4, 1.9, -0.6));
    s.add(at(mesh(new THREE.ConeGeometry(0.3, 0.3, 24, 1, true), mat('#2a8a5a', { emissive: '#ffd080', ei: 0.3, extra: { side: THREE.DoubleSide } })), 1.4, 2.25, -0.6));
    WD.pointLamp(s, 1.4, 2.1, -0.6, '#ffcf80', night ? 18 : 6, 8, false);
    for (const x of [-4, 4]) WD.pointLamp(s, x, 5.0, -1, '#ffcf80', night ? 26 : 10, 16);
    const gal = WD.person(GAL); at(gal.root, -0.6, 0, -2.0); s.add(gal.root);
    const aide = WD.person(AIDE); at(aide.root, 2.6, 0, -2.2, 0, -0.5); s.add(aide.root);
    const bulb = new THREE.Group(); bulb.add(sph(0.3, '#fff6b0', { emissive: '#ffe060', ei: 3 })); bulb.add(at(cyl(0.14, 0.14, 0.2, '#a0a0a8', { metal: 0.6 }), 0, -0.32, 0)); s.add(bulb);
    s.userData.update.push((t) => {
      fl.userData.wave(t);
      // arrows: advance towards Paris (day), pushed back (night)
      const P0 = [[3.0, 5.0], [2.2, 5.3], [3.2, 4.4]];
      arrows.forEach((a, i) => {
        let u = night ? 1 - ease(t, 50.8 + i * 0.15, 1.2) * 0.55 : ease(t, 19.2 + i * 0.2, 1.6);
        const [sx, sy] = P0[i]; const ex = -0.55 + i * 0.25, ey = 3.3 + i * 0.3;
        at(a, lerp(sx, ex, u), lerp(sy, ey, u), -5.85);
        a.rotation.z = Math.atan2(ey - sy, ex - sx);
      });
      blue.visible = night; at(blue, lerp(-0.8, 1.4, ease(t, 50.7, 1.0)), 3.35, -5.83, 0, 0, 0.35); blue.scale.setScalar(1.3);
      hh.rotation.z = -t * 0.08; mh.rotation.z = -t * 0.9;
      const idea = !night && t > 27.2 && t < 30.6;
      bulb.visible = idea; bulb.position.set(gal.root.position.x, 4.1 + 0.05 * Math.sin(t * 6), gal.root.position.z);
      if (!night) {
        gal.pose({ mood: t > 27.2 ? 'happy' : (t > 21.6 ? 'angry' : 'neutral'), armR: t > 29.5 ? [150, 20, 10] : (t < 21.6 ? [110, 40, 10] : [30, 10, 60]), armL: [30, 10, 60], talk: t > 26 && t < 30.4, look: t < 21.6 ? [-150, 0] : [0, 0] }, t);
        gal.root.rotation.y = t < 21.6 ? 0 : 0;
        aide.pose({ mood: t > 23.6 ? 'shock' : 'neutral', armL: t > 23.6 ? [100, 60, 30] : [8, 10, 10], armR: [60, 0, 90], talk: t > 21.7 && t < 25.5, look: [-30, 0] }, t);
      } else {
        gal.pose({ mood: 'laugh', armL: [160, 30, 10], armR: [160, 30, 10], bob: 10 }, t);
        aide.pose({ mood: 'happy', armL: [150, 30, 10], armR: [40, 10, 40], look: [-30, 0] }, t);
      }
    });
    return s;
  }
  S.hq = hq(false); S.hqN = hq(true);

  // ---------- FIELD (day): German army marching ----------
  {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 110 }); S.field = s;
    WD.ground(s, '#7cb84a', 200, 40);
    s.add(at(box(6, 0.03, 120, '#c8a870', { map: WD.noiseTex('#c8a870', 3, 40, 0.2, 4) }), 0, 0.02, -20));
    for (let k = 0; k < 14; k++) for (const sx of [-1, 1]) { const p = WD.pine(7, '#3f8a4a'); p.scale.set(0.6, 1.2, 0.6); at(p, sx * 5.2, 0, 10 - k * 7); s.add(p); }
    const fields = ['#e8c050', '#9acd5a', '#e8a040'];
    for (let k = 0; k < 6; k++) s.add(at(box(14, 0.05, 18, fields[k % 3]), (k % 2 ? 1 : -1) * 13, 0.03, -10 - Math.floor(k / 2) * 20));
    const army = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const p = WD.person(GER); p.head.add(at(mesh(new THREE.ConeGeometry(0.1, 0.45, 12), mat('#c8c8b8', { metal: 0.7 })), 0, 0.95, 0));
      s.add(p.root); army.push([p, r, c, rifle()]);
    }
    army.forEach(([p, , , rf]) => s.add(rf));
    const post = new THREE.Group(); s.add(post); post.position.set(3.6, 0, 3);
    post.add(at(cyl(0.1, 0.1, 3.2, '#6a4020'), 0, 1.6, 0));
    const ps = WD.textPlane('PARIS  48 KM', 2.6, 0.7, { bg: '#ffffff', fg: '#1a1a2a', font: 'bold 70px DejaVu Sans', border: '#d0303c', w: 700, h: 190 });
    at(ps, -0.6, 2.8, 0.12); post.add(ps);
    s.userData.update.push((t) => {
      army.forEach(([p, r, c, rf]) => {
        const z = -18 + r * 2.2 + (t - 17) * 1.4;
        at(p.root, -1.6 + c * 1.6, 0, z);
        p.pose({ walk: 1, mood: 'angry', armR: [20, 5, 70], look: [0, 0] }, t + r * 0.3);
        const h = p.handPos(1); rf.position.set(h.x + 0.05, h.y + 0.6, h.z - 0.05); rf.rotation.set(-0.15, 0, 0);
      });
    });
  }
  // ---------- ROAD (night): the convoy ----------
  {
    const s = WD.makeScene('night', { fogNear: 25, fogFar: 120 }); S.road = s;
    WD.ground(s, '#2a4a3a', 260, 50);
    s.add(at(box(7, 0.03, 260, '#7a6a52', { map: WD.noiseTex('#7a6a52', 3, 80, 0.2, 6) }), 0, 0.02, -60));
    for (let k = 0; k < 22; k++) for (const sx of [-1, 1]) { const p = WD.tree(7, '#2f6a4a'); p.scale.set(0.55, 1.3, 0.55); at(p, sx * 5.5, 0, 14 - k * 8); s.add(p); }
    const moon = sph(5, '#fff6d8', { emissive: '#fff0c0', ei: 2.2 }); moon.material.fog = false; at(moon, -30, 40, -110); s.add(moon);
    for (let k = 0; k < 60; k++) { const st = sph(0.25, '#ffffff', { emissive: '#ffffff', ei: 2, seg: 6 }); st.material.fog = false; const a = k * 2.39; at(st, Math.cos(a) * (60 + k), 50 + (k * 37) % 50, -120 + Math.sin(a) * 20); s.add(st); }
    const cabs = [];
    for (let k = 0; k < 16; k++) { const c = taxi('#d0303c', { lit: true }); c.rotation.y = Math.PI / 2; s.add(c); heads(c, 3, true, k); const d = WD.person(DRV); seat(d, c, 0.8, 0.05); d.root.position.y = 0.45; d.pose({ armL: [60, 0, 40], armR: [60, 0, 40], mood: 'happy' }); d.legs.forEach((l) => (l.rotation.x = -1.4)); cabs.push(c); }
    const beams = [];
    for (let k = 0; k < 3; k++) { const l = new THREE.PointLight('#ffe08a', 30, 14, 1.6); s.add(l); beams.push(l); }
    s.userData.update.push((t) => {
      cabs.forEach((c, k) => {
                c.position.set(1.4, 0, 12 - k * 8 - (t - 36.7) * 5); c.roll(t * 5);
      });
      beams.forEach((l, i) => { const c = cabs[i]; l.position.set(c.position.x, 1.4, c.position.z - 4); });
    });
  }
  // ---------- FRONT (night): the Marne, arrival + payment ----------
  {
    const s = WD.makeScene('night', { fogNear: 25, fogFar: 100 }); S.front = s;
    WD.ground(s, '#3a5a3a', 200, 40);
    const river = mesh(new THREE.PlaneGeometry(200, 10), mat('#2a5ab8', { emissive: '#1a3a90', ei: 0.5, rough: 0.15, metal: 0.3 }), { cast: false });
    river.rotation.x = -Math.PI / 2; river.position.set(0, 0.04, -16); s.add(river);
    const sky = sph(9, '#ff8a3a', { emissive: '#ff7a2a', ei: 1.6, transparent: true, opacity: 0.45 }); sky.material.fog = false; at(sky, 10, 2, -70, 0, 0, 0, [4, 1, 1]); s.add(sky);
    const flash = new THREE.PointLight('#ff9a4a', 0, 80, 1.2); flash.position.set(8, 6, -40); s.add(flash);
    for (let k = 0; k < 8; k++) { const p = WD.tree(6, '#2f5a3a'); at(p, -18 + k * 5, 0, -22 - (k % 2) * 2); s.add(p); }
    const cab = taxi('#d0303c', { meter: true, lit: true }); at(cab, -1.0, 0, 0.5); s.add(cab);
    const cab2 = taxi('#2a7ad0', { lit: true }); at(cab2, -8.5, 0, -1.5, 0, 0.2); s.add(cab2); heads(cab2, 2, true, 3);
    const dr = WD.person(DRV); seat(dr, cab, 0.8, 0.05); dr.root.position.y = 0.45;
    const off = WD.person({ ...GAL, glasses: false, mustache: '#4a3020', hatColor: '#d0303c' }); s.add(off.root);
    const purse = new THREE.Group(); s.add(purse);
    for (let k = 0; k < 5; k++) purse.add(at(cyl(0.12, 0.12, 0.04, '#f2c14e', { metal: 0.8, rough: 0.2, emissive: '#806010', ei: 0.4 }), 0, k * 0.05, 0));
    const troops = []; for (let k = 0; k < 6; k++) { const p = WD.person(k % 2 ? SOLD2 : SOLD); s.add(p.root); const r = rifle(); s.add(r); troops.push([p, r]); }
    const fl = flag(3); at(fl, -4, 0, -3); s.add(fl);
    WD.pointLamp(s, 1.5, 3.2, 3, '#ffd090', 14, 12, false);
    const paid = WD.textPlane('PAID', 0.9, 0.42, { bg: '#ffffff', fg: '#1a8a3a', font: 'bold 120px DejaVu Sans', border: '#1a8a3a', w: 400, h: 190 });
    s.add(paid);
    s.userData.update.push((t) => {
      fl.userData.wave(t);
      flash.intensity = (Math.sin(t * 5.3) > 0.85 || Math.sin(t * 3.1 + 1) > 0.92) ? 160 : 10;
      const mt = cab.userData.meter;
      mt.userData.arm.rotation.z = -Math.PI / 2 - 0.1;
      const fare = t < 54.6 ? 96.4 : Math.min(130.4, 96.4 + (t - 54.6) * 14);
      mt.userData.tex.set(fare.toFixed(2), t > 57.8 ? 'PAID!' : 'FRANCS', t > 57.8 ? '#5aff7a' : '#ffd23a');
      const payoff = t > 53.6;
      dr.pose({ armL: [60, 0, 40], armR: t > 56.3 ? [80, 30, 30] : [60, 0, 40], mood: t > 57.7 ? 'laugh' : (payoff ? 'smug' : 'happy'), talk: t > 53.7 && t < 55.5, look: payoff ? [-55, -5] : [-30, 0] }, t);
      dr.legs.forEach((l) => (l.rotation.x = -1.4));
      at(off.root, 1.2, 0, 3.4, 0, -2.68);
      off.pose({ armR: [80, 10, 20], armL: [10, 10, 10], mood: t > 57.5 ? 'sad' : 'neutral', look: [0, 0] }, t);
      off.root.visible = t > 55;
      const hp = off.handPos(1);
      const giveU = ease(t, 56.4, 1.0);
      const dh = dr.handPos(1);
      purse.position.set(lerp(hp.x, dh.x, giveU), lerp(hp.y, dh.y, giveU) + 0.1, lerp(hp.z, dh.z, giveU));
      purse.visible = t > 56.0;
      paid.visible = t > 57.8; const pv = mt.getWorldPosition(new THREE.Vector3()); paid.position.set(pv.x - 0.1, pv.y + 0.5, pv.z + 0.3); paid.rotation.z = 0.2;
      paid.scale.setScalar(0.6 * (1 + 0.4 * Math.max(0, 1 - (t - 57.8) * 4)));
      troops.forEach(([p, r], k) => {
        const u = clamp((t - 43.8 - k * 0.2) / 3);
        at(p.root, lerp(-0.5 + k * 0.4, -3 + k * 1.1, u), 0, lerp(1.6, -8 + (k % 2), u), 0, Math.PI - 0.2);
        p.pose({ walk: 1, armR: [30, 10, 60], mood: 'angry' }, t + k);
        const h = p.handPos(1); r.position.set(h.x, h.y + 0.5, h.z); r.rotation.set(0.2, 0, 0);
        p.root.visible = r.visible = t < 53.6;
      });
    });
  }
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  // hook: Paris street, taxi + soldier, meter
  { s: 'st', t: 0.0, from: P([4, 3.8, 13], [0.5, 2.0, 1.5], 42), to: P([3, 3.4, 10.5], [0.5, 2.0, 1.5], 40) },
  { s: 'st', t: 1.9, from: P([3.6, 3.2, 4.6], [0.8, 2.7, 1.5], 34), to: P([3.3, 3.1, 4.1], [0.8, 2.7, 1.5], 32) },
  { s: 'st', t: 3.1, from: P([1.4, 2.5, 5.0], [0.55, 2.2, 2.5], 30), to: P([1.2, 2.45, 4.5], [0.55, 2.2, 2.5], 28) },
  { s: 'st', t: 4.2, from: P([5, 2.0, 11], [0, 3, 0], 42), to: P([4, 2.6, 12], [-4, 12, -40], 44) },
  { s: 'st', t: 6.4, from: P([6.5, 0.9, 7], [0, 3.5, -10], 44), to: P([5.5, 0.9, 6.2], [-1, 4, -12], 44) },
  // lined up, packed
  { s: 'stS', t: 8.2, from: P([10, 4.2, 12], [-6, 2, 1], 44), to: P([7, 3.8, 10], [-8, 2, 1], 42) },
  { s: 'stS', t: 10.1, from: P([-4.0, 3.0, 6.0], [-5.4, 2.6, 1.4], 36), to: P([-4.3, 3.0, 5.3], [-5.4, 2.6, 1.4], 34) },
  { s: 'stS', t: 11.3, from: P([4, 2.0, 7.5], [-2, 2, 1.4], 42), to: P([7, 2.0, 7.5], [5, 2, 1.4], 42) },
  { s: 'stS', t: 12.9, from: P([-2.4, 3.8, 10.5], [-5.4, 2.4, 1.4], 36), to: P([-2.8, 3.6, 9.2], [-5.4, 2.4, 1.4], 34) },
  { s: 'stS', t: 14.9, from: P([5.0, 3.0, 10.5], [7.3, 2.6, 4.6], 34), to: P([5.4, 3.0, 9.6], [7.3, 2.6, 4.6], 32) },
  // You see: German army
  { s: 'field', t: 17.0, from: P([6, 5, 12], [0, 2, -6], 42), to: P([4, 3.5, 9], [0, 2, -4], 40) },
  { s: 'hq', t: 19.1, from: P([0.3, 4.6, 3.4], [0.3, 3.7, -5.9], 50), to: P([0.2, 4.5, 2.6], [0.1, 3.6, -5.9], 48) },
  { s: 'field', t: 20.4, from: P([6.5, 2.6, 7], [2.5, 2.4, 2.5], 40), to: P([6, 2.6, 6], [2.0, 2.3, 1], 38) },
  { s: 'hq', t: 21.7, from: P([0, 3.8, 9], [0.5, 2.5, -2], 42), to: P([0.4, 3.5, 7.5], [0.5, 2.5, -2], 40) },
  { s: 'hq', t: 23.6, from: P([-3.6, 3.0, -1.2], [-5.2, 3.2, -5.9], 40), to: P([-3.9, 3.0, -1.8], [-5.2, 3.2, -5.9], 38) },
  { s: 'hq', t: 25.9, from: P([-0.4, 3.3, 3.6], [-0.6, 3.0, -2], 36), to: P([-0.5, 3.4, 2.8], [-0.6, 3.2, -2], 34) },
  { s: 'stS', t: 28.1, from: P([0, 9, 16], [-6, 1.5, 0], 46), to: P([2, 8, 14], [-4, 1.5, 0], 44) },
  // police stop cabs
  { s: 'stS', t: 30.6, from: P([5.6, 3.2, 9.2], [7.8, 2.8, 4.2], 34), to: P([5.9, 3.1, 8.4], [7.8, 2.8, 4.2], 32) },
  { s: 'stS', t: 32.1, from: P([3.5, 2.8, 8.5], [6.0, 2.2, 2.5], 40), to: P([3.8, 2.8, 8.0], [6.4, 2.2, 3.5], 38) },
  { s: 'stS', t: 33.8, from: P([-2.4, 3.3, 6.2], [-4.4, 2.8, 1.4], 36), to: P([-2.6, 3.6, 5.8], [-3.6, 3.7, -3], 40) },
  // convoy at night
  { s: 'road', t: 36.7, from: P([-0.5, 8, 24], [1, 1, -20], 44), to: P([0, 7, 20], [1, 1, -24], 42) },
  { s: 'road', t: 38.8, from: P([5.5, 2.4, -2], [1.4, 1.8, -6], 40), to: P([5.5, 2.4, -8.5], [1.4, 1.8, -12.5], 40) },
  { s: 'road', t: 40.1, from: P([3.9, 1.5, -24], [1.4, 1.6, -15], 38), to: P([3.7, 1.5, -23.5], [1.4, 1.6, -15], 36) },
  { s: 'road', t: 41.9, from: P([-6, 14, 10], [1, 0, -30], 46), to: P([-4, 12, 6], [1, 0, -36], 46) },
  // arrival at the Marne
  { s: 'front', t: 43.8, from: P([3, 4.2, 10], [-1.5, 1.6, -4], 42), to: P([1, 3.8, 9], [-2, 1.6, -6], 42) },
  // You see, the message
  { s: 'front', t: 45.2, from: P([-4.2, 4.0, 3.2], [-4, 2.6, -3], 40), to: P([-3.8, 3.4, 2.8], [-4, 2.8, -3], 38) },
  { s: 'stN', t: 47.2, from: P([0, 3.2, 14], [0, 2.6, 2], 42), to: P([0, 3.0, 12], [0, 2.6, 2], 40) },
  { s: 'stN', t: 48.9, from: P([-1.4, 3.0, 9], [-1.4, 2.6, 4.7], 34), to: P([-1.6, 3.0, 8.0], [-1.4, 2.6, 4.7], 32) },
  // Germans stopped
  { s: 'hqN', t: 50.6, from: P([0.3, 4.6, 3.4], [0.3, 3.7, -5.9], 50), to: P([0.2, 4.5, 2.6], [0.1, 3.6, -5.9], 48) },
  { s: 'hqN', t: 52.4, from: P([-0.4, 3.0, 5.4], [-0.6, 2.8, -2], 36), to: P([-0.5, 3.0, 4.6], [-0.6, 2.8, -2], 34) },
  // payoff: meter running, army pays
  { s: 'front', t: 53.6, from: P([2.6, 3.3, 6.0], [0.0, 2.8, 0.6], 34), to: P([2.3, 3.2, 5.2], [0.0, 2.8, 0.6], 32) },
  { s: 'front', t: 54.6, from: P([-0.1, 2.4, 3.4], [-0.45, 2.15, 1.55], 30), to: P([-0.2, 2.35, 3.0], [-0.45, 2.15, 1.55], 28) },
  { s: 'front', t: 56.3, from: P([-3.8, 3.4, 6.0], [0.4, 2.5, 2.2], 38), to: P([-3.4, 3.3, 5.4], [0.4, 2.5, 2.2], 36) },
  { s: 'front', t: 57.8, from: P([0.4, 2.6, 4.2], [-0.45, 2.3, 1.55], 32), to: P([0.3, 2.55, 3.7], [-0.45, 2.3, 1.55], 30) },
];
