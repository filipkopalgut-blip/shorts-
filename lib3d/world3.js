// world v3 (batch v24+): "film look" upgrade on top of world.js
// - physical sky + image-based lighting (scene.environment from the sky), warm low sun, haze
// - high-res procedural textures WITH bump maps (gravel, sand, granite blocks, planks, rock strata, water normals)
// - scatter (instanced pebbles / rocks / shrubs), better clouds
// - root-motion walking (feet move only when the body travels), character fabric
// - shadow camera that follows the shot target (crisp contact shadows)
import * as WD from './world.js';
const { THREE, at, mesh, mat, clamp, lerp, smooth } = WD;
export * from './world.js';

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function rnd(seed) { let s = (seed * 2654435761) % 4294967296; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
function T(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 16; return t;
}
const hex = (c) => '#' + c.getHexString();
const tint = (h, k, dh = 0, ds = 0) => { const c = new THREE.Color(h); const o = {}; c.getHSL(o); c.setHSL((o.h + dh + 1) % 1, clamp(o.s + ds), clamp(o.l * k)); return hex(c); };

// a material set {map, bumpMap} drawn by one painter; painter(g, w, h, r, mode) with mode 'c' (colour) or 'b' (height)
function painted(size, painter, seed, rx, ry, o = {}) {
  const [c1, g1] = cv(size, size), [c2, g2] = cv(size, size);
  painter(g1, size, size, rnd(seed), 'c'); painter(g2, size, size, rnd(seed), 'b');
  const m = new THREE.MeshStandardMaterial({ map: T(c1, rx, ry), bumpMap: T(c2, rx, ry, false), bumpScale: o.bump ?? 2.0, roughness: o.rough ?? 0.9, metalness: o.metal ?? 0, color: '#ffffff', envMapIntensity: o.env ?? 0.8 });
  return m;
}
// pebbles: many shaded ellipses (top-left light) -> reads as real gravel up close
export function gravelMat(base = '#b8805a', rx = 6, ry = 6, { seed = 3, n = 5200, cols = null, size = 1024, big = 1 } = {}) {
  const C = cols || [base, tint(base, 1.2), tint(base, 0.8), tint(base, 1.05, 0.02), tint(base, 0.9, -0.02, -0.15), '#9a8a80', '#c8b8a8', '#7a5a4a'];
  return painted(size, (g, w, h, r, mode) => {
    g.fillStyle = mode === 'c' ? tint(base, 0.55) : '#000'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const x = r() * w, y = r() * h, s = (4 + r() * 13) * big * (size / 1024), a = r() * 3.14, e = 0.55 + r() * 0.45, col = C[Math.floor(r() * C.length)];
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) {
        if (x + ox < -30 || x + ox > w + 30 || y + oy < -30 || y + oy > h + 30) continue;
        g.save(); g.translate(x + ox, y + oy); g.rotate(a);
        if (mode === 'c') {
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(s * 0.18, s * 0.22, s, s * e, 0, 0, 7); g.fill();
          const gr = g.createRadialGradient(-s * 0.35, -s * 0.35 * e, s * 0.1, 0, 0, s * 1.05);
          gr.addColorStop(0, tint(col, 1.35)); gr.addColorStop(0.6, col); gr.addColorStop(1, tint(col, 0.6));
          g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s, s * e, 0, 0, 7); g.fill();
        } else {
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, s); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#333');
          g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, s, s * e, 0, 0, 7); g.fill();
        }
        g.restore();
      }
    }
  }, seed, rx, ry, { bump: 3, rough: 0.95 });
}
// sand / dirt with ripples and speckles
export function sandMat(base = '#e0a868', rx = 10, ry = 10, { seed = 5 } = {}) {
  return painted(1024, (g, w, h, r, mode) => {
    g.fillStyle = mode === 'c' ? base : '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { // ripples
      const y = r() * h; g.strokeStyle = mode === 'c' ? (i % 2 ? tint(base, 1.08) : tint(base, 0.9)) : (i % 2 ? '#a0a0a0' : '#606060');
      g.lineWidth = 6 + r() * 10; g.globalAlpha = 0.35; g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 14); g.stroke();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 26000; i++) { const s = 1 + r() * 3; const k = 0.7 + r() * 0.6; g.fillStyle = mode === 'c' ? tint(base, k) : (k > 1 ? '#bbb' : '#444'); g.globalAlpha = 0.5; g.fillRect(r() * w, r() * h, s, s); }
    for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 6; g.globalAlpha = 1; g.fillStyle = mode === 'c' ? tint(base, 0.7 + r() * 0.5) : '#ddd'; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fill(); }
  }, seed, rx, ry, { bump: 1.5, rough: 1 });
}
// cut stone blocks (granite / sandstone) with mortar, chips and speckle; blocks are bw x bh px in a 1024 tile
export function blocksMat(base = '#cfc0a0', rx = 1, ry = 1, { seed = 7, rows = 8, cols = 4, mortar = null, speck = 0.25 } = {}) {
  const M = mortar || tint(base, 0.6);
  return painted(1024, (g, w, h, r, mode) => {
    g.fillStyle = mode === 'c' ? M : '#202020'; g.fillRect(0, 0, w, h);
    const bh = h / rows, bw = w / cols;
    for (let row = 0; row < rows; row++) for (let k = -1; k <= cols; k++) {
      const x = k * bw + (row % 2) * bw / 2, y = row * bh, col = tint(base, 0.86 + r() * 0.26, (r() - 0.5) * 0.02);
      if (mode === 'c') {
        const gr = g.createLinearGradient(x, y, x + bw, y + bh); gr.addColorStop(0, tint(col, 1.1)); gr.addColorStop(1, tint(col, 0.88));
        g.fillStyle = gr; g.fillRect(x + 5, y + 5, bw - 10, bh - 10);
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 5, y + 5, bw - 10, 5);
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + 5, y + bh - 10, bw - 10, 5);
        for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${speck * r()})` : `rgba(255,255,255,${speck * r()})`; const s = 1 + r() * 3; g.fillRect(x + 6 + r() * (bw - 12), y + 6 + r() * (bh - 12), s, s); }
        for (let i = 0; i < 2; i++) { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; g.beginPath(); let px = x + r() * bw, py = y + r() * bh; g.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (r() - 0.5) * 30; py += (r() - 0.5) * 30; g.lineTo(px, py); } g.stroke(); }
      } else {
        g.fillStyle = '#c8c8c8'; g.fillRect(x + 5, y + 5, bw - 10, bh - 10);
        g.fillStyle = '#e8e8e8'; g.fillRect(x + 12, y + 12, bw - 24, bh - 24);
        for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? '#999' : '#fff'; const s = 2 + r() * 6; g.fillRect(x + 6 + r() * (bw - 12), y + 6 + r() * (bh - 12), s, s); }
      }
    }
  }, seed, rx, ry, { bump: 2.5, rough: 0.85 });
}
// wooden planks with grain, knots and gaps (planks run along U)
export function woodMat(base = '#a86a40', rx = 2, ry = 2, { seed = 9, n = 8 } = {}) {
  return painted(1024, (g, w, h, r, mode) => {
    const ph = h / n;
    for (let i = 0; i < n; i++) {
      const col = tint(base, 0.8 + r() * 0.35, (r() - 0.5) * 0.02);
      g.fillStyle = mode === 'c' ? col : '#b0b0b0'; g.fillRect(0, i * ph, w, ph);
      for (let k = 0; k < 40; k++) {
        const y = i * ph + r() * ph; g.strokeStyle = mode === 'c' ? tint(col, 0.75 + r() * 0.15) : (r() < 0.5 ? '#909090' : '#c8c8c8'); g.globalAlpha = 0.45; g.lineWidth = 1 + r() * 2.5;
        g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 128) g.lineTo(x, y + Math.sin(x * 0.004 + k) * 3 + (r() - 0.5) * 2); g.stroke();
      }
      g.globalAlpha = 1;
      for (let k = 0; k < 2; k++) { const x = r() * w, y = i * ph + ph * (0.3 + r() * 0.4); g.fillStyle = mode === 'c' ? tint(col, 0.55) : '#606060'; g.beginPath(); g.ellipse(x, y, 10 + r() * 8, 5 + r() * 3, 0, 0, 7); g.fill(); }
      g.fillStyle = mode === 'c' ? tint(base, 0.3) : '#000'; g.fillRect(0, i * ph, w, 5);
      const off = r() * w; g.fillRect(off, i * ph, 5, ph); g.fillRect((off + w / 2) % w, i * ph, 5, ph);
      if (mode === 'c') { g.fillStyle = 'rgba(40,30,20,0.9)'; for (const xx of [off, (off + w / 2) % w]) for (const dy of [0.25, 0.75]) { g.beginPath(); g.arc(xx + 14, i * ph + ph * dy, 3.5, 0, 7); g.arc(xx - 9, i * ph + ph * dy, 3.5, 0, 7); g.fill(); } }
    }
  }, seed, rx, ry, { bump: 2, rough: 0.75 });
}
// layered red-rock strata (for cliffs / mesas / canyon walls): horizontal bands with wobble + cracks
export function strataMat(rx = 2, ry = 1, { seed = 11, cols = ['#c8502e', '#e07a3a', '#b8402a', '#f0a050', '#a8382a', '#d86a34', '#f4b870'] } = {}) {
  return painted(1024, (g, w, h, r, mode) => {
    let y = 0; let i = 0;
    while (y < h) {
      const bh = 18 + r() * 70, col = cols[Math.floor(r() * cols.length)];
      g.fillStyle = mode === 'c' ? col : `rgb(${80 + i % 3 * 40},${80 + i % 3 * 40},${80 + i % 3 * 40})`;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.012 + i) * 5 + Math.sin(x * 0.05 + i * 3) * 2);
      g.lineTo(w, y + bh + 8); g.lineTo(0, y + bh + 8); g.closePath(); g.fill();
      if (mode === 'c') { g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, y + bh - 3, w, 4); }
      y += bh; i++;
    }
    for (let k = 0; k < 9000; k++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.1)'; const s = 1 + r() * 4; g.fillRect(r() * w, r() * h, s, s * (0.3 + r())); }
    g.strokeStyle = mode === 'c' ? 'rgba(60,20,10,0.35)' : '#000';
    for (let k = 0; k < 40; k++) { g.lineWidth = 1 + r() * 3; g.beginPath(); let x = r() * w, yy = r() * h; g.moveTo(x, yy); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 16; yy += 10 + r() * 30; g.lineTo(x, yy); } g.stroke(); }
  }, seed, rx, ry, { bump: 4, rough: 0.95 });
}
// water: tiled ripple normal map for MeshPhysicalMaterial (animate with mat.userData.flow(t))
export function waterMat(color = '#2a7ac8', { rx = 8, ry = 8, rough = 0.08 } = {}) {
  const S = 512; const [c, g] = cv(S, S); const img = g.createImageData(S, S); const r = rnd(4);
  const waves = Array.from({ length: 14 }, () => [Math.floor(1 + r() * 6), Math.floor(1 + r() * 6), r() * 6.28, 0.3 + r() * 0.7]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let dx = 0, dy = 0;
    for (const [kx, ky, ph, a] of waves) { const v = (kx * x + ky * y) / S * 6.283 + ph; const cs = Math.cos(v) * a; dx += cs * kx; dy += cs * ky; }
    const n = new THREE.Vector3(-dx * 0.06, -dy * 0.06, 1).normalize(); const i = (y * S + x) * 4;
    img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const nt = T(c, rx, ry, false);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0.0, normalMap: nt, normalScale: new THREE.Vector2(0.6, 0.6), clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.4, transmission: 0, ior: 1.33 });
  m.userData.flow = (t, v = 0.02) => { nt.offset.set(t * v, t * v * 0.6); };
  return m;
}
// fabric (for clothes): woven noise + optional stripes / check
export function fabricMap(base = '#2a4a8a', { stripe = null, check = null, seed = 2 } = {}) {
  const [c, g] = cv(256, 256); const r = rnd(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  if (stripe) { g.fillStyle = stripe; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 12, 256); }
  if (check) { g.fillStyle = check; g.globalAlpha = 0.35; for (let x = 0; x < 256; x += 64) { g.fillRect(x, 0, 18, 256); g.fillRect(0, x, 256, 18); } g.globalAlpha = 1; }
  for (let y = 0; y < 256; y += 2) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.06})`; g.fillRect(0, y, 256, 1); }
  for (let x = 0; x < 256; x += 2) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.fillRect(x, 0, 1, 256); }
  return T(c, 3, 3);
}

