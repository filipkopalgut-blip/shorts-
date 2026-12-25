// Vector puppet: drawn every frame on a 2D canvas (jointed limbs, live face), used as a texture in the 3D world.
export const INK='#2b1826';
const lerp=(a,b,k)=>a+(b-a)*k;
export const REST={lean:0,hy:0,sq:0,tilt:0,hx:0,hdy:0,
  hl:[-.52,-.42],hr:[.52,-.42],el:1,er:-1,fl:[-.17,0],fr:[.17,0],kl:-1,kr:1,
  eye:1,px:0,py:0,pr:1,by:0,ba:0,bs:0,mw:.3,mc:.1,mo:0,wind:0,hat:0,sweat:0,blush:0,front:1,prop:null,beard:0};
export function mix(a,b,k){const o={};for(const n in REST){const x=a[n]??REST[n],y=b[n]??REST[n];
  o[n]=typeof x==='number'&&typeof y==='number'?lerp(x,y,k):Array.isArray(x)&&Array.isArray(y)?x.map((v,i)=>lerp(v,y[i],k)):(k<.5?x:y);}return o;}
export const LOOK={
 hero:{skin:'#ffc79a',skin2:'#e88f6b',shirt:'#e8463c',stripe:'#fff1dc',over:'#2f6fd6',over2:'#1c3f96',glove:'#ffd23d',glove2:'#e09a1b',boot:'#8a4a2a',boot2:'#592a1c',hair:'#d9531e',hair2:'#a23312',hat:'hard',nose:'#f59a78'},
 ivan:{skin:'#f7b98f',skin2:'#d67f62',shirt:'#5d6b45',stripe:null,over:'#6f7f52',over2:'#46532f',glove:'#7a4a30',glove2:'#51301f',boot:'#3a3440',boot2:'#241f2b',hair:'#5a3a28',hair2:'#3b2418',hat:'ush',nose:'#ee7f66'},
 oleg:{skin:'#ffd0ab',skin2:'#de9274',shirt:'#b4472f',stripe:null,over:'#c9592f',over2:'#8a3320',glove:'#4c4a58',glove2:'#33303f',boot:'#3a3440',boot2:'#241f2b',hair:'#c9a15a',hair2:'#94713a',hat:'ush2',nose:'#f08d74'}};
