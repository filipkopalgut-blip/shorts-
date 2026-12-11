// The Great Emu War (Western Australia, 1932).  3D scenes.
export const DUR = 59.4;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const KHAKI = '#8a7a4a';
const MAJ = { coat: KHAKI, pants: '#6a5a34', buttons: '#f2c14e', hat: 'postal', hatColor: '#6a5a34', eye: '#3a5a8a', browColor: '#5a3a24', skin: '#f6d8c0', mustache: '#5a3a24' };
const SOL = { coat: KHAKI, pants: '#6a5a34', buttons: '#5a4a24', hat: 'cap', hatColor: '#6a5a34', eye: '#4a2a10', skin: '#f0c8a8' };
const FARM = { coat: '#f4ead2', pants: '#3a5a8a', apron: '#8a5a34', buttons: null, hat: 'cap', hatColor: '#c89a4a', eye: '#3a5a8a', skin: '#eac4a0', beard: '#8a6a4a' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign, lerp } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  // cartoon emu (faces +z): .pose({run, peck, look, up}, t)
  function emu(sc = 1) {
    const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); g.scale.setScalar(sc);
    const fur = mat('#4a3a2e', { rough: 0.95 }), skin = mat('#7a8aa8', { rough: 0.6 }), leg = mat('#5a5a62', { rough: 0.6 });
    const body = new THREE.Group(); body.position.y = 1.35; g.add(body);
    const b = mesh(new THREE.SphereGeometry(0.5, 22, 14), fur); b.scale.set(0.85, 0.8, 1.2); body.add(b);
    for (let k = 0; k < 4; k++) { const f = mesh(new THREE.SphereGeometry(0.22, 10, 8), fur); f.position.set((k - 1.5) * 0.18, -0.25, -0.35); f.scale.set(0.7, 1.2, 0.8); body.add(f); }
    const neck = new THREE.Group(); neck.position.set(0, 0.25, 0.42); body.add(neck);
    neck.add(at(cyl(0.07, 0.11, 0.85, '#7a8aa8'), 0, 0.4, 0.05, 0.12));
    const head = new THREE.Group(); head.position.set(0, 0.85, 0.12); neck.add(head);
    head.add(mesh(new THREE.SphereGeometry(0.14, 16, 12), skin));
    const beak = mesh(new THREE.ConeGeometry(0.06, 0.2, 10), mat('#2a2a2a')); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.03, 0.2); head.add(beak);
    for (const sx of [-1, 1]) { head.add(at(sph(0.065, '#ffffff', { seg: 12 }), sx * 0.08, 0.04, 0.09)); head.add(at(sph(0.032, '#1a1a1a', { seg: 10 }), sx * 0.09, 0.04, 0.145)); }
    head.add(at(sph(0.1, '#3a2e24', { seg: 10 }), 0, 0.1, -0.04, 0, 0, 0, [1, 0.5, 1.2]));
    const legs = []; for (const sx of [-1, 1]) { const l = new THREE.Group(); l.position.set(sx * 0.18, 1.05, 0); g.add(l); const m1 = mesh(new THREE.CylinderGeometry(0.05, 0.04, 1.0, 8), leg); m1.position.y = -0.5; l.add(m1); for (const a of [-0.45, 0, 0.45]) { const toe = mesh(new THREE.BoxGeometry(0.04, 0.03, 0.2), leg); toe.position.set(Math.sin(a) * 0.08, -1.0, Math.cos(a) * 0.08); toe.rotation.y = a; l.add(toe); } legs.push(l); }
    const E = { root, g, body, neck, head, legs };
    E.pose = (q = {}, t = 0) => {
      const { run = 0, peck = 0, look = 0, up = 0, sp = 14 } = q; const ph = t * sp + (E.seed || 0);
      legs[0].rotation.x = Math.sin(ph) * 0.8 * run; legs[1].rotation.x = -Math.sin(ph) * 0.8 * run;
      body.position.y = 1.35 + Math.abs(Math.sin(ph)) * 0.12 * run;
      body.rotation.x = run * 0.25;
      const pk = peck * (0.5 + 0.5 * Math.sin(t * 6 + (E.seed || 0)));
      neck.rotation.x = run * 0.5 + pk * 1.9 - up * 0.25; head.rotation.y = look; head.rotation.x = -pk * 0.6;
    };
    E.pose(); return E;
  }
  function mg() { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const a = k * 2.094; g.add(at(cyl(0.03, 0.03, 0.9, '#2a2a2a'), Math.sin(a) * 0.25, 0.4, Math.cos(a) * 0.25, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5)); }
    const gun = new THREE.Group(); gun.position.y = 0.85; g.add(gun); gun.add(at(box(0.18, 0.2, 0.6, '#3a3a3a', { metal: 0.6 }), 0, 0, 0)); gun.add(at(cyl(0.08, 0.08, 0.7, '#4a4a3a', { metal: 0.5 }), 0, 0.02, 0.6, Math.PI / 2)); gun.add(at(cyl(0.025, 0.025, 0.35, '#1a1a1a'), 0, 0.02, 1.1, Math.PI / 2));
    const fl = sph(0.14, '#fff0a0', { emissive: '#ffb030', ei: 5, seg: 10 }); fl.position.set(0, 0.02, 1.32); gun.add(fl); g.userData.flash = fl; g.userData.gun = gun; return g; }

  function outback() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 180 }); WD.clouds(s, { y: 26, z: -70 });
    WD.ground(s, '#c87a4a', 300, 40, 'noise'); WD.mountains(s, { z: -110, h: 14, color: '#b06a4a', snow: '#c87a4a' });
    // wheat field: instanced stalks around origin
    const N = 2600; const wg = new THREE.ConeGeometry(0.08, 1.0, 5); wg.translate(0, 0.5, 0);
    const wheat = new THREE.InstancedMesh(wg, mat('#e8c048', { rough: 0.8 }), N); s.add(wheat);
    const pts = []; let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < N; k++) pts.push([(r() - 0.5) * 30, -4 - r() * 22, 0.7 + r() * 0.5, r() * 6]);
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3();
    const setWheat = (trample) => { pts.forEach((p, k) => { const tr = trample(p[0], p[1]); E3.set(tr * 1.3, p[3], 0); Q.setFromEuler(E3); V.set(p[0], 0, p[1]); SC.set(1, p[2] * (1 - tr * 0.6), 1); M4.compose(V, Q, SC); wheat.setMatrixAt(k, M4); }); wheat.instanceMatrix.needsUpdate = true; };
    for (let k = 0; k < 10; k++) s.add(at(box(0.1, 1.1, 0.1, '#8a6a4a'), -15 + k * 3.3, 0.55, -3.2)); s.add(at(box(30, 0.06, 0.05, '#8a6a4a'), 0, 0.9, -3.2));
    const shack = WD.house('#c8b890', '#8a8a8a', { w: 5, d: 4, h: 3.0, door: '#6a4a2a' }); at(shack, -12, 0, -30); s.add(shack);
    // people
    const F = man(s, FARM); const F2 = man(s, { ...FARM, coat: '#c8d8f0', beard: null, mustache: '#5a3a24' });
    const MJ = man(s, MAJ); const S1 = man(s, SOL), S2 = man(s, { ...SOL, skin: '#f6d8c0', mustache: '#3a2a1a' });
    const g1 = mg(), g2 = mg(); s.add(g1); s.add(g2);
    const crates = []; for (let k = 0; k < 3; k++) { const c = WD.crate(0.7, 'AMMO', '#6a7a4a'); s.add(c); crates.push(c); }
    const tk = WD.truck('#6a7a4a'); s.add(tk); const g3 = mg(); s.add(g3);
    // emus
    const flock = []; for (let k = 0; k < 34; k++) { const e = emu(0.9 + (k % 5) * 0.05); e.seed = k * 1.7; s.add(e.root); flock.push(e); }
    const look = emu(1.25); look.seed = 3; s.add(look.root);
    const dust = []; for (let k = 0; k < 16; k++) { const d = sph(0.35, '#d8a878', { seg: 8 }); d.material = d.material.clone(); d.material.transparent = true; s.add(d); dust.push(d); }
    // signs
    const won = sign('THE BIRDS WON', 3.2, 0.8, '#c8323c', '#ffffff', { font: 'bold 115px DejaVu Sans', border: '#ffffff', cw: 1100, ch: 280 }); s.add(won);
    const yr = sign(['AUSTRALIA', '1932'], 3.0, 1.4, '#ffffff', '#24348a', { font: 'bold 150px DejaVu Sans', border: '#24348a', cw: 900, ch: 420 }); s.add(yr);
    const wh = sign(['VETERANS', 'GROW WHEAT'], 3.0, 1.3, '#ffd23f', '#1a1a2a', { font: 'bold 105px DejaVu Sans', cw: 900, ch: 390 }); s.add(wh);
    const cnt = WD.counter(3.0, 1.1, { bg: '#1a1a2a', fg: '#ffd23f', font: 'bold 150px DejaVu Sans', cw: 900 }); s.add(cnt);
    const help = sign('HELP!', 1.8, 0.8, '#ffffff', '#c8323c', { font: 'bold 190px DejaVu Sans', border: '#c8323c', cw: 650, ch: 290 }); s.add(help);
    const arm = sign(['2 SOLDIERS', '2 MACHINE GUNS', '10,000 ROUNDS'], 3.2, 1.8, '#4a5a34', '#ffffff', { font: 'bold 92px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 560 }); s.add(arm);
    const easy = sign('A FEW DAYS?', 2.6, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 900, ch: 280 }); s.add(easy);
    const fast = sign(['FAST · TOUGH', 'CLEVER'], 3.0, 1.3, '#ffd23f', '#1a1a2a', { font: 'bold 108px DejaVu Sans', cw: 900, ch: 390 }); s.add(fast);
    const kmh = sign('50 KM/H', 2.4, 0.9, '#c8323c', '#ffffff', { font: 'bold 180px DejaVu Sans', border: '#ffffff', cw: 850, ch: 320 }); s.add(kmh);
    const aim = sign("CAN'T AIM!", 2.6, 0.9, '#ffffff', '#c8323c', { font: 'bold 160px DejaVu Sans', border: '#c8323c', cw: 900, ch: 310 }); s.add(aim);
    const lk = sign('LOOKOUT', 2.2, 0.7, '#24348a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 800, ch: 260 }); s.add(lk);
    const ret = WD.counter(2.8, 0.9, { bg: '#ffffff', fg: '#c8323c', font: 'bold 130px DejaVu Sans', cw: 900 }); s.add(ret);
    const bul = WD.counter(3.0, 1.1, { bg: '#1a1a2a', fg: '#ff6a5a', font: 'bold 150px DejaVu Sans', cw: 900 }); s.add(bul);
    const still = sign('STILL THERE', 2.8, 0.8, '#2aa05a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 290 }); s.add(still);
    const news = WD.paper(['DAILY NEWS', '— 1932 —', 'AUSTRALIA', 'LOSES THE', 'EMU WAR!'], 2.0, 2.4, { font: 'bold 46px DejaVu Serif' }); s.add(news);
    const lost = sign(['EMUS 1', 'ARMY 0'], 2.6, 1.3, '#c8323c', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 800, ch: 400 }); s.add(lost);
    const conf = WD.confetti(s, { n: 260, cx: 0, cy: 2, cz: -8, w: 16, h: 8, d: 8 });
    // flock home positions (in field) and scatter directions
    const home = flock.map((e, k) => [((k * 37) % 23 - 11) * 1.1, -8 - ((k * 13) % 11) * 1.4]);
    s.userData.update.push((t) => {
      // phases
      const arrive = clamp((t - 12.7) / 2.5), trample = clamp((t - 15.4) / 3.0);
      setWheat((x, z) => { if (t < 15.4) return 0; return clamp(trample * 1.4 - Math.abs(Math.sin(x * 1.3 + z * 0.7)) * 0.8); });
      const attack = t > 31.5 && t < 36.8, truckT = t > 37.1 && t < 42.5, lookT = t > 42.5 && t < 46.5;
      flock.forEach((e, k) => {
        const [hx, hz] = home[k]; let x = hx, z = hz, ry = (k % 7) * 0.9, run = 0, peck = 0.6;
        if (t < 4.1) { x = hx * 0.6 + 2; z = hz * 0.5 - 2; peck = 0; run = 0.3; ry = Math.PI + 0.3; }
        else if (t < 12.7) { e.root.visible = false; return; }
        else if (t < 15.4) { x = hx + (1 - arrive) * 30; ry = -Math.PI / 2; run = 1; peck = 0; }
        else if (attack || truckT) { const a = k * 2.399; const u = attack ? (t - 32.8) : (t - 37.1) * 0.7; const d = clamp(u) * 6 + Math.max(0, u) * 4; x = hx + Math.cos(a) * d; z = hz + Math.sin(a) * d; ry = Math.atan2(Math.cos(a), Math.sin(a)); run = u > 0 ? 1 : 0; peck = u > 0 ? 0 : 0.4; }
        else if (t > 53.8) { peck = 0; run = 0; ry = 0; }
        e.root.visible = true; at(e.root, x, 0, z, 0, ry); e.pose({ run, peck, up: t > 53.8 ? 1 : 0, sp: 16 }, t);
        if (t > 53.8) e.root.position.y = Math.abs(Math.sin(t * 5 + k)) * 0.4;
      });
      look.root.visible = lookT; at(look.root, 2.5, 0, -6, 0, Math.sin(t * 0.8) * 0.8); look.pose({ up: 1, look: Math.sin(t * 1.6) * 0.6 }, t);
      // farmers
      F.root.visible = F2.root.visible = t > 7.2 && t < 19.7;
      at(F.root, -0.8, 0, 0.6, 0, 0.3); F.pose({ mood: t > 14 ? 'shock' : 'happy', armL: t > 17.8 ? [150, 30, 30] : [30, 10, 20], armR: t > 17.8 ? [150, 30, 30] : [30, 10, 20], look: [t > 13 && t < 17.8 ? 30 : 0, 0], talk: t > 17.8 }, t);
      at(F2.root, 0.9, 0, 0.2, 0, -0.3); F2.pose({ mood: t > 14 ? 'angry' : 'happy', armL: [30, 10, 20], armR: t > 16 ? [150, 20, 20] : [30, 10, 20], look: [t > 13 ? 30 : 0, 0] }, t);
      // army
      const armyOn = t < 4.1 || (t > 19.7 && t < 53.8);
      const retreatX = t > 47.6 && t < 53.8 ? (t < 48.4 ? (t - 47.6) * 8 : t < 49.1 ? (49.1 - t) / 0.7 * 6.4 : clamp((t - 49.2) / 0.6) * 6.4) : 0;
      [MJ, S1, S2].forEach((p) => (p.root.visible = armyOn && !truckT));
      g1.visible = g2.visible = armyOn && !truckT && t < 47.6; crates.forEach((c) => (c.visible = t > 20.5 && t < 31.5));
      const firing = t < 4.1 ? t > 1.6 : attack;
      at(MJ.root, -2.6 - retreatX, 0, 2.8, 0, retreatX > 0 ? -1.57 : 0.4); MJ.pose({ mood: t > 33 ? 'shock' : 'smug', armL: [30, 10, 20], armR: t > 21 && t < 28.6 ? [150, 20, 20] : [30, 10, 20], look: [0, 0], talk: t > 25 && t < 28.6, walk: retreatX > 0 && retreatX < 6.3 ? t * 10 : 0 }, t);
      const face = t > 19.7 && t < 28.7 ? 0 : Math.PI; at(S1.root, -0.6 - retreatX, 0.0, 3.0, 0, retreatX > 0 ? -1.57 : face); S1.pose({ mood: firing ? 'angry' : (t > 33 ? 'shock' : 'neutral'), armL: [80, -10, 20], armR: [80, -10, 20], look: [0, -10], walk: retreatX > 0 && retreatX < 6.3 ? t * 10 : 0 }, t);
      at(S2.root, 1.6 - retreatX, 0, 3.2, 0, retreatX > 0 ? -1.57 : face); S2.pose({ mood: firing ? 'angry' : (t > 33 ? 'shock' : 'neutral'), armL: [80, -10, 20], armR: [80, -10, 20], look: [0, -10], walk: retreatX > 0 && retreatX < 6.3 ? t * 10 : 0 }, t);
      at(g1, -0.6, 0, 2.1, 0, Math.PI + Math.sin(t * 3) * 0.3 * (firing ? 1 : 0)); at(g2, 1.6, 0, 2.3, 0, Math.PI - Math.sin(t * 3.3) * 0.3 * (firing ? 1 : 0));
      [g1, g2].forEach((g, k) => { g.userData.flash.visible = firing && Math.sin(t * 60 + k) > 0.2; });
      crates.forEach((c, k) => at(c, -3.6 + k * 0.75, 0, 3.6, 0, 0.2));
      // truck chase
      tk.visible = g3.visible = truckT; { const x = -10 + (t - 37.1) * 4; const bump = Math.sin(t * 9) * 0.12 + Math.sin(t * 13) * 0.07; at(tk, x, Math.abs(bump), -6, bump, 0, bump * 0.6); at(g3, x - 1.6, 1.05 + Math.abs(bump), -6, bump * 2, Math.PI / 2 + Math.sin(t * 7) * 0.6, 0); g3.userData.flash.visible = Math.sin(t * 50) > 0.3; }
      // dust puffs where bullets land (always away from the birds)
      dust.forEach((d, k) => { const v = ((t * 2 + k / 16) % 1); const on = firing || truckT; d.visible = on && v < 0.9; at(d, ((k * 53) % 21 - 10) * 1.2, 0.3 + v * 0.6, -6 - ((k * 29) % 9) * 1.6, 0, 0, 0, 0.5 + v * 1.2); d.material.opacity = 0.7 * (1 - v); });
      // signs
      pop(won, t, 2.3, 4.1, 0.2, 0.55); at(won, 1.4, 4.2, 1.4, 0, 0.6);
      pop(yr, t, 4.4, 7.2, 0.25, 1.6); at(yr, 0, 6.2, -2);
      pop(wh, t, 9.8, 12.6, 0.25, 0.55); at(wh, 0.1, 3.9, 0.4);
      cnt.visible = t > 13.2 && t < 15.3; if (cnt.visible) cnt.set(Math.round(20000 * clamp((t - 13.2) / 1.0)).toLocaleString('en-US'), 'EMUS'); at(cnt, 0, 4.8, 0); cnt.scale.setScalar(1.3);
      pop(help, t, 18.6, 19.7, 0.2, 0.55); at(help, 0, 3.9, 0.6);
      pop(arm, t, 21.4, 24.9, 0.25, 0.6); at(arm, -0.6, 4.5, 2.0);
      pop(easy, t, 27.4, 28.7, 0.2, 0.42); at(easy, -2.6, 3.75, 3.2);
      pop(fast, t, 29.4, 31.5, 0.25, 0.7); at(fast, 0, 4.4, -6);
      pop(kmh, t, 35.5, 37.1, 0.2, 0.8); at(kmh, 0, 4.0, -6);
      pop(aim, t, 41.3, 42.5, 0.2, 0.8); at(aim, -1, 4.6, -5);
      pop(lk, t, 43.6, 46.5, 0.2, 0.45); at(lk, 2.5, 3.6, -5.6);
      ret.visible = t > 47.5 && t < 50.2; if (ret.visible) ret.set(t < 48.4 ? 'RETREAT' : t < 49.1 ? 'ATTACK' : 'RETREAT', t < 49.1 ? '' : 'AGAIN'); at(ret, -2, 4.4, 2.6); ret.scale.setScalar(0.7);
      bul.visible = t > 50.6 && t < 52.8; if (bul.visible) bul.set(Math.round(9860 * clamp((t - 50.7) / 1.1)).toLocaleString('en-US'), 'BULLETS FIRED'); at(bul, 0, 4.8, -2); bul.scale.setScalar(0.85);
      pop(still, t, 52.7, 53.8, 0.2, 0.7); at(still, 0, 4.2, -4);
      news.visible = t > 54.4; { const u = ease(t, 54.4, 0.8); at(news, 0, 3.4, 1.0, 0, 0, (1 - u) * 8); news.scale.setScalar(0.3 + u * 0.5); }
      pop(lost, t, 57.9, 1e9, 0.25, 0.6); at(lost, 0, 5.0, 0.8);
      conf.visible = t > 57.9; if (conf.visible) conf.userData.update(t);
    });
    return s;
  }
  S.outback = outback();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  // hook: soldiers vs birds
  { s: 'outback', t: 0.0, from: P([6.6, 3.6, 9.6], [0, 2.0, -2], 48), to: P([6.0, 3.5, 8.8], [0, 2.0, -2], 46) },
  { s: 'outback', t: 4.1, from: P([0, 9, 22], [0, 3, -6], 50), to: P([0, 8, 19], [0, 3, -6], 50) },
  { s: 'outback', t: 7.2, from: P([0.2, 3.4, 7.6], [0.1, 2.5, 0.2], 46), to: P([0.2, 3.3, 6.8], [0.1, 2.5, 0.2], 44) },
  { s: 'outback', t: 12.6, from: P([0, 6, 14], [4, 1.6, -9], 50), to: P([0, 5.5, 12], [0, 1.6, -9], 50) },
  { s: 'outback', t: 17.2, from: P([0.2, 3.4, 7.4], [0.1, 2.5, 0.2], 46), to: P([0.2, 3.3, 6.8], [0.1, 2.5, 0.2], 44) },
  { s: 'outback', t: 19.7, from: P([-1, 3.8, 10.2], [-0.6, 2.4, 2.6], 48), to: P([-0.8, 3.6, 9.0], [-0.6, 2.4, 2.6], 46) },
  { s: 'outback', t: 25.0, from: P([-2.0, 3.1, 8.6], [-2.6, 2.7, 2.8], 42), to: P([-2.0, 3.05, 7.8], [-2.6, 2.7, 2.8], 40) },
  { s: 'outback', t: 28.7, from: P([0, 3.0, 1.0], [0, 2.6, -10], 46), to: P([0, 2.9, 0], [0, 2.6, -10], 44) },
  { s: 'outback', t: 31.5, from: P([6.4, 4.0, 9.4], [0, 1.8, -3], 50), to: P([6.0, 3.8, 8.8], [0, 1.8, -3], 48) },
  { s: 'outback', t: 33.4, from: P([0, 12, 10], [0, 0, -9], 52), to: P([0, 14, 8], [0, 0, -9], 54) },
  { s: 'outback', t: 37.1, from: P([-6, 3.2, 4], [-8, 1.8, -6], 46), to: P([4, 3.2, 4], [2, 1.8, -6], 46) },
  { s: 'outback', t: 42.5, from: P([3.2, 3.0, -1.0], [2.5, 2.4, -6], 46), to: P([3.0, 2.9, -1.6], [2.5, 2.6, -6], 44) },
  { s: 'outback', t: 46.5, from: P([-1, 5.4, 12], [-2, 2.4, 2.8], 48), to: P([-1, 5.2, 11], [-2, 2.4, 2.8], 48) },
  { s: 'outback', t: 50.3, from: P([0, 4, 6], [0, 2.4, -6], 50), to: P([0, 3.6, 5], [0, 2.4, -6], 48) },
  { s: 'outback', t: 53.8, from: P([0, 3.4, 5.6], [0, 3.2, 0.8], 46), to: P([0, 3.6, 7.0], [0, 3.4, 0.8], 48) },
];
