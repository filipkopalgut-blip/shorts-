// 3D toolkit for Shorts: Rick's-Clips-like characters (big round white heads, pill bodies, stick limbs),
// textured environments, lighting presets and props. Everything is built from three.js primitives.
import * as THREE from 'three';
export { THREE };

const _q = new URLSearchParams(globalThis.location ? location.search : '');
export const W = +(_q.get('w') || 1080), H = +(_q.get('h') || 1920);
const deg = Math.PI / 180;
export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ease = (t, t0, d) => smooth((t - t0) / d);

// ---------------- materials ----------------
const matCache = {};
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.map && matCache[key]) return matCache[key];
  const m = new THREE.MeshStandardMaterial({ color, roughness: opts.rough ?? 0.62, metalness: opts.metal ?? 0.0, ...opts.extra });
  if (opts.map) m.map = opts.map;
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
  if (opts.transparent) { m.transparent = true; m.opacity = opts.opacity ?? 0.5; m.depthWrite = false; }
  if (!opts.map) matCache[key] = m;
  return m;
}
export function mesh(geo, m, { cast = true, recv = true } = {}) {
  const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = recv; return o;
}
export function at(o, x, y, z, rx = 0, ry = 0, rz = 0, s = null) {
  o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
  if (s !== null) { if (Array.isArray(s)) o.scale.set(...s); else o.scale.setScalar(s); }
  return o;
}
export const box = (w, h, d, color, o = {}) => mesh(new THREE.BoxGeometry(w, h, d), o.m || mat(color, o));
export const sph = (r, color, o = {}) => mesh(new THREE.SphereGeometry(r, o.seg || 32, Math.max(12, (o.seg || 32) / 2)), o.m || mat(color, o));
export const cyl = (r1, r2, h, color, o = {}) => mesh(new THREE.CylinderGeometry(r1, r2, h, o.seg || 24), o.m || mat(color, o));
export const caps = (r, l, color, o = {}) => mesh(new THREE.CapsuleGeometry(r, l, 8, 24), o.m || mat(color, o));

// ---------------- canvas textures ----------------
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
function shade(hex, k) { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); }
function rnd(seed) { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

export function planksTex(color = '#b07a48', rx = 4, ry = 4, seed = 1) {
  const [c, g] = cv(512, 512); const r = rnd(seed);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = shade(color, 0.85 + r() * 0.3); g.fillRect(0, i * 64, 512, 64);
    for (let k = 0; k < 14; k++) { g.strokeStyle = shade(color, 0.7 + r() * 0.2); g.globalAlpha = 0.35; g.beginPath(); const y = i * 64 + r() * 64; g.moveTo(0, y); g.bezierCurveTo(170, y + r() * 8 - 4, 340, y + r() * 8 - 4, 512, y); g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = shade(color, 0.45); g.fillRect(0, i * 64, 512, 3);
    const off = r() * 512; g.fillRect(off, i * 64, 3, 64);
  }
  return tex(c, rx, ry);
}
export function wallpaperTex(color = '#2a5a4a', motif = '#d8c890', rx = 4, ry = 3, kind = 'fleur') {
  const [c, g] = cv(256, 256);
  g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  if (kind === 'stripe') { g.fillStyle = motif; g.globalAlpha = 0.35; for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 26, 256); }
  else {
    g.fillStyle = motif; g.globalAlpha = 0.55;
    for (const [x, y] of [[64, 64], [192, 192]]) {
      g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 24, y - 6, x, y + 26); g.quadraticCurveTo(x - 24, y - 6, x, y - 30); g.fill();
      g.beginPath(); g.arc(x - 20, y + 8, 9, 0, 7); g.arc(x + 20, y + 8, 9, 0, 7); g.fill();
    }
  }
  return tex(c, rx, ry);
}
export function bricksTex(color = '#b5563f', rx = 4, ry = 4, mortar = '#d8c8b0') {
  const [c, g] = cv(512, 512); const r = rnd(3);
  g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) for (let k = -1; k < 5; k++) {
    const x = k * 128 + (row % 2) * 64, y = row * 32;
    g.fillStyle = shade(color, 0.8 + r() * 0.35); g.fillRect(x + 3, y + 3, 122, 26);
  }
  return tex(c, rx, ry);
}
export function noiseTex(color = '#d8b080', rx = 4, ry = 4, amt = 0.18, seed = 5) {
  const [c, g] = cv(256, 256); const r = rnd(seed);
  g.fillStyle = color; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) { g.fillStyle = shade(color, 1 + (r() - 0.5) * amt * 2); g.globalAlpha = 0.6; const s = 2 + r() * 10; g.fillRect(r() * 256, r() * 256, s, s); }
  return tex(c, rx, ry);
}
export function labelTex(lines, { bg = '#f4ead2', fg = '#3a2a1a', w = 512, h = 256, font = 'bold 72px DejaVu Sans', border = '#3a2a1a', stamp = null } = {}) {
  const [c, g] = cv(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = Array.isArray(lines) ? lines : [lines];
  L.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (L.length - 1) / 2) * parseInt(font.match(/(\d+)px/)[1]) * 1.15));
  if (stamp) { g.save(); g.translate(w * 0.78, h * 0.3); g.rotate(-0.25); g.strokeStyle = stamp; g.lineWidth = 6; g.strokeRect(-60, -30, 120, 60); g.fillStyle = stamp; g.font = 'bold 26px DejaVu Sans'; g.fillText('U.S. MAIL', 0, 2); g.restore(); }
  return tex(c);
}
export function gradientTex(stops, h = 512) {
  const [c, g] = cv(4, h); const gr = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([p, col]) => gr.addColorStop(p, col)); g.fillStyle = gr; g.fillRect(0, 0, 4, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function textPlane(lines, w, h, opts = {}) {
  const t = labelTex(lines, opts);
  return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, transparent: !!opts.transparent }), { cast: false });
}

// ---------------- lighting presets ----------------
export const LIGHT = {
  day:    { sky: ['#2f74d0', '#8ec8f4', '#eaf6fa'], hemi: ['#cfe6ff', '#8a6a48', 1.3], sun: ['#fff1d8', 3.2, [6, 10, 6]], fog: '#cfe2f4', exp: 1.05 },
  sunset: { sky: ['#4a3aa0', '#f07a90', '#ffc07a'], hemi: ['#ffc8a8', '#5a3a50', 1.0], sun: ['#ffb070', 3.0, [-8, 4, 5]], fog: '#f0a090', exp: 1.0 },
  night:  { sky: ['#060a2a', '#16286a', '#34407a'], hemi: ['#5a70c0', '#1a1a30', 0.55], sun: ['#9ab4ff', 0.9, [-5, 9, 4]], fog: '#1a2450', exp: 1.15 },
  indoor: { sky: null, hemi: ['#ffe8c8', '#7a5a48', 1.1], sun: ['#ffe2b0', 2.4, [3, 9, 6]], fog: null, exp: 1.2 },
  indoorNight: { sky: null, hemi: ['#a8a8d8', '#2a1a20', 0.45], sun: ['#ffd090', 1.4, [3, 9, 6]], fog: null, exp: 1.1 },
};
export function makeScene(preset, { fogNear = 25, fogFar = 90, bg = null } = {}) {
  const P = LIGHT[preset];
  const s = new THREE.Scene();
  if (P.sky) {
    const skyM = new THREE.MeshBasicMaterial({ map: gradientTex([[0, P.sky[0]], [0.55, P.sky[1]], [1, P.sky[2]]]), side: THREE.BackSide, fog: false });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), skyM); s.add(sky);
  } else s.background = new THREE.Color(bg || '#20141a');
  if (P.fog) s.fog = new THREE.Fog(P.fog, fogNear, fogFar);
  const hemi = new THREE.HemisphereLight(P.hemi[0], P.hemi[1], P.hemi[2]); s.add(hemi);
  const sun = new THREE.DirectionalLight(P.sun[0], P.sun[1]);
  sun.position.set(...P.sun[2]); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const sc = sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 0.5; sc.far = 60;
  s.add(sun); s.add(sun.target);
  const fill = new THREE.DirectionalLight('#fff4ea', P.sky ? 0.9 : 1.1); fill.position.set(0, 4, 12); s.add(fill);
  const rim = new THREE.DirectionalLight(P.sky ? '#cfe4ff' : '#ffd9b0', P.rim ?? 1.6); rim.position.set(-4, 7, -12); s.add(rim);
  s.userData = { exp: P.exp, sun, hemi, rim, update: [] };
  return s;
}
export function pointLamp(scene, x, y, z, color = '#ffc46a', intensity = 12, dist = 14, bulb = true) {
  const l = new THREE.PointLight(color, intensity, dist, 1.6); l.position.set(x, y, z); scene.add(l);
  if (bulb) scene.add(at(sph(0.12, color, { emissive: color, ei: 3, seg: 16 }), x, y, z));
  return l;
}

