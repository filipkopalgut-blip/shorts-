// Style test 3: free rigged human (Ready Player Me sample avatar from three.js examples) animated with
// Mixamo-rig clips taken from Xbot/Soldier (bone names match after stripping the "mixamorig" prefix).
import * as base from '../style_test/scene3d.js';
export const DUR = 16;
export const FX = base.FX;

export async function build(WD) {
  const { THREE } = WD;
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const SkU = await import('three/addons/utils/SkeletonUtils.js');
  const loader = new GLTFLoader();
  const dir = new URL('../assets/', import.meta.url).href;
  const load = (f) => new Promise((res, rej) => loader.load(dir + f, res, undefined, rej));
  const [rpm, xb, sol] = await Promise.all([load('readyplayer.me.glb'), load('Xbot.glb'), load('Soldier.glb')]);
  const sc = await base.build(WD);
  for (const s of Object.values(sc)) { const rm = []; s.traverse(o => { if (o.name === 'adult') rm.push(o); }); rm.forEach(o => o.parent.remove(o)); }
  const skinOf = (root) => { let m = null; root.traverse(o => { if (o.isSkinnedMesh && (!m || o.name.includes('Body'))) m = o; }); return m; };
  const tgt = skinOf(SkU.clone(rpm.scene)), src = skinOf(xb.scene), srcS = skinOf(sol.scene);
  const names = {}; tgt.skeleton.bones.forEach(b => names[b.name] = 'mixamorig' + b.name);
  const clip = (g, n) => { const c = g.animations.find(a => a.name === n);
    const r = SkU.retargetClip(tgt, g === xb ? src : srcS, c, { names, hip: 'Hips', fps: 30 });
    r.tracks = r.tracks.filter(t => !t.name.endsWith('.position')); return r; };
  const CL = { idle: clip(xb, 'idle'), walk: clip(xb, 'walk'), sad: clip(xb, 'sad_pose'), agree: clip(xb, 'agree'), sIdle: clip(sol, 'Idle') };
  function actor(gltf, anim, { h = 1.78, x = 0, z = 0, ry = 0, recolor = null, offset = 0 } = {}) {
    const m = SkU.clone(gltf.scene);
    m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false;
      if (recolor) for (const [key, col] of Object.entries(recolor)) if (o.name.toLowerCase().includes(key)) { o.material = o.material.clone(); o.material.color = new THREE.Color(col); } } });
    m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m, true); m.scale.setScalar(h / (bb.max.y - bb.min.y));
    m.position.set(x, 0, z); m.rotation.y = ry;
    let sk = null; m.traverse(o => { if (o.isSkinnedMesh && (!sk || o.name.includes('Body'))) sk = o; });
    const mixer = new THREE.AnimationMixer(sk || m); if (anim) mixer.clipAction(anim).play();
    m.userData.tick = (t) => mixer.setTime(offset + t);
    return m;
  }
  const S = sc.street, C = sc.cast, R = sc.room;
  const hero = actor(rpm, CL.idle, { x: -0.6, z: -0.6, ry: 0.35 }); S.add(hero);
  const walker = actor(rpm, CL.walk, { x: 2.5, z: 0.4, ry: -Math.PI / 2, recolor: { top: '#5a1a1a', bottom: '#222' } }); S.add(walker);
  const c1 = actor(rpm, CL.idle, { x: -0.9, ry: 0.15 });
  const c2 = actor(rpm, CL.agree, { x: 0, recolor: { top: '#c8b89a', bottom: '#3a3a44' } });
  const c3 = actor(rpm, CL.sad, { x: 0.9, ry: -0.15, recolor: { top: '#1c1e24', bottom: '#1c1e24', footwear: '#111' } });
  C.add(c1, c2, c3);
  const r1 = actor(rpm, CL.sad, { x: 0.6, z: 0.9, ry: -0.6 }); R.add(r1);
  const all = [hero, walker, c1, c2, c3, r1];
  for (const s of [S, C, R]) s.userData.update.push((t) => { all.forEach(a => a.userData.tick(t)); walker.position.x = 2.5 - ((t * 1.3) % 6); });
  return sc;
}
export const SHOTS = [
  { t: 0, s: 'street', from: { p: [1.5, 1.6, 7.5], l: [-0.4, 1.4, -1], fov: 32 } },
  { t: 4, s: 'street', from: { p: [0.4, 1.65, 1.6], l: [-0.6, 1.4, -0.6], fov: 30 } },
  { t: 8, s: 'street', from: { p: [-0.25, 1.68, 0.35], l: [-0.6, 1.62, -0.6], fov: 26 } },
  { t: 12, s: 'cast', from: { p: [0, 1.4, 4.6], l: [0, 1.0, 0], fov: 30 } },
  { t: 14, s: 'room', from: { p: [-1.4, 1.6, 2.6], l: [0.6, 0.9, 0.4], fov: 38 } },
];
