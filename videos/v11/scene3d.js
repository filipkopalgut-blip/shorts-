// Bank of Vernal (1916): a bank mailed brick by brick.  3D scenes.
export const DUR = 59.9;

const COLT = { coat: '#6a4a3a', hat: 'bowler', hatColor: '#2a1e1a', tie: '#c8323c', pants: '#3a2a24' };
const POSTM = { coat: '#3a4a6a', hat: 'postal', hatColor: '#2a3450', mustache: '#5a3a2a', pants: '#2a2a34' };
const POST2 = { coat: '#3a4a6a', hat: 'postal', hatColor: '#2a3450', skin: '#f0c8a0', pants: '#2a2a34', buttons: '#e0b040' };
const WORKER = { coat: '#8a6a3a', hat: 'flatcap', hatColor: '#4a3a2a', apron: '#c8b088', skin: '#e8b890' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, ease, lerp, smooth, clamp } = WD;
  const S = {};

  // ---------- post office ----------
  function postOffice(night) {
    const s = WD.makeScene(night ? 'indoorNight' : 'indoor');
    WD.room(s, { w: 16, d: 12, h: 6.5, wall: '#1f5a50', motif: '#e0c070', floor: '#a8703c' });
    // mail slot wall
    const slots = new THREE.Group(); s.add(slots);
    slots.add(at(box(7, 3.2, 0.4, '#6b3f25', { map: WD.planksTex('#6b3f25', 2, 1) }), 0, 3.9, -5.75));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) {
      slots.add(at(box(0.58, 0.5, 0.1, '#2a1a10'), -2.95 + c * 0.655, 2.65 + r * 0.6, -5.5));
      if ((r * 7 + c * 3) % 4 === 0) slots.add(at(box(0.4, 0.28, 0.05, ['#f4ead2', '#e8d0a0', '#c8e0f0'][c % 3]), -2.95 + c * 0.655, 2.62 + r * 0.6, -5.43, 0, 0, 0.1));
    }
    const sign = WD.textPlane('U.S. POST OFFICE', 5, 0.8, { bg: '#1a2a4a', fg: '#f2c14e', font: 'bold 64px DejaVu Serif', border: '#f2c14e', w: 1024, h: 160 });
    at(sign, 0, 6.0, -5.9); s.add(sign);
    const poster = WD.textPlane(['PARCEL', 'POST'], 1.6, 2.2, { bg: '#c8323c', fg: '#fff4d8', font: 'bold 110px DejaVu Sans', border: '#fff4d8', w: 400, h: 560 });
    at(poster, -6, 3.6, -5.9); s.add(poster); poster.visible = !night;
    const win = WD.windowPane(2.2, 3, night ? '#1a2a6a' : '#bfe6ff', '#f4ead2', night ? 0.6 : 1.4); at(win, 5.8, 3.6, -5.9); s.add(win);
    // counter
    s.add(at(box(9, 1.3, 1.2, '#7a4a2a', { map: WD.planksTex('#7a4a2a', 3, 1, 4) }), 0, 0.65, -2.2));
    s.add(at(box(9.3, 0.12, 1.4, '#4a2a18'), 0, 1.36, -2.2));
    // brass scale on the counter
    const scale = new THREE.Group(); s.add(scale); scale.position.set(2.6, 1.42, -2.1);
    scale.add(at(box(0.9, 0.12, 0.7, '#c8a040', { metal: 0.6, rough: 0.3 }), 0, 0.06, 0));
    scale.add(at(cyl(0.05, 0.05, 0.6, '#c8a040', { metal: 0.6 }), -0.3, 0.4, -0.2));
    const dial = mesh(new THREE.CircleGeometry(0.28, 32), mat('#f8f4e8')); at(dial, -0.3, 0.8, -0.18); scale.add(dial);
    const needle = box(0.03, 0.24, 0.02, '#c8323c'); needle.geometry.translate(0, 0.12, 0); at(needle, -0.3, 0.8, -0.16); scale.add(needle);
    // freight bill vs brick price (cost beat)
    const bill = WD.textPlane(['FREIGHT', 'TO VERNAL', '$$$$'], 0.9, 1.1, { bg: '#f4ead2', fg: '#c8323c', font: 'bold 80px DejaVu Sans', w: 400, h: 500 });
    at(bill, 3.9, 1.95, -2.2, 0, -0.2); s.add(bill);
    const price = WD.textPlane(['BRICKS', '$'], 0.55, 0.45, { bg: '#f4ead2', fg: '#2a6a3a', font: 'bold 80px DejaVu Sans', w: 300, h: 250 });
    at(price, 3.0, 1.62, -1.75, -0.3, 0); s.add(price);
    const brickPile = new THREE.Group(); s.add(brickPile); brickPile.position.set(2.8, 1.42, -2.3);
    for (let k = 0; k < 6; k++) brickPile.add(at(box(0.3, 0.13, 0.15, '#b5563f'), (k % 3) * 0.31 - 0.3, 0.07 + Math.floor(k / 3) * 0.14, 0));
    bill.visible = price.visible = brickPile.visible = !night;
    // lamps
    for (const x of [-4, 4]) {
      s.add(at(cyl(0.01, 0.01, 1.5, '#222'), x, 5.75, -1));
      s.add(at(mesh(new THREE.ConeGeometry(0.45, 0.35, 24, 1, true), mat('#1e5a3a', { extra: { side: THREE.DoubleSide } })), x, 4.9, -1));
      WD.pointLamp(s, x, 4.8, -1, '#ffcf80', night ? 30 : 14, 16);
    }
    // people
    const pm = WD.person(POSTM); at(pm.root, -1.2, 0, -3.3); s.add(pm.root);
    const p2 = WD.person(POST2); at(p2.root, 1.6, 0, -3.4, 0, -0.3); s.add(p2.root);
    const col = WD.person(COLT); at(col.root, -2.4, 0, 0.6, 0, 0.5); s.add(col.root);
    // crates: stack in front of the counter
    const crates = [];
    for (let k = 0; k < 14; k++) {
      const c = WD.crate(0.75, k % 3 === 0 ? 'PARCEL POST' : 'U.S. MAIL');
      const row = Math.floor(k / 5), col_ = k % 5;
      at(c, 0.2 + col_ * 0.8 - (row % 2) * 0.4, row * 0.53, -0.9 + (k % 2) * 0.1, 0, (k * 0.37) % 0.3 - 0.15);
      s.add(c); crates.push(c);
    }
    // crate being lifted by postman 2
    const lift = WD.crate(0.75, 'PARCEL POST'); s.add(lift);
    // opened crate with bricks (night reveal)
    const open = new THREE.Group(); s.add(open); open.position.set(0.3, 1.42, -2.1);
    open.add(at(box(0.9, 0.05, 0.6, '#c89058'), 0, 0.02, 0));
    for (const [x, z] of [[-0.25, -0.12], [0.0, -0.12], [0.25, -0.12], [-0.25, 0.14], [0.0, 0.14], [0.25, 0.14]]) open.add(at(box(0.22, 0.14, 0.24, '#b5563f', { map: WD.noiseTex('#b5563f', 1, 1, 0.3, x * 10 + 7) }), x, 0.12, z));
    for (const [x, z] of [[-0.45, 0], [0.45, 0]]) open.add(at(box(0.05, 0.3, 0.6, '#c89058'), x, 0.15, z));
    open.add(at(box(0.9, 0.3, 0.05, '#c89058'), 0, 0.15, 0.3));
    open.visible = night;
    // new rule sign (ending)
    const rule = WD.textPlane(['NEW RULE:', 'MAX 200 LBS', 'PER DAY'], 2.4, 2.0, { bg: '#fff4d8', fg: '#c8323c', font: 'bold 64px DejaVu Sans', border: '#c8323c', w: 512, h: 430 });
    at(rule, -5.4, 3.6, -5.85); s.add(rule); rule.visible = night;
    // rubber stamp in postmaster hand
    const stamp = new THREE.Group(); stamp.add(at(cyl(0.06, 0.06, 0.25, '#6b3f25'), 0, 0.15, 0)); stamp.add(at(box(0.22, 0.06, 0.16, '#2a2a2a'), 0, 0, 0)); s.add(stamp);

    s.userData.update.push((t) => {
      if (!night) {
        // hook: stamping crates; furious at 11.7
        const furious = t > 11.6;
        const stampDown = (t * 2.2) % 1 < 0.25 && t < 11.6;
        pm.pose({ armR: [stampDown ? 50 : 80, 8, stampDown ? 20 : 60], armL: [20, 15, 30], mood: furious ? 'angry' : (t > 6.8 ? 'shock' : 'neutral'), talk: furious && t < 14.3, look: [20, 0] }, t);
        stamp.position.copy(pm.handPos(1)); stamp.position.y -= 0.12;
        const lifting = t > 14.3;
        p2.pose({ armL: lifting ? [70, 0, 40] : [10, 10, 10], armR: lifting ? [70, 0, 40] : [10, 10, 10], mood: lifting ? 'shut' : (furious ? 'angry' : 'shock'), lean: lifting ? 12 : 0, talk: furious && !lifting && t < 14.3 }, t);
        p2.root.position.set(lifting ? 1.2 : 1.6, 0, lifting ? -1.4 : -3.4); p2.root.rotation.y = lifting ? 0.2 : -0.3;
        if (lifting) { const h = p2.handPos(0).add(p2.handPos(1)).multiplyScalar(0.5); lift.visible = true; lift.position.set(h.x, h.y - 0.25 + 0.05 * Math.sin(t * 20), h.z + 0.15); lift.rotation.z = 0.05 * Math.sin(t * 7); }
        else lift.visible = false;
        col.pose({ armR: t < 3.2 ? [60, 10, 30] : [10, 12, 10], armL: [10, 12, 10], mood: 'smug', talk: t > 3.2 && t < 6.8, look: [-15, 0] }, t);
        crates.forEach((c, k) => c.visible = t > 6.9 + k * 0.12 || t < 6.9);
        needle.rotation.z = -0.3 - Math.sin(t * 3) * 0.6;
        // freight cost beat (21-27): show stacked bills? use crate glow
      } else {
        const opened = t > 43.0;
        pm.pose({ armR: [opened ? 100 : 40, 20, 20], armL: [opened ? 100 : 40, 20, 20], mood: opened && t < 54 ? 'shock' : (t >= 54 ? 'smug' : 'neutral'), look: [opened && t < 54 ? 0 : -20, opened && t < 54 ? -20 : 0], talk: t > 54 && t < 58.4 }, t);
        stamp.visible = false; lift.visible = false;
        p2.pose({ mood: t > 43.2 ? 'shock' : 'neutral', look: [-30, -15] }, t);
        col.pose({ mood: t > 55 ? 'shock' : 'happy', armR: [10, 12, 10], look: [-15, 0] }, t);
        col.root.position.set(-2.6, 0, 0.8);
        crates.forEach((c, k) => c.visible = k < 6);
        rule.visible = t > 55.6;
        const g = ease(t, 55.6, 0.3); rule.scale.setScalar(0.6 + 0.4 * g);
      }
    });
    return s;
  }

  // ---------- desert (day / sunset) ----------
  function desert(preset) {
    const s = WD.makeScene(preset, { fogNear: 30, fogFar: 140 });
    WD.ground(s, preset === 'day' ? '#e0a868' : '#d08868', 300, 60);
    const road = mesh(new THREE.PlaneGeometry(4, 300), mat('#c89060', { map: WD.noiseTex('#c89060', 2, 60, 0.25) }), { cast: false });
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -100); s.add(road);
    const mcol = preset === 'day' ? '#c0603a' : '#a84a4a';
    for (const [x, z, w, h] of [[-30, -60, 18, 14], [25, -80, 24, 18], [-8, -110, 30, 12], [45, -40, 14, 10], [-50, -30, 16, 9], [10, -50, 8, 6]])
      at(s.add(WD.mesa(w, h, w * 0.7, mcol)).children.at(-1), x, 0, z);
    for (let k = 0; k < 18; k++) { const r = WD.rock(mcol, k + 2); at(r, (k % 2 ? 1 : -1) * (4 + (k * 7) % 14), 0.2, -5 - k * 6, k, k, 0, 0.4 + (k % 4) * 0.3); s.add(r); }
    for (let k = 0; k < 10; k++) { const c = new THREE.Group(); c.add(at(WD.caps(0.25, 1.4, '#3f8a4a'), 0, 1, 0)); c.add(at(WD.caps(0.14, 0.5, '#3f8a4a'), 0.35, 1.3, 0, 0, 0, 0.0)); at(c, (k % 2 ? 1 : -1) * (6 + k * 2.3), 0, -8 - k * 7); s.add(c); }
    // railroad (ends)
    const rail = new THREE.Group(); s.add(rail);
    for (let k = 0; k < 40; k++) rail.add(at(box(2.4, 0.12, 0.3, '#5a3a24'), -16, 0.06, -4 - k * 1.2));
    for (const x of [-16.7, -15.3]) rail.add(at(box(0.1, 0.12, 48, '#5a5a6a', { metal: 0.6 }), x, 0.15, -28));
    rail.add(at(box(2.6, 1.2, 0.4, '#c8323c'), -16, 0.6, -3.6));
    const endSign = WD.textPlane(['END OF', 'RAILROAD'], 2.2, 1.2, { bg: '#f4ead2', fg: '#2a1a10', font: 'bold 72px DejaVu Sans', w: 512, h: 280 });
    at(endSign, -16, 2.2, -3.3); s.add(endSign); s.add(at(cyl(0.06, 0.06, 2, '#5a3a24'), -16, 1, -3.5));
    // wagon + horses
    const wg = WD.wagon('#f4ead2', '#8a5a34'); s.add(wg);
    for (let k = 0; k < 5; k++) { const c = WD.crate(0.55, 'U.S. MAIL'); at(c, -0.9 + (k % 3) * 0.6, 1.3 + Math.floor(k / 3) * 0.4, -0.2 + (k % 2) * 0.35); wg.add(c); }
    const hs = [WD.horse('#8a5a34'), WD.horse('#5a3a24')];
    hs.forEach((h, i) => { h.root.position.set(3.6, 0, i ? 0.55 : -0.55); h.root.scale.setScalar(0.8); wg.add(h.root); });
    const driver = WD.person({ coat: '#3a4a6a', hat: 'cowboy', hatColor: '#6a4a2a', mustache: '#3a2a1a', scale: 0.7 }); at(driver.root, 1.1, 1.3, 0, 0, Math.PI / 2); wg.add(driver.root);
    // sun disk
    if (preset === 'sunset') { const sun = mesh(new THREE.CircleGeometry(9, 48), new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false })); at(sun, 40, 14, -130); s.add(sun); }
    s.userData.update.push((t, sh) => {
      const x = -7 + (t - sh.t) * 1.0;
      wg.position.set(x, 0, -6); wg.rotation.y = 0;
      wg.userData.wheels.forEach(w => w.rotation.z = -(t - sh.t) * 2.5);
      hs.forEach(h => h.step(t, 0.6));
      driver.pose({ armL: [60, 0, 40], armR: [60, 0, 40], mood: 'neutral', bob: 6 }, t);
    });
    s.userData.wagon = wg;
    return s;
  }

  // ---------- town of Vernal (day / night) ----------
  function town(night) {
    const s = WD.makeScene(night ? 'night' : 'day', { fogNear: 25, fogFar: 110 });
    WD.ground(s, night ? '#8a6a5a' : '#d8a868', 300, 60);
    for (const [x, z, w, h, c] of [[-9, -10, 5, 4.5, '#c8823c'], [-15, -6, 4, 3.6, '#a8c0d0'], [9, -10, 5, 4, '#b8323c'], [15, -6, 4, 5, '#e8d4b0'], [-4, -22, 5, 3.5, '#8a9a5a'], [6, -24, 6, 4, '#c8a070']]) {
      const b = new THREE.Group(); b.position.set(x, 0, z); s.add(b);
      b.add(at(box(w, h, 4, c, { map: WD.planksTex(c, 2, 2, x) }), 0, h / 2, 0));
      b.add(at(box(w + 0.4, 0.8, 4.2, WD.LIGHT ? '#6b3f25' : '#6b3f25'), 0, h + 0.4, 0));
      for (const wx of [-w * 0.28, w * 0.28]) b.add(at(WD.windowPane(0.9, 1.1, night ? '#ffcf80' : '#7aa8d8', '#f4ead2', night ? 2 : 0.6), wx, h * 0.62, 2.02));
      b.add(at(box(1, 2, 0.1, '#4a2a18'), 0, 1, 2.02));
      if (night) WD.pointLamp(s, x, h * 0.6, z + 3, '#ffc46a', 10, 8, false);
    }
    for (const [x, z] of [[-20, -30], [22, -28], [-26, -12], [28, -14]]) { const tr = WD.tree(5, night ? '#2a5a4a' : '#4a9a4a'); at(tr, x, 0, z); s.add(tr); }
    const mtn = WD.mesa(60, 16, 30, night ? '#5a4a6a' : '#b87a5a'); at(mtn, 0, 0, -90); s.add(mtn);
    // the bank (grows brick by brick)
    const bank = new THREE.Group(); s.add(bank); bank.position.set(0, 0, -6);
    const walls = box(7, 5, 5, '#b5563f', { map: WD.bricksTex('#b5563f', 4, 3) }); walls.geometry.translate(0, 2.5, 0); bank.add(walls);
    const roof = box(7.6, 0.6, 5.6, '#e8d8b0'); bank.add(at(roof, 0, 5.3, 0));
    const bsign = WD.textPlane('BANK OF VERNAL', 5.2, 0.8, { bg: '#1a2a4a', fg: '#f2c14e', font: 'bold 62px DejaVu Serif', border: '#f2c14e', w: 1024, h: 160 }); at(bsign, 0, 4.4, 2.52); bank.add(bsign);
    const bwins = [];
    for (const wx of [-2.2, 2.2]) { const w = WD.windowPane(1.3, 1.8, night ? '#ffd28a' : '#8ab8e8', '#f4ead2', night ? 2.2 : 0.8); at(w, wx, 2.2, 2.52); bank.add(w); bwins.push(w); }
    bank.add(at(box(1.4, 2.6, 0.15, '#3a2a1a'), 0, 1.3, 2.52));
    for (const x of [-0.95, 0.95]) bank.add(at(cyl(0.18, 0.2, 3.4, '#f4ead2'), x, 1.7, 2.8));
    if (night) { WD.pointLamp(s, 0, 3, -1.5, '#ffc46a', 40, 14, false); WD.lampPost(s, -5, -1.5, true); WD.lampPost(s, 5, -1.5, true); }
    // empty lot sign (day)
    const lot = WD.textPlane(['FUTURE SITE', 'BANK OF VERNAL'], 3.2, 1.6, { bg: '#f4ead2', fg: '#2a1a10', font: 'bold 56px DejaVu Sans', w: 640, h: 320 });
    at(lot, 3.5, 2.3, -1); s.add(lot); s.add(at(cyl(0.07, 0.07, 2, '#5a3a24'), 3.5, 1, -1.05));
    // people
    const col = WD.person(COLT); at(col.root, -1.5, 0, 1.5, 0, 0.2); s.add(col.root);
    const wk = [WD.person(WORKER), WD.person({ ...WORKER, coat: '#4a6a8a', hat: 'hardhat', hatColor: '#e0b040', skin: '#c89070' })];
    wk.forEach((w, i) => { at(w.root, i ? 3 : -3.5, 0, -2.6, 0, i ? -0.4 : 0.4); s.add(w.root); });
    const pile = new THREE.Group(); s.add(pile); pile.position.set(-4.5, 0, -1.5);
    for (let k = 0; k < 9; k++) pile.add(at(WD.crate(0.6, 'U.S. MAIL'), (k % 3) * 0.65, Math.floor(k / 3) * 0.42, 0, 0, (k * 0.5) % 0.4));
    s.userData.update.push((t) => {
      let grow;
      if (!night) { grow = 0; lot.visible = true; walls.visible = roof.visible = bsign.visible = false; bwins.forEach(w => w.visible = false); bank.children.forEach(c => c.visible = false); pile.visible = false; wk.forEach(w => w.root.visible = false); }
      else {
        lot.visible = false; pile.visible = t < 50;
        grow = t < 50.2 ? clamp((t - 46.7) / 3.3) : 1;
        bank.children.forEach(c => c.visible = true);
        walls.scale.y = Math.max(0.02, grow); roof.visible = grow >= 1; bsign.visible = grow >= 1; bwins.forEach(w => w.visible = grow > 0.7);
        bank.children.slice(-3).forEach(c => c.visible = grow >= 1);
        wk.forEach((w, i) => { w.root.visible = t < 50.2; w.pose({ armR: [70 + 30 * Math.sin(t * 6 + i), 10, 40], armL: [20, 10, 20], mood: 'happy', look: [i ? 20 : -20, 0] }, t); });
      }
      col.pose({ armR: !night ? [95, 30, 5] : [10, 12, 10], armL: [10, 12, 10], mood: night ? 'happy' : 'smug', talk: !night && t < 20.9, look: [night ? 0 : 25, night ? -10 : 0] }, t);
      col.root.position.set(night ? -3.2 : -1.5, 0, night ? 2.5 : 1.5);
      col.root.visible = !night || t > 50.2;
    });
    return s;
  }

  // ---------- Coltharp's office at sunset: reading the rules, packing crates ----------
  function office() {
    const s = WD.makeScene('indoor', { bg: '#2a1a14' });
    s.userData.hemi.color.set('#ffc0a0'); s.userData.sun.color.set('#ff9a60'); s.userData.sun.position.set(-6, 5, 4);
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#6a2a3a', motif: '#d8a060', floor: '#8a5a34', kind: 'stripe' });
    const win = WD.windowPane(2.6, 3.2, '#ff9a7a', '#f4ead2', 1.8); at(win, -3.5, 3.4, -4.95); s.add(win);
    const sunL = new THREE.SpotLight('#ffb070', 60, 30, 0.6, 0.6); sunL.position.set(-3.5, 4.5, -6); sunL.target.position.set(0, 0, 2); sunL.castShadow = true; s.add(sunL); s.add(sunL.target);
    // big rules poster
    const poster = WD.textPlane(['PARCEL POST', 'RULES 1913', '', 'PACKAGES UP TO', '50 LBS', 'ANYWHERE IN THE U.S.'], 3.2, 3.8, { bg: '#f4ead2', fg: '#2a1a10', font: 'bold 54px DejaVu Serif', border: '#8a2a2a', w: 600, h: 720 });
    at(poster, 2.8, 3.3, -4.9); s.add(poster);
    const glowRing = mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 48), mat('#ff3a3a', { emissive: '#ff3a3a', ei: 2 }), { cast: false }); glowRing.scale.set(1.6, 0.4, 1); at(glowRing, 2.8, 2.35, -4.8); s.add(glowRing);
    // desk
    s.add(at(box(4, 0.15, 1.8, '#5a3520', { map: WD.planksTex('#5a3520', 2, 1) }), 0, 1.4, -1));
    for (const [x, z] of [[-1.8, -1.7], [1.8, -1.7], [-1.8, -0.3], [1.8, -0.3]]) s.add(at(box(0.15, 1.4, 0.15, '#4a2a18'), x, 0.7, z));
    const lampG = new THREE.Group(); lampG.add(at(cyl(0.04, 0.04, 0.7, '#c8a040', { metal: 0.6 }), 0, 0.35, 0)); lampG.add(at(mesh(new THREE.ConeGeometry(0.3, 0.3, 20, 1, true), mat('#2a6a3a', { extra: { side: THREE.DoubleSide } })), 0, 0.75, 0)); at(lampG, 1.5, 1.48, -1.4); s.add(lampG);
    WD.pointLamp(s, 1.5, 2.05, -1.3, '#ffcf80', 10, 8);
    // bricks + crates on the floor, scale
    const bricks = new THREE.Group(); s.add(bricks); bricks.position.set(-3.5, 0, 1);
    for (let k = 0; k < 24; k++) bricks.add(at(box(0.44, 0.2, 0.22, '#b5563f', { map: WD.noiseTex('#b5563f', 1, 1, 0.3, k) }), (k % 4) * 0.46, 0.1 + Math.floor(k / 8) * 0.21, (Math.floor(k / 4) % 2) * 0.24));
    const crate = WD.crate(0.8, 'U.S. MAIL'); at(crate, 0.6, 0, 1.4); s.add(crate);
    const inBricks = []; for (let k = 0; k < 6; k++) { const b = box(0.3, 0.14, 0.18, '#b5563f'); s.add(b); inBricks.push(b); }
    const sc = new THREE.Group(); s.add(sc); sc.position.set(2.4, 0, 1.6);
    sc.add(at(box(1, 0.15, 0.8, '#c8a040', { metal: 0.5, rough: 0.3 }), 0, 0.08, 0));
    sc.add(at(cyl(0.05, 0.05, 0.95, '#c8a040', { metal: 0.5 }), 0, 0.5, -0.45));
    sc.add(at(mesh(new THREE.CircleGeometry(0.4, 32), mat('#f8f4e8')), 0, 1.35, -0.33));
    const dtxt = WD.textPlane('49 LB', 0.6, 0.25, { bg: '#f8f4e8', fg: '#c8323c', font: 'bold 120px DejaVu Sans', border: null, w: 512, h: 200 }); at(dtxt, 0, 1.17, -0.31); sc.add(dtxt);
    const ndl = box(0.03, 0.34, 0.02, '#c8323c'); ndl.geometry.translate(0, 0.17, 0); at(ndl, 0, 1.35, -0.3); sc.add(ndl);
    const sCrate = WD.crate(0.6, 'U.S. MAIL'); at(sCrate, 0, 0.16, 0); sc.add(sCrate);
    const col = WD.person(COLT); s.add(col.root);
    const paper = box(0.6, 0.8, 0.02, '#f4ead2'); s.add(paper);
    s.userData.update.push((t) => {
      const reading = t < 34.1;
      if (reading) {
        at(col.root, -0.3, 0, 0.5, 0, 0.35);
        col.pose({ armR: [50, 5, 70], armL: [50, 5, 70], mood: t > 29.4 ? 'happy' : 'neutral', look: [30, -8], talk: t > 29.6 && t < 31.8 }, t);
        const h = col.handPos(0).add(col.handPos(1)).multiplyScalar(0.5); paper.position.set(h.x, h.y + 0.05, h.z + 0.1); paper.rotation.set(-0.3, 0.35, 0); paper.visible = true;
        glowRing.visible = t > 29.8; glowRing.material.emissiveIntensity = 1.5 + Math.sin(t * 8);
      } else {
        paper.visible = false; glowRing.visible = false;
        at(col.root, -0.5, 0, 1.6, 0, 0.9);
        const ph = (t * 1.4) % 1;
        col.pose({ armR: [lerp(30, 80, ph), 5, 50], armL: [lerp(30, 80, ph), 5, 50], mood: 'happy', lean: 15, look: [-10, -15] }, t);
      }
      inBricks.forEach((b, k) => { const on = !reading && t > 34.3 + k * 0.35; b.visible = on; at(b, 0.45 + (k % 3) * 0.32, 0.5 + Math.floor(k / 3) * 0.15, 1.3 + (k % 2) * 0.1); });
      ndl.rotation.z = reading ? 0 : -lerp(0, 2.4, ease(t, 35.6, 1.0)) + 0.03 * Math.sin(t * 20);
      dtxt.visible = !reading && t > 36.5;
    });
    return s;
  }

  S.po = postOffice(false); S.poN = postOffice(true);
  S.desD = desert('day'); S.desS = desert('sunset');
  S.town = town(false); S.townN = town(true);
  S.off = office();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'po', t: 0.0, from: P([0, 4.2, 11], [0, 2.2, -2], 40), to: P([-0.5, 3.6, 8.5], [-0.5, 2.2, -2], 40) },
  { s: 'po', t: 3.2, from: P([0.4, 3.0, 6.8], [-2.4, 2.2, 0.6], 34), to: P([0.1, 2.9, 6.0], [-2.4, 2.2, 0.6], 32) },
  { s: 'po', t: 6.9, from: P([3.2, 1.8, 3.2], [1.3, 0.8, -0.8], 38), to: P([2.6, 2.4, 3.6], [1.3, 0.9, -0.8], 36) },
  { s: 'desD', t: 9.9, from: P([-6, 3, 6], [-10, 1.5, -6], 40), to: P([-3, 3.5, 7], [-8, 1.5, -6], 40) },
  { s: 'po', t: 11.7, from: P([-0.9, 3.3, 3.4], [-1.2, 2.7, -3.3], 34), to: P([-1.0, 3.2, 2.7], [-1.2, 2.7, -3.3], 32) },
  { s: 'po', t: 13.0, from: P([3.5, 3.0, 3.0], [1.6, 2.6, -3.4], 36), to: P([3.0, 3.0, 2.6], [1.6, 2.6, -3.4], 34) },
  { s: 'po', t: 14.3, from: P([3.4, 2.2, 3.2], [1.2, 1.9, -1.4], 36), to: P([3.0, 2.1, 2.7], [1.2, 1.9, -1.4], 34) },
  { s: 'town', t: 16.9, from: P([2, 3.5, 12], [0, 2.2, -2], 40), to: P([0.5, 3.2, 9], [-0.5, 2.2, -1], 38) },
  { s: 'town', t: 18.7, from: P([0.8, 2.9, 7.0], [-0.2, 2.2, 1.0], 36), to: P([0.6, 2.8, 6.2], [-0.2, 2.2, 1.0], 34) },
  { s: 'desD', t: 20.9, from: P([-12, 2.5, 4], [-16, 1.4, -4], 40), to: P([-13, 2.2, 2.5], [-16, 1.6, -3.4], 36) },
  { s: 'po', t: 22.8, from: P([3.4, 2.9, 2.2], [3.3, 1.7, -2.1], 40), to: P([3.3, 2.7, 1.6], [3.3, 1.7, -2.1], 38) },
  { s: 'po', t: 24.8, from: P([0, 4, 9], [0.8, 1.5, -1], 40), to: P([0.5, 3.4, 7], [0.8, 1.3, -1], 38) },
  { s: 'off', t: 27.1, from: P([0, 3.4, 8], [0, 2.4, -2], 42), to: P([0.3, 3.2, 6.8], [0.2, 2.4, -2], 40) },
  { s: 'off', t: 29.5, from: P([1.6, 3.2, 1.4], [2.8, 3.0, -4.9], 40), to: P([1.9, 3.0, 0.6], [2.8, 2.7, -4.9], 36) },
  { s: 'off', t: 31.8, from: P([1.2, 3.0, 6.4], [-0.3, 2.2, 0.5], 34), to: P([1.0, 2.9, 5.7], [-0.3, 2.2, 0.5], 32) },
  { s: 'off', t: 34.1, from: P([1.5, 3.2, 6.5], [0.3, 1.2, 1.5], 38), to: P([1.4, 3.0, 5.8], [0.3, 1.1, 1.5], 36) },
  { s: 'off', t: 36.1, from: P([2.5, 1.8, 4.6], [2.4, 1.1, 1.3], 34), to: P([2.5, 1.7, 4.0], [2.4, 1.1, 1.3], 32) },
  { s: 'desS', t: 37.9, from: P([-2, 3.5, 7], [-6, 1.6, -6], 40), to: P([0, 3.2, 6], [-4.5, 1.6, -6], 40) },
  { s: 'desS', t: 40.0, from: P([-1, 2.4, 1], [-5, 1.6, -6], 38), to: P([0, 2.4, 0.5], [-4, 1.6, -6], 38) },
  { s: 'poN', t: 42.6, from: P([0.4, 3.6, 3.0], [0.3, 1.5, -2.1], 38), to: P([0.4, 3.0, 1.8], [0.3, 1.5, -2.1], 34) },
  { s: 'poN', t: 44.4, from: P([-0.6, 3.1, 2.6], [-1.0, 2.5, -3.3], 36), to: P([-0.7, 3.0, 2.0], [-1.0, 2.5, -3.3], 34) },
  { s: 'townN', t: 46.7, from: P([3, 4.5, 13], [0, 2.5, -6], 40), to: P([1, 4, 11], [0, 2.8, -6], 40) },
  { s: 'townN', t: 48.4, from: P([-6, 2.4, 3], [-3.5, 2.0, -2.6], 36), to: P([-5.6, 2.4, 2.4], [-3.5, 2.0, -2.6], 34) },
  { s: 'townN', t: 50.2, from: P([0, 2.2, 14], [0, 3.6, -6], 40), to: P([0, 2.0, 11.5], [0, 3.8, -6], 40) },
  { s: 'townN', t: 52.0, from: P([-1.2, 3.0, 6], [-3.2, 2.5, 2.5], 34), to: P([-1.4, 2.9, 5.4], [-3.2, 2.5, 2.5], 32) },
  { s: 'poN', t: 54.0, from: P([-0.6, 3.3, 3.8], [-1.2, 2.6, -3.3], 36), to: P([-0.8, 3.2, 3.2], [-1.2, 2.6, -3.3], 34) },
  { s: 'poN', t: 55.6, from: P([-4.4, 3.5, 0.5], [-5.4, 3.5, -5.85], 36), to: P([-4.6, 3.5, -0.6], [-5.4, 3.5, -5.85], 34) },
  { s: 'poN', t: 57.4, from: P([-0.5, 3.0, 6], [-2.6, 2.5, 0.8], 34), to: P([-0.8, 2.9, 5], [-2.6, 2.5, 0.8], 30) },
];
