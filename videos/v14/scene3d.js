// The lifetime first-class pass (American Airlines AAirpass, 1981-2008).  3D scenes.
export const DUR = 58.6;

const MAN = { coat: '#5a6478', tie: '#e0b030', pants: '#3a4050', buttons: null, mustache: '#5a3a24' };
const STRANGER = { coat: '#2a9a6a', pants: '#3a5a9a', hat: 'cap', hatColor: '#e0603c', buttons: '#ffffff', skin: '#f0c8a0' };
const STEW = { coat: '#c8323c', pants: '#c8323c', tie: '#ffffff', buttons: '#f2c14e', skin: '#fbe6d4' };
const EXEC = { coat: '#1e2a4a', tie: '#c8323c', pants: '#1e2a4a', buttons: null, glasses: true, mustache: '#c8c8c8' };
const EXEC2 = { coat: '#3a2a4a', tie: '#2a8ad0', pants: '#3a2a4a', buttons: null, skin: '#f0c8a0' };
const EXEC3 = { coat: '#2a3a2a', tie: '#f2c14e', pants: '#2a3a2a', buttons: null, mustache: '#3a2a1a' };
const INV = { coat: '#b89a6a', pants: '#5a4a3a', hat: 'bowler', hatColor: '#5a3a24', buttons: '#3a2a1a', mustache: '#2a1a14' };
const AGENT = { coat: '#1a3a7a', pants: '#1a3a7a', tie: '#c8323c', buttons: '#f2c14e', skin: '#f6d8c0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, ease, lerp, clamp } = WD;
  const S = {};
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  // ---------- props ----------
  function card(revoked = false) {
    const g = new THREE.Group();
    const tex = canvasTex(1024, 640, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(0.45, '#e8b030'); gr.addColorStop(0.55, '#ffe680'); gr.addColorStop(1, '#b8801a');
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.strokeStyle = '#7a5410'; x.lineWidth = 14; x.strokeRect(20, 20, w - 40, h - 40);
      x.fillStyle = '#4a3008'; x.textAlign = 'center';
      x.font = 'bold 96px DejaVu Serif'; x.fillText('LIFETIME PASS', w / 2, 170);
      x.font = 'bold 54px DejaVu Sans'; x.fillText('UNLIMITED · FIRST CLASS', w / 2, 270);
      x.font = 'bold 230px DejaVu Sans'; x.fillText('∞', w / 2, 520);
      x.fillStyle = '#d8d0c0'; x.fillRect(70, 360, 150, 110); x.strokeStyle = '#7a5410'; x.lineWidth = 6; x.strokeRect(70, 360, 150, 110);
    });
    g.add(mesh(new THREE.BoxGeometry(1.6, 1.0, 0.035), [mat('#c89020'), mat('#c89020'), mat('#c89020'), mat('#c89020'), new THREE.MeshStandardMaterial({ map: tex, metalness: 0.55, roughness: 0.25, emissive: '#5a4010', emissiveIntensity: 0.35 }), mat('#c89020', { metal: 0.6 })], { cast: false }));
    if (revoked) {
      const st = WD.textPlane('REVOKED', 1.3, 0.4, { bg: '#ffffff', fg: '#e0203c', font: 'bold 120px DejaVu Sans', border: '#e0203c', w: 700, h: 200 });
      st.material.transparent = true; st.position.z = 0.025; st.rotation.z = 0.25; g.add(st); g.userData.stamp = st;
    }
    return g;
  }
  function sparkles(n = 14, r = 1.3) {
    const g = new THREE.Group();
    for (let k = 0; k < n; k++) { const s = sph(0.03, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); g.add(s); }
    g.tw = (t) => g.children.forEach((s, k) => { const a = k * 2.4 + t * 0.8; s.position.set(Math.cos(a) * r * (0.8 + 0.2 * Math.sin(k)), Math.sin(a * 1.3) * r * 0.6, Math.sin(a) * 0.4); s.scale.setScalar(0.4 + 1.2 * Math.max(0, Math.sin(t * 5 + k * 1.7))); });
    return g;
  }
  function suitcase() {
    const g = new THREE.Group(); g.add(at(box(0.9, 0.65, 0.35, '#7a4a2a', { rough: 0.5 }), 0, 0.33, 0));
    const cols = ['#e0303c', '#2a8ad0', '#f2c14e', '#2aa05a', '#ffffff', '#c86aff'];
    for (let k = 0; k < 7; k++) g.add(at(box(0.18 + (k % 2) * 0.06, 0.14, 0.02, cols[k % 6]), -0.3 + (k % 4) * 0.2, 0.15 + Math.floor(k / 4) * 0.25 + (k % 3) * 0.04, 0.18, 0, 0, (k % 3 - 1) * 0.3));
    g.add(at(box(0.3, 0.05, 0.05, '#2a1a10'), 0, 0.7, 0));
    return g;
  }
  function plane(scale = 1) {
    const g = new THREE.Group(); const W_ = mat('#f4f6f8', { rough: 0.3, metal: 0.2 });
    const body = mesh(new THREE.CapsuleGeometry(1.3, 13, 8, 24), W_); body.rotation.z = Math.PI / 2; g.add(body);
    g.add(at(mesh(new THREE.BoxGeometry(15.5, 0.28, 2.66), mat('#c8323c')), 0, -0.25, 0));
    g.add(at(mesh(new THREE.BoxGeometry(15.5, 0.14, 2.66), mat('#1a4ab0')), 0, -0.55, 0));
    g.add(at(mesh(new THREE.BoxGeometry(1.0, 0.5, 2.0), mat('#1a2030', { rough: 0.1 })), 7.4, 0.45, 0));   // cockpit glass
    for (let x = -5.5; x <= 5.5; x += 0.8) for (const z of [-1.28, 1.28]) g.add(at(box(0.3, 0.32, 0.04, '#2a3a5a', { emissive: '#ffd080', ei: 0.4 }), x, 0.35, z));
    const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(-3.2, 9); wing.lineTo(-4.4, 9); wing.lineTo(-3.4, 0); wing.closePath();
    for (const s of [-1, 1]) {
      const w = mesh(new THREE.ExtrudeGeometry(wing, { depth: 0.22, bevelEnabled: false }), mat('#dfe3ea', { metal: 0.3, rough: 0.35 }));
      w.rotation.x = s * Math.PI / 2; w.position.set(1.8, -0.6 + (s < 0 ? 0.22 : 0), 0); if (s < 0) w.scale.y = 1; g.add(w);
      const eng = cyl(0.55, 0.5, 2.2, '#c8ccd4', { metal: 0.5, rough: 0.3 }); eng.rotation.z = Math.PI / 2; eng.position.set(1.6, -1.25, s * 3.6); g.add(eng);
      g.add(at(cyl(0.45, 0.45, 0.05, '#2a2e36'), 2.72, -1.25, s * 3.6, 0, 0, Math.PI / 2));
      const tw = mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-1.4, 3.2), new THREE.Vector2(-2.2, 3.2), new THREE.Vector2(-1.8, 0)]), { depth: 0.12, bevelEnabled: false }), mat('#dfe3ea'));
      tw.rotation.x = s * Math.PI / 2; tw.position.set(-6.2, 0.3, 0); g.add(tw);
    }
    const fin = mesh(new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-2.4, 3.8), new THREE.Vector2(-3.6, 3.8), new THREE.Vector2(-3.0, 0)]), { depth: 0.16, bevelEnabled: false }), mat('#c8323c'));
    fin.position.set(-5.2, 0.9, -0.08); g.add(fin);
    g.add(at(box(2.0, 0.6, 0.18, '#1a4ab0'), -7.2, 3.0, 0));
    g.scale.setScalar(scale); return g;
  }
  function skyTex(top, mid, bot, cloud = true) {
    return canvasTex(512, 512, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.6, mid); gr.addColorStop(1, bot); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      if (cloud) { x.fillStyle = 'rgba(255,255,255,0.9)'; for (let k = 0; k < 14; k++) { x.beginPath(); x.arc((k * 97) % w, 330 + (k % 4) * 30, 40 + (k % 3) * 25, 0, 7); x.fill(); } }
    });
  }

  // ---------- SKY (exterior) ----------
  function sky(kind) {
    const s = WD.makeScene(kind, { fogNear: 60, fogFar: 260 });
    const cl = WD.clouds(s, { n: 26, y: -14, z: 40, depth: 160, spread: 240, size: 14, color: kind === 'sunset' ? '#ffd0b8' : '#ffffff', ei: kind === 'sunset' ? 0.55 : 0.35, seed: 4 });
    const cl2 = WD.clouds(s, { n: 8, y: 14, z: -40, depth: 80, spread: 200, size: 10, color: kind === 'sunset' ? '#ffb090' : '#ffffff', ei: 0.4, seed: 9 });
    if (kind === 'sunset') WD.sunDisk(s, -60, 6, -160, 14, '#ffb050'); else WD.sunDisk(s, 70, 70, -160, 9, '#fff4c0');
    const pl = plane(); s.add(pl);
    const cd = card(); s.add(cd); const sp = sparkles(); s.add(sp);
    s.userData.update.push((t) => {
      cl.drift(t, -6); cl2.drift(t, -3);
      pl.position.set(0, Math.sin(t * 0.9) * 0.3, 0); pl.rotation.set(Math.sin(t * 0.7) * 0.06, 0, Math.sin(t * 0.5) * 0.03);
      cd.position.set(0, 3.0, 14); cd.rotation.set(0.1 * Math.sin(t * 1.3), 0.5 * Math.sin(t * 0.9), 0.05);
      sp.position.copy(cd.position); sp.tw(t);
    });
    return s;
  }
  S.sky = sky('day'); S.skyS = sky('sunset');

  // ---------- CABIN (first class) ----------
  function cabin(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor', { bg: '#1a1420' });
    const wallM = mat('#f2ede4', { rough: 0.6 });
    s.add(at(box(22, 0.2, 6, '#3a2a5a', { map: WD.noiseTex('#3a2a5a', 8, 3, 0.2, 2) }), 0, 0.6, 0));   // carpet
    for (const z of [-2.9, 2.9]) s.add(at(mesh(new THREE.BoxGeometry(22, 4.4, 0.2), wallM), 0, 2.8, z));
    s.add(at(mesh(new THREE.BoxGeometry(22, 0.2, 6), wallM), 0, 5.0, 0));
    s.add(at(box(22, 0.2, 6, '#e8e2d8'), 0, 5.05, 0));
    for (const z of [-2.2, 2.2]) s.add(at(box(22, 0.9, 1.2, '#e6e0d6'), 0, 4.45, z));   // overhead bins
    s.add(at(box(22, 0.08, 0.6, '#ffe8c0', { emissive: '#ffd890', ei: night ? 1.4 : 0.8 }), 0, 4.9, 0));
    s.add(at(box(0.2, 4.4, 6, '#c8323c'), 8.0, 2.8, 0));   // front bulkhead
    const sk = night ? skyTex('#040818', '#0a1840', '#14285a', false) : skyTex('#3a7ad8', '#9acdf4', '#eef6fb');
    const winM = new THREE.MeshBasicMaterial({ map: sk, toneMapped: false });
    for (let x = -9; x <= 7; x += 1.6) for (const z of [-2.79, 2.79]) {
      const w = mesh(new THREE.CircleGeometry(0.32, 24), winM, { cast: false }); w.scale.y = 1.4; at(w, x, 2.9, z, 0, z > 0 ? Math.PI : 0); s.add(w);
      const fr = mesh(new THREE.TorusGeometry(0.34, 0.05, 8, 24), mat('#d8d2c8')); fr.scale.y = 1.4; at(fr, x, 2.9, z * 0.995, 0, z > 0 ? Math.PI : 0); s.add(fr);
    }
    function seat(x, z) {
      const g = new THREE.Group(); const red = mat('#b8243a', { rough: 0.35 });
      g.add(at(mesh(new THREE.BoxGeometry(1.2, 0.45, 1.05), red), 0, 1.05, 0));
      g.add(at(mesh(new THREE.BoxGeometry(0.3, 1.9, 1.05), red), -0.6, 1.95, 0, 0, 0, -0.12));
      g.add(at(box(0.32, 0.3, 0.9, '#f4ede0'), -0.62, 2.75, 0, 0, 0, -0.12));
      for (const dz of [-0.6, 0.6]) g.add(at(box(1.2, 0.25, 0.14, '#5a2a1a'), 0, 1.45, dz));
      g.position.set(x, 0, z); s.add(g); return g;
    }
    for (const x of [-6, -3, 0, 5]) for (const z of [-1.6, 0.85, 2.05]) if (!(x === 5 && z > 0)) seat(x, z);
    // side table with champagne
    const glass = new THREE.Group(); glass.add(at(cyl(0.12, 0.04, 0.3, '#fff6d0', { transparent: true, opacity: 0.6 }), 0, 0.3, 0)); glass.add(at(cyl(0.01, 0.01, 0.25, '#e0e0e0'), 0, 0.1, 0)); glass.add(at(cyl(0.1, 0.1, 0.02, '#e0e0e0'), 0, 0, 0));
    s.add(glass);
    const tray = new THREE.Group(); tray.add(box(0.8, 0.05, 0.6, '#d8d2c8')); tray.add(at(cyl(0.22, 0.22, 0.04, '#ffffff'), 0, 0.04, 0)); tray.add(at(sph(0.1, '#e0603c'), 0.05, 0.1, 0)); tray.add(at(sph(0.08, '#3a9a4a'), -0.1, 0.09, 0.05));
    at(tray, 0.7, 1.75, 1.45); s.add(tray);
    const man = WD.person(MAN); WD.hair(man, '#5a3a24', 'none'); s.add(man.root);
    const str = WD.person(STRANGER); s.add(str.root);
    const stew = WD.person(STEW); WD.hair(stew, '#3a2010', 'pony'); s.add(stew.root);
    const pass = card(); pass.scale.setScalar(0.35); s.add(pass);
    const mask = box(0.75, 0.18, 0.12, '#1a4ab0'); man.head.add(at(mask, 0, 0.1, 0.68));
    const blanket = box(0.9, 0.12, 1.0, '#8a3ac8'); s.add(blanket);
    for (const lx of [-4, 2]) WD.pointLamp(s, lx, 4.6, 0, '#ffe2b0', night ? 16 : 8, 12, false);
    s.userData.update.push((t) => {
      const sit = (p, x, z) => { at(p.root, x, 0.72, z, 0, Math.PI / 2); };
      sit(man, 0.1, 2.05);
      const sleeping = night;
      mask.visible = sleeping; blanket.visible = sleeping; at(blanket, 0.65, 1.55, 2.05, 0, 0, 0.1);
      if (!sleeping) {
        const showCard = t > 4.2 && t < 5.8;
        man.pose({ mood: t > 11.5 ? 'laugh' : (showCard ? 'smug' : 'happy'), armR: showCard ? [110, 10, 30] : [50, 15, 90], armL: [40, 10, 60], look: showCard ? [30, 0] : (t > 9.2 && t < 11.4 ? [75, 0] : [25, 5]), talk: t > 9.4 && t < 11.0 }, t);
      } else man.pose({ mood: 'shut', armL: [30, 10, 60], armR: [30, 10, 60], look: [20, -10], lean: -10 }, t);
      man.legs.forEach((l) => (l.rotation.x = -1.4));
      const h = man.handPos(1); glass.position.set(h.x, h.y - 0.05, h.z); glass.visible = !sleeping && !(t > 4.2 && t < 5.8);
      pass.visible = t > 4.2 && t < 5.8 && !night; pass.position.set(h.x + 0.15, h.y + 0.2, h.z); pass.rotation.set(0, Math.PI / 2 - 0.35, 0.1);
      // stranger arrives at 9.3 and sits
      const u = clamp((t - 9.2) / 1.0);
      str.root.visible = !night && t > 9.0;
      if (u < 1) { at(str.root, lerp(4.0, 1.6, u), 0.6, lerp(0.0, 0.3, u), 0, -Math.PI / 2 * 0 + Math.PI); str.pose({ walk: 1, mood: 'shock', look: [60, 0] }, t); }
      else { sit(str, 0.1, 0.85); str.pose({ mood: t > 11.4 ? 'laugh' : 'shock', armL: t > 11.4 ? [150, 30, 20] : [50, 20, 70], armR: t > 11.4 ? [150, 30, 20] : [50, 20, 70], look: t > 11.4 ? [10, 0] : [-60, 0] }, t); str.legs.forEach((l) => (l.rotation.x = -1.4)); }
      stew.root.visible = !night;
      at(stew.root, 1.7, 0.7, -0.9, 0, -0.2);
      stew.pose({ mood: 'happy', armR: [80, 10, 80], armL: [80, 10, 80], look: [-20, 0] }, t);
    });
    return s;
  }
  S.cab = cabin(false); S.cabN = cabin(true);

  // ---------- LONDON (lunch) ----------
  {
    const s = WD.makeScene('day', { fogNear: 50, fogFar: 170 }); S.lon = s;
    WD.ground(s, '#9a9a96', 300, 60);
    s.add(at(box(120, 0.03, 8, '#4a4a50', { map: WD.noiseTex('#4a4a50', 30, 3, 0.15, 4) }), 0, 0.02, 0));
    for (let x = -50; x < 50; x += 3) s.add(at(box(1.4, 0.04, 0.2, '#f4f4f0'), x, 0.05, 0));
    for (const z of [-5, 5]) s.add(at(box(120, 0.25, 2, '#c8c2b8'), 0, 0.12, z));
    // terraced houses
    const cols = ['#c8603c', '#e8dcc8', '#8a4a3a', '#f0e6d0', '#b85a4a'];
    for (let k = 0; k < 14; k++) { const x = -42 + k * 6.2, h = 9 + (k % 3) * 1.5; const g = new THREE.Group(); g.position.set(x, 0, -9.5); s.add(g);
      g.add(at(box(6, h, 2.5, cols[k % 5], { map: WD.bricksTex(cols[k % 5], 3, 4) }), 0, h / 2, 0));
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.add(at(box(0.9, 1.3, 0.06, '#3a5a8a'), -1.8 + c * 1.8, 3.4 + r * 2.4, 1.27));
      g.add(at(box(1.1, 2.0, 0.06, ['#1a4ab0', '#c8323c', '#2a7a4a', '#1a1a1a'][k % 4]), 0, 1.0, 1.27));
      g.add(at(box(6.2, 0.3, 2.7, '#5a5a62'), 0, h, 0)); for (const cx of [-2, 2]) g.add(at(box(0.6, 1.0, 0.6, '#8a4a3a'), cx, h + 0.6, 0)); }
    // clock tower (generic)
    const tw = new THREE.Group(); tw.position.set(-14, 0, -38); s.add(tw);
    const stone = mat('#d8c48a', { map: WD.noiseTex('#d8c48a', 2, 8, 0.12, 6) });
    tw.add(at(mesh(new THREE.BoxGeometry(6, 30, 6), stone), 0, 15, 0));
    tw.add(at(mesh(new THREE.BoxGeometry(7, 7, 7), stone), 0, 33.5, 0));
    for (const [ry, dx, dz] of [[0, 0, 3.51], [Math.PI / 2, 3.51, 0]]) { const cf = new THREE.Group(); cf.position.set(dx, 33.5, dz); cf.rotation.y = ry; tw.add(cf); cf.add(mesh(new THREE.CircleGeometry(2.6, 48), mat('#fff8e0', { emissive: '#fff0c0', ei: 0.3 }))); cf.add(mesh(new THREE.TorusGeometry(2.6, 0.2, 8, 48), mat('#2a2a2a'))); cf.add(at(box(0.18, 1.6, 0.05, '#1a1a1a'), 0.0, 0.7, 0.05)); cf.add(at(box(0.15, 2.1, 0.05, '#1a1a1a'), 0.6, -0.4, 0.06, 0, 0, 0.6)); }
    tw.add(at(mesh(new THREE.ConeGeometry(4.6, 12, 4), mat('#3a4a5a', { metal: 0.3 })), 0, 43, 0, 0, Math.PI / 4));
    for (let k = 0; k < 8; k++) tw.add(at(box(0.5, 30, 0.5, '#c8b478'), (k % 2 ? 1 : -1) * 3.0, 15, (k < 4 ? 1 : -1) * 3.0));
    // phone box, cafe, bus
    const ph = new THREE.Group(); ph.add(at(box(1.1, 2.8, 1.1, '#d0202c', { rough: 0.3 }), 0, 1.4, 0)); ph.add(at(box(1.2, 0.3, 1.2, '#d0202c'), 0, 2.95, 0)); for (let k = 0; k < 6; k++) ph.add(at(box(0.25, 0.35, 0.04, '#cfe8ff', { emissive: '#cfe8ff', ei: 0.3 }), -0.3 + (k % 3) * 0.3, 1.4 + Math.floor(k / 3) * 0.45, 0.56)); at(ph, 7.5, 0.25, -5.6); s.add(ph);
    const umb = new THREE.Group(); umb.add(at(cyl(0.05, 0.05, 3.2, '#ffffff'), 0, 1.6, 0)); for (let k = 0; k < 8; k++) { const w = mesh(new THREE.ConeGeometry(2.0, 0.8, 3, 1, true, k * Math.PI / 4, Math.PI / 4), mat(k % 2 ? '#ffffff' : '#2a6ad0', { extra: { side: THREE.DoubleSide } })); w.position.y = 3.2; umb.add(w); } at(umb, 2.4, 0.25, -5.8); s.add(umb);
    s.add(at(cyl(0.7, 0.7, 0.08, '#ffffff'), 2.4, 1.45, -5.8)); s.add(at(cyl(0.08, 0.08, 1.2, '#2a2a2a'), 2.4, 0.85, -5.8));
    const tea = new THREE.Group(); tea.add(at(cyl(0.13, 0.11, 0.2, '#ffffff'), 0, 0.1, 0)); tea.add(at(cyl(0.11, 0.11, 0.02, '#8a5a2a'), 0, 0.19, 0)); tea.add(at(cyl(0.2, 0.2, 0.02, '#ffffff'), 0, 0, 0)); at(tea, 2.0, 1.5, -5.6); s.add(tea);
    const sand = new THREE.Group(); sand.add(at(cyl(0.3, 0.3, 0.02, '#ffffff'), 0, 0, 0)); sand.add(at(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 3), mat('#f0d8a0')), 0, 0.08, 0, 0, 0.3)); sand.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 3), mat('#6aba4a')), 0, 0.08, 0, 0, 0.3)); at(sand, 2.75, 1.5, -5.5); s.add(sand);
    const man = WD.person(MAN); WD.hair(man, '#5a3a24', 'none'); at(man.root, 2.4, 0.25 + 0.4, -6.6, 0, 0.1); s.add(man.root);
    s.add(at(box(0.9, 0.12, 0.8, '#2a2a2a'), 2.4, 1.0, -6.8)); s.add(at(box(0.9, 1.0, 0.1, '#2a2a2a'), 2.4, 1.5, -7.2));
    const bus = new THREE.Group(); s.add(bus);
    bus.add(at(box(9, 4.2, 2.6, '#d0202c', { rough: 0.35 }), 0, 2.7, 0)); bus.add(at(box(9.05, 0.15, 2.65, '#f4e8c8'), 0, 2.75, 0));
    for (const y of [2.0, 3.8]) for (let x = -3.8; x <= 3.8; x += 1.3) for (const z of [-1.31, 1.31]) bus.add(at(box(1.0, 0.8, 0.04, '#cfe4f4', { emissive: '#9ac0e0', ei: 0.3 }), x, y, z));
    for (const x of [-3, 3]) for (const z of [-1.2, 1.2]) bus.add(at(cyl(0.55, 0.55, 0.35, '#1a1a1a'), x, 0.55, z, Math.PI / 2));
    s.add(at(cyl(0.05, 0.05, 1.4, '#2a2a2a'), -2, 0.9, 5.3));
    WD.clouds(s, { n: 10, y: 45, z: -60, spread: 220, size: 9 });
    for (const tx of [-24, 18, 30]) { const tr = WD.tree(5, '#3f8a3f'); at(tr, tx, 0.25, 5.5); s.add(tr); }
    s.userData.update.push((t) => {
      const eat = Math.sin(t * 4) > 0;
      man.pose({ mood: eat ? 'happy' : 'laugh', armR: [lerp(40, 110, eat ? 1 : 0), 10, lerp(80, 130, eat ? 1 : 0)], armL: [40, 10, 70], look: [0, -5] }, t);
      man.legs.forEach((l) => (l.rotation.x = -1.4));
      bus.position.set(-60 + (t - 5.75) * 20, 0, -1.8);
    });
  }

  // ---------- TERMINAL ----------
  function terminal(night) {
    const s = WD.makeScene(night ? 'night' : 'day', { fogNear: 60, fogFar: 200 });
    s.add(at(box(60, 0.1, 30, night ? '#9aa0b0' : '#dfe3ea', { rough: 0.18, metal: 0.1 }), 0, 0, 2));
    for (let x = -28; x < 30; x += 2) s.add(at(box(0.04, 0.11, 30, '#b8bcc8'), x, 0.01, 2));
    // glass wall at z -10
    for (let x = -28; x <= 28; x += 4) s.add(at(box(0.25, 12, 0.25, '#6a7080', { metal: 0.5 }), x, 6, -10));
    for (const y of [0.1, 4, 8, 12]) s.add(at(box(60, 0.25, 0.25, '#6a7080', { metal: 0.5 }), 0, y, -10));
    s.add(at(mesh(new THREE.PlaneGeometry(60, 12), mat('#bfe0f4', { transparent: true, opacity: 0.12 }), { cast: false }), 0, 6, -10));
    s.add(at(box(60, 0.4, 30, '#e8ebf0'), 0, 12.2, 2));
    for (let x = -24; x <= 24; x += 8) s.add(at(box(4, 0.08, 0.5, '#ffffff', { emissive: '#ffffff', ei: night ? 2 : 1 }), x, 11.95, 2));
    // apron + parked planes outside
    s.add(at(box(300, 0.05, 200, '#5a5e66'), 0, -0.05, -110));
    for (const [x, z, ry] of [[-14, -28, 0.4], [10, -30, -0.3], [34, -60, 0.2]]) { const p = plane(1); p.position.set(x, 2.2, z); p.rotation.y = ry; s.add(p); }
    const tk = plane(1); s.add(tk);  // taking off
    if (!night) { WD.clouds(s, { n: 10, y: 40, z: -80, spread: 260, size: 10 }); WD.sunDisk(s, 60, 50, -170, 8, '#fff4c0'); }
    else { WD.stars(s, 200, 140); for (let k = 0; k < 20; k++) s.add(at(sph(0.25, k % 2 ? '#2a8aff' : '#ffd040', { emissive: k % 2 ? '#2a8aff' : '#ffd040', ei: 4, seg: 8 }), -40 + k * 4.2, 0.3, -18)); }
    // departure board
    const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 768; const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
    let lastB = '';
    const drawBoard = (flights, year) => {
      const key = flights + '|' + year; if (key === lastB) return; lastB = key;
      const x = bc.getContext('2d'); x.fillStyle = '#0c1020'; x.fillRect(0, 0, 1024, 768);
      x.fillStyle = '#ffcc30'; x.font = 'bold 60px DejaVu Sans Mono'; x.fillText('DEPARTURES', 40, 80);
      x.fillStyle = '#ffffff'; x.font = 'bold 36px DejaVu Sans Mono'; x.fillText(year, 800, 80);
      const rows = [['LONDON', '08:15', 'ON TIME'], ['PARIS', '09:40', 'BOARDING'], ['TOKYO', '11:05', 'ON TIME'], ['NEW YORK', '12:30', 'ON TIME'], ['DALLAS', '13:10', 'DELAYED']];
      rows.forEach((r, i) => { x.fillStyle = '#e8f0ff'; x.font = 'bold 44px DejaVu Sans Mono'; x.fillText(r[0], 40, 170 + i * 70); x.fillText(r[1], 470, 170 + i * 70); x.fillStyle = r[2] === 'DELAYED' ? '#ff5a5a' : '#5aff8a'; x.fillText(r[2], 680, 170 + i * 70); });
      x.fillStyle = '#ffcc30'; x.fillRect(30, 540, 964, 6);
      x.fillStyle = '#ffcc30'; x.font = 'bold 48px DejaVu Sans Mono'; x.fillText('HIS FLIGHTS:', 40, 640);
      x.fillStyle = '#ffffff'; x.font = 'bold 96px DejaVu Sans Mono'; x.fillText(flights, 470, 660);
      btex.needsUpdate = true;
    };
    drawBoard('0', '1987');
    const board = new THREE.Group(); board.position.set(-4, 6.2, -7); s.add(board);
    board.add(box(6.6, 5.0, 0.3, '#1a1a22')); board.add(at(mesh(new THREE.PlaneGeometry(6.2, 4.65), new THREE.MeshBasicMaterial({ map: btex, toneMapped: false }), { cast: false }), 0, 0, 0.16));
    for (const x of [-2.8, 2.8]) board.add(at(cyl(0.04, 0.04, 3, '#6a7080'), x, 4, 0));
    // check-in counter
    const ctr = new THREE.Group(); ctr.position.set(4.5, 0, -3.5); s.add(ctr);
    ctr.add(at(box(5, 1.5, 1.2, '#1a3a7a'), 0, 0.75, 0)); ctr.add(at(box(5.2, 0.12, 1.4, '#f4f4f4'), 0, 1.56, 0));
    const lg = WD.textPlane('FIRST CLASS ✈', 4.0, 0.7, { bg: '#c8323c', fg: '#ffffff', font: 'bold 80px DejaVu Sans', border: null, w: 900, h: 160 }); at(lg, 0, 4.2, -1.0); ctr.add(lg);
    // seats + plants
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const sx = -9 + k * 1.1, sz = 3.5 + r * 2.2; s.add(at(box(0.95, 0.15, 0.9, '#2a6ad0'), sx, 1.0, sz)); s.add(at(box(0.95, 0.9, 0.12, '#2a6ad0'), sx, 1.5, sz + 0.45)); }
    for (const px of [-12, 11]) { const p = new THREE.Group(); p.add(at(cyl(0.5, 0.4, 0.9, '#e8e0d0'), 0, 0.45, 0)); for (let k = 0; k < 6; k++) p.add(at(sph(0.5, '#3a9a4a'), Math.cos(k) * 0.35, 1.3 + (k % 3) * 0.35, Math.sin(k) * 0.35)); at(p, px, 0, -6); s.add(p); }
    const man = WD.person(MAN); WD.hair(man, '#5a3a24', 'none'); s.add(man.root);
    const sc = suitcase(); s.add(sc);
    const agent = WD.person(AGENT); WD.hair(agent, '#3a2010', 'bob'); at(agent.root, 5.6, 0, -4.5); s.add(agent.root);
    const brief = new THREE.Group(); brief.add(box(1.0, 0.7, 0.2, '#2a1a10')); const money = new THREE.Group(); for (let k = 0; k < 12; k++) money.add(at(box(0.3, 0.06, 0.14, '#3a9a4a'), -0.32 + (k % 4) * 0.21, 0.38, -0.05 + Math.floor(k / 4) * 0.0 + (k % 3) * 0.02)); brief.add(money); s.add(brief);
    const c1 = card(); c1.scale.setScalar(0.45); s.add(c1); const c2 = card(); c2.scale.setScalar(0.45); s.add(c2);
    const sp = sparkles(10, 0.8); s.add(sp);
    // investigators (night)
    const inv = [WD.person(INV), WD.person({ ...INV, coat: '#8a7a5a', mustache: null })]; inv.forEach((p) => s.add(p.root));
    const news = WD.textPlane(['DAILY NEWS', '▬▬▬ ▬▬'], 1.2, 0.9, { bg: '#f4f0e6', fg: '#1a1a1a', font: 'bold 60px DejaVu Serif', border: '#1a1a1a', w: 400, h: 300 }); s.add(news);
    const mag = new THREE.Group(); mag.add(mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 24), mat('#c8a040', { metal: 0.6 }))); mag.add(mesh(new THREE.CircleGeometry(0.2, 24), mat('#cfe8ff', { transparent: true, opacity: 0.4 }))); mag.add(at(cyl(0.04, 0.04, 0.4, '#3a2a1a'), 0, -0.4, 0)); s.add(mag);
    const ex = WD.person(EXEC); WD.hair(ex, '#d8d8d8', 'none'); s.add(ex.root);
    const rc = card(true); rc.scale.setScalar(0.45); s.add(rc);
    if (night) for (const lx of [-8, 0, 8]) WD.pointLamp(s, lx, 10, 2, '#fff0d0', 40, 24, false);
    s.userData.update.push((t) => {
      // flight counter (13.5-16.6) else year
      const fl = Math.round(10000 * ease(t, 13.6, 2.0));
      drawBoard(fl.toLocaleString('en-US'), night ? (t > 53 ? '2008' : '2007') : (t < 20 ? '1987' : '1987'));
      // take-off plane
      const tu = (t - 7.6) % 9; tk.position.set(-40 + tu * 12, 2.2 + Math.max(0, tu - 2) * 3.5, -45); tk.rotation.set(0, 0, Math.min(0.25, Math.max(0, tu - 2) * 0.12));
      if (!night) {
        // 13.5-16.6: man walks with suitcase; 29.1-33.9: buys passes at counter
        const buying = t > 28.9;
        if (!buying) { const u = clamp((t - 15.0) / 1.6); at(man.root, lerp(-6, 2, u), 0, 1.0, 0, Math.PI / 2); man.pose({ walk: 1, mood: 'happy', armR: [10, 15, 10], look: [-30, 0] }, t); const h = man.handPos(1); sc.position.set(h.x, 0, h.z + 0.35); sc.visible = true; }
        else { at(man.root, 4.2, 0, -1.9, 0, Math.PI); sc.visible = false;
          const two = t > 31.2;
          man.pose({ mood: two ? 'laugh' : 'smug', armR: t < 30.5 ? [80, 10, 40] : [140, 20, 20], armL: two ? [140, 20, 20] : [20, 10, 40], look: [0, 0] }, t); }
        const hb = man.handPos(1); brief.position.set(hb.x, hb.y + 0.1, hb.z - 0.4); brief.visible = buying && t < 30.4; brief.rotation.x = -0.4;
        const hr = man.handPos(1), hl = man.handPos(0);
        c1.visible = buying && t > 30.4; c1.position.set(hr.x, hr.y + 0.3, hr.z + 0.1); c1.rotation.set(0, Math.PI, 0.1);
        c2.visible = buying && t > 31.2; c2.position.set(hl.x, hl.y + 0.3, hl.z + 0.1); c2.rotation.set(0, Math.PI, -0.1);
        sp.visible = c1.visible; sp.position.set(4.2, 3.8, -1.5); sp.tw(t);
        agent.pose({ mood: 'happy', armR: t > 30.0 && t < 30.6 ? [90, 0, 10] : [40, 10, 60], armL: [40, 10, 60], talk: t > 29.2 && t < 30.4 }, t);
        inv.forEach((p) => (p.root.visible = false)); news.visible = mag.visible = ex.root.visible = rc.visible = false;
      } else {
        // man at gate with his card; investigators watching; exec revokes
        at(man.root, 2.4, 0, 1.0, 0, -0.3); sc.visible = true; sc.position.set(3.2, 0, 1.4);
        const taken = t > 55.1;
        man.pose({ mood: t > 57.0 ? 'shock' : (t > 54.8 ? 'sad' : 'happy'), armR: taken ? [40, 30, 30] : [90, 10, 40], armL: [10, 10, 10], look: t > 57.0 ? [15, 3] : (t > 53.9 ? [-50, 0] : [0, 0]) }, t);
        const hr = man.handPos(1); c1.visible = !taken; c1.position.set(hr.x, hr.y + 0.3, hr.z + 0.1); c1.rotation.set(0, -0.3, 0.1);
        c2.visible = false; sp.visible = !taken; sp.position.copy(c1.position); sp.tw(t);
        brief.visible = false; agent.root.visible = false;
        inv.forEach((p, i) => { p.root.visible = t < 53.0; at(p.root, -6.5 + i * 1.6, 0, 3.0 - i * 0.6, 0, 0.9); p.pose({ mood: 'smug', armL: [100, 10, 100], armR: [100, 10, 100], look: [-10, 0], lean: 5 }, t + i); });
        const h0 = inv[0].handPos(0).add(inv[0].handPos(1)).multiplyScalar(0.5); news.position.set(h0.x + 0.1, h0.y + 0.25, h0.z + 0.25); news.rotation.y = 0.9; news.visible = inv[0].root.visible;
        const h1 = inv[1].handPos(1); mag.position.set(h1.x + 0.1, h1.y + 0.35, h1.z + 0.15); mag.rotation.y = 0.9; mag.visible = inv[1].root.visible;
        const eu = clamp((t - 53.0) / 1.6); ex.root.visible = t > 53.0;
        at(ex.root, lerp(-3, 0.9, eu), 0, lerp(2.5, 1.2, eu), 0, Math.PI / 2 - 0.2);
        ex.pose({ walk: eu < 1 ? 1 : 0, mood: 'angry', armR: taken ? [155, 10, 10] : [20, 10, 20], armL: [10, 10, 10], talk: t > 54.8 && t < 56.2 }, t);
        const he = ex.handPos(1); rc.visible = taken; rc.position.set(he.x, he.y + 0.55, he.z + 0.2); rc.rotation.set(0, 0.1, -0.1);
        if (t > 56.2 && t < 57.3) { rc.position.set(1.3, 3.0, 2.4); rc.rotation.set(0, 0, -0.12 + 0.03 * Math.sin(t * 9)); }
        rc.userData.stamp.visible = t > 56.3; rc.userData.stamp.scale.setScalar(1 + 0.5 * Math.max(0, 1 - (t - 56.3) * 5));
      }
    });
    return s;
  }
  S.term = terminal(false); S.termN = terminal(true);

  // ---------- BOARDROOM ----------
  function boardroom(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor');
    WD.room(s, { w: 16, d: 12, h: 6.5, wall: night ? '#2a3a5a' : '#5a3a6a', motif: '#d8c8f0', floor: '#7a4a2a', wains: '#3a2418', kind: 'stripe' });
    const sky = canvasTex(1024, 512, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, 0, h);
      if (night) { gr.addColorStop(0, '#04081c'); gr.addColorStop(1, '#1a2a5a'); } else { gr.addColorStop(0, '#5a3aa0'); gr.addColorStop(0.6, '#f07a70'); gr.addColorStop(1, '#ffc070'); }
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      if (!night) { x.fillStyle = '#ffe0a0'; x.beginPath(); x.arc(760, 380, 70, 0, 7); x.fill(); }
      for (let k = 0; k < 22; k++) { const bw = 30 + (k * 37) % 50, bh = 120 + (k * 71) % 260, bx = k * 48; x.fillStyle = night ? '#0a0e1c' : '#3a2a4a'; x.fillRect(bx, h - bh, bw, bh);
        for (let wy = h - bh + 12; wy < h - 10; wy += 22) for (let wx = bx + 6; wx < bx + bw - 6; wx += 12) if (((wx * 7 + wy * 3) % 5) < (night ? 3 : 1)) { x.fillStyle = '#ffd27a'; x.fillRect(wx, wy, 6, 10); } }
    });
    s.add(at(mesh(new THREE.PlaneGeometry(9, 4.2), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }), { cast: false }), -1.5, 3.6, -5.93));
    for (const x of [-6, -3, 0, 3]) s.add(at(box(0.15, 4.4, 0.12, '#2a2a30'), x, 3.6, -5.9));
    s.add(at(box(9.2, 0.15, 0.14, '#2a2a30'), -1.5, 5.75, -5.9)); s.add(at(box(9.2, 0.15, 0.14, '#2a2a30'), -1.5, 1.45, -5.9));
    // long table
    s.add(at(box(7, 0.18, 2.6, '#5a2a14', { rough: 0.25, map: WD.planksTex('#5a2a14', 3, 1, 7) }), -0.5, 1.45, -1.2));
    for (const [x, z] of [[-3.6, -2.2], [2.6, -2.2], [-3.6, -0.2], [2.6, -0.2]]) s.add(at(box(0.2, 1.4, 0.2, '#3a1a0a'), x, 0.7, z));
    // easel poster (lifetime pass ad)
    const ad = canvasTex(640, 900, (x, w, h) => {
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(1, '#3a1a5a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffd040'; x.textAlign = 'center'; x.font = 'bold 74px DejaVu Serif'; x.fillText('LIFETIME', w / 2, 120); x.fillText('PASS', w / 2, 200);
      x.fillStyle = '#ffffff'; x.font = 'bold 46px DejaVu Sans'; x.fillText('FIRST CLASS', w / 2, 300); x.fillText('UNLIMITED', w / 2, 360); x.fillText('FOREVER', w / 2, 420);
      x.fillStyle = '#ffd040'; x.font = 'bold 190px DejaVu Sans'; x.fillText('∞', w / 2, 610);
      x.fillStyle = '#5aff8a'; x.font = 'bold 92px DejaVu Sans'; x.fillText('$250,000', w / 2, 780);
      x.strokeStyle = '#ffd040'; x.lineWidth = 14; x.strokeRect(10, 10, w - 20, h - 20);
    });
    const easel = new THREE.Group(); easel.position.set(4.6, 0, -3.2); easel.rotation.y = -0.35; s.add(easel);
    for (const x of [-0.9, 0.9]) easel.add(at(box(0.1, 4.2, 0.1, '#6a4020'), x, 2.1, 0, 0.08));
    const poster = mesh(new THREE.PlaneGeometry(2.4, 3.4), mat('#ffffff', { map: ad, emissive: '#ffffff', ei: 0.05 })); at(poster, 0, 2.9, 0.12, 0.08); easel.add(poster);
    const cloth = box(2.6, 3.6, 0.05, '#c8323c'); at(cloth, 0, 2.9, 0.2, 0.08); easel.add(cloth);
    // charts
    const mkChart = (title, vals, col, extra) => canvasTex(640, 640, (x, w, h) => {
      x.fillStyle = '#fdfaf0'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a2a'; x.textAlign = 'center'; x.font = 'bold 48px DejaVu Sans'; x.fillText(title, w / 2, 70);
      x.strokeStyle = col; x.lineWidth = 16; x.beginPath(); vals.forEach((v, i) => { const px = 60 + i * (520 / (vals.length - 1)), py = 580 - v * 4.4; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      if (extra) { x.fillStyle = col; x.font = 'bold 64px DejaVu Sans'; x.fillText(extra, w / 2, 180); }
      x.strokeStyle = '#1a1a2a'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
    });
    const chart = mesh(new THREE.PlaneGeometry(2.4, 2.4), mat('#ffffff', { map: night ? mkChart('COST OF HIS PASS', [5, 12, 25, 40, 60, 80, 100, 118], '#e0203c', '$1,000,000+/yr') : mkChart('CASH', [100, 90, 70, 60, 40, 22, 10], '#e0203c', '1981 ↓') }));
    at(chart, -6.0, 3.5, -2.0, 0, Math.PI / 2); s.add(chart);
    // money bag + stacks (day), tickets pile + clock (night)
    const bag = new THREE.Group(); bag.add(at(sph(0.6, '#c8a878'), 0, 0.55, 0, 0, 0, 0, [1, 0.9, 1])); bag.add(at(cyl(0.2, 0.3, 0.3, '#b89868'), 0, 1.1, 0)); const bl = WD.textPlane('$', 0.5, 0.5, { bg: '#c8a878', fg: '#2a7a3a', font: 'bold 200px DejaVu Sans', border: null, w: 256, h: 256 }); at(bl, 0, 0.6, 0.6); bag.add(bl); s.add(bag);
    const stacks = new THREE.Group(); for (let k = 0; k < 25; k++) stacks.add(at(box(0.6, 0.12, 0.28, '#3a9a4a', { map: WD.noiseTex('#3a9a4a', 1, 1, 0.3, k) }), (k % 5) * 0.65 - 1.3, 0.06 + Math.floor(k / 5) * 0.13, 0)); at(stacks, -0.5, 1.55, -1.0); s.add(stacks);
    const tag = WD.textPlane('$250,000', 1.6, 0.5, { bg: '#ffffff', fg: '#2a7a3a', font: 'bold 90px DejaVu Sans', border: '#2a7a3a', w: 512, h: 160 }); at(tag, -0.5, 2.6, -0.6); s.add(tag);
    const tickets = []; for (let k = 0; k < 60; k++) { const tk = box(0.7, 0.03, 0.32, k % 2 ? '#f4f0e6' : '#ffe8a8'); at(tk, -0.5 + Math.sin(k * 1.7) * 0.4, 1.56 + k * 0.045, -1.0 + Math.cos(k * 1.3) * 0.15, 0, k * 0.37, 0); s.add(tk); tickets.push(tk); }
    const tlab = WD.textPlane(['TICKETS', 'EVERY YEAR'], 1.4, 0.6, { bg: '#ffffff', fg: '#e0203c', font: 'bold 60px DejaVu Sans', border: '#e0203c', w: 480, h: 210 }); s.add(tlab);
    const clk = new THREE.Group(); clk.position.set(3.6, 4.6, -5.9); s.add(clk);
    clk.add(mesh(new THREE.CircleGeometry(0.8, 40), mat('#fffaf0'))); clk.add(mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 40), mat('#c8a040', { metal: 0.6 })));
    const hh = box(0.08, 0.45, 0.02, '#1a1a1a'); hh.geometry.translate(0, 0.2, 0); hh.position.z = 0.03; clk.add(hh);
    const mh = box(0.05, 0.65, 0.02, '#1a1a1a'); mh.geometry.translate(0, 0.3, 0); mh.position.z = 0.04; clk.add(mh);
    const cal = WD.textPlane(night ? ['∞', 'YEARS'] : ['1981', 'JAN'], 1.0, 1.2, { bg: '#ffffff', fg: '#c8323c', font: 'bold 120px DejaVu Sans', border: '#1a1a1a', w: 300, h: 360 }); at(cal, 6.2, 3.6, -5.92); s.add(cal);
    for (const lx of [-3, 2]) WD.pointLamp(s, lx, 5.3, -1, '#ffe0b0', night ? 26 : 9, 16);
    const ex = [WD.person(EXEC), WD.person(EXEC2), WD.person(EXEC3)]; ex.forEach((p, i) => { WD.hair(p, ['#d8d8d8', '#2a1a10', '#5a3a24'][i], 'none'); s.add(p.root); });
    s.userData.update.push((t) => {
      at(ex[0].root, -0.6, 0, -3.1); at(ex[1].root, -2.9, 0, 0.2, 0, 2.6); at(ex[2].root, 2.0, 0, 0.3, 0, -2.6);
      const reveal = !night && t > 21.0;
      cloth.position.y = reveal ? 2.9 + ease(t, 21.0, 0.6) * 4.5 : 2.9; cloth.visible = !night && cloth.position.y < 7;
      poster.visible = !night;
      bag.visible = !night && t > 33.8; at(bag, 1.2, 1.55, -1.0);
      stacks.visible = tag.visible = !night && t > 33.8;
      tickets.forEach((tk, k) => (tk.visible = night && t > 46.4 + k * 0.035));
      tlab.visible = night && t > 47.5; tlab.position.set(-0.5, 1.75 + 60 * 0.045 * clamp((t - 46.4) / 2.1) + 0.5, -0.7);
      const spin = night ? (t - 44.7) * 8 : t * 0.1; hh.rotation.z = -spin * 0.08; mh.rotation.z = -spin;
      if (!night) {
        const worried = t < 21.0, happy = t > 33.8;
        ex[0].pose({ mood: worried ? 'sad' : (happy ? 'laugh' : 'smug'), armR: t > 20.8 && t < 23 ? [120, 30, 10] : (happy ? [160, 30, 10] : [30, 10, 60]), armL: happy ? [160, 30, 10] : [30, 10, 60], talk: (t > 21.2 && t < 23.4) || (t > 24.2 && t < 28.2), look: t > 21 && t < 29 ? [-30, 0] : [0, 0] }, t);
        ex[1].pose({ mood: worried ? 'shock' : (happy ? 'laugh' : 'happy'), armL: happy ? [150, 40, 20] : [60, 20, 90], armR: happy ? [150, 40, 20] : [10, 10, 10], look: [20, 0] }, t + 1);
        ex[2].pose({ mood: worried ? 'sad' : (happy ? 'laugh' : 'happy'), armL: happy ? [150, 40, 20] : [10, 10, 10], armR: happy ? [150, 40, 20] : [60, 20, 90], look: [-20, 0] }, t + 2);
      } else {
        ex[0].pose({ mood: t > 50 ? 'angry' : 'shock', armL: [140, 40, 30], armR: [140, 40, 30], talk: t > 43.0 && t < 44.5, look: [0, 5] }, t);
        ex[1].pose({ mood: 'shock', armL: [100, 60, 120], armR: [100, 60, 120], look: [20, 0] }, t + 1);
        ex[2].pose({ mood: 'sad', armL: [60, 20, 90], armR: [10, 10, 10], look: [-20, 0] }, t + 2);
      }
    });
    return s;
  }
  S.bd = boardroom(false); S.bdN = boardroom(true);
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// sky: plane at origin, card at (0,3,14). cabin: man seated at (0.1,*,2.05) facing +x, stranger (0.1,*,0.85).
export const SHOTS = [
  { s: 'sky', t: 0.0, from: P([0.4, 3.3, 17.4], [0, 3.0, 14], 34), to: P([0.2, 3.2, 16.6], [0, 3.0, 14], 32) },
  { s: 'cab', t: 0.95, from: P([5.8, 3.9, -0.4], [0.2, 2.5, 1.4], 46), to: P([5.2, 3.7, -0.2], [0.2, 2.5, 1.4], 44) },
  { s: 'sky', t: 2.35, from: P([18, 4, 26], [0, 0, 0], 44), to: P([6, 2, 24], [-2, 0, 0], 42) },
  { s: 'cab', t: 4.2, from: P([3.6, 3.1, 0.6], [0.3, 2.8, 1.9], 38), to: P([3.3, 3.1, 0.7], [0.3, 2.8, 1.9], 36) },
  { s: 'lon', t: 5.75, from: P([-2, 30, 18], [-14, 32, -38], 44), to: P([4, 3.6, 4.5], [2.4, 2.4, -5.8], 44) },
  { s: 'lon', t: 7.5, from: P([3.6, 3.0, 1.4], [2.4, 2.5, -6.0], 36), to: P([3.4, 3.0, 0.6], [2.4, 2.5, -6.0], 34) },
  { s: 'cab', t: 9.2, from: P([5.8, 3.9, -0.9], [0.4, 2.4, 1.3], 46), to: P([5.3, 3.8, -0.7], [0.4, 2.4, 1.3], 44) },
  { s: 'cab', t: 11.4, from: P([3.8, 3.2, -0.4], [0.3, 2.7, 1.3], 40), to: P([3.5, 3.2, -0.3], [0.3, 2.7, 1.3], 38) },
  { s: 'term', t: 13.5, from: P([-4, 6.0, 1.0], [-4, 6.0, -7], 44), to: P([-4, 6.0, 0.0], [-4, 5.8, -7], 42) },
  { s: 'term', t: 15.3, from: P([4, 3.6, 10], [0, 2.4, 0], 44), to: P([2, 3.4, 9], [1, 2.4, 0], 42) },
  // You see: 1981 boardroom (sunset)
  { s: 'bd', t: 16.6, from: P([0.5, 4.0, 9], [-0.5, 2.6, -2], 44), to: P([0.4, 3.6, 7.5], [-0.5, 2.6, -2], 42) },
  { s: 'bd', t: 19.2, from: P([-3.4, 3.6, -2.0], [-6.0, 3.5, -2.0], 46), to: P([-3.8, 3.6, -2.0], [-6.0, 3.5, -2.0], 44) },
  { s: 'bd', t: 20.9, from: P([1.0, 3.6, 5], [4.0, 2.9, -3.0], 42), to: P([1.6, 3.5, 4], [4.2, 2.9, -3.0], 40) },
  { s: 'bd', t: 22.7, from: P([3.4, 3.9, 1.0], [4.5, 3.7, -3.1], 40), to: P([3.6, 3.8, 0.4], [4.5, 3.6, -3.1], 38) },
  { s: 'bd', t: 24.2, from: P([3.6, 2.6, 0.6], [4.5, 2.3, -3.1], 38), to: P([3.7, 2.5, 0.2], [4.5, 2.2, -3.1], 36) },
  { s: 'sky', t: 27.6, from: P([-0.6, 3.5, 18], [0, 3.0, 14], 36), to: P([0, 3.2, 16.8], [0, 3.0, 14], 34) },
  // he buys one, then a second
  { s: 'term', t: 29.0, from: P([9.0, 3.5, 0.8], [4.6, 2.6, -2.8], 42), to: P([8.4, 3.4, 0.4], [4.6, 2.6, -2.8], 40) },
  { s: 'term', t: 31.1, from: P([4.6, 4.3, -7.2], [4.2, 3.4, -1.8], 36), to: P([4.5, 4.2, -6.8], [4.2, 3.5, -1.8], 34) },
  // great deal for the airline
  { s: 'bd', t: 33.8, from: P([0.6, 4.2, 8], [-0.3, 2.4, -1.5], 44), to: P([0.4, 3.8, 6.6], [-0.3, 2.4, -1.5], 42) },
  { s: 'bd', t: 36.5, from: P([0.5, 3.4, 2.6], [-0.3, 2.0, -1.0], 38), to: P([0.3, 3.2, 2.0], [-0.3, 2.0, -1.0], 36) },
  // never stopped flying
  { s: 'skyS', t: 38.9, from: P([-30, 8, 24], [0, 0, 0], 44), to: P([-14, 4, 26], [0, 0, 0], 42) },
  { s: 'cabN', t: 40.3, from: P([3.6, 3.4, 0.4], [0.2, 2.6, 2.0], 40), to: P([3.0, 3.2, 0.6], [0.2, 2.6, 2.0], 38) },
  // You see: forever is long (night)
  { s: 'bdN', t: 42.8, from: P([0.5, 4.0, 9], [-0.5, 2.6, -2], 44), to: P([0.4, 3.6, 7.5], [-0.5, 2.6, -2], 42) },
  { s: 'bdN', t: 44.7, from: P([3.4, 4.6, -1.5], [3.6, 4.6, -5.9], 42), to: P([3.5, 4.6, -2.3], [3.6, 4.6, -5.9], 40) },
  { s: 'bdN', t: 46.4, from: P([1.8, 3.6, 4.2], [-0.5, 2.6, -1.0], 40), to: P([1.6, 4.2, 3.6], [-0.5, 3.6, -1.0], 40) },
  { s: 'bdN', t: 48.8, from: P([-3.2, 3.6, -0.6], [-6.0, 3.5, -2.0], 44), to: P([-3.6, 3.6, -0.8], [-6.0, 3.5, -2.0], 42) },
  // investigators
  { s: 'termN', t: 50.2, from: P([-1, 3.8, 10], [-3, 2.4, 2], 44), to: P([-2, 3.6, 8.6], [-4, 2.4, 2], 42) },
  { s: 'termN', t: 51.8, from: P([-2.0, 3.4, 8.2], [-5.6, 2.6, 2.4], 38), to: P([-2.3, 3.4, 7.6], [-5.6, 2.6, 2.4], 36) },
  // 2008: the pass is taken away
  { s: 'termN', t: 53.0, from: P([-4, 6.0, 1.0], [-4, 6.0, -7], 44), to: P([1.5, 3.6, 8.5], [1.6, 2.6, 1.0], 42) },
  { s: 'termN', t: 54.8, from: P([6.4, 3.4, 4.8], [1.6, 2.8, 1.1], 40), to: P([5.8, 3.3, 4.3], [1.6, 2.8, 1.1], 38) },
  { s: 'termN', t: 56.2, from: P([1.4, 3.15, 4.8], [1.3, 3.0, 2.4], 38), to: P([1.35, 3.1, 4.5], [1.3, 3.0, 2.4], 36) },
  { s: 'termN', t: 57.3, from: P([3.4, 3.2, 5.2], [2.4, 2.9, 1.0], 34), to: P([3.2, 3.1, 4.5], [2.4, 2.9, 1.0], 32) },
];