// ---------------- characters ----------------
const SKIN = '#fdf6ec';
export function person(o = {}) {
  const C = { coat: '#2a4a8a', pants: '#2a2a34', skin: SKIN, eye: '#4a7ab8', browColor: '#3a2618', hat: null, hatColor: '#1a1a22', mustache: null, beard: null, glasses: false, tie: null, buttons: '#f2c14e', scale: 1, stripes: null, apron: null, ...o };
  const root = new THREE.Group();
  const g = new THREE.Group(); root.add(g); g.scale.setScalar(C.scale);
  const skinM = mat(C.skin, { rough: 0.45 });
  // legs
  const legs = [];
  for (const sx of [-0.17, 0.17]) {
    const hip = new THREE.Group(); hip.position.set(sx, 0.95, 0); g.add(hip);
    hip.add(at(cyl(0.065, 0.06, 0.85, C.pants), 0, -0.42, 0));
    hip.add(at(sph(0.13, '#1a1a1e', { seg: 16 }), 0, -0.86, 0.06, 0, 0, 0, [1, 0.6, 1.5]));
    legs.push(hip);
  }
  // body
  const body = caps(0.42, 0.42, C.coat); at(body, 0, 1.33, 0); g.add(body);
  if (C.stripes) for (let k = 0; k < 4; k++) g.add(at(mesh(new THREE.TorusGeometry(0.425, 0.035, 8, 32), mat(C.stripes)), 0, 1.1 + k * 0.15, 0, Math.PI / 2, 0, 0));
  if (C.apron) g.add(at(box(0.5, 0.6, 0.05, C.apron), 0, 1.2, 0.42));
  if (C.face !== 'v1') g.add(at(mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 28), mat(shade(C.coat, 0.8))), 0, 1.72, 0, Math.PI / 2));
  if (C.buttons) for (let k = 0; k < 3; k++) g.add(at(sph(0.035, C.buttons, { seg: 10, metal: 0.4, rough: 0.3 }), 0, 1.15 + k * 0.17, 0.425));
  if (C.tie) g.add(at(box(0.1, 0.32, 0.04, C.tie), 0, 1.52, 0.41, 0.15));
  // arms (pivot at shoulder, arm points down by default)
  const arms = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(sx * 0.4, 1.58, 0); g.add(sh);
    const up = new THREE.Group(); sh.add(up);
    up.add(at(cyl(0.05, 0.05, 0.42, C.coat), 0, -0.21, 0));
    const el = new THREE.Group(); el.position.set(0, -0.42, 0); up.add(el);
    el.add(at(cyl(0.045, 0.045, 0.38, C.coat), 0, -0.19, 0));
    const hand = sph(0.085, C.skin, { seg: 16 }); at(hand, 0, -0.42, 0); el.add(hand);
    if (C.face !== 'v1') { hand.scale.set(0.9, 1.15, 0.8); hand.add(at(caps(0.028, 0.05, C.skin), sx * -0.06, 0.03, 0.04, 0.4, 0, sx * 0.6)); el.add(at(cyl(0.062, 0.062, 0.06, shade(C.coat, 0.75)), 0, -0.34, 0)); }
    arms.push({ sh, up, el, hand, side: sx });
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 2.42, 0); g.add(head);
  head.add(sph(0.72, C.skin, { m: skinM, seg: 48 }));
  const face = new THREE.Group(); head.add(face);
  const eyes = [];
  const V2 = C.face !== 'v1';
  for (const sx of [-0.23, 0.23]) {
    const e = new THREE.Group(); e.position.set(sx, 0.08, 0.66); face.add(e);
    let ball, hl, iris = null, lid = null, lidLo = null;
    if (V2) {
      // v2 eyes: white sclera, coloured iris, pupil, glint, skin eyelids
      const scl = sph(0.13, '#fbfbf8', { seg: 24, rough: 0.2 }); scl.scale.set(0.9, 1.05, 0.55); e.add(scl);
      iris = new THREE.Group(); iris.position.set(0, -0.005, 0.06); e.add(iris);
      const ir = sph(0.078, C.eye, { seg: 20, rough: 0.25 }); ir.scale.set(1, 1.08, 0.45); iris.add(ir);
      iris.add(at(sph(0.042, '#08060a', { seg: 16, rough: 0.1 }), 0, 0, 0.03, 0, 0, 0, [1, 1.1, 0.4]));
      hl = sph(0.022, '#ffffff', { seg: 10, emissive: '#ffffff', ei: 1.2 }); hl.position.set(0.03, 0.035, 0.05); iris.add(hl);
      lid = mesh(new THREE.SphereGeometry(0.14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), skinM); lid.scale.set(0.95, 1.1, 0.82); e.add(lid);
      lidLo = mesh(new THREE.SphereGeometry(0.14, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skinM); lidLo.scale.set(0.95, 1.1, 0.82); e.add(lidLo);
      ball = scl;
    } else {
      ball = sph(0.105, '#141018', { seg: 20, rough: 0.25 }); ball.scale.set(0.85, 1.15, 0.5); e.add(ball);
      hl = at(sph(0.03, '#ffffff', { seg: 10, emissive: '#ffffff', ei: 0.6 }), 0.03, 0.05, 0.05); e.add(hl);
    }
    const arc = mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 20, Math.PI), mat('#141018')); arc.position.set(0, -0.02, 0.06); arc.visible = false; e.add(arc);
    e.userData = { ball, arc, hl, iris, lid, lidLo };
    eyes.push(e);
  }
  const brows = [];
  for (const sx of [-0.23, 0.23]) {
    const b = V2 ? caps(0.03, 0.17, C.browColor, {}) : box(0.2, 0.045, 0.05, '#2a1e1a');
    if (V2) b.rotation.z = Math.PI / 2;
    const bg = new THREE.Group(); bg.add(b); at(bg, sx, 0.33, 0.66); face.add(bg); brows.push(bg);
  }
  if (V2) {
    face.add(at(sph(0.1, C.skin, { m: mat(shade(C.skin, 0.93), { rough: 0.45 }), seg: 16 }), 0, -0.07, 0.72, 0, 0, 0, [0.9, 0.8, 0.7]));   // nose
    for (const sx of [-1, 1]) { const ear = sph(0.17, C.skin, { m: skinM, seg: 16 }); ear.scale.set(0.45, 0.85, 0.6); ear.position.set(sx * 0.7, 0.0, -0.02); head.add(ear); }
  }
  for (const sx of [-0.4, 0.4]) face.add(at(sph(0.1, '#ff9a9a', { transparent: true, opacity: 0.45, seg: 12 }), sx, -0.12, 0.56, 0, 0, 0, [1, 0.6, 0.3]));
  // mouths
  const mouthG = new THREE.Group(); mouthG.position.set(0, -0.25, 0.68); face.add(mouthG);
  const smile = mesh(new THREE.TorusGeometry(0.13, 0.028, 8, 24, Math.PI), mat('#2a1418')); smile.rotation.z = Math.PI; mouthG.add(smile);
  const openM = sph(0.12, '#4a1420', { seg: 20 }); openM.scale.set(1.1, 0.8, 0.35); mouthG.add(openM);
  const tongue = sph(0.07, '#e0606a', { seg: 12 }); tongue.position.set(0, -0.05, 0.02); tongue.scale.set(1, 0.6, 0.4); openM.add(tongue);
  const flat = box(0.2, 0.035, 0.04, '#2a1418'); mouthG.add(flat);
  if (C.mustache) { for (const sx of [-1, 1]) face.add(at(sph(0.11, C.mustache, { seg: 16 }), sx * 0.1, -0.12, 0.7, 0, 0, sx * 0.3, [1.4, 0.55, 0.5])); }
  if (C.beard) { const bd = sph(0.55, C.beard, { seg: 32 }); bd.scale.set(1.05, 0.75, 0.8); bd.position.set(0, -0.42, 0.18); head.add(bd); }
  if (C.glasses) for (const sx of [-0.23, 0.23]) { const r = mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 24), mat('#2a2a2a', { metal: 0.5 })); at(r, sx, 0.08, 0.7); face.add(r); }
  // hats
  if (C.hat === 'tophat') { head.add(at(cyl(0.95, 0.95, 0.05, C.hatColor), 0, 0.55, 0)); head.add(at(cyl(0.5, 0.52, 0.85, C.hatColor), 0, 0.98, 0)); head.add(at(cyl(0.525, 0.525, 0.14, '#7a3a8a'), 0, 0.64, 0)); head.rotation.x = 0; }
  if (C.hat === 'bowler') { head.add(at(cyl(0.9, 0.9, 0.05, C.hatColor), 0, 0.52, 0)); const d = sph(0.56, C.hatColor); d.scale.set(1, 0.85, 1); d.position.y = 0.58; head.add(d); }
  if (C.hat === 'cap' || C.hat === 'flatcap') { const d = sph(0.74, C.hatColor, { seg: 32 }); d.scale.set(1.02, 0.55, 1.02); d.position.y = 0.32; head.add(d); head.add(at(box(0.7, 0.05, 0.45, C.hatColor), 0, 0.34, 0.75, -0.15)); }
  if (C.hat === 'postal') { const d = cyl(0.68, 0.7, 0.32, C.hatColor); d.position.y = 0.58; head.add(d); head.add(at(box(0.8, 0.04, 0.4, '#1a1a1a'), 0, 0.44, 0.7, -0.25)); head.add(at(box(0.3, 0.12, 0.03, '#e0b040', { metal: 0.6 }), 0, 0.62, 0.69)); }
  if (C.hat === 'hardhat') { const d = sph(0.76, C.hatColor, { seg: 32 }); d.scale.set(1, 0.7, 1); d.position.y = 0.3; head.add(d); head.add(at(cyl(0.95, 0.95, 0.04, C.hatColor), 0, 0.3, 0.05)); }
  if (C.hat === 'cowboy') { head.add(at(cyl(1.15, 1.15, 0.05, C.hatColor), 0, 0.5, 0)); head.add(at(cyl(0.45, 0.55, 0.6, C.hatColor), 0, 0.8, 0)); }
  const shadowBlob = mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }), { cast: false, recv: false });
  shadowBlob.rotation.x = -Math.PI / 2; shadowBlob.position.y = 0.01; root.add(shadowBlob);

  const P = { root, g, head, face, eyes, brows, arms, legs, parts: { smile, openM, flat } };
  // pose: arms [raise (0 down .. 180 up, forward plane), spread (sideways), elbow], mood, talk
  P.pose = function (p = {}, t = 0) {
    const q = { armL: [8, 10, 10], armR: [8, 10, 10], mood: 'neutral', talk: false, look: [0, 0], walk: 0, bob: 0, lean: 0, ...p };
    arms.forEach((a, i) => {
      const [raise, spread, elbow] = i === 0 ? q.armL : q.armR;
      a.sh.rotation.set(-raise * deg, 0, a.side * spread * deg);
      a.el.rotation.set(-elbow * deg, 0, 0);
    });
    const sw = q.walk ? Math.sin(t * 9) * 0.5 : 0;
    legs[0].rotation.x = sw; legs[1].rotation.x = -sw;
    if (q.walk) { arms[0].sh.rotation.x += -sw * 0.6; arms[1].sh.rotation.x += sw * 0.6; }
    g.position.y = (q.walk ? Math.abs(Math.sin(t * 9)) * 0.06 : 0) + (q.bob ? Math.sin(t * q.bob) * 0.04 : 0);
    g.rotation.x = q.lean * deg;
    head.rotation.set(q.look[1] * deg + (q.talk ? Math.sin(t * 13) * 0.03 : 0), q.look[0] * deg, 0);
    // face
    const m = q.mood;
    const blink = (t * 0.7 + root.id * 0.37) % 3.3 < 0.1;
    eyes.forEach((e) => {
      const { ball, arc, hl, iris, lid, lidLo } = e.userData;
      const happy = m === 'happy' || m === 'laugh';
      if (iris) {
        // v2: eyelids instead of squashing; iris follows gaze a little
        let top = { neutral: 0.3, happy: 0.34, laugh: 1, angry: 0.52, shock: 0.05, sad: 0.5, shut: 1, smug: 0.55 }[m] ?? 0.3;
        let bot = { happy: 0.3, laugh: 0, smug: 0.2 }[m] ?? 0;
        if (blink) top = 1;
        lid.rotation.x = lerp(-1.6, 1.5, top); lidLo.rotation.x = lerp(1.6, -1.5, bot);
        lid.visible = top > 0.02 && m !== 'laugh'; lidLo.visible = bot > 0.02 && m !== 'laugh';
        arc.visible = m === 'laugh'; ball.visible = iris.visible = m !== 'laugh';
        iris.position.x = clamp(-q.look[0] / 400, -0.03, 0.03) + (q.gaze ? q.gaze[0] : 0);
        iris.position.y = -0.005 + clamp(q.look[1] / 500, -0.02, 0.02) + (q.gaze ? q.gaze[1] : 0);
        iris.scale.setScalar(m === 'shock' ? 0.8 : 1);
        return;
      }
      let sy = 1.15;
      if (m === 'shock') sy = 1.45;
      if (m === 'angry' || m === 'smug') sy = 0.9;
      if (blink || m === 'shut') sy = 0.12;
      ball.visible = !happy; hl.visible = !happy && sy > 0.5; arc.visible = happy;
      ball.scale.set(0.85, sy, 0.5);
    });
    const bs = { neutral: [0, 0.33], happy: [0, 0.37], laugh: [0, 0.38], angry: [0.45, 0.27], shock: [0, 0.45], sad: [-0.35, 0.33], shut: [0, 0.33], smug: [0.2, 0.31] }[m] || [0, 0.33];
    brows.forEach((b, i) => { b.rotation.z = (i === 0 ? -1 : 1) * bs[0]; b.position.y = bs[1] + (q.talk ? Math.max(0, Math.sin(t * 5.3 + i)) * 0.015 : 0); });
    const talkOpen = q.talk && (Math.sin(t * 17) > 0);
    smile.visible = !talkOpen && ['happy', 'smug', 'neutral'].includes(m) && m !== 'neutral' || (!talkOpen && m === 'neutral' && false);
    openM.visible = talkOpen || ['laugh', 'shock'].includes(m);
    flat.visible = !smile.visible && !openM.visible;
    smile.rotation.z = Math.PI; smile.scale.set(1, m === 'sad' || m === 'angry' ? -1 : 1, 1);
    if (m === 'sad' || m === 'angry') { smile.visible = !talkOpen; flat.visible = false; smile.rotation.z = 0; smile.scale.set(1, 1, 1); smile.position.y = -0.12; } else smile.position.y = 0;
    openM.scale.set(m === 'shock' ? 0.8 : 1.1, m === 'shock' ? 1.2 : (talkOpen ? 0.55 + 0.35 * Math.abs(Math.sin(t * 17)) : 0.8), 0.35);
    return P;
  };
  P.handPos = (i) => { const v = new THREE.Vector3(); arms[i].hand.getWorldPosition(v); return v; };
  P.pose();
  return P;
}

