// David Phillips, "the Pudding Guy" (1999): 12,150 pudding cups -> 1.25 million air miles.  3D scenes.
export const DUR = 64.0;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const DAVE = { coat: '#ff8a3c', pants: '#2a4a7a', buttons: null, glasses: true, eye: '#3a6a3a', browColor: '#3a2618', skin: '#fde2cc' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};
  const sign = (txt, w, h, bg, fg, font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300) => WD.textPlane([txt], w, h, { bg, fg, font, border, w: cw, h: ch });
  const BROWN = '#7a3a1a', GOLD = '#f2c14e';
  const barTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#111'; let px = 20; for (let k = 0; k < 34; k++) { const w = 2 + (k * 7 % 4) * 2; x.fillRect(px, 14, w, 110); px += w + 3; } x.font = 'bold 26px DejaVu Sans Mono'; x.fillText('0 41000 12150', 30, 150); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  function cup(s = 1) {
    const g = new THREE.Group();
    g.add(cyl(0.2 * s, 0.15 * s, 0.32 * s, '#fff4e0', { rough: 0.5 }));
    g.add(at(cyl(0.206 * s, 0.206 * s, 0.03 * s, '#2a8a3a', { metal: 0.6, rough: 0.3 }), 0, 0.17 * s, 0));
    g.add(at(cyl(0.18 * s, 0.18 * s, 0.01 * s, BROWN), 0, 0.15 * s, 0));
    const lab = mesh(new THREE.PlaneGeometry(0.2 * s, 0.13 * s), new THREE.MeshStandardMaterial({ map: barTex, roughness: 0.6 }), { cast: false }); at(lab, 0, 0, 0.19 * s, -0.12); g.add(lab);
    return g;
  }
  function pile(s, { n = 900, cx = 0, cz = 0, radius = 4, height = 3, seed = 3 } = {}) {
    const r = WD.rnd ? WD.rnd(seed) : (() => { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
    const geo = new THREE.CylinderGeometry(0.2, 0.15, 0.32, 12); const lid = new THREE.CylinderGeometry(0.206, 0.206, 0.03, 12);
    const im = new THREE.InstancedMesh(geo, mat('#fff4e0', { rough: 0.5 }), n), il = new THREE.InstancedMesh(lid, mat('#2a8a3a', { metal: 0.6, rough: 0.3 }), n);
    im.castShadow = im.receiveShadow = il.castShadow = true;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), SC = new THREE.Vector3(1, 1, 1), O = new THREE.Vector3();
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * radius, hgt = height * (1 - d / radius) * (0.7 + r() * 0.3);
      P.set(cx + Math.cos(a) * d, Math.max(0.16, r() * hgt), cz + Math.sin(a) * d); E.set(r() * 3, r() * 3, r() * 3); Q.setFromEuler(E);
      M.compose(P, Q, SC); im.setMatrixAt(k, M); O.set(0, 0.17, 0).applyQuaternion(Q).add(P); M.compose(O, Q, SC); il.setMatrixAt(k, M);
    }
    const g = new THREE.Group(); g.add(im); g.add(il); s.add(g); return g;
  }
  function plane() {
    const g = new THREE.Group(); const w = '#f4f6fa';
    g.add(at(caps(0.55, 5, w), 0, 0, 0, 0, 0, Math.PI / 2));
    g.add(at(box(1.6, 0.1, 7, w), -0.2, -0.15, 0));
    g.add(at(box(1.1, 1.4, 0.1, '#1a4ad0'), -2.8, 0.7, 0, 0, 0, -0.35));
    g.add(at(box(0.8, 0.08, 2.4, w), -2.9, 0.1, 0));
    for (const s of [-1, 1]) g.add(at(cyl(0.25, 0.25, 0.9, '#8a8a94', { metal: 0.6 }), 0.2, -0.45, s * 1.6, 0, 0, Math.PI / 2));
    for (let k = 0; k < 9; k++) g.add(at(box(0.18, 0.2, 0.02, '#2a3a5a', { emissive: '#7ab8ff', ei: 0.4 }), 1.9 - k * 0.45, 0.18, 0.55));
    g.add(at(box(5.2, 0.12, 0.02, '#1a4ad0'), -0.2, -0.12, 0.555));
    return g;
  }
  const caps = (r, l, c) => mesh(new THREE.CapsuleGeometry(r, l, 8, 24), mat(c, { rough: 0.35 }));

  // ---------- SKY: the hook ----------
  function sky() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 160 }); WD.clouds(s, { y: 0, z: -30, n: 14, spread: 80 });
    WD.clouds(s, { y: -12, z: -10, n: 10, spread: 60, seed: 9 });
    const p = plane(); s.add(p);
    const cups = []; for (let k = 0; k < 18; k++) { const c = cup(2.2); s.add(c); cups.push(c); }
    const tag = sign('FREE FLIGHTS', 5.2, 1.1, '#ffd23f', '#1a4ad0', 'bold 150px DejaVu Sans', '#1a4ad0', 1024, 220); s.add(tag);
    s.userData.update.push((t) => {
      at(p, Math.sin(t * 0.5) * 0.4, 2.4 + Math.sin(t * 1.2) * 0.2, 0, 0.08 * Math.sin(t), -0.5, 0.05); p.scale.setScalar(1.2);
      cups.forEach((c, k) => { const a = k / 18 * Math.PI * 2 + t * 0.6; at(c, Math.cos(a) * 5, 2.5 + Math.sin(a * 2 + k) * 2.6, Math.sin(a) * 2.5 - 1, t + k, t * 2 + k, 0); });
      tag.visible = t > 1.0; at(tag, 0, 6.6, 1, 0, 0, -0.05); tag.scale.setScalar(ease(t, 1.0, 0.3) * (1 + 0.04 * Math.sin(t * 6)));
    });
    return s;
  }
  S.sky = sky();

  // ---------- STORE: aisles, the promotion, the 25c pudding ----------
  function store() {
    const s = WD.makeScene('indoor', { bg: '#f8f4ec' });
    WD.room(s, { w: 18, d: 14, h: 6, wall: '#f4f8ff', motif: '#e8eef8', floor: '#e8e0d0', kind: 'stripe', wains: '#2aa05a' });
    const cols = ['#e0303c', '#ffd23f', '#4a8af4', '#2aa05a', '#ff8a3c', '#ff6aa8', '#7a3ac8'];
    for (const x of [-5, 5]) { const sh = new THREE.Group(); sh.add(at(box(1.2, 3.6, 7, '#d8dce4', { metal: 0.3 }), 0, 1.8, 0)); for (let r = 0; r < 4; r++) for (let k = 0; k < 14; k++) for (const sd of [-1, 1]) sh.add(at(box(0.35, 0.5, 0.4, cols[(k * 3 + r + (x > 0 ? 2 : 0)) % 7]), sd * 0.62, 0.55 + r * 0.85, -3.2 + k * 0.48)); at(sh, x, 0, -1); s.add(sh); }
    // pudding shelf (back), 25c tags
    const shelf = new THREE.Group(); shelf.add(at(box(6, 3.4, 1.0, '#d8dce4', { metal: 0.3 }), 0, 1.7, 0)); s.add(shelf); at(shelf, 0, 0, -6.2);
    const rows = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 13; k++) { const c = cup(1); at(c, -2.6 + k * 0.43, 0.75 + r * 1.0, -5.55); s.add(c); rows.push(c); }
    for (let r = 0; r < 3; r++) { const tg = sign('25¢', 0.7, 0.32, '#ffd23f', '#e0303c', 'bold 150px DejaVu Sans', '#e0303c', 400, 180); at(tg, 2.4, 0.45 + r * 1.0, -5.62); s.add(tg); }
    const top = sign('PUDDING  25¢', 4.6, 0.8, '#7a3a1a', '#ffffff', 'bold 130px DejaVu Sans', '#ffd23f', 1024, 180); at(top, 0, 3.8, -5.6); s.add(top);
    // promotion board, drawn by state
    const dt = WD.dynTex(1024, 1280); const pb = mesh(new THREE.BoxGeometry(2.4, 3.0, 0.1), [mat('#2aa05a'), mat('#2aa05a'), mat('#2aa05a'), mat('#2aa05a'), WD.screenMat(dt, 0.35), mat('#2aa05a')]); s.add(pb);
    const dave = WD.person(DAVE); WD.hair(dave, '#3a2618', 'none'); s.add(dave.root);
    const cart = new THREE.Group(); cart.add(at(box(1.2, 0.7, 0.8, '#c8ccd4', { metal: 0.8, rough: 0.3 }), 0, 1.0, 0)); for (const [dx, dz] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) cart.add(at(sph(0.1, '#1a1a1e'), dx, 0.1, dz)); cart.add(at(cyl(0.03, 0.03, 0.9, '#c8ccd4', { metal: 0.8 }), 0, 0.55, 0)); const ccups = []; for (let k = 0; k < 16; k++) { const c = cup(1); at(c, -0.4 + (k % 4) * 0.27, 1.45 + Math.floor(k / 8) * 0.3, -0.25 + Math.floor(k / 4 % 2) * 0.4); cart.add(c); ccups.push(c); } s.add(cart);
    const big = cup(6); s.add(big);
    WD.pointLamp(s, 0, 5.6, 0, '#ffffff', 14, 16, false);
    for (let k = 0; k < 4; k++) s.add(at(box(0.3, 0.05, 6, '#ffffff', { emissive: '#ffffff', ei: 1.5 }), -6 + k * 4, 5.95, 0));
    s.userData.update.push((t, sh) => {
      let st = 0; if (t > 13.7) st = 1; if (t > 15.0) st = 2; if (t > 17.1) st = 3; if (t > 19.3) st = 4;
      dt.draw((x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2aa05a'; x.fillRect(0, 0, w, 200); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold 76px DejaVu Sans'; x.fillText('HEALTHY CHOICE', w / 2, 90); x.font = 'bold 58px DejaVu Sans'; x.fillText('FLY FREE!', w / 2, 170);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 120px DejaVu Sans';
        if (st >= 1) { x.drawImage(barTex.image, w / 2 - 300, 260, 240, 150); x.fillText('× 10', w / 2 + 140, 370); }
        if (st >= 2) { x.fillStyle = '#1a4ad0'; x.fillText('= 500', w / 2, 560); x.font = 'bold 80px DejaVu Sans'; x.fillText('MILES', w / 2, 660); }
        if (st >= 3) { x.fillStyle = '#e0303c'; x.fillRect(80, 760, w - 160, 400); x.fillStyle = '#ffffff'; x.font = 'bold 76px DejaVu Sans'; x.fillText('BEFORE MAY 31', w / 2, 880); }
        if (st >= 4) { x.font = 'bold 200px DejaVu Sans'; x.fillStyle = '#ffd23f'; x.fillText('× 2', w / 2, 1090); }
        x.textAlign = 'left';
      }, st);
      at(pb, -2.4, 2.4, -2.0, 0, 0.35);
      const walk = t < 13.6; const z = walk ? lerp(4, 0.4, clamp((t - 9.4) / 3.4)) : 0.4;
      at(dave.root, 0.8, 0, z, 0, walk && t < 11.6 ? Math.PI : (t > 19.9 ? 0.3 : -2.21));
      const shock = t > 20 && t < 27.5;
      dave.pose({ mood: shock ? (t > 25.4 ? 'laugh' : 'shock') : (st >= 4 ? 'laugh' : 'happy'), armL: [60, 10, 40], armR: shock && t > 22.4 ? [120, 20, 10] : [60, 10, 40], look: st > 0 && st < 5 && !shock ? [-30, 6] : [0, 6], walk: walk && t > 9.4 ? t * 6 : null, talk: false }, t);
      if (sh.t < 9 || sh.t > 27.5) { at(dave.root, -0.6, 0, 0.4, 0, 0.3); dave.pose({ mood: 'happy', armL: [60, 10, 40], armR: [130, 20, 20], look: [0, 0], talk: true }, t); }
      cart.visible = t > 27.5 || t < 9; at(cart, 1.1, 0, 1.2, 0, 0.3); ccups.forEach((c, k) => (c.visible = t > 27.5));
      big.visible = t > 25.4 && t < 27.6; at(big, -0.4, 3.0, -1.0, 0.2, Math.sin(t * 2) * 0.2, 0); big.scale.setScalar(0.7);
    });
    return s;
  }
  S.store = store();

  // ---------- ROAD: store to store ----------
  function road() {
    const s = WD.makeScene('sunset', { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#7ac85a', 200, 30, 'noise');
    const rd = box(200, 0.05, 5, '#3a3a44', { rough: 0.9 }); at(rd, 0, 0.02, 0); s.add(rd);
    for (let k = 0; k < 40; k++) s.add(at(box(1.6, 0.06, 0.15, '#ffffff'), -100 + k * 5, 0.05, 0));
    const stores = []; for (let k = 0; k < 6; k++) { const h = WD.house(['#ffd8a0', '#a8e0ff', '#ffc0d0'][k % 3], ['#e0303c', '#2aa05a', '#1a4ad0'][k % 3], { w: 7, d: 5, h: 3.6, door: '#ffd23f' }); at(h, -24 + k * 12, 0, -8); s.add(h); const sg = sign('GROCERY', 4, 0.8, '#ffffff', '#2aa05a', 'bold 130px DejaVu Sans', '#2aa05a', 1024, 200); at(sg, -24 + k * 12, 3.0, -5.4); s.add(sg); }
    for (let k = 0; k < 10; k++) { const tr = WD.palm(5, k); at(tr, -40 + k * 9, 0, -3.8); s.add(tr); }
    const car = WD.car('#ff8a3c'); s.add(car);
    const roof = []; for (let k = 0; k < 20; k++) { const c = cup(1); s.add(c); roof.push(c); }
    const dave = WD.person(DAVE); WD.hair(dave, '#3a2618', 'none'); s.add(dave.root);
    s.userData.update.push((t) => {
      const x = lerp(-10, 6, clamp((t - 27.6) / 4)); at(car, x, 0, 0.8, 0, Math.PI / 2); car.scale.setScalar(0.9);
      roof.forEach((c, k) => at(c, x - 0.6 + (k % 5) * 0.3, 1.75 + Math.floor(k / 5) * 0.3, 0.5 + (k % 2) * 0.3, 0, k, 0));
      dave.root.visible = false;
    });
    return s;
  }
  S.road = road();

  // ---------- GARAGE: full of pudding ----------
  function garage() {
    const s = WD.makeScene('indoor', { bg: '#f0e8d8' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#d8d0c0', motif: '#c8c0b0', floor: '#9a9aa0', kind: 'stripe', wains: '#6a6a74' });
    const door = new THREE.Group(); for (let k = 0; k < 6; k++) door.add(at(box(8, 0.65, 0.1, '#e8e8f0'), 0, 0.4 + k * 0.7, 0)); at(door, 0, 0, -4.9); s.add(door);
    const P1 = pile(s, { n: 1400, cx: 0, cz: -1.5, radius: 5.5, height: 3.2, seed: 7 });
    const dave = WD.person(DAVE); WD.hair(dave, '#3a2618', 'none'); s.add(dave.root);
    const dt = WD.dynTex(1024, 512); const ctr = mesh(new THREE.PlaneGeometry(4.2, 2.1), WD.screenMat(dt, 0.6), { cast: false }); s.add(ctr);
    const cal = WD.textPlane(['MAY', '31'], 1.6, 1.9, { bg: '#ffffff', fg: '#e0303c', font: 'bold 170px DejaVu Sans', border: '#e0303c', w: 500, h: 600 }); s.add(cal);
    WD.pointLamp(s, 0, 5.6, 1, '#fff0d0', 16, 16, false);
    s.userData.update.push((t) => {
      P1.position.y = lerp(-3.4, 0, ease(t, 31.6, 4.2));
      const n = Math.floor(clamp((t - 32.2) / 1.2) * 12150), money = Math.floor(clamp((t - 33.6) / 1.4) * 3140);
      dt.draw((x, w, h) => { x.fillStyle = '#1a1a2a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#ffd23f'; x.font = 'bold 120px DejaVu Sans'; x.fillText(n.toLocaleString('en-US') + ' cups', w / 2, 200); x.fillStyle = '#3bff8a'; x.font = 'bold 110px DejaVu Sans'; if (t > 33.5) x.fillText('$' + money.toLocaleString('en-US'), w / 2, 400); x.textAlign = 'left'; }, n + '|' + money);
      ctr.visible = t < 37; at(ctr, 0, 4.6, -3.0);
      const sad = t > 37.1; cal.visible = sad; at(cal, -1.4, 4.0, -1.0, 0, 0.3, Math.sin(t * 8) * 0.05);
      at(dave.root, 1.8, lerp(-0.5, 1.4, ease(t, 32, 3)), 1.2, 0, -0.3);
      dave.pose({ mood: sad ? 'shock' : 'laugh', armL: sad ? [150, 30, 60] : [160, 20, 10], armR: sad ? [150, 30, 60] : [160, 20, 10], look: sad ? [20, 6] : [0, 8], bob: sad ? 0 : 7 }, t);
    });
    return s;
  }
  S.garage = garage();

  // ---------- FOOD BANK: volunteers peel barcodes ----------
  function bank() {
    const s = WD.makeScene('indoor', { bg: '#fff0d8' });
    WD.room(s, { w: 16, d: 12, h: 6, wall: '#ffe0b0', motif: '#ffd090', floor: '#c89058', kind: 'stripe', wains: '#e0303c' });
    const bnr = sign('FOOD BANK', 6, 1.2, '#e0303c', '#ffffff', 'bold 170px DejaVu Sans', '#ffffff', 1024, 210); at(bnr, 0, 4.6, -5.9); s.add(bnr);
    s.add(at(box(9, 1.0, 1.6, '#8a5a34'), 0, 0.5, -0.6));
    const vols = WD.crowd(s, 7, { x0: -4, x1: 4, z0: -2.2, z1: -2.0, seed: 33, scale: 0.95 });
    const tops = []; for (let k = 0; k < 30; k++) { const c = cup(1); at(c, -4 + (k % 15) * 0.57, 1.17, -0.9 + Math.floor(k / 15) * 0.5); s.add(c); tops.push(c); }
    const bars = []; for (let k = 0; k < 24; k++) { const b = mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({ map: barTex, side: THREE.DoubleSide }), { cast: false }); s.add(b); bars.push(b); }
    const binB = new THREE.Group(); binB.add(at(box(1.4, 1.0, 1.0, '#1a4ad0'), 0, 0.5, 0)); const bl = sign('BARCODES', 1.3, 0.35, '#ffffff', '#1a4ad0', 'bold 120px DejaVu Sans', '#1a4ad0', 900, 240); at(bl, 0, 0.6, 0.51); binB.add(bl); at(binB, 3.4, 1.0, 1.3); s.add(binB);
    const dave = WD.person(DAVE); WD.hair(dave, '#3a2618', 'none'); s.add(dave.root);
    const rcpt = WD.textPlane(['TAX RECEIPT', '- $800'], 2.6, 1.8, { bg: '#ffffff', fg: '#2a8a3a', font: 'bold 110px DejaVu Sans', border: '#2a8a3a', w: 700, h: 480 }); s.add(rcpt);
    const boxes = []; for (let k = 0; k < 4; k++) { const b = WD.crate(1.0, 'DONATED', '#c89058'); s.add(b); boxes.push(b); }
    WD.pointLamp(s, 0, 5.6, 1, '#fff0d0', 16, 16, false);
    s.userData.update.push((t) => {
      vols.forEach((p, k) => p.pose({ mood: 'happy', armL: [80, 10, 60 + 15 * Math.sin(t * 7 + k)], armR: [80, 10, 60 + 15 * Math.cos(t * 7 + k)], look: [0, 18], talk: k % 2 === 0 }, t + k));
      bars.forEach((b, k) => { const u = ((t * 0.7 + k * 0.137) % 1); at(b, lerp(-4 + (k % 8), 3.4, u), 1.3 + Math.sin(u * Math.PI) * 2.0, lerp(-0.8, 1.3, u), t * 3 + k, k, t * 2); b.visible = t > 44.6; });
      at(dave.root, -5.2, 0, 1.6, 0, 0.6); dave.pose({ mood: 'laugh', armL: [60, 10, 40], armR: [140, 20, 20], look: [0, 0], talk: true }, t);
      rcpt.visible = t > 48.6; at(rcpt, -2.0, 3.6, 2.6, 0, 0.2, -0.06); rcpt.scale.setScalar(ease(t, 48.6, 0.3));
      boxes.forEach((b, k) => at(b, 5.6 + (k % 2) * 1.05, 0.5 + Math.floor(k / 2) * 1.0, -3.0));
    });
    return s;
  }
  S.bank = bank();

  // ---------- MILES: the payoff of the promotion ----------
  function miles() {
    const s = WD.makeScene('sunset', { fogNear: 40, fogFar: 150 }); WD.clouds(s, { y: -2, z: -30, n: 14, spread: 90, color: '#ffd8e8' });
    const p = plane(); s.add(p);
    const dt = WD.dynTex(1200, 600); const ctr = mesh(new THREE.PlaneGeometry(5.6, 2.8), WD.screenMat(dt, 0.7), { cast: false }); s.add(ctr);
    const card = new THREE.Group(); card.add(box(3.2, 2.0, 0.06, GOLD, { metal: 0.9, rough: 0.25 })); const ct = WD.textPlane(['LIFETIME', 'GOLD'], 2.8, 1.6, { bg: '#f2c14e', fg: '#5a3a08', font: 'bold 130px DejaVu Sans', border: '#f2c14e', w: 800, h: 460 }); ct.position.z = 0.035; card.add(ct); s.add(card);
    const dave = WD.person(DAVE); WD.hair(dave, '#3a2618', 'none'); s.add(dave.root);
    s.userData.update.push((t) => {
      at(p, lerp(-14, 14, clamp((t - 52.4) / 5)), 7.5, -6, 0, 0, 0.05); p.scale.setScalar(1.0);
      const m = Math.floor(clamp((t - 53.2) / 2.0) * 1253000);
      dt.draw((x, w, h) => { x.fillStyle = '#0a1a4a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 80px DejaVu Sans'; x.fillText('AIR MILES', w / 2, 120); x.fillStyle = '#ffd23f'; x.font = 'bold 180px DejaVu Sans'; WD.fitText(x, m.toLocaleString('en-US'), w - 80, 180); x.fillText(m.toLocaleString('en-US'), w / 2, 380); x.textAlign = 'left'; }, m);
      at(ctr, 0, 4.2, 0); ctr.visible = t < 55.7;
      card.visible = t > 55.7; at(card, 0, 4.0, 0.5, 0.1, Math.sin(t * 2) * 0.3, 0); card.scale.setScalar(ease(t, 55.7, 0.3) * 1.3);
      at(dave.root, -3.2, 0, 2.0, 0, 0.5); dave.pose({ mood: 'laugh', armL: [160, 20, 10], armR: [160, 20, 10], look: [-20, 10], bob: 8 }, t);
    });
    s.add(at(cyl(9, 9, 0.4, '#5a3a8a', { seg: 64 }), 0, -0.2, 0));
    return s;
  }
  S.miles = miles();

  // ---------- CINEMA: Hollywood turns it into a movie ----------
  function cinema() {
    const s = WD.makeScene('indoorNight', { bg: '#0a0814' });
    WD.room(s, { w: 16, d: 14, h: 8, wall: '#4a0a1a', motif: '#6a1a2a', floor: '#3a1a1a', kind: 'stripe', wains: '#2a0a10' });
    const dt = WD.dynTex(1400, 760); const scr = mesh(new THREE.PlaneGeometry(10, 5.4), WD.screenMat(dt, 0.75), { cast: false }); at(scr, 0, 4.4, -6.9); s.add(scr);
    for (const x of [-5.6, 5.6]) s.add(at(box(1.0, 7.5, 0.3, '#c81a2a', { rough: 0.9 }), x, 3.75, -6.7));
    const aud = WD.crowd(s, 14, { x0: -5, x1: 5, z0: 0.5, z1: 3.5, seed: 61, scale: 0.9 });
    const pops = []; for (let k = 0; k < 20; k++) { const m = sph(0.08, '#fff6d0', { seg: 8 }); s.add(m); pops.push(m); }
    const glow = new THREE.PointLight('#a0c0ff', 20, 16, 1.6); glow.position.set(0, 4, -3); s.add(glow);
    s.userData.update.push((t) => {
      const big = t > 62.3;
      dt.draw((x, w, h) => {
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1a6a'); g.addColorStop(1, '#ff6a8a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.font = 'bold 70px DejaVu Sans'; x.fillText('NOW SHOWING', w / 2, 100);
        const cx = w / 2, cy = 420, k = big ? 1.4 : 1; x.fillStyle = '#fff4e0'; x.beginPath(); x.moveTo(cx - 160 * k, cy - 140 * k); x.lineTo(cx + 160 * k, cy - 140 * k); x.lineTo(cx + 120 * k, cy + 160 * k); x.lineTo(cx - 120 * k, cy + 160 * k); x.fill();
        x.fillStyle = '#2a8a3a'; x.fillRect(cx - 170 * k, cy - 170 * k, 340 * k, 40 * k); x.fillStyle = '#7a3a1a'; x.beginPath(); x.ellipse(cx, cy - 135 * k, 150 * k, 22 * k, 0, 0, 7); x.fill();
        x.fillStyle = '#ffd23f'; x.font = 'bold 90px DejaVu Sans'; x.fillText('STARRING: PUDDING', cx, 720); x.textAlign = 'left';
      }, big);
      aud.forEach((p, k) => { p.pose({ mood: t > 62.4 ? 'laugh' : 'happy', armL: [70, 10, 50], armR: k % 3 === 0 ? [110 + 20 * Math.sin(t * 6 + k), 10, 40] : [70, 10, 50], look: [0, 10], bob: t > 62.4 ? 8 : 0 }, t + k); at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.PI); });
      pops.forEach((m, k) => { const u = (t * 0.8 + k * 0.11) % 1; at(m, Math.sin(k * 3.1) * 4, 2.6 + Math.sin(u * Math.PI) * 1.6, 1 + Math.cos(k * 2.3) * 2); });
    });
    return s;
  }
  S.cinema = cinema();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'sky', t: 0.0, from: P([-1, 3.6, 18], [-1, 3.0, 0], 46), to: P([-1, 3.4, 15.5], [-1, 3.2, 0], 44) },
  { s: 'store', t: 2.6, from: P([0, 3.4, 9], [0, 2.2, -5.6], 44), to: P([0, 3.0, 4], [0, 2.0, -5.6], 42) },
  { s: 'store', t: 4.2, from: P([1.2, 3.0, 4.4], [-0.6, 2.6, 0.4], 42), to: P([0.9, 2.95, 3.6], [-0.6, 2.6, 0.4], 38) },
  { s: 'store', t: 8.8, from: P([2.5, 3.8, 9], [-0.6, 2.2, 0], 46), to: P([1.5, 3.6, 8], [-0.6, 2.2, 0], 44) },
  { s: 'store', t: 11.4, from: P([-0.4, 3.0, 3.6], [-2.2, 2.5, -2.0], 44), to: P([-0.6, 2.9, 3.0], [-2.3, 2.5, -2.0], 42) },
  { s: 'store', t: 13.6, from: P([-0.9, 2.6, 2.4], [-2.4, 2.5, -2.0], 46), to: P([-1.1, 2.6, 1.7], [-2.4, 2.5, -2.0], 44) },
  { s: 'store', t: 17.1, from: P([-0.9, 2.2, 1.4], [-2.4, 2.0, -2.0], 44), to: P([-1.1, 2.1, 0.9], [-2.4, 2.0, -2.0], 42) },
  { s: 'store', t: 19.9, from: P([1.8, 2.9, 3.8], [0.8, 2.6, 0.4], 40), to: P([1.6, 2.85, 3.2], [0.8, 2.6, 0.4], 36) },
  { s: 'store', t: 22.4, from: P([0, 2.6, -1.4], [0, 1.8, -5.6], 46), to: P([0, 2.3, -2.4], [0, 1.8, -5.6], 44) },
  { s: 'store', t: 25.4, from: P([0, 3.2, 3.0], [0, 3.0, -1.0], 42), to: P([0, 3.1, 2.2], [0, 3.0, -1.0], 40) },
  { s: 'road', t: 27.6, from: P([-12, 3.5, 10], [-10, 1.0, 0.8], 46), to: P([6, 3.5, 10], [6, 1.0, 0.8], 46) },
  { s: 'garage', t: 31.6, from: P([0, 4.2, 12], [0, 2.4, -1], 48), to: P([0, 4.6, 10], [0, 2.6, -1], 46) },
  { s: 'garage', t: 35.5, from: P([3.4, 4.6, 6.0], [1.8, 3.6, 1.2], 42), to: P([3.0, 4.5, 5.2], [1.8, 3.6, 1.2], 38) },
  { s: 'garage', t: 37.1, from: P([0.6, 4.6, 10], [0.4, 3.4, 0], 46), to: P([0.6, 4.4, 9], [0.4, 3.4, 0], 44) },
  // You see: food bank
  { s: 'bank', t: 41.1, from: P([0, 4.4, 11], [0, 2.4, -1], 48), to: P([0, 4.0, 9.5], [0, 2.2, -1], 46) },
  { s: 'bank', t: 44.6, from: P([1.6, 2.8, 2.4], [0, 1.6, -1.2], 44), to: P([1.0, 2.6, 2.0], [0, 1.6, -1.2], 42) },
  { s: 'bank', t: 46.5, from: P([4, 3.6, 6.5], [2.4, 2.0, 0.5], 46), to: P([3.4, 3.4, 5.8], [2.6, 2.0, 0.5], 44) },
  { s: 'bank', t: 48.6, from: P([-1.4, 3.4, 7.6], [-3.2, 3.0, 1.8], 42), to: P([-1.6, 3.3, 6.8], [-3.2, 3.0, 1.8], 40) },
  { s: 'miles', t: 52.4, from: P([0, 4.6, 13], [0, 4.6, 0], 46), to: P([0, 4.4, 11.5], [0, 4.4, 0], 44) },
  { s: 'miles', t: 55.7, from: P([1.4, 4.2, 8.5], [-0.6, 3.6, 0.6], 44), to: P([1.0, 4.0, 7.6], [-0.6, 3.6, 0.6], 42) },
  // You see (payoff): the movie
  { s: 'cinema', t: 58.0, from: P([0, 4.2, 10], [0, 4.0, -6], 50), to: P([0, 4.2, 8], [0, 4.2, -6], 48) },
  { s: 'cinema', t: 61.4, from: P([0, 4.4, 3.5], [0, 4.4, -6.9], 50), to: P([0, 4.4, 2.0], [0, 4.4, -6.9], 48) },
];
