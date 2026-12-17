// Style test for the new long-form channel: dark cinematic look, 16:9 (render with W=1920 H=1080).
// Adult proportions, wet night street, rain, fog, hard contrast lights, phone glow on the face.
export const DUR = 16;
export const FX = { dof: true, aperture: 0.0016, maxblur: 0.012 };

export function build(WD) {
  const { THREE, mat, mesh, at, box, sph, cyl, caps } = WD;

  // ---------- adult character (realistic-ish proportions, ~1.8 units tall) ----------
  function adult(o = {}) {
    const C = { top: '#23262e', hood: true, pants: '#15171c', skin: '#c99a7c', hair: '#141012', shoe: '#0c0c0e', ...o };
    const g = new THREE.Group();
    const cloth = (c) => mat(c, { rough: 0.85 });
    // legs
    for (const sx of [-0.1, 0.1]) {
      g.add(at(cyl(0.075, 0.06, 0.86, null, { m: cloth(C.pants) }), sx, 0.47, 0));
      g.add(at(box(0.11, 0.08, 0.26, C.shoe, { rough: 0.4 }), sx, 0.04, 0.05));
    }
    // torso (hoodie), slightly tapered
    const prof = [[0.001, 0], [0.17, 0.0], [0.175, 0.08], [0.16, 0.25], [0.19, 0.45], [0.215, 0.58], [0.2, 0.66], [0.12, 0.71], [0.06, 0.72]].map(([r, y]) => new THREE.Vector2(r, y));
    const torso = mesh(new THREE.LatheGeometry(prof, 32), cloth(C.top)); at(torso, 0, 0.88, 0, 0, 0, 0, [1, 1, 0.68]); g.add(torso);
    if (C.hood) g.add(at(mesh(new THREE.TorusGeometry(0.1, 0.045, 10, 24, Math.PI * 1.3), cloth(C.top)), 0, 1.6, -0.02, Math.PI / 2.2, 0, -Math.PI * 0.15 + Math.PI));
    // arms: right arm bent holding a phone in front of the chest
    const arm = (sx, bend) => {
      const sh = new THREE.Group(); sh.position.set(sx * 0.24, 1.47, 0); g.add(sh);
      sh.add(at(cyl(0.055, 0.05, 0.32, null, { m: cloth(C.top) }), 0, -0.16, 0));
      const el = new THREE.Group(); el.position.set(0, -0.32, 0); sh.add(el);
      el.add(at(cyl(0.05, 0.045, 0.3, null, { m: cloth(C.top) }), 0, -0.15, 0));
      const hand = sph(0.05, C.skin, { seg: 16 }); at(hand, 0, -0.32, 0, 0, 0, 0, [0.9, 1.2, 0.7]); el.add(hand);
      sh.rotation.x = bend[0]; sh.rotation.z = sx * bend[1]; el.rotation.x = bend[2];
      return { sh, el, hand };
    };
    const L = arm(-1, [0.05, 0.08, 0]);
    const R = arm(1, [-0.35, -0.25, -1.45]);
    // head
    const head = new THREE.Group(); head.position.set(0, 1.74, 0.01); g.add(head);
    head.add(at(cyl(0.055, 0.06, 0.12, C.skin), 0, -0.12, 0));
    head.add(at(sph(0.13, C.skin, { seg: 40, rough: 0.55 }), 0, 0, 0, 0, 0, 0, [0.88, 1.08, 0.98]));
    head.add(at(mesh(new THREE.ConeGeometry(0.018, 0.05, 12), mat(C.skin, { rough: 0.6 })), 0, -0.005, 0.125, 1.25, 0, 0)); // nose
    for (const sx of [-0.115, 0.115]) head.add(at(sph(0.025, C.skin, { seg: 12 }), sx, 0.0, 0, 0, 0, 0, [0.5, 1, 0.8])); // ears
    for (const sx of [-0.042, 0.042]) {
      head.add(at(sph(0.019, '#e8e2da', { seg: 16, rough: 0.3 }), sx, 0.025, 0.1, 0, 0, 0, [1.2, 0.8, 0.6])); // eye white
      head.add(at(sph(0.011, '#1a0e08', { seg: 12, rough: 0.1 }), sx, 0.025, 0.112));                    // iris
      head.add(at(box(0.045, 0.008, 0.01, '#1a1210'), sx, 0.058, 0.116, 0, 0, sx > 0 ? -0.15 : 0.15));    // brows
    }
    head.add(at(box(0.04, 0.005, 0.01, '#5a2a26'), 0, -0.06, 0.112));                                    // mouth
    head.add(at(mesh(new THREE.SphereGeometry(0.128, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), mat(C.hair, { rough: 0.75 })), 0, 0.03, -0.012, -0.32, 0, 0, [0.95, 1.05, 1.06])); // hair
    for (let k = -2; k <= 2; k++) head.add(at(mesh(new THREE.ConeGeometry(0.025, 0.07, 6), mat(C.hair, { rough: 0.75 })), k * 0.028, 0.085, 0.095, 2.6, 0, k * 0.15)); // fringe
    // phone in right hand, screen glows and lights the face
    const phone = box(0.075, 0.15, 0.01, '#050506', { rough: 0.3 });
    const scr = mesh(new THREE.PlaneGeometry(0.066, 0.135), mat('#8fdcff', { emissive: '#8fdcff', ei: 1.6 }));
    at(scr, 0, 0, 0.006); phone.add(scr);
    at(phone, 0, -0.06, 0.04, 1.2, 0, 0); R.hand.add(phone);
    const glow = new THREE.PointLight('#7fd0ff', 0.7, 1.2, 2); glow.position.set(0, 0.05, 0.08); R.hand.add(glow);
    if (C.longHair) head.add(at(mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.28, 24, 1, true, Math.PI * 0.25, Math.PI * 1.5), mat(C.hair, { rough: 0.75, extra: { side: THREE.DoubleSide } })), 0, -0.1, -0.02, 0, Math.PI, 0));
    if (C.coat) g.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.27, 0.75, 28, 1, true), mat(C.coat, { rough: 0.8, extra: { side: THREE.DoubleSide } })), 0, 0.72, 0, 0, 0, 0, [1, 1, 0.72]));
    if (C.tie) { g.add(at(box(0.11, 0.3, 0.01, '#e8e6e0'), 0, 1.42, 0.145, -0.12)); g.add(at(box(0.04, 0.26, 0.012, C.tie), 0, 1.4, 0.153, -0.12)); }
    if (!o.phone) { phone.visible = false; glow.intensity = 0; R.sh.rotation.set(0.05, 0, -0.08); R.el.rotation.x = 0; }
    g.name = 'adult'; g.userData = { head, R, L };
    return g;
  }

  // ---------- night street ----------
  const s = new THREE.Scene();
  s.background = new THREE.Color('#05070c');
  s.fog = new THREE.FogExp2('#0a1020', 0.055);
  s.add(new THREE.HemisphereLight('#2a3a60', '#05050a', 0.35));
  const moon = new THREE.DirectionalLight('#6f8cc8', 0.6); moon.position.set(-6, 10, -8); s.add(moon);

  // wet asphalt: dark, glossy so lights reflect as streaks
  const road = mesh(new THREE.PlaneGeometry(80, 80), mat('#0c0e12', { rough: 0.18, metal: 0.55 })); at(road, 0, 0, 0, -Math.PI / 2); s.add(road);
  s.add(at(box(80, 0.14, 3.2, '#1a1c22', { rough: 0.5 }), 0, 0.07, -3.2));        // sidewalk
  for (let i = -6; i <= 6; i++) s.add(at(box(1.6, 0.005, 0.12, '#bba870', { rough: 0.4 }), i * 3.6, 0.003, 1.6)); // lane marks

  // buildings with scattered lit windows
  const rnd = (() => { let v = 7; return () => (v = (v * 9301 + 49297) % 233280) / 233280; })();
  for (let i = -5; i <= 5; i++) {
    const w = 4 + rnd() * 2, h = 8 + rnd() * 10, x = i * 5.4;
    s.add(at(box(w, h, 4, '#14161c', { rough: 0.9 }), x, h / 2, -7));
    for (let r = 1; r < h - 1; r += 1.6) for (let c = -w / 2 + 0.7; c < w / 2 - 0.5; c += 1.1) {
      const lit = rnd() < 0.3, col = rnd() < 0.75 ? '#ffb45a' : '#8fc8ff';
      s.add(at(box(0.62, 0.86, 0.06, '#0a0b0e'), x + c, r, -4.98));
      s.add(at(mesh(new THREE.PlaneGeometry(0.5, 0.74), lit ? mat(col, { emissive: col, ei: 0.55 + rnd() * 0.5 }) : mat('#101420', { rough: 0.1, metal: 0.6 })), x + c, r, -4.94));
    }
  }
  // neon sign (red) -> red rim on the character, reflection in the road
  const neon = mesh(new THREE.PlaneGeometry(2.6, 0.6), mat('#ff2a40', { emissive: '#ff2a40', ei: 3 })); at(neon, 3.6, 3.4, -4.9); s.add(neon);
  const neonL = new THREE.PointLight('#ff2a40', 9, 10, 1.6); neonL.position.set(3.6, 3, -4); s.add(neonL);

  // street lamp: hard cone of warm light + fake volumetric beam
  s.add(at(cyl(0.06, 0.08, 5, '#1a1a1e', { metal: 0.6, rough: 0.4 }), -1.6, 2.5, -2));
  s.add(at(box(0.9, 0.08, 0.3, '#1a1a1e', { metal: 0.6 }), -1.25, 5, -2));
  s.add(at(sph(0.1, '#fff0c8', { emissive: '#ffe2a0', ei: 4 }), -0.9, 4.92, -2));
  const lamp = new THREE.SpotLight('#ffd49a', 60, 14, 0.5, 0.45, 1.4); lamp.position.set(-0.9, 4.9, -2); lamp.target.position.set(-0.6, 0, -0.6);
  lamp.castShadow = true; lamp.shadow.mapSize.set(2048, 2048); lamp.shadow.bias = -0.0003; s.add(lamp, lamp.target);
  const beam = mesh(new THREE.ConeGeometry(2.1, 4.9, 40, 1, true), mat('#ffd49a', { transparent: true, opacity: 0.07, extra: { side: THREE.DoubleSide, blending: THREE.AdditiveBlending } }), { cast: false, recv: false });
  at(beam, -0.75, 2.45, -1.3, 0.12, 0, 0); s.add(beam);

  // character standing under the lamp, looking at the phone
  const hero = adult({ phone: true }); at(hero, -0.6, 0, -0.6, 0, 0.35, 0); s.add(hero);
  hero.userData.head.rotation.x = 0.38;
  // a parked car silhouette for depth
  const car = new THREE.Group();
  car.add(at(box(4.2, 0.7, 1.8, '#111318', { rough: 0.25, metal: 0.6 }), 0, 0.55, 0));
  car.add(at(box(2.4, 0.6, 1.6, '#0b0c10', { rough: 0.15, metal: 0.5 }), -0.2, 1.15, 0));
  for (const x of [-1.4, 1.4]) for (const z of [-0.85, 0.85]) car.add(at(cyl(0.34, 0.34, 0.22, '#050505'), x, 0.34, z, Math.PI / 2));
  car.add(at(sph(0.09, '#ff2020', { emissive: '#ff2020', ei: 3 }), -2.1, 0.7, 0.6)); car.add(at(sph(0.09, '#ff2020', { emissive: '#ff2020', ei: 3 }), -2.1, 0.7, -0.6));
  at(car, 4.5, 0, 0.6); s.add(car);

  // rain: falling streaks, looped by time
  const N = 2500, pos = new Float32Array(N * 6), base = [];
  for (let i = 0; i < N; i++) base.push([(rnd() - 0.5) * 24, rnd() * 9, (rnd() - 0.5) * 16 - 1, rnd()]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#9fb4d8', transparent: true, opacity: 0.35 }));
  s.add(rain);
  const upd = (t) => {
    for (let i = 0; i < N; i++) {
      const [x, y0, z, ph] = base[i]; const y = ((y0 - (t + ph * 3) * 11) % 9 + 9) % 9;
      pos.set([x + 0.0, y, z, x - 0.03, y + 0.35, z], i * 6);
    }
    rg.attributes.position.needsUpdate = true;
    neon.material.emissiveIntensity = 3 * (0.85 + 0.15 * Math.sin(t * 23) * (Math.sin(t * 3) > 0.9 ? 1 : 0.1));
  };
  s.userData = { exp: 1.0, update: [upd] };

  // ---------- cast lineup on a dark stage ----------
  const c = new THREE.Scene(); c.background = new THREE.Color('#07080b'); c.fog = new THREE.FogExp2('#07080b', 0.08);
  c.add(new THREE.HemisphereLight('#3a4258', '#050505', 0.35));
  c.add(at(mesh(new THREE.PlaneGeometry(40, 40), mat('#111216', { rough: 0.35, metal: 0.3 })), 0, 0, 0, -Math.PI / 2));
  const key = new THREE.SpotLight('#ffd6a8', 40, 14, 0.6, 0.5, 1.3); key.position.set(2.5, 5, 4); key.target.position.set(0, 1, 0); key.castShadow = true; c.add(key, key.target);
  const rimC = new THREE.SpotLight('#5a8cff', 30, 14, 0.7, 0.4, 1.3); rimC.position.set(-3, 4, -4); rimC.target.position.set(0, 1.2, 0); c.add(rimC, rimC.target);
  const cast = [
    adult({ top: '#23262e', skin: '#c99a7c', hair: '#141012' }),                                                     // hero: hoodie
    adult({ top: '#3a2a2a', hood: false, coat: '#5a3a30', skin: '#e0b8a0', hair: '#c89a5a', longHair: true, pants: '#1a1414' }), // friend: long coat, long hair
    adult({ top: '#1c1e24', hood: false, tie: '#7a1a20', skin: '#b88a6a', hair: '#8a8a8a', pants: '#1c1e24' }),     // rich man: suit
  ];
  cast.forEach((a, i) => { at(a, (i - 1) * 0.85, 0, 0, 0, (1 - i) * 0.12, 0); c.add(a); });
  c.userData = { exp: 1.0, update: [] };

  // ---------- small dark apartment at night ----------
  const r = new THREE.Scene(); r.background = new THREE.Color('#06070a');
  r.add(new THREE.HemisphereLight('#2a3450', '#08080a', 0.3));
  r.add(at(mesh(new THREE.PlaneGeometry(10, 10), mat('#2a2018', { rough: 0.55 })), 0, 0, 0, -Math.PI / 2));
  r.add(at(box(10, 4, 0.2, '#22252c', { rough: 0.95 }), 0, 2, -2.5)); r.add(at(box(0.2, 4, 8, '#1e2128', { rough: 0.95 }), -3, 2, 1));
  // window with blinds: blue moon/city light falling into the room in stripes
  r.add(at(mesh(new THREE.PlaneGeometry(1.8, 1.6), mat('#3a5a9a', { emissive: '#3a5a9a', ei: 0.8 })), 0.8, 2.0, -2.38));
  for (let k = 0; k < 10; k++) r.add(at(box(1.9, 0.05, 0.03, '#0a0c10'), 0.8, 1.3 + k * 0.155, -2.34));
  const win = new THREE.SpotLight('#6a8ad8', 25, 12, 0.5, 0.3, 1.2); win.position.set(0.8, 2.2, -2.2); win.target.position.set(0.2, 0, 1.2); win.castShadow = true; r.add(win, win.target);
  // desk, warm lamp, glowing laptop
  r.add(at(box(1.6, 0.06, 0.7, '#3a2a1e', { rough: 0.5 }), -1.6, 0.78, -1.6));
  for (const x of [-2.3, -0.9]) for (const z of [-1.9, -1.3]) r.add(at(box(0.05, 0.78, 0.05, '#1a1410'), x, 0.39, z));
  r.add(at(box(0.5, 0.02, 0.35, '#222'), -1.5, 0.82, -1.55)); r.add(at(mesh(new THREE.PlaneGeometry(0.48, 0.3), mat('#9fd8ff', { emissive: '#9fd8ff', ei: 1.2 })), -1.5, 0.98, -1.72, -0.2));
  r.add(at(cyl(0.02, 0.02, 0.45, '#111'), -2.15, 1.03, -1.7)); r.add(at(mesh(new THREE.ConeGeometry(0.12, 0.14, 20, 1, true), mat('#d8a040', { emissive: '#ffb050', ei: 1.5, extra: { side: THREE.DoubleSide } })), -2.15, 1.26, -1.7));
  const desk = new THREE.PointLight('#ffb060', 3.5, 4, 1.8); desk.position.set(-2.15, 1.2, -1.6); desk.castShadow = true; r.add(desk);
  // bed + hero sitting on its edge with the phone
  r.add(at(box(1.4, 0.4, 2.1, '#2a2e3a', { rough: 0.9 }), 1.6, 0.2, 0.2)); r.add(at(box(1.4, 0.12, 2.1, '#5a6070', { rough: 0.95 }), 1.6, 0.46, 0.2));
  const sit = adult({ phone: true }); at(sit, 0.95, -0.42, 0.4, 0, -0.9, 0); sit.userData.head.rotation.x = 0.4; r.add(sit);
  r.userData = { exp: 1.0, update: [] };

  return { street: s, cast: c, room: r };
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { t: 0, s: 'street', from: P([1.5, 1.6, 7.5], [-0.4, 1.6, -1], 32), to: P([0.8, 1.5, 6], [-0.5, 1.5, -0.8], 32) },     // wide establishing
  { t: 4, s: 'street', from: P([0.4, 1.55, 1.6], [-0.6, 1.45, -0.6], 30), to: P([0.3, 1.55, 1.3], [-0.6, 1.5, -0.6], 30) }, // medium
  { t: 8, s: 'street', from: P([-0.25, 1.52, 0.15], [-0.6, 1.72, -0.6], 28), to: P([-0.3, 1.55, 0.05], [-0.6, 1.73, -0.6], 26) }, // close-up face lit by phone
  { t: 12, s: 'cast', from: P([0, 1.5, 4.6], [0, 1.15, 0], 30) },
  { t: 14, s: 'room', from: P([-1.4, 1.6, 2.6], [0.6, 0.9, -0.2], 38) },
];
