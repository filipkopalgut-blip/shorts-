// Alex Tew and The Million Dollar Homepage (2005-2006).  3D scenes.
export const DUR = 61.6;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const ALEX = { coat: '#2aa05a', pants: '#2a2a44', buttons: null, eye: '#4a7ab8', browColor: '#6a3a1a', skin: '#fde6d4' };
const MUM = { coat: '#ff6aa8', pants: '#2a2a44', buttons: null, eye: '#4a7ab8', skin: '#fde2cc' };
const DAD = { coat: '#1a4ad0', pants: '#2a2a34', buttons: null, eye: '#3a5a3a', skin: '#f6d8c0', mustache: '#4a3a2a' };
const AUCT = { coat: '#1a1a22', pants: '#1a1a22', buttons: null, tie: '#e0303c', eye: '#4a2a10', skin: '#f0c8a0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};
  const sign = (txt, w, h, bg, fg, font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300) => WD.textPlane([txt], w, h, { bg, fg, font, border, w: cw, h: ch });
  const COLS = ['#e0303c', '#ffd23f', '#4a8af4', '#2aa05a', '#ff8a3c', '#ff6aa8', '#7a3ac8', '#3bd0ff', '#1a1a2a', '#ffffff'];
  // pre-computed ad blocks for the page: [gx, gy, w, h, colorIdx, label] in 10px cells (100x100 grid)
  const ADS = (() => { let a = 7; const r = () => (a = (a * 16807) % 2147483647) / 2147483647; const G = 50; const occ = new Uint8Array(G * G); const out = [];
    const words = ['CASINO', 'SHOP', 'POKER', 'LOANS', 'WEB', 'TOYS', 'DATE', 'NEWS', 'TECH', 'GAMES', 'MUSIC', 'HOTEL', 'BOOKS', 'CARS', 'PIZZA'];
    for (let tries = 0; tries < 20000 && out.length < 900; tries++) {
      const big = r() < 0.16; const w = big ? 3 + Math.floor(r() * 5) : 1 + Math.floor(r() * 2), h = big ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
      const gx = Math.floor(r() * (G - w + 1)), gy = Math.floor(r() * (G - h + 1)); let ok = true;
      for (let y = gy; y < gy + h && ok; y++) for (let x = gx; x < gx + w; x++) if (occ[y * G + x]) { ok = false; break; }
      if (!ok) continue; for (let y = gy; y < gy + h; y++) for (let x = gx; x < gx + w; x++) occ[y * G + x] = 1;
      out.push([gx, gy, w, h, Math.floor(r() * 9), big ? words[Math.floor(r() * words.length)] : null]);
    }
    // order: center-ish first then spread, so filling looks organic
    out.sort((p, q) => (Math.hypot(p[0] - 25, p[1] - 25) + (p[4] * 7) % 15) - (Math.hypot(q[0] - 25, q[1] - 25) + (q[4] * 7) % 15));
    return out; })();
  function drawPage(dt, f, extra = 0) {
    const n = Math.floor(clamp(f) * ADS.length);
    dt.draw((x, w, h) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
      const top = 120, s = (w - 40) / 50; x.fillStyle = '#1a4ad0'; x.fillRect(0, 0, w, top - 10); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold 62px DejaVu Sans'; x.fillText('THE MILLION DOLLAR HOMEPAGE', w / 2, 72); x.textAlign = 'left';
      x.fillStyle = '#e4e6ee'; x.fillRect(20, top, 50 * s, 50 * s);
      x.strokeStyle = '#d8d8e4'; x.lineWidth = 1; x.strokeStyle = '#c4c8d8'; x.lineWidth = 2; for (let k = 0; k <= 50; k += 5) { x.beginPath(); x.moveTo(20 + k * s, top); x.lineTo(20 + k * s, top + 50 * s); x.stroke(); x.beginPath(); x.moveTo(20, top + k * s); x.lineTo(20 + 50 * s, top + k * s); x.stroke(); }
      for (let k = 0; k < n; k++) { const [gx, gy, bw, bh, c, lab] = ADS[k]; x.fillStyle = COLS[c]; x.fillRect(20 + gx * s, top + gy * s, bw * s - 1, bh * s - 1); if (lab) { x.fillStyle = c === 1 || c === 9 ? '#1a1a2a' : '#ffffff'; x.font = `bold ${Math.min(bh * s * 0.5, bw * s / lab.length * 1.5)}px DejaVu Sans`; x.fillText(lab, 22 + gx * s, top + gy * s + bh * s * 0.62); } }
      if (extra) { x.fillStyle = 'rgba(255,210,63,0.9)'; x.fillRect(20 + 21 * s, top + 45 * s, 8 * s, 5 * s); x.fillStyle = '#1a1a2a'; x.font = 'bold 40px DejaVu Sans'; x.fillText('LAST 1,000', 20 + 21.6 * s, top + 48 * s); }
    }, n + '|' + extra);
  }

  // ---------- GRID: the giant page in a neon void ----------
  function grid() {
    const s = WD.makeScene('night', { fogNear: 30, fogFar: 120 }); WD.stars(s, 300);
    const gt = WD.dynTex(1024, 1024); gt.draw((x, w, h) => { x.fillStyle = '#05061a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#7a3aff'; x.lineWidth = 3; for (let k = 0; k <= 32; k++) { x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, k * 32); x.lineTo(w, k * 32); x.stroke(); } });
    const fl = mesh(new THREE.PlaneGeometry(80, 80), WD.screenMat(gt, 0.5), { cast: false }); fl.rotation.x = -Math.PI / 2; s.add(fl);
    const dt = WD.dynTex(1100, 1220); const page = mesh(new THREE.BoxGeometry(7.2, 8.0, 0.2), [mat('#1a1a2a'), mat('#1a1a2a'), mat('#1a1a2a'), mat('#1a1a2a'), WD.screenMat(dt, 0.32), mat('#1a1a2a')]); at(page, 0, 4.6, -1); s.add(page);
    s.add(at(box(7.6, 8.4, 0.1, '#3bd0ff', { emissive: '#3bd0ff', ei: 1.5 }), 0, 4.6, -1.12));
    const cubes = []; for (let k = 0; k < 60; k++) { const c = box(0.28, 0.28, 0.28, COLS[k % 9], { emissive: COLS[k % 9], ei: 0.5 }); s.add(c); cubes.push(c); }
    const one = new THREE.Group(); one.add(box(1.2, 1.2, 1.2, '#ffd23f', { emissive: '#ffb020', ei: 0.4 })); const ol = sign('$1', 1.1, 1.1, '#ffd23f', '#1a1a2a', 'bold 300px DejaVu Sans', '#ffd23f', 400, 400); ol.position.z = 0.61; one.add(ol); s.add(one);
    const ctx = WD.dynTex(1024, 300); const ctr = mesh(new THREE.PlaneGeometry(6.4, 1.9), WD.screenMat(ctx, 0.9), { cast: false }); s.add(ctr);
    const dim = sign('1000 × 1000', 4.4, 0.9, '#ff3bd0', '#ffffff', 'bold 150px DejaVu Sans', '#ffffff', 1024, 210); s.add(dim);
    const tag = sign('= 1,000,000 PIXELS', 6.0, 0.9, '#3bd0ff', '#1a1a2a', 'bold 120px DejaVu Sans', '#1a1a2a', 1024, 160); s.add(tag);
    const alex = WD.person(ALEX); WD.hair(alex, '#6a3a1a', 'none'); s.add(alex.root);
    WD.pointLamp(s, 0, 6, 7, '#ffffff', 30, 20, false); WD.pointLamp(s, -6, 3, 3, '#ff3bd0', 25, 14, false); WD.pointLamp(s, 6, 3, 3, '#3bd0ff', 25, 14, false);
    s.userData.update.push((t, sh) => {
      let f = 0.08;
      if (t < 4.1) f = clamp(t / 3.6) * 0.85;
      else if (t < 25) f = 0; else if (t < 31) f = 0.015;
      else if (t < 44.6) f = lerp(0.04, 0.985, clamp((t - 31) / 13.2) ** 1.4);
      else f = 0.985;
      drawPage(dt, f, t > 44.9 && t < 53.9 ? 1 : 0);
      if (t > 53.9) drawPage(dt, 1, 0);
      const fill = (t < 4.1) || (t > 31 && t < 44.6);
      cubes.forEach((c, k) => { const ph = (t * 0.8 + k * 0.0167) % 1; c.visible = fill; const a = k * 2.4; at(c, lerp(Math.cos(a) * 9, (k % 10 - 4.5) * 0.7, ph), lerp(0.5 + (k % 5), 4.6 + (Math.floor(k / 10) - 3) * 0.8, ph), lerp(6 + Math.sin(a) * 3, -0.8, ph), t * 3 + k, t * 2, 0); });
      const oneOn = t > 17.2 && t < 19.2; one.visible = oneOn; at(one, 0, 4.6, 1.6 + Math.sin(t * 3) * 0.1, 0.3, t * 1.2, 0); one.scale.setScalar(ease(t, 17.2, 0.25));
      const tot = t < 4.1 ? Math.floor(clamp(t / 3.6) * 1000000) : (t > 53.9 ? Math.floor(clamp((t - 54.8) / 2.3) * 1037100) : 0);
      ctr.visible = t < 4.1 || t > 54.6; at(ctr, 0, 9.5, 0);
      ctx.draw((x, w, h) => { x.fillStyle = '#0a0a20'; x.fillRect(0, 0, w, h); x.fillStyle = '#3bff8a'; x.textAlign = 'center'; const s2 = '$' + tot.toLocaleString('en-US'); WD.fitText(x, s2, w - 60, 200); x.fillText(s2, w / 2, 220); x.textAlign = 'left'; }, tot);
      dim.visible = t > 12.9 && t < 15.3; at(dim, 0, 9.3, 0); dim.scale.setScalar(ease(t, 12.9, 0.25));
      tag.visible = t > 15.3 && t < 17.2; at(tag, 0, 9.3, 0); tag.scale.setScalar(ease(t, 15.3, 0.25));
      const showA = sh.t > 56 || (t > 12 && t < 19.3); alex.root.visible = showA; at(alex.root, 4.6, 0, 1.6, 0, 0.3);
      alex.pose({ mood: t > 56 ? 'laugh' : 'happy', armL: t > 56 ? [160, 20, 10] : [60, 10, 40], armR: t > 56 ? [160, 20, 10] : [130, 30, 20], look: [-20, 8], bob: t > 56 ? 8 : 0, talk: t < 56 }, t);
    });
    return s;
  }
  S.grid = grid();

  // ---------- DORM: Alex, university fees, the website ----------
  function dorm() {
    const s = WD.makeScene('indoorNight', { bg: '#140a20' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#2a6a8a', motif: '#3a7a9a', floor: '#8a5a3a', kind: 'stripe', wains: '#1a3a4a' });
    const d = WD.desk(3.6, 1.6, '#c89058'); at(d, -1.2, 0, -2.6); s.add(d);
    const dt = WD.dynTex(1024, 800); const pc = WD.computer(dt, 'flat'); at(pc, -1.3, 1.51, -3.0); s.add(pc);
    const ch = WD.chair('#e0303c'); at(ch, -1.3, 0, -0.35, 0, Math.PI); s.add(ch);
    const alex = WD.person(ALEX); WD.hair(alex, '#6a3a1a', 'none'); s.add(alex.root);
    const bills = []; for (let k = 0; k < 7; k++) { const b = WD.textPlane(['UNIVERSITY', 'FEES', '£££'], 0.9, 1.1, { bg: '#ffffff', fg: '#e0303c', font: 'bold 70px DejaVu Sans', border: '#e0303c', w: 400, h: 490 }); s.add(b); bills.push(b); }
    const pig = new THREE.Group(); pig.add(sph(0.4, '#ff9ac8', { rough: 0.5 })); pig.add(at(cyl(0.12, 0.12, 0.15, '#ff9ac8'), 0, 0, 0.42, Math.PI / 2)); for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) pig.add(at(cyl(0.07, 0.07, 0.25, '#ff9ac8'), x, -0.35, z)); s.add(pig);
    const poster = WD.textPlane(['UNI', '2005'], 1.4, 1.8, { bg: '#ffd23f', fg: '#1a1a2a', font: 'bold 150px DejaVu Sans', border: '#1a1a2a', w: 420, h: 540 }); at(poster, 3.4, 3.4, -4.88); s.add(poster);
    const fam = [MUM, DAD].map((c, i) => { const p = WD.person(c); WD.hair(p, i ? '#4a3a2a' : '#c8902a', i ? 'none' : 'bob'); s.add(p.root); return p; });
    const glow = new THREE.PointLight('#bcd4ff', 10, 6, 1.6); glow.position.set(-1.3, 2.6, -2.0); s.add(glow);
    WD.pointLamp(s, 2.4, 4.6, 0, '#ffd890', 6, 9, false);
    s.userData.update.push((t, sh) => {
      const site = t > 10.1; drawPage(dt, site ? (t > 25 ? 0.02 : 0) : 0); if (!site) dt.draw((x, w, h) => { x.fillStyle = '#1a2a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff'; x.font = 'bold 70px DejaVu Sans'; x.textAlign = 'center'; x.fillText('Bank balance:', w / 2, 330); x.fillStyle = '#ff4a4a'; x.font = 'bold 130px DejaVu Sans'; x.fillText('£0.00', w / 2, 500); x.textAlign = 'left'; }, 'bank');
      const famOn = t > 25; fam.forEach((p, i) => { p.root.visible = famOn; at(p.root, [1.4, 2.8][i], 0, [-0.2, 0.6][i], 0, -0.6); p.pose({ mood: 'laugh', armL: [60, 10, 40], armR: [130, 30, 20], look: [-20, 0], talk: true }, t + i); });
      const turn = (sh.t > 4 && sh.t < 9.9) || (sh.t > 22 && sh.t < 23) || famOn;
      at(alex.root, -1.3, 0.62, -0.45, 0, turn ? 0.4 : Math.PI);
      alex.pose({ mood: t < 9.9 ? 'sad' : (t > 25 ? 'laugh' : 'happy'), armL: [60, 10, 70], armR: t > 10.3 && t < 11.9 ? [70, 8, 60 + 10 * Math.sin(t * 20)] : [60, 10, 70], look: [0, -5], talk: false }, t);
      alex.legs.forEach((l) => (l.rotation.x = -1.4));
      bills.forEach((b, k) => { const u = clamp((t - 7.4 - k * 0.15) / 0.6); b.visible = t > 7.4 && t < 10.1; at(b, -0.6 + Math.sin(k * 2.1) * 1.8, lerp(5, 1.9 + (k % 3) * 0.6, u), -1.6 + Math.cos(k * 1.3) * 0.6, 0, k * 0.4, Math.sin(k) * 0.3); });
      pig.visible = t < 10.1; at(pig, 0.2, 2.0, -2.4, 0, -0.5 + Math.sin(t * 10) * (t > 8.6 ? 0.2 : 0), 0);
    });
    return s;
  }
  S.dorm = dorm();

  // ---------- NEWS: blogs, newspapers, TV ----------
  function news() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 });
    s.add(at(cyl(10, 10, 0.4, '#3a2a6a', { seg: 64 }), 0, -0.2, 0));
    const paper = WD.textPlane(['DAILY NEWS', 'STUDENT SELLS', 'PIXELS FOR $1'], 4.2, 3.0, { bg: '#f4f0e6', fg: '#1a1a2a', font: 'bold 100px DejaVu Serif', border: '#1a1a2a', w: 900, h: 640 }); s.add(paper);
    const blog = WD.textPlane(['BLOG', '"Genius idea!"'], 3.0, 1.6, { bg: '#ff8a3c', fg: '#ffffff', font: 'bold 110px DejaVu Sans', border: '#ffffff', w: 800, h: 430 }); s.add(blog);
    const tv = new THREE.Group(); tv.add(box(3.8, 2.6, 0.5, '#1a1a1e')); const tvs = WD.textPlane(['BREAKING', 'Million Dollar', 'Homepage'], 3.4, 2.2, { bg: '#1a4ad0', fg: '#ffffff', font: 'bold 110px DejaVu Sans', border: '#e0303c', w: 900, h: 580 }); tvs.position.z = 0.26; tv.add(tvs); s.add(tv);
    const crowd = WD.crowd(s, 10, { x0: -5, x1: 5, z0: 0, z1: 2, seed: 77, scale: 0.9 });
    const logos = []; for (let k = 0; k < 14; k++) { const lg = sign(['CASINO', 'SHOP', 'STARTUP', 'WEB', 'GAMES', 'POKER', 'TOYS'][k % 7], 1.3, 0.55, COLS[k % 9], k % 9 === 1 ? '#1a1a2a' : '#ffffff', 'bold 110px DejaVu Sans', '#ffffff', 600, 250); s.add(lg); logos.push(lg); }
    WD.pointLamp(s, 0, 7, 7, '#ffe8c0', 30, 25, false);
    s.userData.update.push((t) => {
      const st = t < 29.2 ? 0 : (t < 30.0 ? 1 : 2);
      blog.visible = t > 27.6; at(blog, -2.4, 5.6, -1, 0, 0.3, 0.08); blog.scale.setScalar(ease(t, 28.2, 0.3));
      paper.visible = t > 29.3; at(paper, 0.4, 4.4, 0, 0, 0, (1 - ease(t, 29.3, 0.5)) * 6); paper.scale.setScalar(ease(t, 29.3, 0.5));
      tv.visible = t > 30.1; at(tv, 2.4, 3.2, 0.6, 0, -0.3, 0); tv.scale.setScalar(ease(t, 30.1, 0.3));
      const fight = t > 31; crowd.forEach((p, k) => { p.pose({ mood: fight ? 'angry' : 'shock', armL: fight ? [150 + 15 * Math.sin(t * 9 + k), 20, 20] : [60, 10, 40], armR: fight ? [150 + 15 * Math.cos(t * 9 + k), 20, 20] : [130, 20, 20], look: [0, 10], bob: fight ? 10 : 0, talk: true }, t + p.seed); p.g.position.y = fight ? Math.abs(Math.sin(t * 7 + k)) * 0.2 : 0; });
      logos.forEach((l, k) => { l.visible = fight; at(l, Math.sin(k * 1.7) * 4.5, 3.6 + (k % 4) * 0.9 + Math.sin(t * 3 + k) * 0.2, 0.8 + Math.cos(k) * 0.8, 0, 0, Math.sin(t * 2 + k) * 0.2); });
      blog.visible = blog.visible && !fight; paper.visible = paper.visible && !fight; tv.visible = tv.visible && !fight;
    });
    return s;
  }
  S.news = news();

  // ---------- AUCTION: the last 1,000 pixels ----------
  function auction() {
    const s = WD.makeScene('indoor', { bg: '#f0e0c8' });
    WD.room(s, { w: 16, d: 12, h: 7, wall: '#7a1a2a', motif: '#8a2a3a', floor: '#3a2a2a', kind: 'stripe', wains: '#2a0a10' });
    const dt = WD.dynTex(1200, 800); const scr = mesh(new THREE.PlaneGeometry(7.2, 4.8), WD.screenMat(dt, 0.45), { cast: false }); at(scr, 0, 4.1, -5.9); s.add(scr);
    const pod = new THREE.Group(); pod.add(at(box(1.6, 1.8, 1.0, '#8a5a34'), 0, 0.9, 0)); pod.add(at(box(1.8, 0.1, 1.1, '#c89058'), 0, 1.85, 0)); at(pod, -4, 0, -2); s.add(pod);
    const auct = WD.person(AUCT); WD.hair(auct, '#1a1a1a', 'none'); s.add(auct.root);
    const gavel = new THREE.Group(); gavel.add(at(cyl(0.12, 0.12, 0.45, '#5a2a10'), 0, 0, 0, 0, 0, Math.PI / 2)); gavel.add(at(cyl(0.03, 0.03, 0.6, '#8a5a34'), 0, -0.3, 0)); s.add(gavel);
    const bidders = WD.crowd(s, 12, { x0: -4.5, x1: 5, z0: 0.6, z1: 3.4, seed: 91, scale: 0.95 });
    const paddles = bidders.map((p, k) => { const g = new THREE.Group(); g.add(at(cyl(0.3, 0.3, 0.05, '#ffffff'), 0, 0.3, 0, Math.PI / 2)); g.add(at(cyl(0.025, 0.025, 0.5, '#8a5a34'), 0, -0.05, 0)); s.add(g); return g; });
    const sold = sign('SOLD!', 3.6, 1.3, '#e0303c', '#ffffff', 'bold 200px DejaVu Sans', '#ffffff', 900, 320); s.add(sold);
    WD.pointLamp(s, 0, 6, 2, '#fff0d0', 18, 16, false);
    s.userData.update.push((t) => {
      const bid = t < 49.5 ? 0 : Math.floor(clamp((t - 50.2) / 2.5) ** 0.6 * 38100);
      dt.draw((x, w, h) => {
        x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a4ad0'; x.fillRect(0, 0, w, 140); x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.font = 'bold 76px DejaVu Sans'; x.fillText('ONLINE AUCTION', w / 2, 95);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 80px DejaVu Sans'; x.fillText('FINAL 1,000 PIXELS', w / 2, 280);
        for (let k = 0; k < 10; k++) for (let j = 0; j < 4; j++) { x.fillStyle = COLS[(k + j * 3) % 9]; x.fillRect(w / 2 - 300 + k * 60, 320 + j * 40, 56, 36); }
        x.fillStyle = '#2aa05a'; x.font = 'bold 150px DejaVu Sans'; const s2 = '$' + bid.toLocaleString('en-US'); x.fillText(s2, w / 2, 680); x.textAlign = 'left';
      }, bid);
      at(auct.root, -4, 0, -2.7); const bang = t > 52.9 && t < 53.6;
      auct.pose({ mood: t > 50.6 ? 'laugh' : 'happy', armR: bang ? [110 + 40 * Math.max(0, Math.sin((t - 52.9) * 14)), 10, 30] : [80, 10, 40], armL: [130, 30, 20], look: [20, 0], talk: true }, t);
      const h = auct.handPos(1); gavel.position.set(h.x, h.y + 0.25, h.z + 0.1);
      bidders.forEach((p, k) => { at(p.root, p.root.position.x, 0, p.root.position.z, 0, Math.PI); const up = t > 50.1 && Math.sin(t * 5 + k * 1.7) > 0.2; p.pose({ mood: t > 50.1 ? 'shock' : 'happy', armR: up ? [165, 10, 0] : [40, 10, 30], armL: [40, 10, 30], look: [0, 8] }, t + k); const hp = p.handPos(1); paddles[k].position.set(hp.x, hp.y + 0.3, hp.z); paddles[k].visible = up; });
      sold.visible = t > 53.0 && t < 54; at(sold, 0, 6.2, -5.0, 0, 0, -0.08); sold.scale.setScalar(ease(t, 53.0, 0.2));
    });
    return s;
  }
  S.auction = auction();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'grid', t: 0.0, from: P([0, 6.0, 16], [0, 5.6, -1], 46), to: P([0, 5.8, 13.5], [0, 5.6, -1], 44) },
  { s: 'dorm', t: 4.1, from: P([1.5, 3.1, 2.4], [-1.3, 2.9, -0.45], 40), to: P([1.2, 3.0, 2.0], [-1.3, 2.9, -0.45], 38) },
  { s: 'dorm', t: 7.3, from: P([2.6, 4.0, 4.4], [-1.0, 2.4, -1.4], 46), to: P([2.0, 3.8, 3.6], [-1.0, 2.4, -1.4], 44) },
  { s: 'dorm', t: 10.1, from: P([-1.3, 2.62, -1.5], [-1.3, 2.56, -2.95], 52), to: P([-1.3, 2.6, -1.7], [-1.3, 2.56, -2.95], 50) },
  { s: 'grid', t: 12.4, from: P([0, 5.6, 17], [0, 5.8, -1], 48), to: P([0, 5.8, 15], [0, 6.0, -1], 46) },
  { s: 'grid', t: 17.2, from: P([1.4, 4.8, 6.0], [0, 4.6, 1.6], 42), to: P([1.0, 4.7, 5.0], [0, 4.6, 1.6], 40) },
  { s: 'dorm', t: 19.2, from: P([-1.3, 2.62, -1.5], [-1.3, 2.56, -2.95], 52), to: P([-1.3, 2.6, -1.7], [-1.3, 2.56, -2.95], 50) },
  { s: 'dorm', t: 22.9, from: P([1.5, 3.1, 2.4], [-1.3, 2.9, -0.45], 40), to: P([1.2, 3.0, 2.0], [-1.3, 2.9, -0.45], 38) },
  { s: 'dorm', t: 25.1, from: P([3.2, 4.2, 5.4], [0.4, 2.6, -0.6], 48), to: P([2.6, 4.0, 4.6], [0.4, 2.6, -0.6], 46) },
  { s: 'news', t: 27.6, from: P([0, 4.6, 11], [0, 4.4, 0], 46), to: P([0, 4.4, 9.5], [0, 4.2, 0], 44) },
  { s: 'news', t: 31.0, from: P([0, 4.4, 12], [0, 3.2, 0], 48), to: P([0, 4.0, 10.5], [0, 3.0, 0], 46) },
  { s: 'grid', t: 34.6, from: P([-6, 5.6, 12], [0, 4.8, -1], 46), to: P([6, 5.6, 12], [0, 4.8, -1], 46) },
  { s: 'grid', t: 38.6, from: P([0, 4.8, 6.5], [0, 4.6, -1], 50), to: P([0, 4.6, 5.0], [0, 4.6, -1], 48) },
  { s: 'grid', t: 42.2, from: P([0, 5.8, 15], [0, 5.0, -1], 46), to: P([0, 5.4, 13], [0, 5.0, -1], 44) },
  // You see: the auction
  { s: 'grid', t: 44.9, from: P([0, 2.0, 4.5], [0, 1.4, -1], 46), to: P([0, 1.8, 3.8], [0, 1.4, -1], 44) },
  { s: 'auction', t: 46.9, from: P([0, 6.2, 11], [0, 3.8, -3], 48), to: P([0, 6.0, 9.5], [0, 3.8, -3], 46) },
  { s: 'auction', t: 50.1, from: P([0.6, 3.6, 6.5], [0, 3.6, -5.9], 48), to: P([0.4, 3.8, 5.2], [0, 4.0, -5.9], 46) },
  { s: 'auction', t: 52.6, from: P([-2.2, 3.4, 1.4], [-4, 3.2, -2.7], 42), to: P([-2.4, 3.3, 0.8], [-4, 3.2, -2.7], 38) },
  // payoff: total
  { s: 'grid', t: 53.9, from: P([0, 7.0, 17], [0, 6.6, -1], 48), to: P([0, 6.8, 14.5], [0, 6.4, -1], 46) },
  { s: 'grid', t: 57.7, from: P([6.5, 4.0, 9.5], [3.2, 3.2, 1.0], 46), to: P([5.8, 3.9, 8.6], [3.2, 3.2, 1.0], 44) },
];