// ---------------- props ----------------
export function crate(size = 0.6, label = 'PARCEL POST', color = '#c89058') {
  const g = new THREE.Group();
  const m = mat(color, { map: planksTex(color, 1, 1, 7) });
  const b = mesh(new THREE.BoxGeometry(size, size * 0.7, size * 0.8), m); b.position.y = size * 0.35; g.add(b);
  if (label) { const l = textPlane(label, size * 0.8, size * 0.35, { font: 'bold 60px DejaVu Sans', stamp: '#c8323c', w: 512, h: 220 }); l.position.set(0, size * 0.38, size * 0.401); g.add(l); }
  return g;
}
export function lampPost(scene, x, z, lit) {
  const g = new THREE.Group();
  g.add(at(cyl(0.07, 0.1, 4, '#1e1e26', { metal: 0.5 }), 0, 2, 0));
  g.add(at(box(0.4, 0.5, 0.4, lit ? '#fff0b0' : '#d8d8c8', { emissive: lit ? '#ffcf70' : null, ei: 2 }), 0, 4.2, 0));
  g.position.set(x, 0, z); scene.add(g);
  if (lit) pointLamp(scene, x, 4.2, z + 0.3, '#ffc46a', 25, 16, false);
  return g;
}
export function windowPane(w, h, color = '#bfe6ff', frame = '#f4ead2', ei = 1.2) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.PlaneGeometry(w, h), mat(color, { emissive: color, ei }), { cast: false }));
  for (const [x, y, ww, hh] of [[0, h / 2, w + 0.16, 0.12], [0, -h / 2, w + 0.16, 0.12], [-w / 2, 0, 0.12, h], [w / 2, 0, 0.12, h], [0, 0, 0.08, h], [0, 0, w, 0.08]])
    g.add(at(box(ww, hh, 0.1, frame), x, y, 0.03));
  return g;
}
export function room(scene, { w = 14, d = 10, h = 6, wall = '#2a5a4a', motif = '#d8c890', floor = '#a87448', kind = 'fleur', wains = '#5a3020' } = {}) {
  const fl = mesh(new THREE.PlaneGeometry(w, d), mat(floor, { map: planksTex(floor, w / 3, d / 3) }), { cast: false }); fl.rotation.x = -Math.PI / 2; scene.add(fl);
  const wm = mat(wall, { map: wallpaperTex(wall, motif, w / 2.5, h / 2.5, kind), rough: 0.9 });
  const back = mesh(new THREE.PlaneGeometry(w, h), wm, { cast: false }); back.position.set(0, h / 2, -d / 2); scene.add(back);
  for (const s of [-1, 1]) { const sw = mesh(new THREE.PlaneGeometry(d, h), wm, { cast: false }); sw.position.set(s * w / 2, h / 2, 0); sw.rotation.y = -s * Math.PI / 2; scene.add(sw); }
  scene.add(at(box(w, 1.4, 0.12, wains, { map: planksTex(wains, 4, 1, 3) }), 0, 0.7, -d / 2 + 0.06));
  for (const s of [-1, 1]) scene.add(at(box(0.12, 1.4, d, wains), s * (w / 2 - 0.06), 0.7, 0));
  scene.add(at(box(w, 0.1, 0.2, '#e8d8b0'), 0, 1.45, -d / 2 + 0.1));
  const ceil = mesh(new THREE.PlaneGeometry(w, d), mat('#e8dcc8'), { cast: false }); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; scene.add(ceil);
  return { w, d, h };
}
export function ground(scene, color = '#d8a868', size = 200, rep = 30, kind = 'noise') {
  const t = kind === 'noise' ? noiseTex(color, rep, rep) : planksTex(color, rep, rep);
  const g = mesh(new THREE.PlaneGeometry(size, size), mat(color, { map: t, rough: 0.95 }), { cast: false });
  g.rotation.x = -Math.PI / 2; scene.add(g); return g;
}
export function rock(color = '#c0603a', seed = 1) {
  const geo = new THREE.DodecahedronGeometry(1, 1); const p = geo.attributes.position; const r = rnd(seed);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (0.8 + r() * 0.4), p.getY(i) * (0.8 + r() * 0.4), p.getZ(i) * (0.8 + r() * 0.4));
  geo.computeVertexNormals();
  return mesh(geo, mat(color, { rough: 0.95, extra: { flatShading: true } }));
}
export function mesa(w, h, d, color = '#c0603a') {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(w * 0.45, w * 0.55, h, 9, 3); const p = geo.attributes.position; const r = rnd(w * 10);
  for (let i = 0; i < p.count; i++) { const k = 0.85 + r() * 0.3; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * d / w); }
  geo.computeVertexNormals();
  const m = mesh(geo, mat(color, { rough: 0.95, extra: { flatShading: true } })); m.position.y = h / 2; g.add(m);
  for (let k = 0; k < 3; k++) g.add(at(mesh(new THREE.CylinderGeometry(w * 0.552, w * 0.552, h * 0.04, 9), mat(shade(color, 0.75))), 0, h * (0.3 + k * 0.22), 0, 0, 0, 0, [1, 1, d / w]));
  return g;
}
export function tree(h = 3, color = '#3f8a3f') {
  const g = new THREE.Group();
  g.add(at(cyl(0.12, 0.18, h * 0.5, '#7a4a2a'), 0, h * 0.25, 0));
  for (const [x, y, z, r] of [[0, h * 0.7, 0, h * 0.32], [h * 0.18, h * 0.6, 0.1, h * 0.24], [-h * 0.17, h * 0.62, -0.1, h * 0.25], [0, h * 0.9, 0, h * 0.22]])
    g.add(at(sph(r, color, { rough: 0.85 }), x, y, z));
  return g;
}
export function pine(h = 4, color = '#2f6a4a', snow = false) {
  const g = new THREE.Group();
  g.add(at(cyl(0.1, 0.15, h * 0.3, '#5a3a24'), 0, h * 0.15, 0));
  for (let k = 0; k < 3; k++) {
    const c = mesh(new THREE.ConeGeometry(h * (0.32 - k * 0.07), h * 0.42, 10), mat(color, { rough: 0.85, extra: { flatShading: true } }));
    c.position.y = h * (0.35 + k * 0.22); g.add(c);
    if (snow) { const s = mesh(new THREE.ConeGeometry(h * (0.2 - k * 0.04), h * 0.16, 10), mat('#ffffff')); s.position.y = h * (0.49 + k * 0.22); g.add(s); }
  }
  return g;
}
export function horse(color = '#8a5a34') {
  const H_ = { root: new THREE.Group(), legs: [] }; const g = H_.root;
  const body = caps(0.45, 1.2, color); body.rotation.z = Math.PI / 2; body.position.y = 1.45; g.add(body);
  for (const [x, z] of [[-0.6, -0.22], [-0.6, 0.22], [0.6, -0.22], [0.6, 0.22]]) {
    const hip = new THREE.Group(); hip.position.set(x, 1.3, z); g.add(hip);
    hip.add(at(cyl(0.09, 0.07, 1.25, color), 0, -0.62, 0)); hip.add(at(cyl(0.1, 0.1, 0.12, '#2a2020'), 0, -1.25, 0)); H_.legs.push(hip);
  }
  const neck = caps(0.22, 0.6, color); neck.position.set(1.0, 1.95, 0); neck.rotation.z = -0.7; g.add(neck);
  const head = caps(0.2, 0.55, color); head.position.set(1.35, 2.2, 0); head.rotation.z = -1.9; g.add(head);
  for (const z of [-0.12, 0.12]) g.add(at(sph(0.05, '#111', { seg: 10 }), 1.3, 2.35, z * 1.5));
  for (const z of [-0.1, 0.1]) g.add(at(mesh(new THREE.ConeGeometry(0.07, 0.22, 8), mat(color)), 1.2, 2.55, z));
  g.add(at(box(0.08, 0.7, 0.12, '#2a1a14'), 0.85, 2.15, 0, 0, 0, -0.7));
  const tail = caps(0.07, 0.6, '#2a1a14'); tail.position.set(-1.1, 1.4, 0); tail.rotation.z = -0.5; g.add(tail);
  H_.step = (t, speed = 1) => { H_.legs.forEach((l, i) => l.rotation.z = Math.sin(t * 7 * speed + (i % 2 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 0.35); g.position.y = Math.abs(Math.sin(t * 7 * speed)) * 0.04; };
  return H_;
}
export function wagon(cover = '#f4ead2', wood = '#8a5a34') {
  const g = new THREE.Group();
  g.add(at(box(2.6, 0.6, 1.4, wood, { map: planksTex(wood, 2, 1, 9) }), 0, 1.0, 0));
  const c = mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.5, 24, 1, true, 0, Math.PI), mat(cover, { extra: { side: THREE.DoubleSide } }));
  c.rotation.z = Math.PI / 2; c.rotation.y = 0; c.rotation.x = 0; c.position.y = 1.3; c.rotation.set(0, 0, Math.PI / 2); g.add(c);
  c.rotation.set(Math.PI / 2, 0, Math.PI / 2); c.rotation.set(0, Math.PI / 2, 0); c.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
  const wheels = [];
  for (const [x, z] of [[-0.9, -0.75], [-0.9, 0.75], [0.9, -0.75], [0.9, 0.75]]) {
    const w = mesh(new THREE.TorusGeometry(0.45, 0.06, 8, 24), mat('#3a2418')); w.position.set(x, 0.5, z); g.add(w);
    for (let k = 0; k < 4; k++) { const s = box(0.05, 0.9, 0.04, '#5a3a24'); s.rotation.z = k * Math.PI / 4; w.add(s); }
    wheels.push(w);
  }
  g.userData.wheels = wheels;
  return g;
}