// ---------------- sky, sun, environment light ----------------
// preset: 'golden' (warm low sun, deep blue sky) | 'day' | 'sunset' | 'overcastLondon'
export const SKY3 = {
  golden: { top: '#1050c0', mid: '#3a8ae0', hor: '#f0c8a0', sunGlow: '#ffd8a0', elev: 16, az: 45, turb: 3.5, ray: 1.6, mie: 0.006, sun: ['#ffd8a8', 4.2], hemi: ['#bcd8ff', '#c08050', 0.55], fog: '#e8c8a8', dens: 0.0065, exp: 0.95, rim: '#ffc890' },
  day:    { top: '#1a58c8', mid: '#4a98e8', hor: '#cfe4f4', sunGlow: '#fff0d0', elev: 38, az: 35, turb: 2.5, ray: 1.2, mie: 0.004, sun: ['#fff0dc', 3.6], hemi: ['#cfe4ff', '#a08060', 0.6], fog: '#d8e6f4', dens: 0.005, exp: 0.9, rim: '#e8f0ff' },
  sunset: { top: '#2a3a9a', mid: '#a060a0', hor: '#ffa070', sunGlow: '#ffb070', elev: 5, az: 60, turb: 6, ray: 2.5, mie: 0.01, sun: ['#ffa060', 4.0], hemi: ['#a8b0f0', '#a05040', 0.5], fog: '#f0a888', dens: 0.008, exp: 0.95, rim: '#ff9a60' },
  london: { top: '#4a78b8', mid: '#88a8cc', hor: '#d8dce0', sunGlow: '#fff4e0', elev: 26, az: 35, turb: 8, ray: 1.0, mie: 0.008, sun: ['#fff0e0', 3.2], hemi: ['#d8e0f0', '#8a8070', 0.75], fog: '#c8d4e0', dens: 0.009, exp: 0.9, rim: '#e8f0ff' },
};
export function scene3(preset = 'golden', o = {}) {
  const P = { ...SKY3[preset], ...o };
  const s = new THREE.Scene();
  // stylised gradient sky dome (deep saturated blue -> warm horizon) + sun glow; also used for image-based light
  const phi = (90 - P.elev) * Math.PI / 180, th = P.az * Math.PI / 180;
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, phi, th);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { top: { value: new THREE.Color(P.top) }, mid: { value: new THREE.Color(P.mid) }, hor: { value: new THREE.Color(P.hor) }, sunC: { value: new THREE.Color(P.sunGlow) }, sd: { value: sunDir } },
    vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top, mid, hor, sunC, sd; varying vec3 vd; void main(){ float h = clamp(vd.y, -0.2, 1.0); vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h)); if (h < 0.0) c = hor; float s = max(dot(normalize(vd), normalize(sd)), 0.0); c += sunC * (pow(s, 600.0) * 4.0 + pow(s, 12.0) * 0.35); gl_FragColor = vec4(c, 1.0);\n #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }',
  }));
  s.add(sky);
  s.fog = new THREE.FogExp2(P.fog, P.dens);
  const hemi = new THREE.HemisphereLight(P.hemi[0], P.hemi[1], P.hemi[2]); s.add(hemi);
  const sun = new THREE.DirectionalLight(P.sun[0], P.sun[1]); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
  const sc = sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 140;
  s.add(sun); s.add(sun.target);
  const rim = new THREE.DirectionalLight(P.rim, 1.2); s.add(rim);
  s.userData = { exp: P.exp, sun, hemi, rim, sky, sunDir, update: [], v3: true, preset: P };
  // the renderer builds scene.environment from the sky (see render.html: pmrem); follow-target keeps shadows crisp
  s.userData.follow = (target, cam) => {
    sun.target.position.copy(target); sun.position.copy(target).addScaledVector(sunDir, 60);
    const back = new THREE.Vector3().subVectors(target, cam.position).normalize(); rim.position.copy(target).addScaledVector(back, 30).add(new THREE.Vector3(0, 12, 0)); rim.target = sun.target;
  };
  return s;
}
// soft cumulus clouds: many low-poly spheres with flat bottoms, lit by the scene
export function clouds3(scene, { n = 9, y = 40, spread = 260, z = -140, depth = 80, size = 14, seed = 3, color = '#ffffff' } = {}) {
  const g = new THREE.Group(); const r = rnd(seed);
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: new THREE.Color('#9ab0d0'), emissiveIntensity: 0.35, fog: false });
  const geo = new THREE.IcosahedronGeometry(1, 3);
  for (let k = 0; k < n; k++) {
    const c = new THREE.Group(); const s = size * (0.6 + r() * 0.9); const puffs = 8 + Math.floor(r() * 8);
    for (let j = 0; j < puffs; j++) {
      const u = (j / (puffs - 1) - 0.5); const rad = s * (0.35 + (1 - Math.abs(u) * 1.6) * 0.35 + r() * 0.15);
      const p = new THREE.Mesh(geo, m); p.scale.set(rad, rad * 0.8, rad * 0.9);
      p.position.set(u * s * 2.2 + (r() - 0.5) * s * 0.3, Math.max(0, rad * 0.35 + (r() - 0.5) * s * 0.2), (r() - 0.5) * s * 0.6); c.add(p);
    }
    c.position.set((r() - 0.5) * spread, y + (r() - 0.5) * 12, z - r() * depth); g.add(c);
  }
  g.drift = (t, v = 0.5) => g.children.forEach((c, k) => { c.userData.x0 ??= c.position.x; c.position.x = c.userData.x0 + t * v * (0.6 + (k % 3) * 0.3); });
  scene.add(g); return g;
}
// ---------------- scatter ----------------
// instanced rocks/pebbles over an area (avoid(x,z) -> true to skip)
export function scatterRocks(scene, { n = 400, x0 = -20, x1 = 20, z0 = -20, z1 = 20, s0 = 0.05, s1 = 0.25, color = '#a87858', seed = 5, avoid = null, y = 0 } = {}) {
  const geo = new THREE.DodecahedronGeometry(1, 0); const r = rnd(seed);
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, flatShading: true });
  const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = true; im.receiveShadow = true;
  const o = new THREE.Object3D(); const col = new THREE.Color(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) {
    const x = lerp(x0, x1, r()), z = lerp(z0, z1, r()); if (avoid && avoid(x, z)) continue;
    const s = lerp(s0, s1, Math.pow(r(), 2.2));
    o.position.set(x, y + s * 0.3, z); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(s * (0.8 + r() * 0.6), s * (0.5 + r() * 0.4), s * (0.8 + r() * 0.6)); o.updateMatrix();
    im.setMatrixAt(k, o.matrix); col.set(color).multiplyScalar(0.7 + r() * 0.6); im.setColorAt(k, col); k++;
  }
  im.count = k; scene.add(im); return im;
}
// desert shrubs (sagebrush balls) and saguaro cacti
export function shrub(r0 = 0.5, color = '#8a9a50', seed = 1) {
  const g = new THREE.Group(); const r = rnd(seed); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true });
  for (let k = 0; k < 7; k++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(r0 * (0.4 + r() * 0.4), 1), m); p.position.set((r() - 0.5) * r0 * 1.4, r0 * (0.3 + r() * 0.5), (r() - 0.5) * r0 * 1.4); p.castShadow = true; g.add(p); }
  return g;
}
export function saguaro(h = 4, seed = 1) {
  const g = new THREE.Group(); const r = rnd(seed); const m = new THREE.MeshStandardMaterial({ color: '#4a8a4a', roughness: 0.7 });
  const ribs = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.08 * Math.cos(a * 12); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } geo.computeVertexNormals(); return geo; };
  const trunk = new THREE.Mesh(ribs(new THREE.CapsuleGeometry(h * 0.08, h * 0.85, 8, 36)), m); trunk.position.y = h * 0.5; trunk.castShadow = true; g.add(trunk);
  for (const sx of [-1, 1]) {
    if (r() < 0.2) continue;
    const y0 = h * (0.35 + r() * 0.2), len = h * (0.25 + r() * 0.15);
    const a1 = new THREE.Mesh(ribs(new THREE.CapsuleGeometry(h * 0.06, h * 0.18, 6, 28)), m); a1.rotation.z = sx * Math.PI / 2; a1.position.set(sx * h * 0.15, y0, 0); a1.castShadow = true; g.add(a1);
    const a2 = new THREE.Mesh(ribs(new THREE.CapsuleGeometry(h * 0.06, len, 6, 28)), m); a2.position.set(sx * h * 0.27, y0 + len / 2, 0); a2.castShadow = true; g.add(a2);
  }
  return g;
}
// big canyon wall / mesa with strata
export function cliff(w = 40, h = 14, d = 8, { seed = 1, mat: M = null } = {}) {
  const geo = new THREE.BoxGeometry(w, h, d, 40, 14, 4); const p = geo.attributes.position; const r = rnd(seed);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 0.7 + seed) * 0.35 + Math.sin(x * 2.3 + y * 0.8) * 0.18 + Math.sin(y * 1.7 + x * 0.3) * 0.15;
    if (z > d / 2 - 0.01) p.setZ(i, z + n * 1.2 + (Math.abs(y - h / 2) < 0.01 ? 0 : 0));
    if (y > h / 2 - 0.01) p.setY(i, y + Math.sin(x * 0.4 + seed) * 0.6);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, M || strataMat(w / 14, h / 14, { seed })); m.position.y = h / 2; const g = new THREE.Group(); g.add(m); return g;
}
export function mesa3(w = 16, h = 10, d = 12, seed = 1) {
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(w * 0.42, w * 0.55, h, 24, 10); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i); const k = 1 + Math.sin(a * 5 + seed) * 0.08 + Math.sin(a * 13 + y) * 0.04; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * d / w); }
  geo.computeVertexNormals();
  const m = mesh(geo, strataMat(3, 1, { seed: seed + 20 })); m.position.y = h / 2; g.add(m);
  return g;
}

