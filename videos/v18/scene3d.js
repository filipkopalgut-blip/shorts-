// John Leonard vs Pepsi: the Harrier jet for 7,000,000 points (1995-1999).  3D scenes.
export const DUR = 65.6;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const JOHN = { coat: '#2a6ad0', pants: '#3a3a4a', buttons: null, eye: '#3a6a9a', browColor: '#5a3a1a', skin: '#fde2cc' };
const TEEN = { coat: '#ff3a5a', pants: '#2a2a34', buttons: null, eye: '#4a2a10', skin: '#e8b890' };
const JUDGE = { coat: '#1a1a22', pants: '#1a1a22', buttons: null, eye: '#4a2a10', browColor: '#e8e8e8', skin: '#f0c8a0', glasses: true };
const LAW = { coat: '#3a3a44', pants: '#2a2a34', buttons: null, tie: '#1a4ad0', eye: '#4a2a10', skin: '#f6d8c0' };
const INV = ['#2aa05a', '#ff8a3c', '#7a3ac8', '#e0303c', '#1a8ab0'];

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};
  const sign = (txt, w, h, bg, fg, font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300) => WD.textPlane([txt], w, h, { bg, fg, font, border, w: cw, h: ch });
  const BLUE = '#1a4ad0', RED = '#e0303c';

  // ---- reusable: the jump jet (nose toward +x) ----
  function jet() {
    const g = new THREE.Group(); const body = '#6f7f6a', dark = '#4a5648';
    g.add(at(cyl(0.42, 0.34, 4.2, body, { metal: 0.5, rough: 0.45 }), 0, 0, 0, 0, 0, Math.PI / 2));
    g.add(at(cyl(0.02, 0.34, 1.3, body, { metal: 0.5, rough: 0.45 }), 2.75, 0, 0, 0, 0, -Math.PI / 2));
    g.add(at(sph(0.36, '#8ad0ff', { metal: 0.6, rough: 0.1, emissive: '#2a6aa0', ei: 0.3 }), 1.4, 0.32, 0, 0, 0, 0, [1.6, 0.8, 0.8]));
    g.add(at(box(1.3, 0.08, 4.4, body, { metal: 0.5, rough: 0.45 }), -0.1, 0.22, 0, 0, 0.0, 0));
    for (const s of [-1, 1]) {
      g.add(at(box(0.9, 0.55, 0.36, dark), 0.6, -0.02, s * 0.5));
      for (const dx of [0.5, -0.5]) g.add(at(cyl(0.16, 0.18, 0.4, '#3a3a3a', { metal: 0.7 }), dx, -0.36, s * 0.55));
      g.add(at(box(0.18, 0.5, 0.06, '#1a1a1a'), -0.3, -0.62, s * 1.9));
    }
    g.add(at(box(0.9, 1.1, 0.08, body), -1.9, 0.6, 0, 0, 0, -0.5));
    g.add(at(box(0.7, 0.06, 1.8, body), -2.0, 0.15, 0));
    g.add(at(box(0.6, 0.2, 0.02, RED, { emissive: RED, ei: 0.4 }), 0.2, 0.1, 0.43));
    for (const s of [-1, 1]) g.add(at(sph(0.13, '#ffffff', { emissive: '#ffffff', ei: 1 }), -0.1, 0.26, s * 2.2));
    return g;
  }
  function can(color = BLUE) {
    const g = new THREE.Group();
    g.add(cyl(0.2, 0.2, 0.62, color, { metal: 0.6, rough: 0.25 }));
    g.add(at(cyl(0.205, 0.205, 0.16, '#ffffff', { metal: 0.3, rough: 0.3 }), 0, 0.03, 0));
    g.add(at(cyl(0.21, 0.21, 0.06, RED, { metal: 0.3, rough: 0.3 }), 0, -0.07, 0));
    g.add(at(cyl(0.17, 0.2, 0.04, '#c8ccd4', { metal: 0.9, rough: 0.2 }), 0, 0.33, 0));
    return g;
  }
  function dust(s, n = 60) {
    const ps = []; for (let k = 0; k < n; k++) { const m = sph(0.25 + (k % 4) * 0.08, '#f0e8d8', { seg: 10, rough: 1 }); m.material.transparent = true; s.add(m); ps.push(m); }
    return (cx, cz, u) => ps.forEach((m, k) => { const a = k * 2.399; const r = 0.6 + u * (2.5 + (k % 5) * 0.6); m.visible = u > 0.01 && u < 0.99; m.position.set(cx + Math.cos(a) * r, 0.2 + (k % 3) * 0.15 + u * 0.4, cz + Math.sin(a) * r); m.material.opacity = 0.75 * (1 - u); m.scale.setScalar(0.6 + u * 1.6); });
  }

  // ---- the TV ad drawn on a screen, by state ----
  function adScreen(dt, t) {
    let st = 'logo'; if (t > 14.0) st = 'shirt'; if (t > 16.0) st = 'glasses'; if (t > 58.2) st = 'new';
    const zeros = t > 62.9 ? 2 : (t > 62.5 ? 1 : 0);
    dt.draw((x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a2aa0'); g.addColorStop(1, '#3a7aff'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.textAlign = 'center'; x.fillStyle = '#ffffff';
      if (st === 'logo') {
        x.beginPath(); x.arc(w / 2, 250, 150, 0, Math.PI * 2); x.fillStyle = '#ffffff'; x.fill(); x.beginPath(); x.arc(w / 2, 250, 150, Math.PI, 0); x.fillStyle = RED; x.fill(); x.fillStyle = BLUE; x.beginPath(); x.ellipse(w / 2, 280, 150, 60, 0, 0, Math.PI); x.fill();
        x.fillStyle = '#ffffff'; x.font = 'bold 110px DejaVu Sans'; x.fillText('PEPSI STUFF', w / 2, 520);
        const k = t > 11.4 ? (t > 12.0 ? (t > 12.9 ? 3 : 2) : 1) : 0; x.font = 'bold 66px DejaVu Sans';
        ['DRINK', 'COLLECT', 'TRADE'].forEach((s, i) => { x.globalAlpha = i < k ? 1 : 0.25; x.fillText(s, 180 + i * 330, 650); }); x.globalAlpha = 1;
      } else if (st === 'shirt' || st === 'glasses') {
        x.font = 'bold 70px DejaVu Sans'; x.fillText('PEPSI STUFF CATALOG', w / 2, 110);
        const items = [['T-SHIRT', '75 PTS'], ['SUNGLASSES', '175 PTS']]; items.forEach(([a, b], i) => {
          const on = i === 0 || st === 'glasses'; x.globalAlpha = on ? 1 : 0.2;
          const cx = 270 + i * 480; x.fillStyle = '#ffffff'; x.fillRect(cx - 200, 170, 400, 420);
          if (i === 0) { x.fillStyle = RED; x.fillRect(cx - 90, 260, 180, 220); x.fillRect(cx - 150, 260, 300, 70); }
          else { x.fillStyle = '#1a1a1a'; x.beginPath(); x.ellipse(cx - 70, 380, 70, 50, 0, 0, 7); x.ellipse(cx + 70, 380, 70, 50, 0, 0, 7); x.fill(); x.fillRect(cx - 10, 365, 20, 14); }
          x.fillStyle = '#1a1a2a'; x.font = 'bold 54px DejaVu Sans'; x.fillText(a, cx, 545); x.fillStyle = '#ffd23f'; x.font = 'bold 80px DejaVu Sans'; x.fillText(b, cx, 690); x.globalAlpha = 1;
        });
      } else {
        x.font = 'bold 80px DejaVu Sans'; x.fillText('HARRIER FIGHTER', w / 2, 200);
        x.fillStyle = zeros ? '#ffd23f' : '#ffffff'; x.font = 'bold 150px DejaVu Sans';
        const base = '7,000,000'; const txt = zeros === 2 ? '700,000,000' : (zeros === 1 ? '70,000,000' : base);
        WD.fitText(x, txt, w - 80, 150); x.fillText(txt, w / 2, 430);
        x.fillStyle = '#ffffff'; x.font = 'bold 76px DejaVu Sans'; x.fillText('PEPSI POINTS', w / 2, 560);
      }
      x.textAlign = 'left';
    }, st + Math.floor(t * 2) % 1 + zeros + (t > 11.4) + (t > 12.0) + (t > 12.9));
  }

  // ---------- LIVING ROOM: John watches the ad ----------
  function living() {
    const s = WD.makeScene('indoorNight', { bg: '#140a20' });
    WD.room(s, { w: 14, d: 12, h: 6, wall: '#3a2a6a', motif: '#5a4a9a', floor: '#8a5a3a', kind: 'stripe', wains: '#2a1a40' });
    const dt = WD.dynTex(1200, 760);
    const tv = new THREE.Group(); tv.add(at(box(4.5, 2.9, 0.35, '#1a1a1e', { rough: 0.4 }), 0, 0, -0.05)); tv.add(at(mesh(new THREE.PlaneGeometry(4.2, 2.6), WD.screenMat(dt, 0.55), { cast: false }), 0, 0, 0.13)); at(tv, 0, 3.0, -4.3); s.add(tv);
    s.add(at(box(5.2, 1.0, 1.2, '#6a3a2a'), 0, 0.5, -4.4));
    const glow = new THREE.PointLight('#5a8aff', 18, 10, 1.6); glow.position.set(0, 3, -2.4); s.add(glow);
    const sofa = new THREE.Group(); sofa.add(at(box(4.2, 0.6, 1.6, '#e0603a', { rough: 0.9 }), 0, 0.5, 0)); sofa.add(at(box(4.2, 1.4, 0.4, '#e0603a', { rough: 0.9 }), 0, 1.0, 0.7)); for (const sx of [-2.0, 2.0]) sofa.add(at(box(0.4, 1.0, 1.6, '#c84a2a', { rough: 0.9 }), sx, 0.8, 0)); at(sofa, 0, 0, 0.3); s.add(sofa);
    const john = WD.person(JOHN); WD.hair(john, '#5a3a1a', 'none'); s.add(john.root);
    const cans = []; for (let k = 0; k < 9; k++) { const c = can(); s.add(c); cans.push(c); }
    const calc = new THREE.Group(); calc.add(box(0.35, 0.5, 0.06, '#2a2a34')); calc.add(at(box(0.28, 0.12, 0.065, '#a8d8a0', { emissive: '#a8d8a0', ei: 0.6 }), 0, 0.15, 0)); s.add(calc);
    for (let k = 0; k < 6; k++) s.add(at(box(0.6, 0.8 + (k % 3) * 0.2, 0.05, ['#ffd23f', '#3bd0ff', '#ff6aa8'][k % 3], { emissive: '#ffffff', ei: 0.06 }), -6.9, 3.0 + (k % 2) * 1.2, -3.5 + k * 1.2, 0, Math.PI / 2));
    WD.pointLamp(s, 4.5, 3.6, 1.5, '#ffb070', 8, 10, true);
    s.userData.update.push((t, sh) => {
      adScreen(dt, t);
      at(john.root, 0, 0.62, 0.0, 0, Math.PI);
      const laugh = t > 26.0 && t < 27.2; const math = t > 27.2 && t < 28.4; const end = t > 58.2;
      let mood = 'neutral'; if (t > 10 && t < 18) mood = 'happy'; if (laugh) mood = 'laugh'; if (math) mood = 'smug'; if (end) mood = t > 63.0 ? 'shock' : 'sad';
      john.pose({ mood, armL: [60, 10, 70], armR: math ? [100, 10, 60] : (end && t > 63 ? [150, 30, 40] : [60, 10, 70]), look: [0, 0], bob: laugh ? 9 : 0 }, t);
      john.legs.forEach((l) => (l.rotation.x = -1.4));
      const h = john.handPos(1); calc.visible = math; calc.position.set(h.x, h.y + 0.2, h.z - 0.08); calc.rotation.set(-0.5, Math.PI, 0);
      cans.forEach((c, k) => at(c, -2.2 + (k % 5) * 0.32, 1.32, -4.0 + Math.floor(k / 5) * 0.3));
      cans.forEach((c, k) => (c.visible = k < 3 + Math.floor(clamp((t - 9) / 5) * 6)));
    });
    return s;
  }
  S.living = living();

  // ---------- SCHOOL: the ad's jet lands at school (also the hook) ----------
  function school() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 }); WD.clouds(s, { y: 24, z: -40 });
    WD.ground(s, '#7ac85a', 200, 30, 'noise');
    s.add(at(box(14, 0.06, 8, '#9a9aa0', { rough: 0.9 }), 0, 0.03, -1));
    const hs = WD.house('#f4c88a', '#c84a3a', { w: 14, d: 6, h: 5.2, door: '#3a7ad0' }); at(hs, 0, 0, -10); s.add(hs);
    const nm = sign('HIGH SCHOOL', 7, 1.1, '#1a4ad0', '#ffffff', 'bold 150px DejaVu Sans', '#ffffff', 1024, 180); at(nm, 0, 4.4, -6.9); s.add(nm);
    for (const x of [-8, 8, -11, 11]) { const tr = WD.tree(3.6); at(tr, x, 0, -6 + Math.abs(x) * 0.2); s.add(tr); }
    const j = jet(); s.add(j); const pilot = sph(0.2, '#fde2cc', { seg: 16 }); j.add(at(pilot, 1.3, 0.42, 0));
    const kids = WD.crowd(s, 12, { x0: -7, x1: 7, z0: 2.5, z1: 4.0, seed: 18, scale: 0.85 });
    const puff = dust(s);
    const tag = sign('7,000,000 PTS', 4.4, 1.0, '#ffd23f', BLUE, 'bold 150px DejaVu Sans', BLUE, 1024, 240); s.add(tag);
    const name = sign('HARRIER FIGHTER', 4.4, 0.7, BLUE, '#ffffff', 'bold 120px DejaVu Sans', '#ffffff', 1024, 170); s.add(name);
    const cans = []; for (let k = 0; k < 14; k++) { const c = can(k % 3 === 0 ? RED : BLUE); s.add(c); cans.push(c); }
    const price = sign('$30,000,000+', 5.4, 1.2, '#2aa05a', '#ffffff', 'bold 150px DejaVu Sans', '#ffffff', 1024, 230); s.add(price);
    const cheap = sign('$700,000', 4.2, 1.1, '#ffffff', RED, 'bold 150px DejaVu Sans', RED, 1024, 260); s.add(cheap);
    s.userData.update.push((t, sh) => {
      const hook = t < 4.4; const land = t > 18.0 && t < 27; const value = t > 36.9 && t < 40;
      // jet: hovers in hook, lands in ad, parked for value shot
      let y = 3.2 + Math.sin(t * 2) * 0.15, x = 0, z = 0.4;
      if (land) { const u = ease(t, 20.2, 2.4); y = lerp(9, 0.95, u) + (1 - u) * Math.sin(t * 3) * 0.2; }
      if (value) y = 0.95;
      at(j, x, y, z, Math.sin(t * 1.7) * 0.04 * (y > 1 ? 1 : 0), -0.35, Math.sin(t * 1.3) * 0.03 * (y > 1 ? 1 : 0)); j.scale.setScalar(1.1);
      puff(x, z, land ? clamp((t - 21.2) / 2.2) : (hook ? (t * 0.45) % 1 : 0));
      kids.cheer(t, land || hook ? 'laugh' : 'happy');
      const tg = ease(t, 23.4, 0.3); tag.visible = name.visible = t > 23.3 && t < 27; at(name, 0, lerp(9, 6.7, tg), 1.5); at(tag, 0, lerp(9, 5.5, tg), 1.5, 0, 0, -0.05); tag.scale.setScalar(tg * (1 + 0.04 * Math.sin(t * 8)));
      cans.forEach((c, k) => { const ph = (t * 0.35 + k * 0.071) % 1; c.visible = hook; at(c, Math.sin(k * 2.7) * 4.5, 9 - ph * 9, Math.cos(k * 1.9) * 2 + 1, t * 2 + k, k, t * 3); c.scale.setScalar(1.6); });
      price.visible = value && t > 37.5; at(price, 2.4, 4.3, 1.8, 0, -0.2, 0.06); price.scale.setScalar(ease(t, 37.5, 0.25));
      cheap.visible = value && t > 36.9; at(cheap, -2.6, 5.7, 1.8, 0, 0.2, -0.06); cheap.scale.setScalar(ease(t, 36.9, 0.25) * (t > 38.6 ? 0.7 : 1));
    });
    return s;
  }
  S.school = school();

  // ---------- BOARD: John does the math ----------
  function board() {
    const s = WD.makeScene('indoor', { bg: '#fff0d8' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#ffd8a0', motif: '#ffe8c0', floor: '#c89058', kind: 'stripe', wains: '#2a8a6a' });
    const dt = WD.dynTex(1400, 800); const bd = mesh(new THREE.PlaneGeometry(7, 4), WD.screenMat(dt, 0.35), { cast: false }); at(bd, 0, 3.3, -4.88); s.add(bd);
    s.add(at(box(7.3, 4.3, 0.1, '#8a5a34'), 0, 3.3, -4.95));
    const john = WD.person(JOHN); WD.hair(john, '#5a3a1a', 'none'); s.add(john.root);
    const coins = []; for (let k = 0; k < 18; k++) { const c = WD.coin(0.22, '¢'); s.add(c); coins.push(c); }
    WD.pointLamp(s, 0, 5.4, 1, '#fff0d0', 14, 14, false);
    s.userData.update.push((t) => {
      let st = 0; if (t > 30.2) st = 1; if (t > 32.6) st = 2; if (t > 33.6) st = 3; if (t > 35.3) st = 4;
      dt.draw((x, w, h) => {
        x.fillStyle = '#1a4a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.textAlign = 'center';
        x.font = 'bold 70px DejaVu Sans'; x.fillText('RULES - small print', w / 2, 100);
        if (st >= 1) { x.font = '52px DejaVu Sans'; x.fillText('short on points?  BUY THEM', w / 2, 210); }
        if (st >= 2) { x.fillStyle = '#ffd23f'; x.font = 'bold 110px DejaVu Sans'; x.fillText('10¢ each', w / 2, 360); }
        if (st >= 3) { x.fillStyle = '#ffffff'; x.font = 'bold 90px DejaVu Sans'; x.fillText('7,000,000 × $0.10', w / 2, 530); }
        if (st >= 4) { x.fillStyle = '#3bff8a'; x.font = 'bold 120px DejaVu Sans'; x.fillText('= $700,000', w / 2, 700); }
        x.textAlign = 'left';
      }, st);
      at(john.root, 2.6, 0, -2.4, 0, -0.5);
      const point = t > 29.4 && t < 36.8;
      john.pose({ mood: st >= 4 ? 'laugh' : (st >= 2 ? 'smug' : 'neutral'), armL: [60, 10, 40], armR: point ? [130, -20, 10] : [60, 10, 40], look: [-30, 5], talk: true }, t);
      coins.forEach((c, k) => { const u = clamp((t - 32.6 - k * 0.08) / 1.4); c.visible = u > 0 && u < 1; at(c, -3 + (k % 6) * 1.1, lerp(6, 0.3, u * u), -1 + Math.floor(k / 6) * 0.8, t * 4 + k, k, 0); });
    });
    return s;
  }
  S.board = board();

  // ---------- DEAL: investors, the check, the mailbox ----------
  function deal() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 });
    WD.ground(s, '#e0a070', 200, 30, 'noise');
    WD.mountains(s, { z: -70, h: 20, color: '#7a4a8a', snow: '#ffc0d0' });
    const john = WD.person(JOHN); WD.hair(john, '#5a3a1a', 'none'); s.add(john.root);
    const inv = INV.map((c, i) => { const p = WD.person({ coat: c, pants: '#2a2a34', buttons: null, tie: i % 2 ? '#ffd23f' : null, eye: '#4a2a10', skin: ['#f6d8c0', '#c89070', '#fde2cc', '#8a5a3a', '#f0c8a0'][i] }); WD.hair(p, ['#1a1a1a', '#5a3a1a', '#c8902a', '#1a1a1a', '#8a8a8a'][i], i === 2 ? 'pony' : 'none'); s.add(p.root); return p; });
    const bags = []; for (let k = 0; k < 5; k++) { const b = new THREE.Group(); b.add(sph(0.38, '#c8a060', { rough: 0.9 })); b.add(at(cyl(0.12, 0.2, 0.22, '#a8804a'), 0, 0.4, 0)); const d = WD.textPlane(['$'], 0.4, 0.4, { bg: '#c8a060', fg: '#2a8a3a', font: 'bold 200px DejaVu Sans', border: '#c8a060', w: 200, h: 200 }); d.position.z = 0.36; b.add(d); s.add(b); bags.push(b); }
    const dt = WD.dynTex(1400, 640); const chk = mesh(new THREE.BoxGeometry(4.6, 2.1, 0.05), [mat('#e8f4e8'), mat('#e8f4e8'), mat('#e8f4e8'), mat('#e8f4e8'), WD.screenMat(dt, 0.35), mat('#e8f4e8')]); s.add(chk);
    dt.draw((x, w, h) => { x.fillStyle = '#f4fbf2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a8a4a'; x.lineWidth = 14; x.strokeRect(12, 12, w - 24, h - 24); x.fillStyle = '#2a5a3a'; x.font = 'bold 56px DejaVu Sans'; x.fillText('PAY TO: PEPSI', 50, 100); x.font = '44px DejaVu Sans'; x.fillText('For: 1 Harrier jet', 50, 170); x.fillText('+ 15 points', 50, 230); x.fillStyle = '#1a1a2a'; x.textAlign = 'center'; WD.fitText(x, '$700,008.50', w - 120, 230); x.fillText('$700,008.50', w / 2, 480); x.textAlign = 'left'; });
    const env = new THREE.Group(); env.add(box(1.6, 1.0, 0.05, '#f4ead2')); env.add(at(box(0.3, 0.36, 0.06, RED), 0.55, 0.25, 0)); s.add(env);
    const hq = new THREE.Group(); hq.add(at(box(5, 8, 4, '#d8e4f4', { metal: 0.3, rough: 0.3 }), 0, 4, 0)); for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) hq.add(at(box(0.8, 0.8, 0.05, '#3a7ad0', { emissive: '#7ab8ff', ei: 0.5 }), -1.6 + c * 1.07, 1.4 + r * 1.1, 2.03)); const lg = sign('PEPSI HQ', 4.4, 0.9, BLUE, '#ffffff', 'bold 150px DejaVu Sans', '#ffffff', 1024, 210); at(lg, 0, 8.6, 2.05); hq.add(lg); at(hq, 9, 0, -8, 0, -0.5); s.add(hq);
    const coupons = []; for (let k = 0; k < 8; k++) { const c = WD.textPlane(['FREE', 'SODA'], 0.8, 0.5, { bg: '#ffffff', fg: BLUE, font: 'bold 90px DejaVu Sans', border: RED, w: 300, h: 190 }); s.add(c); coupons.push(c); }
    WD.pointLamp(s, 0, 7, 6, '#ffe8c0', 30, 25, false);
    s.userData.update.push((t, sh) => {
      at(john.root, 0, 0, 0.5, 0, 0.1);
      const back = t > 48.2;
      john.pose({ mood: back ? (t > 50.4 ? 'angry' : 'shock') : 'happy', armL: [70, 10, 40], armR: t > 42.4 && t < 43.4 ? [150, 20, 10] : [70, 10, 40], look: [0, 4], talk: true }, t);
      inv.forEach((p, i) => { const a = -1.15 + i * 0.58; at(p.root, Math.sin(a) * 3.0, 0, 0.5 - Math.cos(a) * 1.6 + 1.2, 0, -a * 0.6); p.pose({ mood: back ? 'shock' : 'laugh', armL: [120, 30, 30], armR: [60, 10, 40], look: [0, 0], bob: back ? 0 : 7 }, t + i); const h = p.handPos(0); bags[i].position.set(h.x, h.y + 0.25, h.z + 0.15); bags[i].visible = t < 42.6; });
      const fly = clamp((t - 42.9) / 1.0);
      chk.visible = t > 43.4 && t < 48.2; at(chk, 0, 4.3, 1.8, 0, 0, Math.sin(t * 2) * 0.03); chk.scale.setScalar(ease(t, 43.4, 0.3));
      env.visible = (t > 42.6 && t < 43.5) || (back && t < 49.3); const bu = clamp((t - 48.2) / 1.0);
      if (!back) at(env, lerp(0.4, 9, fly), 2.8 + Math.sin(fly * Math.PI) * 3, lerp(0.8, -6, fly), 0, 0, fly * 3);
      else at(env, lerp(9, 0.3, bu), 2.6 + Math.sin(bu * Math.PI) * 3, lerp(-6, 1.4, bu), 0, 0, -bu * 3);
      coupons.forEach((c, k) => { const u = clamp((t - 49.3 - k * 0.07) / 0.8); c.visible = u > 0 && t < 50.5; at(c, 0.3 + Math.sin(k * 2.3) * 1.4 * u, 2.6 + u * (1.5 + (k % 3) * 0.5), 1.4 + Math.cos(k) * 0.6 * u, 0, 0, k + u * 4); });
    });
    return s;
  }
  S.deal = deal();

  // ---------- COURT ----------
  function court() {
    const s = WD.makeScene('indoor', { bg: '#f0e0c8' });
    WD.room(s, { w: 16, d: 12, h: 7, wall: '#c8a878', motif: '#b89868', floor: '#6a4a3a', kind: 'stripe', wains: '#5a3020' });
    const bench = new THREE.Group(); bench.add(at(box(6, 2.0, 1.4, '#6a3a1a', { rough: 0.6 }), 0, 1.0, 0)); bench.add(at(box(6.3, 0.15, 1.6, '#8a5a34'), 0, 2.05, 0)); at(bench, 0, 0, -3.2); s.add(bench);
    const seal = new THREE.Group(); seal.add(cyl(1.0, 1.0, 0.1, '#f2c14e', { metal: 0.7, rough: 0.3 })); seal.rotation.x = Math.PI / 2; at(seal, 0, 5.2, -5.9); s.add(seal);
    s.add(at(box(0.08, 3, 0.08, '#c8ccd4'), -4.6, 1.5, -4.6)); const flag = box(1.4, 0.9, 0.02, '#2a4aa0'); at(flag, -3.9, 2.6, -4.6); s.add(flag);
    const judge = WD.person(JUDGE); WD.hair(judge, '#e8e8e8', 'none'); s.add(judge.root);
    const gavel = new THREE.Group(); gavel.add(at(cyl(0.12, 0.12, 0.45, '#5a2a10'), 0, 0, 0, 0, 0, Math.PI / 2)); gavel.add(at(cyl(0.03, 0.03, 0.6, '#8a5a34'), 0, -0.3, 0)); s.add(gavel);
    const john = WD.person(JOHN); WD.hair(john, '#5a3a1a', 'none'); s.add(john.root);
    const law = WD.person(LAW); WD.hair(law, '#1a1a1a', 'none'); s.add(law.root);
    for (const x of [-2.8, 2.8]) s.add(at(box(2.6, 1.1, 1.0, '#8a5a34'), x, 0.55, 1.2));
    const stamp = sign('NOT SERIOUS', 4.6, 1.1, '#ffffff', RED, 'bold 150px DejaVu Sans', RED, 1024, 250); s.add(stamp);
    WD.pointLamp(s, 0, 6, 2, '#fff0d0', 16, 16, false);
    s.userData.update.push((t) => {
      at(judge.root, 0, 1.1, -3.9); const bang = t > 53.4 && t < 54.4;
      judge.pose({ mood: 'angry', armR: bang ? [110 + 40 * Math.max(0, Math.sin((t - 53.4) * 12)), 10, 30] : [80, 10, 40], armL: [60, 10, 40], look: [0, -8], talk: t < 56 }, t);
      const h = judge.handPos(1); gavel.position.set(h.x, h.y + 0.25, h.z + 0.1); gavel.rotation.set(0, 0, 0);
      at(john.root, -2.6, 0, 2.4, 0, Math.PI - 0.15); john.pose({ mood: t > 53.8 ? 'sad' : 'neutral', armL: [40, 10, 20], armR: [40, 10, 20], look: [0, 6] }, t);
      at(law.root, 2.6, 0, 2.4, 0, Math.PI + 0.15); law.pose({ mood: t > 53.8 ? 'smug' : 'neutral', armL: [60, 10, 50], armR: [60, 10, 50], look: [0, 6] }, t);
      const st = ease(t, 54.0, 0.2); stamp.visible = t > 53.95 && t < 56.5; at(stamp, 0, 5.0, -2.0 + (1 - st) * 3, 0, 0, 0.1); stamp.scale.setScalar(1.6 - 0.6 * st);
    });
    return s;
  }
  S.court = court();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// living: John seated at (0,*,0) facing -z toward TV at (0,3,-4.3).  school: jet at (0,y,0.4).