// ---------------- camera shots ----------------
// shot: { s: sceneKey, t: start, from: {p:[x,y,z], l:[x,y,z], fov}, to: {...} }
export function shotIndex(SHOTS, t) { let i = 0; SHOTS.forEach((s, k) => { if (t >= s.t) i = k; }); return i; }
export function applyCam(cam, shot, u, t) {
  const a = shot.from, b = shot.to || shot.from;
  const k = smooth(u);
  const p = a.p.map((v, i) => lerp(v, b.p[i], k)); const l = a.l.map((v, i) => lerp(v, b.l[i], k));
  const hx = Math.sin(t * 0.9) * 0.025, hy = Math.sin(t * 1.3 + 1) * 0.02;   // handheld drift
  cam.position.set(p[0] + hx, p[1] + hy, p[2]); cam.lookAt(l[0], l[1], l[2]);
  cam.userData.focus = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
  cam.fov = lerp(a.fov || 35, b.fov || a.fov || 35, k); cam.updateProjectionMatrix();
}

// ---------------- richer environments ----------------
// puffy clouds: clusters of soft spheres; returns group (call .drift(t))
export function clouds(scene, { n = 10, y = 30, spread = 120, z = -60, color = '#ffffff', ei = 0.25, size = 6, seed = 3, depth = 40 } = {}) {
  const g = new THREE.Group(); const r = rnd(seed);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: new THREE.Color(color), emissiveIntensity: ei, flatShading: false });
  for (let k = 0; k < n; k++) {
    const c = new THREE.Group(); const s = size * (0.6 + r() * 0.8);
    const puffs = 5 + Math.floor(r() * 4);
    for (let j = 0; j < puffs; j++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(s * (0.45 + r() * 0.35), 20, 12), m);
      p.position.set((j - puffs / 2) * s * 0.45, (r() - 0.3) * s * 0.35, (r() - 0.5) * s * 0.4); p.scale.y = 0.7; c.add(p);
    }
    c.position.set((r() - 0.5) * spread, y + (r() - 0.5) * 8, z - r() * depth); g.add(c);
  }
  g.drift = (t, v = 0.4) => g.children.forEach((c, k) => { c.position.x += 0; c.userData.x0 ??= c.position.x; c.position.x = c.userData.x0 + t * v * (0.6 + (k % 3) * 0.3); });
  scene.add(g); return g;
}
// far mountain range with optional snow caps
export function mountains(scene, { z = -80, n = 9, spread = 200, h = 30, color = '#5a6a8a', snow = '#ffffff', seed = 7, x0 = 0 } = {}) {
  const g = new THREE.Group(); const r = rnd(seed);
  for (let k = 0; k < n; k++) {
    const hh = h * (0.6 + r() * 0.7), rad = hh * (0.9 + r() * 0.5);
    const geo = new THREE.ConeGeometry(rad, hh, 9, 4); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const yv = p.getY(i); if (yv < hh / 2 - 0.01) { p.setX(i, p.getX(i) * (0.85 + r() * 0.3)); p.setZ(i, p.getZ(i) * (0.85 + r() * 0.3)); } }
    geo.computeVertexNormals();
    const m = mesh(geo, mat(color, { rough: 0.95, extra: { flatShading: true } }), { cast: false });
    m.position.set(x0 + (k / (n - 1) - 0.5) * spread + (r() - 0.5) * 15, hh / 2 - 1, z - r() * 30); g.add(m);
    if (snow) { const cap = mesh(new THREE.ConeGeometry(rad * 0.36, hh * 0.36, 9, 1), mat(snow, { rough: 0.8, extra: { flatShading: true } }), { cast: false }); cap.position.set(m.position.x, m.position.y + hh * 0.32 + 0.05, m.position.z); g.add(cap); }
  }
  scene.add(g); return g;
}
// falling snow / particles; returns update(t)
export function snowfall(scene, { n = 1500, w = 40, h = 20, d = 40, cx = 0, cz = 0, size = 0.09, speed = 1.2, color = '#ffffff', wind = 0.3 } = {}) {
  const pos = new Float32Array(n * 3); const r = rnd(11); const base = [];
  for (let i = 0; i < n; i++) { base.push([cx + (r() - 0.5) * w, r() * h, cz + (r() - 0.5) * d, r() * 6.28]); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const g2 = c.getContext('2d');
  const gr = g2.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g2.fillStyle = gr; g2.fillRect(0, 0, 32, 32);
  const m = new THREE.PointsMaterial({ color, size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false });
  const pts = new THREE.Points(geo, m); scene.add(pts);
  const upd = (t, k = 1) => { for (let i = 0; i < n; i++) { const b = base[i]; pos[i * 3] = b[0] + Math.sin(t * 0.8 + b[3]) * 0.4 + t * wind * k; pos[i * 3] = ((pos[i * 3] - cx + w / 2) % w + w) % w + cx - w / 2; pos[i * 3 + 1] = ((b[1] - t * speed * k * (0.7 + (i % 5) * 0.12)) % h + h) % h; pos[i * 3 + 2] = b[2]; } geo.attributes.position.needsUpdate = true; };
  upd(0); pts.userData.update = upd; return pts;
}
export function stars(scene, n = 200, r0 = 120, seed = 5) {
  const pos = new Float32Array(n * 3); const r = rnd(seed);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.15 + r() * 1.2; pos[i * 3] = Math.cos(a) * Math.cos(e) * r0; pos[i * 3 + 1] = Math.sin(e) * r0; pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r0; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.7, fog: false })); scene.add(p); return p;
}
export function sunDisk(scene, x, y, z, r = 8, color = '#ffd27a') {
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color, fog: false, toneMapped: false })); s.position.set(x, y, z); scene.add(s);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.8, 24, 16), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.25, fog: false, depthWrite: false })); halo.position.copy(s.position); scene.add(halo);
  return s;
}
// hair helper for person(): adds a hair cap (+ optional bob / ponytail)
export function hair(P, color = '#2a1a18', style = 'bob') {
  const m = mat(color, { rough: 0.5 });
  const cap = mesh(new THREE.SphereGeometry(0.76, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.55), m); cap.rotation.x = -0.55; cap.position.set(0, 0.06, -0.06); P.head.add(cap);
  if (style === 'bob') for (const sx of [-1, 1]) { const s = mesh(new THREE.SphereGeometry(0.34, 20, 14), m); s.scale.set(0.7, 1.25, 1); s.position.set(sx * 0.62, -0.18, -0.08); P.head.add(s); }
  if (style === 'pony') { const s = mesh(new THREE.CapsuleGeometry(0.17, 0.5, 6, 12), m); s.position.set(0, -0.2, -0.75); s.rotation.x = 0.4; P.head.add(s); }
  const bang = mesh(new THREE.SphereGeometry(0.5, 24, 12), m); bang.scale.set(1.2, 0.28, 0.5); bang.position.set(0, 0.5, 0.45); bang.rotation.x = -0.75; P.head.add(bang);
  return P;
}

