// Joshua Norton declares himself Emperor of the United States (San Francisco, 1859).  3D scenes.
export const DUR = 58.6;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const NOR = { coat: '#24348a', pants: '#1a1a3a', buttons: '#f2c14e', hat: 'tophat', hatColor: '#1a1a22', eye: '#3a2a1a', browColor: '#5a4a3a', skin: '#f6d8c0', beard: '#6a5a4a' };
const RICH = { ...NOR, coat: '#3a3a3a', buttons: null, tie: '#c8323c' };
const ED1 = { coat: '#f4ead2', pants: '#3a3a4a', buttons: null, tie: '#3a6ad0', eye: '#3a5a8a', skin: '#f6d8c0', glasses: true };
const ED2 = { coat: '#8a5a34', pants: '#3a3a4a', buttons: null, eye: '#4a2a10', skin: '#eac4a0', mustache: '#3a2a1a', hat: 'bowler', hatColor: '#3a2a1a' };
const COP = { coat: '#1a2a5a', pants: '#1a1a2a', buttons: '#f2c14e', hat: 'postal', hatColor: '#1a2a5a', eye: '#3a5a8a', skin: '#f6d8c0', mustache: '#2a1a10' };
const SHOP = { coat: '#ffffff', pants: '#3a3a4a', apron: '#2aa05a', buttons: null, eye: '#4a2a10', skin: '#eac4a0', mustache: '#1a1a1a' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  const emperor = (s) => {
    const p = man(s, NOR);
    for (const sx of [-1, 1]) { p.g.add(at(box(0.32, 0.06, 0.26, '#f2c14e', { metal: 0.7, rough: 0.3 }), sx * 0.38, 1.72, 0)); for (let k = 0; k < 4; k++) p.g.add(at(cyl(0.012, 0.012, 0.14, '#f2c14e', { metal: 0.7 }), sx * (0.28 + k * 0.06), 1.63, 0.12)); }
    const feather = mesh(new THREE.SphereGeometry(0.3, 12, 8), mat('#e0303c', { rough: 0.7 })); feather.scale.set(0.25, 1.2, 0.35); feather.position.set(0.42, 1.25, 0.1); feather.rotation.z = -0.4; p.head.add(feather);
    const sw = WD.sword(); at(sw, -0.48, 1.0, 0.1, 0, 0, Math.PI - 0.25); sw.scale.setScalar(0.8); p.g.add(sw);
    p.g.add(at(box(0.86, 0.1, 0.86, '#c8323c'), 0, 1.0, 0, 0, Math.PI / 4)); // sash
    return p;
  };
  const street = (s) => {
    WD.ground(s, '#9a8a7a', 200, 40, 'noise');
    const cols = ['#f4c0a0', '#a8d8e8', '#f8e0a0', '#c8e0a8', '#e8b8d0', '#f4d0a0'];
    for (let k = 0; k < 6; k++) { const h = WD.house(cols[k], ['#5a3a6a', '#3a5a7a', '#8a3a3a'][k % 3], { w: 4.2, d: 5, h: 5.2, door: '#2a2a3a' }); at(h, -10.5 + k * 4.4, 0, -8); s.add(h); }
    for (const x of [-7, 7]) WD.lampPost(s, x, -3.4, false);
  };

  // ---------- STREET: the emperor ----------
  function main() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 130 }); WD.clouds(s, { y: 24, z: -40 }); street(s);
    const crate = WD.crate(1.0, null, '#a87a4a'); at(crate, 0, 0, 0.2); s.add(crate);
    const N = emperor(s); const cop = man(s, COP);
    const ppl = WD.crowd(s, 8, { x0: -5, x1: 5, z0: 2.4, z1: 4.6, seed: 22 });
    const fun = WD.crowd(s, 40, { x0: -9, x1: 9, z0: -3, z1: 5, seed: 23, scale: 0.95 });
    const title = sign(['EMPEROR OF THE', 'UNITED STATES'], 4.4, 1.5, '#ffd23f', '#24348a', { font: 'bold 120px DejaVu Sans', border: '#24348a', cw: 1200, ch: 400 }); s.add(title);
    const sf = sign(['SAN FRANCISCO', '1859'], 4.0, 1.5, '#ffffff', '#c8323c', { font: 'bold 130px DejaVu Sans', border: '#c8323c', cw: 1100, ch: 420 }); s.add(sf);
    const maj = sign('YOUR MAJESTY!', 3.4, 0.9, '#c8323c', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 1100, ch: 290 }); s.add(maj);
    const k10 = sign(['1880', '10,000 MOURNERS'], 4.0, 1.5, '#1a1a2a', '#ffffff', { font: 'bold 120px DejaVu Sans', border: '#ffffff', cw: 1200, ch: 440 }); s.add(k10);
    const coffin = new THREE.Group(); coffin.add(at(box(0.9, 0.5, 2.2, '#3a1a10', { rough: 0.4 }), 0, 0.25, 0)); coffin.add(at(box(0.92, 0.04, 0.2, '#f2c14e', { metal: 0.8 }), 0, 0.5, 0)); s.add(coffin);
    s.userData.update.push((t) => {
      const fu = t > 49.9;
      // hook on the crate, then strolling and inspecting
      if (t < 4.5) { at(N.root, 0, 0.7, 0.2); crate.visible = true; N.pose({ mood: 'happy', armL: [40, 10, 20], armR: [160, 20, 10], look: [0, 6], talk: true }, t); }
      else if (t < 10) { crate.visible = false; at(N.root, -1 + (t - 4.5) * 0.25, 0, 0.6, 0, 0.6); N.pose({ mood: 'smug', armL: [30, 10, 20], armR: [30, 10, 20], look: [0, 0], walk: t * 6 }, t); }
      else if (t < 35.8) { crate.visible = false; at(N.root, 0, 0, 0.4, 0, 0); N.pose({ mood: t > 32.8 ? 'laugh' : 'happy', armL: [40, 10, 30], armR: t > 32.8 ? [120, 20, 30] : [40, 10, 30], look: [0, 0], talk: false }, t); }
      else { crate.visible = false; at(N.root, -0.8, 0, 0.6, 0, 0.9); N.pose({ mood: 'angry', armL: [30, 10, 20], armR: [110 + 15 * Math.sin(t * 5), 10, 20], look: [0, 0], talk: true }, t); }
      N.root.visible = !fu;
      cop.root.visible = t > 35.6 && t < 40.2; at(cop.root, 1.0, 0, 0.4, 0, -1.0); cop.pose({ mood: 'shock', armL: [20, 5, 10], armR: [140, 30, 140], look: [-10, 0] }, t);
      ppl.forEach((p, k) => { p.root.visible = !fu && t > 24.9; const bow = t > 32.8 && t < 35.8; at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.PI + (p.root.position.x > 0 ? 0.3 : -0.3)); p.pose({ mood: k % 3 ? 'happy' : 'laugh', armL: bow ? [30, 10, 30] : [40, 10, 30], armR: bow ? [30, 10, 30] : (k % 2 ? [150, 30, 20] : [40, 10, 30]), look: [0, bow ? -30 : 6], lean: bow ? 30 : 0, bob: bow ? 0 : 4 }, t + k); });
      fun.forEach((p, k) => { p.root.visible = fu; at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.atan2(-p.root.position.x, -p.root.position.z + 0.0)); p.pose({ mood: 'sad', armL: [20, 5, 10], armR: [20, 5, 10], look: [0, -10] }, t + k); });
      coffin.visible = fu; at(coffin, 0, 0, 0.6, 0, 0.2);
      pop(title, t, 1.2, 4.5, 0.25, 0.72); at(title, 0, 4.9, -0.6);
      pop(sf, t, 4.8, 9.4, 0.25, 0.9); at(sf, 0, 5.2, -1.0);
      pop(maj, t, 33.0, 35.6, 0.25, 0.55); at(maj, 0.4, 3.9, 0.9);
      pop(k10, t, 51.2, 54.6, 0.25, 0.9); at(k10, 0, 5.0, -0.5);
    });
    return s;
  }
  S.main = main();

  // ---------- WAREHOUSE: the rice gamble ----------
  function rice() {
    const s = WD.makeScene('indoor', { bg: '#d8c8a0' });
    WD.room(s, { w: 16, d: 12, h: 7, wall: '#a87a4a', motif: '#986a3a', floor: '#7a5a3a', kind: 'stripe', wains: '#5a3a20' });
    const sacks = []; for (let k = 0; k < 40; k++) { const sk = sph(0.5, '#e8dcc0', { seg: 12, rough: 0.95 }); sk.scale.set(1.2, 0.7, 0.8); s.add(sk); sacks.push(sk); }
    const lab = sign('RICE', 1.4, 0.6, '#e8dcc0', '#8a3a1a', { font: 'bold 170px DejaVu Sans', cw: 500, ch: 220 }); s.add(lab);
    const N = man(s, RICH);
    const broke = sign('BROKE!', 2.6, 1.0, '#c8323c', '#ffffff', { font: 'bold 200px DejaVu Sans', border: '#ffffff', cw: 800, ch: 300 }); s.add(broke);
    s.userData.update.push((t) => {
      const gone = clamp((t - 12.4) / 1.8);
      sacks.forEach((sk, k) => { const row = Math.floor(k / 10), col = k % 10; at(sk, -4.5 + col * 1.0, 0.35 + row * 0.6, -3.6 + (row % 2) * 0.2); sk.visible = k / 40 >= gone; });
      at(lab, 0, 3.1, -3.0); lab.visible = gone < 0.6;
      at(N.root, 0.4, 0, 0.6, 0, -0.1);
      N.pose({ mood: t < 12.4 ? 'smug' : (t < 13.8 ? 'shock' : 'sad'), armL: t < 12.4 ? [60, 30, 30] : [30, 10, 20], armR: t < 12.4 ? [140, 20, 20] : [30, 10, 20], look: [0, t > 13.8 ? -15 : 0], talk: t < 12 }, t);
      pop(broke, t, 13.6, 15.4, 0.25, 0.4); at(broke, 0.7, 3.75, 1.2);
    });
    return s;
  }
  S.rice = rice();

  // ---------- NEWSPAPER OFFICE ----------
  function office() {
    const s = WD.makeScene('indoor', { bg: '#e8dcc0' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#c8b898', motif: '#b8a888', floor: '#6a4a2a', kind: 'stripe', wains: '#4a3a2a' });
    const desk = WD.desk(3.2, 1.5); at(desk, 1.2, 0, -1.4); s.add(desk);
    const press = new THREE.Group(); press.add(at(box(2.4, 2.4, 1.6, '#3a3a44', { metal: 0.6 }), 0, 1.2, 0)); press.add(at(cyl(0.5, 0.5, 2.2, '#5a5a64', { metal: 0.7 }), 0, 2.2, 0.6, 0, 0, Math.PI / 2)); at(press, -4.2, 0, -3.2); s.add(press);
    const e1 = man(s, ED1), e2 = man(s, ED2); WD.hair(e1, '#8a6a4a', 'none');
    const N = man(s, RICH); const letter = WD.paper(['I, NORTON I,', 'EMPEROR OF', 'THESE U.S.'], 0.7, 0.8, { font: 'bold 52px DejaVu Serif' }); s.add(letter);
    const paperBig = WD.paper(['THE DAILY', '— 1859 —', 'NORTON I', 'EMPEROR!'], 1.6, 2.0, { font: 'bold 70px DejaVu Serif' }); s.add(paperBig);
    const ha = sign('HA HA HA!', 2.6, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 170px DejaVu Sans', cw: 900, ch: 280 }); s.add(ha);
    s.userData.update.push((t) => {
      at(N.root, -1.2, 0, 0.6, 0, 1.0); at(e1.root, 1.4, 0.62, -2.4); e1.legs.forEach((l) => (l.rotation.x = -1.4)); at(e2.root, 2.6, 0, -0.4, 0, -1.0);
      const laugh = t > 22.4;
      N.pose({ mood: 'neutral', armL: [30, 10, 20], armR: t < 22 ? [80, 0, 20] : [30, 10, 20], look: [0, 0], talk: t > 18.6 && t < 22 }, t);
      e1.pose({ mood: laugh ? 'laugh' : 'shock', armL: [60, 10, 70], armR: laugh ? [130, 20, 40] : [60, 10, 70], look: [-30, 0], bob: laugh ? 5 : 0 }, t);
      e2.pose({ mood: laugh ? 'laugh' : 'neutral', armL: laugh ? [100, 30, 60] : [30, 10, 20], armR: laugh ? [100, 30, 60] : [30, 10, 20], look: [20, 0], bob: laugh ? 6 : 0 }, t);
      const h = N.handPos(1); letter.visible = t < 22.2; at(letter, h.x + 0.1, h.y + 0.35, h.z + 0.15, 0, 1.0, 0);
      pop(paperBig, t, 23.6, 24.9, 0.25, 1); at(paperBig, 0.4, 3.0, 1.2);
      pop(ha, t, 22.6, 24.4, 0.25, 0.6); at(ha, 1.6, 4.0, -0.6);
    });
    return s;
  }
  S.office = office();

  // ---------- SHOP: Norton's money ----------
  function shop() {
    const s = WD.makeScene('indoor', { bg: '#f4e0c0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#e8c898', motif: '#d8b888', floor: '#8a5a34', kind: 'stripe', wains: '#6a3a1a' });
    s.add(at(box(5, 1.3, 1.2, '#8a5a34', { map: WD.planksTex('#8a5a34', 2, 1) }), 0.8, 0.65, -1.2));
    for (let k = 0; k < 10; k++) s.add(at(cyl(0.18, 0.18, 0.5, ['#e0303c', '#3a6ad0', '#f2c14e', '#2aa05a'][k % 4]), -2 + (k % 5) * 0.9, 2.6 + Math.floor(k / 5) * 1.0, -4.2));
    for (const y of [2.3, 3.3]) s.add(at(box(5, 0.08, 0.6, '#6a3a1a'), -0.2, y, -4.2));
    const keeper = man(s, SHOP); const N = emperor(s);
    const note = WD.counter(1.8, 0.9, { bg: '#e8f0d8', fg: '#2a5a2a', font: 'bold 110px DejaVu Serif', cw: 700 }); note.set('50¢', 'NORTON I · EMPEROR'); s.add(note);
    const ok = sign('ACCEPTED ✓', 2.4, 0.7, '#2aa05a', '#ffffff', { font: 'bold 130px DejaVu Sans', border: '#ffffff', cw: 900, ch: 260 }); s.add(ok);
    s.userData.update.push((t) => {
      at(keeper.root, 1.4, 0, -2.4, 0, -0.3); at(N.root, -0.6, 0, 0.4, 0, 0.6);
      keeper.pose({ mood: t > 42.6 ? 'happy' : 'neutral', armL: [30, 10, 20], armR: t > 42.4 ? [80, -10, 30] : [30, 10, 20], look: [-20, 0], talk: t > 42.6 }, t);
      N.pose({ mood: 'smug', armL: [30, 10, 20], armR: t < 42.4 ? [80, -10, 30] : [30, 10, 20], look: [20, 0] }, t);
      const h = t < 42.4 ? N.handPos(1) : keeper.handPos(1); at(note, h.x, h.y + 0.4, h.z + 0.2, 0, 0.2, 0); note.scale.setScalar(0.5);
      pop(ok, t, 43.0, 44.6, 0.2, 0.55); at(ok, 0.4, 3.8, -0.4);
    });
    return s;
  }
  S.shop = shop();

  // ---------- DECREES ----------
  function decree() {
    const s = WD.makeScene('sunset', { fogNear: 40, fogFar: 130 }); street(s);
    const N = emperor(s);
    const d1 = WD.paper(['DECREE', '', 'CONGRESS:', 'DISSOLVE!', '— NORTON I'], 1.6, 2.0, { font: 'bold 64px DejaVu Serif' }); s.add(d1);
    const d2 = WD.paper(['DECREE', '', 'BUILD A BRIDGE', 'TO OAKLAND!', '— NORTON I'], 1.6, 2.0, { font: 'bold 56px DejaVu Serif' }); s.add(d2);
    const ign = sign('IGNORED', 2.4, 0.8, '#5a5a64', '#ffffff', { font: 'bold 170px DejaVu Sans', border: '#ffffff', cw: 850, ch: 280 }); s.add(ign);
    s.userData.update.push((t) => {
      at(N.root, 1.2, 0, 0.6, 0, -0.4); N.pose({ mood: t > 46.4 && t < 47.2 ? 'angry' : 'smug', armL: [30, 10, 20], armR: [130 + 10 * Math.sin(t * 4), 20, 20], look: [-20, 0], talk: true }, t);
      pop(d1, t, 44.6, 47.4, 0.25, 0.9); at(d1, -0.7, 3.0, 0.4, 0, 0.25, -0.05);
      pop(ign, t, 46.4, 47.4, 0.15, 0.6); at(ign, -0.7, 3.0, 0.6, 0, 0.25, -0.25);
      pop(d2, t, 47.4, 50.0, 0.25, 0.9); at(d2, -0.7, 3.0, 0.4, 0, 0.25, 0.05);
    });
    return s;
  }
  S.decree = decree();

  // ---------- BAY: the bridge he ordered ----------
  function bay() {
    const s = WD.makeScene('sunset', { fogNear: 60, fogFar: 220 }); WD.clouds(s, { y: 30, z: -80 });
    const sea = mesh(new THREE.PlaneGeometry(400, 400), mat('#3a6ab8', { rough: 0.25, metal: 0.2 })); sea.rotation.x = -Math.PI / 2; s.add(sea);
    WD.mountains(s, { z: -110, h: 22, color: '#6a5a8a', snow: '#f0c0d0' });
    const br = new THREE.Group(); const segs = [];
    for (let k = 0; k < 14; k++) { const sg = at(box(6, 0.6, 2.4, '#c8ccd4', { metal: 0.6, rough: 0.4 }), -39 + k * 6, 6, 0); br.add(sg); segs.push(sg); }
    const towers = []; for (const x of [-24, 0, 24]) { const tw = new THREE.Group(); for (const z of [-1.1, 1.1]) tw.add(at(box(0.8, 18, 0.8, '#d8dce4', { metal: 0.6, rough: 0.4 }), 0, 9, z)); tw.add(at(box(0.8, 0.8, 3.0, '#d8dce4'), 0, 16, 0)); at(tw, x, 0, 0); br.add(tw); towers.push(tw); }
    const cab = []; for (const x0 of [-36, -12, 12]) { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector3(x0 + u * 24, 17.5 - Math.sin(u * Math.PI) * 10, 1.2)); } const c = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.12, 6), mat('#d8dce4', { metal: 0.7 })); br.add(c); cab.push(c); const c2 = c.clone(); c2.position.z = -2.4; br.add(c2); cab.push(c2); }
    at(br, 0, 0, -22, 0, 0.35); s.add(br);
    const lab = sign(['BAY BRIDGE', '1936'], 3.6, 1.5, '#ffd23f', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 1000, ch: 420 }); s.add(lab);
    const ghost = WD.textPlane(['ORDERED BY', 'NORTON I'], 3.6, 1.4, { bg: '#24348a', fg: '#ffd23f', font: 'bold 120px DejaVu Sans', border: '#ffd23f', w: 1000, h: 400 }); s.add(ghost);
    const conf = WD.confetti(s, { n: 300, cx: 0, cy: 3, cz: -4, w: 16, h: 8, d: 6 });
    s.userData.update.push((t) => {
      const g = clamp((t - 55.2) / 2.0);
      segs.forEach((sg, k) => { sg.visible = k / 14 < g * 1.05; }); towers.forEach((tw, k) => { tw.scale.y = clamp(g * 3 - k * 0.5); tw.visible = tw.scale.y > 0.01; }); cab.forEach((c) => (c.visible = g > 0.85));
      pop(lab, t, 56.4, 1e9, 0.25, 0.8); at(lab, -1.2, 4.6, 0);
      pop(ghost, t, 57.4, 1e9, 0.25, 0.8); at(ghost, 1.0, 2.6, 0.4);
      conf.visible = t > 57.4; if (conf.visible) conf.userData.update(t);
    });
    return s;
  }
  S.bay = bay();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'main', t: 0.0, from: P([0.6, 3.6, 7.5], [0, 3.2, 0.2], 46), to: P([0.4, 3.4, 6.2], [0, 3.1, 0.2], 44) },
  { s: 'main', t: 4.5, from: P([-6, 6, 14], [0, 3.0, -2], 48), to: P([-2, 5, 12], [0, 3.0, -2], 46) },
  { s: 'main', t: 7.0, from: P([1.8, 3.2, 6.0], [0.0, 2.9, 0.6], 42), to: P([1.5, 3.15, 5.4], [0.0, 2.9, 0.6], 40) },
  { s: 'rice', t: 10.0, from: P([1.6, 3.6, 7.0], [0, 2.4, -1.4], 46), to: P([1.2, 3.4, 6.0], [0, 2.4, -1.4], 44) },
  { s: 'rice', t: 12.9, from: P([0.9, 3.2, 5.2], [0.4, 2.9, 0.6], 42), to: P([0.8, 3.15, 4.8], [0.4, 2.9, 0.6], 40) },
  { s: 'office', t: 15.3, from: P([1.6, 3.8, 7.0], [0, 2.6, -0.6], 46), to: P([1.2, 3.6, 6.0], [0, 2.6, -0.6], 44) },
  { s: 'office', t: 18.5, from: P([1.0, 3.3, 4.4], [-1.0, 2.9, 0.6], 44), to: P([0.8, 3.25, 4.0], [-1.0, 2.9, 0.6], 42) },
  { s: 'office', t: 22.3, from: P([0.6, 3.6, 6.0], [1.6, 2.6, -1.2], 44), to: P([0.6, 3.4, 5.2], [1.6, 2.6, -1.2], 42) },
  { s: 'office', t: 23.6, from: P([0.4, 3.0, 4.6], [0.4, 3.0, 1.2], 44), to: P([0.4, 3.0, 4.2], [0.4, 3.0, 1.2], 42) },
  { s: 'main', t: 24.9, from: P([0, 4.0, 10], [0, 2.6, 0], 46), to: P([0, 3.6, 8.5], [0, 2.6, 0], 44) },
  { s: 'main', t: 27.4, from: P([0, 2.8, 5.4], [0, 2.4, 0.4], 44), to: P([0, 3.3, 5.0], [0, 3.0, 0.4], 42) },
  { s: 'main', t: 29.6, from: P([0.5, 3.3, 5.2], [0, 3.0, 0.4], 42), to: P([0.4, 3.3, 4.8], [0, 3.05, 0.4], 40) },
  { s: 'main', t: 32.8, from: P([2.8, 3.2, -2.8], [0, 1.6, 3.4], 50), to: P([2.4, 3.0, -2.4], [0, 1.6, 3.4], 48) },
  { s: 'main', t: 35.8, from: P([0.2, 3.3, 6.2], [0.1, 2.9, 0.5], 46), to: P([0.2, 3.2, 5.4], [0.1, 2.9, 0.5], 44) },
  { s: 'shop', t: 40.2, from: P([0.6, 3.4, 5.6], [0.4, 2.6, -0.8], 46), to: P([0.4, 3.3, 4.8], [0.4, 2.6, -0.8], 44) },
  { s: 'decree', t: 44.5, from: P([0.4, 3.3, 7.0], [0.2, 2.9, 0.4], 46), to: P([0.3, 3.2, 6.2], [0.2, 2.9, 0.4], 44) },
  { s: 'main', t: 49.9, from: P([0, 9.5, 14], [0, 1.0, 0.4], 48), to: P([0, 8.5, 12], [0, 1.0, 0.4], 46) },
  // payoff: the bridge he ordered
  { s: 'bay', t: 54.6, from: P([-5, 4, 12], [0, 6, -20], 50), to: P([-3, 3.6, 10], [0, 5.4, -20], 48) },
];