// ---------------- characters: root-motion walking ----------------
// walkPath(P, pts, t, t0, speed): moves P.root along polyline pts [[x,z],...] starting at t0 with speed (units/s)
// the leg cycle is driven by distance travelled (stride ~0.9 units) -> no running on the spot.
export function walkPath(P, pts, t, t0, speed = 1.4, { y = 0, pose = {}, faceEnd = null } = {}) {
  const segs = []; let L = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push([pts[i - 1], pts[i], L, d]); L += d; }
  const dist = clamp((t - t0) * speed, 0, L); const moving = t > t0 && dist < L;
  let seg = segs[segs.length - 1]; for (const s of segs) if (dist <= s[2] + s[3]) { seg = s; break; }
  const u = seg[3] ? (dist - seg[2]) / seg[3] : 1;
  const x = lerp(seg[0][0], seg[1][0], u), z = lerp(seg[0][1], seg[1][1], u);
  const yaw = Math.atan2(seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]);
  P.root.position.set(x, y, z); P.root.rotation.set(0, moving || faceEnd === null ? yaw : faceEnd, 0);
  const phase = dist / 0.9 * Math.PI;   // one leg swing per 0.9 units
  P.pose({ ...pose, walk: 0 }, t);
  if (moving) stride(P, phase, Math.min(1, speed / 1.4));
  return { moving, dist, L };
}
// apply a walk cycle at a given phase (called after pose())
export function stride(P, phase, amt = 1) {
  const sw = Math.sin(phase) * 0.55 * amt;
  P.legs[0].rotation.x = sw; P.legs[1].rotation.x = -sw;
  P.arms[0].sh.rotation.x += -sw * 0.7; P.arms[1].sh.rotation.x += sw * 0.7;
  P.g.position.y = Math.abs(Math.cos(phase)) * 0.07 * amt; P.g.rotation.z = Math.sin(phase) * 0.04 * amt; P.g.rotation.x = 4 * Math.PI / 180 * amt;
}
// upgrade a person's clothes to fabric materials (keeps colours); call once after WD.person()
export function dress(P, { stripe = null, check = null } = {}) {
  P.g.traverse((o) => {
    if (!o.isMesh || !o.material || o.material.userData.dressed) return;
    const m = o.material; if (m.map || m.emissive?.getHex()) return;
    const c = hex(m.color); const L = new THREE.Color(c); const hsl = {}; L.getHSL(hsl);
    if (hsl.l > 0.88 && hsl.s < 0.5) return; // skin / eyes
    const n = m.clone(); n.map = fabricMap(c, { stripe, check }); n.color.set('#ffffff'); n.roughness = 0.85; n.userData.dressed = true; n.envMapIntensity = 0.6; o.material = n;
  });
  return P;
}
// shot camera helper: wider lenses, low angles are the default look
export const P3 = (p, l, fov = 50) => ({ p, l, fov });