// ---------------- batch 15-17 helpers (modern props) ----------------
// dynamic canvas texture: returns {tex, draw(fn)} — call draw((ctx,w,h)=>...) any frame to redraw
export function dynTex(w = 1024, h = 640) {
  const [c, x] = cv(w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  let last = null;
  return { tex: t, canvas: c, ctx: x, draw(fn, key = null) { if (key !== null && key === last) return; last = key; x.clearRect(0, 0, w, h); fn(x, w, h); t.needsUpdate = true; } };
}
export function fitText(x, txt, w, size, font = 'DejaVu Sans') { let f = size; x.font = `bold ${f}px ${font}`; while (x.measureText(txt).width > w && f > 20) { f -= 6; x.font = `bold ${f}px ${font}`; } return f; }
export function screenMat(dt, glow = 0.9) { return new THREE.MeshStandardMaterial({ map: dt.tex, emissive: '#ffffff', emissiveMap: dt.tex, emissiveIntensity: glow, roughness: 0.3 }); }
// computer: kind 'crt' (2010 beige) | 'laptop' | 'flat'
export function computer(dt, kind = 'flat') {
  const g = new THREE.Group();
  if (kind === 'crt') {
    g.add(at(box(1.5, 1.25, 1.2, '#d8d0b8', { rough: 0.5 }), 0, 0.85, -0.35));
    g.add(at(mesh(new THREE.PlaneGeometry(1.22, 0.95), screenMat(dt)), 0, 0.88, 0.255));
    g.add(at(box(0.6, 0.2, 0.6, '#d8d0b8'), 0, 0.1, -0.2));
    g.add(at(box(1.4, 0.06, 0.5, '#e6decb'), 0, 0.03, 0.75));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 12; k++) g.add(at(box(0.09, 0.03, 0.08, '#f4efe2'), -0.55 + k * 0.1, 0.075, 0.6 + r * 0.1));
  } else if (kind === 'laptop') {
    g.add(at(box(1.3, 0.05, 0.9, '#b8bcc4', { metal: 0.6, rough: 0.3 }), 0, 0.025, 0));
    const lid = new THREE.Group(); lid.position.set(0, 0.05, -0.45); lid.rotation.x = -0.25; g.add(lid);
    lid.add(at(box(1.3, 0.85, 0.04, '#b8bcc4', { metal: 0.6, rough: 0.3 }), 0, 0.425, 0));
    lid.add(at(mesh(new THREE.PlaneGeometry(1.18, 0.74), screenMat(dt)), 0, 0.43, 0.025));
    g.add(at(box(1.1, 0.01, 0.4, '#2a2c30'), 0, 0.055, -0.05));
  } else {
    g.add(at(box(1.9, 1.15, 0.06, '#1a1c22', { rough: 0.3 }), 0, 1.05, 0));
    g.add(at(mesh(new THREE.PlaneGeometry(1.8, 1.05), screenMat(dt)), 0, 1.05, 0.035));
    g.add(at(box(0.12, 0.5, 0.08, '#2a2c30'), 0, 0.3, -0.05)); g.add(at(box(0.6, 0.04, 0.4, '#2a2c30'), 0, 0.03, -0.05));
    g.add(at(box(1.2, 0.04, 0.4, '#2a2c30'), 0, 0.03, 0.6)); g.add(at(box(0.18, 0.04, 0.26, '#2a2c30'), 0.9, 0.03, 0.6));
  }
  return g;
}
export function desk(w = 3.2, d = 1.6, color = '#8a5a34') {
  const g = new THREE.Group(); const m = mat(color, { map: planksTex(color, 2, 1, 3), rough: 0.55 });
  g.add(at(mesh(new THREE.BoxGeometry(w, 0.12, d), m), 0, 1.45, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.1, 1.4, 0.1, shade(color, 0.7)), sx * (w / 2 - 0.12), 0.7, sz * (d / 2 - 0.12)));
  return g;
}
export function chair(color = '#2a2c34') {
  const g = new THREE.Group();
  g.add(at(box(0.9, 0.14, 0.9, color), 0, 1.0, 0)); g.add(at(box(0.9, 1.1, 0.12, color), 0, 1.6, -0.42));
  g.add(at(cyl(0.05, 0.05, 0.9, '#5a5c64', { metal: 0.6 }), 0, 0.5, 0));
  for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; g.add(at(box(0.5, 0.05, 0.06, '#5a5c64'), Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.25, 0, -a)); }
  return g;
}
export function palm(h = 6, seed = 2) {
  const g = new THREE.Group(); const r = rnd(seed);
  const n = 8; let px = 0;
  for (let k = 0; k < n; k++) { const y = k * h / n; px = Math.sin(k * 0.35) * 0.5; g.add(at(cyl(0.22 - k * 0.012, 0.26 - k * 0.012, h / n + 0.05, '#8a6a44', { rough: 0.8 }), px, y + h / (2 * n), 0)); }
  const top = new THREE.Group(); top.position.set(px, h, 0); g.add(top);
  for (let k = 0; k < 8; k++) {
    const leaf = new THREE.Group(); leaf.rotation.y = k * Math.PI / 4 + r() * 0.3; top.add(leaf);
    const l = mesh(new THREE.SphereGeometry(1, 16, 8), mat(k % 2 ? '#2f9a4a' : '#3fb05a', { rough: 0.6 })); l.scale.set(1.9, 0.07, 0.38); l.position.set(1.7, -0.45, 0); l.rotation.z = -0.4; leaf.add(l);
  }
  for (let k = 0; k < 3; k++) top.add(at(sph(0.2, '#6a4a24'), Math.cos(k * 2) * 0.25, -0.25, Math.sin(k * 2) * 0.25));
  return g;
}
export function car(color = '#e0303c', { sign = null, van = false } = {}) {
  const g = new THREE.Group(); const body = mat(color, { rough: 0.25, metal: 0.3 });
  const L = van ? 5.0 : 4.2;
  g.add(at(mesh(new THREE.BoxGeometry(L, 0.9, 1.9), body), 0, 0.85, 0));
  if (van) g.add(at(mesh(new THREE.BoxGeometry(3.4, 1.5, 1.9), body), -0.75, 2.0, 0));
  else g.add(at(mesh(new THREE.BoxGeometry(2.3, 0.8, 1.75), body), -0.2, 1.65, 0));
  const glass = mat('#9ad0f0', { rough: 0.05, metal: 0.4, emissive: '#3a6a90', ei: 0.2 });
  if (van) { g.add(at(mesh(new THREE.BoxGeometry(0.05, 0.7, 1.6), glass), 1.71, 1.75, 0, 0, 0, -0.3)); g.add(at(box(1.6, 1.4, 1.5, color), 1.6, 1.25, 0)); g.add(at(mesh(new THREE.BoxGeometry(0.05, 0.6, 1.4), glass), 2.41, 1.55, 0, 0, 0, -0.25)); }
  else { g.add(at(mesh(new THREE.BoxGeometry(2.0, 0.6, 1.8), glass), -0.2, 1.62, 0)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.42, 0.42, 0.3, '#1a1a1e', { seg: 20 }); w.rotation.x = Math.PI / 2; at(w, sx * L * 0.32, 0.42, sz * 0.92); g.add(w); g.add(at(cyl(0.2, 0.2, 0.32, '#c8ccd4', { metal: 0.7, rough: 0.2 }), sx * L * 0.32, 0.42, sz * 0.92, Math.PI / 2)); }
  for (const sz of [-0.65, 0.65]) g.add(at(sph(0.14, '#fff8d0', { emissive: '#fff0b0', ei: 2, seg: 12 }), L / 2, 0.95, sz));
  if (sign) { const s = textPlane([sign], 1.6, 0.5, { bg: '#ffffff', fg: color, font: 'bold 110px DejaVu Sans', border: color, w: 640, h: 200 }); at(s, -0.2, van ? 2.25 : 2.3, 0); s.rotation.y = 0; const s2 = s.clone(); s2.rotation.y = Math.PI; g.add(s); g.add(s2); if (!van) { s.position.y = 2.3; const t2 = box(1.7, 0.55, 0.1, '#ffffff'); at(t2, -0.2, 2.3, 0); g.add(t2); s.position.z = 0.06; s2.position.z = -0.06; } else { s.position.set(-0.75, 2.1, 0.96); s2.position.set(-0.75, 2.1, -0.96); } }
  return g;
}
export function house(wall = '#f4d8a8', roof = '#c84a3a', { w = 7, d = 6, h = 3.4, door = '#3a7ad0' } = {}) {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.BoxGeometry(w, h, d), mat(wall, { map: noiseTex(wall, 3, 2, 0.08, 4), rough: 0.8 })), 0, h / 2, 0));
  const rs = new THREE.Shape(); const ov = Math.min(0.4, w * 0.06), rh = Math.min(2.2, w * 0.32); rs.moveTo(-w / 2 - ov, 0); rs.lineTo(0, rh); rs.lineTo(w / 2 + ov, 0); rs.closePath();
  const rg = new THREE.ExtrudeGeometry(rs, { depth: d + 2 * ov, bevelEnabled: false }); g.add(at(mesh(rg, mat(roof, { rough: 0.6 })), 0, h, -d / 2 - ov));
  const k_ = Math.min(1, w / 7, h / 3.4), dx = 0.6 * k_;
  g.add(at(box(1.1 * k_, 2.1 * k_, 0.12 * k_, door), dx, 1.05 * k_, d / 2 + 0.02)); g.add(at(sph(0.06 * k_, '#f2c14e', { metal: 0.7 }), dx + 0.35 * k_, 1.05 * k_, d / 2 + 0.1 * k_));
  for (const sx of [-2.0, 2.4]) { g.add(at(mesh(new THREE.BoxGeometry(1.2 * k_, 1.0 * k_, 0.08 * k_), mat('#bfe6ff', { emissive: '#ffd890', ei: 0.35, rough: 0.1 })), sx * k_, 2.0 * k_, d / 2 + 0.02)); g.add(at(box(1.4 * k_, 0.1 * k_, 0.15 * k_, '#ffffff'), sx * k_, 1.45 * k_, d / 2 + 0.05 * k_)); }
  g.add(at(box(2.2 * k_, 0.15 * k_, 1.2 * k_, '#c8b8a0'), dx, 0.07 * k_, d / 2 + 0.6 * k_));
  g.userData.doorX = dx; g.userData.front = d / 2;
  return g;
}
export function confetti(scene, { n = 500, cx = 0, cy = 8, cz = 0, w = 14, h = 10, d = 8 } = {}) {
  const cols = ['#ff3b5c', '#ffd23f', '#3bceac', '#4a8af4', '#c86aff', '#ff8a3c'];
  const geo = new THREE.PlaneGeometry(0.12, 0.2); const ms = cols.map((c) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  const g = new THREE.Group(); const r = rnd(11); const parts = [];
  for (let k = 0; k < n; k++) { const m = new THREE.Mesh(geo, ms[k % cols.length]); g.add(m); parts.push([r() * w - w / 2, r() * h, r() * d - d / 2, r() * 6, r() * 0.6 + 0.6]); }
  g.position.set(cx, 0, cz); scene.add(g);
  g.userData.update = (t) => parts.forEach((p, k) => { const m = g.children[k]; const y = cy + p[1] - ((t * p[4] * 1.4 + p[1]) % h); m.position.set(p[0] + Math.sin(t * 1.3 + p[3]) * 0.4, y, p[2]); m.rotation.set(t * 3 + p[3], t * 2 + k, p[3]); });
  return g;
}
const CROWD_COLS = ['#e0303c', '#2a8ad0', '#f2c14e', '#2aa05a', '#c86aff', '#ff8a3c', '#1ac8c8', '#ff6aa8'];
const SKINS = ['#fde6d4', '#f0c8a0', '#c89070', '#8a5a3a', '#fbe0c8'];
const HAIRS = ['#2a1a10', '#c8902a', '#5a3a24', '#1a1a1a', '#a8401a'];
export function crowd(scene, n = 12, { x0 = -6, x1 = 6, z0 = -3, z1 = 0, seed = 4, scale = 1 } = {}) {
  const r = rnd(seed); const ps = [];
  for (let k = 0; k < n; k++) {
    const p = person({ coat: CROWD_COLS[k % 8], pants: k % 3 ? '#2a3a5a' : '#3a2a2a', skin: SKINS[k % 5], eye: k % 2 ? '#4a7ab8' : '#5a3a1a', buttons: null, scale: scale * (0.85 + r() * 0.2) });
    hair(p, HAIRS[k % 5], k % 3 === 0 ? 'bob' : (k % 3 === 1 ? 'pony' : 'none'));
    at(p.root, lerp(x0, x1, r()), 0, lerp(z0, z1, r()), 0, (r() - 0.5) * 0.6); scene.add(p.root);
    p.seed = r() * 10; ps.push(p);
  }
  ps.cheer = (t, mood = 'laugh') => ps.forEach((p, k) => { const up = Math.sin(t * 6 + p.seed) > 0; p.pose({ mood: k % 4 === 0 ? 'happy' : mood, armL: up ? [160, 20, 10] : [120, 30, 40], armR: up ? [140, 30, 20] : [165, 15, 10], bob: 9 + k % 3, look: [Math.sin(p.seed) * 20, 0] }, t + p.seed); p.g.position.y = Math.abs(Math.sin(t * 6 + p.seed)) * 0.25; });
  return ps;
}
export function coinTex(sym = '₿', face = '#f6c23a', ink = '#a86a08') {
  const [c, x] = cv(256, 256); x.fillStyle = face; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = ink; x.lineWidth = 14; x.beginPath(); x.arc(128, 128, 104, 0, Math.PI * 2); x.stroke();
  x.fillStyle = ink; x.font = 'bold 150px DejaVu Sans'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(sym, 128, 136);
  return tex(c);
}
export function coin(r = 0.5, sym = '₿') {
  const face = new THREE.MeshStandardMaterial({ map: coinTex(sym), metalness: 0.75, roughness: 0.28, emissive: '#5a3a00', emissiveIntensity: 0.25 });
  const edge = mat('#d8a020', { metal: 0.8, rough: 0.3 });
  const m = mesh(new THREE.CylinderGeometry(r, r, r * 0.16, 40), [edge, face, face]); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g;
}
// pile of coins as one InstancedMesh; .grow(u) shows first u fraction
export function coinPile(scene, { n = 1500, r = 0.3, radius = 6, height = 5, cx = 0, cz = 0, seed = 9 } = {}) {
  const face = new THREE.MeshStandardMaterial({ map: coinTex('₿'), metalness: 0.75, roughness: 0.3, emissive: '#5a3a00', emissiveIntensity: 0.3 });
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, r * 0.16, 24), [mat('#d8a020', { metal: 0.8, rough: 0.3 }), face, face], n);
  im.castShadow = true; im.receiveShadow = true;
  const r_ = rnd(seed); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  const pts = [];
  for (let k = 0; k < n; k++) { const u = Math.sqrt(r_()); const a = r_() * Math.PI * 2; const rr = u * radius; const y = height * (1 - u) * (0.85 + 0.15 * r_()) - r_() * 0.8; pts.push([Math.cos(a) * rr + cx, y, Math.sin(a) * rr + cz, r_() * 1.2 - 0.6, r_() * 6, r_() * 1.2 - 0.6]); }
  pts.sort((a, b) => a[1] - b[1]);
  pts.forEach((p, k) => { E.set(p[3], p[4], p[5]); Q.setFromEuler(E); P.set(p[0], p[1], p[2]); M.compose(P, Q, S); im.setMatrixAt(k, M); });
  scene.add(im); im.grow = (u) => { im.position.y = -height * 1.15 * (1 - clamp(u)); };
  return im;
}

