// Hachiko waits at Shibuya station for almost ten years (Tokyo, 1925-35).  3D scenes.
export const DUR = 58.9;
export const FX = { dof: true, aperture: 0.0035, maxblur: 0.012 };

const PROF = { coat: '#3a3a4a', pants: '#2a2a34', buttons: null, tie: '#8a2a2a', hat: 'bowler', hatColor: '#2a2a2a', eye: '#2a1a10', browColor: '#2a1a10', skin: '#f2d2b0', glasses: true, mustache: '#2a1a10' };
const STAFF = { coat: '#1a2a4a', pants: '#1a1a2a', buttons: '#f2c14e', hat: 'postal', hatColor: '#1a2a4a', eye: '#2a1a10', browColor: '#1a1a1a', skin: '#f2d2b0' };

export function build(WD) {
  const { THREE, at, box, cyl, sph, mat, mesh, clamp, ease, pop, sign, lerp } = WD;
  const S = {};
  const man = (s, C) => { const p = WD.person(C); s.add(p.root); return p; };
  // cartoon Akita (faces +z). .pose({walk, sit, lie, tail, look, tilt}, t)
  function dog(sc = 1, color = '#f6ead2', o = {}) {
    const root = new THREE.Group(); const g = new THREE.Group(); root.add(g); g.scale.setScalar(sc);
    const m = o.bronze ? mat(color, { metal: 0.75, rough: 0.35 }) : mat(color, { rough: 0.85 });
    const m2 = o.bronze ? m : mat('#fffaf0', { rough: 0.85 });
    const dark = mat('#1a1a1a', { rough: 0.3 });
    const hips = new THREE.Group(); hips.position.set(0, 0.62, -0.35); g.add(hips);
    const chest = new THREE.Group(); chest.position.set(0, 0.68, 0.3); g.add(chest);
    const body = mesh(new THREE.CapsuleGeometry(0.3, 0.6, 8, 16), m); body.rotation.x = Math.PI / 2; body.position.set(0, 0.66, 0); g.add(body);
    chest.add(at(mesh(new THREE.SphereGeometry(0.27, 16, 12), m2), 0, 0.02, 0.12, 0, 0, 0, [1, 1.1, 0.8]));
    const neck = new THREE.Group(); neck.position.set(0, 0.2, 0.2); chest.add(neck);
    const head = new THREE.Group(); head.position.set(0, 0.32, 0.08); neck.add(head);
    head.add(mesh(new THREE.SphereGeometry(0.27, 20, 14), m));
    const sn = mesh(new THREE.SphereGeometry(0.15, 14, 10), m2); sn.scale.set(1, 0.8, 1.2); sn.position.set(0, -0.08, 0.22); head.add(sn);
    head.add(at(mesh(new THREE.SphereGeometry(0.05, 10, 8), dark), 0, -0.03, 0.39));
    for (const sx of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.09, 0.2, 4), m); e.position.set(sx * 0.15, 0.25, -0.02); e.rotation.z = -sx * 0.25; head.add(e);
      if (!o.bronze) head.add(at(mesh(new THREE.SphereGeometry(0.045, 10, 8), dark), sx * 0.1, 0.06, 0.22)); else head.add(at(mesh(new THREE.SphereGeometry(0.04, 10, 8), m), sx * 0.1, 0.06, 0.22)); }
    const tail = new THREE.Group(); tail.position.set(0, 0.22, -0.08); hips.add(tail);
    tail.add(at(mesh(new THREE.TorusGeometry(0.12, 0.06, 8, 16, Math.PI * 1.5), m), 0, 0.12, 0, 0, Math.PI / 2, 0));
    const legs = []; for (const [x, z, par] of [[-0.16, 0.06, chest], [0.16, 0.06, chest], [-0.17, 0, hips], [0.17, 0, hips]]) { const l = new THREE.Group(); l.position.set(x, -0.05, z); par.add(l); const lm = mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.6, 10), m); lm.position.y = -0.3; l.add(lm); l.add(at(mesh(new THREE.SphereGeometry(0.075, 10, 8), m2), 0, -0.6, 0.03, 0, 0, 0, [1, 0.6, 1.3])); legs.push(l); }
    const D = { root, g, head, neck, tail, legs, body, hips, chest };
    D.pose = (q = {}, t = 0) => {
      const { walk = 0, sit = 0, lie = 0, tail: tw = 0.5, look = 0, tilt = 0, up = 0 } = q;
      legs[0].rotation.x = Math.sin(walk) * 0.6; legs[1].rotation.x = -Math.sin(walk) * 0.6; legs[2].rotation.x = -Math.sin(walk) * 0.6; legs[3].rotation.x = Math.sin(walk) * 0.6;
      // sit: tilt body up, hind legs fold
      const a = sit * 0.55; body.rotation.x = Math.PI / 2 - a; body.position.set(0, 0.66 - sit * 0.08, -sit * 0.08);
      chest.position.set(0, 0.68 + sit * 0.22 - lie * 0.4, 0.3 - sit * 0.04); hips.position.set(0, 0.62 - sit * 0.3 - lie * 0.4, -0.35 + sit * 0.12);
      legs[2].rotation.x += -sit * 1.3; legs[3].rotation.x += -sit * 1.3; legs[2].visible = legs[3].visible = true;
      if (lie > 0) { body.position.y = 0.66 - lie * 0.4; legs.forEach((l, k) => (l.rotation.x = k < 2 ? -lie * 1.4 : lie * 1.4)); }
      neck.rotation.x = -up * 0.4 + lie * 0.3; head.rotation.y = look; head.rotation.z = tilt;
      tail.rotation.z = Math.sin(t * 12) * 0.4 * tw;
    };
    D.pose(); return D;
  }

  // ---------- HOME: the professor and the puppy ----------
  function home() {
    const s = WD.makeScene('indoor', { bg: '#f0e0c0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#efe0b8', motif: '#d8c090', floor: '#c8a878', kind: 'fleur', wains: '#6a4a2a' });
    for (const x of [-2.4, 2.4]) { const w = WD.windowPane(1.6, 1.8, '#ffe8b0', '#6a4a2a', 0.8); at(w, x, 3.0, -4.45); s.add(w); }
    const P = man(s, PROF); const pup = dog(0.55); s.add(pup.root);
    const yr = sign(['TOKYO', '1924'], 2.6, 1.3, '#ffffff', '#c8323c', { font: 'bold 150px DejaVu Sans', border: '#c8323c', cw: 800, ch: 400 }); s.add(yr);
    const nm = sign('HACHIKO', 2.6, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 160px DejaVu Sans', cw: 900, ch: 280 }); s.add(nm);
    const hearts = []; for (let k = 0; k < 4; k++) { const h = sign('♥', 0.4, 0.4, '#ff6a8a', '#ffffff', { font: 'bold 200px DejaVu Sans', border: '#ff6a8a', cw: 220, ch: 220 }); s.add(h); hearts.push(h); }
    s.userData.update.push((t) => {
      at(P.root, 0, 0, 0.4, 0, 0); P.pose({ mood: 'happy', armL: [75, -30, 30], armR: [75, -30, 30], look: [0, -14], talk: t > 11.3 && t < 12.6 }, t);
      const h0 = P.handPos(0), h1 = P.handPos(1); at(pup.root, (h0.x + h1.x) / 2, (h0.y + h1.y) / 2 - 0.42, (h0.z + h1.z) / 2 + 0.05, 0, 0); pup.pose({ sit: 0, up: 0.6, tail: 1, tilt: Math.sin(t * 2) * 0.2 }, t);
      pop(yr, t, 5.8, 9.4, 0.25, 0.6); at(yr, 0, 4.2, -0.6);
      pop(nm, t, 12.0, 12.8, 0.2, 0.55); at(nm, 0, 4.0, -0.4);
      hearts.forEach((h, k) => { const v = ((t * 0.6 + k / 4) % 1); h.visible = t > 9.6 && t < 11.3; at(h, -0.6 + k * 0.4, 2.6 + v * 1.4, 1.4); h.scale.setScalar(0.6 + 0.4 * Math.sin(v * Math.PI)); });
    });
    return s;
  }
  S.home = home();

  // ---------- STATION: Shibuya ----------
  function station() {
    const s = WD.makeScene('sunset', { fogNear: 30, fogFar: 140 }); WD.clouds(s, { y: 24, z: -60, color: '#ffd8d0' });
    WD.ground(s, '#a89a88', 200, 30, 'noise');
    // station building
    const st = new THREE.Group();
    st.add(at(box(10, 4.2, 4, '#c8a878', { map: WD.planksTex('#c8a878', 4, 2, 12) }), 0, 2.1, 0));
    st.add(at(box(11, 0.4, 5, '#5a3a2a'), 0, 4.4, 0)); st.add(at(box(9, 0.9, 4.2, '#3a2a2a'), 0, 5.0, 0));
    for (const x of [-3.2, 3.2]) { const w = WD.windowPane(1.6, 1.4, '#ffe0a0', '#5a3a2a', 1.4); at(w, x, 2.4, 2.02); st.add(w); }
    st.add(at(box(2.0, 3.0, 0.1, '#3a2a1a'), 0, 1.5, 2.02));
    const nameB = sign('SHIBUYA', 3.6, 0.8, '#ffffff', '#1a1a2a', { font: 'bold 170px DejaVu Serif', border: '#5a3a2a', cw: 1100, ch: 250 }); at(nameB, 0, 3.7, 2.06); st.add(nameB);
    at(st, 0, 0, -6); s.add(st);
    s.add(at(box(30, 0.3, 3, '#8a8478'), 0, 0.15, -1.8));
    WD.lampPost(s, -4.2, 0.4, true); WD.lampPost(s, 4.2, 0.4, true);
    // train on far track (behind station is hidden, so tracks in front)
    s.add(at(box(80, 0.1, 1.6, '#6a5a4a'), 0, 0.05, -10.5));
    const tr = new THREE.Group(); for (let c = 0; c < 3; c++) { tr.add(at(box(6.0, 2.4, 2.2, '#5a2a1a'), c * 6.4, 1.6, 0)); for (let k = 0; k < 5; k++) tr.add(at(box(0.7, 0.6, 2.22, '#ffe8a0', { emissive: '#ffd070', ei: 0.6 }), c * 6.4 - 2.2 + k * 1.1, 2.0, 0)); } s.add(tr);
    const P = man(s, PROF); const H = dog(1.0); s.add(H.root);
    const st1 = man(s, STAFF), st2 = man(s, { ...STAFF, coat: '#3a3a4a', hat: 'cap', hatColor: '#3a3a4a', mustache: '#1a1a1a' });
    const broom = new THREE.Group(); broom.add(at(cyl(0.03, 0.03, 1.6, '#8a5a34'), 0, 0.8, 0)); broom.add(at(cyl(0.15, 0.22, 0.4, '#d8b860'), 0, 0.1, 0)); s.add(broom);
    const fans = [...WD.crowd(s, 5, { x0: -3.6, x1: -1.2, z0: 0.0, z1: 1.8, seed: 61 }), ...WD.crowd(s, 5, { x0: 1.6, x1: 3.8, z0: 0.0, z1: 1.8, seed: 63 })];
    fans.cheer = (t, m) => fans.forEach((p, k) => p.pose({ mood: m, armL: [30, 10, 20], armR: k % 2 ? [110, -10, 20] : [30, 10, 20], look: [k < 5 ? 40 : -40, -10] }, t));
    fans.forEach((p, k) => (p.root.rotation.y = k < 5 ? 1.0 : -1.0));
    const bowls = []; for (let k = 0; k < 4; k++) { const b = cyl(0.18, 0.13, 0.12, ['#c8323c', '#3a6ad0', '#f2c14e', '#2aa05a'][k]); s.add(b); bowls.push(b); }
    const statue = dog(1.25, '#9a6a34', { bronze: true }); s.add(statue.root);
    const ped = at(box(1.8, 1.4, 1.6, '#8a8a8a', { rough: 0.6 }), 0, 0.7, 1.4); s.add(ped);
    const tourists = WD.crowd(s, 8, { x0: -4, x1: 4, z0: 3.6, z1: 5.2, seed: 62 });
    const sn = WD.snowfall(s, { n: 1200, w: 24, h: 14, d: 16, cx: 0, cz: 0, size: 0.12, speed: 1.4 });
    const rain = WD.snowfall(s, { n: 1500, w: 24, h: 14, d: 16, cx: 0, cz: 0, size: 0.06, speed: 9, color: '#bcd8ff', wind: 0 });
    const day = WD.counter(2.6, 1.0, { bg: '#1a1a2a', fg: '#ffd23f', font: 'bold 140px DejaVu Sans', cw: 800 }); s.add(day);
    const sign1 = sign('EVERY MORNING', 2.8, 0.7, '#ffffff', '#1a1a2a', { font: 'bold 112px DejaVu Sans', cw: 1000, ch: 250 }); s.add(sign1);
    const sign2 = sign('EVERY EVENING', 2.8, 0.7, '#ffd23f', '#1a1a2a', { font: 'bold 112px DejaVu Sans', cw: 1000, ch: 250 }); s.add(sign2);
    const never = sign(['HE NEVER', 'CAME BACK'], 2.8, 1.2, '#1a1a2a', '#ffffff', { font: 'bold 140px DejaVu Sans', border: '#ffffff', cw: 900, ch: 390 }); s.add(never);
    const shoo = sign('SHOO!', 1.8, 0.7, '#c8323c', '#ffffff', { font: 'bold 170px DejaVu Sans', border: '#ffffff', cw: 650, ch: 260 }); s.add(shoo);
    const news = WD.paper(['TOKYO ASAHI', '— 1932 —', 'THE LOYAL', 'DOG OF', 'SHIBUYA'], 1.8, 2.2, { font: 'bold 46px DejaVu Serif' }); s.add(news);
    const nine = sign(['9 YEARS', '9 MONTHS'], 2.8, 1.3, '#ffffff', '#c8323c', { font: 'bold 150px DejaVu Sans', border: '#c8323c', cw: 900, ch: 420 }); s.add(nine);
    const still = sign('STILL WAITING', 3.2, 0.8, '#ffd23f', '#1a1a2a', { font: 'bold 140px DejaVu Sans', cw: 1100, ch: 280 }); s.add(still);
    s.userData.update.push((t) => {
      const today = t > 53.0;
      // professor walks with dog (morning 12.7-15.9) and arrives on train (evening 15.9-19.6)
      P.root.visible = t > 12.6 && t < 19.6;
      if (t < 15.9) { const u = clamp((t - 12.7) / 3.0); at(P.root, -3 + u * 3.0, 0, 0.6, 0, 1.2); P.pose({ mood: 'happy', armL: [20, 10, 20], armR: [20, 10, 20], look: [0, 0], walk: t * 6 }, t); }
      else { const u = clamp((t - 17.8) / 1.0); at(P.root, 0.8 - u * 0.4, 0, -1.0 + u * 0.8, 0, 0.3); P.pose({ mood: 'laugh', armL: [100, -20, 40], armR: [100, -20, 40], look: [0, -15], walk: u > 0 && u < 1 ? t * 6 : 0 }, t); }
      // Hachiko
      H.root.visible = !today;
      if (t < 12.6) { at(H.root, 0.2, 0, 0.9, 0, 0.1); H.pose({ sit: 1, tail: 0.1, up: 0.7, look: Math.sin(t * 0.7) * 0.3 }, t); }
      else if (t < 15.9) { const u = clamp((t - 12.7) / 3.0); at(H.root, -2.4 + u * 3.0, 0, 1.4, 0, 1.3); H.pose({ walk: t * 9, tail: 1, look: -0.4 }, t); }
      else if (t < 19.6) { at(H.root, 0.2, 0, 0.9, 0, 0.3); const jump = t > 18.0 ? Math.abs(Math.sin(t * 7)) * 0.25 : 0; H.root.position.y = jump; H.pose({ sit: t < 17.8 ? 1 : 0, tail: 1, up: 0.8 }, t); }
      else if (t < 31.6 || t > 33.4) { const old = t > 48.0; at(H.root, 0.2, 0, 0.9, 0, 0.1); H.pose({ sit: old && t > 51.6 ? 0 : 1, lie: old && t > 51.6 ? 1 : 0, tail: t > 44.8 && t < 48 ? 1 : 0.1, up: old && t > 51.6 ? -0.5 : 0.7, look: Math.sin(t * 0.5) * 0.3 }, t); }
      else { const u = clamp((t - 31.6) / 1.0); at(H.root, 0.2 + u * 2.6, 0, 0.9 + u * 0.6, 0, 1.4); H.pose({ walk: t * 12, tail: 0 }, t); }
      // staff chasing him away
      st1.root.visible = st2.root.visible = t > 30.5 && t < 33.4;
      at(st1.root, -1.6, 0, 1.0, 0, 1.0); st1.pose({ mood: 'angry', armL: [30, 10, 20], armR: [130 + 30 * Math.sin(t * 9), 10, 20], look: [20, -10], talk: true }, t);
      at(st2.root, -2.6, 0, 0.0, 0, 0.8); st2.pose({ mood: 'angry', armL: [140, 20, 20], armR: [140, 20, 20], look: [10, 0] }, t);
      broom.visible = st1.root.visible; { const h = st1.handPos(1); at(broom, h.x, h.y - 0.9, h.z + 0.1, 0.3 * Math.sin(t * 9), 0, -0.5); }
      // train comes and goes
      const cyc = ((t - 15.9) % 6.0 + 6.0) % 6.0; at(tr, -40 + cyc * 12, 0, -10.5);
      tr.visible = (t > 15.9 && t < 19.6) || (t > 26.6 && t < 40.2) || today;
      // weather + years
      const rainOn = t > 38.4 && t < 38.8 + 0.2 || (t > 37.9 && t < 38.8), snowOn = t > 38.8 && t < 40.4;
      rain.visible = rainOn; if (rainOn) rain.userData.update(t); sn.visible = snowOn; if (snowOn) sn.userData.update(t);
      day.visible = t > 33.5 && t < 40.6; if (day.visible) { const y = 1925 + Math.floor(clamp((t - 34.5) / 5.5) * 7); day.set(String(y), y === 1925 ? 'EVERY EVENING' : 'STILL WAITING'); } at(day, 0, 4.7, -1.0); day.scale.setScalar(0.85);
      // fans visiting
      fans.forEach((p) => (p.root.visible = t > 44.7 && t < 48.0)); if (t > 44.7 && t < 48) fans.cheer(t, 'happy');
      bowls.forEach((b, k) => { b.visible = t > 46.4 && t < 53.0; at(b, -0.8 + k * 0.5 + (k > 1 ? 0.5 : 0), 0.06, 1.2 + (k % 2) * 0.2); });
      // today: bronze statue + tourists
      statue.root.visible = ped.visible = today; at(statue.root, 0, 1.4, 1.4, 0, 0); statue.pose({ sit: 1, tail: 0, up: 0.7 }, 0);
      tourists.forEach((p, k) => { p.root.visible = today; p.root.rotation.y = Math.PI + (k % 3 - 1) * 0.4; }); if (today) tourists.forEach((p, k) => p.pose({ mood: 'happy', armL: [30, 10, 20], armR: k % 2 ? [100, -10, 20] : [30, 10, 20], look: [0, 10] }, t));
      // signs
      pop(sign1, t, 13.0, 15.8, 0.2, 0.9); at(sign1, -0.6, 4.2, 1.2);
      pop(sign2, t, 16.1, 17.8, 0.2, 0.5); at(sign2, 0.4, 3.0, 1.2);
      pop(never, t, 23.7, 24.7, 0.2, 0.55); at(never, 0.2, 3.0, 1.2);
      pop(shoo, t, 31.9, 33.4, 0.2, 0.7); at(shoo, -0.6, 3.6, 1.4);
      news.visible = t > 40.6 && t < 44.6; { const u = ease(t, 40.6, 0.7); at(news, 0.2, 2.9, 2.2, 0, 0, (1 - u) * 6); news.scale.setScalar(0.25 + u * 0.4); }
      pop(nine, t, 49.2, 52.6, 0.25, 0.55); at(nine, 0.2, 3.2, 1.4);
      pop(still, t, 57.1, 1e9, 0.25, 0.75); at(still, 0, 4.4, 2.0);
    });
    return s;
  }
  S.station = station();

  // ---------- UNIVERSITY: the professor collapses ----------
  function uni() {
    const s = WD.makeScene('indoor', { bg: '#e8e0d0' });
    WD.room(s, { w: 12, d: 9, h: 5.5, wall: '#d8d0b8', motif: '#c8c0a0', floor: '#8a6a4a', kind: 'fleur', wains: '#5a3a2a' });
    s.add(at(box(4.4, 2.0, 0.1, '#2a4a3a'), 0, 3.0, -4.4));
    const ch = WD.textPlane(['AGRICULTURE', 'LECTURE 12'], 3.6, 1.2, { bg: '#2a4a3a', fg: '#f4f4e8', font: 'bold 110px DejaVu Sans', w: 1000, h: 340 }); at(ch, 0, 3.0, -4.33); s.add(ch);
    const dk = WD.desk(2.6, 1.2); at(dk, 0, 0, -1.6); s.add(dk);
    const P = man(s, PROF);
    const yr = sign('1925', 1.8, 0.8, '#1a1a2a', '#ffffff', { font: 'bold 180px DejaVu Sans', border: '#ffffff', cw: 650, ch: 290 }); s.add(yr);
    s.userData.update.push((t) => {
      const fall = clamp((t - 21.8) / 0.8);
      at(P.root, 0.4, 0, -0.4, -fall * 0.25, 0); P.pose({ mood: fall > 0 ? 'shut' : 'happy', armL: [30, 10, 20], armR: fall > 0 ? [60, 0, 20] : [140, 20, 20], look: [0, fall * 20], talk: fall === 0 }, t);
      P.root.position.y = -fall * 0.6; P.root.rotation.z = fall * 0.15;
      pop(yr, t, 20.7, 23.6, 0.25, 0.55); at(yr, 0.4, 4.3, -1.0);
    });
    return s;
  }
  S.uni = uni();
  return S;
}

