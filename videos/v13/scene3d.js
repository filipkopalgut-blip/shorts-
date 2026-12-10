// Kami-Shirataki (Hokkaido, until March 2016): a station kept open for one schoolgirl.  3D scenes.
export const DUR = 59.3;

const GIRL = { coat: '#1a2a5a', pants: '#1a1a2a', tie: '#e0303c', buttons: null, skin: '#fbe6d4' };
const COND = { coat: '#1a2a5a', hat: 'postal', hatColor: '#1a2a5a', pants: '#1a2a5a', buttons: '#e0c050', mustache: '#2a1e1a' };
const BOSS = { coat: '#4a4a5a', tie: '#2a6ad0', glasses: true, pants: '#3a3a44', buttons: null, mustache: '#9a9a9a' };
const STAFF = { coat: '#2a3040', tie: '#e0303c', pants: '#2a3040', buttons: null, skin: '#f6d8c0' };
const STAFF2 = { coat: '#3a3a3a', tie: '#2a9a5a', pants: '#3a3a3a', buttons: null, glasses: true };
const PRIN = { coat: '#2a2a2a', tie: '#c8a040', pants: '#2a2a2a', buttons: null, glasses: true, mustache: '#d8d8d8' };
const JPF = '"WenQuanYi Zen Hei"';

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, ease, lerp, clamp } = WD;
  const S = {};

  // ---------- characters ----------
  function girl() {
    const p = WD.person(GIRL); WD.hair(p, '#24160f', 'bob'); p.brows.forEach((b) => (b.visible = false));
    const skirt = mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.55, 16, 1, true), mat('#1a2a5a', { extra: { side: THREE.DoubleSide } }));
    skirt.position.y = 0.95; p.g.add(skirt);
    const collar = mesh(new THREE.BoxGeometry(0.9, 0.06, 0.5), mat('#f4f4f8')); collar.position.set(0, 1.72, -0.15); p.g.add(collar);
    const scarf = mesh(new THREE.TorusGeometry(0.33, 0.11, 10, 24), mat('#e0303c')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.78; p.g.add(scarf);
    for (let k = 0; k < 3; k++) p.g.add(at(box(0.18, 0.06, 0.06, '#ffffff'), 0.18, 1.55 - k * 0.12, 0.34));
    const tail = box(0.2, 0.5, 0.08, '#e0303c'); tail.position.set(0.22, 1.45, 0.36); tail.rotation.z = 0.15; p.g.add(tail);
    for (const sx of [-1, 1]) p.head.add(at(sph(0.17, '#ff8ab0', { seg: 14 }), sx * 0.74, 0.05, 0));  // earmuffs
    p.head.add(at(mesh(new THREE.TorusGeometry(0.76, 0.04, 8, 30, Math.PI), mat('#ff8ab0')), 0, 0.05, -0.1));
    const bag = new THREE.Group(); bag.add(box(0.55, 0.42, 0.16, '#2a1a12')); bag.add(at(box(0.5, 0.04, 0.17, '#c8a040'), 0, 0.12, 0)); p.root.add(bag);
    p.bag = bag; return p;
  }
  function placeBag(p, side = 1) { const h = p.handPos(side); const v = p.root.worldToLocal(h.clone()); p.bag.position.set(v.x, v.y - 0.25, v.z); }

  // ---------- props ----------
  function train(lit = false) {
    const g = new THREE.Group();
    const white = mat('#f2f4ee', { rough: 0.35 }), green = mat('#22985a', { rough: 0.4 }), lime = mat('#8ad06a', { rough: 0.4 }), dark = mat('#2a2e36', { rough: 0.5 });
    g.add(at(mesh(new THREE.BoxGeometry(24, 3.4, 3.4), white), 0, 2.6, 0));
    for (const z of [-1.71, 1.71]) {
      g.add(at(mesh(new THREE.BoxGeometry(24.02, 0.28, 0.04), green), 0, 2.05, z));
      g.add(at(mesh(new THREE.BoxGeometry(24.02, 0.14, 0.04), lime), 0, 1.8, z));
    }
    g.add(at(mesh(new THREE.BoxGeometry(24, 0.35, 2.7), mat('#b8bcc4', { rough: 0.5 })), 0, 4.42, 0));
    for (const z of [-1.35, 1.35]) g.add(at(cyl(0.36, 0.36, 24, '#e8eae4', { seg: 16 }), 0, 4.3, z, 0, 0, Math.PI / 2));
    g.add(at(box(23.8, 0.25, 2.8, '#ffffff', { rough: 0.9 }), 0, 4.7, 0));   // snow on roof
    for (const x of [-6, 2, 8]) g.add(at(box(1.6, 0.45, 1.4, '#c8ccd2'), x, 4.85, 0));
    // windows
    const winM = mat(lit ? '#ffe2a8' : '#9ec8e8', { emissive: lit ? '#ffcf80' : '#4a7aa0', ei: lit ? 1.8 : 0.35, rough: 0.15 });
    for (const z of [-1.72, 1.72]) for (let x = -10.5; x <= 10.5; x += 1.9) {
      if (Math.abs(x - 6) < 1.3 || Math.abs(x + 7) < 1.3) continue;
      g.add(at(mesh(new THREE.BoxGeometry(1.4, 1.1, 0.05), winM), x, 3.2, z));
    }
    // doors (+z side, slide open)
    const doors = [];
    for (const x of [6, -7]) {
      g.add(at(box(1.9, 2.9, 0.05, '#1a1a1e'), x, 2.45, 1.715));
      const d = new THREE.Group(); d.position.set(x, 2.45, 1.74); g.add(d);
      d.add(box(1.7, 2.8, 0.08, '#e8eae4')); d.add(at(mesh(new THREE.BoxGeometry(0.9, 1.0, 0.04), winM), 0, 0.55, 0.04)); d.add(at(box(1.7, 0.2, 0.09, '#22985a'), 0, -0.4, 0));
      doors.push(d);
    }
    // front cab (+x)
    const front = new THREE.Group(); front.position.set(12.02, 0, 0); g.add(front);
    front.add(at(box(0.06, 3.4, 3.4, '#f2f4ee'), 0, 2.6, 0));
    for (const z of [-0.85, 0.85]) front.add(at(mesh(new THREE.BoxGeometry(0.05, 1.1, 1.4), mat('#2a3a4a', { rough: 0.1, metal: 0.3 })), 0.03, 3.3, z));
    front.add(at(box(0.07, 0.5, 3.4, '#22985a'), 0.02, 2.05, 0));
    const lamps = [];
    for (const z of [-1.1, 1.1]) { const l = sph(0.2, '#fff6d0', { emissive: '#fff0b0', ei: lit ? 5 : 1.2, seg: 16 }); at(l, 0.06, 1.45, z, 0, 0, 0, [0.4, 1, 1]); front.add(l); lamps.push(l); }
    const dest = WD.textPlane('普通 LOCAL', 1.8, 0.38, { bg: '#101418', fg: '#ffb030', font: `bold 64px ${JPF}`, border: null, w: 512, h: 110 });
    at(dest, 0.06, 4.1, 0, 0, Math.PI / 2); front.add(dest);
    front.add(at(box(0.5, 0.4, 3.0, '#2a2e36'), 0.2, 0.75, 0));  // skirt / snowplow
    // bogies
    for (const x of [-8, 8]) { g.add(at(mesh(new THREE.BoxGeometry(3, 0.6, 2.6), dark), x, 0.65, 0)); for (const dx of [-0.9, 0.9]) for (const z of [-1.2, 1.2]) g.add(at(cyl(0.45, 0.45, 0.2, '#3a3e46', { metal: 0.6 }), x + dx, 0.5, z, Math.PI / 2)); }
    g.add(at(box(22, 0.5, 2.8, '#3a3e46'), 0, 0.95, 0));
    g.userData = { doors, lamps };
    g.openDoors = (u) => doors.forEach((d, i) => { d.position.x = [6, -7][i] + 1.7 * u; d.position.z = 1.74 + 0.06 * Math.min(1, u * 4); });
    return g;
  }
  function track(s, len = 140) {
    for (const z of [-0.75, 0.75]) s.add(at(box(len, 0.14, 0.12, '#7a7e86', { metal: 0.7, rough: 0.35 }), 0, 0.32, z));
    for (let x = -len / 2; x < len / 2; x += 1.1) s.add(at(box(0.35, 0.14, 2.4, '#5a4632'), x, 0.2, 0));
    s.add(at(box(len, 0.16, 3.2, '#cfd6e2'), 0, 0.08, 0));
  }
  function stationSign() {
    const g = new THREE.Group();
    for (const x of [-1.3, 1.3]) g.add(at(cyl(0.07, 0.07, 3.2, '#2a2e36'), x, 1.6, 0));
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1024, 512);
    x.fillStyle = '#22985a'; x.fillRect(0, 300, 1024, 26);
    x.fillStyle = '#1a1a1e'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `bold 190px ${JPF}`; x.fillText('上白滝', 512, 160);
    x.font = 'bold 76px DejaVu Sans'; x.fillText('KAMI-SHIRATAKI', 512, 410);
    x.strokeStyle = '#2a2e36'; x.lineWidth = 16; x.strokeRect(8, 8, 1008, 496);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    g.add(at(mesh(new THREE.PlaneGeometry(3.0, 1.5), mat('#ffffff', { map: t, rough: 0.6 })), 0, 2.6, 0.08));
    g.add(at(box(3.1, 1.6, 0.1, '#2a2e36'), 0, 2.6, 0));
    g.add(at(box(3.2, 0.15, 0.5, '#ffffff', { rough: 0.9 }), 0, 3.45, 0));   // snow on top
    return g;
  }
  function vending(lit) {
    const g = new THREE.Group();
    g.add(at(box(1.2, 2.3, 0.9, '#e0303c', { rough: 0.3 }), 0, 1.15, 0));
    const panel = mesh(new THREE.BoxGeometry(1.0, 1.0, 0.04), mat('#eaf6ff', { emissive: '#cfe8ff', ei: lit ? 1.8 : 0.6 })); panel.position.set(0, 1.55, 0.46); g.add(panel);
    const cols = ['#2a8ad0', '#f2c14e', '#2aa05a', '#e0603c', '#8a4ac8', '#ffffff'];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) g.add(at(cyl(0.05, 0.05, 0.2, cols[(r + c) % 6], { seg: 10 }), -0.38 + c * 0.15, 1.2 + r * 0.32, 0.5));
    g.add(at(box(0.6, 0.18, 0.05, '#1a1a1e'), 0, 0.5, 0.46));
    g.add(at(box(1.25, 0.12, 0.95, '#ffffff'), 0, 2.36, 0));
    return g;
  }
  function shelter() {
    const g = new THREE.Group(); const wood = mat('#8a5a34', { map: WD.planksTex('#8a5a34', 2, 2, 4) });
    g.add(at(mesh(new THREE.BoxGeometry(3.2, 2.6, 0.15), wood), 0, 1.3, -1.1));
    for (const x of [-1.55, 1.55]) g.add(at(mesh(new THREE.BoxGeometry(0.15, 2.6, 2.3), wood), x, 1.3, 0));
    const roof = box(3.8, 0.2, 2.9, '#c8323c'); at(roof, 0, 2.75, 0.1, 0.12); g.add(roof);
    g.add(at(box(3.8, 0.35, 2.9, '#ffffff', { rough: 0.9 }), 0, 3.0, 0.05, 0.12));
    g.add(at(box(2.6, 0.12, 0.6, '#6a4024'), 0, 0.75, -0.7));
    const win = WD.windowPane(0.9, 0.7, '#ffe2a8', '#f4ead2', 0.8); at(win, 0, 1.8, -1.0); g.add(win);
    return g;
  }
  function timetable() {
    const g = new THREE.Group(); g.add(at(cyl(0.06, 0.06, 1.9, '#2a2e36'), 0, 0.95, -0.1));
    const p = WD.textPlane(['時刻表  TIMETABLE', '→ SCHOOL  07:04', '← HOME    17:13'], 1.9, 1.3, { bg: '#fdfaf0', fg: '#1a2a5a', font: `bold 58px ${JPF}`, border: '#22985a', w: 640, h: 440 });
    at(p, 0, 2.5, 0.05); g.add(p); g.add(at(box(2.0, 1.4, 0.06, '#22985a'), 0, 2.5, 0));
    g.add(at(box(2.1, 0.12, 0.3, '#ffffff'), 0, 3.25, 0));
    return g;
  }
  function stationWorld(kind) {
    const night = kind === 'night', sunset = kind === 'sunset';
    const s = WD.makeScene(kind, { fogNear: 35, fogFar: 150 });
    if (night) { s.fog.color.set('#24306a'); }
    WD.ground(s, '#eef3fb', 300, 50);
    track(s);
    // platform
    s.add(at(box(20, 0.95, 3.3, '#b8b2a8', { map: WD.noiseTex('#b8b2a8', 6, 2, 0.15, 2) }), 0, 0.48, 3.55));
    s.add(at(box(20, 0.06, 3.3, '#8a5a34', { map: WD.planksTex('#8a5a34', 7, 1, 3) }), 0, 0.98, 3.55));
    s.add(at(box(20, 0.08, 0.3, '#f2c14e'), 0, 1.02, 2.15));   // yellow edge line
    for (let k = 0; k < 9; k++) s.add(at(sph(0.6 + (k % 3) * 0.2, '#ffffff', { rough: 0.9, seg: 14 }), -9.5 + k * 2.4, 0.9, 5.5, 0, 0, 0, [1.4, 0.35, 1]));  // snow drifts
    const sh = shelter(); at(sh, -8.3, 1.0, 4.6); s.add(sh);
    const sign = stationSign(); at(sign, -3.2, 1.0, 4.6); s.add(sign);
    const vm = vending(night || sunset); at(vm, -6.0, 1.0, 4.6); s.add(vm);
    s.add(at(box(1.8, 0.12, 0.5, '#6a4024'), 0.4, 1.55, 4.6)); for (const x of [-0.3, 1.1]) s.add(at(box(0.1, 0.55, 0.45, '#3a2a1a'), x, 1.27, 4.6));
    const tt = timetable(); at(tt, 9.1, 1.0, 4.8); s.add(tt);
    // lamp + platform clock
    const lamp = new THREE.Group(); s.add(lamp); lamp.position.set(-1.4, 1.0, 4.8);
    lamp.add(at(cyl(0.08, 0.1, 4.2, '#2a2e36', { metal: 0.4 }), 0, 2.1, 0));
    lamp.add(at(box(0.9, 0.1, 0.4, '#2a2e36'), -0.35, 4.2, 0));
    const bulb = sph(0.22, '#fff2c0', { emissive: '#ffd27a', ei: night ? 4 : (sunset ? 2 : 0.4), seg: 16 }); at(bulb, -0.7, 4.0, 0); lamp.add(bulb);
    const lampL = night ? WD.pointLamp(s, -2.1, 4.9, 4.6, '#ffcf80', 40, 16, false) : null;
    const clk = new THREE.Group(); clk.position.set(0, 3.6, 0.15); lamp.add(clk);
    clk.add(mesh(new THREE.CircleGeometry(0.4, 32), mat('#ffffff', { emissive: '#ffffff', ei: night ? 0.6 : 0.1 }))); clk.add(mesh(new THREE.TorusGeometry(0.4, 0.05, 8, 32), mat('#2a2e36')));
    const hh = box(0.05, 0.22, 0.02, '#1a1a1a'); hh.geometry.translate(0, 0.1, 0); hh.position.z = 0.02; clk.add(hh);
    const mh = box(0.035, 0.32, 0.02, '#1a1a1a'); mh.geometry.translate(0, 0.15, 0); mh.position.z = 0.03; clk.add(mh);
    // landscape
    const r = (k) => (Math.sin(k * 91.7) * 0.5 + 0.5);
    for (let k = 0; k < 70; k++) { const h = 4 + r(k) * 5; const p = WD.pine(h, k % 3 ? '#2f6a4a' : '#3a7a52', true); const side = k % 2 ? -1 : 1; let px = -60 + r(k + 3) * 120; if (side > 0 && Math.abs(px) < 18) px += px < 0 ? -20 : 20; at(p, px, 0, side < 0 ? -6 - r(k + 7) * 40 : 9 + r(k + 9) * 30); s.add(p); }
    WD.mountains(s, { z: -110, n: 10, spread: 280, h: 45, color: night ? '#2a3466' : (sunset ? '#7a5a8a' : '#6a82a8'), snow: night ? '#c8d4f0' : '#ffffff' });
    if (!night) WD.clouds(s, { n: 9, y: 42, z: -70, spread: 220, color: sunset ? '#ffc0a0' : '#ffffff', ei: sunset ? 0.5 : 0.3, size: 9 });
    if (sunset) WD.sunDisk(s, -45, 12, -130, 9, '#ffb060');
    if (night) { WD.stars(s, 260, 130); const moon = WD.sunDisk(s, 40, 50, -120, 5, '#fff4d8'); }
    const snow = WD.snowfall(s, { n: night ? 2600 : 1400, w: 50, h: 18, d: 40, cz: 4, size: night ? 0.13 : 0.1, speed: night ? 2.2 : 1.0, wind: night ? 1.6 : 0.3 });
    const tr = train(night || sunset); s.add(tr);
    const g = girl(); s.add(g.root);
    const cd = WD.person(COND); s.add(cd.root);
    // closing decorations (night ending)
    const closed = new THREE.Group(); s.add(closed); closed.visible = false;
    const ban = WD.textPlane(['ありがとう', 'THANK YOU · 1947–2016'], 3.4, 0.9, { bg: '#e0303c', fg: '#ffffff', font: `bold 52px ${JPF}`, border: '#ffffff', w: 900, h: 240 });
    at(ban, -3.2, 2.35, 4.75, 0, 0, -0.06); closed.add(ban);
    const flw = ['#ff6a9a', '#ffd23a', '#ffffff', '#ff8a3a', '#c86aff'];
    for (let k = 0; k < 12; k++) closed.add(at(sph(0.12, flw[k % 5], { seg: 10, emissive: flw[k % 5], ei: 0.3 }), -4.2 + (k % 6) * 0.35, 1.15 + Math.floor(k / 6) * 0.15, 4.2));
    s.userData.st = { tr, g, cd, bulb, lampL, hh, mh, snow, closed, sign };
    s.userData.update.push((t) => { snow.userData.update(t); hh.rotation.z = -t * 0.05; mh.rotation.z = -t * 0.6; });
    return s;
  }

  // ---------- STATION DAY ----------
  S.stD = stationWorld('day');
  S.stD.userData.update.push((t) => {
    const { tr, g, cd } = S.stD.userData.st;
    // arrival 1: 0-3.3, departs 4.2; arrival 2: 11.7-13.4, doors 13.5, departs 16.9
    let x;
    if (t < 4.2) x = -70 * Math.pow(1 - ease(t, 0, 3.2), 2);
    else if (t < 11.6) x = 200;
    else if (t < 17.0) x = -70 * Math.pow(1 - ease(t, 11.6, 1.8), 2);
    else if (t < 23.0) x = 70 * Math.pow(ease(t, 17.0, 3.0), 2);
    else x = -70 * Math.pow(1 - ease(t, 23.0, 1.6), 2);
    tr.position.x = x;
    const doorU = t < 4.2 ? ease(t, 3.25, 0.6) : (t < 17 ? ease(t, 13.45, 0.6) * (1 - ease(t, 16.4, 0.4)) : ease(t, 24.6, 0.5));
    tr.openDoors(doorU);
    // girl
    let gx = 5.0, gz = 3.2, ry = Math.PI, walk = 0;
    if (t >= 23.0) { const u = clamp((t - 23.0) / 1.8); gx = lerp(1.5, 5.6, u); gz = 3.4; ry = Math.PI / 2; walk = u < 1 ? 1 : 0; }
    else if (t > 15.3 && t < 17) { const u = clamp((t - 15.3) / 1.0); gz = lerp(3.2, 1.6, u); gx = lerp(5.0, 6.0, u); walk = u < 1 ? 1 : 0; }
    at(g.root, gx, 1.0, gz, 0, ry);
    g.root.visible = !(t > 16.3 && t < 23.0);
    const wave = t > 1.9 && t < 4.2;
    g.pose({ walk, mood: t < 4.2 ? 'happy' : (t > 14 ? 'happy' : 'neutral'), armR: [10, 8, 20], armL: [12, 10, 30], look: t < 3.3 ? [-15 * Math.sin(t * 2), 4] : [0, 0], bob: walk ? 0 : 2 }, t);
    if (t < 3.3) g.root.rotation.y = 0;
    placeBag(g, 1);
    // conductor in door at second stop
    const cdOn = t > 13.8 && t < 16.4;
    cd.root.visible = cdOn;
    at(cd.root, 6.0 + tr.position.x, 1.0, 1.9, 0, 0.3);
    cd.pose({ armL: [80, 0, 110], armR: [10, 10, 10], mood: t > 15.3 ? 'happy' : 'neutral', look: t > 15.3 ? [-30, 0] : [-40, 10], talk: t > 15.4 && t < 16.2 }, t);
  });

  // ---------- STATION SUNSET (evening ride home) ----------
  S.stS = stationWorld('sunset');
  S.stS.userData.update.push((t) => {
    const { tr, g, cd } = S.stS.userData.st;
    const x = t < 29.0 ? -70 * Math.pow(1 - ease(t, 26.6, 1.0), 2) : 70 * Math.pow(ease(t, 29.4, 2.4), 2);
    tr.position.x = x; tr.openDoors(ease(t, 27.4, 0.4) * (1 - ease(t, 28.9, 0.4)));
    cd.root.visible = false;
    const u = clamp((t - 27.7) / 1.3);
    let gx = 6.0, gz = lerp(1.8, 3.6, u), ry = 0, walk = u > 0 && u < 1 ? 1 : 0;
    if (t > 29.0) { const v = clamp((t - 29.0) / 2.8); gx = lerp(6, -4, v); gz = 3.7; ry = -Math.PI / 2; walk = v < 1 ? 1 : 0; }
    at(g.root, gx, 1.0, gz, 0, ry);
    g.root.visible = t > 27.6;
    g.pose({ walk, mood: 'happy', armR: t > 28.4 && t < 29 ? [160, 30, 30] : [10, 8, 20], armL: [12, 10, 30] }, t);
    placeBag(g, 1);
  });

  // ---------- STATION NIGHT (blizzard + closing) ----------
  S.stN = stationWorld('night');
  S.stN.userData.update.push((t) => {
    const { tr, g, cd, bulb, lampL, closed } = S.stN.userData.st;
    let x;
    if (t < 45) x = -70 * Math.pow(1 - ease(t, 38.9, 2.2), 2);
    else if (t < 54.5) x = 200;
    else x = 75 * Math.pow(ease(t, 54.7, 3.0), 2);
    tr.position.x = x; tr.openDoors(t < 45 ? ease(t, 41.8, 0.5) : 0);
    cd.root.visible = t > 41.0 && t < 45; at(cd.root, 7.4, 1.0, 3.4, 0, -0.4);
    cd.pose({ armL: [95, 10, 120], armR: [10, 10, 10], mood: 'happy', look: [-20, 10] }, t);
    // girl: on bench studying (42.4-52) / waving goodbye at the end
    const end = t > 54.5;
    if (!end) {
      at(g.root, 0.4, 0.62, 4.35, 0, 0);
      g.pose({ armL: [60, 5, 80], armR: [60, 5, 80], mood: t > 49.9 ? 'happy' : 'neutral', look: [0, -18] }, t);
      g.legs.forEach((l) => (l.rotation.x = -1.4));
      g.root.visible = t > 41.9;
    } else {
      at(g.root, 2.2, 1.0, 3.4, 0, -0.3); g.root.visible = true;
      g.pose({ mood: t > 57.4 ? 'happy' : 'sad', armR: [160, 20, 20 + 30 * Math.sin(t * 8)], armL: [12, 10, 30], look: [10, 5] }, t);
    }
    book.visible = !end && g.root.visible; const hb = g.handPos(0).add(g.handPos(1)).multiplyScalar(0.5); book.position.set(hb.x, hb.y + 0.12, hb.z + 0.05);
    placeBag(g, 1); g.bag.visible = end;
    closed.visible = end;
    const off = t > 57.55;
    bulb.material = off ? mat('#555048') : bulb.material; if (lampL) lampL.intensity = off ? 0 : 40;
  });
  const book = new THREE.Group(); book.add(at(box(0.7, 0.05, 0.5, '#f8f4e8'), 0, 0, 0, -0.5)); book.add(at(box(0.72, 0.04, 0.52, '#2a8ad0'), 0, -0.03, 0, -0.5)); S.stN.add(book);
  const bulbOn = S.stN.userData.st.bulb.material;
  S.stN.userData.update.unshift((t) => { S.stN.userData.st.bulb.material = bulbOn; });

  // ---------- TRAIN INTERIOR ----------
  {
    const s = WD.makeScene('day', { fogNear: 20, fogFar: 90 }); S.car = s;
    WD.ground(s, '#eef3fb', 300, 50);
    const ins = new THREE.Group(); s.add(ins);
    ins.add(at(box(14, 0.2, 3.4, '#5a5e66'), 0, 0.9, 0));
    for (const z of [-1.7, 1.7]) {
      ins.add(at(box(14, 1.4, 0.12, '#e8eae4'), 0, 1.6, z));    // below windows
      ins.add(at(box(14, 0.7, 0.12, '#e8eae4'), 0, 4.15, z));   // above windows
      for (let x = -6.3; x <= 6.3; x += 2.1) ins.add(at(box(0.3, 1.5, 0.13, '#e8eae4'), x, 3.05, z));
    }
    ins.add(at(box(14, 0.12, 3.6, '#f4f4f0'), 0, 4.5, 0));
    for (let x = -5; x <= 5; x += 2.5) ins.add(at(box(1.6, 0.06, 0.2, '#ffffff', { emissive: '#ffffff', ei: 1.2 }), x, 4.42, 0));
    // box seats facing each other (green)
    for (let x = -6; x <= 6; x += 2.4) for (const z of [-1.0, 1.0]) {
      ins.add(at(box(0.9, 0.35, 1.2, '#2a8a5a'), x - 0.45, 1.35, z)); ins.add(at(box(0.18, 1.0, 1.2, '#2a8a5a'), x - 0.95, 1.85, z));
      ins.add(at(box(0.9, 0.35, 1.2, '#2a8a5a'), x + 0.65, 1.35, z)); ins.add(at(box(0.18, 1.0, 1.2, '#2a8a5a'), x + 1.15, 1.85, z));
    }
    for (let x = -5; x <= 5; x += 2.5) for (const z of [-1.4, 1.4]) ins.add(at(sph(0.08, '#f2c14e', { seg: 8 }), x, 3.9, z));   // hand straps
    const g = girl(); at(g.root, -0.3, 0.9, -1.0, 0, Math.PI / 2); s.add(g.root); g.legs.forEach((l) => (l.rotation.x = -1.4));
    const outside = new THREE.Group(); s.add(outside);
    for (let k = 0; k < 40; k++) { const p = WD.pine(5 + (k % 4), '#2f6a4a', true); p.position.set(-60 + k * 3.1, 0, (k % 2 ? -1 : 1) * (6 + (k % 5) * 2.5)); outside.add(p); }
    WD.mountains(s, { z: -90, n: 8, spread: 220, h: 40, color: '#6a82a8' });
    WD.clouds(s, { n: 8, y: 40, z: -60, spread: 200, size: 9 });
    const sn = WD.snowfall(s, { n: 900, w: 40, h: 14, d: 30, cz: 0, size: 0.1, speed: 1.0, wind: 6 });
    s.userData.update.push((t) => {
      outside.children.forEach((p, k) => { p.position.x = ((-60 + k * 3.1 - t * 9) % 124 + 124) % 124 - 62; });
      sn.userData.update(t);
      g.pose({ mood: 'happy', armL: [50, 10, 60], armR: [50, 10, 60], look: [-60 + 10 * Math.sin(t), 0], bob: 3 }, t); g.legs.forEach((l) => (l.rotation.x = -1.4));
      g.root.position.y = 0.6 + Math.sin(t * 11) * 0.01; placeBag(g, 1);
    });
  }

  // ---------- RAILWAY OFFICE ----------
  function office(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor');
    WD.room(s, { w: 16, d: 12, h: 6.5, wall: '#2a6a7a', motif: '#d8f0f0', floor: '#9a6a44', wains: '#3a2a20', kind: 'stripe' });
    // Hokkaido map
    const c = document.createElement('canvas'); c.width = 1024; c.height = 768; const x = c.getContext('2d');
    x.fillStyle = '#bfe2f4'; x.fillRect(0, 0, 1024, 768);
    x.fillStyle = '#e8f0d8'; x.beginPath(); x.moveTo(200, 90); x.bezierCurveTo(380, 40, 520, 200, 640, 230); x.bezierCurveTo(780, 260, 900, 250, 960, 300); x.bezierCurveTo(900, 420, 760, 520, 640, 560); x.bezierCurveTo(520, 640, 400, 560, 300, 620); x.bezierCurveTo(220, 700, 120, 690, 140, 600); x.bezierCurveTo(200, 460, 160, 300, 200, 90); x.fill();
    x.strokeStyle = '#22985a'; x.lineWidth = 12; x.beginPath(); x.moveTo(260, 380); x.lineTo(450, 330); x.lineTo(620, 300); x.lineTo(820, 330); x.stroke();
    x.fillStyle = '#1a1a2a'; x.font = `bold 44px ${JPF}`; x.fillText('北海道 HOKKAIDO', 300, 700);
    for (const [px, py] of [[260, 380], [450, 330], [820, 330]]) { x.beginPath(); x.arc(px, py, 14, 0, 7); x.fill(); }
    x.fillStyle = '#e0303c'; x.beginPath(); x.arc(620, 300, 24, 0, 7); x.fill(); x.font = `bold 40px ${JPF}`; x.fillText('上白滝', 560, 260);
    x.strokeStyle = '#3a2a20'; x.lineWidth = 14; x.strokeRect(7, 7, 1010, 754);
    const mt = new THREE.CanvasTexture(c); mt.colorSpace = THREE.SRGBColorSpace;
    s.add(at(mesh(new THREE.PlaneGeometry(5.2, 3.9), mat('#ffffff', { map: mt })), -2.6, 3.6, -5.92));
    // passenger chart
    const ch = document.createElement('canvas'); ch.width = 640; ch.height = 640; const y = ch.getContext('2d');
    y.fillStyle = '#fdfaf0'; y.fillRect(0, 0, 640, 640); y.fillStyle = '#1a2a5a'; y.font = `bold 46px ${JPF}`; y.textAlign = 'center'; y.fillText('PASSENGERS / DAY', 320, 70);
    [40, 26, 15, 8, 3, 1].forEach((v, i) => { y.fillStyle = i === 5 ? '#e0303c' : '#2a8ad0'; const h = v * 11; y.fillRect(50 + i * 95, 560 - h, 70, h); y.fillStyle = '#1a1a2a'; y.font = 'bold 36px DejaVu Sans'; y.fillText(String(v), 85 + i * 95, 545 - h); });
    y.fillStyle = '#e0303c'; y.font = 'bold 120px DejaVu Sans'; y.fillText('1', 560, 300);
    y.strokeStyle = '#1a2a5a'; y.lineWidth = 12; y.strokeRect(6, 6, 628, 628);
    const ct = new THREE.CanvasTexture(ch); ct.colorSpace = THREE.SRGBColorSpace;
    const chart = mesh(new THREE.PlaneGeometry(2.8, 2.8), mat('#ffffff', { map: ct })); at(chart, 3.3, 3.5, -5.92); s.add(chart);
    // decision board (appears later)
    const dec = WD.textPlane(['OPEN UNTIL', 'SHE', 'GRADUATES'], 2.8, 2.0, { bg: '#fff4d8', fg: '#22985a', font: 'bold 64px DejaVu Sans', border: '#22985a', w: 640, h: 460 });
    at(dec, 3.3, 3.5, -5.88); s.add(dec);
    // money chart (night): losing money
    const lost = WD.textPlane(['STATION PROFIT', '−¥ −¥ −¥', 'EVERY DAY'], 2.8, 2.0, { bg: '#fff0f0', fg: '#e0303c', font: `bold 66px ${JPF}`, border: '#e0303c', w: 640, h: 460 });
    at(lost, 3.3, 3.5, -5.87); s.add(lost);
    // desk, stamp, papers, plant, window
    s.add(at(box(4.4, 0.2, 2.0, '#6a3a20', { map: WD.planksTex('#6a3a20', 2, 1, 5) }), 0.3, 1.45, -0.6));
    for (const [px, pz] of [[-1.7, -1.4], [2.3, -1.4], [-1.7, 0.2], [2.3, 0.2]]) s.add(at(box(0.16, 1.45, 0.16, '#3a2010'), px, 0.72, pz));
    const paper = WD.textPlane(['上白滝', 'CLOSE?'], 0.9, 0.7, { bg: '#ffffff', fg: '#1a1a2a', font: `bold 70px ${JPF}`, border: '#1a1a2a', w: 400, h: 310 });
    at(paper, 0.4, 1.56, -0.4, -Math.PI / 2); s.add(paper);
    const stampMark = WD.textPlane('保留', 0.5, 0.5, { bg: '#ffffff', fg: '#e0303c', font: `bold 120px ${JPF}`, border: '#e0303c', w: 256, h: 256 });
    at(stampMark, 0.62, 1.565, -0.35, -Math.PI / 2, 0, 0.2); s.add(stampMark);
    const stamp = new THREE.Group(); stamp.add(at(cyl(0.07, 0.09, 0.35, '#c8323c'), 0, 0.2, 0)); stamp.add(at(cyl(0.12, 0.12, 0.08, '#1a1a1a'), 0, 0, 0)); s.add(stamp);
    const pot = new THREE.Group(); pot.add(at(cyl(0.3, 0.22, 0.5, '#e0703c'), 0, 0.25, 0)); for (let k = 0; k < 5; k++) pot.add(at(sph(0.3, '#3a9a4a'), Math.cos(k) * 0.2, 0.7 + (k % 2) * 0.25, Math.sin(k) * 0.2)); at(pot, -6.3, 0, -4.8); s.add(pot);
    const win = WD.windowPane(2.4, 2.4, night ? '#1a2a6a' : '#ffd0a0', '#f4ead2', night ? 0.6 : 1.4); at(win, 6.9, 3.6, -2, 0, -Math.PI / 2); s.add(win);
    for (const lx of [-3, 3]) WD.pointLamp(s, lx, 5.4, -1, '#ffe0b0', night ? 26 : 10, 16);
    const boss = WD.person(BOSS); WD.hair(boss, '#a8a8a8', 'none'); at(boss.root, 0.3, 0, -2.2); s.add(boss.root);
    const st1 = WD.person(STAFF); WD.hair(st1, '#1a1210', 'none'); at(st1.root, -2.6, 0, -1.4, 0, 0.6); s.add(st1.root);
    const st2 = WD.person(STAFF2); WD.hair(st2, '#3a2a1a', 'none'); at(st2.root, 3.1, 0, -1.6, 0, -0.6); s.add(st2.root);
    const photo = new THREE.Group(); s.add(photo);   // framed photo of the girl at the station
    photo.add(box(0.9, 1.1, 0.06, '#c8a040')); const pp = WD.textPlane(['上白滝', '♥'], 0.75, 0.95, { bg: '#bfe2f4', fg: '#e0303c', font: 'bold 120px DejaVu Sans', border: null, w: 256, h: 330 }); at(pp, 0, 0, 0.04); photo.add(pp);
    at(photo, -1.0, 1.9, -1.0, -0.25, 0.25);
    s.userData.update.push((t) => {
      dec.visible = !night && t > 33.9; chart.visible = !dec.visible && !night; lost.visible = night;
      stampMark.visible = !night && t > 33.5;
      const sh = (t > 32.9 && t < 33.6) ? Math.sin((t - 32.9) / 0.7 * Math.PI) : 0;
      const hp = boss.handPos(1); stamp.position.set(hp.x, hp.y - 0.15, hp.z);
      stamp.visible = !night && t > 32.0 && t < 34.0;
      if (!night) {
        const early = t < 30;
        boss.pose({ mood: early ? 'angry' : (t > 33.5 ? 'happy' : 'neutral'), armR: early ? [100, 20, 20] : [lerp(40, 75, sh), 5, 60], armL: [20, 10, 50], talk: (t > 18.0 && t < 20.4) || (t > 33.9 && t < 36.2), look: early ? [-20, 0] : [0, -15], lean: t > 32 ? 12 : 0 }, t);
        st1.pose({ mood: early ? 'sad' : 'happy', armL: early ? [70, 20, 90] : [140, 30, 20], armR: [10, 10, 10], look: [-20, 0] }, t);
        st2.pose({ mood: early ? 'neutral' : 'laugh', armR: early ? [90, 10, 0] : [150, 30, 20], armL: [10, 10, 10], look: [30, 0], talk: t > 20.3 && t < 22.5 }, t);
      } else {
        boss.pose({ mood: t > 49.9 ? 'happy' : 'smug', armL: [110, 60, 30], armR: [110, 60, 30], talk: t > 45.9 && t < 47.3, look: [0, 0] }, t);
        st1.pose({ mood: 'happy', armL: [10, 10, 10], armR: [10, 10, 10], look: [-30, 0] }, t);
        st2.pose({ mood: 'happy', armR: [90, 10, 0], armL: [10, 10, 10], look: [30, 0] }, t);
      }
    });
    return s;
  }
  S.off = office(false); S.offN = office(true);

  // ---------- GRADUATION ----------
  {
    const s = WD.makeScene('indoor', { bg: '#2a1a24' }); S.grad = s;
    WD.room(s, { w: 18, d: 12, h: 7, wall: '#f4f0e6', motif: '#e8dcc8', floor: '#c08a50', wains: '#8a5a34', kind: 'stripe' });
    // red & white curtain (kohaku)
    for (let k = 0; k < 18; k++) s.add(at(box(1.0, 2.0, 0.08, k % 2 ? '#ffffff' : '#e0303c'), -8.5 + k * 1.0, 1.0, -5.85));
    s.add(at(box(10, 0.9, 4, '#8a5a34', { map: WD.planksTex('#8a5a34', 3, 1, 2) }), 0, 0.45, -3.6));
    const ban = WD.textPlane(['卒業式', 'GRADUATION 2016'], 7.0, 2.0, { bg: '#ffffff', fg: '#1a2a5a', font: `bold 110px ${JPF}`, border: '#e0303c', w: 1200, h: 340 });
    at(ban, 0, 5.2, -5.85); s.add(ban);
    for (const sx of [-1, 1]) { const f = new THREE.Group(); for (let k = 0; k < 9; k++) f.add(at(sph(0.32, ['#ff6a9a', '#ffd23a', '#ffffff'][k % 3], { seg: 14 }), Math.cos(k * 0.7) * 0.5, 1.8 + (k % 3) * 0.3, Math.sin(k * 0.7) * 0.5)); f.add(at(cyl(0.4, 0.3, 1.2, '#2a8a5a'), 0, 0.9, 0)); at(f, sx * 4.4, 0.9, -4.5); s.add(f); }
    s.add(at(box(1.6, 1.2, 0.8, '#6a3a20'), 1.8, 1.5, -3.6));
    const pr = WD.person(PRIN); WD.hair(pr, '#d8d8d8', 'none'); at(pr.root, 1.8, 0.9, -4.5); s.add(pr.root);
    const g = girl(); at(g.root, -0.6, 0.9, -3.2, 0, 0.5); s.add(g.root);
    const tube = cyl(0.09, 0.09, 0.9, '#1a1a1a'); s.add(tube); tube.add(at(cyl(0.1, 0.1, 0.06, '#c8a040'), 0, 0.42, 0));
    const crowd = []; const CC = [GIRL, STAFF, STAFF2, BOSS, { ...STAFF, coat: '#8a3a5a' }];
    for (let k = 0; k < 8; k++) { const p = WD.person(CC[k % 5]); WD.hair(p, ['#1a1210', '#3a2a1a', '#a8a8a8'][k % 3], k % 5 === 0 ? 'bob' : 'none'); at(p.root, -5.5 + k * 1.6, 0, 3.2 + (k % 2) * 1.4, 0, Math.PI); s.add(p.root); crowd.push(p); }
    const conf = WD.snowfall(s, { n: 700, w: 14, h: 7, d: 8, cz: -2, size: 0.12, speed: 1.4, color: '#ffb0d0', wind: 0.4 });
    for (const lx of [-4, 4]) WD.pointLamp(s, lx, 6.2, -2, '#fff0d0', 22, 18);
    s.userData.update.push((t) => {
      conf.userData.update(t);
      g.pose({ mood: t > 53.0 ? 'laugh' : 'happy', armR: [60, 25, 30], armL: t > 53 ? [160, 30, 20] : [12, 10, 30], look: [30, 5] }, t);
      const h = g.handPos(1); tube.position.set(h.x, h.y + 0.2, h.z + 0.05); tube.rotation.set(0.2, 0, 0.35);
      pr.pose({ mood: 'happy', armL: [100, 20, 20], armR: [10, 10, 10], look: [-40, 0], talk: t > 52.0 && t < 53.0 }, t);
      crowd.forEach((p, k) => p.pose({ mood: 'happy', armL: [80, 0, 100 + 20 * Math.sin(t * 14 + k)], armR: [80, 0, 100 + 20 * Math.sin(t * 14 + k + 1)], look: [0, 0] }, t + k));
      g.bag.visible = false;
    });
  }
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// station: track along x (z=0), platform z 1.9..5.2 (top y 1), sign at (2.6, 3.6, 4.6)
export const SHOTS = [
  { s: 'stD', t: 0.0, from: P([-14, 6, 18], [-4, 2.5, 1], 44), to: P([-9, 4.5, 15], [2, 2.5, 2], 42) },
  { s: 'stD', t: 1.9, from: P([5.6, 3.5, 8.6], [5.0, 3.1, 3.2], 34), to: P([5.5, 3.4, 7.8], [5.0, 3.1, 3.2], 32) },
  { s: 'stD', t: 3.25, from: P([9.5, 4.2, 12], [5.0, 2.5, 2.0], 40), to: P([8.5, 4.0, 10.5], [5.0, 2.5, 2.0], 38) },
  { s: 'stD', t: 4.2, from: P([18, 9, 30], [0, 2, 0], 46), to: P([26, 22, 48], [0, 2, -10], 48) },
  { s: 'stD', t: 6.1, from: P([-30, 14, 24], [0, 2, 2], 44), to: P([-18, 9, 18], [0, 2, 2], 42) },
  { s: 'stD', t: 8.5, from: P([-3.2, 3.6, 9.5], [-3.2, 3.4, 4.6], 34), to: P([-3.2, 3.5, 8.3], [-3.2, 3.5, 4.6], 32) },
  { s: 'stD', t: 10.1, from: P([4, 4, 14], [2, 2.5, 3], 44), to: P([10, 30, 60], [0, 2, -10], 50) },
  { s: 'stD', t: 11.6, from: P([-14, 2.6, -8], [-3, 2.8, 0], 42), to: P([-11, 2.6, -8.5], [0, 2.8, 0], 42) },
  { s: 'stD', t: 13.4, from: P([8.8, 3.4, 9.5], [6.0, 2.6, 2.0], 36), to: P([8.2, 3.3, 8.5], [6.0, 2.6, 2.0], 34) },
  { s: 'stD', t: 15.3, from: P([3.8, 3.4, 8.0], [6.0, 2.6, 2.4], 38), to: P([3.4, 3.4, 7.2], [6.0, 2.6, 2.4], 36) },
  // the railway wanted to close it
  { s: 'off', t: 17.8, from: P([0.5, 4.0, 9], [0.3, 2.6, -2], 44), to: P([0.4, 3.6, 7.5], [0.3, 2.6, -2], 42) },
  { s: 'off', t: 20.2, from: P([3.0, 3.6, -1.0], [3.3, 3.5, -5.9], 44), to: P([3.1, 3.5, -1.8], [3.3, 3.5, -5.9], 42) },
  { s: 'off', t: 22.0, from: P([-2.0, 3.8, 1.0], [-2.4, 3.6, -5.9], 48), to: P([-2.2, 3.7, 0.0], [-2.3, 3.6, -5.9], 46) },
  // one girl still did
  { s: 'stD', t: 23.0, from: P([3, 3.4, 12], [2.5, 2.6, 3], 40), to: P([5.0, 3.4, 10.5], [4.8, 2.6, 3], 38) },
  { s: 'car', t: 25.0, from: P([4.8, 4.2, 0.0], [-0.3, 2.5, -1.0], 44), to: P([4.3, 4.1, 0.0], [-0.3, 2.5, -1.0], 42) },
  { s: 'stS', t: 26.6, from: P([16, 5, 16], [4, 2.5, 1], 44), to: P([12, 4.2, 13], [4, 2.5, 1], 42) },
  { s: 'stS', t: 28.4, from: P([8.6, 3.4, 9.5], [6.0, 2.6, 3.4], 38), to: P([8.0, 3.3, 8.6], [6.0, 2.6, 3.4], 36) },
  { s: 'stS', t: 29.6, from: P([10, 16, 30], [0, 1, 3], 44), to: P([2, 22, 38], [-1, 1, 2], 46) },
  // quiet decision
  { s: 'off', t: 32.0, from: P([1.2, 3.4, 4.2], [0.3, 2.6, -2.2], 38), to: P([1.0, 3.2, 3.4], [0.3, 2.4, -1.4], 36) },
  { s: 'off', t: 33.9, from: P([3.0, 3.6, -0.2], [3.3, 3.5, -5.9], 44), to: P([3.1, 3.5, -1.2], [3.3, 3.5, -5.9], 42) },
  { s: 'off', t: 35.5, from: P([0.4, 3.4, 3.6], [0.3, 3.0, -2.2], 36), to: P([0.4, 3.3, 2.8], [0.3, 3.0, -2.2], 34) },
  // timetable fits her school day
  { s: 'stD', t: 36.8, from: P([9.4, 3.5, 9.0], [9.1, 3.5, 4.8], 34), to: P([9.2, 3.5, 8.0], [9.1, 3.5, 4.8], 32) },
  // blizzard, still on time
  { s: 'stN', t: 38.9, from: P([-16, 3.5, -8], [-5, 2.5, 0], 42), to: P([-12, 3.2, -8.5], [-1, 2.5, 0], 42) },
  { s: 'stN', t: 40.5, from: P([16, 2.2, 3.0], [11, 1.8, 0.5], 38), to: P([15.5, 2.2, 3.4], [11, 1.8, 0.5], 36) },
  { s: 'stN', t: 41.4, from: P([0.6, 3.8, 9.0], [-1.4, 4.5, 4.9], 36), to: P([0.3, 3.8, 8.2], [-1.4, 4.6, 4.9], 34) },
  // three years: the reason the station existed
  { s: 'stN', t: 42.4, from: P([0.4, 2.6, 8.5], [0.4, 2.3, 4.4], 38), to: P([6, 26, 40], [0, 2, 2], 48) },
  // never about money
  { s: 'offN', t: 45.8, from: P([0.5, 3.8, 8.5], [0.3, 2.8, -2], 44), to: P([0.4, 3.5, 7.0], [0.3, 2.8, -2], 42) },
  { s: 'offN', t: 47.5, from: P([3.0, 3.6, -0.4], [3.3, 3.5, -5.9], 44), to: P([3.1, 3.5, -1.4], [3.3, 3.5, -5.9], 42) },
  { s: 'stN', t: 49.9, from: P([2.6, 3.4, 10.8], [0.4, 2.4, 4.4], 34), to: P([2.3, 3.3, 9.8], [0.4, 2.4, 4.4], 32) },
  // graduation
  { s: 'grad', t: 51.9, from: P([0, 6.0, 10], [0, 3, -4], 44), to: P([0.4, 5.4, 7.5], [0.2, 2.9, -3.6], 40) },
  { s: 'grad', t: 53.4, from: P([1.0, 3.4, 2.2], [-0.6, 3.1, -3.2], 34), to: P([0.8, 3.3, 1.4], [-0.6, 3.1, -3.2], 32) },
  // the station closes
  { s: 'stN', t: 54.5, from: P([-6, 4, 16], [2, 2.5, 2], 42), to: P([-3, 3.8, 14], [3, 2.5, 2], 40) },
  { s: 'stN', t: 56.1, from: P([-2.6, 3.2, 11.5], [-3.2, 2.9, 4.6], 36), to: P([-2.8, 3.2, 10.5], [-3.2, 2.9, 4.6], 34) },
  { s: 'stN', t: 57.5, from: P([0.4, 3.4, 11.5], [0.2, 3.0, 4], 42), to: P([4, 14, 30], [1, 3.5, 2], 46) },
];