// ---------------- batch 22-31 helpers ----------------
export function sign(txt, w, h, bg = '#ffd23f', fg = '#1a1a2a', { font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300 } = {}) {
  return textPlane(Array.isArray(txt) ? txt : [txt], w, h, { bg, fg, font, border, w: cw, h: ch });
}
// show object between t0 and t1 with a pop-in scale
export function pop(o, t, t0, t1 = 1e9, d = 0.25, s = 1) { o.visible = t > t0 && t < t1; if (o.visible) o.scale.setScalar(s * (0.25 + 0.75 * ease(t, t0, d)) * (1 + 0.12 * Math.sin(clamp((t - t0) / d) * Math.PI))); }
export function bush(r = 0.8, color = '#2f8a3f', seed = 1) {
  const g = new THREE.Group(); const R = rnd(seed);
  for (let k = 0; k < 5; k++) g.add(at(sph(r * (0.5 + R() * 0.4), k % 2 ? color : shade(color, 1.2), { seg: 12, rough: 0.8 }), (R() - 0.5) * r * 1.4, r * 0.4 + R() * r * 0.3, (R() - 0.5) * r * 1.2));
  return g;
}
export function fern(seed = 1, color = '#3fa04a') {
  const g = new THREE.Group(); const R = rnd(seed);
  for (let k = 0; k < 7; k++) { const l = mesh(new THREE.SphereGeometry(1, 10, 6), mat(k % 2 ? color : shade(color, 0.8), { rough: 0.7 })); l.scale.set(0.9, 0.05, 0.22); const p = new THREE.Group(); p.rotation.y = k * 0.9 + R(); l.position.set(0.8, 0.45, 0); l.rotation.z = 0.5; p.add(l); g.add(p); }
  return g;
}
// dense jungle ring around (cx,cz): palms, bushes, ferns, leaving the centre clear
export function jungle(scene, { cx = 0, cz = 0, r0 = 5, r1 = 22, n = 40, seed = 7, back = true } = {}) {
  const R = rnd(seed); const g = new THREE.Group();
  for (let k = 0; k < n; k++) {
    const a = back ? Math.PI * (0.05 + R() * 0.9) + Math.PI : R() * Math.PI * 2; const r = r0 + R() * (r1 - r0);
    const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r;
    const kind = k % 3; const o = kind === 0 ? palm(5 + R() * 4, k) : kind === 1 ? bush(0.8 + R() * 0.8, '#2f8a3f', k) : tree(3 + R() * 2, '#2f7a3a');
    at(o, x, 0, z, 0, R() * 6); g.add(o);
  }
  for (let k = 0; k < n; k++) { const a = R() * Math.PI * 2, r = r0 * 0.6 + R() * r1 * 0.6; const f = fern(k); at(f, cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r, 0, R() * 6, 0, 0.8 + R() * 0.6); g.add(f); }
  scene.add(g); return g;
}
export function rifle() {
  const g = new THREE.Group();
  g.add(at(box(0.08, 0.12, 1.1, '#6a4424'), 0, 0, 0)); g.add(at(cyl(0.025, 0.025, 0.7, '#2a2a2e', { metal: 0.8 }), 0, 0.05, 0.8, Math.PI / 2)); g.add(at(box(0.07, 0.18, 0.3, '#5a3a20'), 0, -0.08, -0.55));
  return g;
}
export function sword(blade = '#d8dce4') {
  const g = new THREE.Group();
  g.add(at(box(0.05, 1.1, 0.012, blade, { metal: 0.95, rough: 0.15 }), 0, 0.75, 0)); g.add(at(box(0.18, 0.04, 0.1, '#d8a838', { metal: 0.8 }), 0, 0.2, 0)); g.add(at(cyl(0.03, 0.03, 0.3, '#2a1a10'), 0, 0.04, 0));
  return g;
}
// small propeller plane, nose toward +x
export function plane(color = '#c8ccd4', accent = '#e0303c') {
  const g = new THREE.Group();
  g.add(at(cyl(0.45, 0.3, 4.2, color, { metal: 0.5, rough: 0.35 }), 0, 0, 0, 0, 0, Math.PI / 2));
  g.add(at(box(1.2, 0.08, 6.4, color, { metal: 0.5, rough: 0.35 }), 0.3, 0, 0)); g.add(at(box(0.7, 0.9, 0.08, accent), -1.9, 0.45, 0)); g.add(at(box(0.6, 0.06, 2.0, color), -1.9, 0.05, 0));
  for (const s of [-1, 1]) g.add(at(box(1.21, 0.09, 0.5, accent), 0.3, 0, s * 2.9));
  const prop = new THREE.Group(); prop.add(box(0.05, 1.5, 0.12, '#2a2a2a')); prop.position.x = 2.15; g.add(prop); g.userData.prop = prop;
  g.add(at(box(0.7, 0.35, 0.6, '#8ad0ff', { metal: 0.5, rough: 0.1 }), 0.9, 0.35, 0));
  return g;
}
// sheet of paper with lines of text drawn on it
export function paper(lines, w = 0.6, h = 0.8, { bg = '#f8f2e0', fg = '#1a1a2a', font = 'bold 70px DejaVu Serif' } = {}) {
  return textPlane(lines, w, h, { bg, fg, font, border: '#c8b890', w: 400, h: Math.round(400 * h / w) });
}
// year/number counter on a board: returns mesh with .set(text)
export function counter(w = 2.4, h = 1.1, { bg = '#1a1a2a', fg = '#ffd23f', font = 'bold 200px DejaVu Sans', cw = 600 } = {}) {
  const dt = dynTex(cw, Math.round(cw * h / w)); const m = mesh(new THREE.PlaneGeometry(w, h), screenMat(dt, 0.7), { cast: false });
  m.set = (txt, sub = null) => dt.draw((x, W_, H_) => { x.fillStyle = bg; x.fillRect(0, 0, W_, H_); x.strokeStyle = fg; x.lineWidth = 14; x.strokeRect(8, 8, W_ - 16, H_ - 16); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, txt, W_ * 0.86, parseInt(font.match(/\d+/)[0]), font.includes('Serif') ? 'DejaVu Serif' : 'DejaVu Sans'); x.fillText(txt, W_ / 2, sub ? H_ * 0.42 : H_ / 2); if (sub) { x.font = 'bold ' + Math.round(H_ * 0.16) + 'px DejaVu Sans'; x.fillText(sub, W_ / 2, H_ * 0.8); } }, txt + '|' + sub);
  return m;
}
// cartoon bear: .stand(u 0=all fours..1=upright), .arm(i, raise 0..1), .mood('happy'|'shock'|...), .chew(t)
export function bear(color = '#8a5a34', size = 1) {
  const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); g.scale.setScalar(size);
  const fur = mat(color, { rough: 0.85 }), light = mat(shade(color, 1.45), { rough: 0.8 }), dark = mat('#1a1210', { rough: 0.4 });
  const hips = new THREE.Group(); hips.position.y = 0.75; g.add(hips);
  const body = mesh(new THREE.SphereGeometry(0.75, 32, 20), fur); body.scale.set(1, 1.15, 0.9); body.position.y = 0.6; hips.add(body);
  const belly = mesh(new THREE.SphereGeometry(0.55, 24, 16), light); belly.scale.set(1, 1.2, 0.6); belly.position.set(0, 0.5, 0.42); hips.add(belly);
  const neck = new THREE.Group(); neck.position.y = 1.35; hips.add(neck);
  const head = mesh(new THREE.SphereGeometry(0.55, 32, 20), fur); head.position.y = 0.42; neck.add(head);
  for (const sx of [-1, 1]) { neck.add(at(mesh(new THREE.SphereGeometry(0.18, 16, 12), fur), sx * 0.38, 0.88, -0.05)); neck.add(at(mesh(new THREE.SphereGeometry(0.1, 12, 8), light), sx * 0.38, 0.88, 0.05)); }
  const snout = mesh(new THREE.SphereGeometry(0.26, 20, 14), light); snout.scale.set(1.1, 0.8, 1); snout.position.set(0, 0.3, 0.45); neck.add(snout);
  neck.add(at(mesh(new THREE.SphereGeometry(0.09, 12, 8), dark), 0, 0.4, 0.69, 0, 0, 0, [1.3, 0.9, 0.8]));
  const eyes = []; for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.075, 12, 10), dark); e.position.set(sx * 0.2, 0.58, 0.47); neck.add(e); eyes.push(e); const hl = sph(0.022, '#ffffff', { seg: 8 }); hl.position.set(sx * 0.2 + 0.025, 0.61, 0.54); neck.add(hl); }
  const mouth = mesh(new THREE.SphereGeometry(0.1, 12, 8), mat('#5a1a1a')); mouth.scale.set(1.2, 0.5, 0.5); mouth.position.set(0, 0.14, 0.6); neck.add(mouth);
  const arms = []; for (const sx of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(sx * 0.55, 1.05, 0.1); hips.add(sh); const a = mesh(new THREE.CapsuleGeometry(0.17, 0.55, 6, 12), fur); a.position.y = -0.38; sh.add(a); const paw = mesh(new THREE.SphereGeometry(0.2, 14, 10), fur); paw.position.y = -0.75; sh.add(paw); sh.userData.paw = paw; arms.push(sh); }
  const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.35, 0.75, 0); g.add(l); const m_ = mesh(new THREE.CapsuleGeometry(0.2, 0.45, 6, 12), fur); m_.position.y = -0.4; l.add(m_); const f = mesh(new THREE.SphereGeometry(0.22, 14, 10), fur); f.scale.set(1, 0.6, 1.4); f.position.set(0, -0.7, 0.1); l.add(f); legs.push(l); }
  const B = { root, g, hips, neck, arms, legs, mouth, eyes, _stand: 1 };
  B.stand = (u) => { B._stand = u; hips.rotation.x = (1 - u) * 1.25; hips.position.y = 0.75 - (1 - u) * 0.12; neck.rotation.x = -(1 - u) * 1.1; arms.forEach((a) => (a.rotation.x = -(1 - u) * 0.3)); };
  B.arm = (i, r, spread = 0) => { arms[i].rotation.x = -r * 2.6 - (1 - B._stand) * 0.3; arms[i].rotation.z = (i === 0 ? -1 : 1) * spread; };
  B.mood = (m) => { mouth.scale.set(1.2, m === 'shock' || m === 'laugh' ? 1.4 : 0.5, 0.5); eyes.forEach((e) => e.scale.setScalar(m === 'shock' ? 1.3 : 1)); };
  B.walk = (t, amp = 0.5) => { legs[0].rotation.x = Math.sin(t) * amp; legs[1].rotation.x = -Math.sin(t) * amp; };
  B.pawPos = (i) => { const v = new THREE.Vector3(); arms[i].userData.paw.getWorldPosition(v); return v; };
  B.stand(1); return B;
}
// army truck (nose +x)
export function truck(color = '#5a6a3a') {
  const g = new THREE.Group();
  g.add(at(box(2.2, 1.6, 2.0, color, { rough: 0.6 }), 1.6, 1.4, 0)); g.add(at(box(0.05, 0.7, 1.6, '#9ad0f0', { emissive: '#3a6a90', ei: 0.2 }), 2.72, 1.75, 0));
  g.add(at(box(3.6, 0.3, 2.1, shade(color, 0.8)), -1.2, 0.9, 0)); g.add(at(box(3.6, 0.9, 2.05, '#8a8a5a', { rough: 0.9 }), -1.2, 1.5, 0)); g.add(at(cyl(1.02, 1.02, 3.6, '#8a8a5a', { rough: 0.9, seg: 24 }), -1.2, 1.9, 0, 0, 0, Math.PI / 2, [0.55, 1, 1]));
  for (const x of [-2.2, -0.6, 1.8]) for (const z of [-1, 1]) g.add(at(cyl(0.45, 0.45, 0.35, '#1a1a1e', { seg: 18 }), x, 0.45, z * 1.0, Math.PI / 2));
  return g;
}
