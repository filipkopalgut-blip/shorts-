// v24 London Bridge -> Lake Havasu City. world v3 (physical sky, IBL, textured bump-mapped materials, root-motion walks)
export const DUR = 57.7;
export const V3 = true;
export const FX = { ao: 0.9, aoRadius: 0.8, bloom: 0.22, bloomThresh: 0.92, dof: true, aperture: 0.0016, maxblur: 0.006 };

const MAC = { coat: '#e8d8b0', pants: '#6a5a44', buttons: '#c8a050', tie: '#c8323c', eye: '#3a5a8a', browColor: '#8a7a6a', skin: '#f6d6b8', glasses: true };
const WORK = { coat: '#ff8a20', pants: '#3a4a6a', buttons: null, hat: 'hardhat', hatColor: '#ffd23f', eye: '#3a2a1a', skin: '#eac4a0' };
const LORD = { coat: '#2a2a3a', pants: '#2a2a34', buttons: '#e0c060', hat: 'tophat', hatColor: '#1a1a22', eye: '#4a6a3a', skin: '#fde6d4', mustache: '#e8e0d8', browColor: '#c8c0b8' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, smooth, lerp, pop } = WD;
  const S = {};
  const STONE = '#bca27c';
  const stoneM = WD.blocksMat(STONE, 0.25, 0.25, { seed: 3, rows: 8, cols: 4 });
  const copingM = WD.blocksMat('#cdb894', 0.5, 0.5, { seed: 4, rows: 2, cols: 4 });
  const roadM = WD.gravelMat('#5a5a60', 3, 3, { seed: 8, n: 9000, big: 0.4, cols: ['#4a4a50', '#5a5a62', '#3a3a40', '#6a6a70'] });
  // ---------- the bridge: 5 granite arches, deck, balustrade, lamps ----------
  const BL = 44, BH = 5.2, BD = 6;   // length, deck height, width
  function bridge(s, { lamps = true } = {}) {
    const g = new THREE.Group(); s.add(g);
    const sh = new THREE.Shape(); sh.moveTo(-BL / 2, -2); sh.lineTo(BL / 2, -2); sh.lineTo(BL / 2, BH); sh.lineTo(-BL / 2, BH); sh.closePath();
    const spans = [6.4, 7.4, 8.4, 7.4, 6.4]; const piers = 1.6; let x = -(spans.reduce((a, b) => a + b) + piers * 4) / 2;
    const arches = [];
    for (const sp of spans) { const hole = new THREE.Path(); const cx = x + sp / 2, rx = sp / 2, ry = sp * 0.42; hole.moveTo(cx - rx, -2); hole.lineTo(cx - rx, 0.6); hole.absellipse(cx, 0.6, rx, ry, Math.PI, 0, true); hole.lineTo(cx + rx, -2); hole.lineTo(cx - rx, -2); sh.holes.push(hole); arches.push([cx, rx, ry]); x += sp + piers; }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: BD, bevelEnabled: false, curveSegments: 28 }); geo.translate(0, 0, -BD / 2);
    const body = mesh(geo, stoneM); g.add(body);
    // voussoir rings (arch stones) slightly proud of the face
    for (const [cx, rx, ry] of arches) for (const z of [BD / 2 + 0.06, -BD / 2 - 0.06]) {
      const ring = new THREE.Shape(); ring.absellipse(cx, 0.6, rx + 0.7, ry + 0.7, Math.PI, 0, true); ring.lineTo(cx + rx, 0.6); ring.absellipse(cx, 0.6, rx, ry, 0, Math.PI, false); ring.closePath();
      const rg = new THREE.ExtrudeGeometry(ring, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1, curveSegments: 28 }); rg.translate(0, 0, -0.07);
      const r = mesh(rg, copingM); r.position.z = z; g.add(r);
    }
    // cornice + balustrade with balusters and coping
    for (const sz of [-1, 1]) {
      g.add(at(mesh(new THREE.BoxGeometry(BL + 0.6, 0.35, 0.5), copingM), 0, BH - 0.1, sz * (BD / 2 + 0.1)));
      g.add(at(mesh(new THREE.BoxGeometry(BL, 0.25, 0.55), copingM), 0, BH + 0.15, sz * (BD / 2 - 0.2)));
      const bal = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.15, 0.85, 10), copingM, 120); bal.castShadow = true; bal.receiveShadow = true;
      const o = new THREE.Object3D(); for (let k = 0; k < 120; k++) { o.position.set(-BL / 2 + 0.3 + k * (BL - 0.6) / 119, BH + 0.7, sz * (BD / 2 - 0.2)); o.updateMatrix(); bal.setMatrixAt(k, o.matrix); } g.add(bal);
      g.add(at(mesh(new THREE.BoxGeometry(BL, 0.22, 0.6), copingM), 0, BH + 1.2, sz * (BD / 2 - 0.2)));
      for (let k = 0; k <= 8; k++) g.add(at(mesh(new THREE.BoxGeometry(0.75, 1.35, 0.75), copingM), -BL / 2 + 0.4 + k * (BL - 0.8) / 8, BH + 0.65, sz * (BD / 2 - 0.2)));
      if (lamps) for (let k = 1; k < 8; k += 2) {
        const lp = new THREE.Group(); const iron = mat('#1c2a24', { metal: 0.6, rough: 0.35 });
        lp.add(at(cyl(0.09, 0.14, 2.6, '', { m: iron }), 0, 1.3, 0)); lp.add(at(cyl(0.2, 0.25, 0.3, '', { m: iron }), 0, 0.15, 0));
        lp.add(at(box(0.42, 0.55, 0.42, '#fff4c8', { emissive: '#ffd890', ei: 0.6 }), 0, 2.95, 0)); lp.add(at(mesh(new THREE.ConeGeometry(0.38, 0.3, 4), iron), 0, 3.37, 0, 0, Math.PI / 4));
        at(lp, -BL / 2 + 0.4 + k * (BL - 0.8) / 8, BH + 1.32, sz * (BD / 2 - 0.2)); g.add(lp);
      }
    }
    // road + pavements on top
    g.add(at(mesh(new THREE.BoxGeometry(BL, 0.1, BD - 2.2), roadM), 0, BH + 0.05, 0));
    for (const sz of [-1, 1]) g.add(at(mesh(new THREE.BoxGeometry(BL, 0.22, 0.75), copingM), 0, BH + 0.11, sz * (BD / 2 - 0.85)));
    for (let k = 0; k < 14; k++) g.add(at(box(1.6, 0.02, 0.12, '#f4f0e0', { rough: 0.6 }), -BL / 2 + 2 + k * 3.1, BH + 0.11, 0));
    g.userData.deck = BH + 0.12;
    return g;
  }
  // numbered stone block
  const numTex = {};
  function numbered(n) {
    if (!numTex[n]) { const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#d4c4a4'; x.fillRect(0, 0, 256, 160); for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; x.fillRect(Math.random() * 256, Math.random() * 160, 2, 2); } x.fillStyle = '#c8323c'; x.font = 'bold 64px DejaVu Sans'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 128, 84); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; numTex[n] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, bumpMap: stoneM.bumpMap, bumpScale: 1 }); }
    const m = [stoneM, stoneM, stoneM, stoneM, numTex[n], stoneM];
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.75, 0.9), m); b.castShadow = b.receiveShadow = true; return b;
  }
  const person = (s, C, o = {}) => { const p = WD.person(C); WD.dress(p, o); s.add(p.root); return p; };
  // physical signboard on two posts (text sized to fit)
  function board(lines, w, h, { bg = '#f4ead2', fg = '#2a1a10', post = '#6a4a2a', font = 120, border = '#2a1a10', posts = true } = {}) {
    const g = new THREE.Group(); const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; x.fillRect(Math.random() * c.width, Math.random() * c.height, 3, 3); }
    x.strokeStyle = border; x.lineWidth = 16; x.strokeRect(20, 20, c.width - 40, c.height - 40);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; const L = Array.isArray(lines) ? lines : [lines];
    let f = font; x.font = `bold ${f}px DejaVu Sans`; while (Math.max(...L.map((s) => x.measureText(s).width)) > c.width * 0.84 || f * 1.15 * L.length > c.height * 0.8) { f -= 4; x.font = `bold ${f}px DejaVu Sans`; }
    L.forEach((s, i) => x.fillText(s, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * f * 1.15));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const panel = mesh(new THREE.BoxGeometry(w, h, 0.12), [mat('#8a6a4a'), mat('#8a6a4a'), mat('#8a6a4a'), mat('#8a6a4a'), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), mat('#8a6a4a')]);
    panel.position.y = posts ? h / 2 + 1.4 : 0; g.add(panel);
    if (posts) for (const sx of [-1, 1]) g.add(at(box(0.16, h + 1.6, 0.16, post, { map: WD.woodMat(post, 0.3, 1).map }), sx * w * 0.38, (h + 1.6) / 2, -0.12));
    return g;
  }
  function bus() {
    const g = new THREE.Group(); const red = new THREE.MeshPhysicalMaterial({ color: '#c8141e', roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 });
    g.add(at(mesh(new THREE.BoxGeometry(5.2, 2.0, 1.9), red), 0, 1.35, 0)); g.add(at(mesh(new THREE.BoxGeometry(5.0, 1.5, 1.85), red), 0, 3.05, 0));
    const gl = mat('#2a3a4a', { rough: 0.05, metal: 0.6 });
    for (const y of [1.75, 3.15]) for (const z of [0.96, -0.96]) g.add(at(mesh(new THREE.BoxGeometry(4.6, 0.7, 0.02), gl), -0.1, y, z));
    g.add(at(box(5.25, 0.12, 1.95, '#f4e8c8'), 0, 2.4, 0));
    for (const xx of [-1.7, 1.6]) for (const z of [-0.9, 0.9]) { const w = cyl(0.42, 0.42, 0.28, '#151515'); w.rotation.x = Math.PI / 2; at(w, xx, 0.42, z); g.add(w); }
    return g;
  }
  function oldcar(color) {
    const g = new THREE.Group(); const p = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15 });
    const b = mesh(new THREE.CapsuleGeometry(0.75, 2.4, 6, 16), p); b.rotation.z = Math.PI / 2; b.scale.set(0.7, 1, 1.1); b.position.y = 0.85; g.add(b);
    const top = mesh(new THREE.SphereGeometry(0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), p); top.scale.set(1.2, 0.7, 0.95); top.position.set(-0.2, 1.2, 0); g.add(top);
    g.add(at(mesh(new THREE.SphereGeometry(0.88, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#2a3a4a', { rough: 0.05, metal: 0.6 })), -0.2, 1.22, 0, 0, 0, 0, [1.12, 0.62, 0.9]));
    for (const xx of [-1.0, 1.0]) for (const z of [-0.78, 0.78]) { const w = cyl(0.36, 0.36, 0.22, '#151515'); w.rotation.x = Math.PI / 2; at(w, xx, 0.36, z); g.add(w); }
    for (const z of [-0.5, 0.5]) g.add(at(sph(0.12, '#fff8d0', { emissive: '#fff0b0', ei: 1.5, seg: 12 }), 1.72, 0.9, z));
    return g;
  }
  function crane(h = 12) {
    const g = new THREE.Group(); const y = mat('#f2b416', { rough: 0.5, metal: 0.3 });
    for (let k = 0; k < h; k++) { g.add(at(box(0.08, 1, 0.08, '', { m: y }), -0.5, k + 0.5, -0.5)); g.add(at(box(0.08, 1, 0.08, '', { m: y }), 0.5, k + 0.5, -0.5)); g.add(at(box(0.08, 1, 0.08, '', { m: y }), -0.5, k + 0.5, 0.5)); g.add(at(box(0.08, 1, 0.08, '', { m: y }), 0.5, k + 0.5, 0.5)); for (const r of [0.78, -0.78]) { g.add(at(box(0.05, 1.42, 0.05, '', { m: y }), 0, k + 0.5, 0.5, 0, 0, r)); g.add(at(box(0.05, 1.42, 0.05, '', { m: y }), 0, k + 0.5, -0.5, 0, 0, r)); } }
    const jib = new THREE.Group(); jib.position.y = h; g.add(jib);
    jib.add(at(box(14, 0.5, 0.5, '', { m: y }), 4, 0.25, 0)); jib.add(at(box(2, 1.6, 1.4, '#e8e0d0'), -0.5, -0.4, 0)); jib.add(at(box(1.6, 1.2, 1.2, '#7a7a80'), -2.4, 0.4, 0));
    const cable = at(cyl(0.025, 0.025, 1, '#222'), 8, 0, 0); jib.add(cable); const hook = new THREE.Group(); jib.add(hook);
    g.userData = { jib, cable, hook, set(len, x = 8) { cable.scale.y = len; cable.position.set(x, -len / 2, 0); hook.position.set(x, -len, 0); } };
    return g;
  }
  // ============ LONDON (grey, misty, river Thames) ============
  function london() {
    const s = WD.scene3('london'); WD.clouds3(s, { n: 12, y: 46, z: -120, size: 18, color: '#e8ecf0' });
    const water = WD.waterMat('#163a48', { rx: 30, ry: 6, rough: 0.3 }); water.envMapIntensity = 0.55; water.clearcoat = 0.3; void 0; const wm = mesh(new THREE.PlaneGeometry(400, 70), water, { cast: false }); wm.rotation.x = -Math.PI / 2; wm.position.y = 0.4; s.add(wm);
    const embank = WD.blocksMat('#a8a090', 2, 0.4, { seed: 12, rows: 6, cols: 6 });
    for (const z of [-35, 35]) { s.add(at(mesh(new THREE.BoxGeometry(400, 6, 6), embank), 0, 2.6, z)); s.add(at(mesh(new THREE.PlaneGeometry(400, 40), WD.gravelMat('#8a8a84', 60, 6, { seed: 20, n: 6000, big: 0.5 }), { cast: false }), 0, 5.62, z + Math.sign(z) * 22, -Math.PI / 2)); }
    // city blocks with brick and windows
    const brickCols = ['#a8503a', '#8a4a3a', '#c8a888', '#d8c8a8', '#b86848'];
    for (let k = 0; k < 22; k++) {
      const w = 6 + (k * 37 % 5), h = 8 + (k * 53 % 9), d = 7; const col = brickCols[k % 5];
      const bm = new THREE.MeshStandardMaterial({ map: WD.bricksTex(col, w / 2, h / 2), roughness: 0.9 });
      const b = mesh(new THREE.BoxGeometry(w, h, d), bm); at(b, -80 + k * 8, 5.6 + h / 2, -44 - (k % 3) * 3); s.add(b);
      for (let r = 0; r < Math.floor(h / 2.2); r++) for (let c2 = 0; c2 < Math.floor(w / 1.8); c2++) s.add(at(box(0.8, 1.1, 0.08, '#2a3440', { rough: 0.1, metal: 0.5 }), -80 + k * 8 - w / 2 + 1.2 + c2 * 1.8, 7.4 + r * 2.2, -44 - (k % 3) * 3 + d / 2 + 0.03));
      s.add(at(mesh(new THREE.ConeGeometry(w * 0.72, 2.2, 4), mat('#4a4a58')), -80 + k * 8, 5.6 + h + 1.1, -44 - (k % 3) * 3, 0, Math.PI / 4, 0, [1, 1, d / w]));
    }
    // a big domed cathedral in the distance
    const dome = new THREE.Group(); const dm = WD.blocksMat('#e8e0d0', 2, 2, { seed: 30 }); dome.add(at(mesh(new THREE.CylinderGeometry(7, 7, 10, 32), dm), 0, 5, 0)); dome.add(at(mesh(new THREE.SphereGeometry(7.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8aa0a8', { metal: 0.4, rough: 0.4 })), 0, 10, 0)); dome.add(at(cyl(0.9, 0.9, 4, '#e8e0d0'), 0, 18.5, 0)); dome.add(at(sph(0.8, '#e0c060', { metal: 0.8, rough: 0.2 }), 0, 21, 0)); at(dome, 30, 5.6, -70); s.add(dome);
    const br = bridge(s); at(br, 0, 0.4, 0, 0, Math.PI / 2, 0);   // bridge crosses the river along z
    const deck = 0.4 + br.userData.deck;
    const buses = [bus(), bus()]; buses.forEach((b) => s.add(b));
    const cars = ['#2a6ac8', '#e8e0d0', '#2a8a5a', '#c83a2a', '#e8b040', '#3aa0c0'].map((c) => { const o = WD.car(c); o.scale.setScalar(0.62); o.traverse((m) => { if (m.isMesh && m.material.emissiveIntensity > 1) { m.material = m.material.clone(); m.material.emissiveIntensity = 0.25; } }); s.add(o); return o; });
    const mac = person(s, MAC); WD.hair(mac, '#8a7a6a', 'none');
    const lord = person(s, LORD);
    const fs = board(['FOR SALE', 'LONDON BRIDGE'], 2.2, 1.1, { bg: '#ffd23f', font: 150, posts: false }); s.add(fs);
    const yr = board(['1968'], 1.8, 0.8, { bg: '#1a1a2a', fg: '#ffd23f', border: '#ffd23f', font: 200, posts: false }); s.add(yr);
    const w1 = person(s, WORK), w2 = person(s, WORK);
    const cr = crane(13); at(cr, 9, 5.6, -10, 0, Math.PI * 0.8, 0); s.add(cr);
    const pile = []; for (let k = 0; k < 36; k++) { const b = numbered(String(1000 + k * 271)); s.add(b); pile.push(b); }
    const lifted = numbered('4417'); s.add(lifted);
    s.userData.update.push((t) => {
      water.userData.flow(t, 0.01);
      const sinkF = clamp((t - 10.3) / 4.4);
      br.position.y = 0.4 - 0.9 * sinkF; br.rotation.z = -0.018 * sinkF;
      const dk = br.position.y + br.userData.deck;
      // traffic on the deck (bridge runs along z)
      buses.forEach((b, k) => { b.visible = t < 14.8; const z = ((t * 3.2 + k * 22) % 50) - 25; at(b, k ? 1.15 : -1.15, dk, k ? -z : z, 0, k ? Math.PI / 2 : -Math.PI / 2, 0); });
      cars.forEach((c, k) => { c.visible = t < 14.8; const v = t < 9.5 ? 4 : 1.2; const z = ((t * v + k * 8.3) % 50) - 25; at(c, k % 2 ? 1.15 : -1.15, dk, k % 2 ? -z : z, 0, k % 2 ? -Math.PI / 2 : Math.PI / 2, 0); });
      // McCulloch walks along the pavement (1968 shot)
      mac.root.visible = (t > 4.6 && t < 9.5) || (t > 28 && t < 31.1);
      if (t < 9.5) WD.walkPath(mac, [[1.95, 11], [1.95, 4.2]], t, 4.8, 1.5, { y: dk + 0.1, pose: { mood: 'happy', look: [0, 0] } });
      else { at(mac.root, 1.15, deck, -1.2, 0, -Math.PI * 0.3); mac.pose({ mood: 'smug', armL: [10, 10, 10], armR: t > 28.4 ? [75, -10, 25] : [10, 10, 10], look: [-10, 0], talk: t > 29.6 }, t); }
      lord.root.visible = (t > 14.8 && t < 18.8) || (t > 28 && t < 31.1);
      if (t < 18.8) { at(lord.root, -1.6, dk + 0.1, -1.5, 0, Math.PI / 2 - 0.5); lord.pose({ mood: t > 16.9 ? 'shock' : 'neutral', armL: t < 16.6 ? [95, 10, 40] : [140, 40, 30], armR: t < 16.6 ? [70, 10, 50] : [140, 40, 30], look: [t > 16.9 ? 15 : 0, 4] }, t); }
      else { at(lord.root, -1.15, deck, -1.2, 0, Math.PI * 0.3); lord.pose({ mood: t > 29 ? 'laugh' : 'happy', armL: [10, 10, 10], armR: t > 28.9 ? [75, -10, 25] : [10, 10, 10], look: [10, 0] }, t); }
      // FOR SALE sign hung on the balustrade
      fs.visible = t > 15.2 && t < 18.8; at(fs, -BD / 2 + 0.55, dk + 1.85 + 0.3 * (1 - ease(t, 15.2, 0.35)), 0, 0, Math.PI / 2, 0); fs.rotation.z = Math.sin((t - 15.2) * 8) * 0.06 * Math.exp(-(t - 15.2) * 2.5);
      yr.visible = t > 4.8 && t < 9.5; at(yr, 1.2, dk + 3.6, 9, 0, Math.PI + 0.15, 0); yr.scale.setScalar(0.4 + 0.6 * ease(t, 4.8, 0.3));
      // dismantling (31.1-36.9): deck stones lifted by crane, numbered blocks pile up on the embankment
      const dis = t > 31.1 && t < 37;
      w1.root.visible = w2.root.visible = dis; cr.visible = dis; lifted.visible = dis;
      [w1, w2].forEach((w, k) => { at(w.root, k ? 3.5 : 5.5, 5.6, k ? -12.5 : -10.5, 0, k ? 0.4 : -0.6); w.pose({ mood: 'happy', armL: [90 + 50 * Math.max(0, Math.sin(t * 5 + k * 2)), 10, 40], armR: [70, 10, 50], look: [0, -10] }, t); });
      const lu = ((t - 31.1) % 1.9) / 1.9; cr.userData.jib.rotation.y = lerp(-0.9, 0.2, smooth(clamp(lu * 1.6))); cr.userData.set(lerp(10.5, 5.5, smooth(clamp(lu * 3))));
      const hp = new THREE.Vector3(); cr.userData.hook.getWorldPosition(hp); at(lifted, hp.x, hp.y - 0.45, hp.z, 0, cr.userData.jib.rotation.y + Math.PI * 0.8);
      const shown = Math.floor(clamp((t - 31.6) / 5) * 36);
      pile.forEach((b, k) => { b.visible = dis && k < shown; at(b, 2 + (k % 6) * 1.25, 5.6 + 0.375 + Math.floor(k / 12) * 0.76, -15 + (Math.floor(k / 6) % 2) * 0.95, 0, 0, 0); });
    });
    return s;
  }
  S.london = london();

  // ============ OCEAN (ship with numbered stones) ============
  function ocean() {
    const s = WD.scene3('day', { elev: 30, az: 40, dens: 0.003 }); WD.clouds3(s, { n: 14, y: 40, z: -120, size: 16 }); s.userData.rim.intensity = 0.15;
    const water = WD.waterMat('#1a5a9a', { rx: 60, ry: 60, rough: 0.45 }); const sea = mesh(new THREE.PlaneGeometry(800, 800, 160, 160), water, { cast: false }); sea.rotation.x = -Math.PI / 2; s.add(sea);
    const sp = sea.geometry.attributes.position; const base = Float32Array.from(sp.array);
    const ship = new THREE.Group(); const hull = WD.blocksMat('#2a3a4a', 1, 0.5, { seed: 40, rows: 4, cols: 8, mortar: '#1a2028', speck: 0.1 });
    const hs = new THREE.Shape(); hs.moveTo(-9, 0); hs.lineTo(8, 0); hs.quadraticCurveTo(11, 0, 12, 2.6); hs.lineTo(-9.5, 2.6); hs.closePath();
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 5, bevelEnabled: true, bevelSize: 0.2, bevelThickness: 0.3 }); hg.translate(0, -1.2, -2.5); ship.add(mesh(hg, hull));
    ship.add(at(box(21.6, 0.3, 5.5, '#b8202a'), 0.8, -0.9, 0)); ship.add(at(box(20, 0.2, 4.8, '#8a6a4a', { map: WD.woodMat('#8a6a4a', 4, 1).map }), 0.5, 1.45, 0));
    ship.add(at(box(3.4, 3.4, 4.2, '#f4f4f0'), -6.5, 3.2, 0)); for (let k = 0; k < 4; k++) ship.add(at(box(0.5, 0.5, 0.05, '#2a3a4a', { rough: 0.1, metal: 0.5 }), -7.8 + k * 0.9, 4.0, 2.13));
    ship.add(at(cyl(0.6, 0.7, 2.4, '#e8b020'), -6.5, 6.1, 0)); ship.add(at(cyl(0.62, 0.62, 0.4, '#1a1a1a'), -6.5, 7.2, 0));
    const crates = []; for (let k = 0; k < 30; k++) { const b = numbered(String(2000 + k * 197)); at(b, -3 + (k % 6) * 1.35, 1.95 + Math.floor(k / 12) * 0.76, -1.6 + (Math.floor(k / 6) % 2) * 1.0 + (k >= 12 ? 0.5 : 0) * 0 + Math.floor((k % 12) / 6) * 1.1); ship.add(b); crates.push(b); }
    s.add(ship);
    const smoke = []; for (let k = 0; k < 14; k++) { const p = mesh(new THREE.IcosahedronGeometry(0.6, 2), new THREE.MeshStandardMaterial({ color: '#d8d8d8', roughness: 1, transparent: true, opacity: 0.7, depthWrite: false }), { cast: false }); s.add(p); smoke.push(p); }
    const mapB = WD.dynTex(1024, 700); const mapM = mesh(new THREE.PlaneGeometry(3.4, 2.32), WD.screenMat(mapB, 0.55), { cast: false }); s.add(mapM);
    const frame = at(box(3.6, 2.5, 0.08, '#6a4a2a'), 0, 0, -0.06); mapM.add(frame);
    s.userData.update.push((t) => {
      water.userData.flow(t, 0.006);
      for (let i = 0; i < sp.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; sp.array[i * 3 + 2] = Math.sin(x * 0.18 + t * 1.6) * 0.18 + Math.sin(y * 0.23 + t * 1.2) * 0.14; }
      sp.needsUpdate = true; sea.geometry.computeVertexNormals();
      const x0 = -14 + (t - 36.9) * 2.2; at(ship, x0, Math.sin(t * 1.3) * 0.15, 0, Math.sin(t * 1.1) * 0.025, 0, Math.sin(t * 0.9) * 0.012);
      smoke.forEach((p, k) => { const a = ((t * 0.6 + k / 14) % 1); at(p, x0 - 6.5 - a * 7, 7.6 + a * 4, a * 1.5); p.scale.setScalar(0.6 + a * 2.2); p.material.opacity = 0.65 * (1 - a); });
      const u = clamp((t - 39.3) / 2.2);
      mapB.draw((x, w, h) => {
        x.fillStyle = '#f0e2c0'; x.fillRect(0, 0, w, h); x.fillStyle = '#8ac0e0'; x.fillRect(30, 30, w - 60, h - 60);
        x.fillStyle = '#c8b070'; x.beginPath(); x.ellipse(200, 250, 170, 170, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(300, 540, 100, 140, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(850, 220, 130, 150, 0, 0, 7); x.fill();
        x.strokeStyle = '#c8323c'; x.lineWidth = 12; x.setLineDash([26, 16]); x.beginPath(); const p = [[850, 200], [620, 330], [330, 420], [190, 280]]; x.moveTo(...p[0]); const n = u * 3; for (let k = 1; k <= Math.ceil(n); k++) { const f = Math.min(1, n - (k - 1)); x.lineTo(lerp(p[k - 1][0], p[k][0], f), lerp(p[k - 1][1], p[k][1], f)); } x.stroke(); x.setLineDash([]);
        x.fillStyle = '#2a1a10'; x.font = 'bold 50px DejaVu Sans'; x.fillText('LONDON', 770, 120); x.fillText('PANAMA', 360, 470); x.fillText('ARIZONA', 80, 110);
      }, Math.floor(u * 60));
      mapM.visible = t > 39.4 && t < 42.1; at(mapM, x0 + 1.6, 7.6, 8, -0.1, 0.1, 0); mapM.scale.multiplyScalar(1.6); mapM.scale.setScalar(0.5 + 0.5 * ease(t, 39.4, 0.3));
    });
    return s;
  }
  S.ocean = ocean();

  // ============ ARIZONA desert: empty town, rebuild, canal, opening ============
  function desert() {
    const s = WD.scene3('golden'); WD.clouds3(s, { n: 10, y: 50, z: -150, size: 16, seed: 5 });
    const sand = mesh(new THREE.PlaneGeometry(600, 600), WD.sandMat('#e0a060', 120, 120), { cast: false }); sand.rotation.x = -Math.PI / 2; s.add(sand);
    const near = mesh(new THREE.PlaneGeometry(80, 60), WD.gravelMat('#b88458', 28, 21, { seed: 3, n: 7000, big: 0.7, cols: ['#b88458', '#a87850', '#c89870', '#987050', '#b8a090'] }), { cast: false }); near.rotation.x = -Math.PI / 2; near.position.y = 0.01; s.add(near);
    // canal (dry trench, later water)
    const trenchM = WD.gravelMat('#a8784a', 30, 2, { seed: 9 }); const tr = mesh(new THREE.PlaneGeometry(300, 7.2), trenchM, { cast: false }); tr.rotation.x = -Math.PI / 2; tr.position.y = 0.02; s.add(tr);
    for (const sz of [-1, 1]) s.add(at(mesh(new THREE.BoxGeometry(300, 0.6, 0.6), WD.blocksMat('#c8b090', 30, 0.2, { seed: 15, rows: 2, cols: 4 })), 0, 0.3, sz * 3.9));
    const water = WD.waterMat('#1a8ac8', { rx: 40, ry: 2, rough: 0.06 }); const wm = mesh(new THREE.PlaneGeometry(300, 7.4), water, { cast: false }); wm.rotation.x = -Math.PI / 2; s.add(wm);
    // canyon walls / mesas behind, mountains far
    for (const [x, z, w, h, sd] of [[-40, -55, 50, 18, 1], [25, -60, 60, 24, 2], [-90, -80, 60, 30, 3], [80, -90, 70, 28, 4]]) { const c = WD.cliff(w, h, 10, { seed: sd }); at(c, x, 0, z, 0, (sd % 2 ? 0.1 : -0.12)); s.add(c); }
    for (const [x, z] of [[-30, -25], [34, -30]]) { const m = WD.mesa3(14, 9, 10, x); at(m, x, 0, z); s.add(m); }
    WD.mountains(s, { z: -180, h: 40, color: '#b0607a', snow: null, spread: 500, n: 12 });
    WD.scatterRocks(s, { n: 700, x0: -40, x1: 40, z0: -24, z1: 30, s0: 0.05, s1: 0.5, color: '#b8784a', avoid: (x, z) => Math.abs(z) < 5 || (Math.abs(x) < 7 && z > 5 && z < 26) });
    for (let k = 0; k < 26; k++) { const sh = WD.shrub(0.35 + (k % 4) * 0.12, ['#8a9a50', '#7a8a48', '#9aa860'][k % 3], k); const a = k * 2.4; at(sh, Math.cos(a) * (12 + k * 1.3), 0, Math.sin(a) * 9 + (Math.sin(a) > 0 ? 9 : -12)); if (Math.abs(sh.position.z) > 5) s.add(sh); }
    for (const [x, z, h] of [[-19, 14, 4.5], [13, 12, 5.5], [-17, -9, 6], [19, -11, 5]]) { const c = WD.saguaro(h, x); at(c, x, 0, z, 0, x); s.add(c); }
    // small empty town (adobe houses) + road
    const road = mesh(new THREE.PlaneGeometry(5, 120), WD.gravelMat('#6a6260', 2, 40, { seed: 50, n: 7000, big: 0.4, cols: ['#5a5250', '#6a625e', '#4a4442'] }), { cast: false }); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.025, 36); s.add(road);
    const town = new THREE.Group(); s.add(town);
    for (let k = 0; k < 6; k++) { const h = WD.house(['#f4d8a8', '#f8e8c8', '#e8c8a0'][k % 3], ['#c84a3a', '#2a8ab8', '#3a8a5a'][k % 3], { w: 5, d: 5, h: 3.2 }); const sx = k % 2 ? 1 : -1; at(h, sx * 6.5, 0, 14 + Math.floor(k / 2) * 7, 0, -sx * Math.PI / 2); town.add(h); }
    const townSign = board(['LAKE HAVASU CITY', 'POP. ALMOST 0'], 2.6, 1.2, { bg: '#2a6a3a', fg: '#ffffff', border: '#ffffff', font: 120 }); at(townSign, 0.9, 0, 13.5, 0, Math.PI + 0.25); s.add(townSign);
    const weed = new THREE.Group(); for (let k = 0; k < 40; k++) { const b = mesh(new THREE.TorusGeometry(0.35 + Math.random() * 0.15, 0.025, 4, 12), mat('#a8885a')); b.rotation.set(Math.random() * 6, Math.random() * 6, 0); weed.add(b); } s.add(weed);
    const br = bridge(s);
    const blocks = []; for (let k = 0; k < 40; k++) { const b = numbered(String(5000 + k * 113)); s.add(b); blocks.push(b); }
    const mac = person(s, MAC); WD.hair(mac, '#8a7a6a', 'none');
    const wk = [person(s, WORK), person(s, WORK), person(s, { ...WORK, coat: '#2a8ad0' })];
    const crowd = WD.crowd(s, 34, { x0: -14, x1: 14, z0: 5.6, z1: 11, seed: 24 }); crowd.forEach((p) => WD.dress(p));
    const deckP = WD.crowd(s, 12, { x0: -16, x1: 16, z0: -1.6, z1: 1.6, seed: 25, scale: 0.8 });
    const conf = WD.confetti(s, { n: 400, cx: 0, cy: 9, cz: 4, w: 24, h: 10, d: 10 });
    const ribbon = at(box(7, 0.18, 0.04, '#e0303c', { emissive: '#600000', ei: 0.3 }), 0, 1.6, 6); s.add(ribbon);
    const opening = board(['GRAND OPENING', '1971'], 4.6, 2.0, { bg: '#ffd23f', fg: '#c8323c', border: '#c8323c', font: 140, posts: false }); s.add(opening);
    const boats = [0, 1, 2].map((k) => { const g = new THREE.Group(); g.add(at(mesh(new THREE.CapsuleGeometry(0.5, 2.2, 6, 12), mat(['#ffffff', '#e0303c', '#ffd23f'][k], { rough: 0.3 })), 0, 0.2, 0, 0, 0, Math.PI / 2, [1, 1, 0.6])); g.add(at(box(0.8, 0.5, 0.7, '#2a3a4a', { rough: 0.1, metal: 0.5 }), -0.2, 0.7, 0)); s.add(g); return g; });
    const cars = ['#e0303c', '#3a6ad0', '#ffd23f', '#2aa05a', '#f4f4f0'].map((c) => { const o = WD.car(c); o.scale.setScalar(0.62); o.traverse((m) => { if (m.isMesh && m.material.emissiveIntensity > 1) { m.material = m.material.clone(); m.material.emissiveIntensity = 0.25; } }); s.add(o); return o; });
    s.userData.update.push((t) => {
      water.userData.flow(t, 0.012);
      const hook = t < 4.7, empty = t >= 18.7 && t < 28.1, rebuild = t >= 42.1 && t < 48.3, open = t >= 48.3;
      // bridge: built at hook/opening, rising from blocks during rebuild, absent in empty town
      br.visible = hook || rebuild || open || (t >= 24.9 && t < 28.1 && false);
      const bf = rebuild ? clamp((t - 42.3) / 2.6) : 1; br.scale.set(1, Math.max(0.02, bf), 1); br.position.y = 0;
      blocks.forEach((b, k) => { b.visible = rebuild && k / 40 > bf - 0.15; at(b, -12 + (k % 10) * 2.6, 0.375 + Math.floor(k / 20) * 0.76, 8 + (Math.floor(k / 10) % 2) * 1.2, 0, (k % 3) * 0.1); });
      const wf = hook || open ? 1 : rebuild ? clamp((t - 45.6) / 2.3) : 0; wm.visible = wf > 0; wm.position.y = 0.05 + wf * 0.45; wm.scale.set(1, 1, 1); water.opacity = 1;
      if (rebuild && t > 45.4) { wm.scale.set(clamp(wf * 1.2), 1, 1); wm.position.x = -150 + 150 * clamp(wf * 1.2); }
      else wm.position.x = 0;
      town.visible = empty; townSign.visible = empty && t < 24.9;
      weed.visible = empty; const wx = -14 + (t - 18.7) * 3.2; at(weed, wx, 0.45, 18, wx * 0.9, 0, -wx * 1.2);
      // McCulloch
      mac.root.visible = hook || empty;
      if (hook) { at(mac.root, 1.2, 0, 8.2, 0, -0.25); mac.pose({ mood: 'happy', armL: [20, 10, 20], armR: [150, 25, 20], look: [0, 4] }, t); }
      else if (t < 24.9) WD.walkPath(mac, [[-1.2, 34], [-1.2, 20], [-0.6, 15]], t, 18.8, 1.5, { pose: { mood: t > 23.3 ? 'sad' : 'neutral', look: [t > 22 ? 30 : 0, 0] }, faceEnd: Math.PI - 0.15 });
      else { at(mac.root, -0.6, 0, 15, 0, Math.PI - 0.15); const idea = t > 26.3; mac.pose({ mood: idea ? 'happy' : 'neutral', armL: idea ? [150, 20, 30] : [60, 30, 120], armR: [60, -10, 110], look: [idea ? 0 : 15, idea ? 12 : -6], talk: t > 25.1 && t < 27.6 }, t); }
      // workers rebuild
      wk.forEach((w, k) => { w.root.visible = rebuild; if (rebuild) { if (k === 2) WD.walkPath(w, [[8, 10], [2, 10], [-4, 10]], t, 42.2, 1.3, { pose: { mood: 'happy', armL: [100, 10, 60], armR: [100, 10, 60] } }); else { at(w.root, k ? 5 : -5, 0, 6.5, 0, k ? -0.5 : 0.5); w.pose({ mood: 'happy', armL: [90 + 60 * Math.max(0, Math.sin(t * 6 + k)), 15, 40], armR: [120, 20, 30], look: [0, 10] }, t); } } });
      // opening day: crowd walks in, ribbon cut, confetti, boats & cars
      crowd.forEach((p, k) => { p.root.visible = open; if (!open) return; const p0 = p.root.userData.p0 ??= [p.root.position.x, p.root.position.z]; const arrive = clamp((t - 48.3 - (k % 6) * 0.12) / 1.6);
        if (arrive < 1 && t < 50) { WD.walkPath(p, [[p0[0] * 1.4, p0[1] + 9], [p0[0], p0[1]]], t, 48.3 + (k % 6) * 0.12, 3.5, { pose: { mood: 'happy' } }); }
        else { at(p.root, p0[0], 0, p0[1], 0, Math.sin(k) * 0.4 + (p0[0] > 0 ? -0.2 : 0.2)); p.pose({ mood: k % 3 ? 'happy' : 'laugh', armL: [150, 30, 20], armR: k % 2 ? [150, 30, 20] : [40, 10, 30], look: [0, 12], bob: 6 }, t + k); p.g.position.y += Math.max(0, Math.sin(t * 7 + k)) * 0.15 * (t > 51.3 ? 1 : 0.5); } });
      deckP.forEach((p, k) => { p.root.visible = open || hook; const dir = k % 2 ? 1 : -1; const x0 = p.root.userData.x0 ??= p.root.position.x; const zz = p.root.position.z;
        const pos = ((x0 + dir * (t * 1.3) + 20) % 40 + 40) % 40 - 20; WD.walkPath(p, [[pos - dir * 0.01, zz], [pos, zz]], 1, 0, 1, { y: BH + 0.12, pose: { mood: 'happy' } }); p.root.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; WD.stride(p, (t * 1.3) / 0.9 * Math.PI + k, 1); });
      ribbon.visible = open && t < 50.4; if (ribbon.visible) ribbon.scale.x = t > 49.6 ? Math.max(0.01, 1 - (t - 49.6) * 1.5) : 1;
      conf.visible = t > 49.8 && t < 52.1; if (conf.visible) conf.userData.update(t);
      opening.visible = t > 48.5 && t < 52.0; at(opening, 0, BH + 2.6, 3.4); opening.scale.setScalar(0.4 + 0.6 * ease(t, 48.5, 0.3));
      boats.forEach((b, k) => { b.visible = open || hook; at(b, ((t * 2 + k * 30) % 90) - 45, 0.5, k % 2 ? 1.6 : -1.6, 0, k % 2 ? Math.PI : 0); });
      cars.forEach((c, k) => { c.visible = open; at(c, ((t * 5 + k * 14) % 70) - 35, BH + 0.12, k % 2 ? 1.15 : -1.15, 0, k % 2 ? Math.PI : 0); });
    });
    return s;
  }
  S.desert = desert();
  return S;
}

const P = (p, l, fov = 50) => ({ p, l, fov });
export const SHOTS = [
  // hook: the bridge in the desert, low wide angle from the canal bank, McCulloch proudly in front
  { s: 'desert', t: 0.0, from: P([5.5, 1.3, 15.5], [0.5, 3.6, 2], 58), to: P([3.4, 1.6, 12.8], [0.6, 3.4, 3], 54) },
  // 1968, London: walking along the bridge pavement towards us, red buses passing
  { s: 'london', t: 4.7, from: P([2.45, 7.9, -1.5], [1.9, 7.4, 8], 50), to: P([2.45, 7.8, -0.8], [1.9, 7.6, 6], 48) },
  // sinking: camera at water level under the arches
  { s: 'london', t: 9.5, from: P([18, 1.2, 9], [0, 4, 0], 50), to: P([15, 1.0, 6], [0, 3.6, -1], 48) },
  // for sale: the official hangs the sign on the balustrade
  { s: 'london', t: 14.8, from: P([3.4, 8.3, 3.6], [-2.2, 7.3, -0.6], 50), to: P([3.0, 8.1, 3.1], [-2.2, 7.3, -0.6], 48) },
  // Arizona: empty town, McCulloch walks down the road, tumbleweed
  { s: 'desert', t: 18.7, from: P([0.9, 2.5, 5.5], [0.4, 2.4, 18], 50), to: P([0.8, 2.4, 7.0], [-0.2, 2.5, 16], 48) },
  // he needs an attraction: close-up
  { s: 'desert', t: 24.9, from: P([1.2, 3.2, 10.2], [-0.6, 2.75, 15], 40), to: P([0.9, 3.0, 11.0], [-0.6, 2.8, 15], 38) },
  // the deal: McCulloch and the London official shake on it (London embankment end of bridge)
  { s: 'london', t: 28.1, from: P([0.2, 8.1, 8.8], [0, 7.2, -1.2], 46), to: P([0.1, 7.9, 7.8], [0, 7.2, -1.2], 44) },
  // taken apart stone by stone: crane + numbered blocks
  { s: 'london', t: 31.1, from: P([12, 7.6, -3], [5, 8.0, -12.5], 54), to: P([10.5, 7.0, -6.5], [5, 7.4, -13], 52) },
  // across the ocean
  { s: 'ocean', t: 36.9, from: P([-5, 5.5, 23], [-9, 3.0, 0], 50), to: P([1, 6.5, 22], [-3, 3.8, 0], 50) },
  // rebuilt over dry land
  { s: 'desert', t: 42.1, from: P([-9, 3.2, 17], [0, 3, 2], 54), to: P([-6, 3.0, 14.5], [0, 3, 2], 52) },
  // then the water flows in: low along the canal
  { s: 'desert', t: 45.4, from: P([-15, 2.2, 12], [-5, 1.0, 0], 50), to: P([-13, 1.8, 10.5], [-5, 1.0, 0], 48) },
  // 1971 opening: ribbon, crowd, confetti
  { s: 'desert', t: 48.3, from: P([0, 4.0, 21], [0, 4.0, 4], 54), to: P([0, 3.6, 18.5], [0, 4.2, 4], 52) },
  // payoff: rising wide shot over the crowds, boats, cars
  { s: 'desert', t: 52.0, from: P([8, 5, 22], [0, 3.8, 2], 54), to: P([14, 14, 34], [0, 3.0, 0], 56) },
];
