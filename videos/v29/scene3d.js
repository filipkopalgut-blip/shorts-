// Wojtek, the bear who joined the Polish army (1942-1944).  3D scenes.
export const DUR = 56.7;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const SOLD = { coat: '#7a7a4a', pants: '#6a6a3a', buttons: '#c8a838', hat: 'cap', hatColor: '#5a5a30', eye: '#3a5a8a', browColor: '#6a4a2a', skin: '#f6d8c0' };
const SOLD2 = { ...SOLD, eye: '#4a2a10', browColor: '#2a1a10', skin: '#eac4a0', mustache: '#3a2a1a' };
const BOY = { coat: '#f4ead2', pants: '#8a6a44', buttons: null, eye: '#2a1a10', browColor: '#1a1a1a', skin: '#c89070', scale: 0.75 };
const VIS = { coat: '#3a6ad0', pants: '#2a2a34', buttons: null, eye: '#3a5a8a', skin: '#f6d8c0', scale: 0.85 };
const VIS2 = { coat: '#e0503c', pants: '#2a2a34', buttons: null, eye: '#4a2a10', skin: '#f6d8c0', glasses: true };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  const shellCrate = () => { const g = new THREE.Group(); g.add(at(box(0.9, 0.45, 0.5, '#7a8a4a', { map: WD.planksTex('#7a8a4a', 1, 1, 3) }), 0, 0.22, 0)); for (let k = 0; k < 3; k++) g.add(at(cyl(0.08, 0.08, 0.8, '#d8b040', { metal: 0.8, rough: 0.3 }), -0.25 + k * 0.25, 0.5, 0, 0, 0, Math.PI / 2)); return g; };

  // ---------- IRAN 1942: the cub ----------
  function desert() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#e0b878', 200, 30, 'noise');
    WD.mountains(s, { z: -70, h: 18, color: '#c8905a', snow: '#f4e0c0' });
    for (const [x, z, k] of [[-8, -10, 1], [7, -14, 2], [12, -6, 3]]) { const r = WD.rock('#c08050', k); at(r, x, 0, z, 0, k, 0, 1.6); s.add(r); }
    const tr = WD.truck(); at(tr, -3.6, 0, -3.2, 0, 0.3); s.add(tr);
    const a = man(s, SOLD), b = man(s, SOLD2); const boy = man(s, BOY); WD.hair(boy, '#1a1a1a', 'none');
    const cub = WD.bear('#8a5a34', 0.38); s.add(cub.root);
    const food = cyl(0.12, 0.12, 0.18, '#c8ccd4', { metal: 0.7 }); s.add(food); const knife = box(0.06, 0.03, 0.3, '#c8323c'); s.add(knife);
    const yr = sign(['1942', 'IRAN'], 2.6, 1.3, '#ffd23f', '#1a1a2a', { font: 'bold 150px DejaVu Sans', cw: 800, ch: 400 }); s.add(yr);
    const nm = sign('WOJTEK', 3.0, 1.0, '#e0303c', '#ffffff', { font: 'bold 190px DejaVu Sans', border: '#ffffff', cw: 900, ch: 300 }); s.add(nm);
    s.userData.update.push((t) => {
      at(a.root, 0.6, 0, 0.0, 0, -0.5); at(b.root, 2.0, 0, -0.8, 0, -0.9); at(boy.root, -1.2, 0, 0.8, 0, 0.9);
      const trade = t > 10.3 && t < 13.4;
      a.pose({ mood: t > 8.5 ? 'happy' : 'neutral', armL: [30, 10, 20], armR: trade ? [80, 0, 30] : [30, 10, 20], look: [-30, -10], talk: t > 10 && t < 13 }, t);
      b.pose({ mood: 'happy', armL: [30, 10, 20], armR: [30, 10, 20], look: [-40, -10] }, t);
      const given = t > 12.3;
      boy.pose({ mood: given ? 'happy' : 'neutral', armL: given ? [80, 0, 30] : [70, 20, 90], armR: given ? [80, 0, 30] : [70, -20, 90], look: [30, 0] }, t);
      if (!given) { const h0 = boy.handPos(0), h1 = boy.handPos(1); at(cub.root, (h0.x + h1.x) / 2, (h0.y + h1.y) / 2 - 0.15, (h0.z + h1.z) / 2 + 0.05, 0, 0.9); cub.stand(1); cub.arm(0, 0.2); cub.arm(1, 0.2); }
      else { const h = a.handPos(1); at(cub.root, h.x, h.y - 0.25, h.z + 0.1, 0, 0.4); cub.stand(1); cub.arm(0, 0.6 + 0.2 * Math.sin(t * 6)); }
      cub.mood(t > 13.6 ? 'laugh' : 'happy');
      const hb = boy.handPos(0), ha = a.handPos(1);
      food.visible = knife.visible = t > 10.4;
      if (!given) { at(food, ha.x, ha.y + 0.1, ha.z + 0.1); at(knife, ha.x + 0.1, ha.y + 0.22, ha.z + 0.1); } else { at(food, hb.x, hb.y + 0.1, hb.z + 0.1); at(knife, hb.x + 0.12, hb.y + 0.22, hb.z + 0.1, 0, 0.6); }
      pop(yr, t, 4.6, 9.8); at(yr, -0.4, 4.3, -1.2);
      pop(nm, t, 13.8, 15.1, 0.25, 0.42); at(nm, 0.6, 3.35, 0.6);
    });
    return s;
  }
  S.desert = desert();

  // ---------- CAMP: milk, wrestling, salute, cigarettes ----------
  function camp() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 140 });
    WD.ground(s, '#d8b070', 200, 30, 'noise'); WD.mountains(s, { z: -70, h: 16, color: '#c8905a', snow: '#f4e0c0' });
    for (const [x, z, r] of [[-4, -4, 0.3], [4.5, -5, -0.4], [0, -8, 0]]) { const tent = new THREE.Group(); tent.add(at(cyl(0.01, 2.0, 2.4, '#8a8a5a', { seg: 4, rough: 0.9 }), 0, 1.2, 0, 0, Math.PI / 4)); at(tent, x, 0, z, 0, r); s.add(tent); }
    const B = WD.bear('#8a5a34', 0.8); s.add(B.root);
    const a = man(s, SOLD), b = man(s, SOLD2);
    const bottle = new THREE.Group(); bottle.add(cyl(0.09, 0.09, 0.4, '#e8f4f8', { rough: 0.1 })); bottle.add(at(cyl(0.04, 0.04, 0.16, '#e8f4f8'), 0, 0.27, 0)); s.add(bottle);
    const beer = new THREE.Group(); beer.add(cyl(0.12, 0.11, 0.3, '#e8a020', { rough: 0.2 })); beer.add(at(cyl(0.125, 0.125, 0.06, '#ffffff'), 0, 0.17, 0)); s.add(beer);
    const cig = cyl(0.015, 0.015, 0.16, '#ffffff'); s.add(cig);
    const milk = sign('MILK', 1.6, 0.6, '#ffffff', '#3a6ad0', { font: 'bold 160px DejaVu Sans', cw: 600, ch: 230 }); s.add(milk);
    const salute = sign('SALUTE!', 2.4, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 170px DejaVu Sans', cw: 900, ch: 300 }); s.add(salute);
    const yum = sign('YUM!', 1.8, 0.8, '#e0303c', '#ffffff', { font: 'bold 180px DejaVu Sans', border: '#ffffff', cw: 700, ch: 300 }); s.add(yum);
    s.userData.update.push((t) => {
      at(a.root, -1.6, 0, 0.2, 0, 0.8); at(b.root, 1.8, 0, 0.0, 0, -0.8);
      const drink = t < 16.9, wrestle = t >= 16.9 && t < 18.5, sal = t >= 18.5 && t < 19.9, beerT = t >= 19.9 && t < 21.0, cigT = t >= 21.0;
      at(B.root, wrestle ? -0.6 : 0, 0, wrestle ? 0.2 : 0.4, 0, wrestle ? 0.9 : 0);
      B.stand(drink ? 0.85 : wrestle ? 1 : 1);
      if (drink) { B.arm(0, 0.75, -0.2); B.arm(1, 0.75, 0.2); B.neck.rotation.x = -0.4; B.mood('happy'); }
      else if (wrestle) { B.arm(0, 0.7 + 0.15 * Math.sin(t * 10), -0.3); B.arm(1, 0.7 - 0.15 * Math.sin(t * 10), 0.3); B.neck.rotation.x = 0; B.mood('laugh'); }
      else if (sal) { B.arm(0, 0.2); B.arm(1, 0.95, 0.5); B.neck.rotation.x = 0; B.mood('happy'); }
      else { B.arm(0, 0.2); B.arm(1, 0.85, 0.4); B.neck.rotation.x = 0; B.mood(cigT && Math.sin(t * 11) > 0 ? 'laugh' : 'happy'); }
      const p0 = B.pawPos(0), p1 = B.pawPos(1);
      bottle.visible = drink; at(bottle, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2 + 0.05, (p0.z + p1.z) / 2 + 0.12, -0.9, 0, 0);
      beer.visible = beerT || cigT; at(beer, beerT ? p1.x : p0.x, (beerT ? p1.y : p0.y) + 0.1, (beerT ? p1.z : p0.z) + 0.1, beerT ? -0.5 : 0, 0, 0);
      cig.visible = cigT && t < 22.0; at(cig, p1.x, p1.y + 0.1, p1.z + 0.12, 0, 0, Math.PI / 2);
      a.pose({ mood: wrestle ? 'laugh' : 'happy', armL: wrestle ? [100, 10, 30] : [40, 10, 30], armR: wrestle ? [100, 10, 30] : (sal ? [140, 30, 140] : [40, 10, 30]), look: [-30, -5], talk: drink }, t);
      if (wrestle) at(a.root, -1.15, 0, 0.5, 0, 0.9 + Math.sin(t * 10) * 0.1);
      b.pose({ mood: cigT ? 'shock' : 'laugh', armL: [40, 10, 30], armR: sal ? [140, 30, 140] : [40, 10, 30], look: [30, -5] }, t);
      pop(milk, t, 15.6, 16.9, 0.25, 0.5); at(milk, 0.55, 2.85, 0.8);
      pop(salute, t, 18.6, 19.9, 0.25, 0.5); at(salute, 0.9, 2.95, 0.8);
      pop(yum, t, 21.6, 22.9, 0.25, 0.5); at(yum, -0.7, 2.95, 0.8);
    });
    return s;
  }
  S.camp = camp();

  // ---------- PORT: no animals ----------
  function port() {
    const s = WD.makeScene('day', { fogNear: 40, fogFar: 160 });
    const sea = mesh(new THREE.PlaneGeometry(300, 300), mat('#2a7ac8', { rough: 0.2, metal: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.y = -0.3; s.add(sea);
    s.add(at(box(30, 0.6, 8, '#9a8a7a', { map: WD.noiseTex('#9a8a7a', 6, 2) }), 0, 0, 4));
    const ship = new THREE.Group(); ship.add(at(box(22, 4, 5, '#3a4a5a', { rough: 0.5 }), 0, 1.6, 0)); ship.add(at(box(8, 2.4, 4, '#f4f4f4'), 2, 4.8, 0)); ship.add(at(cyl(0.7, 0.8, 3, '#e0303c'), 2, 7.4, 0)); ship.add(at(box(22.2, 0.4, 5.1, '#c8323c'), 0, -0.2, 0)); at(ship, 0, 0, -3.4); s.add(ship);
    const no = sign(['NO ANIMALS', 'ON BOARD'], 3.6, 1.6, '#ffffff', '#e0303c', { font: 'bold 130px DejaVu Sans', border: '#e0303c', cw: 1000, ch: 440 }); s.add(no);
    const it = sign('→ ITALY', 2.4, 0.8, '#2aa05a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 800, ch: 270 }); s.add(it);
    const B = WD.bear('#8a5a34', 0.8); s.add(B.root); const a = man(s, SOLD);
    s.userData.update.push((t) => {
      at(B.root, 0.4, 0.3, 3.0, 0, -0.3); B.stand(t > 25.4 ? 1 : 0.2); B.mood(t > 25.4 ? 'shock' : 'happy'); B.arm(0, 0.2); B.arm(1, 0.2); B.walk(t * 6, t < 24.6 ? 0.4 : 0);
      at(a.root, -1.0, 0.3, 3.4, 0, 0.3); a.pose({ mood: t > 25.4 ? 'sad' : 'happy', armL: [30, 10, 20], armR: [30, 10, 20], look: [20, 0] }, t);
      pop(it, t, 23.4, 25.0, 0.25, 0.8); at(it, 0, 4.4, 1.6);
      pop(no, t, 25.2, 27.0, 0.25, 0.85); at(no, 0, 4.6, 1.6);
    });
    return s;
  }
  S.port = port();

  // ---------- OFFICE: Private Wojtek ----------
  function office() {
    const s = WD.makeScene('indoor', { bg: '#d8c8a0' });
    WD.room(s, { w: 14, d: 10, h: 6, wall: '#c8b888', motif: '#b8a878', floor: '#7a5a3a', kind: 'stripe', wains: '#5a4a2a' });
    const desk = WD.desk(3.2, 1.5); at(desk, 0, 0, -0.8); s.add(desk);
    const clerk = man(s, SOLD2); const B = WD.bear('#8a5a34', 0.8); s.add(B.root);
    const card = WD.counter(3.2, 2.0, { bg: '#f4ead2', fg: '#1a1a2a', font: 'bold 120px DejaVu Serif', cw: 900 }); s.add(card);
    const stamp = sign('APPROVED', 2.2, 0.7, '#ffffff', '#c8323c', { font: 'bold 150px DejaVu Sans', border: '#c8323c', cw: 900, ch: 280 }); s.add(stamp);
    const flag = new THREE.Group(); flag.add(at(box(1.6, 0.5, 0.02, '#ffffff'), 0, 0.25, 0)); flag.add(at(box(1.6, 0.5, 0.02, '#dc143c'), 0, -0.25, 0)); at(flag, -3.6, 4.0, -4.9); s.add(flag);
    s.userData.update.push((t) => {
      at(clerk.root, 0, 0.62, -2.0); clerk.legs.forEach((l) => (l.rotation.x = -1.4));
      clerk.pose({ mood: 'happy', armL: [60, 10, 70], armR: t > 28.4 && t < 29.4 ? [90 + 40 * Math.max(0, Math.sin(t * 9)), 10, 60] : [60, 10, 70], look: [0, -10], talk: true }, t);
      at(B.root, 1.6, 0, 1.0, 0, -2.3); B.stand(1); B.mood('happy'); B.arm(0, 0.15); B.arm(1, t > 31.8 ? 0.95 : 0.15, t > 31.8 ? 0.5 : 0);
      const st = t < 29.6 ? 0 : t < 30.3 ? 1 : t < 30.8 ? 2 : 3;
      card.set(['', 'NAME: WOJTEK', 'RANK: PRIVATE', 'No. 17' ][st] || '', st === 0 ? 'POLISH ARMY' : st === 3 ? 'SERIAL NUMBER' : 'POLISH ARMY');
      if (st === 0) card.set('WOJTEK?', 'POLISH ARMY');
      pop(card, t, 27.6, 33.6, 0.25, 0.8); at(card, 0, 4.3, -2.6);
      pop(stamp, t, 28.6, 33.6, 0.2, 0.6); at(stamp, 0.8, 3.5, -2.4, 0, 0, -0.2);
    });
    return s;
  }
  S.office = office();

  // ---------- MONTE CASSINO 1944: carrying the shells ----------
  function battle() {
    const s = WD.makeScene('sunset', { fogNear: 25, fogFar: 110 });
    WD.ground(s, '#8a7a4a', 200, 30, 'noise');
    const hill = mesh(new THREE.SphereGeometry(30, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#7a8a4a', { rough: 0.9 })); hill.scale.set(1.6, 0.6, 1); at(hill, 4, -2, -70); s.add(hill);
    const mon = new THREE.Group(); mon.add(at(box(22, 6, 8, '#e8dcc0'), 0, 3, 0)); mon.add(at(box(4, 9, 4, '#e8dcc0'), 0, 7.5, 0)); for (let k = -4; k <= 4; k++) mon.add(at(box(1, 1.6, 0.2, '#3a2a2a'), k * 2.2, 3.4, 4.05)); at(mon, 4, 15.5, -66); s.add(mon);
    const gun = new THREE.Group(); gun.add(at(cyl(0.18, 0.22, 4.4, '#4a5a3a', { metal: 0.6 }), 0.8, 1.6, 0, 0, 0, -1.2)); gun.add(at(box(1.6, 0.6, 1.4, '#4a5a3a'), -0.6, 0.9, 0)); gun.add(at(box(0.1, 1.6, 2.0, '#4a5a3a'), 0.1, 1.2, 0)); for (const z of [-0.9, 0.9]) gun.add(at(cyl(0.6, 0.6, 0.25, '#1a1a1e', { seg: 18 }), -0.4, 0.6, z, Math.PI / 2)); at(gun, 3.4, 0, -2.6, 0, -0.5); s.add(gun);
    const tr = WD.truck(); at(tr, -5.2, 0, -3.4, 0, 0.6); s.add(tr);
    const crates = []; for (let k = 0; k < 6; k++) { const c = shellCrate(); s.add(c); crates.push(c); }
    const carried = shellCrate(); s.add(carried);
    const B = WD.bear('#8a5a34', 0.95); s.add(B.root);
    const a = man(s, SOLD), b = man(s, SOLD2);
    const smoke = []; for (let k = 0; k < 10; k++) { const q = sph(1.2, '#c8c0b8', { seg: 12, rough: 1 }); q.material.transparent = true; q.material.opacity = 0.5; s.add(q); smoke.push(q); }
    const yr = sign(['MONTE CASSINO', '1944'], 4.2, 1.5, '#1a1a2a', '#ffd23f', { font: 'bold 130px DejaVu Sans', border: '#ffd23f', cw: 1200, ch: 420 }); s.add(yr);
    const zero = sign('DROPPED: 0', 2.8, 0.8, '#2aa05a', '#ffffff', { font: 'bold 150px DejaVu Sans', border: '#ffffff', cw: 900, ch: 260 }); s.add(zero);
    const badge = new THREE.Group(); const bdt = WD.dynTex(700, 700); const bm = mesh(new THREE.CircleGeometry(1.5, 48), WD.screenMat(bdt, 0.6), { cast: false }); badge.add(bm); badge.add(at(mesh(new THREE.TorusGeometry(1.5, 0.08, 10, 48), mat('#d8a838', { metal: 0.8, rough: 0.3 })), 0, 0, 0)); s.add(badge);
    bdt.draw((x, w, h) => {
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = '#c8323c'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 20, 0, 7); x.fill();
      x.fillStyle = '#5a3a1a'; x.beginPath(); x.ellipse(w / 2, h / 2 + 70, 120, 170, 0, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2, h / 2 - 140, 85, 0, 7); x.fill();
      x.beginPath(); x.arc(w / 2 - 65, h / 2 - 210, 30, 0, 7); x.fill(); x.beginPath(); x.arc(w / 2 + 65, h / 2 - 210, 30, 0, 7); x.fill();
      x.fillStyle = '#d8a838'; x.save(); x.translate(w / 2, h / 2 - 20); x.rotate(-0.3); x.fillRect(-150, -26, 260, 52); x.beginPath(); x.moveTo(110, -26); x.lineTo(170, 0); x.lineTo(110, 26); x.fill(); x.restore();
    });
    s.userData.update.push((t) => {
      crates.forEach((c, k) => { at(c, -3.2 + (k % 3) * 1.0, Math.floor(k / 3) * 0.48, -1.2 + Math.floor(k / 3) * 0.1); c.visible = !(t > 40.8 && k === 5); });
      const carry = t < 4.5 || (t > 40.8 && t < 48.6); const u = carry ? (((t < 4.5 ? t + 1 : t) - 40.8 + 100) / 3.6) % 1 : 0;
      at(B.root, carry ? -2.4 + u * 4.2 : -1.6, 0, carry ? -0.4 + Math.sin(u * Math.PI) * 0.3 : 0.6, 0, carry ? 1.3 : 0.4);
      B.stand(1); B.mood(carry ? 'happy' : 'neutral'); B.walk(t * 7, carry ? 0.4 : 0);
      if (carry) { B.arm(0, 0.55, -0.15); B.arm(1, 0.55, 0.15); const p0 = B.pawPos(0), p1 = B.pawPos(1); carried.visible = true; at(carried, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2 - 0.05, (p0.z + p1.z) / 2, 0, 1.3); }
      else { B.arm(0, 0.15); B.arm(1, 0.15); carried.visible = false; B.neck.rotation.y = t > 38.2 ? -0.5 : 0; }
      at(a.root, -2.2, 0, -0.2, 0, 0.4); a.pose({ mood: t > 42 ? 'shock' : 'neutral', armL: t < 40.6 ? [70, -20, 100] : [30, 10, 20], armR: t < 40.6 ? [70, -20, 100] : [30, 10, 20], look: [20, 0] }, t);
      at(b.root, 2.6, 0, -1.0, 0, -0.6); b.pose({ mood: t > 42 ? 'laugh' : 'neutral', armL: [30, 10, 20], armR: t > 42 ? [140, 30, 30] : [30, 10, 20], look: [-30, 0] }, t);
      smoke.forEach((q, k) => { const v = (t * 0.1 + k * 0.1) % 1; at(q, -8 + k * 2.2, 2 + v * 6, -12 - (k % 3) * 4, 0, 0, 0, 1 + v * 2); q.material.opacity = 0.45 * (1 - v); });
      pop(yr, t, 33.8, 37.2, 0.25, 0.8); at(yr, 0, 4.8, -0.6);
      pop(zero, t, 43.2, 44.8, 0.25, 0.75); at(zero, 0.6, 4.0, 0.2);
      pop(badge, t, 45.0, 48.6, 0.3, 0.45); at(badge, 0.4, 3.4, 0.8); badge.rotation.y = Math.sin(t * 1.5) * 0.2;
    });
    return s;
  }
  S.battle = battle();

  // ---------- EDINBURGH ZOO: the old soldier waves ----------
  function zoo() {
    const s = WD.makeScene('day', { fogNear: 30, fogFar: 120 }); WD.clouds(s, { y: 22, z: -40 });
    WD.ground(s, '#6aa84a', 200, 30, 'noise');
    const pit = new THREE.Group(); pit.add(at(box(14, 0.4, 9, '#a89878', { map: WD.noiseTex('#a89878', 4, 3) }), 0, 0.2, -4)); for (const [x, z, k] of [[-4, -6, 1], [3.5, -6.5, 2]]) { const r = WD.rock('#9a8a7a', k); at(r, x, 0.4, z, 0, k, 0, 1.6); pit.add(r); } s.add(pit);
    for (let k = -6; k <= 6; k++) s.add(at(cyl(0.04, 0.04, 1.2, '#3a3a44', { metal: 0.6 }), k * 1.1, 0.6, 1.0));
    s.add(at(box(14, 0.06, 0.06, '#3a3a44', { metal: 0.6 }), 0, 1.2, 1.0));
    const tr = WD.tree(4, '#3f8a3f'); at(tr, -5.5, 0.4, -7); s.add(tr);
    const B = WD.bear('#7a4a2a', 1.0); s.add(B.root);
    const v = man(s, VIS2), kid = man(s, VIS); WD.hair(v, '#6a4a2a', 'none'); WD.hair(kid, '#e0b040', 'bob');
    const lab = sign(['EDINBURGH', 'ZOO'], 3.4, 1.4, '#2a5a3a', '#ffffff', { font: 'bold 140px DejaVu Sans', border: '#ffffff', cw: 1000, ch: 420 }); s.add(lab);
    const shout = sign('CZEŚĆ, WOJTEK!', 3.4, 0.9, '#ffffff', '#dc143c', { font: 'bold 130px DejaVu Sans', border: '#dc143c', cw: 1200, ch: 300 }); s.add(shout);
    const conf = WD.confetti(s, { n: 200, cx: 0, cy: 1, cz: -2, w: 10, h: 6, d: 4 });
    s.userData.update.push((t) => {
      const up = t > 54.2; const wave = t > 55.0;
      at(B.root, 0.2, 0.4, -2.6, 0, 0); B.stand(up ? clamp((t - 54.2) / 0.6) : 0.05); B.mood(up ? 'happy' : 'neutral');
      B.arm(0, 0.15); B.arm(1, wave ? 0.95 : 0.15, wave ? 0.4 + 0.35 * Math.sin(t * 9) : 0);
      at(v.root, -1.0, 0, 2.2, 0, Math.PI - 0.2); v.pose({ mood: 'happy', armL: [30, 10, 20], armR: t > 52.4 ? [150, 30, 20] : [30, 10, 20], look: [0, -5], talk: t > 52.4 && t < 54.2 }, t);
      at(kid.root, 1.0, 0, 2.0, 0, Math.PI + 0.2); kid.pose({ mood: wave ? 'laugh' : 'happy', armL: wave ? [150, 30, 20] : [30, 10, 20], armR: wave ? [150, 30, 20] : [30, 10, 20], look: [0, 5] }, t);
      pop(lab, t, 49.8, 52.2, 0.25, 0.85); at(lab, 0, 4.6, -3.6);
      pop(shout, t, 52.6, 54.6, 0.25, 0.36); at(shout, -1.0, 3.35, 1.3, 0, Math.PI);
      conf.visible = t > 55.4; if (conf.visible) conf.userData.update(t);
    });
    return s;
  }
  S.zoo = zoo();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  { s: 'battle', t: 0.0, from: P([-0.4, 2.8, 7.5], [-1.2, 2.0, 0.0], 44), to: P([-0.6, 2.6, 6.2], [-1.0, 2.0, 0.0], 40) },
  { s: 'desert', t: 4.5, from: P([1.2, 4.2, 9.5], [-0.2, 2.2, -0.6], 46), to: P([0.8, 3.8, 8.0], [-0.2, 2.2, -0.6], 44) },
  { s: 'desert', t: 7.4, from: P([-0.3, 2.4, 4.6], [-1.0, 1.8, 1.0], 42), to: P([-0.4, 2.35, 4.0], [-1.0, 1.8, 1.0], 40) },
  { s: 'desert', t: 10.3, from: P([-0.6, 3.1, 7.4], [-0.3, 2.1, 0.4], 48), to: P([-0.5, 3.0, 6.6], [-0.3, 2.1, 0.4], 46) },
  { s: 'desert', t: 13.6, from: P([1.4, 2.9, 4.6], [0.7, 2.4, 0.2], 42), to: P([1.3, 2.85, 4.0], [0.7, 2.4, 0.2], 40) },
  { s: 'camp', t: 15.0, from: P([0.4, 2.4, 5.4], [0.0, 1.6, 0.4], 44), to: P([0.3, 2.3, 4.6], [0.0, 1.6, 0.4], 42) },
  { s: 'camp', t: 16.9, from: P([0, 3.4, 7.2], [-0.2, 1.8, 0.2], 46), to: P([0, 3.2, 6.4], [-0.2, 1.8, 0.2], 44) },
  { s: 'camp', t: 18.5, from: P([0.2, 2.4, 4.6], [0.0, 1.9, 0.4], 42), to: P([0.2, 2.35, 4.0], [0.0, 1.9, 0.4], 40) },
  { s: 'port', t: 22.9, from: P([3.0, 3.4, 11], [0, 3.0, -1], 48), to: P([2.0, 3.2, 9.5], [0, 3.0, -1], 46) },
  { s: 'office', t: 26.9, from: P([0.6, 3.6, 6.0], [0.0, 3.2, -1.6], 46), to: P([0.4, 3.5, 5.0], [0.0, 3.2, -1.6], 44) },
  { s: 'office', t: 31.6, from: P([-0.6, 2.6, -1.0], [1.6, 2.0, 1.0], 44), to: P([-0.4, 2.6, -0.8], [1.6, 2.0, 1.0], 42) },
  { s: 'battle', t: 33.6, from: P([0, 6.0, 14], [0, 5.0, -10], 46), to: P([0, 4.4, 10], [0, 3.0, -2], 44) },
  { s: 'battle', t: 37.2, from: P([-0.4, 2.6, 4.6], [-1.6, 1.9, 0.6], 42), to: P([-0.5, 2.55, 4.0], [-1.6, 1.9, 0.6], 40) },
  { s: 'battle', t: 40.8, from: P([0.2, 3.0, 6.4], [-1.0, 2.0, -0.4], 44), to: P([1.2, 2.9, 5.6], [0.4, 2.0, -0.4], 42) },
  { s: 'battle', t: 44.9, from: P([0.4, 3.4, 5.4], [0.4, 3.4, 0.8], 44), to: P([0.4, 3.4, 4.8], [0.4, 3.4, 0.8], 42) },
  { s: 'zoo', t: 48.6, from: P([0, 5.4, 10], [0, 2.0, -2.6], 46), to: P([0, 5.0, 8.8], [0, 2.0, -2.6], 44) },
  { s: 'zoo', t: 52.2, from: P([-0.4, 3.0, -0.8], [-1.0, 2.8, 2.2], 44), to: P([-0.5, 2.95, -0.4], [-1.0, 2.8, 2.2], 42) },
  // payoff: he stands up and waves
  { s: 'zoo', t: 54.0, from: P([0.2, 2.8, 4.2], [0.2, 2.0, -2.6], 42), to: P([0.2, 2.7, 3.2], [0.2, 2.1, -2.6], 38) },
];
