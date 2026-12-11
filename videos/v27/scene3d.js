// Hiroo Onoda keeps fighting on Lubang island, 1944-1974.  3D scenes.
export const DUR = 58.9;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const ONO = { coat: '#6a6a3a', pants: '#5a5a32', buttons: '#c8a838', hat: 'cap', hatColor: '#5a5a32', eye: '#2a1a10', browColor: '#1a1a1a', skin: '#e8c098' };
const CMD = { coat: '#5a5a30', pants: '#4a4a2a', buttons: '#d8b040', hat: 'cap', hatColor: '#4a4a2a', eye: '#2a1a10', browColor: '#1a1a1a', skin: '#e8c098', mustache: '#1a1a1a' };
const OLD = { coat: '#3a3a44', pants: '#2a2a34', buttons: null, tie: '#8a1a2a', eye: '#2a1a10', browColor: '#d8d8d8', skin: '#e8c098', glasses: true };
const SUZ = { coat: '#e0303c', pants: '#2a4a8a', buttons: null, eye: '#2a1a10', browColor: '#1a1a1a', skin: '#e8c098' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign } = WD;
  const S = {};
  const soldier = (s, C = ONO) => { const p = WD.person(C); s.add(p.root); return p; };
  const holdRifle = (p, r, t) => { const h = p.handPos(1); r.position.set(h.x - 0.1, h.y + 0.05, h.z + 0.15); r.rotation.set(-1.1, 0.2, 0.3); };

  // ---------- HQ 1944: the orders ----------
  function hq() {
    const s = WD.makeScene('indoor', { bg: '#d8c8a0' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#b8a878', motif: '#a89868', floor: '#7a5a3a', kind: 'stripe', wains: '#5a4a2a' });
    const map = WD.dynTex(1000, 760); const mm = mesh(new THREE.PlaneGeometry(4.4, 3.3), WD.screenMat(map, 0.5), { cast: false }); at(mm, -1.6, 3.3, -4.9); s.add(mm);
    s.add(at(box(4.7, 3.6, 0.08, '#5a3a20'), -1.6, 3.3, -4.96));
    map.draw((x, w, h) => {
      x.fillStyle = '#4aa0d8'; x.fillRect(0, 0, w, h); x.fillStyle = '#7ac85a';
      const blob = (cx, cy, rx, ry, rot) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot, 0, 7); x.fill(); };
      blob(380, 230, 120, 200, 0.3); blob(470, 520, 150, 110, -0.4); blob(640, 610, 90, 60, 0.2); blob(250, 470, 40, 26, 0);
      x.strokeStyle = '#e0303c'; x.lineWidth = 12; x.beginPath(); x.arc(250, 470, 70, 0, 7); x.stroke();
      x.fillStyle = '#1a1a2a'; x.font = 'bold 64px DejaVu Sans'; x.fillText('PHILIPPINES', 470, 120); x.fillStyle = '#e0303c'; x.font = 'bold 70px DejaVu Sans'; x.fillText('LUBANG', 60, 600);
    });
    const desk = WD.desk(3.0, 1.4); at(desk, 3.8, 0, -3.4); s.add(desk);
    const cmd = soldier(s, CMD); const ono = soldier(s);
    const o1 = sign('NEVER SURRENDER', 5.0, 0.95, '#e0303c', '#ffffff', { border: '#ffffff', cw: 1400, ch: 270 }); s.add(o1);
    const o2 = sign('WE WILL COME BACK FOR YOU', 5.4, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 110px DejaVu Sans', cw: 1600, ch: 240 }); s.add(o2);
    const yr = WD.counter(2.4, 1.0); yr.set('1944'); s.add(yr);
    WD.pointLamp(s, 0, 5.4, 1, '#ffe0a0', 14, 14, false);
    s.userData.update.push((t) => {
      at(cmd.root, 2.2, 0, -1.4, 0, -1.57); at(ono.root, -0.6, 0, -1.4, 0, 1.57);
      const order = t > 11.4;
      cmd.pose({ mood: order ? 'angry' : 'neutral', armL: [40, 10, 20], armR: order ? [110 + 15 * Math.sin(t * 6), 10, 20] : [60, 10, 30], look: [0, 0], talk: true }, t);
      const salute = t > 13.6;
      ono.pose({ mood: 'neutral', armL: [20, 5, 10], armR: salute ? [140, 30, 140] : [20, 5, 10], look: [0, 0] }, t);
      pop(yr, t, 3.5, 10.2); at(yr, 1.6, 4.6, -4.4);
      pop(o1, t, 11.6, 13.7); at(o1, 0.8, 4.1, -3.4);
      pop(o2, t, 13.8, 15.8); at(o2, 0.8, 4.1, -3.4);
    });
    return s;
  }
  S.hq = hq();

  // ---------- JUNGLE: the long wait ----------
  function jungle() {
    const s = WD.makeScene('day', { fogNear: 20, fogFar: 70 });
    WD.ground(s, '#5a8a3a', 200, 30, 'noise');
    WD.jungle(s, { cx: 0, cz: 0, r0: 4.5, r1: 20, n: 46, seed: 27 });
    for (const [x, z, k] of [[4.2, 2.5, 1], [-4.6, 3.2, 2], [5.5, -1.5, 3], [-5.2, -0.8, 4]]) { const p = WD.palm(6.5, k); at(p, x, 0, z); s.add(p); }
    // little hideout: palm-leaf lean-to, fire, coconuts, bananas
    const hut = new THREE.Group(); hut.add(at(box(2.6, 0.08, 2.0, '#8a6a34'), 0, 1.6, 0, 0.5)); hut.add(at(cyl(0.05, 0.05, 2.0, '#6a4a24'), -1.2, 1.0, 0.8)); hut.add(at(cyl(0.05, 0.05, 2.0, '#6a4a24'), 1.2, 1.0, 0.8)); at(hut, -1.6, 0, -2.0); s.add(hut);
    const fire = new THREE.Group(); for (let k = 0; k < 4; k++) fire.add(at(cyl(0.05, 0.05, 0.7, '#5a3a20'), 0, 0.06, 0, Math.PI / 2, k * 0.8)); const flame = sph(0.22, '#ffb030', { emissive: '#ff8020', ei: 3, seg: 12 }); flame.position.y = 0.25; fire.add(flame); at(fire, 1.4, 0, -0.8); s.add(fire);
    const nuts = []; for (let k = 0; k < 4; k++) { const n = sph(0.18, '#6a4a24', { seg: 12 }); at(n, 0.4 + k * 0.32, 0.18, 0.6); s.add(n); nuts.push(n); }
    const ban = new THREE.Group(); for (let k = 0; k < 4; k++) ban.add(at(mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 12, 2.2), mat('#ffe040')), k * 0.07, 0, k * 0.04, 0, 0, 2.5)); at(ban, -0.4, 0.1, 0.8); s.add(ban);
    const ono = soldier(s); const rf = WD.rifle(); s.add(rf);
    // leaflets from a plane
    const pl = WD.plane('#4a6a3a', '#ffffff'); s.add(pl);
    const leaf = []; for (let k = 0; k < 40; k++) { const p = WD.paper(['WAR', 'IS OVER'], 0.5, 0.36, { font: 'bold 110px DejaVu Sans' }); s.add(p); leaf.push(p); }
    const myLeaf = WD.paper(['THE WAR', 'IS OVER', '1945'], 0.6, 0.6, { font: 'bold 80px DejaVu Sans' }); s.add(myLeaf);
    const trick = sign('TRICK!', 2.6, 1.0, '#e0303c', '#ffffff', { font: 'bold 200px DejaVu Sans', border: '#ffffff', cw: 800, ch: 300 }); s.add(trick);
    const news = WD.paper(['NEWSPAPER', '— 1959 —', 'JAPAN AT PEACE'], 0.9, 0.7, { font: 'bold 54px DejaVu Serif' }); s.add(news);
    const letter = WD.paper(['Dear Hiroo,', 'please', 'come home.', '— Mother'], 0.6, 0.8, { font: 'italic bold 52px DejaVu Serif' }); s.add(letter);
    const fake = sign('FAKE!', 2.4, 1.0, '#1a1a2a', '#ffd23f', { font: 'bold 200px DejaVu Sans', border: '#ffd23f', cw: 800, ch: 300 }); s.add(fake);
    const yr = WD.counter(2.6, 1.1); s.add(yr);
    const over = sign(['1945', 'WAR ENDS'], 3.2, 1.5, '#ffffff', '#1a1a2a', { font: 'bold 130px DejaVu Sans', cw: 900, ch: 420 }); s.add(over);
    const big29 = sign(['29 YEARS'], 4.2, 1.2, '#ffd23f', '#e0303c', { font: 'bold 200px DejaVu Sans', border: '#e0303c', cw: 1200, ch: 340 }); s.add(big29);
    const alone = sign('ALONE', 2.6, 0.9, '#2a2a3a', '#ffffff', { font: 'bold 170px DejaVu Sans', border: '#ffffff', cw: 900, ch: 300 }); s.add(alone);
    // Suzuki the traveller + the commander arriving
    const suz = soldier(s, SUZ); WD.hair(suz, '#1a1a1a', 'none'); const pack = box(0.6, 0.8, 0.35, '#2aa05a'); s.add(pack);
    const refuse = sign(['ONLY MY', 'COMMANDER'], 3.4, 1.4, '#ffffff', '#e0303c', { font: 'bold 130px DejaVu Sans', border: '#e0303c', cw: 1000, ch: 400 }); s.add(refuse);
    WD.pointLamp(s, 1.4, 0.8, -0.6, '#ff9040', 6, 6, false);
    s.userData.update.push((t, sh) => {
      flame.scale.setScalar(1 + 0.2 * Math.sin(t * 17)); fire.visible = t > 30;
      nuts.forEach((n) => (n.visible = t > 30.4 && t < 38.4)); ban.visible = t > 30.4 && t < 38.4;
      // Onoda placement by beat
      let ox = 0, oz = 0, ry = 0, mood = 'angry', aL = [30, 10, 20], aR = [70, 10, 70], look = [0, 0], walk = 0, crouch = false;
      if (t < 3.4) { ox = 0.6; oz = 1.0; ry = -0.3; mood = 'angry'; look = [-10, 0]; crouch = true; }
      else if (t < 18.6) { ox = 0.2; oz = 0.6; ry = 0.2; mood = t > 17.2 ? 'sad' : 'neutral'; look = [0, 12]; }
      else if (t < 25) { ox = 0.2; oz = 0.8; ry = 0; mood = t > 23.4 ? 'angry' : 'shock'; look = [0, t < 22.5 ? 30 : -5]; aL = [80, 10, 80]; aR = [80, 10, 80]; }
      else if (t < 30.2) { ox = -0.3; oz = 0.6; ry = 0.3; mood = t > 28.4 ? 'angry' : 'neutral'; look = [0, -15]; aL = [80, 10, 80]; aR = t > 28.4 ? [130, 30, 20] : [80, 10, 80]; }
      else if (t < 38.4) { ox = 0.0; oz = 0.6; ry = 0.0; mood = t > 36 ? 'sad' : 'neutral'; look = [-10, -10]; aL = [70, 15, 90]; aR = [70, -10, 90]; }
      else if (t < 49.2) { ox = 0.6; oz = 0.2; ry = -0.7; mood = t < 44.6 ? 'shock' : 'angry'; look = [-10, 0]; }
      else { ox = 0.6; oz = 0.2; ry = -0.7; mood = 'neutral'; look = [-10, 0]; }
      at(ono.root, ox, crouch ? -0.35 : 0, oz, 0, ry);
      if (t > 45.0 && t < 49.2) { aL = [70, -30, 120]; aR = [70, -30, 120]; }
      ono.pose({ mood, armL: aL, armR: aR, look, talk: (t > 45 && t < 49), walk }, t);
      if (t > 30.2 && t < 38.4) { const h = ono.handPos(0); rf.position.set(h.x + 0.2, h.y - 0.05, h.z + 0.2); rf.rotation.set(0, 1.5, 0); }
      else holdRifle(ono, rf, t);
      // the plane & leaflets
      pl.visible = t > 20.8 && t < 24.5; const px = -16 + (t - 20.8) * 9; at(pl, px, 8.5, -2, 0, 0, 0.05); pl.userData.prop.rotation.x = t * 40;
      leaf.forEach((p, k) => { const t0 = 21.2 + (k % 10) * 0.12; const u = t - t0; p.visible = u > 0 && t < 25; if (!p.visible) return; const sx = -14 + (t0 - 20.8) * 9 + (k % 7) * 0.4; at(p, sx + Math.sin(u * 2 + k) * 1.5 + u * 1.2, Math.max(0.05, 8.5 - u * 2.6), -2 + (k % 5) * 1.0 + u * 1.4, Math.sin(u * 3 + k) * 1.2, k, Math.cos(u * 2.5 + k)); });
      myLeaf.visible = t > 22.6 && t < 25; { const h = ono.handPos(0); at(myLeaf, h.x + 0.3, h.y + 0.3, h.z + 0.25, -0.2, 0, 0); }
      pop(trick, t, 23.6, 25.0, 0.25, 0.4); at(trick, 0.6, 3.95, 0.9);
      news.visible = letter.visible = t > 25.1 && t < 30.3;
      { const tossed = t > 28.6; const h0 = ono.handPos(0), h1 = ono.handPos(1); if (!tossed) { at(news, h0.x - 0.1, h0.y + 0.3, h0.z + 0.3, -0.3, 0.3, 0); at(letter, h1.x + 0.1, h1.y + 0.35, h1.z + 0.3, -0.3, -0.3, 0); } else { const u = t - 28.6; at(news, -1.2 - u * 1.5, Math.max(0.02, 1.6 + u * 2 - u * u * 6), 1.0, -1.5, u * 4, 0); at(letter, 1.4 + u * 1.2, Math.max(0.02, 1.6 + u * 2.2 - u * u * 6), 1.2, -1.5, -u * 4, 0); } }
      pop(fake, t, 28.6, 30.3, 0.25, 0.4); at(fake, -0.2, 3.95, 0.9);
      // year counter while hiding
      const yv = t < 30.4 ? 1945 : Math.min(1974, 1945 + Math.floor((t - 30.4) * 4));
      yr.set(String(yv)); pop(yr, t, 30.6, 38.4, 0.25, 0.7); at(yr, 0.2, 3.75, -0.4);
      pop(over, t, 16.4, 18.6); at(over, 0.4, 4.6, -0.4);
      pop(big29, t, 1.4, 3.4); at(big29, 0.4, 4.0, 0.2);
      pop(alone, t, 37.0, 38.4); at(alone, 0.2, 3.6, -0.3);
      // Suzuki walks in and finds him
      const sOn = t > 38.6 && t < 49.3; suz.root.visible = pack.visible = sOn;
      if (sOn) { const u = clamp((t - 38.8) / 4.6); const sx = -6 + u * 4.4, sz = 3.2 - u * 1.4; at(suz.root, sx, 0, sz, 0, 1.25); suz.pose({ mood: t > 44 ? 'shock' : 'happy', armL: t > 44 ? [140, 30, 30] : [30, 10, 30], armR: t > 44 ? [140, 30, 30] : [30, 10, 30], look: [20, 0], walk: u < 1 ? t * 6 : 0, talk: t > 46 }, t); at(pack, sx - 0.42, 1.4, sz - 0.12, 0, 1.25); }
      pop(refuse, t, 46.6, 49.3, 0.25, 0.42); at(refuse, 0.9, 3.95, 0.5);
    });
    return s;
  }
  S.jungle = jungle();

  // ---------- AIR: flying the old commander in ----------
  function air() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 160 }); WD.clouds(s, { y: 6, z: -30, n: 14 }); WD.clouds(s, { y: -4, z: -20, n: 10, seed: 9 });
    const pl = WD.plane('#ffffff', '#e0303c'); s.add(pl);
    const lbl = sign(['MAJOR', 'TANIGUCHI'], 3.0, 1.3, '#ffffff', '#1a1a2a', { font: 'bold 130px DejaVu Sans', cw: 900, ch: 390 }); s.add(lbl);
    const yr = WD.counter(2.4, 1.0); yr.set('1974'); s.add(yr);
    s.userData.update.push((t) => {
      at(pl, -3 + (t - 49.4) * 1.6, 0.2 + Math.sin(t * 1.5) * 0.15, 0, 0.12 * Math.sin(t), 0.25, 0.04); pl.userData.prop.rotation.x = t * 40;
      pop(lbl, t, 50.8); at(lbl, 0.4 + (t - 49.4) * 1.6, 2.4, 0.6);
      pop(yr, t, 49.6); at(yr, -2.4, 3.2, -1);
    });
    return s;
  }
  S.air = air();

  // ---------- SURRENDER: the sword ----------
  function surrender() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 });
    WD.ground(s, '#6a8a3a', 200, 30, 'noise'); WD.jungle(s, { cx: 0, cz: 0, r0: 6, r1: 22, n: 34, seed: 31 });
    WD.sunDisk(s, -20, 10, -80, 10, '#ffb070');
    const ono = soldier(s); const cmd = soldier(s, OLD); WD.hair(cmd, '#d8d8d8', 'none');
    const sw = WD.sword(); s.add(sw);
    const big = sign(['29 YEARS', 'LATER'], 3.8, 1.6, '#ffd23f', '#1a1a2a', { font: 'bold 150px DejaVu Sans', cw: 1000, ch: 420 }); s.add(big);
    const sp = []; for (let k = 0; k < 16; k++) { const q = sph(0.05, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(q); sp.push(q); }
    WD.pointLamp(s, 0, 5, 5, '#ffd8a0', 20, 20, false);
    s.userData.update.push((t) => {
      at(cmd.root, 0.85, 0, 0.2, 0, -1.3); at(ono.root, -0.75, 0, 0.3, 0, 1.3);
      cmd.pose({ mood: 'neutral', armL: [20, 5, 10], armR: t > 56.6 ? [70, 0, 30] : [20, 5, 10], look: [0, 0], talk: t > 53.8 && t < 55.6 }, t);
      const give = t > 56.4;
      ono.pose({ mood: t > 57.2 ? 'sad' : 'neutral', armL: give ? [80, -10, 20] : [140, 30, 140], armR: give ? [80, -10, 20] : [20, 5, 10], look: [0, give ? -10 : 0] }, t);
      const h = ono.handPos(0), h2 = ono.handPos(1);
      if (give) { at(sw, (h.x + h2.x) / 2 + 0.2, (h.y + h2.y) / 2, (h.z + h2.z) / 2 + 0.1, 0, 0, -Math.PI / 2); }
      else { at(sw, -0.7, 0.6, 0.55, 0, 0, 0.3); sw.scale.setScalar(0.9); }
      pop(big, t, 54.6, 56.4); at(big, 0, 4.9, -0.4);
      sp.forEach((q, k) => { const a = k * 0.7 + t * 1.4; q.visible = t > 57.7; q.scale.setScalar(0.6); q.position.set(sw.position.x + Math.cos(a) * 0.6, sw.position.y + Math.sin(a * 1.3) * 0.4, sw.position.z + 0.2); });
    });
    return s;
  }
  S.surrender = surrender();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'jungle', t: 0.0, from: P([2.0, 2.9, 8.0], [0.5, 2.6, 0.6], 44), to: P([1.6, 2.8, 6.6], [0.5, 2.5, 0.8], 42) },
  { s: 'hq', t: 3.4, from: P([1.2, 4.2, 8.0], [0.6, 3.0, -1.8], 46), to: P([1.0, 4.0, 6.6], [0.6, 3.0, -1.8], 44) },
  { s: 'hq', t: 8.0, from: P([-1.6, 3.3, 1.2], [-1.6, 3.3, -4.9], 46), to: P([-1.6, 3.3, 0.4], [-1.4, 3.2, -4.9], 44) },
  { s: 'hq', t: 10.3, from: P([-1.7, 3.4, 0.7], [2.2, 2.8, -1.4], 40), to: P([-1.4, 3.35, 0.4], [2.2, 2.8, -1.4], 38) },
  { s: 'hq', t: 13.7, from: P([3.2, 3.4, 0.7], [-0.6, 2.8, -1.4], 40), to: P([2.9, 3.35, 0.4], [-0.6, 2.8, -1.4], 38) },
  { s: 'jungle', t: 15.8, from: P([0, 4.2, 9], [0.2, 2.8, 0], 46), to: P([0, 3.8, 7.5], [0.2, 2.8, 0], 44) },
  { s: 'jungle', t: 19.0, from: P([0.6, 3.2, 4.6], [0.2, 2.8, 0.8], 40), to: P([0.5, 3.1, 4.0], [0.2, 2.8, 0.8], 38) },
  { s: 'jungle', t: 20.8, from: P([1.0, 1.8, 7.0], [-6, 7.5, -2], 52), to: P([1.0, 1.8, 7.0], [3, 6.0, -2], 52) },
  { s: 'jungle', t: 22.4, from: P([0.4, 3.0, 4.6], [0.2, 2.9, 0.8], 42), to: P([0.4, 3.0, 4.2], [0.2, 2.9, 0.8], 40) },
  { s: 'jungle', t: 25.1, from: P([-1.4, 3.2, 4.8], [-0.3, 2.7, 0.6], 44), to: P([-1.2, 3.1, 4.2], [-0.3, 2.7, 0.6], 42) },
  { s: 'jungle', t: 30.3, from: P([2.6, 3.4, 6.4], [0, 2.0, 0], 44), to: P([2.0, 3.2, 5.2], [0, 2.0, 0], 42) },
  { s: 'jungle', t: 34.4, from: P([0.4, 2.4, 3.8], [0.1, 1.9, 0.6], 42), to: P([0.3, 2.4, 3.4], [0.1, 1.9, 0.6], 40) },
  { s: 'jungle', t: 36.1, from: P([0, 6, 12], [0, 2, 0], 46), to: P([0, 7.5, 14], [0, 2, 0], 48) },
  { s: 'jungle', t: 38.6, from: P([-0.6, 3.4, 9.0], [-3.2, 2.4, 2.4], 46), to: P([0.2, 3.2, 8.0], [-1.6, 2.4, 1.8], 44) },
  { s: 'jungle', t: 43.6, from: P([-1.0, 3.0, 5.6], [-0.2, 2.6, 1.0], 44), to: P([-0.8, 3.0, 5.0], [-0.2, 2.6, 1.0], 42) },
  { s: 'jungle', t: 45.0, from: P([-1.2, 3.1, 3.8], [0.6, 2.9, 0.2], 42), to: P([-1.0, 3.05, 3.4], [0.6, 2.9, 0.2], 40) },
  { s: 'air', t: 49.4, from: P([0, 1.5, 10], [-1, 0.8, 0], 44), to: P([4, 1.5, 10], [4, 0.8, 0], 44) },
  { s: 'surrender', t: 53.7, from: P([0, 3.6, 8.5], [0, 2.6, 0.3], 44), to: P([0, 3.4, 7.0], [0, 2.6, 0.3], 42) },
  // payoff: he lays down his sword
  { s: 'surrender', t: 56.3, from: P([0.1, 2.9, 6.4], [0.05, 2.2, 0.3], 40), to: P([0.1, 2.8, 5.6], [0.05, 2.1, 0.3], 38) },
];
