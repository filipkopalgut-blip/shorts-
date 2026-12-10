// Sanmay Ved buys google.com for $12 (29 Sep 2015).  3D scenes.
export const DUR = 58.8;

const SAN = { coat: '#4a4a9a', pants: '#2a2a34', buttons: null, eye: '#4a2a10', browColor: '#140a06', skin: '#c89070' };
const ENG1 = { coat: '#2a8ad0', pants: '#2a2a34', buttons: null, glasses: true, eye: '#4a7ab8', skin: '#fde6d4' };
const ENG2 = { coat: '#2aa05a', pants: '#2a2a34', buttons: null, eye: '#5a3a1a', skin: '#f0c8a0' };
const ENG3 = { coat: '#e0303c', pants: '#2a2a34', buttons: null, eye: '#3a6a3a', skin: '#8a5a3a' };
const TEACH = { coat: '#ff8a3c', pants: '#ff8a3c', buttons: null, eye: '#4a2a10', skin: '#b07a50' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, lerp, clamp, ease } = WD;
  const S = {};
  const sign = (txt, w, h, bg, fg, font = 'bold 140px DejaVu Sans', border = fg, cw = 1024, ch = 300) => WD.textPlane([txt], w, h, { bg, fg, font, border, w: cw, h: ch });
  function cursor() { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, -1.0); sh.lineTo(0.28, -0.75); sh.lineTo(0.48, -1.15); sh.lineTo(0.62, -1.08); sh.lineTo(0.42, -0.68); sh.lineTo(0.75, -0.68); sh.closePath(); g.add(mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.03 }), mat('#ffffff', { rough: 0.3 }))); const o = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false }), mat('#1a1a1e')); o.scale.setScalar(1.12); o.position.set(-0.04, 0.06, -0.04); g.add(o); return g; }
  const cx_ = (w) => w / 2;
  // the domain shop screen, drawn by state
  function shopScreen(dt, t) {
    let st = 'browse';
    if (t > 13.4) st = 'typing'; if (t > 15.6) st = 'avail'; if (t > 18.4) st = 'paid'; if (t > 23.2) st = 'inbox'; if (t > 33.4) st = 'report'; if (t > 54.0) st = 'avail';
    const n = st === 'typing' ? Math.floor(clamp((t - 13.4) / 1.2) * 10) : 10;
    const mail = st === 'inbox' ? Math.floor(clamp((t - 23.4) / 3.2) * 7) : 0;
    dt.draw((x, w, h) => {
      x.fillStyle = '#f6f8fc'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, 110); x.fillStyle = '#4a8af4'; x.font = 'bold 54px DejaVu Sans'; x.textAlign = 'center'; x.fillText(st === 'inbox' ? 'Inbox' : (st === 'report' ? 'Report a bug' : 'Domains'), w / 2, 72); x.textAlign = 'left';
      x.fillStyle = '#dfe4ee'; x.fillRect(0, 108, w, 4);
      x.textAlign = 'center'; const cx = w / 2;
      if (st === 'browse' || st === 'typing' || st === 'avail' || st === 'paid') {
        x.fillStyle = '#ffffff'; x.strokeStyle = '#4a8af4'; x.lineWidth = 6; x.fillRect(cx - 230, 160, 460, 100); x.strokeRect(cx - 230, 160, 460, 100);
        x.fillStyle = '#1a1a2a'; x.font = 'bold 62px DejaVu Sans'; const q = st === 'browse' ? '' : 'google.com'.slice(0, n); x.fillText(q + ((st === 'typing' && Math.floor(t * 4) % 2) ? '|' : ''), cx, 232);
        if (st === 'browse') { x.fillStyle = '#9aa0b0'; x.font = 'bold 44px DejaVu Sans'; x.fillText('Search a domain', cx, 228); }
        if (st === 'avail' || st === 'paid') {
          x.fillStyle = '#e8f8ec'; x.fillRect(cx - 240, 300, 480, 250); x.fillStyle = '#1a8a3a'; x.font = 'bold 64px DejaVu Sans'; x.fillText(st === 'paid' ? '✓ PAID' : 'AVAILABLE', cx, 385);
          x.fillStyle = '#1a1a2a'; x.font = 'bold 90px DejaVu Sans'; x.fillText('$12', cx, 500);
          x.fillStyle = st === 'paid' ? '#9aa0b0' : '#e0303c'; x.fillRect(cx - 160, 590, 320, 130); x.fillStyle = '#ffffff'; x.font = 'bold 76px DejaVu Sans'; x.fillText('BUY', cx, 682);
        }
      }
      x.textAlign = 'left';
      if (st === 'inbox') for (let k = 0; k < mail; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#eef3ff'; x.fillRect(cx_(w) - 250, 140 + k * 92, 500, 86); x.fillStyle = '#e0303c'; x.beginPath(); x.arc(cx_(w) - 215, 183 + k * 92, 18, 0, 7); x.fill(); x.fillStyle = '#1a1a2a'; x.font = 'bold 42px DejaVu Sans'; x.fillText(['google.com', 'New owner', 'Webmaster', 'google.com', 'Settings', 'Alert!', 'google.com'][k], cx_(w) - 180, 197 + k * 92); }
      if (st === 'report') { x.textAlign = 'center'; x.fillStyle = '#1a1a2a'; x.font = 'bold 50px DejaVu Sans'; ['Hi Google,', 'I just bought', 'google.com', 'for $12!'].forEach((l, k) => x.fillText(l, w / 2, 220 + k * 85)); x.fillStyle = '#4a8af4'; x.fillRect(w / 2 - 150, 600, 300, 110); x.fillStyle = '#fff'; x.fillText('SEND', w / 2, 673); x.textAlign = 'left'; }
    }, st + n + mail);
  }

  // ---------- HERO: the most famous address, $12 ----------
  function hero() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 150 }); WD.clouds(s, { y: 22, z: -40 });
    s.add(at(cyl(12, 12, 0.4, '#ffffff', { seg: 64 }), 0, -0.2, 0));
    for (let k = 0; k < 4; k++) s.add(at(mesh(new THREE.TorusGeometry(3 + k * 2.5, 0.1, 8, 80), mat(['#4a8af4', '#e0303c', '#ffd23f', '#2aa05a'][k], { emissive: ['#2a6af4', '#e0303c', '#ffb020', '#2aa05a'][k], ei: 1.2 })), 0, 0.02, 0, Math.PI / 2));
    // big domain letters, each a different colour
    const word = new THREE.Group(); const cols = ['#4a8af4', '#e0303c', '#ffd23f', '#4a8af4', '#2aa05a', '#e0303c', '#7a7a8a', '#7a7a8a', '#7a7a8a', '#7a7a8a'];
    'google.com'.split('').forEach((ch, i) => { const p = WD.textPlane([ch], 0.62, 0.93, { bg: '#ffffff', fg: cols[i], font: 'bold 300px DejaVu Sans', border: '#ffffff', w: 220, h: 330 }); const b = box(0.6, 0.9, 0.3, '#ffffff', { rough: 0.3 }); const g = new THREE.Group(); g.add(b); p.position.z = 0.16; g.add(p); const row = i < 6 ? 0 : 1; at(g, row ? -0.95 + (i - 6) * 0.64 : -1.6 + i * 0.64, row ? 1.4 : 2.5, -1); g.userData.y0 = row ? 1.4 : 2.5; word.add(g); });
    s.add(word);
    const earth = new THREE.Group(); const et = WD.dynTex(1024, 512); et.draw((x, w, h) => { x.fillStyle = '#2a7ad8'; x.fillRect(0, 0, w, h); x.fillStyle = '#3ab05a'; for (let k = 0; k < 26; k++) { x.beginPath(); x.ellipse((k * 211) % w, 80 + (k * 97) % (h - 160), 40 + (k * 13) % 90, 25 + (k * 7) % 50, k, 0, Math.PI * 2); x.fill(); } });
    earth.add(mesh(new THREE.SphereGeometry(2.2, 48, 32), new THREE.MeshStandardMaterial({ map: et.tex, roughness: 0.6 }))); s.add(earth);
    const wins = []; for (let k = 0; k < 14; k++) { const m = sign('google.com', 1.3, 0.45, '#ffffff', '#4a8af4', 'bold 110px DejaVu Sans', '#4a8af4', 700, 240); s.add(m); wins.push(m); }
    const tag = sign('$12', 2.6, 1.3, '#ffd23f', '#e0303c', 'bold 220px DejaVu Sans', '#e0303c', 600, 300); s.add(tag);
    const cur = cursor(); s.add(cur);
    const san = WD.person(SAN); WD.hair(san, '#140a06', 'none'); s.add(san.root);
    const own = sign('OWNER: SANMAY', 4.6, 0.9, '#2aa05a', '#ffffff', 'bold 110px DejaVu Sans', '#ffffff', 1024, 200); s.add(own);
    const clock = WD.dynTex(512, 256); const cm = mesh(new THREE.PlaneGeometry(2.2, 1.1), WD.screenMat(clock, 0.8), { cast: false }); s.add(cm);
    WD.pointLamp(s, 0, 6, 6, '#ffffff', 20, 20, false);
    s.userData.update.push((t, sh) => {
      const globe = sh.t >= 2 && sh.t < 3.5;
      earth.visible = globe; wins.forEach((m) => (m.visible = globe)); word.visible = !globe;
      earth.position.set(0, 2.6, 0); earth.rotation.y = t * 0.6;
      wins.forEach((m, k) => { const a = k / 14 * Math.PI * 2 + t * 0.5; const yy = Math.sin(k * 1.3) * 1.6; at(m, Math.cos(a) * 3.4, 2.6 + yy, Math.sin(a) * 3.4); m.lookAt(0, 2.6 + yy, 20); });
      word.children.forEach((g, i) => { g.position.y = g.userData.y0 + Math.max(0, Math.sin(t * 4 - i * 0.5)) * 0.18; });
      const slam = ease(t, 3.7, 0.25); tag.visible = (t > 3.6 && t < 5.0) || (t > 53.6 && t < 54.5); at(tag, 0.2, lerp(8, 4.1, t > 50 ? ease(t, 53.7, 0.25) : slam), 0.3, 0, 0, -0.12);
      cur.visible = t < 2 || (t > 20.8 && t < 23.4); const click = Math.max(0, Math.sin(t * 6)) * 0.12; at(cur, 0.5 + Math.sin(t) * 0.2, 1.6 - click, 0.4); cur.scale.setScalar(0.6);
      const ownS = sh.t > 20 && sh.t < 24; san.root.visible = own.visible = cm.visible = ownS;
      if (ownS) {
        at(san.root, 0, 2.95, -1.2); san.pose({ mood: 'laugh', armL: [165, 20, 10], armR: [165, 20, 10], look: [0, 6], bob: 8 }, t); at(own, 0, 7.4, -1.2);
        const left = Math.max(0, 60 - (t - 20.8) * 26); at(cm, 3.6, 5.2, -0.6, 0, -0.3);
        clock.draw((x, w, h) => { x.fillStyle = '#1a1a2a'; x.fillRect(0, 0, w, h); x.fillStyle = left < 15 ? '#ff4a4a' : '#3bff8a'; x.font = 'bold 150px DejaVu Sans'; x.textAlign = 'center'; x.fillText('0:' + String(Math.floor(left)).padStart(2, '0'), w / 2, 185); }, Math.floor(left));
      }
    });
    return s;
  }
  S.hero = hero();

  // ---------- ROOM: Sanmay at night ----------
  function room() {
    const s = WD.makeScene('indoorNight', { bg: '#0a0a20' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#2a3a6a', motif: '#4a5a9a', floor: '#6a4a3a', kind: 'stripe' });
    const sky = new THREE.MeshBasicMaterial({ map: WD.gradientTex([[0, '#060a2a'], [1, '#2a2a6a']]), toneMapped: false });
    s.add(at(mesh(new THREE.PlaneGeometry(4.2, 3.0), sky, { cast: false }), 3.6, 3.3, -4.88)); s.add(at(box(0.12, 3.1, 0.2, '#d8d8e8'), 3.6, 3.3, -4.8));
    for (let k = 0; k < 10; k++) s.add(at(box(0.3, 0.3 + (k * 37 % 10) / 8, 0.02, '#ffd860', { emissive: '#ffd860', ei: 1.2 }), 1.8 + k * 0.38, 2.0 + (k * 37 % 10) / 16, -4.86));
    s.add(at(sph(0.3, '#fff8e0', { emissive: '#fff8e0', ei: 1.5 }), 4.8, 4.3, -4.86, 0, 0, 0, [1, 1, 0.1]));
    const d = WD.desk(3.6, 1.6, '#3a3a44'); at(d, -1.2, 0, -2.6); s.add(d);
    const dt = WD.dynTex(1024, 800); const pc = WD.computer(dt, 'flat'); at(pc, -1.3, 1.51, -3.0); s.add(pc);
    const ch = WD.chair('#e0303c'); at(ch, -1.3, 0, -0.35, 0, Math.PI); s.add(ch);
    const clk = WD.textPlane(['1:30', 'AM'], 1.2, 1.0, { bg: '#1a1a2a', fg: '#3bff8a', font: 'bold 120px DejaVu Sans', border: '#3bff8a', w: 420, h: 350 }); at(clk, -4.6, 3.8, -4.88); s.add(clk);
    const cal = WD.textPlane(['2015', 'SEP'], 1.0, 1.2, { bg: '#ffffff', fg: '#e0303c', font: 'bold 100px DejaVu Sans', border: '#3a3a3a', w: 400, h: 470 }); at(cal, -6.88, 3.4, -1.6, 0, Math.PI / 2); s.add(cal);
    s.add(at(cyl(0.18, 0.15, 0.3, '#e0303c'), 0.4, 1.66, -2.4));
    const glow = new THREE.PointLight('#bcd4ff', 10, 6, 1.6); glow.position.set(-1.3, 2.6, -2.0); s.add(glow);
    WD.pointLamp(s, 2.4, 4.6, 0, '#ffd890', 5, 9, false);
    const san = WD.person(SAN); WD.hair(san, '#140a06', 'none'); s.add(san.root);
    const badge = WD.textPlane(['EX-GOOGLER'], 0.5, 0.22, { bg: '#ffffff', fg: '#4a8af4', font: 'bold 70px DejaVu Sans', border: '#4a8af4', w: 500, h: 200 }); san.g.add(at(badge, 0.18, 1.45, 0.44)); san.g.add(at(box(0.02, 0.4, 0.02, '#4a8af4'), 0.18, 1.72, 0.42));
    const card = box(0.42, 0.27, 0.02, '#2a2a6a', { metal: 0.4 }); card.add(at(box(0.1, 0.07, 0.022, '#f2c14e'), -0.1, 0.03, 0)); s.add(card);
    const plane = new THREE.Group(); const ps = new THREE.Shape(); ps.moveTo(0, 0); ps.lineTo(0.5, 0.15); ps.lineTo(0, 0.3); ps.lineTo(0.1, 0.15); ps.closePath(); plane.add(mesh(new THREE.ShapeGeometry(ps), new THREE.MeshStandardMaterial({ color: '#ffffff', side: THREE.DoubleSide }))); s.add(plane);
    const cur = cursor(); cur.scale.setScalar(0.12); s.add(cur);
    s.userData.update.push((t, sh) => {
      shopScreen(dt, t);
      at(san.root, -1.3, 0.62, -0.45, 0, Math.PI);
      const typing = (t > 13.4 && t < 14.7) || (t > 33.4 && t < 34.4);
      const shock = (t > 15.6 && t < 18.0);
      const no = t > 31.2 && t < 33.4;
      let mood = 'neutral'; if (shock) mood = 'shock'; if (t > 18.4 && t < 21) mood = 'laugh'; if (t > 23.3 && t < 27) mood = 'shock'; if (no) mood = 'smug'; if (t > 54) mood = 'happy';
      san.pose({ mood, armL: typing ? [70, 8, 60 + 10 * Math.sin(t * 20)] : (shock ? [120, 30, 70] : [60, 10, 70]), armR: typing ? [70, 8, 60 + 10 * Math.cos(t * 20)] : (t > 18.9 && t < 20.8 ? [100, 10, 30] : (shock ? [120, 30, 70] : [60, 10, 70])), look: no ? [Math.sin(t * 9) * 25, 0] : [0, -5], talk: false }, t);
      if (sh.t > 7 && sh.t < 9) { at(san.root, -1.3, 0.62, -0.45, 0, 0.35); san.pose({ mood: 'happy', armL: [60, 10, 70], armR: [60, 10, 70], look: [0, 0] }, t); }
      san.legs.forEach((l) => (l.rotation.x = -1.4));
      const h = san.handPos(1); card.position.set(h.x, h.y + 0.12, h.z - 0.05); card.rotation.set(-0.3, Math.PI, 0); card.visible = t > 18.9 && t < 20.8;
      const fly = clamp((t - 34.3) / 0.7); plane.visible = t > 34.2 && t < 35.1; plane.position.set(-1.3 + fly * 1.5, 2.4 + fly * 1.4, -2.9 + fly * 0.3); plane.rotation.set(0, 0, 0.4);
      const clickT = (t > 18.0 && t < 18.9) || (t > 54.3 && t < 55.3);
      cur.visible = clickT; at(cur, -1.2, 2.2, -2.9); cur.scale.setScalar(0.12 * (1 - Math.max(0, Math.sin(t * 8)) * 0.15));
    });
    return s;
  }
  S.room = room();

  // ---------- GLITCH: the address slips back on sale ----------
  function glitch() {
    const s = WD.makeScene('night', { fogNear: 30, fogFar: 120 });
    const gt = WD.dynTex(1024, 1024); gt.draw((x, w, h) => { x.fillStyle = '#05061a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1a6aff'; x.lineWidth = 3; for (let k = 0; k <= 32; k++) { x.beginPath(); x.moveTo(k * 32, 0); x.lineTo(k * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, k * 32); x.lineTo(w, k * 32); x.stroke(); } });
    const fl = mesh(new THREE.PlaneGeometry(80, 80), WD.screenMat(gt, 0.6), { cast: false }); fl.rotation.x = -Math.PI / 2; s.add(fl);
    const vault = new THREE.Group(); vault.add(at(box(6, 4, 1.2, '#3a4a6a', { metal: 0.7, rough: 0.3 }), 0, 2.4, 0)); const dom = sign('google.com', 5.0, 1.1, '#0a0a20', '#3bff8a', 'bold 150px DejaVu Sans Mono', '#3bff8a'); dom.material.emissive = new THREE.Color('#ffffff'); dom.material.emissiveMap = dom.material.map; dom.material.emissiveIntensity = 1.2; at(dom, 0, 2.6, 0.62); vault.add(dom); s.add(vault);
    const lock = new THREE.Group(); lock.add(at(box(1.2, 1.0, 0.4, '#ffd23f', { metal: 0.8, rough: 0.2 }), 0, 0, 0)); const shackle = mesh(new THREE.TorusGeometry(0.4, 0.1, 10, 24, Math.PI), mat('#c8ccd4', { metal: 0.9 })); shackle.position.y = 0.5; lock.add(shackle); s.add(lock);
    const sale = sign('FOR SALE', 3.2, 1.0, '#e0303c', '#ffffff', 'bold 150px DejaVu Sans', '#ffffff', 900, 280); s.add(sale);
    const shards = []; for (let k = 0; k < 40; k++) { const m = box(0.25 + (k % 3) * 0.15, 0.06, 0.06, ['#ff3bd0', '#3bfff0', '#ffffff'][k % 3], { emissive: ['#ff3bd0', '#3bfff0', '#ffffff'][k % 3], ei: 3 }); s.add(m); shards.push(m); }
    WD.pointLamp(s, 0, 5, 5, '#3b8aff', 40, 20, false); WD.pointLamp(s, -4, 2, 3, '#ff3bd0', 20, 12, false);
    s.userData.update.push((t) => {
      const u = clamp((t - 28.2) / 1.2);
      const jit = Math.sin(t * 47) > 0.6 ? 0.12 : 0; vault.position.x = jit; dom.position.x = Math.sin(t * 31) > 0.85 ? 0.2 : 0;
      at(lock, 0, 5.0 + u * 0.4, 0.4); shackle.rotation.y = u * 1.6; shackle.position.y = 0.5 + u * 0.3; lock.rotation.z = u * 0.4;
      sale.visible = t > 29.4; const sp = ease(t, 29.4, 0.3); at(sale, 1.8, 5.2, 1.2, 0, 0, -0.2 + (1 - sp) * 0.6); sale.scale.setScalar(sp);
      shards.forEach((m, k) => { const ph = (t * 0.6 + k * 0.071) % 1; at(m, Math.sin(k * 7.1) * 6, 0.3 + ph * 7, Math.cos(k * 3.3) * 3 - 1); m.visible = Math.sin(t * 20 + k) > -0.3; });
    });
    return s;
  }
  S.glitch = glitch();

  // ---------- HQ: engineers cancel the order ----------
  function hq() {
    const s = WD.makeScene('indoor', { bg: '#f0f4ff' });
    WD.room(s, { w: 16, d: 10, h: 6, wall: '#ffffff', motif: '#e8eef8', floor: '#ffd23f', kind: 'stripe', wains: '#4a8af4' });
    for (const [x, c] of [[-5, '#4a8af4'], [-1.7, '#e0303c'], [1.7, '#ffd23f'], [5, '#2aa05a']]) s.add(at(box(3.2, 0.3, 0.1, c), x, 5.3, -4.9));
    const alarm = sph(0.35, '#ff2a2a', { emissive: '#ff2a2a', ei: 2 }); at(alarm, 0, 5.6, -4.4); s.add(alarm);
    const alarmL = new THREE.PointLight('#ff2a2a', 0, 14, 1.6); alarmL.position.set(0, 5.0, -3.5); s.add(alarmL);
    const big = WD.dynTex(1024, 600); const wall = mesh(new THREE.PlaneGeometry(6.4, 3.75), WD.screenMat(big, 0.9), { cast: false }); at(wall, 0, 3.95, -4.9); s.add(wall);
    const engs = [ENG1, ENG2, ENG3].map((c, i) => { const p = WD.person(c); WD.hair(p, ['#c8902a', '#2a1a10', '#1a1a1a'][i], ['none', 'pony', 'none'][i]); s.add(p.root); return p; });
    const stamp = sign('ORDER CANCELLED', 4.2, 0.95, '#ffffff', '#e0303c', 'bold 110px DejaVu Sans', '#e0303c', 1024, 230); stamp.material.transparent = true; s.add(stamp);
    const coins = []; for (let k = 0; k < 12; k++) { const c = WD.coin(0.25, '$'); s.add(c); coins.push(c); }
    s.userData.update.push((t) => {
      const on = Math.sin(t * 10) > 0; alarm.material.emissiveIntensity = on ? 3 : 0.4; alarmL.intensity = on ? 30 : 4;
      big.draw((x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = on ? '#e0303c' : '#ff8a8a'; x.fillRect(0, 0, w, 120); x.fillStyle = '#ffffff'; x.font = 'bold 70px DejaVu Sans'; x.fillText('⚠ ALERT', 30, 88); x.fillStyle = '#1a1a2a'; x.font = 'bold 66px DejaVu Sans'; x.fillText('google.com', 40, 250); x.fillText('was just SOLD', 40, 350); x.fillText('for $12 ?!', 40, 450); }, on);
      engs.forEach((p, i) => { at(p.root, [-3.8, -2.0, 3.6][i], 0, [0.6, 1.6, 1.0][i], 0, [0.4, 0.2, -0.4][i]); p.pose({ mood: t > 36.6 ? 'happy' : 'shock', armL: t > 36.6 ? [60, 10, 40] : [150, 30, 30 + 30 * Math.sin(t * 9 + i)], armR: t > 36.6 ? [120, 30, 40] : [150, 30, 30 + 30 * Math.cos(t * 9 + i)], look: [0, 0], talk: true, bob: t < 36.6 ? 10 : 0 }, t + i); });
      const st = ease(t, 36.2, 0.2); stamp.visible = t > 36.1; at(stamp, 0, 3.9, -4.6 + (1 - st) * 3, 0, 0, 0.12); stamp.scale.setScalar(1.6 - 0.6 * st);
      coins.forEach((c, k) => { const u = clamp((t - 36.8 - k * 0.06) / 1.0); c.visible = u > 0 && u < 1; at(c, lerp(0, 6 + k * 0.3, u), 3 + Math.sin(u * Math.PI) * 2 + k * 0.1, lerp(-3, 4, u), 0, t * 5 + k, 0); });
    });
    return s;
  }
  S.hq = hq();

  // ---------- CHECK: the strange reward ----------
  function check() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 120 });
    s.add(at(cyl(10, 10, 0.4, '#3a2a6a', { seg: 64 }), 0, -0.2, 0));
    const dt = WD.dynTex(1600, 720); const chk = mesh(new THREE.BoxGeometry(5.4, 2.43, 0.06), [mat('#e8f4e8'), mat('#e8f4e8'), mat('#e8f4e8'), mat('#e8f4e8'), WD.screenMat(dt, 0.35), mat('#e8f4e8')]); s.add(chk);
    const x2 = sign('× 2', 2.4, 1.3, '#ffd23f', '#e0303c', 'bold 200px DejaVu Sans', '#e0303c', 600, 320); s.add(x2);
    const san = WD.person(SAN); WD.hair(san, '#140a06', 'none'); s.add(san.root);
    const sp = []; for (let k = 0; k < 24; k++) { const m = sph(0.07, '#fff6c0', { emissive: '#ffe060', ei: 4, seg: 8 }); s.add(m); sp.push(m); }
    WD.pointLamp(s, 0, 7, 7, '#ffe8c0', 40, 25, false); WD.pointLamp(s, -6, 3, 3, '#ff6ac8', 20, 14, false);
    WD.mountains(s, { z: -70, h: 22, color: '#6a3a8a', snow: '#ffb0d0' });
    s.userData.update.push((t) => {
      const rise = ease(t, 38.2, 0.8); at(chk, 0, lerp(-2, 4.2, rise), 0, 0, 0, 0);
      const morph = clamp((t - 44.6) / 1.2); const dbl = t > 52.4;
      dt.draw((x, w, h) => {
        x.fillStyle = '#f4fbf2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a8a4a'; x.lineWidth = 16; x.strokeRect(14, 14, w - 28, h - 28);
        x.fillStyle = '#2a5a3a'; x.font = 'bold 60px DejaVu Sans'; x.fillText('REWARD', 60, 110); x.font = '44px DejaVu Sans'; x.fillText('Pay to: Sanmay Ved', 60, 190); x.fillText(dbl ? 'For: kids\' schools (doubled!)' : 'For: finding the bug', 60, 250);
        x.textAlign = 'center';
        if (dbl || morph === 0) { x.fillStyle = '#1a1a2a'; WD.fitText(x, dbl ? '$12,012.26' : '$6,006.13', w - 160, 270); x.fillText(dbl ? '$12,012.26' : '$6,006.13', w / 2, 540); }
        else {
          x.fillStyle = '#1a1a2a'; x.font = 'bold 150px DejaVu Sans'; x.fillText('6 0 0 6 . 1 3', w / 2, 430);
          const L = ['G', 'O', 'O', 'G', 'L', 'E']; const cols = ['#4a8af4', '#e0303c', '#ffd23f', '#4a8af4', '#2aa05a', '#e0303c']; x.font = 'bold 190px DejaVu Sans';
          L.forEach((c, k) => { x.globalAlpha = clamp(morph * 2 - k * 0.15); x.fillStyle = cols[k]; x.fillText(c, w / 2 - 525 + k * 210, 650); }); x.globalAlpha = 1;
        }
      }, Math.floor(morph * 20) + (dbl ? 'd' : ''));
      x2.visible = t > 52.0; const xs = ease(t, 52.0, 0.25); at(x2, 1.6, 6.3, 0.4, 0, 0, -0.2); x2.scale.setScalar(xs * (1 + 0.05 * Math.sin(t * 8)));
      at(san.root, -2.8, 0, 2.2, 0, 0.5); san.pose({ mood: t > 44.4 ? 'laugh' : 'shock', armL: [150, 30, 20], armR: t > 52 ? [165, 20, 10] : [60, 10, 40], look: [-30, 12] }, t);
      sp.forEach((m, k) => { const a = k * 0.6 + t * 1.2; m.position.set(Math.cos(a) * 4.6, 4.2 + Math.sin(a * 1.3) * 2.2, 0.6 + Math.sin(a) * 0.4); m.scale.setScalar(0.4 + Math.abs(Math.sin(t * 4 + k))); m.visible = t > 39; });
    });
    return s;
  }
  S.check = check();

  // ---------- SCHOOL: free schools for children in India ----------
  function school() {
    const s = WD.makeScene('indoor', { bg: '#fff0d8' });
    WD.room(s, { w: 16, d: 10, h: 6, wall: '#ffd8a0', motif: '#ffe8c0', floor: '#c89058', kind: 'stripe', wains: '#2a8a6a' });
    const bb = WD.textPlane(['A B C   1 2 3', 'THANK YOU!'], 6, 2.6, { bg: '#1a4a3a', fg: '#ffffff', font: 'bold 110px DejaVu Sans', border: '#8a5a34', w: 1100, h: 480 }); at(bb, 0, 3.4, -4.88); s.add(bb);
    for (let k = 0; k < 7; k++) s.add(at(box(1.2, 0.8, 0.05, ['#e0303c', '#ffd23f', '#2aa05a', '#4a8af4', '#ff6aa8', '#ff8a3c', '#7a3ac8'][k], { emissive: '#ffffff', ei: 0.05 }), -7.9, 2.0 + (k % 2) * 1.2, -3.5 + k * 1.0, 0, Math.PI / 2));
    const win = new THREE.MeshBasicMaterial({ map: WD.gradientTex([[0, '#4ab0f8'], [1, '#ffe0a0']]), toneMapped: false }); s.add(at(mesh(new THREE.PlaneGeometry(3, 2.4), win, { cast: false }), 7.95, 3.2, -1, 0, -Math.PI / 2));
    const kids = WD.crowd(s, 12, { x0: -5.5, x1: 5.5, z0: -1.0, z1: 2.4, seed: 51, scale: 0.68 });
    kids.forEach((k, i) => { k.root.traverse(() => {}); });
    const teach = WD.person(TEACH); WD.hair(teach, '#1a1a1a', 'pony'); s.add(teach.root);
    const san = WD.person(SAN); WD.hair(san, '#140a06', 'none'); s.add(san.root);
    const books = []; for (let k = 0; k < 12; k++) { const b = box(0.35, 0.45, 0.08, ['#e0303c', '#4a8af4', '#ffd23f', '#2aa05a'][k % 4]); s.add(b); books.push(b); }
    const conf = WD.confetti(s, { n: 400, cx: 0, cy: 0.5, cz: 0, w: 14, h: 6, d: 8 });
    WD.pointLamp(s, 0, 5.5, 2, '#fff0d0', 14, 14, false);
    s.userData.update.push((t, sh) => {
      const party = t > 55.2; conf.visible = party; if (party) conf.userData.update(t);
      kids.forEach((p, k) => { const up = Math.sin(t * 6 + p.seed) > 0; p.pose({ mood: party || k % 3 === 0 ? 'laugh' : 'happy', armL: party ? (up ? [160, 20, 10] : [120, 30, 40]) : [70, 10, 50], armR: party ? (up ? [140, 30, 20] : [165, 15, 10]) : [70, 10, 50], look: [0, 0], bob: party ? 9 : 0 }, t + p.seed); p.g.position.y = party ? Math.abs(Math.sin(t * 6 + p.seed)) * 0.2 : 0; const h = p.handPos(0); books[k].position.set(h.x + 0.1, h.y + 0.15, h.z + 0.12); books[k].rotation.set(0.2, 0, 0.1); });
      at(teach.root, -3.6, 0, -3.0, 0, 0.3); teach.pose({ mood: 'happy', armR: [120, 30, 40], armL: [40, 10, 30], look: [0, 0], talk: !party }, t);
      san.root.visible = party; at(san.root, 3.6, 0, -2.6, 0, -0.3); san.pose({ mood: 'laugh', armL: [150, 30, 20], armR: [150, 30, 20], look: [0, 0], bob: 7 }, t);
    });
    return s;
  }
  S.school = school();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