// canvas S px square = 3.6 units; origin = feet centre at (S/2, S*0.84)
export function draw(ctx,S,P,L,t){
  const p={...REST,...P},U=S/3.6,W=.05;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,S,S);ctx.translate(S/2,S*.84);ctx.scale(U,-U);
  ctx.lineJoin='round';ctx.lineCap='round';
  const grd=(x0,y0,x1,y1,a,b)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g;};
  const shape=(path,fill,o={})=>{ctx.beginPath();path();ctx.fillStyle=fill;ctx.fill();if(o.in){ctx.save();ctx.clip();o.in();ctx.restore();}
    ctx.beginPath();path();ctx.strokeStyle=INK;ctx.lineWidth=o.w??W;ctx.stroke();};
  const ell=(x,y,a,b,r=0)=>()=>ctx.ellipse(x,y,a,b,r,0,7);
  const hip=[0+p.hx*.3,.63+p.hy],up=.62*(1-p.sq*.25),wd=1+p.sq*.3;
  const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const bod=(x,y)=>{const r=rot(x*wd,y,-p.lean);return [hip[0]+r[0],hip[1]+r[1]];};
  const ik=(a,b,l1,l2,s)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-4;const m=l1+l2-.004;if(d>m){dx*=m/d;dy*=m/d;d=m;}
    const c=(l1*l1+d*d-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-c*c))*s;const e=[a[0]+dx*c/d-dy*h/d,a[1]+dy*c/d+dx*h/d];return [e,[a[0]+dx,a[1]+dy]];};
  const tube=(a,e,b,w,c1,c2)=>{const go=()=>{ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...e,...b);};
    go();ctx.strokeStyle=INK;ctx.lineWidth=w+W*2;ctx.stroke();go();ctx.strokeStyle=c2;ctx.lineWidth=w;ctx.stroke();
    ctx.save();ctx.translate(-w*.14,w*.1);go();ctx.strokeStyle=c1;ctx.lineWidth=w*.62;ctx.stroke();ctx.restore();};
  const leg=(sx,f,k)=>{const a=bod(sx,.02),r=ik(a,[f[0],f[1]+.12],.272,.272,k),b=r[1];tube(a,[2*r[0][0]-(a[0]+b[0])/2,2*r[0][1]-(a[1]+b[1])/2],b,.17,L.over,L.over2);
    const dir=Math.sign(f[0]||sx),an=f[2]||0;ctx.save();ctx.translate(...b);ctx.rotate(an);
    shape(()=>{ctx.moveTo(-.12,.08);ctx.lineTo(.12,.08);ctx.lineTo(.13+(dir>0?.12:0),-.05);ctx.quadraticCurveTo(.15+(dir>0?.14:0),-.13,.05,-.13);ctx.lineTo(-.07,-.13);ctx.quadraticCurveTo(-.15-(dir<0?.14:0),-.13,-.13-(dir<0?.12:0),-.05);ctx.closePath();},grd(0,.08,0,-.13,L.boot,L.boot2),
      {in:()=>{ctx.fillStyle='rgba(20,8,20,.45)';ctx.fillRect(-1,-.14,2,.045);}});ctx.restore();};
  const arm=(sx,h,e,side)=>{const a=bod(sx,up-.1),tg=[a[0]+(h[0]-side*.28),a[1]+h[1]],r=ik(a,tg,.33,.33,h[1]<-.05?-e:e),b=r[1];
    const mid=[2*r[0][0]-(a[0]+b[0])/2,2*r[0][1]-(a[1]+b[1])/2];tube(a,mid,b,.155,L.shirt,L.stripe?'#b92a30':L.over2);
    if(L.stripe){ctx.strokeStyle=L.stripe;ctx.lineWidth=.05;for(const q of [.22,.45,.68]){const x=(1-q)**2*a[0]+2*q*(1-q)*mid[0]+q*q*b[0],y=(1-q)**2*a[1]+2*q*(1-q)*mid[1]+q*q*b[1];
      let tx=2*(1-q)*(mid[0]-a[0])+2*q*(b[0]-mid[0]),ty=2*(1-q)*(mid[1]-a[1])+2*q*(b[1]-mid[1]);const n=Math.hypot(tx,ty)||1;ctx.beginPath();ctx.moveTo(x-ty/n*.066,y+tx/n*.066);ctx.lineTo(x+ty/n*.066,y-tx/n*.066);ctx.stroke();}}
    const an=Math.atan2(b[1]-mid[1],b[0]-mid[0]);ctx.save();ctx.translate(...b);ctx.rotate(an);
    const g=grd(0,.12,0,-.12,L.glove,L.glove2);
    if(h[2]){ // open hand with spread fingers
      for(const f of [-.75,-.25,.25,.75])shape(()=>{const c=Math.cos(f),s=Math.sin(f);ctx.moveTo(.06*c-.045*-s,.06*s-.045*c);ctx.lineTo(.21*c+.045*s,.21*s-.045*c);ctx.arc(.21*c,.21*s,.045,f-1.57,f+1.57);ctx.lineTo(.06*c-.045*s,.06*s+.045*c);},g,{w:.036});}
    shape(ell(.05,0,.115,.105),g,{w:.042});
    if(!h[2])shape(ell(.03,.09*(side>0?1:-1),.05,.045),g,{w:.034});
    shape(()=>ctx.roundRect(-.1,-.095,.08,.19,.03),L.glove2,{w:.036});ctx.restore();return b;};
  const armL=()=>arm(-.27,p.hl,p.el,-1),armR=()=>arm(.27,p.hr,p.er,1);
  let HL,HR;if(!p.front){HL=armL();HR=armR();}
  leg(-.13,p.fl,p.kl);leg(.13,p.fr,p.kr);
  // torso
  ctx.save();ctx.translate(...hip);ctx.rotate(-p.lean);ctx.scale(wd,1);
  const T=()=>{ctx.moveTo(-.29,.02);ctx.bezierCurveTo(-.36,.25,-.33,up-.04,-.2,up+.02);ctx.lineTo(.2,up+.02);ctx.bezierCurveTo(.33,up-.04,.36,.25,.29,.02);ctx.quadraticCurveTo(0,-.1,-.29,.02);};
  shape(T,L.shirt,{in:()=>{if(L.stripe){ctx.fillStyle=L.stripe;for(let i=0;i<6;i++)ctx.fillRect(-.5,up-.03-i*.12,1,.055);}
    ctx.fillStyle=grd(-.3,0,.3,0,L.over,L.over2);ctx.beginPath();ctx.moveTo(-.5,-.2);ctx.lineTo(-.5,.2);ctx.lineTo(-.18,.25);ctx.lineTo(-.17,up-.17);ctx.lineTo(.17,up-.17);ctx.lineTo(.18,.25);ctx.lineTo(.5,.2);ctx.lineTo(.5,-.2);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.03;ctx.stroke();
    ctx.strokeStyle=L.over2;ctx.lineWidth=.075;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*.14,up-.2);ctx.lineTo(s*.17,up+.05);ctx.stroke();}
    ctx.fillStyle='#ffd873';for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*.13,up-.215,.03,0,7);ctx.fill();}
    ctx.strokeStyle='rgba(255,235,190,.75)';ctx.lineWidth=.014;ctx.setLineDash([.035,.025]);ctx.strokeRect(-.1,.16,.2,.15);ctx.setLineDash([]);
    ctx.fillStyle=grd(-.1,0,.36,0,'rgba(40,10,50,0)','rgba(40,10,50,.38)');ctx.fillRect(-.6,-.3,1.2,1.4);}});
  ctx.restore();
  if(p.front){HL=armL();HR=armR();}
  // head
  const nk=bod(0,up);ctx.save();ctx.translate(nk[0]+p.hx*.25,nk[1]+.42+p.hdy);ctx.rotate(-p.lean*.6-p.tilt);
  const R=.5,w=p.wind;
  // hair behind
  const tuft=(x,y,an,l,wd2)=>shape(()=>{const a=an+Math.sin(t*22+x*9)*.12*w;const c=Math.cos(a),s=Math.sin(a);ctx.moveTo(x-s*wd2,y+c*wd2);ctx.quadraticCurveTo(x+c*l*.6-s*wd2,y+s*l*.6+c*wd2,x+c*l,y+s*l);ctx.quadraticCurveTo(x+c*l*.5+s*wd2,y+s*l*.5-c*wd2,x+s*wd2,y-c*wd2);},grd(0,.2,0,-.3,L.hair,L.hair2),{w:.04});
  for(const s of [-1,1])for(let i=0;i<4;i++){const y=.14-i*.11;tuft(s*.46,y,(s>0?lerp(-.35-i*.12,1.15,w):Math.PI-lerp(-.35-i*.12,1.15,w)),.2+.1*w,.09);}
  shape(ell(-.505,-.03,.09,.12),L.skin);shape(ell(.505,-.03,.09,.12),L.skin2);
  // wide rounded-square head
  const H=()=>{ctx.moveTo(-.5,.05);ctx.bezierCurveTo(-.52,.42,-.32,.52,0,.52);ctx.bezierCurveTo(.32,.52,.52,.42,.5,.05);ctx.bezierCurveTo(.49,-.32,.3,-.47,0,-.47);ctx.bezierCurveTo(-.3,-.47,-.49,-.32,-.5,.05);};
  shape(H,L.skin,{w:.056,in:()=>{ctx.fillStyle=grd(-.15,.2,.55,-.35,'rgba(232,120,90,0)',L.skin2);ctx.fillRect(-1,-1,2,2);
    ctx.fillStyle='rgba(60,15,50,.28)';ctx.fillRect(-1,.27,2,.09);
    if(p.beard>0){ctx.fillStyle=L.hair;ctx.beginPath();ctx.moveTo(-.6,0);ctx.quadraticCurveTo(0,-.32+.1*0,.6,0);ctx.lineTo(.6,-.7);ctx.lineTo(-.6,-.7);ctx.globalAlpha=Math.min(1,p.beard*3);ctx.fill();ctx.globalAlpha=1;}
    ctx.fillStyle='rgba(255,90,80,.33)';for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*.33,-.13,.09,.06,0,0,7);ctx.fill();}}});
  if(p.beard>.15){const b=p.beard;shape(()=>{ctx.moveTo(-.44,-.14);ctx.quadraticCurveTo(-.46,-.4-.3*b,-.2,-.5-.6*b);for(let i=0;i<4;i++){const x=-.2+i*.1;ctx.quadraticCurveTo(x+.05,-.42-.75*b,x+.1,-.52-.7*b+(i%2)*.05);}ctx.quadraticCurveTo(.46,-.4-.3*b,.44,-.14);ctx.quadraticCurveTo(0,-.33,-.44,-.14);},grd(0,-.1,0,-1.1,L.hair,L.hair2),{w:.045});}
  // eyes
  const brows=[];
  const bl=(t*.31+.4)%1<.03&&p.eye<1.05?0.08:1,eo=p.eye*bl;
  for(const s of [-1,1]){const x=s*.165+p.px*.03,y=.035+p.py*.02;
    if(eo<.15){ctx.beginPath();ctx.moveTo(x-.1,y);ctx.quadraticCurveTo(x,y-.05,x+.1,y);ctx.strokeStyle=INK;ctx.lineWidth=.045;ctx.stroke();}
    else{shape(ell(x,y,.118,.135*Math.min(1.25,eo)),'#fffaf0',{w:.036,in:()=>{ctx.fillStyle='rgba(120,70,120,.22)';ctx.fillRect(x-.2,y+.05*eo,.4,.2);
      const qx=x+p.px*.055,qy=y+p.py*.06,q=.066*p.pr;ctx.fillStyle='#3a1b14';ctx.beginPath();ctx.arc(qx,qy,q,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(qx-q*.35,qy+q*.4,q*.36,0,7);ctx.fill();}});}
brows.push([s,x,y]);}
  // mouth
  {const m=p.mw*.5,y=-.27-(p.mo>.1?.0:0),c=p.mc,o=p.mo;
   if(o>.03){shape(()=>{ctx.moveTo(-m,y+c*.45);ctx.quadraticCurveTo(0,y-c*.5+o*.35,m,y+c*.45);ctx.bezierCurveTo(m*1.02,y-c-o*1.1,-m*1.02,y-c-o*1.1,-m,y+c*.45);},'#5b1326',{w:.04,in:()=>{
      ctx.fillStyle='#fffaf0';ctx.fillRect(-m,y+c*.1+o*.1,2*m,.2);ctx.fillStyle='#ff6f7d';ctx.beginPath();ctx.ellipse(0,y-c*.8-o*.85,m*.7,o*.42+.02,0,0,7);ctx.fill();}});}
   else{ctx.beginPath();ctx.moveTo(-m,y+c*.4);ctx.quadraticCurveTo(0,y-c*1.1,m,y+c*.4);ctx.strokeStyle=INK;ctx.lineWidth=.045;ctx.stroke();}}
  // nose
  shape(ell(p.px*.045,-.105+p.py*.02,.098,.08),grd(0,0,.05,-.16,L.nose,L.skin2),{w:.038,in:()=>{ctx.fillStyle='rgba(255,255,255,.55)';ctx.beginPath();ctx.ellipse(-.03+p.px*.045,-.075,.03,.018,.4,0,7);ctx.fill();}});
  if(p.sweat){ctx.fillStyle='#8fdcff';ctx.strokeStyle='#2c5f9a';ctx.lineWidth=.02;for(const [x,k] of [[.38,0],[-.4,.5]]){const q=(t*1.1+k)%1;ctx.globalAlpha=p.sweat*(1-q);ctx.beginPath();ctx.ellipse(x+x*q*.2,.2-q*.35,.03,.045,0,0,7);ctx.fill();ctx.stroke();}ctx.globalAlpha=1;}
  // hat (p.hat = lift)
  ctx.save();ctx.translate(0,p.hat);ctx.rotate(p.hat*.5);
  if(L.hat==='hard'){shape(()=>{ctx.moveTo(-.5,.27);ctx.bezierCurveTo(-.5,.62,-.28,.78,0,.78);ctx.bezierCurveTo(.28,.78,.5,.62,.5,.27);ctx.closePath();},grd(-.4,.7,.45,.3,'#ffe45c','#f2a20f'),{w:.056,in:()=>{ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(-.25,.59,.13,.05,.65,0,7);ctx.fill();}});
    shape(()=>ctx.roundRect(-.07,.4,.14,.4,.06),grd(-.1,0,.1,0,'#ffe45c','#e88f10'),{w:.04});
    shape(()=>{ctx.moveTo(-.6,.27);ctx.quadraticCurveTo(0,.42,.6,.27);ctx.quadraticCurveTo(.63,.2,.56,.2);ctx.quadraticCurveTo(0,.33,-.56,.2);ctx.quadraticCurveTo(-.63,.2,-.6,.27);},grd(-.5,0,.6,0,'#ffd93f','#e08a0c'),{w:.045});
    shape(ell(0,.47,.115,.115),'#5b5668',{w:.04});shape(ell(0,.47,.08,.08),'#fffbe0',{w:.02});}
  else if(L.hat){const c=L.hat==='ush'?['#8a6a52','#5d4234']:['#6c6f86','#444759'];
    for(const s of [-1,1])shape(()=>ctx.roundRect(s*.5-.11,-.24,.22,.55,.1),grd(0,.3,0,-.24,...c),{w:.045});
    shape(()=>{ctx.moveTo(-.48,.3);ctx.bezierCurveTo(-.5,.75,.5,.75,.48,.3);ctx.closePath();},grd(0,.7,0,.3,...c));
    shape(()=>{ctx.moveTo(-.55,.26);for(let i=0;i<=8;i++)ctx.quadraticCurveTo(-.55+i*.1375-.07,.6,-.55+i*.1375,.52);ctx.lineTo(.55,.26);ctx.quadraticCurveTo(0,.2,-.55,.26);},grd(0,.6,0,.2,c[0],c[1]));
    shape(()=>{const r=.09;for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*q,.4+Math.sin(a)*q);}ctx.closePath();},'#ff4b3a',{w:.025});}
  ctx.restore();
  for(const [s,x,y] of brows){ctx.save();ctx.translate(x,y+.165*Math.max(.8,p.eye)+p.by*.07+(s*p.bs)*.05);ctx.rotate(s*p.ba*-.5);ctx.beginPath();ctx.moveTo(-.1,-.01);ctx.quadraticCurveTo(0,.045,.1,-.01);ctx.strokeStyle=INK;ctx.lineWidth=.095;ctx.stroke();ctx.strokeStyle=L.hair;ctx.lineWidth=.045;ctx.stroke();ctx.restore();}
  ctx.restore();
  if(p.prop==='spade'||p.prop==='book'){const h=p.prop==='spade'?HR:[(HL[0]+HR[0])/2,(HL[1]+HR[1])/2+.12];ctx.save();ctx.translate(...h);
    if(p.prop==='spade'){ctx.rotate(-.12);shape(()=>ctx.roundRect(-.03,-.75,.06,1.35,.02),'#c98242',{w:.036});shape(()=>ctx.roundRect(-.12,.56,.24,.07,.03),'#c98242',{w:.036});shape(()=>{ctx.moveTo(-.15,-.62);ctx.lineTo(.15,-.62);ctx.lineTo(.15,-.9);ctx.quadraticCurveTo(0,-1.12,-.15,-.9);ctx.closePath();},grd(-.15,0,.15,0,'#e4ecf5','#8b98ad'),{w:.04});
      shape(ell(0,0,.11,.1),L.glove,{w:.04});}
    else{ctx.rotate(.03);shape(()=>ctx.roundRect(-.48,-.3,.96,.62,.04),'#e2302c',{w:.05});ctx.fillStyle='#ffd34a';ctx.save();ctx.scale(1,-1);ctx.font='700 .235px "Lilita One"';ctx.font='23.5px "Lilita One"';ctx.scale(.01,.01);ctx.textAlign='center';ctx.fillText('CHINA',0,4);ctx.font='11px "Lilita One"';ctx.fillText('TRAVEL GUIDE',0,20);ctx.restore();
      for(const s of [-1,1])shape(ell(s*.48,-.05,.1,.11),L.glove,{w:.04});}
    ctx.restore();}
}
// expressions
export const F={
 happy:{eye:1,mw:.34,mc:.14,mo:.1,by:.5,ba:-.1},grin:{eye:.95,mw:.44,mc:.16,mo:.12,by:.8},proud:{eye:.75,mw:.32,mc:.13,by:.3,bs:.8},
 uhoh:{eye:1.12,pr:.75,mw:.24,mc:-.08,by:.9,ba:-.7,sweat:1},shock:{eye:1.25,pr:.55,mw:.2,mc:-.02,mo:.17,by:1.5,ba:-.2},scream:{eye:1.25,pr:.55,mw:.34,mc:-.04,mo:.24,by:1.5,ba:-.7},
 calm:{eye:.62,mw:.24,mc:.09,by:.2},flat:{eye:.55,mw:.24,mc:0,by:-.4},angry:{eye:.8,mw:.24,mc:-.1,by:-.8,ba:.8},whee:{eye:1.1,mw:.44,mc:.14,mo:.2,by:1.2},think:{eye:.8,mw:.18,mc:-.03,by:.3,bs:1.2,px:.6,py:.7}};
