// Vector puppet: drawn every frame on a 2D canvas (jointed limbs, live face), used as a texture in the 3D world.
export const INK='#2b1826';
const lerp=(a,b,k)=>a+(b-a)*k;
export const REST={lean:0,hy:0,sq:0,tilt:0,hx:0,hdy:0,
  hl:[-.52,-.42],hr:[.52,-.42],el:1,er:-1,fl:[-.17,0],fr:[.17,0],kl:-1,kr:1,
  eye:1,px:0,py:0,pr:1,by:0,ba:0,bs:0,mw:.3,mc:.1,mo:0,wind:0,hat:0,sweat:0,blush:0,front:1,prop:null,beard:0,puff:0,band:0,frost:0};
export function mix(a,b,k){const o={};for(const n in REST){const x=a[n]??REST[n],y=b[n]??REST[n];
  o[n]=typeof x==='number'&&typeof y==='number'?lerp(x,y,k):Array.isArray(x)&&Array.isArray(y)?x.map((v,i)=>lerp(v,y[i],k)):(k<.5?x:y);}return o;}
export const LOOK={
 hero:{skin:'#ffc79a',skin2:'#e88f6b',shirt:'#e8463c',stripe:'#fff1dc',over:'#2f6fd6',over2:'#1c3f96',glove:'#ffd23d',glove2:'#e09a1b',boot:'#8a4a2a',boot2:'#592a1c',hair:'#d9531e',hair2:'#a23312',hat:'hard',nose:'#f59a78'},
 ivan:{skin:'#f7b98f',skin2:'#d67f62',shirt:'#5d6b45',stripe:null,over:'#6f7f52',over2:'#46532f',glove:'#7a4a30',glove2:'#51301f',boot:'#3a3440',boot2:'#241f2b',hair:'#5a3a28',hair2:'#3b2418',hat:'ush',nose:'#ee7f66'},
 diver:{skin:'#ffc79a',skin2:'#e88f6b',shirt:'#33435f',shirt2:'#1d2840',stripe:null,over:'#33435f',over2:'#1b2438',plain:'zip',glove:'#ff8a2a',glove2:'#c9541a',boot:'#ff8a2a',boot2:'#a8401a',hair:'#d9531e',hair2:'#a23312',hat:'dive',nose:'#f59a78'},
 pj:{skin:'#ffc79a',skin2:'#e88f6b',shirt:'#4aa8e8',shirt2:'#2f7fc4',stripe:'#e8f6ff',over:'#4aa8e8',over2:'#2c6fb4',plain:'pj',glove:'#ffc79a',glove2:'#e88f6b',boot:'#ff7f9f',boot2:'#c94a74',hair:'#d9531e',hair2:'#a23312',hat:'none',nose:'#f59a78'},
 eng:{skin:'#f9c49c',skin2:'#dc8d6c',shirt:'#dfe6ee',shirt2:'#9aa8ba',stripe:null,over:'#dfe6ee',over2:'#8f9db2',plain:'suit',glove:'#4a5568',glove2:'#2c3444',boot:'#4a5568',boot2:'#272e3c',hair:'#5a3a24',hair2:'#38220f',hat:'bubble',nose:'#f0957a'},
 eng2:{skin:'#f9c49c',skin2:'#dc8d6c',shirt:'#fbfbf6',shirt2:'#c9cbd6',stripe:null,over:'#3f4a63',over2:'#262e42',plain:'tie',tie:'#d8392f',glove:'#f9c49c',glove2:'#dc8d6c',boot:'#3a2a26',boot2:'#1f1514',hair:'#5a3a24',hair2:'#38220f',hat:'none',nose:'#f0957a'},
 tech:{skin:'#c98a5e',skin2:'#9c5f3f',shirt:'#fbfbf6',shirt2:'#c9cbd6',stripe:null,over:'#5a5148',over2:'#38312b',plain:'tie',tie:'#2f6fd6',glove:'#c98a5e',glove2:'#9c5f3f',boot:'#3a2a26',boot2:'#1f1514',hair:'#2a1c18',hair2:'#150c0a',hat:'none',glasses:1,nose:'#b5744c'},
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
  const hip=[0+p.hx*.3,.63+p.hy],up=.62*(1-p.sq*.25),wd=1+p.sq*.3+p.puff*.75,fat=1+p.puff*.8;
  const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
  const bod=(x,y)=>{const r=rot(x*wd,y,-p.lean);return [hip[0]+r[0],hip[1]+r[1]];};
  const ik=(a,b,l1,l2,s)=>{let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-4;const m=l1+l2-.004;if(d>m){dx*=m/d;dy*=m/d;d=m;}
    const c=(l1*l1+d*d-l2*l2)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-c*c))*s;const e=[a[0]+dx*c/d-dy*h/d,a[1]+dy*c/d+dx*h/d];return [e,[a[0]+dx,a[1]+dy]];};
  const tube=(a,e,b,w,c1,c2)=>{w*=fat;const go=()=>{ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...e,...b);};
    go();ctx.strokeStyle=INK;ctx.lineWidth=w+W*2;ctx.stroke();go();ctx.strokeStyle=c2;ctx.lineWidth=w;ctx.stroke();
    ctx.save();ctx.translate(-w*.14,w*.1);go();ctx.strokeStyle=c1;ctx.lineWidth=w*.62;ctx.stroke();ctx.restore();};
  const leg=(sx,f,k)=>{const a=bod(sx,.02),r=ik(a,[f[0],f[1]+.12],.272,.272,k),b=r[1];tube(a,[2*r[0][0]-(a[0]+b[0])/2,2*r[0][1]-(a[1]+b[1])/2],b,.17,L.over,L.over2);
    const dir=Math.sign(f[0]||sx),an=f[2]||0;ctx.save();ctx.translate(...b);ctx.rotate(an);
    shape(()=>{ctx.moveTo(-.12,.08);ctx.lineTo(.12,.08);ctx.lineTo(.13+(dir>0?.12:0),-.05);ctx.quadraticCurveTo(.15+(dir>0?.14:0),-.13,.05,-.13);ctx.lineTo(-.07,-.13);ctx.quadraticCurveTo(-.15-(dir<0?.14:0),-.13,-.13-(dir<0?.12:0),-.05);ctx.closePath();},grd(0,.08,0,-.13,L.boot,L.boot2),
      {in:()=>{ctx.fillStyle='rgba(20,8,20,.45)';ctx.fillRect(-1,-.14,2,.045);}});ctx.restore();};
  const arm=(sx,h,e,side)=>{const a=bod(sx,up-.1),tg=[a[0]+(h[0]-side*.28),a[1]+h[1]],r=ik(a,tg,.33,.33,h[1]<-.05?-e:e),b=r[1];
    const mid=[2*r[0][0]-(a[0]+b[0])/2,2*r[0][1]-(a[1]+b[1])/2];tube(a,mid,b,.155,L.shirt,L.shirt2||(L.stripe?'#b92a30':L.over2));
    if(L.stripe){ctx.strokeStyle=L.stripe;ctx.lineWidth=.05;for(const q of [.22,.45,.68]){const hw=.066*fat;const x=(1-q)**2*a[0]+2*q*(1-q)*mid[0]+q*q*b[0],y=(1-q)**2*a[1]+2*q*(1-q)*mid[1]+q*q*b[1];
      let tx=2*(1-q)*(mid[0]-a[0])+2*q*(b[0]-mid[0]),ty=2*(1-q)*(mid[1]-a[1])+2*q*(b[1]-mid[1]);const n=Math.hypot(tx,ty)||1;ctx.beginPath();ctx.moveTo(x-ty/n*hw,y+tx/n*hw);ctx.lineTo(x+ty/n*hw,y-tx/n*hw);ctx.stroke();}}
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
    if(L.plain){ctx.fillStyle=grd(-.3,0,.3,0,L.over,L.over2);ctx.fillRect(-.6,-.3,1.2,L.plain==='tie'?.42:.3);ctx.strokeStyle=INK;ctx.lineWidth=.026;
      if(L.plain==='tie'){ctx.fillStyle='#3a2a26';ctx.fillRect(-.6,.1,1.2,.06);ctx.fillStyle=L.tie;ctx.beginPath();ctx.moveTo(-.05,up);ctx.lineTo(.05,up);ctx.lineTo(.075,.24);ctx.lineTo(0,.17);ctx.lineTo(-.075,.24);ctx.closePath();ctx.fill();ctx.stroke();}
      if(L.plain==='zip'){ctx.fillStyle='#ffb02e';for(const q of [-1,1]){ctx.beginPath();ctx.ellipse(q*.36,.3,.11,.4,0,0,7);ctx.fill();}ctx.beginPath();ctx.moveTo(0,up);ctx.lineTo(0,.12);ctx.strokeStyle='#cfd8e6';ctx.stroke();ctx.fillStyle='#ffb02e';ctx.fillRect(-.6,.06,1.2,.07);}
      if(L.plain==='pj'){ctx.fillStyle='#fff';for(const q of [.14,.28,.42]){ctx.beginPath();ctx.arc(0,q,.028,0,7);ctx.fill();ctx.stroke();}}
      if(L.plain==='suit'){ctx.strokeStyle='rgba(60,70,100,.45)';for(const q of [.06,.17,.28,.39,.5]){ctx.beginPath();ctx.moveTo(-.5,q);ctx.quadraticCurveTo(0,q-.05,.5,q);ctx.stroke();}ctx.fillStyle='#e2453a';ctx.beginPath();ctx.arc(-.12,.36,.05,0,7);ctx.fill();ctx.strokeStyle=INK;ctx.stroke();ctx.fillStyle='#2f6fd6';ctx.beginPath();ctx.arc(.12,.36,.05,0,7);ctx.fill();ctx.stroke();}
    }else{ctx.fillStyle=grd(-.3,0,.3,0,L.over,L.over2);ctx.beginPath();ctx.moveTo(-.5,-.2);ctx.lineTo(-.5,.2);ctx.lineTo(-.18,.25);ctx.lineTo(-.17,up-.17);ctx.lineTo(.17,up-.17);ctx.lineTo(.18,.25);ctx.lineTo(.5,.2);ctx.lineTo(.5,-.2);ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.03;ctx.stroke();
    ctx.strokeStyle=L.over2;ctx.lineWidth=.075;for(const s of [-1,1]){ctx.beginPath();ctx.moveTo(s*.14,up-.2);ctx.lineTo(s*.17,up+.05);ctx.stroke();}
    ctx.fillStyle='#ffd873';for(const s of [-1,1]){ctx.beginPath();ctx.arc(s*.13,up-.215,.03,0,7);ctx.fill();}
    ctx.strokeStyle='rgba(255,235,190,.75)';ctx.lineWidth=.014;ctx.setLineDash([.035,.025]);ctx.strokeRect(-.1,.16,.2,.15);ctx.setLineDash([]);}
    ctx.fillStyle=grd(-.1,0,.36,0,'rgba(40,10,50,0)','rgba(40,10,50,.38)');ctx.fillRect(-.6,-.3,1.2,1.4);}});
  ctx.restore();
  if(p.front){HL=armL();HR=armR();}
  // head
  const nk=bod(0,up);ctx.save();ctx.translate(nk[0]+p.hx*.25,nk[1]+.42+p.hdy);ctx.rotate(-p.lean*.6-p.tilt);if(p.puff)ctx.scale(1+p.puff*.38,1+p.puff*.16);
  const R=.5,w=p.wind;
  // hair behind
  const tuft=(x,y,an,l,wd2)=>shape(()=>{const a=an+Math.sin(t*22+x*9)*.12*w;const c=Math.cos(a),s=Math.sin(a);ctx.moveTo(x-s*wd2,y+c*wd2);ctx.quadraticCurveTo(x+c*l*.6-s*wd2,y+s*l*.6+c*wd2,x+c*l,y+s*l);ctx.quadraticCurveTo(x+c*l*.5+s*wd2,y+s*l*.5-c*wd2,x+s*wd2,y-c*wd2);},grd(0,.2,0,-.3,L.hair,L.hair2),{w:.04});
  if(L.hat!=='dive')for(const s of [-1,1])for(let i=0;i<(L.plain==='tie'||L.hat==='bubble'?2:4);i++){const y=.14-i*.11;tuft(s*.46,y,(s>0?lerp(-.35-i*.12,1.15,w):Math.PI-lerp(-.35-i*.12,1.15,w)),.2+.1*w,.09);}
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
  if(p.frost>0){ctx.save();ctx.beginPath();H();ctx.clip();ctx.globalAlpha=p.frost*.6;ctx.fillStyle='#9fe0ff';ctx.fillRect(-1,-1,2,2);ctx.restore();}
  if(L.glasses){for(const s of [-1,1]){ctx.beginPath();ctx.roundRect(s*.17-.14,-.1,.28,.25,.05);ctx.fillStyle='rgba(190,230,255,.22)';ctx.fill();ctx.strokeStyle='#1c1420';ctx.lineWidth=.04;ctx.stroke();}ctx.beginPath();ctx.moveTo(-.03,.05);ctx.lineTo(.03,.05);ctx.stroke();}
  // hat (p.hat = lift)
  ctx.save();ctx.translate(0,p.hat);ctx.rotate(p.hat*.5);
  if(L.hat==='hard'){shape(()=>{ctx.moveTo(-.5,.27);ctx.bezierCurveTo(-.5,.62,-.28,.78,0,.78);ctx.bezierCurveTo(.28,.78,.5,.62,.5,.27);ctx.closePath();},grd(-.4,.7,.45,.3,'#ffe45c','#f2a20f'),{w:.056,in:()=>{ctx.fillStyle='rgba(255,255,255,.65)';ctx.beginPath();ctx.ellipse(-.25,.59,.13,.05,.65,0,7);ctx.fill();}});
    shape(()=>ctx.roundRect(-.07,.4,.14,.4,.06),grd(-.1,0,.1,0,'#ffe45c','#e88f10'),{w:.04});
    shape(()=>{ctx.moveTo(-.6,.27);ctx.quadraticCurveTo(0,.42,.6,.27);ctx.quadraticCurveTo(.63,.2,.56,.2);ctx.quadraticCurveTo(0,.33,-.56,.2);ctx.quadraticCurveTo(-.63,.2,-.6,.27);},grd(-.5,0,.6,0,'#ffd93f','#e08a0c'),{w:.045});
    shape(ell(0,.47,.115,.115),'#5b5668',{w:.04});shape(ell(0,.47,.08,.08),'#fffbe0',{w:.02});}
  else if(L.hat==='none'||L.hat==='bubble'){const neat=L.plain==='tie'||L.hat==='bubble';
    shape(()=>{ctx.moveTo(-.5,.16);ctx.bezierCurveTo(-.56,.5,-.36,.66,-.1,.62);if(neat){ctx.bezierCurveTo(.3,.7,.56,.5,.5,.16);ctx.quadraticCurveTo(.36,.3,.2,.33);ctx.quadraticCurveTo(-.2,.3,-.36,.36);}else{const q=.1*Math.sin(t*9)*w;ctx.quadraticCurveTo(-.12,.86+q,-.02+q,.9);ctx.quadraticCurveTo(.02,.72,.1,.64);ctx.quadraticCurveTo(.2,.78+q,.32,.76);ctx.quadraticCurveTo(.3,.62,.36,.55);ctx.bezierCurveTo(.5,.46,.53,.3,.5,.16);ctx.quadraticCurveTo(.4,.36,.26,.27);ctx.quadraticCurveTo(.16,.4,.02,.27);ctx.quadraticCurveTo(-.1,.4,-.24,.27);}ctx.quadraticCurveTo(-.42,.34,-.5,.16);},grd(0,.8,0,.2,L.hair,L.hair2),{w:.05});}
  else if(L.hat==='dive'){shape(()=>{ctx.moveTo(-.55,-.12);ctx.bezierCurveTo(-.6,.5,-.34,.66,0,.66);ctx.bezierCurveTo(.34,.66,.6,.5,.55,-.12);ctx.quadraticCurveTo(.47,-.1,.43,0);ctx.bezierCurveTo(.44,.3,.3,.34,0,.34);ctx.bezierCurveTo(-.3,.34,-.44,.3,-.43,0);ctx.quadraticCurveTo(-.47,-.1,-.55,-.12);},grd(-.4,.6,.4,-.1,'#42557a','#1b2438'),{in:()=>{ctx.fillStyle='#ffb02e';ctx.fillRect(-.06,.3,.12,.5);ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.ellipse(-.3,.48,.12,.04,.7,0,7);ctx.fill();}});}
  else if(L.hat){const c=L.hat==='ush'?['#8a6a52','#5d4234']:['#6c6f86','#444759'];
    for(const s of [-1,1])shape(()=>ctx.roundRect(s*.5-.11,-.24,.22,.55,.1),grd(0,.3,0,-.24,...c),{w:.045});
    shape(()=>{ctx.moveTo(-.48,.3);ctx.bezierCurveTo(-.5,.75,.5,.75,.48,.3);ctx.closePath();},grd(0,.7,0,.3,...c));
    shape(()=>{ctx.moveTo(-.55,.26);for(let i=0;i<=8;i++)ctx.quadraticCurveTo(-.55+i*.1375-.07,.6,-.55+i*.1375,.52);ctx.lineTo(.55,.26);ctx.quadraticCurveTo(0,.2,-.55,.26);},grd(0,.6,0,.2,c[0],c[1]));
    shape(()=>{const r=.09;for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.45:r;ctx.lineTo(Math.cos(a)*q,.4+Math.sin(a)*q);}ctx.closePath();},'#ff4b3a',{w:.025});}
  ctx.restore();
  if(p.band){shape(()=>{ctx.moveTo(-.53,.2);ctx.quadraticCurveTo(0,.32,.53,.2);ctx.lineTo(.5,.36);ctx.quadraticCurveTo(0,.48,-.5,.36);ctx.closePath();},'#fff8ea',{w:.036});ctx.save();ctx.translate(.31,-.17);ctx.rotate(.5);shape(()=>ctx.roundRect(-.1,-.035,.2,.07,.03),'#f6c9a0',{w:.026});ctx.restore();ctx.fillStyle='rgba(120,60,170,.4)';ctx.beginPath();ctx.ellipse(-.3,-.2,.09,.07,.3,0,7);ctx.fill();}
  for(const [s,x,y] of brows){ctx.save();ctx.translate(x,y+.165*Math.max(.8,p.eye)+p.by*.07+(s*p.bs)*.05);ctx.rotate(s*p.ba*.5);ctx.beginPath();ctx.moveTo(-.1,-.01);ctx.quadraticCurveTo(0,.045,.1,-.01);ctx.strokeStyle=INK;ctx.lineWidth=.095;ctx.stroke();ctx.strokeStyle=L.hair;ctx.lineWidth=.045;ctx.stroke();ctx.restore();}
  if(L.hat==='dive'&&!p.nomask){ctx.beginPath();ctx.roundRect(-.41,-.2,.82,.5,.17);ctx.fillStyle='rgba(150,225,255,.2)';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.105;ctx.stroke();ctx.strokeStyle='#ffc22e';ctx.lineWidth=.055;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(-.33,.12);ctx.lineTo(-.24,.22);ctx.moveTo(-.33,.02);ctx.lineTo(-.15,.22);ctx.stroke();}
  if(L.hat==='bubble'&&!p.nohelm){const y=.06;ctx.beginPath();ctx.arc(0,y,.76,0,7);ctx.fillStyle='rgba(170,225,255,.16)';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=.09;ctx.stroke();ctx.strokeStyle='#cfe9f7';ctx.lineWidth=.045;ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=.05;ctx.beginPath();ctx.arc(0,y,.62,2.2,2.9);ctx.stroke();ctx.beginPath();ctx.arc(0,y,.62,3.05,3.15);ctx.stroke();shape(()=>ctx.roundRect(-.42,-.72,.84,.13,.06),grd(-.4,0,.4,0,'#f4f7fb','#8795aa'),{w:.045});}
  ctx.restore();
  if(p.prop==='bag'){ctx.save();ctx.translate(HR[0],HR[1]);ctx.rotate(.1*Math.sin(t*3));shape(()=>{ctx.moveTo(-.05,0);ctx.bezierCurveTo(-.5,-.3,-.42,-.95,0,-.95);ctx.bezierCurveTo(.42,-.95,.5,-.3,.05,0);ctx.closePath();},'rgba(120,205,170,.55)',{w:.045,in:()=>{for(const [x,y,a] of [[-.14,-.62,.5],[.15,-.55,-.7],[0,-.78,1.6]]){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle='#e8402e';ctx.strokeStyle=INK;ctx.lineWidth=.03;ctx.beginPath();ctx.ellipse(0,0,.07,.17,0,0,7);ctx.fill();ctx.stroke();for(const q of [-1,1]){ctx.beginPath();ctx.ellipse(q*.11,.18,.06,.1,q*-.4,0,7);ctx.fill();ctx.stroke();}ctx.restore();}
      ctx.strokeStyle='rgba(20,70,70,.55)';ctx.lineWidth=.018;for(let i=-9;i<10;i++){ctx.beginPath();ctx.moveTo(i*.1-.5,0);ctx.lineTo(i*.1+.5,-1);ctx.moveTo(i*.1+.5,0);ctx.lineTo(i*.1-.5,-1);ctx.stroke();}}});shape(ell(0,0,.11,.1),L.glove,{w:.04});ctx.restore();}
  if(p.prop==='torch'){ctx.save();ctx.translate(HR[0],HR[1]);ctx.rotate(p.aim||.4);shape(()=>ctx.roundRect(-.1,-.06,.34,.12,.03),'#ffc22e',{w:.04});shape(()=>{ctx.moveTo(.22,-.07);ctx.lineTo(.36,-.13);ctx.lineTo(.36,.13);ctx.lineTo(.22,.07);ctx.closePath();},'#ffde6a',{w:.04});shape(ell(.37,0,.035,.12),'#fffde0',{w:.03});shape(ell(0,0,.1,.095),L.glove,{w:.04});ctx.restore();}
  if(p.prop==='sandwich'){ctx.save();ctx.translate((HL[0]+HR[0])/2,(HL[1]+HR[1])/2+.05);ctx.rotate(.05*Math.sin(t*5));const g=(y,h,c,w2=.34)=>shape(()=>ctx.roundRect(-w2,y,w2*2,h,.05),c,{w:.036});g(-.14,.1,'#e8b46a');g(-.06,.05,'#6cc04a',.38);g(-.02,.06,'#ff7f73',.35);g(.03,.05,'#ffd23d',.37);shape(()=>{ctx.moveTo(-.34,.07);ctx.quadraticCurveTo(-.34,.24,0,.24);ctx.quadraticCurveTo(.34,.24,.34,.07);ctx.closePath();},'#f2c27c',{w:.04});for(const q of [-1,1])shape(ell(q*.36,-.02,.1,.11),L.glove,{w:.04});ctx.restore();}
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
