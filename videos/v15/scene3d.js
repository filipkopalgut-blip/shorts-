// Bitcoin Pizza Day: 10,000 BTC for two pizzas (Laszlo Hanyecz, 22 May 2010).  3D scenes.
export const DUR = 57.9;

const LAS = { coat: '#3a8a5a', pants: '#3a4a6a', buttons: null, eye: '#5a3a1a', browColor: '#2a1a10', glasses: true, skin: '#fde6d4' };
const JER = { coat: '#e0603c', pants: '#2a4a8a', buttons: null, eye: '#3a6a3a', skin: '#f0c8a0', hat: 'cap', hatColor: '#2a6ad0' };
const DEL = { coat: '#c8323c', pants: '#2a2a34', buttons: '#ffffff', hat: 'cap', hatColor: '#c8323c', eye: '#4a7ab8', skin: '#c89070' };
const SHOP = { coat: '#f4f0e8', pants: '#3a3a44', apron: '#e0303c', buttons: null, mustache: '#2a1a10', eye: '#5a3a1a', skin: '#f0c8a0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};

  // ---------- props ----------
  function pizza(r = 1.2, slices = 8, missing = 0) {
    const g = new THREE.Group();
    g.add(at(cyl(r, r * 1.02, 0.16, '#d8963c', { rough: 0.7, seg: 48 }), 0, 0.08, 0));
    g.add(at(cyl(r * 0.9, r * 0.9, 0.05, '#d8402a', { rough: 0.5, seg: 48 }), 0, 0.17, 0));
    const ch = cyl(r * 0.86, r * 0.86, 0.04, '#ffd860', { rough: 0.35, seg: 48, emissive: '#7a5a10', ei: 0.15 }); at(ch, 0, 0.2, 0); g.add(ch);
    for (let k = 0; k < 14; k++) { const a = k * 2.4, rr = r * (0.25 + 0.5 * ((k * 37) % 10) / 10); g.add(at(cyl(r * 0.12, r * 0.12, 0.04, '#b02a24', { rough: 0.4 }), Math.cos(a) * rr, 0.23, Math.sin(a) * rr)); }
    for (let k = 0; k < 8; k++) { const a = k * 0.8 + 0.3, rr = r * 0.55; g.add(at(sph(r * 0.05, '#2a8a3a', { seg: 8 }), Math.cos(a) * rr, 0.24, Math.sin(a) * rr, 0, 0, 0, [1.4, 0.3, 1])); }
    for (let k = 0; k < slices / 2; k++) g.add(at(box(r * 2, 0.012, 0.02, '#c8803a'), 0, 0.235, 0, 0, k * Math.PI * 2 / slices));
    return g;
  }
  function pizzaBox(open = true, label = 'PIZZA') {
    const g = new THREE.Group(); const cb = '#f4ead2';
    g.add(at(box(2.8, 0.12, 2.8, cb), 0, 0.06, 0));
    for (const [x, z, w, d] of [[0, 1.37, 2.8, 0.06], [0, -1.37, 2.8, 0.06], [1.37, 0, 0.06, 2.8], [-1.37, 0, 0.06, 2.8]]) g.add(at(box(w, 0.3, d, cb), x, 0.2, z));
    const lid = new THREE.Group(); lid.position.set(0, 0.35, -1.4); g.add(lid);
    lid.add(at(box(2.8, 0.06, 2.8, cb), 0, 0, 1.4));
    const lab = WD.textPlane([label], 2.0, 0.8, { bg: '#e0303c', fg: '#ffffff', font: 'bold 120px DejaVu Sans', border: '#ffffff', w: 600, h: 240 });
    lab.rotation.x = -Math.PI / 2; at(lab, 0, 0.035, 1.4); lid.add(lab);
    lid.rotation.x = open ? -1.9 : 0; g.lid = lid;
    return g;
  }
  function priceTag(dt, w = 2.4, h = 1.0) { return mesh(new THREE.PlaneGeometry(w, h), WD.screenMat(dt, 0.6), { cast: false }); }
  const money = (v) => v < 1 ? '$' + v.toFixed(3) : '$' + Math.round(v).toLocaleString('en-US');

  // ---------- HERO: two pizzas, coin rain (golden studio) ----------
  function hero() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 90 });
    s.add(at(cyl(9, 9, 0.4, '#6a2a8a', { rough: 0.4, seg: 64 }), 0, -0.2, 0));
    s.add(at(mesh(new THREE.TorusGeometry(9, 0.12, 8, 80), WD.mat('#ffd23f', { emissive: '#ffb020', ei: 2 })), 0, 0, 0, Math.PI / 2));
    const b1 = pizzaBox(true); at(b1, -1.6, 0, 0, 0, 0.15); s.add(b1);
    const b2 = pizzaBox(true); at(b2, 1.6, 0, 0.2, 0, -0.15); s.add(b2);
    const p1 = pizza(1.2); at(p1, -1.6, 0.13, 0); s.add(p1); const p2 = pizza(1.2); at(p2, 1.6, 0.13, 0.2); s.add(p2);
    // floating slice with cheese strings
    const slice = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, 1.2, -0.39, 0.39, false); sh.lineTo(0, 0);
    slice.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), WD.mat('#ffd860', { emissive: '#7a5a10', ei: 0.2 }))); slice.children[0].rotation.x = -Math.PI / 2;
    for (let k = 0; k < 3; k++) slice.add(at(cyl(0.12, 0.12, 0.04, '#b02a24'), 0.4 + k * 0.25, 0.14, (k - 1) * 0.15));
    slice.add(at(cyl(0.08, 0.1, 1.0, '#d8963c'), 1.18, 0.06, 0, Math.PI / 2)); s.add(slice);
    const strings = []; for (let k = 0; k < 3; k++) { const c = cyl(0.014, 0.014, 1, '#ffe070', { emissive: '#7a5a10', ei: 0.2 }); s.add(c); strings.push(c); }
    const coins = []; for (let k = 0; k < 40; k++) { const c = WD.coin(0.32); s.add(c); coins.push(c); }
    const banner = WD.textPlane(['FIRST PURCHASE', 'WITH BITCOIN'], 4.6, 1.7, { bg: '#ffd23f', fg: '#3a1a5a', font: 'bold 92px DejaVu Sans', border: '#3a1a5a', w: 1024, h: 380 }); s.add(banner);
    WD.pointLamp(s, 0, 6, 5, '#ffd890', 30, 20, false); WD.pointLamp(s, -5, 3, -3, '#ff6ac8', 20, 14, false);
    WD.mountains(s, { z: -70, h: 22, color: '#6a3a8a', snow: '#ffb0d0' }); WD.clouds(s, { y: 26, z: -50, color: '#ffd0e0' });
    s.userData.update.push((t, sh) => {
      coins.forEach((c, k) => { const ph = (t * 0.45 + k * 0.137) % 1; at(c, Math.sin(k * 7.3) * 5.5, 12 - ph * 14, Math.cos(k * 3.1) * 3 - 1, t * 2 + k, t * 3 + k, 0); c.visible = sh.t < 30; });
      const lift = clamp((t - 54.6) / 1.6);
      slice.visible = t > 54; at(slice, 0.6, 0.35 + lift * 1.5, 0.8, lift * 0.55, -0.6 + lift * 0.3, lift * 0.2);
      strings.forEach((c, k) => { c.visible = slice.visible && lift > 0.02 && lift < 0.8; const h = lift * 1.4; at(c, 1.0 + k * 0.12, 0.42 + h / 2, 0.55 + (k - 1) * 0.12, 0, 0, 0.08 * (k - 1)); c.scale.y = Math.max(0.01, h); });
      banner.visible = t > 35 && t < 40; const bu = ease(t, 35.7, 0.6); at(banner, 0, 2.5 + bu * 2.6, -2.2); banner.scale.setScalar(0.2 + 0.8 * bu);
      [b1, b2].forEach((b, k) => { b.lid.rotation.x = -1.9 - Math.sin(t * 2 + k) * 0.05; });
    });
    return s;
  }
  S.hero = hero();

  // ---------- VAULT: mountain of 10,000 coins ----------
  function vault() {
    const s = WD.makeScene('night', { fogNear: 30, fogFar: 110 }); WD.stars(s, 250);
    s.add(at(box(80, 0.2, 80, '#1a1440', { map: WD.noiseTex('#2a1a50', 20, 20, 0.1, 3) }), 0, -0.1, 0));
    const pile = WD.coinPile(s, { n: 2600, r: 0.32, radius: 7, height: 6 });
    for (const [x, c] of [[-6, '#ffb020'], [6, '#ff6ac8'], [0, '#ffd890']]) WD.pointLamp(s, x, 8, 5, c, 60, 30, false);
    const big = WD.coin(1.8); s.add(big);
    const dt = WD.dynTex(1024, 300); const tag = priceTag(dt, 7, 2.05); s.add(tag);
    s.userData.update.push((t) => {
      const u = t < 10 ? 0.25 + 0.75 * ease(t, 2.4, 2.3) : clamp(0.15 + 0.85 * (t - 44.4) / 5.5);
      pile.grow(u);
      at(big, 0, 7.8 + 0.2 * Math.sin(t * 2), 0, 0, Math.sin(t * 1.3) * 0.5, 0);
      const v = t < 10 ? 500e6 * ease(t, 2.4, 2.0) : 4e7 + (6e8 - 4e7) * clamp((t - 44.4) / 5.2);
      dt.draw((x, w, h) => { x.fillStyle = '#120a30'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd23f'; x.lineWidth = 12; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#ffd23f'; x.textAlign = 'center'; WD.fitText(x, money(v), w - 80, 150); x.fillText(money(v), w / 2, 200); }, Math.round(v / 1e6));
      at(tag, 0, 11.4, 0); tag.lookAt(0, 11.4, 30);
    });
    return s;
  }
  S.vault = vault();

  // ---------- ROOM: Laszlo's home office in Florida, 2010 ----------
  function room(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor', { bg: night ? '#0a0a20' : '#ffe8c8' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: night ? '#2a4a6a' : '#3a9ab0', motif: '#bfeaf0', floor: '#b07a48', kind: 'stripe' });
    // window with palm + sky
    const sky = new THREE.MeshBasicMaterial({ map: WD.gradientTex(night ? [[0, '#0a1040'], [1, '#3a2a6a']] : [[0, '#3a9af0'], [1, '#ffd0a0']]), toneMapped: false });
    s.add(at(mesh(new THREE.PlaneGeometry(4.6, 3.0), sky, { cast: false }), 3.6, 3.2, -4.88));
    s.add(at(box(4.8, 0.15, 0.2, '#ffffff'), 3.6, 1.65, -4.8)); s.add(at(box(4.8, 0.15, 0.2, '#ffffff'), 3.6, 4.75, -4.8)); s.add(at(box(0.12, 3.1, 0.2, '#ffffff'), 3.6, 3.2, -4.8));
    const pal = WD.palm(5.5); pal.scale.setScalar(0.55); at(pal, 4.6, 0.5, -5.6); s.add(pal);
    const d = WD.desk(3.4, 1.6); at(d, -1.2, 0, -2.6); s.add(d);
    const dt = WD.dynTex(1024, 800); const pc = WD.computer(dt, 'crt'); at(pc, -1.4, 1.51, -2.9); s.add(pc);
    const ch = WD.chair('#3a3a4a'); at(ch, -1.3, 0, -0.9, 0, Math.PI); s.add(ch);
    const cal = WD.textPlane(['2010', 'MAY'], 1.2, 1.4, { bg: '#ffffff', fg: '#e0303c', font: 'bold 110px DejaVu Sans', border: '#3a3a3a', w: 400, h: 470 }); at(cal, -4.6, 3.4, -4.88); s.add(cal);
    const poster = WD.textPlane(['₿'], 1.3, 1.6, { bg: '#ffb020', fg: '#ffffff', font: 'bold 300px DejaVu Sans', border: '#3a2a1a', w: 400, h: 500 }); at(poster, -6.88, 3.4, -1.6, 0, Math.PI / 2); s.add(poster);
    s.add(at(cyl(0.18, 0.15, 0.3, '#ffffff'), 0.2, 1.66, -2.4)); s.add(at(cyl(0.16, 0.16, 0.02, '#4a2a10'), 0.2, 1.81, -2.4));   // coffee
    const lamp = WD.pointLamp(s, -0.2, 4.2, -2.0, '#ffd890', night ? 14 : 6, 8, false);
    const las = WD.person(LAS); WD.hair(las, '#2a1a10', 'none'); s.add(las.root);
    s.userData.update.push((t, sh) => {
      // screen: forum post / waiting
      const posted = t > 11.6;
      dt.draw((x, w, h) => {
        x.fillStyle = '#e8eef8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4a8a'; x.fillRect(0, 0, w, 110);
        x.fillStyle = '#ffffff'; x.font = 'bold 54px DejaVu Sans'; x.fillText('Bitcoin Forum', 30, 75);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 60px DejaVu Sans';
        const lines = ['Pizza for bitcoins?', '', "I'll pay 10,000 BTC", 'for a couple of', 'large pizzas.'];
        const n = posted ? 99 : Math.floor(clamp((t - 10.5) / 1.1) * 60);
        let used = 0; lines.forEach((l, k) => { const s_ = l.slice(0, Math.max(0, n - used)); used += l.length; x.fillText(s_, 40, 210 + k * 95); });
        if (night) { x.fillStyle = '#e0303c'; x.font = 'bold 54px DejaVu Sans'; x.fillText('Replies: 0', 40, 740); }
      }, (posted ? 'p' : Math.floor(t * 20)) + (night ? 'n' : ''));
      at(las.root, -1.3, 0.62, -1.0, 0, Math.PI);
      const typing = t > 10.4 && t < 11.8;
      las.pose({ mood: night ? 'sad' : (t > 11.8 ? 'happy' : 'neutral'), armL: typing ? [70, 8, 60 + 10 * Math.sin(t * 20)] : (night ? [30, 10, 80] : [60, 10, 70]), armR: typing ? [70, 8, 60 + 10 * Math.cos(t * 20)] : [60, 10, 70], look: night ? [0, 15] : [0, -5], talk: false }, t);
      if (sh.t > 7 && sh.t < 8) las.pose({ mood: 'happy', armL: [60, 10, 70], armR: [130, 20, 40], look: [0, 0] }, t);
      las.legs.forEach((l) => (l.rotation.x = -1.4));
    });
    return s;
  }
  S.room = room(false); S.roomN = room(true);

  // ---------- CALI: young man orders pizzas ----------
  function cali() {
    const s = WD.makeScene('indoor', { bg: '#ffe0c0' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#f08a5a', motif: '#ffd0a0', floor: '#c89058', kind: 'stripe' });
    const sky = new THREE.MeshBasicMaterial({ map: WD.gradientTex([[0, '#4ab0f8'], [1, '#ffe0a0']]), toneMapped: false });
    s.add(at(mesh(new THREE.PlaneGeometry(4.2, 3.0), sky, { cast: false }), -3.2, 3.3, -4.88));
    s.add(at(box(0.15, 3.1, 0.2, '#ffffff'), -3.2, 3.3, -4.8));
    const bridge = new THREE.Group(); for (const x of [-4.4, -2.0]) bridge.add(at(box(0.15, 2.0, 0.05, '#d84a2a'), x, 2.9, -4.85)); bridge.add(at(box(4.0, 0.08, 0.05, '#d84a2a'), -3.2, 2.4, -4.85)); s.add(bridge);
    const board = new THREE.Group(); const bs = WD.sph(1, '#2ac8c8', { seg: 24 }); bs.scale.set(0.45, 2.2, 0.1); board.add(bs); board.add(at(box(0.08, 3.8, 0.12, '#ffffff'), 0, 0, 0.02)); at(board, 4.2, 3.0, -4.7, 0, 0, 0.15); s.add(board);
    const d = WD.desk(3.4, 1.6, '#e8e2d8'); at(d, 0.8, 0, -2.6); s.add(d);
    const dt = WD.dynTex(1024, 640); const lap = WD.computer(dt, 'laptop'); at(lap, 0.8, 1.51, -2.6); s.add(lap);
    const ch = WD.chair('#2a6ad0'); at(ch, 0.8, 0, -0.9, 0, Math.PI); s.add(ch);
    const jer = WD.person(JER); s.add(jer.root);
    const phone = box(0.18, 0.34, 0.04, '#1a1a1e'); s.add(phone);
    WD.pointLamp(s, 0, 4.8, 0, '#fff0d0', 10, 12, false);
    s.userData.update.push((t) => {
      dt.draw((x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a4a8a'; x.fillRect(0, 0, w, 90);
        x.fillStyle = '#fff'; x.font = 'bold 46px DejaVu Sans'; x.fillText('Bitcoin Forum', 24, 62);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 54px DejaVu Sans'; x.fillText('Pizza for bitcoins?', 30, 180);
        x.font = '44px DejaVu Sans'; x.fillText('10,000 BTC  ·  2 large pizzas', 30, 260);
        x.fillStyle = '#2aa05a'; x.fillRect(30, 380, 420, 130); x.fillStyle = '#fff'; x.font = 'bold 64px DejaVu Sans'; x.fillText('DEAL!', 120, 470);
      }, 1);
      at(jer.root, 0.8, 0.62, -1.0, 0, Math.PI);
      const call = t > 19.8;
      jer.pose({ mood: call ? 'happy' : 'laugh', armR: call ? [150, 25, 150] : [160, 20, 10], armL: call ? [60, 10, 70] : [160, 20, 10], look: call ? [25, 0] : [0, -5], talk: call }, t);
      jer.legs.forEach((l) => (l.rotation.x = -1.4));
      const h = jer.handPos(1); phone.position.set(h.x, h.y + 0.12, h.z); phone.visible = call; phone.rotation.set(0, Math.PI, 0.3);
    });
    return s;
  }
  S.cali = cali();

  // ---------- DOOR: delivery to Laszlo's Florida house ----------
  function door() {
    const s = WD.makeScene('sunset', { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#5ab04a', 200, 30);
    s.add(at(box(60, 0.05, 6, '#4a4a54'), 0, 0.03, 8)); for (let x = -28; x < 30; x += 4) s.add(at(box(1.8, 0.06, 0.15, '#ffffff'), x, 0.05, 8));
    const h = WD.house('#ffe0b0', '#3a8ab0', { door: '#e0303c' }); at(h, 0, 0, -3); s.add(h);
    for (const [x, z] of [[-6, -1], [6.5, -2], [-9, 2], [10, 1]]) { const p = WD.palm(6 + (x % 3), Math.abs(x)); at(p, x, 0, z); s.add(p); }
    const van = WD.car('#e0303c', { sign: 'PIZZA', van: false }); at(van, -6, 0, 7.6); s.add(van);
    const del = WD.person(DEL); s.add(del.root); const las = WD.person(LAS); WD.hair(las, '#2a1a10', 'none'); s.add(las.root);
    const boxes = new THREE.Group(); for (let k = 0; k < 2; k++) { const b = box(1.0, 0.16, 1.0, '#f4ead2'); b.position.y = k * 0.17; boxes.add(b); const l = box(0.6, 0.01, 0.4, '#e0303c'); l.position.y = k * 0.17 + 0.085; boxes.add(l); } s.add(boxes);
    const sp = []; for (let k = 0; k < 16; k++) { const m = sph(0.05, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(m); sp.push(m); }
    WD.clouds(s, { y: 22, z: -60, color: '#ffd8c0' }); WD.sunDisk(s, -30, 14, -90, 9, '#ffb070');
    s.userData.update.push((t, sh) => {
      const late = sh.t > 30;   // "proved it works" shot
      const walk = clamp((t - 23.0) / 1.6);
      const doorZ = -3 + 3 + 0.9;
      if (!late) {
        at(van, lerp(-18, -8.5, ease(t, 22.9, 0.9)), 0, 7.6);
        at(del.root, lerp(-3.2, 0.6, walk), 0, lerp(7.0, doorZ + 0.9, walk), 0, walk < 1 ? Math.atan2(0.6 + 3.2, doorZ + 0.9 - 7.0) * 0 + Math.PI * 0.9 : Math.PI);
        del.pose({ mood: 'happy', walk: walk < 1 ? 1 : 0, armL: [75, 10, 60], armR: [75, 10, 60], look: [0, 0] }, t);
        at(las.root, 0.6, 0, doorZ - 0.3); las.root.visible = t > 24.0;
        las.pose({ mood: t > 24.3 ? 'laugh' : 'shock', armL: [100, 20, 30], armR: [100, 20, 30], look: [0, 0] }, t);
        const hd = del.handPos(0), hd2 = del.handPos(1); boxes.position.set((hd.x + hd2.x) / 2, (hd.y + hd2.y) / 2 + 0.05, (hd.z + hd2.z) / 2 + 0.1); boxes.rotation.set(0, 0, 0);
        del.root.visible = true; sp.forEach((m) => (m.visible = false));
      } else {
        del.root.visible = false; las.root.visible = true; at(van, -18, 0, 7.6);
        at(las.root, 0.6, 0, doorZ + 0.8); las.pose({ mood: 'laugh', armL: [55, 15, 50], armR: [55, 15, 50], look: [0, 5], bob: 6 }, t);
        const a = las.handPos(0), b = las.handPos(1); boxes.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 + 0.08, (a.z + b.z) / 2 + 0.1);
        sp.forEach((m, k) => { m.visible = true; const an = k * 0.4 + t * 1.5; m.position.set(boxes.position.x + Math.cos(an) * 1.3, boxes.position.y + Math.sin(an * 1.7) * 0.6 + 0.3, boxes.position.z + Math.sin(an) * 0.6); m.scale.setScalar(0.5 + Math.abs(Math.sin(t * 5 + k))); });
      }
    });
    return s;
  }
  S.door = door();

  // ---------- CHART: price climbing (sunset studio) ----------
  function chart() {
    const s = WD.makeScene('night', { fogNear: 40, fogFar: 160 }); WD.stars(s, 300);
    s.add(at(box(60, 0.2, 60, '#14103a', { map: WD.noiseTex('#1a1448', 20, 20, 0.1, 3) }), 0, -0.1, 0));
    // grid wall
    const gt = WD.dynTex(1024, 1024); gt.draw((x, w, h) => { x.fillStyle = '#0c0a2a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3a8a'; x.lineWidth = 4; for (let k = 0; k <= 16; k++) { x.beginPath(); x.moveTo(k * 64, 0); x.lineTo(k * 64, h); x.stroke(); x.beginPath(); x.moveTo(0, k * 64); x.lineTo(w, k * 64); x.stroke(); } });
    s.add(at(mesh(new THREE.PlaneGeometry(30, 30), WD.screenMat(gt, 0.5), { cast: false }), 0, 15, -6));
    // line built of segments
    const pts = []; for (let k = 0; k <= 60; k++) { const u = k / 60; pts.push(new THREE.Vector3(-12 + u * 24, 0.6 + 26 * Math.pow(u, 3.2) + Math.sin(k * 1.7) * 0.35 * u, -4)); }
    const segs = []; for (let k = 0; k < 60; k++) { const a = pts[k], b = pts[k + 1]; const l = a.distanceTo(b); const c = cyl(0.14, 0.14, l, '#3bff8a', { emissive: '#2aff6a', ei: 2.2, seg: 8 }); c.position.copy(a).add(b).multiplyScalar(0.5); c.lookAt(b); c.rotateX(Math.PI / 2); s.add(c); segs.push(c); }
    const head = WD.coin(0.9); s.add(head);
    const dt = WD.dynTex(1024, 320); const tag = priceTag(dt, 5.2, 1.62); s.add(tag);
    // tiny coin on podium (the "experiment")
    const pod = cyl(1.4, 1.6, 1.2, '#f4f0e8', { seg: 40 }); at(pod, 0, 0.6, 2); s.add(pod);
    const small = WD.coin(0.35); s.add(small);
    const sign = WD.textPlane(['WEIRD INTERNET', 'EXPERIMENT'], 4.2, 1.4, { bg: '#ffffff', fg: '#7a3ac8', font: 'bold 84px DejaVu Sans', border: '#7a3ac8', w: 900, h: 300 }); at(sign, 0, 3.6, 0.4); s.add(sign);
    const shop = WD.person(SHOP); s.add(shop.root);
    const cash = WD.textPlane(['CASH ONLY'], 2.2, 0.8, { bg: '#ffd23f', fg: '#e0303c', font: 'bold 96px DejaVu Sans', border: '#e0303c', w: 600, h: 220 }); s.add(cash);
    WD.pointLamp(s, 0, 6, 6, '#c8b0ff', 30, 20, false); WD.pointLamp(s, 6, 3, 4, '#ff6ac8', 20, 16, false);
    s.userData.update.push((t, sh) => {
      const climb = sh.t >= 39;
      const u = climb ? clamp((t - 39.6) / 4.6) : 0.02;
      const n = Math.max(1, Math.floor(u * 60)); segs.forEach((c, k) => (c.visible = climb && k < n));
      const p = pts[Math.min(60, n)]; head.visible = climb; at(head, p.x, p.y + 1.0, p.z + 0.4, 0, t * 2, 0);
      let v = 0.004; if (t > 41.0) v = 1; if (t > 41.8) v = 1000; if (t > 42.9) v = 10000 + 50000 * clamp((t - 42.9) / 1.4);
      dt.draw((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2aa05a'; x.lineWidth = 14; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#1a7a3a'; x.font = 'bold 150px DejaVu Sans'; x.textAlign = 'center'; x.fillText(money(v), w / 2, 215); }, Math.round(v));
      tag.visible = true;
      if (climb) { at(tag, p.x - 1.2, p.y + 3.3, p.z + 1.2); tag.scale.setScalar(1); } else { at(tag, 0, 3.1, 2.3); tag.scale.setScalar(0.4); }
      pod.visible = small.visible = sign.visible = !climb && sh.t < 29.5; tag.visible = climb || sh.t < 29.5;
      at(small, 0, 1.6 + 0.1 * Math.sin(t * 3), 2, 0, t * 1.5, 0);
      shop.root.visible = cash.visible = !climb && sh.t >= 29.5;
      at(shop.root, 1.2, 0, 2.5, 0, -0.3); shop.pose({ mood: 'angry', armL: [120, 30, 60], armR: [100 + 20 * Math.sin(t * 8), 40, 30], look: [-15, 0], talk: true }, t);
      at(cash, -0.6, 3.0, 2.8, 0, 0.2);
      if (!climb && sh.t >= 29.5) { small.visible = true; at(small, -1.2, 1.4 + 0.1 * Math.sin(t * 3), 3.2, 0, t * 1.5, 0); }
    });
    return s;
  }
  S.chart = chart();

  // ---------- PARTY: Bitcoin Pizza Day street celebration ----------
  function party() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#d8c8a8', 200, 30);
    const shopW = new THREE.Group();
    shopW.add(at(box(14, 7, 1, '#f4e0b8', { map: WD.bricksTex('#e8a06a', 6, 3) }), 0, 3.5, -6));
    shopW.add(at(mesh(new THREE.BoxGeometry(5, 3, 0.1), WD.mat('#bfe6ff', { emissive: '#ffd890', ei: 0.4 })), -3.5, 2.2, -5.45));
    shopW.add(at(box(2, 3, 0.15, '#2a8a4a'), 2.5, 1.5, -5.42));
    const sg = WD.textPlane(['PIZZA'], 6, 1.4, { bg: '#e0303c', fg: '#ffffff', font: 'bold 150px DejaVu Sans', border: '#ffd23f', w: 900, h: 220 }); at(sg, 0, 5.6, -5.4); shopW.add(sg);
    for (let k = 0; k < 7; k++) shopW.add(at(box(2, 0.1, 1.4, k % 2 ? '#ffffff' : '#e0303c'), -6 + k * 2, 4.1, -4.8, -0.4));
    s.add(shopW);
    const ban = WD.textPlane(['BITCOIN PIZZA DAY', 'MAY 22'], 9, 2.6, { bg: '#ffb020', fg: '#ffffff', font: 'bold 110px DejaVu Sans', border: '#7a3ac8', w: 1100, h: 320 }); at(ban, 0, 8.3, -4.5); s.add(ban);
    for (const x of [-4.6, 4.6]) s.add(at(cyl(0.08, 0.08, 9, '#5a5a64'), x, 4.5, -4.6));
    const cr = WD.crowd(s, 14, { x0: -6, x1: 6, z0: -3.5, z1: 1.5, seed: 8 });
    const slices = cr.map(() => { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.5, 0.18); sh.lineTo(0.5, -0.18); sh.closePath(); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), WD.mat('#ffd860')); g.add(m); g.add(at(box(0.08, 0.4, 0.06, '#d8963c'), 0.5, 0, 0.02)); s.add(g); return g; });
    const conf = WD.confetti(s, { n: 600, cx: 0, cy: 2, cz: -1, w: 16, h: 11, d: 9 });
    const balloons = []; for (let k = 0; k < 10; k++) { const b = sph(0.45, ['#ff3b5c', '#ffd23f', '#3bceac', '#4a8af4', '#c86aff'][k % 5], { rough: 0.2, seg: 20 }); b.scale.y = 1.2; s.add(b); balloons.push(b); }
    WD.clouds(s, { y: 24, z: -50 });
    s.userData.update.push((t) => {
      cr.cheer(t); conf.userData.update(t);
      cr.forEach((p, k) => { const h = p.handPos(k % 2); slices[k].position.set(h.x, h.y + 0.1, h.z + 0.05); slices[k].rotation.set(0, 0, Math.PI / 2 + Math.sin(t * 3 + k) * 0.3); });
      balloons.forEach((b, k) => at(b, -7 + k * 1.6, 6 + Math.sin(t * 1.5 + k) * 0.3 + (k % 3) * 0.6, -4 + (k % 2)));
    });
    return s;
  }
  S.party = party();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// room: Laszlo seated at (-1.3,*, -1.0) facing -z toward CRT at (-1.4,1.51,-2.9); cali: Jeremy (0.8,*,-1.0) facing -z.
