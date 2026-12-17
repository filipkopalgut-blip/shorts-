// Long-form pilot 01: "What If You Found a Watch That Could Rewind One Minute?" (16:9, dark cinematic noir)
// One realistic rigged character (hero); everyone else is a dark silhouette of the same model.
// shots.json (made by shots.py from words.json) holds SHOTS and the rewind times.
export const DUR = 530.85;
export const FX = { dof: true, aperture: 0.0014, maxblur: 0.01 };
const J = await (await fetch(new URL('./shots.json', import.meta.url))).json();
export const SHOTS = J.shots;
const REW = J.rewinds;            // times where the crown is turned (1.6 s effect each)

export async function build(WD) {
  const { THREE, mat, mesh, at, box, sph, cyl } = WD;
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const SkU = await import('three/addons/utils/SkeletonUtils.js');
  const loader = new GLTFLoader();
  const dir = new URL('../assets/', import.meta.url).href;
  const load = (f) => new Promise((res, rej) => loader.load(dir + f, res, undefined, rej));
  const [rpm, xb, sol] = await Promise.all([load('readyplayer.me.glb'), load('Xbot.glb'), load('Soldier.glb')]);

  // ---------- animation retargeting (Mixamo-rig clips -> hero) ----------
  const skinOf = (root) => { let m = null; root.traverse(o => { if (o.isSkinnedMesh && (!m || o.name.includes('Body'))) m = o; }); return m; };
  const tgt = skinOf(SkU.clone(rpm.scene)), sX = skinOf(xb.scene), sS = skinOf(sol.scene);
  const names = {}; tgt.skeleton.bones.forEach(b => names[b.name] = 'mixamorig' + b.name);
  const rt = (g, n) => { const r = SkU.retargetClip(tgt, g === xb ? sX : sS, g.animations.find(a => a.name === n), { names, hip: 'Hips', fps: 30 });
    r.tracks = r.tracks.filter(t => !t.name.endsWith('.position')); return r; };
  const CL = { idle: rt(xb, 'idle'), walk: rt(xb, 'walk'), run: rt(xb, 'run'), sad: rt(xb, 'sad_pose'), agree: rt(xb, 'agree'), no: rt(xb, 'headShake'), sneak: rt(xb, 'sneak_pose'), sidle: rt(sol, 'Idle') };
  const actors = [];
  function actor(anim, { x = 0, z = 0, ry = 0, h = 1.8, dark = false, tint = null, offset = 0 } = {}) {
    const m = SkU.clone(rpm.scene);
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      if (dark) o.material = new THREE.MeshStandardMaterial({ color: '#1c1c22', roughness: 0.75 });
      else if (tint) for (const [k, c] of Object.entries(tint)) if (o.name.toLowerCase().includes(k)) { o.material = o.material.clone(); o.material.color = new THREE.Color(c); } } });
    m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m, true); m.scale.setScalar(h / (bb.max.y - bb.min.y));
    m.position.set(x, 0, z); m.rotation.y = ry;
    const mixer = new THREE.AnimationMixer(skinOf(m)); const act = mixer.clipAction(CL[anim]); act.play();
    m.userData = { mixer, offset, act, setAnim(a) { if (CL[a] !== this.act.getClip()) { this.act.stop(); this.act = mixer.clipAction(CL[a]); this.act.play(); } } };
    actors.push(m); return m;
  }
  // hero costume: dark coat look (the model's suit, darkened slightly)
  const HERO = { top: '#3a3430', bottom: '#1e1c1c' };

  // ---------- shared props ----------
  const rnd = ((v) => () => (v = (v * 9301 + 49297) % 233280) / 233280)(11);
  function clockTex(bg = '#e8dcc0') {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    x.fillStyle = bg; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 8; x.stroke();
    x.fillStyle = '#2a1e14'; x.font = 'bold 30px DejaVu Serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    ['XII', 'III', 'VI', 'IX'].forEach((s, i) => { const a = i * Math.PI / 2; x.fillText(s, 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); });
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 112 : 104; x.fillRect(128 + Math.sin(a) * r0 - 1.5, 128 - Math.cos(a) * r0 - 1.5, 3, 3); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const CT = [clockTex(), clockTex('#f2ead8'), clockTex('#d8c8a0')];
  const clocks = [];
  function clock(r, { dusty = false, k = 0 } = {}) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, 0.06, 40), mat(['#5a3a22', '#3a2416', '#7a5a30'][k % 3], { rough: 0.5, metal: 0.2 })).rotateX(Math.PI / 2));
    const face = mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: CT[k % 3], roughness: 0.6, emissive: '#ffd8a0', emissiveMap: CT[k % 3], emissiveIntensity: dusty ? 0.02 : 0.12 }));
    face.position.z = 0.035; g.add(face);
    const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = 0.04; g.add(hh, mh);
    hh.add(at(box(r * 0.07, r * 0.55, 0.01, '#1a1410'), 0, r * 0.25, 0)); mh.add(at(box(r * 0.05, r * 0.85, 0.01, '#1a1410'), 0, r * 0.4, 0));
    g.userData = { hh, mh, ph: rnd() * 100, sp: 0.6 + rnd() * 0.8, dusty }; clocks.push(g); return g;
  }
  function pocketWatch(s = 1) {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.014 * s, 40), mat('#d8d8dc', { metal: 0.9, rough: 0.25 })).rotateX(Math.PI / 2));
    const f = mesh(new THREE.CircleGeometry(0.043 * s, 40), new THREE.MeshStandardMaterial({ map: CT[1], roughness: 0.4, emissive: '#bfe0ff', emissiveMap: CT[1], emissiveIntensity: 0.25 })); f.position.z = 0.0075 * s; g.add(f);
    g.add(at(cyl(0.008 * s, 0.008 * s, 0.014 * s, '#d8d8dc', { metal: 0.9, rough: 0.25 }), 0, 0.056 * s, 0));
    g.add(at(mesh(new THREE.TorusGeometry(0.012 * s, 0.003 * s, 8, 20), mat('#d8d8dc', { metal: 0.9, rough: 0.25 })), 0, 0.07 * s, 0));
    g.userData.face = f; return g;
  }
  function rain(s, { n = 2600, w = 26, d = 18, cz = -1, cx = 0 } = {}) {
    const pos = new Float32Array(n * 6), base = []; for (let i = 0; i < n; i++) base.push([cx + (rnd() - 0.5) * w, rnd() * 9, cz + (rnd() - 0.5) * d, rnd()]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    s.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#9fb4d8', transparent: true, opacity: 0.32 })));
    return (t, dirn = 1) => { for (let i = 0; i < n; i++) { const [x, y0, z, ph] = base[i]; const y = ((y0 - (t + ph * 3) * 11 * dirn) % 9 + 9) % 9; pos.set([x, y, z, x - 0.03, y + 0.35, z], i * 6); } g.attributes.position.needsUpdate = true; };
  }
  function scene(bg = '#05070c', fog = 0.05, hemi = 0.32) { hemi *= 2.8;
    const s = new THREE.Scene(); s.background = new THREE.Color(bg); s.fog = new THREE.FogExp2(bg, fog);
    const h = new THREE.HemisphereLight('#2a3a60', '#05050a', hemi); s.add(h);
    s.userData = { exp: 1.0, update: [], hemi: h }; return s;
  }
  function spot(s, p, tg, col = '#ffd49a', I = 50, ang = 0.55, beam = true) {
    const l = new THREE.SpotLight(col, I, 16, ang, 0.45, 1.4); l.position.set(...p); l.target.position.set(...tg); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0004; s.add(l, l.target);
    if (beam) { const len = Math.hypot(p[0] - tg[0], p[1] - tg[1], p[2] - tg[2]); const b = mesh(new THREE.ConeGeometry(Math.tan(ang) * len * 0.9, len, 32, 1, true), mat(col, { transparent: true, opacity: 0.022, extra: { side: THREE.DoubleSide, blending: THREE.AdditiveBlending } }), { cast: false, recv: false });
      b.position.set((p[0] + tg[0]) / 2, (p[1] + tg[1]) / 2, (p[2] + tg[2]) / 2); b.lookAt(...p); b.rotateX(-Math.PI / 2); s.add(b); }
    return l;
  }
  const wet = () => mat('#0c0e12', { rough: 0.16, metal: 0.55 });
  function buildings(s, z = -7, seed = 1) {
    for (let i = -5; i <= 5; i++) { const w = 4 + rnd() * 2, h = 8 + rnd() * 10, x = i * 5.4;
      s.add(at(box(w, h, 4, '#14161c', { rough: 0.9 }), x, h / 2, z));
      for (let r = 1; r < h - 1; r += 1.6) for (let c = -w / 2 + 0.7; c < w / 2 - 0.5; c += 1.1) { const lit = rnd() < 0.25, col = rnd() < 0.8 ? '#ffb45a' : '#8fc8ff';
        s.add(at(mesh(new THREE.PlaneGeometry(0.5, 0.74), lit ? mat(col, { emissive: col, ei: 0.5 + rnd() * 0.4 }) : mat('#101420', { rough: 0.1, metal: 0.6 })), x + c, r, z + 2.02)); } }
  }
  function sign(txt, w, h, col = '#ffcf8a') {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
    x.fillStyle = '#100c08'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = col; x.font = `bold ${Math.round(c.height * 0.55)}px DejaVu Serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, c.width / 2, c.height / 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9 }));
  }
  const car = (lights = false) => { const g = new THREE.Group();
    g.add(at(box(4.2, 0.7, 1.8, '#111318', { rough: 0.25, metal: 0.6 }), 0, 0.55, 0)); g.add(at(box(2.2, 0.65, 1.6, '#0b0c10', { rough: 0.15, metal: 0.5 }), -0.3, 1.2, 0));
    for (const x of [-1.4, 1.4]) for (const z of [-0.85, 0.85]) g.add(at(cyl(0.36, 0.36, 0.24, '#050505'), x, 0.36, z, Math.PI / 2));
    if (lights) for (const z of [-0.6, 0.6]) { g.add(at(sph(0.13, '#fff4d0', { emissive: '#fff4d0', ei: 5 }), 2.1, 0.7, z));
      const l = new THREE.SpotLight('#fff0d0', 80, 30, 0.38, 0.4, 1.2); l.position.set(2.1, 0.75, z); l.target.position.set(12, 0, z); g.add(l, l.target); }
    return g; };

  const S = {};
  // ===== 1. bank exterior: hero with a cardboard box, stone columns, rain =====
  { const s = scene(); S.bank = s;
    s.add(at(mesh(new THREE.PlaneGeometry(80, 80), wet()), 0, 0, 0, -Math.PI / 2));
    s.add(at(box(16, 9, 1, '#2a2a2c', { rough: 0.85 }), 0, 4.5, -4)); s.add(at(box(16, 0.4, 2.4, '#3a3a3c', { rough: 0.8 }), 0, 0.2, -2.6));
    for (const x of [-5, -2.6, 2.6, 5]) s.add(at(cyl(0.38, 0.42, 5.6, '#4a4a4c', { rough: 0.7 }), x, 3.2, -2.9));
    s.add(at(box(14, 0.8, 1.6, '#3a3a3c'), 0, 6.3, -3.1)); s.add(at(sign('CITY SAVINGS BANK', 7, 0.6), 0, 6.3, -2.29));
    s.add(at(box(1.8, 3, 0.1, '#1a120c'), 0, 1.9, -3.45)); s.add(at(mesh(new THREE.PlaneGeometry(1.6, 2.8), mat('#ffb460', { emissive: '#ffb460', ei: 0.35 })), 0, 1.8, -3.39));
    spot(s, [0, 6, -1], [0, 0, 0.4], '#ffd49a', 45);
    const hero = actor('sad', { x: 0, z: 0.2, tint: HERO }); s.add(hero);
    const bx = box(0.45, 0.3, 0.32, '#8a6a42', { rough: 0.9 }); at(bx, 0, 1.0, 0.5); s.add(bx);
    const r = rain(s); s.userData.update.push((t) => r(t));
  }
  // ===== 2. narrow street walk + shop window glowing =====
  { const s = scene(); S.street = s;
    s.add(at(mesh(new THREE.PlaneGeometry(80, 80), wet()), 0, 0, 0, -Math.PI / 2));
    buildings(s, -6); s.add(at(box(80, 0.14, 3, '#1a1c22', { rough: 0.5 }), 0, 0.07, -2.6));
    for (const x of [-9, -1, 7]) { s.add(at(cyl(0.06, 0.08, 4.6, '#1a1a1e', { metal: 0.6 }), x, 2.3, -1.6)); spot(s, [x + 0.3, 4.5, -1.6], [x + 0.3, 0, -0.6], '#ffd49a', 35); s.add(at(sph(0.1, '#fff0c8', { emissive: '#ffe2a0', ei: 4 }), x + 0.3, 4.45, -1.6)); }
    // the clock shop front
    s.add(at(box(3.2, 3.4, 0.2, '#2a1a10'), 3.2, 1.7, -3.9)); s.add(at(mesh(new THREE.PlaneGeometry(2.2, 1.6), mat('#ffb050', { emissive: '#ffb050', ei: 1.0 })), 3.2, 1.9, -3.78));
    s.add(at(sign('CLOCKS & WATCHES', 2.8, 0.36), 3.2, 3.1, -3.78)); const sl = new THREE.PointLight('#ffb050', 6, 6, 1.6); sl.position.set(3.2, 1.8, -3); s.add(sl);
    for (let k = 0; k < 5; k++) { const c = clock(0.16 + rnd() * 0.1, { k }); at(c, 2.4 + k * 0.4, 1.6 + (k % 2) * 0.45, -3.74); s.add(c); }
    const hero = actor('walk', { x: -8, z: -0.6, ry: Math.PI / 2, tint: HERO }); s.add(hero);
    const r = rain(s); s.userData.update.push((t, sh) => { r(t); const u = sh.walk; if (u) { hero.userData.setAnim('walk'); hero.position.x = u[0] + (t - sh.t) * 1.15; if (hero.position.x > u[1]) { hero.position.x = u[1]; hero.userData.setAnim('idle'); } } else hero.userData.setAnim(sh.anim || 'idle'); hero.rotation.y = sh.ry ?? Math.PI / 2; });
    S.street.userData.hero = hero;
  }
  // ===== 3. clock shop interior (and dusty version) =====
  function shop(dusty) {
    const s = scene('#07060a', dusty ? 0.09 : 0.05, dusty ? 0.2 : 0.3);
    s.add(at(mesh(new THREE.PlaneGeometry(20, 20), mat('#2a1c12', { rough: 0.5 })), 0, 0, 0, -Math.PI / 2));
    s.add(at(box(12, 5, 0.2, dusty ? '#4a3e34' : '#2a1e16', { rough: 0.9 }), 0, 2.5, -3)); s.add(at(box(0.2, 5, 8, '#241a12', { rough: 0.9 }), -4, 2.5, 0)); s.add(at(box(0.2, 5, 8, '#241a12', { rough: 0.9 }), 4, 2.5, 0));
    for (let i = 0; i < 46; i++) { const c = clock(0.14 + rnd() * 0.22, { dusty, k: i }); at(c, -3.6 + rnd() * 7.2, 0.9 + rnd() * 3.6, -2.88); s.add(c); }
    for (let i = 0; i < 16; i++) { const c = clock(0.12 + rnd() * 0.15, { dusty, k: i + 1 }); at(c, -3.88, 0.9 + rnd() * 3.4, -2.5 + rnd() * 5, 0, Math.PI / 2); s.add(c); }
    s.add(at(box(3.4, 1.05, 0.8, '#3a2414', { rough: 0.45 }), 0, 0.525, -1.1)); s.add(at(box(3.5, 0.06, 0.9, '#5a3a22', { rough: 0.3 }), 0, 1.08, -1.1));
    const lamp = new THREE.PointLight('#ffb060', dusty ? 0.6 : 5, 6, 1.6); lamp.position.set(0.9, 1.9, -1.2); lamp.castShadow = true; s.add(lamp);
    s.add(at(cyl(0.02, 0.02, 0.6, '#111'), 0.9, 1.4, -1.25)); s.add(at(mesh(new THREE.ConeGeometry(0.16, 0.18, 20, 1, true), mat('#3a5a3a', { emissive: dusty ? '#000' : '#ffb050', ei: 0.8, extra: { side: THREE.DoubleSide } })), 0.9, 1.78, -1.25));
    const w = pocketWatch(1.4); at(w, -0.2, 1.13, -0.9, -Math.PI / 2); s.add(w);
    spot(s, [2.5, 3.6, 3.5], [0, 1.2, -0.6], '#ffcf9a', dusty ? 22 : 26, 0.5, false);
    if (dusty) { // dust motes + cobweb-grey film
      const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(rnd() - 0.5) * 7, rnd() * 4, (rnd() - 0.5) * 6], i * 3);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: '#c8b8a0', size: 0.015, transparent: true, opacity: 0.6 })); s.add(pts);
      s.userData.update.push((t) => { pts.rotation.y = t * 0.01; pts.position.y = Math.sin(t * 0.2) * 0.05; });
      const win = spot(s, [0, 3, 4], [0, 0.8, -2], '#9ab0d8', 18, 0.6, true);
    }
    const keeper = actor('sidle', { x: 0, z: -1.9, dark: true }); s.add(keeper); keeper.visible = !dusty;
    const hero = actor('idle', { x: 0.2, z: 0.6, ry: Math.PI, tint: HERO }); s.add(hero);
    s.userData.update.push((t, sh) => { hero.visible = !sh.noHero; hero.userData.setAnim(sh.anim || 'idle'); if (sh.heroPos) { hero.position.set(sh.heroPos[0], 0, sh.heroPos[1]); hero.rotation.y = sh.heroPos[2]; } });
    return s;
  }
  S.shop = shop(false); S.dusty = shop(true);
  // ===== 4. small apartment at night: table, coffee cup, watch =====
  { const s = scene('#06070a', 0.03, 0.28); S.room = s;
    s.add(at(mesh(new THREE.PlaneGeometry(12, 12), mat('#2a2018', { rough: 0.55 })), 0, 0, 0, -Math.PI / 2));
    s.add(at(box(10, 4, 0.2, '#22252c', { rough: 0.95 }), 0, 2, -2.5)); s.add(at(box(0.2, 4, 8, '#1e2128', { rough: 0.95 }), -3, 2, 1));
    s.add(at(mesh(new THREE.PlaneGeometry(1.8, 1.6), mat('#3a5a9a', { emissive: '#3a5a9a', ei: 0.7 })), 1.2, 2.0, -2.38));
    for (let k = 0; k < 10; k++) s.add(at(box(1.9, 0.05, 0.03, '#0a0c10'), 1.2, 1.3 + k * 0.155, -2.34));
    spot(s, [1.2, 2.2, -2.2], [0.4, 0, 1.2], '#6a8ad8', 22, 0.5, true);
    s.add(at(box(1.4, 0.06, 0.9, '#4a3220', { rough: 0.4 }), -0.6, 0.78, -0.6)); for (const x of [-1.2, 0]) for (const z of [-0.95, -0.25]) s.add(at(box(0.05, 0.78, 0.05, '#1a1410'), x, 0.39, z));
    const lamp = new THREE.PointLight('#ffb060', 3.2, 4, 1.8); lamp.position.set(-1.1, 1.35, -0.8); lamp.castShadow = true; s.add(lamp);
    s.add(at(cyl(0.015, 0.015, 0.45, '#111'), -1.1, 1.03, -0.85)); s.add(at(mesh(new THREE.ConeGeometry(0.12, 0.14, 20, 1, true), mat('#d8a040', { emissive: '#ffb050', ei: 1.2, extra: { side: THREE.DoubleSide } })), -1.1, 1.28, -0.85));
    const cup = new THREE.Group(); cup.add(at(cyl(0.045, 0.038, 0.1, '#e8e2d8', { rough: 0.3 }), 0, 0.05, 0)); cup.add(at(mesh(new THREE.CircleGeometry(0.04, 20), mat('#2a1608', { rough: 0.1 })), 0, 0.095, 0, -Math.PI / 2)); at(cup, -0.35, 0.81, -0.45); s.add(cup);
    const shards = new THREE.Group(); for (let i = 0; i < 9; i++) shards.add(at(box(0.04 + rnd() * 0.03, 0.01, 0.03, '#e8e2d8'), (rnd() - 0.5) * 0.5, 0.01, (rnd() - 0.5) * 0.4, 0, rnd() * 3)); shards.add(at(mesh(new THREE.CircleGeometry(0.28, 24), mat('#1a0c04', { rough: 0.05, metal: 0.3 })), 0, 0.004, 0, -Math.PI / 2)); at(shards, -0.2, 0, 0.1); s.add(shards);
    const w = pocketWatch(1.3); at(w, -0.75, 0.82, -0.5, -Math.PI / 2); s.add(w);
    const hero = actor('idle', { x: -0.1, z: 0.45, ry: Math.PI * 0.85, tint: HERO }); s.add(hero);
    s.userData.update.push((t, sh) => { hero.userData.setAnim(sh.anim || 'idle'); const br = sh.broken && !inRew(t) && (t - sh.t) > 1.2; cup.visible = !br; shards.visible = br; });
  }
  // ===== 5. card club: green felt, hanging lamp, smoke, silhouettes =====
  { const s = scene('#050405', 0.035, 0.22); S.club = s; for (const [x, z] of [[-4, -4], [4, -4]]) { const l = new THREE.PointLight('#c08850', 8, 9, 1.5); l.position.set(x, 2.6, z); s.add(l); }
    s.add(at(mesh(new THREE.PlaneGeometry(20, 20), mat('#1a1010', { rough: 0.6 })), 0, 0, 0, -Math.PI / 2));
    s.add(at(cyl(1.3, 1.3, 0.08, '#1d4a2a', { rough: 0.95, seg: 48 }), 0, 0.92, 0)); s.add(at(mesh(new THREE.TorusGeometry(1.3, 0.06, 10, 48), mat('#3a2010', { rough: 0.4 })), 0, 0.96, 0, Math.PI / 2)); s.add(at(cyl(0.2, 0.35, 0.9, '#1a0c06'), 0, 0.45, 0));
    for (let i = 0; i < 26; i++) { const a = rnd() * 7, r = 0.3 + rnd() * 0.6; s.add(at(cyl(0.035, 0.035, 0.012 + rnd() * 0.06, ['#c82020', '#e8e2d8', '#2050c8', '#111'][i % 4]), Math.cos(a) * r, 0.97, Math.sin(a) * r)); }
    for (let i = 0; i < 5; i++) s.add(at(box(0.09, 0.002, 0.13, '#f4f0e8'), -0.3 + i * 0.13, 0.965, 0.2, 0, (rnd() - 0.5) * 0.3));
    s.add(at(cyl(0.01, 0.01, 1.6, '#111'), 0, 2.9, 0)); s.add(at(mesh(new THREE.ConeGeometry(0.45, 0.3, 32, 1, true), mat('#1a3a1a', { rough: 0.4, extra: { side: THREE.DoubleSide } })), 0, 2.05, 0));
    spot(s, [0, 2.0, 0], [0, 0.9, 0], '#ffd8a0', 60, 0.75, true);
    for (let i = 0; i < 4; i++) { const a = Math.PI * 0.5 + (i - 1.5) * 0.9 + Math.PI; const p = actor('sidle', { x: Math.cos(a) * 1.75, z: Math.sin(a) * 1.75, ry: -a - Math.PI / 2, dark: true, h: 1.78 + rnd() * 0.1 }); p.userData.offset = i * 0.7; s.add(p); }
    const grey = actor('idle', { x: -3.2, z: -2.6, ry: 0.6, dark: true }); s.add(grey);
    const hero = actor('idle', { x: 0, z: 1.75, ry: Math.PI, tint: HERO }); s.add(hero);
    const smoke = []; for (let i = 0; i < 14; i++) { const m = mesh(new THREE.SphereGeometry(0.6 + rnd(), 16, 12), mat('#8a8a90', { transparent: true, opacity: 0.035, extra: { depthWrite: false } }), { cast: false, recv: false }); at(m, (rnd() - 0.5) * 5, 1.8 + rnd() * 1.2, (rnd() - 0.5) * 4); s.add(m); smoke.push(m); }
    s.userData.update.push((t, sh) => { hero.userData.setAnim(sh.anim || 'idle'); grey.visible = !!sh.grey; smoke.forEach((m, i) => { m.position.x += Math.sin(t * 0.1 + i) * 0.002; }); });
  }
  // ===== 6. penthouse: tall windows over the city =====
  { const s = scene('#04060c', 0.02, 0.25); S.pent = s;
    s.add(at(mesh(new THREE.PlaneGeometry(20, 20), mat('#1a1614', { rough: 0.25, metal: 0.2 })), 0, 0, 0, -Math.PI / 2));
    for (let i = -3; i <= 3; i++) s.add(at(box(0.12, 5, 0.12, '#0a0a0c'), i * 1.4, 2.5, -2.2));
    const city = document.createElement('canvas'); city.width = 2048; city.height = 1024; const x = city.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#05070f'); gr.addColorStop(0.7, '#1a2040'); gr.addColorStop(1, '#2a1a30'); x.fillStyle = gr; x.fillRect(0, 0, 2048, 1024);
    for (let i = 0; i < 60; i++) { const w = 20 + rnd() * 60, h = 200 + rnd() * 600, bx = rnd() * 2048; x.fillStyle = '#07080c'; x.fillRect(bx, 1024 - h, w, h); for (let k = 0; k < h / 14; k++) if (rnd() < 0.3) { x.fillStyle = rnd() < 0.8 ? '#ffb45a' : '#9fd0ff'; x.fillRect(bx + 3 + rnd() * (w - 8), 1024 - h + k * 14 + 3, 4, 6); } }
    const ct = new THREE.CanvasTexture(city); ct.colorSpace = THREE.SRGBColorSpace;
    s.add(at(mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshBasicMaterial({ map: ct, fog: false })), 0, 2.5, -6));
    const moonL = new THREE.DirectionalLight('#7a90c8', 0.8); moonL.position.set(1, 4, -5); s.add(moonL);
    const hero = actor('idle', { x: 0.3, z: -1.2, ry: Math.PI, tint: { top: '#1c1c22', bottom: '#141418' } }); s.add(hero);
    spot(s, [1.8, 3.2, 1.2], [0.3, 1.2, -1.2], '#ffc890', 30, 0.45, false);
    const glass = new THREE.PointLight('#ffb070', 1.5, 5, 1.6); glass.position.set(1.5, 1.5, 1); s.add(glass);
    s.userData.update.push((t, sh) => hero.userData.setAnim(sh.anim || 'idle'));
  }
  // ===== 7. river at night: stone bridge railing, black water =====
  { const s = scene('#03050a', 0.06, 0.25); S.river = s;
    const water = mesh(new THREE.PlaneGeometry(60, 60), mat('#05080e', { rough: 0.05, metal: 0.8 })); at(water, 0, -2, 0, -Math.PI / 2); s.add(water);
    s.add(at(box(30, 0.3, 3, '#2a2a2e', { rough: 0.8 }), 0, 0, 0)); s.add(at(box(30, 1, 0.25, '#3a3a3e', { rough: 0.8 }), 0, 0.65, 1.4));
    for (let i = -6; i <= 6; i++) s.add(at(box(0.3, 1.2, 0.35, '#34343a'), i * 2, 0.7, 1.4));
    for (const xx of [-6, 6]) { s.add(at(cyl(0.05, 0.07, 4, '#1a1a1e', { metal: 0.6 }), xx, 2.1, 1.2)); s.add(at(sph(0.14, '#fff0c8', { emissive: '#ffe2a0', ei: 4 }), xx, 4.1, 1.2)); const l = new THREE.PointLight('#ffd49a', 10, 10, 1.6); l.position.set(xx, 4, 1.2); s.add(l); }
    for (let i = 0; i < 40; i++) s.add(at(mesh(new THREE.PlaneGeometry(0.4, 0.04), mat('#ffd49a', { emissive: '#ffd49a', ei: 0.6, transparent: true, opacity: 0.5 })), (rnd() - 0.5) * 20, -1.98, 3 + rnd() * 10, -Math.PI / 2));
    spot(s, [-1.5, 4, 3.5], [0, 1, 0.9], '#ffd49a', 35, 0.5, true);
    const hero = actor('idle', { x: 0, z: 0.9, ry: 0, tint: HERO }); hero.position.y = 0.15; s.add(hero);
    const w = pocketWatch(2); s.add(w); const r = rain(s, { cz: 3 });
    s.userData.update.push((t, sh) => { r(t); hero.userData.setAnim(sh.anim || 'idle'); const u = sh.throwAt ? (t - sh.throwAt) : -1; w.visible = u > 0 && u < 1.6;
      if (w.visible) { w.position.set(0.3, 1.6 + u * 3 - 4.9 * u * u * 0.9, 1.4 + u * 5); w.rotation.set(u * 9, u * 5, 0); } });
  }
  // ===== 8. the wide crossing: car, boy with paper boat, rewinds =====
  { const s = scene('#05070c', 0.045, 0.3); S.cross = s;
    s.add(at(mesh(new THREE.PlaneGeometry(80, 80), wet()), 0, 0, 0, -Math.PI / 2));
    buildings(s, -9); s.add(at(box(80, 0.14, 3, '#1a1c22'), 0, 0.07, -5.5)); s.add(at(box(80, 0.14, 3, '#1a1c22'), 0, 0.07, 5.5));
    for (let i = -5; i <= 5; i++) s.add(at(box(0.35, 0.005, 4, '#cfc8b0'), i * 0.7, 0.004, 0));
    for (const xx of [-7, 7]) { s.add(at(cyl(0.06, 0.08, 4.6, '#1a1a1e', { metal: 0.6 }), xx, 2.3, -4.2)); spot(s, [xx, 4.5, -3.8], [xx, 0, -1.5], '#ffd49a', 40); }
    spot(s, [2.4, 6, 2.5], [2.2, 0, 0.4], '#ffe0b0', 90, 0.6, false); { const f = new THREE.DirectionalLight('#6a80c0', 0.6); f.position.set(5, 6, 8); s.add(f); }
    const boy = actor('sneak', { x: 2.8, z: 0.4, ry: 0.3, dark: true, h: 1.15 }); s.add(boy);
    const boat = new THREE.Group(); boat.add(at(mesh(new THREE.ConeGeometry(0.09, 0.08, 4), mat('#f0ead8', { rough: 0.9 })), 0, 0.05, 0, 0, Math.PI / 4)); boat.add(at(box(0.16, 0.03, 0.07, '#f0ead8'), 0, 0.015, 0)); s.add(boat);
    const cr = car(true); s.add(cr);
    const hero = actor('run', { x: -4, z: 3.4, ry: 0, tint: HERO }); s.add(hero);
    const r = rain(s, { w: 30, d: 20, cz: 0 });
    s.userData.update.push((t, sh) => { const rw = inRew(t); r(t, rw ? -2.5 : 1); const u = t - sh.t, ph = sh.cross || 'boy';
      boat.position.set(3.1 + Math.sin(u * 0.5) * 0.05, 0.01, 0.9 + (u % 6) * 0.04);
      // car: comes from the left at speed; in 'save' phase it brakes and stops 1 m from the hero
      const cx = ph === 'save' ? Math.min(-1.6, -18 + 14 * Math.min(1, u / 2.2) + 2 * Math.max(0, Math.min(1, (u - 2.2) / 1.2))) : ph === 'car' ? -20 + u * 7 : -30;
      cr.position.set(cx, 0, -0.3); cr.rotation.y = ph === 'save' ? Math.min(0.5, Math.max(0, u - 2.4) * 0.4) : 0;
      hero.userData.setAnim(sh.anim || 'run'); if (sh.heroPos) { hero.position.set(sh.heroPos[0], 0, sh.heroPos[1]); hero.rotation.y = sh.heroPos[2]; }
      if (ph === 'run') { hero.position.set(-3.5 + Math.min(u, 2.2) * 1.6, 0, 3.2 - Math.min(u, 2.2) * 0.9); }
      boy.visible = true; });
  }

  // ---------- global per-frame updates: clocks, actors, rewind effect ----------
  function inRew(t) { return REW.some(r => t > r && t < r + 1.6); }
  const hands = (t) => { const rw = REW.find(r => t > r && t < r + 1.6); const back = rw !== undefined ? -(t - rw) * 40 : 0;
    clocks.forEach(c => { const d = c.userData; if (d.dusty) { d.hh.rotation.z = -d.ph; d.mh.rotation.z = -d.ph * 12; return; } const a = d.ph + t * d.sp * 0.02 + back * 0.05; d.hh.rotation.z = -a; d.mh.rotation.z = -a * 12 - t * 0.1 * d.sp + back; }); };
  for (const s of Object.values(S)) s.userData.update.push((t) => {
    hands(t); actors.forEach(a => a.userData.mixer.setTime(a.userData.offset + t));
    const rw = REW.find(r => t > r && t < r + 1.6); const k = rw === undefined ? 0 : Math.sin(Math.PI * (t - rw) / 1.6);
    s.userData.exp = 1.4 + k * 0.9; s.userData.hemi.color.setRGB(0.16 + k * 0.4, 0.23 + k * 0.5, 0.38 + k * 0.62); s.userData.hemi.intensity = (s.userData.baseHemi ??= s.userData.hemi.intensity) + k * 1.5;
  });
  return S;
}