export const SHOTS = [
  { s: 'school', t: 0.0, from: P([0, 3.6, 13], [0, 3.6, 0], 44), to: P([0, 3.4, 10.5], [0, 3.3, 0], 42) },
  { s: 'living', t: 2.4, from: P([1.6, 3.8, 3.6], [0, 3.0, -4.3], 44), to: P([1.2, 3.6, 2.8], [0, 3.0, -4.3], 40) },
  { s: 'living', t: 4.4, from: P([1.1, 3.2, -3.4], [0, 2.75, 0], 40), to: P([0.9, 3.15, -3.0], [0, 2.75, 0], 38) },
  { s: 'living', t: 9.3, from: P([1.8, 3.6, 3.0], [0, 3.0, -4.3], 40), to: P([1.2, 3.4, 2.2], [0, 3.0, -4.3], 36) },
  { s: 'living', t: 11.4, from: P([2.3, 3.5, 1.0], [0, 3.0, -4.3], 42), to: P([2.1, 3.4, 0.4], [0, 3.0, -4.3], 40) },
  { s: 'living', t: 14.0, from: P([-2.3, 3.5, 1.0], [0, 3.0, -4.3], 42), to: P([-2.1, 3.4, 0.4], [0, 3.0, -4.3], 40) },
  { s: 'living', t: 16.0, from: P([-1.1, 3.2, -3.4], [0, 2.75, 0], 40), to: P([-0.9, 3.15, -3.0], [0, 2.75, 0], 38) },
  { s: 'school', t: 18.3, from: P([-6, 4.5, 14], [0, 5, 0], 46), to: P([-2, 4.2, 13], [0, 4, 0], 46) },
  { s: 'school', t: 21.6, from: P([5, 6.8, 13], [0, 1.6, 0], 44), to: P([4, 6.4, 12], [0, 1.6, 0], 42) },
  { s: 'school', t: 23.3, from: P([0, 4.6, 12.5], [0, 4.4, 0], 46), to: P([0, 4.6, 11.5], [0, 4.4, 0], 44) },
  { s: 'living', t: 26.0, from: P([1.0, 3.2, -3.4], [0, 2.75, 0], 40), to: P([0.8, 3.15, -2.9], [0, 2.75, 0], 36) },
  { s: 'board', t: 28.3, from: P([1, 3.6, 7], [0, 3.2, -4], 46), to: P([0.6, 3.5, 5.8], [0, 3.3, -4], 44) },
  { s: 'board', t: 32.6, from: P([0, 3.4, 4.0], [0, 3.3, -4.9], 46), to: P([0, 3.4, 3.2], [0, 3.3, -4.9], 44) },
  { s: 'board', t: 35.3, from: P([-0.5, 3.2, 1.6], [2.6, 3.0, -2.4], 40), to: P([-0.3, 3.1, 1.1], [2.6, 3.0, -2.4], 36) },
  { s: 'school', t: 36.9, from: P([0, 3.6, 12], [0, 3.6, 0], 46), to: P([0, 3.6, 10.8], [0, 3.6, 0], 44) },
  { s: 'deal', t: 39.9, from: P([0, 3.4, 9], [0, 2.4, 0.5], 46), to: P([0, 3.2, 7.8], [0, 2.4, 0.5], 44) },
  { s: 'deal', t: 42.6, from: P([-3, 3.6, 8], [3, 3, -3], 48), to: P([-2, 3.6, 8], [5, 3.4, -5], 48) },
  { s: 'deal', t: 43.4, from: P([0, 4.3, 8.4], [0, 4.3, 1.8], 44), to: P([0, 4.3, 7.4], [0, 4.3, 1.8], 42) },
  { s: 'deal', t: 48.2, from: P([2, 3.4, 7.5], [1, 2.6, -1], 46), to: P([1.4, 3.2, 6.6], [0.6, 2.6, 0], 44) },
  { s: 'deal', t: 50.4, from: P([0.7, 2.9, 3.8], [0, 2.6, 0.5], 40), to: P([0.6, 2.85, 3.3], [0, 2.6, 0.5], 36) },
  { s: 'court', t: 51.4, from: P([0, 4.4, 11], [0, 3.0, -2], 48), to: P([0, 4.0, 9.5], [0, 3.0, -2], 46) },
  { s: 'court', t: 53.2, from: P([1.2, 4.0, 1.0], [0, 3.6, -3.9], 44), to: P([1.0, 4.0, 0.4], [0, 3.6, -3.9], 42) },
  { s: 'court', t: 56.6, from: P([-1.9, 3.0, -0.6], [-2.6, 2.5, 2.4], 40), to: P([-2.0, 2.95, -0.2], [-2.6, 2.5, 2.4], 36) },
  // You see (payoff): re-shot ad
  { s: 'living', t: 58.2, from: P([1.6, 3.8, 3.6], [0, 3.0, -4.3], 44), to: P([0.8, 3.4, 2.0], [0, 3.0, -4.3], 40) },
  { s: 'living', t: 61.4, from: P([2.3, 3.5, 0.8], [0, 3.0, -4.3], 40), to: P([2.1, 3.4, 0.2], [0, 3.0, -4.3], 38) },
  { s: 'living', t: 63.6, from: P([1.0, 3.2, -3.4], [0, 2.75, 0], 40), to: P([0.8, 3.15, -2.8], [0, 2.75, 0], 36) },
];
