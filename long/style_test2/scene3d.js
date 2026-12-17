// Style test 2: same dark cinematic sets, but real rigged 3D characters (three.js example models) with animation.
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
  const [sol, mic, xb] = await Promise.all([load('Soldier.glb'), load('Michelle.glb'), load('Xbot.glb')]);
  const sc = await base.build(WD);
  // remove the primitive placeholder characters
  for (const s of Object.values(sc)) { const rm = []; s.traverse(o => { if (o.name === 'adult') rm.push(o); }); rm.forEach(o => o.parent.remove(o)); }
  function actor(gltf, clipName, { h = 1.78, x = 0, z = 0, ry = 0, tint = null, speed = 1, offset = 0 } = {}) {
    const m = SkU.clone(gltf.scene);
    m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; if (tint) { o.material = o.material.clone(); o.material.color = new THREE.Color(tint); } } });
    m.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(m, true); const k = h / (bb.max.y - bb.min.y); m.scale.setScalar(k);
    m.position.set(x, 0, z); m.rotation.y = ry;
    const mixer = new THREE.AnimationMixer(m);
    const clip = gltf.animations.find(a => a.name === clipName) || gltf.animations[0];
    mixer.clipAction(clip).play();
    m.userData.tick = (t) => mixer.setTime(offset + t * speed);
    return m;
  }
  const names = (g) => g.animations.map(a => a.name).join(',');
  console.log('anims', names(sol), '|', names(mic), '|', names(xb));
  const S = sc.street, C = sc.cast, R = sc.room;
  const hero = actor(sol, 'Idle', { x: -0.6, z: -0.6, ry: 0.35 }); S.add(hero);
  const walker = actor(xb, 'walk', { x: 2.5, z: 0.2, ry: -Math.PI / 2, h: 1.75 }); S.add(walker);
  const c1 = actor(sol, 'Idle', { x: -0.9, ry: 0.15, offset: 0.4 });
  const c2 = actor(mic, mic.animations[0].name, { x: 0, h: 1.68, offset: 1.3 });
  const c3 = actor(xb, 'idle', { x: 0.9, ry: -0.15, h: 1.8 });
  C.add(c1, c2, c3);
  const r1 = actor(sol, 'Idle', { x: 0.6, z: 0.9, ry: -0.6 }); R.add(r1);
  const all = [hero, walker, c1, c2, c3, r1];
  const wstart = 2.5;
  for (const s of [S, C, R]) s.userData.update.push((t) => { all.forEach(a => a.userData.tick(t)); walker.position.x = wstart - ((t * 1.3) % 6); });
  return sc;
}
export const SHOTS = [
  { t: 0, s: 'street', from: { p: [1.5, 1.6, 7.5], l: [-0.4, 1.4, -1], fov: 32 } },
  { t: 4, s: 'street', from: { p: [0.6, 1.6, 2.2], l: [-0.6, 1.3, -0.6], fov: 30 } },
  { t: 8, s: 'street', from: { p: [-0.1, 1.65, 0.6], l: [-0.6, 1.55, -0.6], fov: 26 } },
  { t: 12, s: 'cast', from: { p: [0, 1.4, 4.6], l: [0, 1.0, 0], fov: 30 } },
  { t: 14, s: 'room', from: { p: [-1.4, 1.6, 2.6], l: [0.6, 0.9, 0.4], fov: 38 } },
];