// door: house front door at x 0.6, z 0.9 (Laszlo stands there), street z 8.
export const SHOTS = [
  { s: 'hero', t: 0.0, from: P([0, 11.5, 7.5], [0, 0, 0.2], 40), to: P([0, 9.2, 5.8], [0, 0, 0.2], 38) },
  { s: 'vault', t: 2.4, from: P([0, 4, 20], [0, 5, 0], 44), to: P([0, 10, 16], [0, 8.5, 0], 44) },
  { s: 'room', t: 4.9, from: P([3.5, 3.6, 4.5], [-1.2, 2.4, -2.4], 46), to: P([2.8, 3.4, 3.5], [-1.2, 2.4, -2.4], 44) },
  { s: 'room', t: 7.4, from: P([1.6, 3.4, -4.0], [-1.3, 2.9, -1.0], 40), to: P([1.2, 3.3, -3.6], [-1.3, 2.9, -1.0], 38) },
  { s: 'room', t: 10.5, from: P([0.3, 3.5, -0.6], [-1.4, 2.4, -2.65], 50), to: P([0.1, 3.3, -1.0], [-1.4, 2.4, -2.65], 46) },
  { s: 'room', t: 13.4, from: P([-0.2, 2.6, -0.9], [-1.4, 2.4, -2.65], 54), to: P([-0.35, 2.55, -1.15], [-1.4, 2.4, -2.65], 50) },
  { s: 'roomN', t: 16.0, from: P([1.4, 3.2, -4.0], [-1.3, 2.7, -1.0], 40), to: P([0.8, 3.0, -3.6], [-1.3, 2.7, -1.0], 36) },
  { s: 'cali', t: 17.6, from: P([3.4, 3.8, -4.4], [0.8, 2.6, -1.0], 46), to: P([3.0, 3.6, -4.2], [0.8, 2.6, -1.0], 44) },
  { s: 'cali', t: 19.8, from: P([-1.8, 3.4, -4.0], [0.8, 3.0, -1.0], 40), to: P([-1.4, 3.3, -3.6], [0.8, 3.0, -1.0], 38) },
  { s: 'door', t: 22.9, from: P([-4, 4.2, 16], [-1, 1.8, 3], 44), to: P([-1, 3.6, 13], [0, 1.8, 2], 42) },
  // You see (turn): the weird experiment
  { s: 'chart', t: 25.2, from: P([0, 4.5, 12], [0, 2.2, 1], 42), to: P([0, 3.6, 9.5], [0, 2.0, 1.5], 40) },
  { s: 'chart', t: 28.1, from: P([0, 2.8, 8.4], [0, 2.3, 2], 34), to: P([0, 2.6, 7.4], [0, 2.3, 2], 32) },
  { s: 'chart', t: 29.9, from: P([-2.5, 3.6, 11.5], [0.2, 2.2, 2.5], 42), to: P([-2.0, 3.4, 10.4], [0.2, 2.2, 2.5], 40) },
  { s: 'door', t: 32.3, from: P([3.5, 3.4, 8.5], [0.6, 2.2, 1.7], 40), to: P([2.6, 3.2, 7.0], [0.6, 2.2, 1.7], 36) },
  { s: 'hero', t: 35.6, from: P([5, 5.0, 11], [0, 2.6, -1], 44), to: P([-3, 4.8, 11.5], [0, 2.8, -1], 44) },
  // price climbs
  { s: 'chart', t: 39.5, from: P([-14, 3, 14], [-8, 3, -4], 46), to: P([10, 26, 22], [9, 20, -4], 50) },
  // You see (reveal): pile grows
  { s: 'vault', t: 44.4, from: P([14, 3, 14], [0, 3, 0], 44), to: P([0, 6, 20], [0, 6.5, 0], 46) },
  { s: 'vault', t: 47.4, from: P([-6, 8, 22], [0, 6.5, 0], 46), to: P([-3, 8.5, 21], [0, 7, 0], 46) },
  { s: 'party', t: 50.2, from: P([0, 5, 16], [0, 4.5, -3], 46), to: P([0, 4.2, 12], [0, 4.0, -3], 44) },
  { s: 'party', t: 52.8, from: P([-5, 3.4, 6], [0, 2.6, -1], 42), to: P([4, 3.4, 6], [0, 2.6, -1], 42) },
  { s: 'hero', t: 54.5, from: P([3.6, 3.4, 6.4], [1.0, 1.6, 0.8], 40), to: P([3.4, 3.8, 6.0], [1.0, 2.0, 0.8], 38) },
];
