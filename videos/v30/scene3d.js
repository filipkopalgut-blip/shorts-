// Fredric Baur, inventor of the Pringles can, buried in one (1966 / 2008).  3D scenes.
export const DUR = 58.1;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const BAUR = { coat: '#ffffff', pants: '#3a3a4a', buttons: null, tie: '#c8323c', eye: '#3a5a8a', browColor: '#3a2a1a', skin: '#f6d8c0', glasses: true, mustache: '#3a2a1a' };
const OLD = { coat: '#6a5a8a', pants: '#3a3a4a', buttons: null, tie: '#c8323c', eye: '#3a5a8a', browColor: '#d8d8d8', skin: '#f2d2b8', glasses: true, mustache: '#e8e8e8' };
const KID1 = { coat: '#2aa05a', pants: '#2a3a5a', buttons: null, eye: '#3a5a8a', skin: '#f6d8c0', mustache: '#5a3a24' };
const KID2 = { coat: '#ff8a3c', pants: '#2a3a5a', buttons: null, eye: '#3a5a8a', skin: '#f6d8c0' };
const KID3 = { coat: '#3a6ad0', pants: '#2a2a3a', buttons: null, eye: '#4a2a10', skin: '#f6d8c0', glasses: true };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign, lerp } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  // saddle chip geometry
  const chipGeo = (() => { const g = new THREE.PlaneGeometry(2, 2, 14, 14); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const u = x * Math.sqrt(1 - y * y / 2), v = y * Math.sqrt(1 - x * x / 2); const X = u * 0.32, Y = v * 0.22; p.setXYZ(i, X, Y, (X * X / 0.1 - Y * Y / 0.05) * 0.12); }
    g.computeVertexNormals(); g.rotateX(-Math.PI / 2); return g; })();
  const chipMat = mat('#f2c25a', { rough: 0.5, extra: { side: THREE.DoubleSide } });
  const chip = () => mesh(chipGeo, chipMat);
  const brokenMat = mat('#c8a040', { rough: 0.7, extra: { side: THREE.DoubleSide } });
  // the can: red tube with a generic label
  function can(color = '#c8323c', label = ['POTATO', 'CRISPS'], h = 1.0) {
    const g = new THREE.Group(); g.add(at(cyl(0.22, 0.22, h, color, { rough: 0.35, metal: 0.2, seg: 28 }), 0, h / 2, 0));
    const l = WD.textPlane(label, 0.36, 0.42, { bg: color, fg: '#ffffff', font: 'bold 70px DejaVu Sans', w: 300, h: 350 }); at(l, 0, h * 0.55, 0.222); g.add(l);
    g.add(at(cyl(0.225, 0.225, 0.04, '#e8e8f0', { metal: 0.8, rough: 0.2 }), 0, 0.02, 0));
    const lid = at(cyl(0.235, 0.235, 0.06, '#f4f4f4', { rough: 0.4 }), 0, h + 0.03, 0); g.add(lid); g.userData.lid = lid; return g;
  }

  // ---------- LAB 1966 ----------
  function lab() {
    const s = WD.makeScene('indoor', { bg: '#e8f0f4' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#cfe4ea', motif: '#bcd4dc', floor: '#7a8a98', kind: 'fleur', wains: '#4a6a7a' });
    const bench = new THREE.Group(); bench.add(at(box(4.0, 0.12, 1.4, '#e8e8ee', { metal: 0.3 }), 0, 1.45, 0)); bench.add(at(box(3.8, 1.4, 1.2, '#5a7a8a'), 0, 0.7, 0)); at(bench, 0, 0, -0.6); s.add(bench);
    const B = man(s, BAUR);
    const bags = []; for (let k = 0; k < 3; k++) { const b = new THREE.Group(); const m = mesh(new THREE.SphereGeometry(0.4, 12, 8), mat(['#ffd23f', '#3a6ad0', '#2aa05a'][k], { rough: 0.3, metal: 0.3 })); m.scale.set(0.9, 1.2, 0.45); b.add(m); b.add(at(box(0.7, 0.08, 0.2, ['#ffd23f', '#3a6ad0', '#2aa05a'][k]), 0, 0.5, 0)); s.add(b); bags.push(b); }
    const crumbs = []; for (let k = 0; k < 10; k++) { const c = mesh(new THREE.CircleGeometry(0.1 + (k % 3) * 0.04, 5), brokenMat); s.add(c); crumbs.push(c); }
    const yr = sign('1966', 1.8, 0.8, '#ffffff', '#24348a', { font: 'bold 180px DejaVu Sans', border: '#24348a', cw: 650, ch: 290 }); s.add(yr);
    const prob = sign(['GREASY', 'BROKEN', 'STALE'], 2.0, 1.6, '#c8323c', '#ffffff', { font: 'bold 110px DejaVu Sans', border: '#ffffff', cw: 600, ch: 480 }); s.add(prob);
    const idea = sign('IDEA!', 1.6, 0.7, '#ffd23f', '#1a1a2a', { font: 'bold 170px DejaVu Sans', cw: 600, ch: 260 }); s.add(idea);
    const bulb = sph(0.22, '#fff4a0', { emissive: '#ffd23f', ei: 3, seg: 14 }); s.add(bulb);
    s.userData.update.push((t) => {
      at(B.root, t > 8.3 && t < 11.9 ? 1.9 : 0, 0, 0.6, 0, t > 8.3 && t < 11.9 ? -0.5 : 0); const thinking = t > 11.8 && t < 13.6;
      B.pose({ mood: t > 13.6 ? 'happy' : (t > 10.3 ? 'angry' : 'neutral'), armL: thinking ? [140, 30, 150] : [30, 10, 20], armR: t > 8.2 && t < 11.8 ? [80, -10, 30] : [30, 10, 20], look: [0, t > 8.2 && t < 11.8 ? -12 : 0], talk: t < 7.5 && t > 4 }, t);
      bags.forEach((b, k) => at(b, -1.2 + k * 1.2, 1.9, -0.8, 0, 0.2 * (k - 1), 0.1 * (k - 1)));
      crumbs.forEach((c, k) => { c.visible = t > 10.6; at(c, -1.4 + (k * 0.31) % 2.8, 1.52, -0.3 + (k % 3) * 0.12, -Math.PI / 2, 0, k); });
      pop(yr, t, 4.1, 7.6, 0.25, 0.6); at(yr, 0, 4.2, -0.6);
      pop(prob, t, 10.4, 13.4, 0.25, 0.42); at(prob, t < 11.9 ? -0.4 : 1.6, t < 11.9 ? 2.9 : 3.6, t < 11.9 ? 0.2 : 0.4, 0, t < 11.9 ? 0 : -0.2);
      pop(idea, t, 13.7, 15.2, 0.2, 0.5); at(idea, 0, 4.4, 0.6); pop(bulb, t, 13.6, 15.2, 0.2, 1); at(bulb, 0.4, 3.85, 0.7);
    });
    return s;
  }
  S.lab = lab();

  // ---------- DESIGN: identical chips stack into a tube ----------
  function design() {
    const s = WD.makeScene('indoor', { bg: '#2a3a5a' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#3a5a8a', motif: '#4a6a9a', floor: '#2a3a5a', kind: 'fleur', wains: '#1a2a4a' });
    WD.pointLamp(s, 0, 4, 3, '#fff0d0', 18, 12, false);
    const ped = at(cyl(0.9, 1.0, 1.2, '#f4f4f4', { seg: 28 }), 0, 0.6, 0); s.add(ped);
    const chips = []; for (let k = 0; k < 24; k++) { const c = chip(); s.add(c); chips.push(c); }
    const C = can(); s.add(C); const foil = at(cyl(0.225, 0.225, 0.02, '#d8d8e0', { metal: 0.9, rough: 0.15 }), 0, 0, 0); s.add(foil);
    const same = sign(['SAME DOUGH', 'SAME SHAPE'], 2.6, 1.2, '#ffd23f', '#1a1a2a', { font: 'bold 100px DejaVu Sans', cw: 800, ch: 380 }); s.add(same);
    const stack = sign('STACKS!', 2.0, 0.7, '#2aa05a', '#ffffff', { font: 'bold 130px DejaVu Sans', border: '#ffffff', cw: 700, ch: 250 }); s.add(stack);
    const parts = sign(['TUBE · FOIL · LID'], 2.8, 0.7, '#ffffff', '#c8323c', { font: 'bold 110px DejaVu Sans', border: '#c8323c', cw: 1000, ch: 250 }); s.add(parts);
    const whole = sign('EVERY CHIP WHOLE ✓', 3.0, 0.7, '#2aa05a', '#ffffff', { font: 'bold 105px DejaVu Sans', border: '#ffffff', cw: 1100, ch: 250 }); s.add(whole);
    const name = sign('PRINGLES', 2.6, 0.8, '#c8323c', '#ffffff', { font: 'bold 170px DejaVu Sans', border: '#ffffff', cw: 900, ch: 280 }); s.add(name);
    s.userData.update.push((t) => {
      // chips fall in one by one and stack (15.7-21.8), then slide into the can (22.5-28)
      const n = Math.floor(clamp((t - 15.8) / 5.6) * 24);
      const canUp = ease(t, 22.6, 1.2), into = clamp((t - 25.2) / 1.6);
      chips.forEach((c, k) => {
        const land = 15.8 + k * (5.6 / 24); const u = clamp((t - land) / 0.25);
        const y = 1.25 + k * 0.045;
        c.visible = t > land - 0.25 && into < 1;
        at(c, 0, y + (1 - u) * 1.6, 0, 0, t < 22.4 ? t * 0.3 : 0.3 * 22.4, 0);
        if (into > 0) c.position.y = lerp(y, 1.25 + k * 0.035 + 0.05, into);
      });
      C.visible = t > 22.5; const cy = lerp(-1.4, 1.2, canUp); at(C, 0, into > 0 ? 1.2 : cy, 0, 0, 0.4); C.scale.set(1, into > 0 ? 1 : 1, 1);
      // can rises around stack: show as sleeve that covers chips
      if (t > 22.5) { C.position.y = Math.min(cy, 1.2); }
      C.userData.lid.visible = t > 26.4; foil.visible = t > 25.6 && t < 26.6; at(foil, 0, 2.23 + (1 - clamp((t - 25.6) / 0.4)) * 0.6, 0);
      pop(same, t, 16.2, 19.6, 0.25, 0.28); at(same, 0, 2.5, 0.9);
      pop(stack, t, 20.2, 22.4, 0.2, 0.36); at(stack, 0, 2.5, 0.9);
      pop(parts, t, 24.3, 27.0, 0.2, 0.38); at(parts, 0, 2.95, 0.8);
      pop(whole, t, 27.1, 28.4, 0.2, 0.36); at(whole, 0, 2.95, 0.8);
      pop(name, t, 28.6, 29.9, 0.25, 0.45); at(name, 0, 2.95, 0.8);
    });
    return s;
  }
  S.design = design();

  // ---------- HOME: "bury me in the can" ----------
  function home() {
    const s = WD.makeScene('indoor', { bg: '#f0e0c0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#f4dcc0', motif: '#e8c8a0', floor: '#a87448', kind: 'fleur', wains: '#6a4a2a' });
    const sofa = new THREE.Group(); sofa.add(at(box(3.4, 0.6, 1.2, '#8a3a3a'), 0, 0.6, 0)); sofa.add(at(box(3.4, 1.0, 0.3, '#8a3a3a'), 0, 1.2, -0.5)); at(sofa, 0, 0, -1.6); s.add(sofa);
    const O = man(s, OLD); WD.hair(O, '#e8e8e8', 'none');
    const k1 = man(s, KID1), k2 = man(s, KID2); WD.hair(k2, '#5a3a24', 'bob'); WD.hair(k1, '#5a3a24', 'none');
    const C = can(); s.add(C);
    const wish = sign(['BURY ME', 'IN THE CAN!'], 2.6, 1.2, '#ffffff', '#c8323c', { font: 'bold 112px DejaVu Sans', border: '#c8323c', cw: 800, ch: 370 }); s.add(wish);
    const joke = sign('HA HA!', 1.6, 0.7, '#ffd23f', '#1a1a2a', { font: 'bold 160px DejaVu Sans', cw: 600, ch: 260 }); s.add(joke);
    const ser = sign('I MEAN IT.', 2.2, 0.7, '#1a1a2a', '#ffffff', { font: 'bold 140px DejaVu Sans', border: '#ffffff', cw: 800, ch: 260 }); s.add(ser);
    const note = WD.paper(['MY WISHES:', 'ashes go', 'in the can.', '— F. Baur'], 0.8, 1.0, { font: 'bold 52px DejaVu Serif' }); s.add(note);
    const yr = sign(['2008', 'AGE 89'], 2.2, 1.1, '#ffffff', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 700, ch: 350 }); s.add(yr);
    const prom = sign('PROMISE KEPT', 2.8, 0.7, '#2aa05a', '#ffffff', { font: 'bold 130px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 250 }); s.add(prom);
    const frame = new THREE.Group(); frame.add(at(box(1.1, 1.4, 0.08, '#c8a040', { metal: 0.6 }), 0, 0, 0)); const ph = WD.textPlane(['FREDRIC', 'BAUR', '1918–2008'], 0.9, 1.2, { bg: '#f4ead2', fg: '#3a2a1a', font: 'bold 70px DejaVu Serif', w: 300, h: 400 }); at(ph, 0, 0, 0.045); frame.add(ph); s.add(frame);
    const flowers = []; for (let k = 0; k < 7; k++) { const f = sph(0.1, ['#ffffff', '#ff8ab0', '#ffd23f'][k % 3], { seg: 10 }); s.add(f); flowers.push(f); }
    s.userData.update.push((t) => {
      const later = t > 40.9;
      O.root.visible = !later;
      at(O.root, 0, 0, 0.0, 0, 0); O.pose({ mood: t > 38.5 ? 'neutral' : 'happy', armL: [30, 10, 20], armR: t < 36.4 ? [90, -10, 30] : (t > 39.6 ? [70, -10, 30] : [30, 10, 20]), look: [0, 0], talk: t < 36.4 || (t > 38.5 && t < 39.6) }, t);
      at(k1.root, -1.9, 0, 1.2, 0, 0.7); at(k2.root, 1.9, 0, 1.2, 0, -0.7);
      const laugh = t > 36.8 && t < 38.5;
      [k1, k2].forEach((k, i) => { k.root.visible = true; k.pose({ mood: later ? 'sad' : laugh ? 'laugh' : (t > 38.5 ? 'shock' : 'neutral'), armL: [30, 10, 20], armR: laugh ? [140, 30, 150] : [30, 10, 20], look: [i ? 30 : -30, 0] }, t); });
      if (later) { at(k1.root, -1.4, 0, 0.6, 0, 0.3); at(k2.root, 1.4, 0, 0.6, 0, -0.3); }
      C.visible = !later && t < 39.4; { const h = O.handPos(1); at(C, h.x, h.y - 0.3, h.z + 0.1); }
      note.visible = !later && t > 39.6; { const h = O.handPos(1); at(note, h.x, h.y + 0.25, h.z + 0.15, -0.2); }
      frame.visible = later; at(frame, 0, 2.9, -1.5, -0.05); flowers.forEach((f, k) => { f.visible = later; at(f, -0.6 + k * 0.2, 2.1 + (k % 2) * 0.08, -1.4); });
      pop(wish, t, 34.6, 36.6, 0.25, 0.5); at(wish, 0, 3.8, 0.4);
      pop(joke, t, 37.0, 38.4, 0.2, 0.5); at(joke, -0.9, 3.8, 1.4);
      pop(ser, t, 38.6, 39.6, 0.2, 0.5); at(ser, 0, 3.8, 0.4);
      pop(yr, t, 41.5, 43.6, 0.25, 0.55); at(yr, 0, 3.9, -0.6);
      pop(prom, t, 44.0, 45.3, 0.2, 0.5); at(prom, 0, 3.7, 0.6);
    });
    return s;
  }
  S.home = home();

  // ---------- DRUGSTORE: which flavor? ----------
  function store() {
    const s = WD.makeScene('indoor', { bg: '#f4f4f0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#f0f0e8', motif: '#e0e0d8', floor: '#d8d8d0', kind: 'fleur', wains: '#8a9aa8' });
    const sh = new THREE.Group(); for (const y of [0.6, 1.5, 2.4, 3.3]) sh.add(at(box(5.6, 0.08, 0.8, '#c8b8a0'), 0, y, 0)); sh.add(at(box(5.8, 3.6, 0.1, '#e8d8c0'), 0, 1.9, -0.4)); at(sh, 0, 0, -3.4); s.add(sh);
    const flav = [['#c8323c', ['ORIGINAL']], ['#2aa05a', ['SOUR', 'CREAM']], ['#3a6ad0', ['SALT &', 'VINEGAR']], ['#ff8a3c', ['BBQ']]];
    const cans = []; for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) { const [c, l] = flav[k % 4]; const cn = can(c, l, 0.75); cn.scale.setScalar(0.9); at(cn, -2.4 + k * 0.6, 0.64 + r * 0.9, -3.3); s.add(cn); cans.push(cn); }
    const k1 = man(s, KID1), k2 = man(s, KID2), k3 = man(s, KID3); WD.hair(k2, '#5a3a24', 'bob'); WD.hair(k1, '#5a3a24', 'none'); WD.hair(k3, '#c8902a', 'none');
    const held = [can('#2aa05a', ['SOUR', 'CREAM'], 0.75), can('#c8323c', ['ORIGINAL'], 0.75)]; held.forEach((c) => s.add(c));
    const q = sign('WHICH FLAVOR?', 3.0, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 105px DejaVu Sans', cw: 1000, ch: 270 }); s.add(q);
    const stop = sign('ON THE WAY TO THE FUNERAL', 3.6, 0.6, '#ffffff', '#1a1a2a', { font: 'bold 68px DejaVu Sans', cw: 1200, ch: 200 }); s.add(stop);
    s.userData.update.push((t) => {
      at(k1.root, -1.4, 0, 0.0, 0, 0.5); at(k2.root, 1.4, 0, 0.0, 0, -0.5); at(k3.root, 0, 0, -0.6, 0, 0);
      const deb = t > 48.4;
      k1.pose({ mood: deb ? 'angry' : 'neutral', armL: [30, 10, 20], armR: deb ? [100 + 15 * Math.sin(t * 5), -10, 30] : [30, 10, 20], look: [20, 0], talk: deb && Math.sin(t * 2) > 0 }, t);
      k2.pose({ mood: deb ? 'smug' : 'neutral', armL: [30, 10, 20], armR: deb ? [100 + 15 * Math.sin(t * 5 + 2), -10, 30] : [30, 10, 20], look: [-20, 0], talk: deb && Math.sin(t * 2) <= 0 }, t);
      k3.pose({ mood: t > 49.8 ? 'shock' : 'neutral', armL: [30, 10, 20], armR: [30, 10, 20], look: [Math.sin(t * 2) * 30, 0] }, t);
      held.forEach((c, i) => { c.visible = deb; const h = (i ? k2 : k1).handPos(1); at(c, h.x, h.y - 0.25, h.z + 0.1); });
      pop(stop, t, 45.5, 47.9, 0.2, 0.5); at(stop, 0, 3.9, 0.2);
      pop(q, t, 49.6, 51.0, 0.2, 0.5); at(q, 0, 3.9, 0.2);
    });
    return s;
  }
  S.store = store();

  // ---------- GRAVE: rests inside the can ----------
  function grave() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 }); WD.clouds(s, { y: 22, z: -50, color: '#ffe0d8' });
    WD.ground(s, '#6aa84a', 200, 30, 'noise');
    for (let k = 0; k < 6; k++) { const tr = WD.tree(3.4, '#3f8a3f'); at(tr, (k % 2 ? 1 : -1) * (5 + k), 0, -6 - k * 2); s.add(tr); }
    const stone = new THREE.Group(); stone.add(at(box(1.6, 1.8, 0.35, '#9a9aa0', { rough: 0.8 }), 0, 0.9, 0)); stone.add(at(cyl(0.8, 0.8, 0.35, '#9a9aa0', { rough: 0.8, seg: 24 }), 0, 1.8, 0, Math.PI / 2));
    const eng = WD.textPlane(['FREDRIC', 'BAUR', '1918–2008'], 1.3, 1.2, { bg: '#9a9aa0', fg: '#2a2a30', font: 'bold 66px DejaVu Serif', w: 400, h: 370 }); at(eng, 0, 1.3, 0.18); stone.add(eng);
    at(stone, 0, 0, -1.0); s.add(stone);
    const C = can(); s.add(C); at(C, 0, 0, 0.0);
    const flowers = []; for (let k = 0; k < 10; k++) { const f = sph(0.11, ['#ffffff', '#ff8ab0', '#ffd23f', '#c86aff'][k % 4], { seg: 10 }); at(f, -0.9 + k * 0.2, 0.12, 0.2 + (k % 2) * 0.15); s.add(f); flowers.push(f); }
    const orig = sign('ORIGINAL', 2.0, 0.7, '#c8323c', '#ffffff', { font: 'bold 125px DejaVu Sans', border: '#ffffff', cw: 700, ch: 250 }); s.add(orig);
    const fin = sign(['INSIDE THE CAN', 'HE CREATED'], 3.0, 1.2, '#ffffff', '#c8323c', { font: 'bold 100px DejaVu Sans', border: '#c8323c', cw: 1000, ch: 400 }); s.add(fin);
    const glow = sph(0.6, '#fff0c0', { emissive: '#ffd890', ei: 1.2, seg: 16 }); glow.material = glow.material.clone(); glow.material.transparent = true; glow.material.opacity = 0.25; s.add(glow); at(glow, 0, 0.6, 0);
    s.userData.update.push((t) => {
      pop(orig, t, 52.8, 54.3, 0.2, 0.5); at(orig, 0, 1.6, 0.6);
      pop(fin, t, 55.7, 1e9, 0.25, 0.6); at(fin, 0, 3.0, 0.2);
      glow.visible = false; glow.scale.setScalar(1 + 0.1 * Math.sin(t * 3));
    });
    return s;
  }
  S.grave = grave();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  // hook: the can at the grave
  { s: 'grave', t: 0.0, from: P([0.4, 1.4, 3.2], [0, 0.8, 0], 44), to: P([0.3, 1.6, 4.4], [0, 1.0, -0.4], 46) },
  { s: 'lab', t: 4.0, from: P([0.4, 3.4, 6.6], [0, 2.6, 0], 46), to: P([0.3, 3.2, 5.6], [0, 2.6, 0], 44) },
  { s: 'lab', t: 8.3, from: P([-0.4, 2.9, 3.4], [-0.4, 1.8, -0.6], 46), to: P([-0.4, 2.8, 3.0], [-0.4, 1.8, -0.6], 44) },
  { s: 'lab', t: 11.9, from: P([0.4, 3.3, 5.6], [0, 2.8, 0.4], 44), to: P([0.3, 3.2, 5.0], [0, 2.9, 0.4], 42) },
  { s: 'design', t: 15.7, from: P([0.6, 2.4, 3.2], [0, 1.6, 0], 44), to: P([0.5, 2.3, 2.8], [0, 1.7, 0], 42) },
  { s: 'design', t: 22.5, from: P([0.4, 2.6, 4.0], [0, 2.0, 0], 44), to: P([0.3, 2.5, 3.4], [0, 2.2, 0], 42) },
  { s: 'home', t: 29.9, from: P([0.4, 3.6, 7.6], [0, 2.4, 0.4], 48), to: P([0.3, 3.4, 6.8], [0, 2.4, 0.4], 46) },
  { s: 'home', t: 34.5, from: P([0.3, 3.2, 5.2], [0, 2.9, 0.0], 44), to: P([0.3, 3.1, 4.6], [0, 2.9, 0.0], 42) },
  { s: 'home', t: 36.8, from: P([0.4, 3.6, 7.6], [0, 2.4, 0.4], 48), to: P([0.3, 3.4, 7.0], [0, 2.4, 0.4], 46) },
  { s: 'home', t: 38.5, from: P([0.3, 3.2, 5.0], [0, 2.8, 0.0], 44), to: P([0.3, 3.1, 4.4], [0, 2.8, 0.0], 42) },
  { s: 'home', t: 41.0, from: P([0.4, 3.0, 6.4], [0, 2.4, -0.6], 46), to: P([0.3, 2.9, 5.6], [0, 2.4, -0.6], 44) },
  { s: 'store', t: 45.4, from: P([0.4, 3.4, 7.6], [0, 2.4, -0.6], 48), to: P([0.3, 3.2, 6.8], [0, 2.4, -0.6], 46) },
  { s: 'store', t: 48.4, from: P([0.3, 3.2, 6.0], [0, 2.6, -0.2], 46), to: P([0.3, 3.1, 5.4], [0, 2.6, -0.2], 44) },
  { s: 'grave', t: 51.0, from: P([2.4, 2.4, 6.4], [0, 1.2, -0.4], 46), to: P([0.6, 1.8, 4.6], [0, 1.0, -0.2], 44) },
  { s: 'grave', t: 55.2, from: P([0.4, 1.8, 4.4], [0, 1.4, -0.2], 44), to: P([0.2, 2.2, 6.6], [0, 1.8, -0.4], 46) },
];
