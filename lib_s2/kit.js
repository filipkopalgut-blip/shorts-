// Shared tools for scenes since v33: shot runner, words, HUD, helpers, sprites.
import {THREE,A,clamp,lerp,ss,out3,back,rng,tex,pbr,hdr,model,put,mesh,col,glow,Guy} from './engine.js';
import {F,mix} from './char.js';
export {THREE,A,clamp,lerp,ss,out3,back,rng,tex,pbr,hdr,model,put,mesh,col,glow,Guy,F,mix};
export const V=(...a)=>new THREE.Vector3(...a),S={},{sin,cos,PI,abs,max,min}=Math,HUD=[],guys=[];
export const guy=(look,s=.66)=>{const g=new Guy(look,s);guys.push(g);return g;};
export const inst=(g,m,list,cast=true)=>{const o=new THREE.InstancedMesh(g,m,list.length),d=new THREE.Object3D();list.forEach((l,i)=>{d.position.set(...l.p);d.rotation.set(...(l.r||[0,0,0]));Array.isArray(l.s)?d.scale.set(...l.s):d.scale.setScalar(l.s??1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(l.c)o.setColorAt(i,new THREE.Color(l.c));});o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;return o;};
export const rock=(seed=1,d=2)=>{const g=new THREE.IcosahedronGeometry(1,d),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.22*sin(v.x*3+seed)*cos(v.y*3.7+seed*2)+.13*sin(v.z*7+seed*3+v.x*4);v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;};
export function paint(w,h,fn,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
export function sign(txt,w,h,{bg='#fff3d6',fg='#b3261e',font=90,back=true}={}){const t=paint(1024,Math.round(1024*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.strokeStyle=fg;x.lineWidth=18;x.strokeRect(26,26,W-52,H-52);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`${font}px "Lilita One"`;txt.split('\n').forEach((l,i,a)=>x.fillText(l,W/2,H/2+(i-(a.length-1)/2)*font*1.05));});
  const g=new THREE.Group();if(back)g.add(mesh(new THREE.BoxGeometry(w+.06,h+.06,.05),col('#7a4a2c')));g.add(mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8,color:'#c4c4c4'}),0,0,.03));return g;}
export const cm=(p,l,fov,roll=0)=>{const c=A.cam;c.fov=fov;c.position.set(...p);c.up.set(sin(roll),cos(roll),0);c.lookAt(...l);c.updateProjectionMatrix();c.updateMatrixWorld();};
export const v3=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
export const br=t=>({hy:.012*sin(t*3.2),hdy:.01*sin(t*3.2+.6)});
export const txt=(s,o={})=>HUD.push({s,...o});
export const big=(s,d,o={})=>txt(s,{y:.17,k:back(d/.25),c:'#ffd23d',size:150,...o});
export const FALL=(t,e=F.scream)=>({...e,wind:1,hat:.16+.05*sin(t*13),hl:[-.74+.05*sin(t*17),.42+.1*sin(t*14),1],hr:[.74+.05*sin(t*15),.44+.1*sin(t*13+1),1],fl:[-.36+.05*sin(t*12),.2+.1*sin(t*11),-.4],fr:[.38,.16+.1*sin(t*12+2),.4],hy:.05});
export const FLOAT=(t,e=F.happy)=>({...e,wind:.35,hl:[-.68,.2+.08*sin(t*2.4),1],hr:[.68,.24+.08*sin(t*2.1+1),1],fl:[-.26+.04*sin(t*3),.1+.07*sin(t*2.7),-.3],fr:[.28,.12+.07*sin(t*2.7+2),.3],hy:.05});
// noise-free wobble for camera shake
export const shk=(t,a)=>[a*sin(t*47),a*sin(t*41+1),a*sin(t*37+2)];
// smooth curve through control values
export const curve=(xs,ys)=>x=>{x=clamp(x,xs[0],xs.at(-1));let i=0;while(i<xs.length-2&&x>xs[i+1])i++;const k=(x-xs[i])/(xs[i+1]-xs[i]),m=j=>j<=0?(ys[1]-ys[0])/(xs[1]-xs[0]):j>=ys.length-1?(ys.at(-1)-ys.at(-2))/(xs.at(-1)-xs.at(-2)):(ys[j+1]-ys[j-1])/(xs[j+1]-xs[j-1]);const h=xs[i+1]-xs[i],a=m(i)*h,b=m(i+1)*h,c=k*k,d=c*k;return (2*d-3*c+1)*ys[i]+(d-2*c+k)*a+(3*c-2*d)*ys[i+1]+(d-c)*b;};
let WT=[];const nz=s=>s.toLowerCase().replace(/-/g,' ').replace(/[^a-z0-9 ]/g,'');
export function W(p){const w=nz(p).split(' ');for(let i=0;i<WT.length;i++)if(w.every((x,j)=>WT[i+j]&&WT[i+j].w===x))return WT[i].s;throw new Error('phrase: '+p);}
export const runner=(SHOTS,pre)=>({
 setWords(ws){WT=ws.flatMap(w=>{const q=nz(w.w).split(' ').filter(Boolean);return q.map((x,i)=>({w:x,s:w.s+(w.e-w.s)*i/q.length}));});SHOTS.forEach(s=>s.t0=typeof s[0]==='number'?s[0]:W(s[0])-.05);SHOTS.forEach((s,i)=>{if(i&&s.t0<=SHOTS[i-1].t0)throw new Error('shot order: '+s[0]);});},
 frame(t,DUR){HUD.length=0;let i=SHOTS.length-1;while(i&&SHOTS[i].t0>t)i--;const s=SHOTS[i],t1=SHOTS[i+1]?.t0??DUR,d=t-s.t0,u=clamp(d/(t1-s.t0));
  for(const k in S)S[k].visible=k===s[1];const g=S[s[1]];for(const q of guys){q.g.visible=false;q.g.scale.setScalar(1);}
  const sc=A.scene;sc.fog=g.fog||null;pre&&pre(s[1],t);const fx=s[2](t,u,d);
  if(g.sky){sc.background=g.sky.bg;sc.environment=g.sky.env;sc.environmentIntensity=g.env;sc.backgroundIntensity=g.bgI??1;}else{sc.background=(g.bgo??=new THREE.Color(g.bgc));sc.environment=g.envm||null;sc.environmentIntensity=g.env||0;}
  A.sun.color.set(g.sunC);A.sun.intensity=g.sunI;const f=V(...(g.sunF||[0,0,0]));A.sun.position.set(...g.sunD).normalize().multiplyScalar(30).add(f);A.sun.target.position.copy(f);A.sun.target.updateMatrixWorld();const c=A.sun.shadow.camera,r=g.shR;if(c.right!==r){c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=70;c.updateProjectionMatrix();}A.hemi.intensity=g.hemiI;A.hemi.color.set(g.hemiC||'#bfe0ff');
  for(const q of guys)if(q.g.visible)q.look(A.cam);
  const dout=t1-t,w=(i?Math.exp(-d*22):0)*.09+(i<SHOTS.length-1?Math.exp(-dout*26):0)*.07;const wx=(i%2?1:-1)*w;fx.wh=[(fx.wh?.[0]||0)+wx,fx.wh?.[1]||0];return fx;}});