const P = (p, l, fov = 35) => ({ p, l, fov });
export const SHOTS = [
  // hook: the dog waiting
  { s: 'station', t: 0.0, from: P([0.8, 2.2, 5.6], [0.2, 1.4, 0.9], 44), to: P([0.6, 2.0, 4.6], [0.2, 1.5, 0.9], 42) },
  { s: 'home', t: 5.6, from: P([0.4, 3.2, 6.4], [0, 2.6, 0.4], 46), to: P([0.3, 3.0, 5.4], [0, 2.5, 0.4], 44) },
  { s: 'station', t: 12.7, from: P([1, 4.6, 12], [0, 2.4, -2], 48), to: P([0, 4.2, 10], [0, 2.4, -2], 46) },
  { s: 'station', t: 15.9, from: P([1.4, 2.6, 6.4], [0.4, 1.8, 0.2], 46), to: P([1.2, 2.5, 5.6], [0.4, 1.8, 0.2], 44) },
  { s: 'uni', t: 19.6, from: P([0.6, 3.4, 6.0], [0.4, 2.4, -0.6], 46), to: P([0.5, 3.2, 5.0], [0.4, 2.2, -0.6], 44) },
  { s: 'station', t: 23.6, from: P([0.6, 2.4, 6.4], [0.2, 1.8, 0.9], 46), to: P([0.4, 2.2, 5.4], [0.2, 1.7, 0.9], 44) },
  { s: 'station', t: 26.6, from: P([3, 3.6, 10], [0, 2.0, -2], 48), to: P([1.5, 3.4, 9], [0, 2.0, -2], 46) },
  { s: 'station', t: 30.5, from: P([1.6, 3.0, 7.4], [-0.8, 1.8, 0.8], 46), to: P([1.4, 2.9, 6.8], [-0.4, 1.8, 0.8], 44) },
  { s: 'station', t: 33.5, from: P([0.4, 3.4, 8.4], [0.1, 2.2, 0.4], 46), to: P([0.3, 3.2, 7.2], [0.1, 2.2, 0.4], 44) },
  { s: 'station', t: 40.6, from: P([0.4, 2.8, 5.4], [0.2, 2.4, 1.2], 44), to: P([0.3, 2.8, 4.8], [0.2, 2.4, 1.2], 42) },
  { s: 'station', t: 44.7, from: P([0.4, 4.4, 9.4], [0, 1.6, 1.0], 48), to: P([0.2, 4.0, 8.2], [0, 1.6, 1.0], 46) },
  { s: 'station', t: 48.1, from: P([0.6, 2.4, 5.6], [0.2, 1.4, 0.9], 44), to: P([0.4, 2.2, 4.8], [0.2, 1.3, 0.9], 42) },
  { s: 'station', t: 53.0, from: P([2.6, 4.0, 11], [0, 2.4, 1.0], 48), to: P([0.6, 3.0, 8.4], [0, 2.6, 1.4], 46) },
];
