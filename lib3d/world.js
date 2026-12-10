// 3D toolkit for Shorts: Rick's-Clips-like characters (big round white heads, pill bodies, stick limbs),
// textured environments, lighting presets and props. Everything is built from three.js primitives.
import * as THREE from 'three';
export { THREE };

export const W = 1080, H = 1920;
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
  s.userData = { exp: P.exp, sun, hemi, update: [] };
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
  const C = { coat: '#2a4a8a', pants: '#2a2a34', skin: SKIN, hat: null, hatColor: '#1a1a22', mustache: null, beard: null, glasses: false, tie: null, buttons: '#f2c14e', scale: 1, stripes: null, apron: null, ...o };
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
    arms.push({ sh, up, el, hand, side: sx });
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 2.42, 0); g.add(head);
  head.add(sph(0.72, C.skin, { m: skinM, seg: 48 }));
  const face = new THREE.Group(); head.add(face);
  const eyes = [];
  for (const sx of [-0.23, 0.23]) {
    const e = new THREE.Group(); e.position.set(sx, 0.08, 0.66); face.add(e);
    const ball = sph(0.105, '#141018', { seg: 20, rough: 0.25 }); ball.scale.set(0.85, 1.15, 0.5); e.add(ball);
    e.add(at(sph(0.03, '#ffffff', { seg: 10, emissive: '#ffffff', ei: 0.6 }), 0.03, 0.05, 0.05));
    const arc = mesh(new THREE.TorusGeometry(0.075, 0.022, 8, 20, Math.PI), mat('#141018')); arc.position.set(0, -0.02, 0.03); arc.visible = false; e.add(arc);
    e.userData.ball = ball; e.userData.arc = arc; e.userData.hl = e.children[1];
    eyes.push(e);
  }
  const brows = [];
  for (const sx of [-0.23, 0.23]) { const b = box(0.2, 0.045, 0.05, '#2a1e1a'); at(b, sx, 0.33, 0.66); face.add(b); brows.push(b); }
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
      const ball = e.userData.ball, arc = e.userData.arc;
      const happy = m === 'happy' || m === 'laugh';
      let sy = 1.15;
      if (m === 'shock') sy = 1.45;
      if (m === 'angry' || m === 'smug') sy = 0.9;
      if (blink || m === 'shut') sy = 0.12;
      ball.visible = !happy; e.userData.hl.visible = !happy && sy > 0.5; arc.visible = happy;
      ball.scale.set(0.85, sy, 0.5);
    });
    const bs = { neutral: [0, 0.33], happy: [0, 0.36], laugh: [0, 0.37], angry: [0.45, 0.28], shock: [0, 0.42], sad: [-0.35, 0.33], shut: [0, 0.33], smug: [0.15, 0.31] }[m] || [0, 0.33];
    brows.forEach((b, i) => { b.rotation.z = (i === 0 ? -1 : 1) * bs[0]; b.position.y = bs[1]; });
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
  cam.fov = lerp(a.fov || 35, b.fov || a.fov || 35, k); cam.updateProjectionMatrix();
}
