// One red paperclip traded up to a house (Kyle MacDonald, 2005-2006).  3D scenes.
export const DUR = 56.9;

const KYLE = { coat: '#2a8ad0', pants: '#3a3a4a', buttons: null, eye: '#4a7ab8', browColor: '#5a3a1a', beard: null, skin: '#fde6d4' };
const W1 = { coat: '#ff6aa8', pants: '#3a3a5a', buttons: null, eye: '#3a6a3a', skin: '#f0c8a0' };
const W2 = { coat: '#ffd23f', pants: '#2a4a8a', buttons: null, eye: '#5a3a1a', skin: '#c89070' };
const ROCK = { coat: '#1a1a1e', pants: '#1a1a1e', buttons: '#c8ccd4', eye: '#2a2a2a', browColor: '#0a0a0a', skin: '#f4f0f0' };
const MAYOR = { coat: '#3a2a5a', tie: '#e0303c', pants: '#3a2a5a', buttons: null, mustache: '#c8c8c8', glasses: true, skin: '#f0c8a0' };

// item order on the trading pedestal: [time, key, label]
const ITEMS = [
  [0, 'clip', 'RED PAPERCLIP'], [2.3, 'house', 'A HOUSE?'], [4.3, 'clip', 'RED PAPERCLIP'],
  [15.6, 'pen', 'FISH PEN'], [17.2, 'knob', 'DOORKNOB'], [18.7, 'stove', 'CAMPING STOVE'], [20.5, 'gen', 'GENERATOR'],
  [30.5, 'party', 'PARTY KIT'], [32.8, 'sled', 'SNOWMOBILE'], [34.0, 'trip', 'A TRIP'], [34.45, 'van', 'A VAN'],
  [34.85, 'record', 'RECORD DEAL'], [35.8, 'rent', '1 YEAR FREE RENT'], [38.4, 'rock', 'AFTERNOON WITH A ROCK STAR'],
  [40.5, 'globe', 'SNOW GLOBE'], [41.5, 'movie', 'MOVIE ROLE'], [48.0, 'house', 'A HOUSE!'],
];
const ORDER = ['clip', 'pen', 'knob', 'stove', 'gen', 'party', 'sled', 'trip', 'van', 'record', 'rent', 'rock', 'globe', 'movie', 'house'];

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};

  // ---------- items ----------
  function paperclip(s = 1) {
    const g = new THREE.Group();
    const pts = []; const R = [0.32, 0.24, 0.16];
    // a paperclip: three nested U-loops as one path
    const path = [[0.32, -1.2], [0.32, 1.0], [-0.32, 1.0], [-0.32, -1.0], [0.16, -1.0], [0.16, 0.8], [-0.16, 0.8], [-0.16, -0.4]];
    const curve = new THREE.CurvePath();
    for (let k = 0; k < path.length - 1; k++) { const a = path[k], b = path[k + 1]; curve.add(new THREE.LineCurve3(new THREE.Vector3(a[0], a[1], 0), new THREE.Vector3(b[0], b[1], 0))); }
    const tube = mesh(new THREE.TubeGeometry(curve, 200, 0.06, 12, false), mat('#e0202c', { rough: 0.25, metal: 0.3 }));
    g.add(tube); g.scale.setScalar(s); return g;
  }
  function fishPen() {
    const g = new THREE.Group(); const b = sph(0.5, '#3ac8a8', { seg: 24 }); b.scale.set(1.6, 0.8, 0.5); g.add(b);
    const tail = mesh(new THREE.ConeGeometry(0.45, 0.6, 4), mat('#ff8a3c')); tail.rotation.z = Math.PI / 2; tail.position.x = -1.0; g.add(tail);
    g.add(at(sph(0.09, '#ffffff', { seg: 12 }), 0.5, 0.12, 0.22)); g.add(at(sph(0.05, '#111111', { seg: 10 }), 0.53, 0.12, 0.29));
    g.add(at(cyl(0.05, 0.01, 0.5, '#d8d8e0', { metal: 0.7 }), 1.05, 0, 0, 0, 0, -Math.PI / 2));
    for (let k = 0; k < 3; k++) g.add(at(box(0.05, 0.5, 0.52, '#ff8a3c'), -0.2 + k * 0.25, 0, 0));
    return g;
  }
  function knob() { const g = new THREE.Group(); g.add(at(sph(0.5, '#e0b040', { metal: 0.85, rough: 0.2 }), 0, 0.9, 0)); g.add(at(cyl(0.12, 0.12, 0.5, '#e0b040', { metal: 0.85, rough: 0.2 }), 0, 0.3, 0)); g.add(at(cyl(0.45, 0.45, 0.08, '#c89a30', { metal: 0.85 }), 0, 0.04, 0)); return g; }
  function stove() {
    const g = new THREE.Group(); g.add(at(box(1.6, 0.6, 0.9, '#2a8a4a', { rough: 0.4 }), 0, 0.3, 0));
    for (const x of [-0.4, 0.4]) { g.add(at(cyl(0.25, 0.25, 0.05, '#2a2a2e'), x, 0.63, 0)); const f = mesh(new THREE.ConeGeometry(0.18, 0.35, 12), mat('#4ac8ff', { emissive: '#2aa0ff', ei: 2.5, transparent: true, opacity: 0.85 })); at(f, x, 0.82, 0); g.add(f); }
    g.add(at(box(1.6, 0.6, 0.05, '#2a8a4a'), 0, 0.9, -0.45, -0.2)); return g;
  }
  function generator() {
    const g = new THREE.Group(); g.add(at(box(1.5, 0.9, 0.9, '#e0303c', { rough: 0.35 }), 0, 0.65, 0));
    for (const x of [-0.78, 0.78]) for (const z of [-0.48, 0.48]) g.add(at(cyl(0.05, 0.05, 1.3, '#2a2a2e', { metal: 0.6 }), x, 0.65, z));
    g.add(at(box(1.6, 0.06, 1.0, '#2a2a2e'), 0, 1.3, 0)); g.add(at(cyl(0.2, 0.2, 0.15, '#2a2a2e'), 0.4, 0.2, 0.55, Math.PI / 2)); g.add(at(cyl(0.2, 0.2, 0.15, '#2a2a2e'), -0.4, 0.2, 0.55, Math.PI / 2));
    g.add(at(box(0.5, 0.3, 0.05, '#ffd23f'), -0.2, 0.7, 0.46)); return g;
  }
  function partyKit() {
    const g = new THREE.Group(); g.add(at(cyl(0.45, 0.45, 1.0, '#c8ccd4', { metal: 0.8, rough: 0.25 }), -0.5, 0.5, 0));
    for (const y of [0.15, 0.85]) g.add(at(mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 24), mat('#9aa0a8', { metal: 0.8 })), -0.5, y, 0, Math.PI / 2));
    const ns = WD.textPlane(['PARTY!'], 1.6, 0.6, { bg: '#1a0a2a', fg: '#ff3bd0', font: 'bold 150px DejaVu Sans', border: '#3bfff0', w: 600, h: 220 });
    ns.material.emissive = new THREE.Color('#ffffff'); ns.material.emissiveMap = ns.material.map; ns.material.emissiveIntensity = 1.6; at(ns, 0.55, 1.0, 0, 0, -0.2); g.add(ns);
    return g;
  }
  function snowmobile() {
    const g = new THREE.Group(); const y = mat('#ffd23f', { rough: 0.3, metal: 0.2 });
    g.add(at(mesh(new THREE.BoxGeometry(2.2, 0.5, 0.9), y), 0, 0.55, 0)); g.add(at(mesh(new THREE.BoxGeometry(0.9, 0.5, 0.8), y), 0.8, 0.85, 0, 0, 0, -0.3));
    g.add(at(box(1.0, 0.25, 0.6, '#1a1a1e'), -0.3, 0.9, 0)); g.add(at(box(0.05, 0.4, 0.7, '#9ad0f0', { transparent: true, opacity: 0.6 }), 1.0, 1.25, 0, 0, 0, -0.5));
    for (const z of [-0.45, 0.45]) g.add(at(box(2.4, 0.06, 0.16, '#2a2a2e'), 0.2, 0.1, z)); g.add(at(box(1.4, 0.35, 0.7, '#2a2a2e'), -0.6, 0.25, 0));
    g.add(at(cyl(0.03, 0.03, 0.8, '#2a2a2e'), 0.6, 1.2, 0, Math.PI / 2)); return g;
  }
  function trip() {
    const g = new THREE.Group(); g.add(at(box(1.2, 0.85, 0.4, '#7a3ac8', { rough: 0.4 }), -0.3, 0.45, 0)); g.add(at(box(0.4, 0.08, 0.08, '#2a1a10'), -0.3, 0.92, 0));
    const tk = WD.textPlane(['✈ TICKET'], 1.1, 0.5, { bg: '#ffffff', fg: '#2a6ad0', font: 'bold 110px DejaVu Sans', border: '#2a6ad0', w: 560, h: 250 }); at(tk, 0.6, 0.9, 0.25, 0, -0.2, 0.2); g.add(tk); return g;
  }
  function vanItem() { const g = new THREE.Group(); const v = WD.car('#2ac8c8', { van: true }); v.scale.setScalar(0.32); g.add(v); return g; }
  function record() {
    const g = new THREE.Group(); const d = cyl(0.8, 0.8, 0.04, '#ffd23f', { metal: 0.3, rough: 0.25, seg: 48, emissive: '#7a5a00', ei: 0.4 }); at(d, 0, 0.9, 0, Math.PI / 2); g.add(d);
    const l = cyl(0.3, 0.3, 0.05, '#e0303c', { seg: 32 }); at(l, 0, 0.9, 0.01, Math.PI / 2); g.add(l);
    const sc = WD.textPlane(['RECORD', 'CONTRACT'], 0.9, 0.55, { bg: '#fffaf0', fg: '#3a2a1a', font: 'bold 80px DejaVu Serif', border: '#3a2a1a', w: 500, h: 300 }); at(sc, 0.6, 0.3, 0.35, -0.3, -0.3, 0.1); g.add(sc); return g;
  }
  function rent() {
    const g = new THREE.Group(); const gold = mat('#f2c14e', { metal: 0.85, rough: 0.2 });
    g.add(at(mesh(new THREE.TorusGeometry(0.35, 0.09, 12, 32), gold), -0.55, 0.9, 0)); g.add(at(mesh(new THREE.BoxGeometry(1.1, 0.16, 0.1), gold), 0.25, 0.9, 0));
    for (const x of [0.55, 0.75]) g.add(at(box(0.1, 0.25, 0.1, '#f2c14e', { metal: 0.85 }), x, 0.75, 0));
    const tg = WD.textPlane(['1 YEAR', 'FREE RENT'], 0.9, 0.6, { bg: '#ffffff', fg: '#2aa05a', font: 'bold 90px DejaVu Sans', border: '#2aa05a', w: 500, h: 330 }); at(tg, 0, 0.35, 0.3, -0.2); g.add(tg); return g;
  }
  function rocker() {
    const g = new THREE.Group(); const p = WD.person(ROCK); WD.hair(p, '#0a0a0a', 'bob'); p.root.scale.setScalar(0.55); g.add(p.root);
    for (const sx of [-0.23, 0.23]) p.face.add(at(box(0.05, 0.3, 0.02, '#0a0a0a'), sx, -0.12, 0.68));   // stage make-up lines
    const gt = new THREE.Group(); gt.add(at(sph(0.4, '#c8202c', { seg: 16 }), 0, 0, 0, 0, 0, 0, [1.3, 1, 0.3])); gt.add(at(box(1.1, 0.1, 0.06, '#3a2a1a'), 0.75, 0.05, 0)); at(gt, 0.15, 0.75, 0.35, 0, 0, 0.5); g.add(gt);
    g.update = (t) => { p.pose({ mood: 'angry', armL: [60, 20, 70], armR: [70, 10, 50 + 20 * Math.sin(t * 14)], look: [0, 0], bob: 12 }, t); };
    return g;
  }
  function snowGlobe() {
    const g = new THREE.Group(); g.add(at(cyl(0.6, 0.7, 0.35, '#7a4a2a'), 0, 0.18, 0));
    g.add(at(sph(0.75, '#cfefff', { transparent: true, opacity: 0.28, rough: 0.05, seg: 32 }), 0, 1.0, 0));
    const h = WD.house('#ffe0b0', '#e0303c', { w: 0.5, d: 0.45, h: 0.3 }); h.scale.setScalar(0.9); at(h, 0, 0.36, 0); g.add(h);
    const fl = []; for (let k = 0; k < 30; k++) { const f = sph(0.025, '#ffffff', { seg: 6 }); g.add(f); fl.push(f); }
    g.update = (t) => fl.forEach((f, k) => { const a = k * 2.4 + t * 0.6; const r = 0.15 + (k % 5) * 0.1; f.position.set(Math.cos(a) * r, 0.5 + ((k * 0.13 + t * 0.15) % 1) * 0.9, Math.sin(a) * r); });
    return g;
  }
  function movie() {
    const g = new THREE.Group(); const b = new THREE.Group();
    b.add(at(box(1.2, 0.8, 0.1, '#1a1a1e'), 0, 0, 0)); const top = new THREE.Group(); top.position.set(-0.6, 0.45, 0); b.add(top);
    for (let k = 0; k < 6; k++) top.add(at(box(0.2, 0.18, 0.1, k % 2 ? '#ffffff' : '#1a1a1e'), 0.1 + k * 0.2, 0, 0));
    const tx = WD.textPlane(['MOVIE ROLE'], 1.0, 0.3, { bg: '#1a1a1e', fg: '#ffffff', font: 'bold 90px DejaVu Sans', border: '#1a1a1e', w: 600, h: 180 }); at(tx, 0, -0.05, 0.06); b.add(tx);
    at(b, -0.3, 0.75, 0, 0, 0.3); g.add(b);
    const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.2 : 0.5, a = k * Math.PI / 5 + Math.PI / 2; k ? st.lineTo(Math.cos(a) * r, Math.sin(a) * r) : st.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const star = mesh(new THREE.ExtrudeGeometry(st, { depth: 0.12, bevelEnabled: false }), mat('#ffd23f', { metal: 0.7, rough: 0.2, emissive: '#7a5a00', ei: 0.5 })); at(star, 0.65, 1.1, 0); g.add(star);
    g.update = (t) => { top.rotation.z = Math.max(0, Math.sin(t * 4)) * 0.4; star.rotation.y = t * 2; };
    return g;
  }
  function houseItem() { const h = WD.house('#ffe0b0', '#3a8ab0', { w: 2, d: 1.6, h: 1.0, door: '#e0303c' }); h.scale.setScalar(0.85); return h; }
  const MAKERS = { clip: () => { const g = new THREE.Group(); const c = paperclip(0.9); c.position.y = 1.2; g.add(c); return g; }, pen: () => { const g = new THREE.Group(); const f = fishPen(); f.position.y = 0.8; g.add(f); return g; }, knob, stove, gen: generator, party: partyKit, sled: snowmobile, trip, van: vanItem, record, rent, rock: rocker, globe: snowGlobe, movie, house: houseItem };

  // ---------- STAGE: the trading pedestal ----------
  function stage(variant) {
    const s = WD.makeScene(variant === 'night' ? 'night' : 'sunset', { fogNear: 30, fogFar: 120 });
    if (variant === 'night') WD.stars(s, 250);
    const floorC = { day: '#2a6ad0', turn: '#7a3ac8', night: '#1a1a4a' }[variant];
    s.add(at(cyl(14, 14, 0.4, floorC, { rough: 0.35, seg: 64 }), 0, -0.2, 0));
    for (let k = 0; k < 3; k++) s.add(at(mesh(new THREE.TorusGeometry(3 + k * 3.5, 0.07, 8, 80), mat(['#ffd23f', '#ff6ac8', '#3bceac'][k], { emissive: ['#ffb020', '#ff3bb0', '#2affd0'][k], ei: 2 })), 0, 0.02, 0, Math.PI / 2));
    const ped = new THREE.Group(); ped.add(at(cyl(1.6, 1.9, 1.0, '#ffffff', { seg: 48, rough: 0.3 }), 0, 0.5, 0)); ped.add(at(cyl(1.65, 1.65, 0.08, '#ffd23f', { seg: 48, metal: 0.6, emissive: '#ffb020', ei: 0.6 }), 0, 1.02, 0)); s.add(ped);
    const items = {}; for (const k of ORDER) { const it = MAKERS[k](); it.position.y = 1.06; it.visible = false; s.add(it); items[k] = it; }
    const dt = WD.dynTex(1024, 300); const scr = mesh(new THREE.PlaneGeometry(8, 2.35), WD.screenMat(dt, 1.0), { cast: false }); at(scr, 0, 7.2, -6); s.add(scr);
    const lab = WD.dynTex(1024, 220); const labM = mesh(new THREE.PlaneGeometry(3.2, 0.7), WD.screenMat(lab, 0.7), { cast: false }); s.add(labM);
    const kyle = WD.person(KYLE); WD.hair(kyle, '#6a4a2a', 'none'); s.add(kyle.root);
    const burst = []; for (let k = 0; k < 30; k++) { const m = sph(0.07, ['#fff6c0', '#ffd23f', '#ff6ac8'][k % 3], { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(m); burst.push(m); }
    for (const [x, c] of [[-6, '#ff6ac8'], [6, '#3bceac'], [0, '#ffd890']]) WD.pointLamp(s, x, 9, 6, c, 50, 25, false);
    // staircase of pedestals for "a little bit better" (turn variant) and the line-up (night variant)
    const stair = new THREE.Group(); s.add(stair);
    const lineup = ['clip', 'pen', 'knob', 'stove', 'gen'];
    lineup.forEach((k, i) => { const p = cyl(0.7, 0.8, 0.5 + i * 0.6, ['#ff6ac8', '#ffd23f', '#3bceac', '#4a8af4', '#ff8a3c'][i], { seg: 32 }); at(p, -4 + i * 2, (0.5 + i * 0.6) / 2, 1.5); stair.add(p); const it = MAKERS[k](); it.scale.setScalar(0.55); at(it, -4 + i * 2, 0.5 + i * 0.6, 1.5); stair.add(it); });
    const row = new THREE.Group(); s.add(row);
    ORDER.forEach((k, i) => { const it = MAKERS[k](); it.scale.setScalar(0.6); at(it, -14 + i * 2.0, 0, 4 - Math.abs(i - 7) * 0.15); row.add(it); const p = cyl(0.65, 0.7, 0.1, '#ffffff'); at(p, -14 + i * 2.0, 0.05, 4 - Math.abs(i - 7) * 0.15); row.add(p); });
    s.userData.update.push((t, sh) => {
      let cur = ITEMS[0], idx = 0; ITEMS.forEach((it, i) => { if (t >= it[0]) { cur = it; idx = i; } });
      const since = t - cur[0];
      for (const k of ORDER) items[k].visible = false;
      const it = items[cur[1]]; it.visible = variant !== 'turn';
      const pop = since < 0.35 ? 0.3 + 0.7 * Math.sin(Math.min(1, since / 0.35) * Math.PI / 2) * 1.12 : 1;
      it.scale.setScalar(pop * (cur[1] === 'house' ? 1.2 : 1.6)); it.rotation.y = Math.sin(t * 0.8) * 0.55;
      if (it.update) it.update(t);
      burst.forEach((m, k) => { const u = since / 0.6; m.visible = u < 1 && t > 0.2; const a = k * 0.21 * Math.PI * 2 / 1.3; m.position.set(Math.cos(a) * u * 3, 2.2 + Math.sin(k * 1.7) * u * 2, Math.sin(a) * u * 3); m.scale.setScalar(1 - u); });
      const tradeNo = Math.max(0, ORDER.indexOf(cur[1]));
      dt.draw((x, w, h) => { x.fillStyle = '#120a30'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd23f'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = '#ffd23f'; x.textAlign = 'center'; const tx = cur[1] === 'clip' ? 'START' : (cur[1] === 'house' && t < 10 ? '???' : 'TRADE #' + tradeNo); WD.fitText(x, tx, w - 60, 170); x.fillText(tx, w / 2, 210); }, cur[1] + (t < 10));
      lab.draw((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0303c'; x.textAlign = 'center'; WD.fitText(x, cur[2], w - 60, 120); x.fillText(cur[2], w / 2, 150); }, cur[2]);
      at(labM, 0, 0.55, 1.93); labM.visible = variant !== 'turn' && !(variant === 'night' && sh.t > 52);
      // Kyle beside the pedestal
      at(kyle.root, 2.6, 0, 1.0, 0, -0.5);
      const amazed = ['rock', 'globe', 'movie'].includes(cur[1]);
      kyle.pose({ mood: amazed ? 'shock' : (since < 1 ? 'laugh' : 'happy'), armL: [60, 20, 40], armR: since < 1 ? [150, 30, 20] : [110, 30, 60], look: [40, 0], talk: variant === 'turn' }, t);
      stair.visible = variant === 'turn'; row.visible = variant === 'night' && sh.t > 52;
      if (variant === 'turn') { ped.visible = false; kyle.pose({ mood: 'happy', armR: [120, 40, 20], armL: [40, 10, 30], look: [-30, 0], talk: true }, t); at(kyle.root, 6.2, 0, 2.6, 0, -0.6); }
      else ped.visible = !row.visible;
      if (row.visible) { kyle.root.visible = false; ped.visible = false; it.visible = false; } else kyle.root.visible = true;
      row.children.forEach((c, k) => { if (k % 2 === 0) c.rotation.y = t * 0.8 + k; });
    });
    return s;
  }
  S.stage = stage('day'); S.stageT = stage('turn'); S.stageN = stage('night');

  // ---------- APT: Kyle's apartment, 2005 ----------
  function apt() {
    const s = WD.makeScene('indoor', { bg: '#ffe8c8' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#e8503c', motif: '#ffb090', floor: '#b07a48', kind: 'stripe' });
    const d = WD.desk(3.4, 1.6); at(d, -1.2, 0, -2.6); s.add(d);
    const dt = WD.dynTex(1024, 800); const pc = WD.computer(dt, 'crt'); at(pc, -1.4, 1.51, -2.9); s.add(pc);
    const ch = WD.chair('#2a2c34'); at(ch, -1.3, 0, -0.9, 0, Math.PI); s.add(ch);
    const flag = WD.dynTex(600, 300); flag.draw((x, w, h) => { x.fillStyle = '#e0202c'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.fillRect(w / 4, 0, w / 2, h); x.fillStyle = '#e0202c'; x.font = 'bold 200px DejaVu Sans'; x.textAlign = 'center'; x.fillText('🍁', w / 2, 220); x.beginPath(); const cx = w / 2, cy = h / 2; for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 - Math.PI / 2, r = k % 2 ? 50 : 110; k ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); });
    s.add(at(mesh(new THREE.PlaneGeometry(2.4, 1.2), WD.screenMat(flag, 0.2), { cast: false }), 3.6, 3.5, -4.88));
    const cal = WD.textPlane(['2005', 'JULY'], 1.2, 1.4, { bg: '#ffffff', fg: '#e0303c', font: 'bold 110px DejaVu Sans', border: '#3a3a3a', w: 400, h: 470 }); at(cal, -4.6, 3.4, -4.88); s.add(cal);
    const clip = paperclip(0.25); at(clip, 0.4, 1.56, -2.2, -Math.PI / 2, 0, 0.4); s.add(clip);
    WD.pointLamp(s, 0, 4.6, -1.0, '#ffe8c0', 8, 10, false);
    const kyle = WD.person(KYLE); WD.hair(kyle, '#6a4a2a', 'none'); s.add(kyle.root);
    s.userData.update.push((t, sh) => {
      const n = Math.floor(clamp((t - 10.6) / 2.6) * 60);
      dt.draw((x, w, h) => {
        x.fillStyle = '#f4f4f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#ff8a3c'; x.fillRect(0, 0, w, 100); x.fillStyle = '#ffffff'; x.font = 'bold 50px DejaVu Sans'; x.fillText('one red paperclip', 26, 68);
        x.fillStyle = '#ffffff'; x.fillRect(60, 140, 420, 420); x.strokeStyle = '#c8c8d0'; x.lineWidth = 6; x.strokeRect(60, 140, 420, 420);
        x.strokeStyle = '#e0202c'; x.lineWidth = 16; x.lineJoin = 'round'; x.beginPath(); [[330, 520], [330, 200], [210, 200], [210, 500], [300, 500], [300, 240], [240, 240], [240, 420]].forEach((p, k) => (k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.stroke();
        x.fillStyle = '#1a1a2a'; x.font = 'bold 52px DejaVu Sans';
        const L = ['Trade me', 'something', 'bigger', 'or better?']; let used = 0;
        L.forEach((l, k) => { x.fillText(l.slice(0, Math.max(0, n - used)), 520, 240 + k * 90); used += l.length; });
      }, n);
      at(kyle.root, -1.3, 0.62, -1.0, 0, Math.PI);
      const wave = sh.t < 8;
      const typing = t > 10.6 && t < 13.4;
      if (wave) { at(kyle.root, -1.3, 0.62, -1.0, 0, 0.75); kyle.pose({ mood: 'laugh', armR: [160, 30, 20 + 30 * Math.sin(t * 9)], armL: [50, 10, 70], look: [0, 0], talk: true }, t); }
      else kyle.pose({ mood: typing ? 'happy' : 'smug', armL: typing ? [70, 8, 60 + 10 * Math.sin(t * 20)] : [60, 10, 70], armR: typing ? [70, 8, 60 + 10 * Math.cos(t * 20)] : [60, 10, 70], look: [0, -5] }, t);
      kyle.legs.forEach((l) => (l.rotation.x = -1.4));
    });
    return s;
  }
  S.apt = apt();

  // ---------- VANC: Vancouver street, two women trade a fish pen ----------
  function vanc() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 160 });
    WD.ground(s, '#c8c0b0', 200, 30); WD.mountains(s, { z: -90, h: 34, color: '#4a6a9a', snow: '#ffffff' }); WD.clouds(s, { y: 28, z: -60 });
    for (let k = 0; k < 6; k++) { const h = 8 + (k * 7) % 9; const b = box(5, h, 5, ['#4ab0c8', '#e8a06a', '#7ac8a8', '#c8a0e0', '#f0d070', '#8ab0f0'][k], { map: WD.noiseTex('#ffffff', 2, 4, 0.05, k) }); at(b, -15 + k * 6, h / 2, -14); s.add(b); for (let y = 1.5; y < h - 1; y += 2) for (let x = -1.5; x <= 1.5; x += 1.5) s.add(at(box(0.8, 1.0, 0.05, '#bfe6ff', { emissive: '#ffffff', ei: 0.2 }), -15 + k * 6 + x, y, -11.47)); }
    for (const x of [-8, 8]) { const tr = WD.tree(4, '#3f9a4a'); at(tr, x, 0, -6); s.add(tr); }
    const kyle = WD.person(KYLE); WD.hair(kyle, '#6a4a2a', 'none'); s.add(kyle.root);
    const w1 = WD.person(W1); WD.hair(w1, '#c8902a', 'pony'); s.add(w1.root);
    const w2 = WD.person(W2); WD.hair(w2, '#1a1a1a', 'bob'); s.add(w2.root);
    const pen = fishPen(); pen.scale.setScalar(0.35); s.add(pen); const clip = paperclip(0.18); s.add(clip);
    const cr = WD.crowd(s, 8, { x0: -7, x1: 7, z0: -5, z1: -2.5, seed: 21 });
    const shake = []; for (let k = 0; k < 2; k++) { const m = sph(0.06, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(m); shake.push(m); }
    s.userData.update.push((t, sh) => {
      const late = sh.t > 25;   // "everyone got something they wanted"
      at(kyle.root, 1.4, 0, 0, 0, -Math.PI / 2 + 0.3); at(w1.root, -1.2, 0, 0.2, 0, Math.PI / 2 - 0.3); at(w2.root, -2.3, 0, -0.6, 0, Math.PI / 2 - 0.5);
      const give = clamp((t - 15.4) / 0.9);
      kyle.pose({ mood: late ? 'laugh' : (give > 0.5 ? 'laugh' : 'happy'), armR: [95, 10, 20], armL: late ? [150, 30, 20] : [40, 10, 60], look: [-10, 0], talk: !late }, t);
      w1.pose({ mood: 'laugh', armL: [95, 10, 20], armR: [60, 10, 50], look: [10, 0], talk: true }, t);
      w2.pose({ mood: 'happy', armL: late ? [150, 30, 20] : [40, 10, 40], armR: [130, 30, 30], look: [20, 0] }, t);
      const hk = kyle.handPos(1), hw = w1.handPos(0);
      const p = late ? hk : new THREE.Vector3().lerpVectors(hw, hk, give); pen.position.set(p.x, p.y + 0.15, p.z + 0.05); pen.rotation.set(0, t, 0);
      const q = late ? hw : new THREE.Vector3().lerpVectors(hk, hw, give); clip.position.set(q.x, q.y + 0.15, q.z); clip.rotation.set(0, t, 0);
      cr.forEach((c) => (c.root.visible = late)); if (late) cr.cheer(t);
      shake.forEach((m, k) => { m.visible = late; m.position.set((hk.x + hw.x) / 2 + Math.cos(t * 4 + k * 3) * 0.6, (hk.y + hw.y) / 2 + 0.5 + Math.sin(t * 5 + k) * 0.3, 0.3); });
    });
    return s;
  }
  S.vanc = vanc();

  // ---------- WATCH: the whole internet is watching ----------
  function watch() {
    const s = WD.makeScene('night', { fogNear: 40, fogFar: 160 }); WD.stars(s, 300);
    s.add(at(cyl(12, 12, 0.3, '#1a1448', { seg: 64 }), 0, -0.15, 0));
    const kyle = WD.person(KYLE); WD.hair(kyle, '#6a4a2a', 'none'); s.add(kyle.root);
    const clip = paperclip(0.6); s.add(clip);
    const scr = []; for (let k = 0; k < 18; k++) {
      const dt = WD.dynTex(400, 300); const sym = ['👁', '❤', '★'][k % 3];
      dt.draw((x, w, h) => { x.fillStyle = ['#ffffff', '#ffe0f0', '#e0f0ff'][k % 3]; x.fillRect(0, 0, w, h); x.fillStyle = '#4a8af4'; x.fillRect(0, 0, w, 50); x.fillStyle = ['#2a2a3a', '#e0303c', '#ffb020'][k % 3]; x.font = 'bold 170px DejaVu Sans'; x.textAlign = 'center'; x.fillText(k % 3 === 0 ? '◉' : (k % 3 === 1 ? '♥' : '★'), w / 2, 230); });
      const m = mesh(new THREE.PlaneGeometry(1.6, 1.2), WD.screenMat(dt, 0.9), { cast: false }); s.add(m); scr.push(m);
    }
    const cnt = WD.dynTex(1024, 300); const cm = mesh(new THREE.PlaneGeometry(6.4, 1.9), WD.screenMat(cnt, 1.0), { cast: false }); at(cm, 0, 7.8, -2); s.add(cm);
    WD.pointLamp(s, 0, 7, 5, '#c8b0ff', 40, 20, false); WD.pointLamp(s, 0, 2, 4, '#ff6ac8', 20, 14, false);
    s.userData.update.push((t) => {
      at(kyle.root, 0, 0, 0); kyle.pose({ mood: 'shock', armL: [110, 40, 30], armR: [110, 40, 30], look: [Math.sin(t * 0.8) * 30, 10] }, t);
      const h = kyle.handPos(1); clip.position.set(h.x, h.y + 0.6, h.z); clip.rotation.y = t;
      scr.forEach((m, k) => { const a = k / 18 * Math.PI * 2 + t * 0.25; const r = 4.2 + (k % 3) * 0.8; at(m, Math.cos(a) * r, 2.2 + (k % 4) * 1.3 + Math.sin(t + k) * 0.2, Math.sin(a) * r - 1); m.lookAt(0, 2.6, 0); const pop = clamp((t - 43.1 - k * 0.12) / 0.3); m.scale.setScalar(pop); });
      const v = Math.floor(1000 + 9e6 * Math.pow(clamp((t - 43.3) / 5), 2));
      cnt.draw((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e0303c'; x.textAlign = 'center'; const tx = '👁 ' + v.toLocaleString('en-US') + ' VIEWS'; WD.fitText(x, v.toLocaleString('en-US') + ' VIEWS', w - 60, 130); x.fillText(v.toLocaleString('en-US') + ' VIEWS', w / 2, 195); }, Math.floor(v / 5000));
    });
    return s;
  }
  S.watch = watch();

  // ---------- TOWN: Kipling, Saskatchewan gives him a house ----------
  function town(final) {
    const s = WD.makeScene(final ? 'sunset' : 'day', { fogNear: 50, fogFar: 180 });
    WD.ground(s, '#d8c070', 300, 40); WD.clouds(s, { y: 26, z: -60, color: final ? '#ffd0c0' : '#ffffff' });
    if (final) WD.sunDisk(s, 30, 12, -90, 10, '#ffb070');
    s.add(at(box(60, 0.05, 5, '#8a8a90'), 0, 0.03, 6));
    const h = WD.house('#fff0d0', '#3a8ab0', { door: '#e0303c' }); at(h, 0, 0, -3); s.add(h);
    for (const [x, c] of [[-11, '#f4a0a0'], [11, '#a0d0f4']]) { const hh = WD.house(c, '#5a4a6a', { w: 5, d: 5, h: 3 }); at(hh, x, 0, -4); s.add(hh); }
    const elev = new THREE.Group(); elev.add(at(box(2.2, 9, 2.2, '#c8402a'), 0, 4.5, 0)); elev.add(at(mesh(new THREE.ConeGeometry(1.8, 2, 4), mat('#8a2a1a')), 0, 10, 0, 0, Math.PI / 4)); at(elev, -20, 0, -14); s.add(elev);
    const sign = WD.textPlane(['WELCOME TO', 'KIPLING'], 4.2, 1.8, { bg: '#2a8a4a', fg: '#ffffff', font: 'bold 110px DejaVu Sans', border: '#ffffff', w: 800, h: 340 }); at(sign, 6.5, 2.6, 2.2, 0, -0.35); s.add(sign);
    for (const x of [5.0, 8.0]) s.add(at(cyl(0.08, 0.08, 2.6, '#5a4a3a'), x, 1.3, 2.7));
    const kyle = WD.person(KYLE); WD.hair(kyle, '#6a4a2a', 'none'); s.add(kyle.root);
    const mayor = WD.person(MAYOR); WD.hair(mayor, '#c8c8c8', 'none'); s.add(mayor.root);
    const key = new THREE.Group(); const gold = mat('#f2c14e', { metal: 0.85, rough: 0.2, emissive: '#5a4000', ei: 0.3 }); key.add(at(mesh(new THREE.TorusGeometry(0.3, 0.08, 10, 28), gold), -0.5, 0, 0)); key.add(at(mesh(new THREE.BoxGeometry(0.9, 0.14, 0.08), gold), 0.2, 0, 0)); key.add(at(box(0.1, 0.22, 0.08, '#f2c14e', { metal: 0.85 }), 0.5, -0.12, 0)); s.add(key);
    const bigClip = paperclip(0.7); s.add(bigClip);
    const cr = [...WD.crowd(s, 6, { x0: -8, x1: -3.2, z0: -0.5, z1: 2.5, seed: 33 }), ...WD.crowd(s, 6, { x0: 4.2, x1: 8.5, z0: -0.5, z1: 2.5, seed: 34 })];
    cr.cheer = (t) => cr.forEach((p, k) => { const up = Math.sin(t * 6 + k) > 0; p.pose({ mood: 'laugh', armL: up ? [160, 20, 10] : [120, 30, 40], armR: up ? [140, 30, 20] : [165, 15, 10], look: [0, 0] }, t + k); p.g.position.y = Math.abs(Math.sin(t * 6 + k)) * 0.25; });
    const conf = WD.confetti(s, { n: 500, cx: 0, cy: 1, cz: 1, w: 14, h: 9, d: 8 });
    s.userData.update.push((t, sh) => {
      conf.visible = final || t > 50.5; if (conf.visible) conf.userData.update(t);
      cr.cheer(t, 'laugh');
      if (!final) {
        at(kyle.root, 1.6, 0, 1.6, 0, -0.6); at(mayor.root, -0.8, 0, 1.6, 0, 0.6);
        const giv = clamp((t - 50.4) / 0.8);
        mayor.pose({ mood: 'happy', armR: [100 - giv * 10, 20, 10], armL: [40, 10, 40], look: [25, 0], talk: t < 50.4 }, t);
        kyle.pose({ mood: giv > 0.5 ? 'laugh' : 'shock', armL: [100, 20, 20], armR: giv > 0.5 ? [160, 30, 10] : [50, 10, 40], look: [-25, 0] }, t);
        const a = mayor.handPos(1), b = kyle.handPos(0); const p = new THREE.Vector3().lerpVectors(a, b, giv); key.position.set(p.x, p.y + 0.1, p.z + 0.1); key.rotation.set(0, 0, Math.sin(t * 3) * 0.2); key.visible = true; bigClip.visible = false;
      } else {
        mayor.root.visible = false; key.visible = false; bigClip.visible = true;
        at(kyle.root, 0.6, 0, 1.9); kyle.pose({ mood: 'laugh', armR: [170, 20, 10], armL: [150, 30, 20], look: [0, 8], bob: 6 }, t);
        const h = kyle.handPos(0); bigClip.position.set(h.x, h.y + 1.3, h.z); bigClip.rotation.set(0, Math.sin(t) * 0.4, 0.2);
      }
    });
    return s;
  }
  S.town = town(false); S.townF = town(true);
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// stage: pedestal at origin (top y 1.06), Kyle at (2.6,0,1.0), screen at (0,7.2,-6). apt: Kyle seated (-1.3,*,-1.0) facing -z.
export const SHOTS = [
  { s: 'stage', t: 0.0, from: P([0, 3.6, 8.2], [0, 2.6, 0], 40), to: P([0, 3.3, 6.8], [0, 2.5, 0], 38) },
  { s: 'stage', t: 2.1, from: P([-3, 5, 12], [0.8, 2.6, 0], 44), to: P([-1.5, 4.6, 11], [0.8, 2.6, 0], 42) },
  { s: 'apt', t: 4.3, from: P([3.4, 3.8, 4.4], [-1.2, 2.8, -1.4], 46), to: P([2.6, 3.5, 3.2], [-1.2, 2.8, -1.4], 42) },
  { s: 'apt', t: 8.6, from: P([0.3, 3.5, -0.6], [-1.4, 2.4, -2.65], 50), to: P([0.1, 3.3, -1.0], [-1.4, 2.4, -2.65], 46) },
  { s: 'apt', t: 11.2, from: P([-0.2, 2.6, -0.9], [-1.4, 2.4, -2.65], 54), to: P([-0.35, 2.55, -1.15], [-1.4, 2.4, -2.65], 50) },
  { s: 'vanc', t: 14.2, from: P([-0.4, 4.0, 9.5], [-0.4, 2.6, 0], 44), to: P([-0.4, 3.6, 7.5], [-0.4, 2.6, 0], 42) },
  { s: 'vanc', t: 15.6, from: P([0.2, 3.7, 7.0], [0.0, 2.8, 0], 48), to: P([0.2, 3.6, 6.4], [0.0, 2.8, 0], 46) },
  { s: 'stage', t: 17.0, from: P([4, 4.2, 9], [0.6, 2.4, 0], 42), to: P([2.5, 3.8, 8.2], [0.6, 2.4, 0], 40) },
  { s: 'stage', t: 18.6, from: P([-4, 3.6, 7.8], [0, 2.2, 0], 42), to: P([-3, 3.4, 7.2], [0, 2.2, 0], 40) },
  { s: 'stage', t: 20.4, from: P([0, 3.0, 7.4], [0, 2.3, 0], 42), to: P([0.6, 3.1, 6.6], [0, 2.3, 0], 40) },
  // You see (turn): every trade a little bit better
  { s: 'stageT', t: 21.9, from: P([-9, 4, 12], [0, 2.2, 1.5], 46), to: P([-4, 3.6, 11], [0.5, 2.4, 1.5], 44) },
  { s: 'stageT', t: 23.4, from: P([-6, 2.8, 8], [-4, 1.4, 1.5], 40), to: P([5, 4.6, 9], [4, 3.4, 1.5], 40) },
  { s: 'vanc', t: 25.6, from: P([0, 4.2, 9.5], [0, 2.6, -0.5], 46), to: P([0, 3.8, 8], [0, 2.6, -0.5], 44) },
  { s: 'vanc', t: 28.4, from: P([3, 3.4, 6], [0, 2.6, 0], 42), to: P([2, 3.2, 5.5], [0, 2.6, 0], 40) },
  { s: 'stage', t: 29.9, from: P([0, 3.4, 8.0], [0, 2.4, 0], 40), to: P([1, 3.4, 7.2], [0, 2.4, 0], 38) },
  { s: 'stage', t: 32.6, from: P([-5, 3.4, 7.5], [0, 2.0, 0], 42), to: P([-4, 3.2, 7], [0, 2.0, 0], 40) },
  { s: 'stage', t: 33.9, from: P([3, 3.2, 7.2], [0, 2.2, 0], 40), to: P([2.6, 3.2, 6.8], [0, 2.2, 0], 40) },
  { s: 'stage', t: 34.8, from: P([0, 3.0, 7.0], [0, 2.3, 0], 40), to: P([-0.6, 3.1, 6.6], [0, 2.3, 0], 40) },
  { s: 'stage', t: 35.7, from: P([-3, 3.4, 7.2], [0, 2.2, 0], 40), to: P([-2.4, 3.2, 6.8], [0, 2.2, 0], 40) },
  { s: 'stageN', t: 37.0, from: P([0, 6, 14], [0, 3, 0], 46), to: P([0, 4.5, 10], [0, 2.6, 0], 44) },
  { s: 'stageN', t: 38.4, from: P([0, 3.2, 7.4], [0, 2.4, 0], 40), to: P([0.6, 3.1, 6.6], [0, 2.4, 0], 38) },
  { s: 'stageN', t: 40.4, from: P([-3, 3.4, 7.2], [0, 2.3, 0], 40), to: P([-2.5, 3.3, 6.6], [0, 2.3, 0], 38) },
  { s: 'stageN', t: 41.5, from: P([3, 3.4, 7.2], [0, 2.3, 0], 40), to: P([2.4, 3.3, 6.6], [0, 2.3, 0], 38) },
  // You see (reveal): internet watching
  { s: 'watch', t: 43.1, from: P([0, 3.2, 12], [0, 3.6, 0], 50), to: P([0, 4.2, 9], [0, 4.2, 0], 48) },
  { s: 'watch', t: 45.8, from: P([2.5, 3.2, 5.5], [0, 2.9, 0], 42), to: P([-2.5, 3.4, 5.5], [0, 3.0, 0], 42) },
  { s: 'town', t: 48.4, from: P([12, 6, 18], [2, 2.5, 0], 44), to: P([6, 4.5, 13], [1, 2.4, 0], 44) },
  { s: 'town', t: 50.2, from: P([0.4, 3.4, 8.0], [0.4, 2.6, 1.6], 42), to: P([0.4, 3.2, 7.0], [0.4, 2.6, 1.6], 40) },
  // payoff
  { s: 'stageN', t: 52.8, from: P([-16, 2.2, 9], [-12, 0.8, 4], 40), to: P([12, 2.2, 9], [14, 0.8, 4], 40) },
  { s: 'townF', t: 54.4, from: P([0.6, 3.8, 13], [0.6, 3.6, 0], 44), to: P([0.6, 3.4, 9.5], [0.6, 3.5, 0], 44) },
];
