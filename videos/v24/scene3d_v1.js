// Robert McCulloch buys London Bridge and rebuilds it at Lake Havasu City, Arizona (1968-1971).  3D scenes.
export const DUR = 57.7;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const MAC = { coat: '#e8d8b0', pants: '#6a5a44', buttons: null, tie: '#c8323c', eye: '#3a5a8a', browColor: '#8a7a6a', skin: '#f6d0b0', glasses: true };
const WORK = { coat: '#ff8a20', pants: '#3a4a6a', buttons: null, hat: 'cap', hatColor: '#ffd23f', eye: '#3a2a1a', skin: '#eac4a0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, smooth, lerp, pop, sign } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  const STONE = '#c8b898';
  // granite bridge made of movable blocks
  function stoneBridge(s, { y0 = 0 } = {}) {
    const g = new THREE.Group(); s.add(g); const blocks = [];
    const sm = mat(STONE, { map: WD.noiseTex(STONE, 1, 1, 0.22, 3), rough: 0.85 });
    const add = (m, x, y, z) => { at(m, x, y, z); g.add(m); blocks.push({ m, home: new THREE.Vector3(x, y, z), rot: m.rotation.clone() }); };
    for (const x of [-10, -6, -2, 2, 6, 10]) for (let k = 0; k < 4; k++) add(mesh(new THREE.BoxGeometry(x === -10 || x === 10 ? 1.6 : 1.2, 0.6, 3.0), sm), x, 0.3 + k * 0.6, 0);
    for (let k = 0; k < 5; k++) { const a = mesh(new THREE.TorusGeometry(1.42, 0.28, 8, 20, Math.PI), sm); const x = -8 + k * 4; at(a, x, 1.3, 0); a.scale.set(1, 1, 5.2); g.add(a); blocks.push({ m: a, home: new THREE.Vector3(x, 1.3, 0), rot: a.rotation.clone() }); }
    for (let k = 0; k < 21; k++) add(mesh(new THREE.BoxGeometry(1.0, 0.6, 3.2), sm), -10 + k, 2.7, 0);
    for (let k = 0; k < 21; k++) for (const z of [-1.5, 1.5]) add(mesh(new THREE.BoxGeometry(1.0, 0.5, 0.25), sm), -10 + k, 3.25, z);
    for (let k = 0; k < 10; k++) for (const z of [-1.5, 1.5]) { const l = WD.lampPost ? null : null; }
    g.position.y = y0;
    const N = blocks.length; blocks.forEach((b, i) => { b.order = (i * 37) % N; b.pile = new THREE.Vector3(-6 + (i % 8) * 1.2, 0.3 + Math.floor(i / 40) * 0.6, 5 + Math.floor((i % 40) / 8) * 1.0); });
    // f = 0 built, 1 fully taken apart (blocks on the pile); keepArches keeps arch rings visible
    g.state = (f, fly = true) => blocks.forEach((b) => { const u = clamp(f * 1.25 - (b.order / N) * 0.25); const k = smooth(u); const p = b.home.clone().lerp(b.pile, k); if (fly) p.y += Math.sin(k * Math.PI) * 3; b.m.position.copy(p); b.m.visible = true; b.m.rotation.set(b.rot.x, b.rot.y + k * 0.6, b.rot.z); });
    g.build = (f) => blocks.forEach((b) => { const u = clamp(f * 1.25 - (b.order / N) * 0.25); b.m.visible = u > 0; const k = smooth(u); const p = b.home.clone(); p.y += (1 - k) * 6; b.m.position.copy(p); b.m.rotation.copy(b.rot); });
    return g;
  }
  function bus() { const g = new THREE.Group(); g.add(at(box(2.6, 2.0, 1.0, '#d8202a', { rough: 0.4 }), 0, 1.2, 0)); for (const y of [0.9, 1.7]) g.add(at(box(2.4, 0.4, 1.02, '#bfe6ff', { emissive: '#3a6a90', ei: 0.2 }), 0, y, 0)); for (const x of [-0.8, 0.8]) for (const z of [-0.5, 0.5]) g.add(at(cyl(0.25, 0.25, 0.15, '#1a1a1e'), x, 0.25, z, Math.PI / 2)); return g; }

  // ---------- LONDON: sinking, for sale, taken apart ----------
  function london() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 }); WD.clouds(s, { y: 22, z: -50, color: '#e8eef4' });
    const water = mesh(new THREE.PlaneGeometry(400, 30), mat('#4a7a9a', { rough: 0.2, metal: 0.3 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.6; s.add(water);
    for (const z of [-17, 17]) { const bank = at(box(400, 1.2, 4, '#8a8a7a'), 0, 0.6, z); s.add(bank); }
    for (let k = 0; k < 9; k++) { const h = WD.house(['#d8c8a8', '#c8a888', '#e8d8c0'][k % 3], '#5a5a6a', { w: 5, d: 5, h: 5 + (k % 3) * 2 }); at(h, -22 + k * 5.5, 1.2, -22); s.add(h); }
    const dome = new THREE.Group(); dome.add(at(cyl(3, 3, 5, '#e8e0d0'), 0, 2.5, 0)); dome.add(at(sph(3.2, '#c8ccd4', { seg: 24 }), 0, 5.5, 0)); dome.add(at(cyl(0.4, 0.4, 2.5, '#e8e0d0'), 0, 9, 0)); at(dome, 14, 1.2, -30); s.add(dome);
    const br = stoneBridge(s); br.rotation.y = 0;
    const b1 = bus(); s.add(b1);
    const sink = sign('SINKING!', 3.0, 1.0, '#c8323c', '#ffffff', { font: 'bold 190px DejaVu Sans', border: '#ffffff', cw: 900, ch: 300 }); s.add(sink);
    const sale = sign(['FOR SALE', 'LONDON BRIDGE'], 3.6, 1.6, '#ffd23f', '#1a1a2a', { font: 'bold 130px DejaVu Sans', cw: 1000, ch: 440 }); s.add(sale);
    const used = sign('USED BRIDGE?', 3.0, 0.9, '#ffffff', '#1a1a2a', { font: 'bold 150px DejaVu Sans', cw: 1000, ch: 300 }); s.add(used);
    const num = WD.counter(3.2, 1.1, { bg: '#1a1a2a', fg: '#ffffff', font: 'bold 120px DejaVu Sans', cw: 900 }); s.add(num);
    const w1 = man(s, WORK), w2 = man(s, WORK);
    const yr = sign(['1968'], 2.2, 1.0, '#1a1a2a', '#ffd23f', { font: 'bold 200px DejaVu Sans', border: '#ffd23f', cw: 600, ch: 280 }); s.add(yr);
    s.userData.update.push((t) => {
      const sinkF = clamp((t - 10.2) / 4.0);
      if (t < 31.4) { br.state(0); br.position.y = -0.5 * sinkF; } else { br.state(clamp((t - 33.4) / 3.2)); br.position.y = -0.5; }
      b1.visible = t < 14.9; at(b1, -8 + ((t * 2.5) % 16), 3.0 + br.position.y, 0.7, 0, 0);
      pop(yr, t, 4.8, 9.4, 0.25, 0.9); at(yr, 0, 6.6, 0);
      pop(sink, t, 10.4, 14.8, 0.25, 0.9); at(sink, 0, 6.2, 0.4);
      pop(sale, t, 15.4, 18.7, 0.25, 0.9); at(sale, 0, 5.4, 1.6);
      pop(used, t, 17.0, 18.7, 0.2, 0.75); at(used, 0, 3.4, 2.2, 0, 0, -0.05);
      const no = Math.min(10276, Math.max(1, Math.floor((t - 34.4) * 6000)));
      num.set('No. ' + no.toLocaleString('en-US'), 'EVERY BLOCK NUMBERED'); pop(num, t, 34.6, 37.0, 0.25, 0.9); at(num, 0, 6.4, 1);
      const wk = t > 31.4; w1.root.visible = w2.root.visible = wk;
      at(w1.root, -3, 0.6, 3.6, 0, 0.6); at(w2.root, 3, 0.6, 3.8, 0, -0.6);
      [w1, w2].forEach((w, k) => w.pose({ mood: 'happy', armL: [140, 30, 30], armR: [100 + 30 * Math.sin(t * 6 + k), 20, 30], look: [0, 10] }, t));
    });
    return s;
  }
  S.london = london();

  // ---------- OCEAN: shipping 10,000 stones ----------
  function ocean() {
    const s = WD.makeScene('day', { fogNear: 60, fogFar: 200 }); WD.clouds(s, { y: 20, z: -60 });
    const sea = mesh(new THREE.PlaneGeometry(400, 400), mat('#2a6ab8', { rough: 0.25, metal: 0.2 })); sea.rotation.x = -Math.PI / 2; s.add(sea);
    const ship = new THREE.Group(); ship.add(at(box(16, 2.4, 4, '#3a3a4a'), 0, 0.8, 0)); ship.add(at(box(16.1, 0.4, 4.05, '#c8323c'), 0, -0.2, 0)); ship.add(at(box(3, 3, 3.6, '#f4f4f4'), -6, 3.4, 0)); ship.add(at(cyl(0.5, 0.6, 2, '#ffd23f'), -6, 5.6, 0));
    for (let k = 0; k < 18; k++) ship.add(at(box(1.6, 1.0, 1.0, ['#c8b898', '#b8a888'][k % 2]), -3.4 + (k % 6) * 1.7, 2.5 + Math.floor(k / 12) * 1.0, -1.0 + (Math.floor(k / 6) % 2) * 2.0));
    s.add(ship);
    const map = WD.dynTex(900, 600); const mm = mesh(new THREE.PlaneGeometry(3.6, 2.4), WD.screenMat(map, 0.6), { cast: false }); s.add(mm);
    const k10 = sign('10,000+ STONES', 3.6, 0.9, '#ffffff', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 1100, ch: 280 }); s.add(k10);
    const tr = WD.truck('#d8a020'); s.add(tr);
    s.userData.update.push((t) => {
      at(ship, -6 + (t - 36.9) * 1.6, Math.sin(t * 1.4) * 0.12, 0, Math.sin(t * 1.1) * 0.02, 0, 0);
      const u = clamp((t - 39.3) / 1.6);
      map.draw((x, w, h) => {
        x.fillStyle = '#4a9ad8'; x.fillRect(0, 0, w, h); x.fillStyle = '#7ac85a';
        x.beginPath(); x.ellipse(160, 200, 150, 140, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(250, 470, 90, 120, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(800, 160, 110, 120, 0, 0, 7); x.fill();
        x.strokeStyle = '#e0303c'; x.lineWidth = 10; x.setLineDash([22, 14]); x.beginPath(); x.moveTo(800, 170); const p = [[800, 170], [560, 300], [300, 350], [200, 260]]; let n = Math.floor(u * 3); for (let k = 1; k <= n; k++) x.lineTo(p[k][0], p[k][1]); x.stroke(); x.setLineDash([]);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 44px DejaVu Sans'; x.fillText('LONDON', 700, 80); x.fillText('PANAMA', 330, 400); x.fillText('ARIZONA', 40, 90);
      }, Math.floor(u * 3));
      pop(mm, t, 39.4, 41.5, 0.25, 0.9); at(mm, 0, 5.4, 3);
      pop(k10, t, 37.2, 39.4, 0.25, 0.9); at(k10, 0, 5.6, 2);
      tr.visible = t > 40.6; at(tr, 14, 0.1, 6, 0, 0);
    });
    return s;
  }
  S.ocean = ocean();

  // ---------- ARIZONA: empty town, rebuild, water, tourists ----------
  function desert() {
    const s = WD.makeScene('day', { fogNear: 60, fogFar: 180 });
    WD.ground(s, '#e0a868', 300, 40, 'noise'); WD.mountains(s, { z: -80, h: 22, color: '#c0603a', snow: '#f0c090' });
    for (const [x, z, k] of [[-14, -16, 1], [16, -20, 2]]) { const m = WD.mesa(8, 7, 6, '#c0603a'); at(m, x, 0, z); s.add(m); }
    for (let k = 0; k < 5; k++) { const h = WD.house(['#f4d8a8', '#f8e8c8', '#e8c8a0'][k % 3], '#c84a3a', { w: 4, d: 4, h: 3 }); at(h, [-19, -14, 13, 18, 23][k], 0, -9 - (k % 2) * 3); s.add(h); }
    for (const [x, z] of [[-8, 6], [9, 7], [12, -4]]) { const c = new THREE.Group(); c.add(at(cyl(0.3, 0.3, 2.6, '#3a8a4a'), 0, 1.3, 0)); c.add(at(cyl(0.2, 0.2, 1.0, '#3a8a4a'), 0.5, 1.6, 0, 0, 0, -0.8)); at(c, x, 0, z); s.add(c); }
    const br = stoneBridge(s);
    const water = mesh(new THREE.PlaneGeometry(200, 7.4), mat('#2a8ad8', { rough: 0.15, metal: 0.3, emissive: '#1a4a8a', ei: 0.2 })); water.rotation.x = -Math.PI / 2; s.add(water);
    const canal = at(box(200, 0.05, 7.6, '#a87848'), 0, 0.02, 0); s.add(canal);
    const mac = man(s, MAC); WD.hair(mac, '#8a7a6a', 'none');
    const pop0 = sign(['LAKE HAVASU CITY', 'POP. ALMOST 0'], 4.0, 1.5, '#ffffff', '#1a1a2a', { font: 'bold 110px DejaVu Sans', cw: 1100, ch: 420 }); s.add(pop0);
    const chk = WD.counter(3.2, 1.2, { bg: '#e8f4e0', fg: '#1a5a2a', font: 'bold 140px DejaVu Sans', cw: 900 }); s.add(chk);
    const dry = sign('DRY LAND', 2.6, 0.9, '#c0603a', '#ffffff', { font: 'bold 160px DejaVu Sans', border: '#ffffff', cw: 900, ch: 300 }); s.add(dry);
    const op = sign(['GRAND OPENING', '1971'], 4.0, 1.5, '#ffd23f', '#c8323c', { font: 'bold 120px DejaVu Sans', border: '#c8323c', cw: 1100, ch: 420 }); s.add(op);
    const mil = sign(['MILLIONS', 'OF VISITORS'], 3.8, 1.5, '#2a8ad8', '#ffffff', { font: 'bold 130px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 400 }); s.add(mil);
    const tourists = WD.crowd(s, 30, { x0: -9, x1: 9, z0: 3.6, z1: 7.5, seed: 24 });
    const deckPpl = WD.crowd(s, 10, { x0: -7, x1: 7, z0: -0.8, z1: 0.8, seed: 25, scale: 0.8 });
    const conf = WD.confetti(s, { n: 300, cx: 0, cy: 5, cz: 2, w: 18, h: 8, d: 8 });
    const cars = []; for (let k = 0; k < 4; k++) { const c = WD.car(['#e0303c', '#3a6ad0', '#ffd23f', '#2aa05a'][k]); s.add(c); cars.push(c); }
    s.userData.update.push((t) => {
      const hook = t < 4.7, empty = t >= 18.8 && t < 31.1, rebuild = t >= 42.2, open = t >= 48.4;
      if (hook || open) br.state(0); else if (rebuild) br.build(clamp((t - 42.4) / 1.8)); else br.state(1);
      br.visible = hook || rebuild;
      const wf = hook || open ? 1 : rebuild ? clamp((t - 45.6) / 2.0) : 0; water.visible = wf > 0; water.scale.set(1, wf, 1); water.position.y = 0.05 + wf * 0.5; canal.visible = hook || (rebuild && t > 45.4);
      mac.root.visible = empty || (rebuild && t < 48.4) || hook;
      at(mac.root, hook ? 0.8 : -0.6, 0, hook ? 5.0 : 4.2, 0, hook ? -0.3 : 0.2);
      const pay = t > 28.1 && t < 31.1;
      mac.pose({ mood: hook ? 'happy' : (t < 25 ? 'sad' : (pay ? 'smug' : 'happy')), armL: [30, 10, 20], armR: pay ? [80, -10, 30] : (hook ? [150, 30, 20] : [30, 10, 20]), look: [0, 0], talk: t > 24.9 && t < 30 }, t);
      chk.set('$2,460,000', 'PAY TO: CITY OF LONDON'); pop(chk, t, 28.4, 31.1, 0.25, 0.42); at(chk, -0.2, 3.55, 5.4);
      pop(pop0, t, 21.9, 24.8, 0.25, 0.7); at(pop0, -0.4, 4.6, 3.2);
      pop(dry, t, 43.6, 45.6, 0.25, 0.8); at(dry, 0, 5.2, 1.6);
      pop(op, t, 48.6, 52.0, 0.25, 0.9); at(op, 0, 6.6, 0.6);
      pop(mil, t, 53.6, 1e9, 0.25, 0.85); at(mil, 0, 6.6, 0.6);
      tourists.forEach((p, k) => { p.root.visible = open; at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.sin(k) * 0.4); p.pose({ mood: k % 3 ? 'happy' : 'laugh', armL: [150, 30, 20], armR: k % 2 ? [150, 30, 20] : [40, 10, 30], look: [0, 10], bob: 5 }, t + k); });
      deckPpl.forEach((p, k) => { p.root.visible = open || hook; at(p.root, p.root.position.x, 3.0, p.root.position.z, 0, k % 2 ? 0.2 : Math.PI); p.pose({ mood: 'happy', armL: [40, 10, 20], armR: [140, 30, 20], look: [0, 0], walk: t * 5 + k }, t); });
      conf.visible = t > 48.6 && t < 53.6; if (conf.visible) conf.userData.update(t);
      cars.forEach((c, k) => { c.visible = open; at(c, -18 + ((t * 4 + k * 9) % 36), 0, 13 + (k % 2) * 2.4, 0, 0); });
    });
    return s;
  }
  S.desert = desert();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'desert', t: 0.0, from: P([-4, 4.0, 14], [0, 2.6, 2], 46), to: P([-2, 3.6, 11.5], [0, 2.8, 2.5], 44) },
  { s: 'london', t: 4.7, from: P([-6, 7, 22], [0, 3, 0], 46), to: P([-3, 6, 18], [0, 3, 0], 44) },
  { s: 'london', t: 9.5, from: P([4, 2.2, 12], [0, 2.4, 0], 46), to: P([3, 2.0, 10], [0, 2.2, 0], 44) },
  { s: 'london', t: 14.8, from: P([0, 4.4, 12], [0, 3.8, 0], 46), to: P([0, 4.0, 10], [0, 3.6, 0.6], 44) },
  { s: 'desert', t: 18.7, from: P([-0.6, 4.4, 14], [-2, 2.6, 6], 46), to: P([-0.6, 4.0, 12], [-1, 2.6, 5], 44) },
  { s: 'desert', t: 24.9, from: P([0.2, 3.2, 9.0], [-0.4, 2.7, 4.2], 42), to: P([0.1, 3.1, 8.2], [-0.4, 2.7, 4.2], 40) },
  { s: 'london', t: 31.0, from: P([-4, 6.5, 18], [0, 2.6, 1], 46), to: P([-2, 6.0, 15], [0, 2.6, 2], 44) },
  { s: 'ocean', t: 36.9, from: P([-8, 6, 22], [0, 2.6, 0], 46), to: P([-2, 5, 18], [2, 2.6, 0], 44) },
  { s: 'desert', t: 42.1, from: P([-6, 5, 16], [0, 2.4, 0], 46), to: P([-3, 4.6, 14], [0, 2.4, 0], 44) },
  { s: 'desert', t: 45.4, from: P([6, 2.4, 9], [0, 1.0, 0], 46), to: P([4, 2.2, 7.5], [0, 1.0, 0], 44) },
  { s: 'desert', t: 48.3, from: P([0, 8, 24], [0, 3.0, 2], 48), to: P([0, 7.2, 21], [0, 3.0, 2], 46) },
  // payoff: millions of visitors to a town that had almost nobody
  { s: 'desert', t: 52.0, from: P([4, 6.4, 17], [0, 3.2, 2], 48), to: P([1.5, 6.0, 19], [0, 3.6, 2], 48) },
];