// room: Sanmay seated (-1.3,*,-1.0) facing -z, flat screen centre (-1.3, 2.56, -2.965) 1.8x1.05.
export const SHOTS = [
  { s: 'hero', t: 0.0, from: P([0, 2.8, 9.5], [0, 2.3, -1], 40), to: P([0, 2.6, 7.8], [0, 2.2, -1], 38) },
  { s: 'hero', t: 2.0, from: P([0, 3.6, 12], [0, 2.8, 0], 44), to: P([2, 3.4, 11], [0, 2.8, 0], 44) },
  { s: 'hero', t: 3.6, from: P([0.2, 3.6, 10], [0.2, 3.1, -0.5], 42), to: P([0.2, 3.6, 9], [0.2, 3.2, -0.5], 40) },
  { s: 'room', t: 5.0, from: P([3.6, 3.8, 4.2], [-1.2, 2.6, -1.6], 46), to: P([2.8, 3.5, 3.2], [-1.2, 2.6, -1.6], 44) },
  { s: 'room', t: 7.6, from: P([0.6, 3.3, 2.6], [-1.3, 3.0, -0.45], 40), to: P([0.3, 3.2, 2.1], [-1.3, 3.0, -0.45], 38) },
  { s: 'room', t: 9.6, from: P([1.6, 3.9, 2.0], [-3.2, 3.4, -4.4], 46), to: P([1.0, 3.6, 1.0], [-2.0, 2.9, -3.6], 46) },
  { s: 'room', t: 12.4, from: P([-0.1, 3.5, 0.2], [-1.3, 2.6, -2.95], 50), to: P([-0.3, 3.3, -0.3], [-1.3, 2.6, -2.95], 46) },
  { s: 'room', t: 15.0, from: P([-1.3, 2.62, -1.55], [-1.3, 2.56, -2.95], 52), to: P([-1.3, 2.6, -1.7], [-1.3, 2.56, -2.95], 50) },
  { s: 'room', t: 16.5, from: P([1.4, 3.3, -3.5], [-1.3, 3.0, -0.45], 40), to: P([1.1, 3.2, -3.2], [-1.3, 3.0, -0.45], 36) },
  { s: 'room', t: 18.0, from: P([-0.95, 2.4, -1.9], [-1.15, 2.3, -2.95], 42), to: P([-0.95, 2.35, -2.1], [-1.15, 2.3, -2.95], 38) },
  { s: 'room', t: 18.9, from: P([1.4, 3.1, 0.4], [-1.0, 2.5, -1.8], 44), to: P([1.0, 3.0, 0.0], [-1.0, 2.5, -1.8], 42) },
  { s: 'hero', t: 20.8, from: P([0, 5.2, 14], [0, 5.2, -1], 46), to: P([0, 5.0, 12], [0, 5.0, -1], 44) },
  { s: 'room', t: 23.4, from: P([-1.3, 2.62, -1.55], [-1.3, 2.56, -2.95], 52), to: P([-1.3, 2.6, -1.7], [-1.3, 2.56, -2.95], 50) },
  // You see (turn): the glitch
  { s: 'glitch', t: 27.0, from: P([-6, 3, 12], [0, 3.2, 0], 46), to: P([0, 3.6, 10], [0, 3.4, 0], 44) },
  { s: 'glitch', t: 29.2, from: P([1.5, 4.6, 9], [0.8, 4.0, 0], 44), to: P([1.2, 4.5, 8], [0.8, 4.0, 0], 42) },
  { s: 'room', t: 31.3, from: P([1.4, 3.3, -3.5], [-1.3, 3.0, -0.45], 40), to: P([1.1, 3.2, -3.2], [-1.3, 3.0, -0.45], 36) },
  { s: 'room', t: 33.4, from: P([-1.3, 2.62, -1.5], [-1.3, 2.56, -2.95], 52), to: P([-1.3, 2.62, -1.68], [-1.3, 2.56, -2.95], 50) },
  { s: 'hq', t: 35.0, from: P([0, 3.8, 10], [0, 3.2, -1], 46), to: P([0, 3.6, 8.5], [0, 3.2, -1], 44) },
  { s: 'hq', t: 36.6, from: P([1.5, 3.6, 7.0], [0, 3.6, -2], 44), to: P([1.0, 3.5, 6.4], [0, 3.6, -2], 42) },
  { s: 'check', t: 38.2, from: P([0, 3.2, 15], [0, 3.8, 0], 46), to: P([0, 3.8, 13], [0, 4.0, 0], 44) },
  { s: 'check', t: 41.3, from: P([0, 4.2, 10.5], [0, 4.0, 0], 44), to: P([0, 4.2, 9.6], [0, 4.0, 0], 42) },
  { s: 'check', t: 44.2, from: P([0, 4.0, 10.5], [0, 3.9, 0], 44), to: P([0, 4.0, 9.6], [0, 3.9, 0], 42) },
  { s: 'school', t: 46.4, from: P([0, 4.2, 12], [0, 2.4, -1], 48), to: P([0, 3.6, 9.5], [0, 2.2, -1], 46) },
  { s: 'school', t: 49.2, from: P([-3, 2.8, 7.5], [0, 1.6, 0.6], 44), to: P([3, 2.8, 7.5], [0, 1.6, 0.6], 44) },
  // You see (reveal/payoff): doubled
  { s: 'check', t: 51.6, from: P([0, 4.4, 14], [0.4, 4.6, 0], 48), to: P([0, 4.6, 12.5], [0.4, 4.8, 0], 46) },
  { s: 'hero', t: 53.6, from: P([0.2, 4.3, 8.4], [0.2, 3.9, 0.2], 40), to: P([0.2, 4.3, 7.6], [0.2, 3.9, 0.2], 38) },
  { s: 'room', t: 54.3, from: P([-0.95, 2.4, -1.9], [-1.15, 2.3, -2.95], 42), to: P([-0.95, 2.35, -2.1], [-1.15, 2.3, -2.95], 38) },
  { s: 'school', t: 55.3, from: P([0, 3.4, 9.5], [0, 2.4, -1], 48), to: P([0, 3.0, 8], [0, 2.2, -1], 46) },
];
