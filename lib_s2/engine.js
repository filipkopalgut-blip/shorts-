import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {draw,LOOK} from './char.js';
export {THREE};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
export const out3=x=>1-(1-clamp(x))**3, back=x=>{x=clamp(x);return 1+2.7*(x-1)**3+1.7*(x-1)**2;};
export const rng=s=>()=>((s=Math.imul(s^s>>>15,s|1),s^=s+Math.imul(s^s>>>7,s|61),(s^s>>>14)>>>0)/4294967296);
export const A={};
export async function init(W,H){
  const cv=document.createElement('canvas');const r=new THREE.WebGLRenderer({canvas:cv,antialias:false,preserveDrawingBuffer:true});
  r.setSize(W,H,false);r.shadowMap.enabled=true;r.localClippingEnabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.outputColorSpace=THREE.LinearSRGBColorSpace;
  A.r=r;A.W=W;A.H=H;A.scene=new THREE.Scene();A.cam=new THREE.PerspectiveCamera(40,W/H,.05,900);
  A.sun=new THREE.DirectionalLight('#fff',3);A.sun.castShadow=true;A.sun.shadow.mapSize.set(2048,2048);A.sun.shadow.bias=-.0004;A.sun.shadow.normalBias=.03;A.sun.shadow.radius=3;
  A.scene.add(A.sun,A.sun.target);A.hemi=new THREE.HemisphereLight('#bfe0ff','#7a4a6a',.6);A.scene.add(A.hemi);A.sets={};
  const T=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o});
  const depth=new THREE.DepthTexture(W,H);depth.type=THREE.UnsignedIntType;
  A.rt=T(W,H,{samples:+(new URLSearchParams(location.search).get('aa')??4),depthTexture:depth});A.ao=T(W/2,H/2);A.d1=T(W/2,H/2);A.b=[T(W/4,H/4),T(W/4,H/4),T(W/16,H/16),T(W/16,H/16)];
  A.fs=new THREE.OrthographicCamera(-1,1,1,-1,0,1);A.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));A.qs=new THREE.Scene();A.qs.add(A.q);
  const M=(f,u)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
  const Z='uniform sampler2D dt;uniform float nr,fr;float Z(vec2 p){float d=texture2D(dt,p).x;return nr*fr/(fr-d*(fr-nr));}';
  A.mAO=M(Z+`uniform vec2 px;uniform float foc;float h(vec2 p){return fract(52.98*fract(dot(p,vec2(.0671,.00584))));}
    void main(){float z=Z(v);float o=0.;float a0=h(gl_FragCoord.xy)*6.283;if(z>120.){gl_FragColor=vec4(1);return;}
    for(int i=0;i<10;i++){float a=a0+float(i)*2.4;float R=(float(i)+.6)/10.;vec2 q=v+vec2(cos(a),sin(a))*R*min(.09,foc*.45/z)*vec2(1.,${(W/H).toFixed(4)});float d=z-Z(q);o+=smoothstep(.012*z*.3,.05*z*.3+.05,d)*(1.-smoothstep(.35,1.2,d));}
    gl_FragColor=vec4(1.-o/10.*.95);}`,{dt:depth,nr:.05,fr:900,px:new THREE.Vector2(1/W,1/H),foc:1});
  A.mD=M(Z+`uniform sampler2D c;uniform vec2 px;uniform float fd,ap;float C(float z){return clamp(ap*abs(z-fd)/z,0.,1.);}
    void main(){float z=Z(v),k=C(z);
    vec3 s=min(texture2D(c,v).rgb,vec3(12.));float w=1.;for(int i=1;i<22;i++){float r=sqrt(float(i)/22.)*13.;float t=float(i)*2.39996;vec2 q=v+vec2(cos(t),sin(t))*r*px;float zz=Z(q),kk=C(zz);if(zz>z)kk=min(kk,k);float ww=smoothstep(r-2.,r+2.,kk*13.);s+=min(texture2D(c,q).rgb,vec3(12.))*ww;w+=ww;}
    gl_FragColor=vec4(s/w,k);}`,{c:null,dt:depth,nr:.05,fr:900,px:new THREE.Vector2(1/W,1/H),fd:5,ap:.5});
  A.mB=M(`uniform sampler2D c;uniform vec2 d;uniform float th;void main(){vec3 s=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/14.);vec3 q=min(texture2D(c,v+d*float(i)).rgb,vec3(9.));float l=max(q.r,max(q.g,q.b));q*=th>0.?smoothstep(th,th+.6,l):1.;s+=q*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{c:null,d:new THREE.Vector2(),th:1});
  A.mF=M(`uniform sampler2D c,h,b1,b2,ao;uniform vec2 px;uniform float fire,ex,sat,con,bl,vig,rad,fl,tm;uniform vec2 wh,ctr;uniform vec3 tint,flc;
    vec3 neutral(vec3 c){float hr=fire*max(0.,c.r-.75-max(c.g,c.b)*.6);c.g+=hr*.3;c.b*=1./(1.+hr*1.5);const float S=.76,D=.035;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<S)return c;float d=1.-S;float n=1.-d*d/(p+d-S);c*=n/p;float g=1.-1./(D*(p-n)+1.);return mix(c,vec3(n),g);}
    vec3 S(vec2 q){vec4 a=texture2D(h,q);float o=0.;for(int i=0;i<4;i++)o+=texture2D(ao,q+px*(vec2(i&1,i>>1)*5.-2.5)).x;return mix(texture2D(c,q).rgb,a.rgb,smoothstep(.06,.22,a.a))*mix(vec3(.34,.22,.42),vec3(1),o*.25);}
    float R(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+tm*7.)*43758.5);}
    void main(){vec3 s;float wl=length(wh);vec2 rd=(v-ctr);if(wl>.0005||rad>.0005){s=vec3(0);for(int i=0;i<10;i++){float k=(float(i)+R(gl_FragCoord.xy)*.9)/10.-.5;s+=S(v+wh*k-rd*rad*(k+.5));}s/=10.;}else s=S(v);
    s+=(texture2D(b1,v).rgb*.55+texture2D(b2,v).rgb*.6)*bl;s*=ex*tint;s=neutral(s);
    float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,sat);s=max(s,0.);s=pow(s,vec3(1./2.2));s=mix(s,s*s*(3.-2.*s),con);s=mix(vec3(.085,.055,.12),vec3(1.),s);
    vec2 q=v-.5;s*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.,1.1))*1.25);s=mix(s,flc,fl);s+=(R(v*917.)-.5)*.018;gl_FragColor=vec4(s,1.);}`,
    {c:null,h:null,b1:null,b2:null,ao:null,px:new THREE.Vector2(1/W,1/H),fire:1,ex:1,sat:1.15,con:.35,bl:.5,vig:.35,rad:0,fl:0,tm:0,wh:new THREE.Vector2(),ctr:new THREE.Vector2(.5,.5),tint:new THREE.Color(1,1,1),flc:new THREE.Color(1,1,1)});
  A.man=new THREE.LoadingManager();A.tl=new THREE.TextureLoader(A.man);A.gl=new GLTFLoader();
}
const pass=(m,t)=>{A.q.material=m;A.r.setRenderTarget(t);A.r.render(A.qs,A.fs);};
export function render(fx,t){
  const r=A.r,c=A.cam;r.setRenderTarget(A.rt);r.render(A.scene,c);
  const foc=1/Math.tan(c.fov*Math.PI/360);
  for(const m of [A.mAO,A.mD]){m.uniforms.nr.value=c.near;m.uniforms.fr.value=c.far;}A.mAO.uniforms.foc.value=foc;pass(A.mAO,A.ao);
  const D=A.mD.uniforms;D.c.value=A.rt.texture;D.fd.value=fx.fd??5;D.ap.value=fx.ap??.5;pass(A.mD,A.d1);
  const B=A.mB.uniforms,b=A.b;const g=(s,d,x,y,th)=>{B.c.value=s;B.d.value.set(x,y);B.th.value=th;pass(A.mB,d);};
  const w=4/A.W,h=4/A.H;g(A.rt.texture,b[0],w,0,fx.th??1.25);g(b[0].texture,b[1],0,h,0);g(b[1].texture,b[2],w*2.5,0,0);g(b[2].texture,b[3],0,h*2.5,0);
  const F=A.mF.uniforms;F.c.value=A.rt.texture;F.h.value=A.d1.texture;F.ao.value=A.ao.texture;F.b1.value=b[1].texture;F.b2.value=b[3].texture;
  F.fire.value=fx.fire??1;F.ex.value=(fx.ex??1)*1.12;F.sat.value=fx.sat??1.15;F.con.value=fx.con??.35;F.bl.value=fx.bl??.5;F.vig.value=fx.vig??.2;F.rad.value=fx.rad??0;F.fl.value=fx.fl??0;F.tm.value=t;F.wh.value.set(...(fx.wh??[0,0]));F.ctr.value.set(...(fx.ctr??[.5,.5]));F.tint.value.set(fx.tint??'#fff');F.flc.value.set(fx.flc??'#fff');
  pass(A.mF,null);
}
export function tex(f,rx=1,ry=1,srgb=true){const t=A.tl.load('assets/'+f);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}
export function pbr(n,rx=1,ry=1,o={}){return new THREE.MeshStandardMaterial({map:tex(`t/${n}_d.jpg`,rx,ry),normalMap:tex(`t/${n}_n.jpg`,rx,ry,false),roughnessMap:tex(`t/${n}_r.jpg`,rx,ry,false),...o});}
export async function hdr(n){const t=await new HDRLoader().loadAsync(`assets/h/${n}.hdr`);t.mapping=THREE.EquirectangularReflectionMapping;const p=new THREE.PMREMGenerator(A.r);const e=p.fromEquirectangular(t).texture;return {bg:t,env:e};}
export async function model(n,h,tweak){const g=(await A.gl.loadAsync(`assets/m/${n}/${n}.gltf`)).scene;const b=new THREE.Box3().setFromObject(g),s=b.getSize(new THREE.Vector3()),k=h/s.y,c=b.getCenter(new THREE.Vector3());
  g.position.set(-c.x*k,-b.min.y*k,-c.z*k);g.scale.setScalar(k);const o=new THREE.Group();o.add(g);g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;tweak&&tweak(m.material,m);}});return o;}
export function put(p,o,x,y,z,ry=0,s=1){o.position.set(x,y,z);o.rotation.y=ry;if(s!==1)o.scale.multiplyScalar(s);p.add(o);return o;}
export function mesh(g,m,x=0,y=0,z=0,c=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=c;o.receiveShadow=true;return o;}
export const col=(c,r=.6,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
export const glow=(c,k=2)=>{const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);return m;};
const CS=1280;
export class Guy{constructor(look,scale=.66){this.L=LOOK[look];this.c=new OffscreenCanvas(CS,CS);this.x=this.c.getContext('2d');this.t=new THREE.CanvasTexture(this.c);this.t.colorSpace=THREE.SRGBColorSpace;this.t.premultiplyAlpha=true;this.t.generateMipmaps=false;this.t.minFilter=THREE.LinearFilter;
    const g=new THREE.PlaneGeometry(3.6,3.6);g.translate(0,3.6*(.84-.5),0);this.m=new THREE.MeshBasicMaterial({map:this.t,transparent:true,premultipliedAlpha:true,alphaTest:.35,side:THREE.DoubleSide});
    this.o=new THREE.Mesh(g,this.m);this.o.scale.setScalar(scale);this.o.castShadow=true;this.s=scale;this.o.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:this.t,alphaTest:.5});
    this.g=new THREE.Group();this.g.add(this.o);
    const bc=document.createElement('canvas');bc.width=bc.height=128;const q=bc.getContext('2d'),gr=q.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,'rgba(20,6,30,.75)');gr.addColorStop(1,'rgba(20,6,30,0)');q.fillStyle=gr;q.fillRect(0,0,128,128);
    this.b=new THREE.Mesh(new THREE.PlaneGeometry(1.1*scale,.55*scale),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(bc),transparent:true,depthWrite:false}));this.b.rotation.x=-Math.PI/2;this.b.position.y=.012;this.g.add(this.b);}
  pose(P,t,{pos,roll=0,face=true,shadow=true,tint='#fff',flip=false}={}){draw(this.x,CS,P,this.L,t);this.t.needsUpdate=true;if(pos)this.g.position.set(...pos);this.m.color.set(tint);this.b.visible=shadow;this.roll=roll;this.face=face;this.flip=flip;this.g.visible=true;}
  look(cam){if(this.face===true){const p=this.g.getWorldPosition(new THREE.Vector3());this.o.rotation.set(0,Math.atan2(cam.position.x-p.x,cam.position.z-p.z),this.roll,'YXZ');}
    else {this.o.quaternion.copy(cam.quaternion);this.o.rotateZ(this.roll);const u=new THREE.Vector3(0,1.1*this.s,0);this.o.position.copy(u.clone().negate().applyQuaternion(this.o.quaternion));}
    if(this.face===true){this.o.position.set(0,0,0);if(this.roll){const c=1.1*this.s;const v=new THREE.Vector3(0,c,0);v.sub(new THREE.Vector3(0,c,0).applyQuaternion(this.o.quaternion));this.o.position.copy(v);}}
    this.o.scale.x=this.flip?-this.s:this.s;}}
