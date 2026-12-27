// Penuai Ungu: karakter premium (mode admin)
import * as T from 'three';

export function buildReaper(){
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(c,r=.7,m=0,e=0,ei=1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei,side:T.DoubleSide});
const skin=mat(0xe8c3bd,.55),black=mat(0x17141f,.65),leather=mat(0x100e15,.35,.25),purple=mat(0x5a16b8,.55,0,0x2a0666),neon=mat(0x9b4dff,.3,0,0x8a2cff,1.6),steel=mat(0x8d87a0,.25,.9),hairM=mat(0x1c1230,.4,.2);
function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o}
const lathe=(p,pts,m,sz=.68)=>{const o=add(p,new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),32),m);o.scale.z=sz;return o};
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(p,new T.SphereGeometry(r,24,16),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const ring=(p,r,t,m,y,sz=.68)=>{const o=add(p,new T.TorusGeometry(r,t,8,40),m,0,y,0);o.rotation.x=Math.PI/2;o.scale.y=sz;return o};
const tube=(p,pts,r,m,taper=true)=>{const c=new T.CatmullRomCurve3(pts.map(a=>V(...a))),g=new T.TubeGeometry(c,24,r,8);
 if(taper){const a=g.attributes.position;for(let i=0;i<a.count;i++){const u=Math.floor(i/9)/24,q=c.getPointAt(u),k=1-u*.92;a.setXYZ(i,q.x+(a.getX(i)-q.x)*k,q.y+(a.getY(i)-q.y)*k,q.z+(a.getZ(i)-q.z)*k)}g.computeVertexNormals()}return add(p,g,m)};

const body=new T.Group();body.name='reaper';
// badan
lathe(body,[[0,.9],[.155,.93],[.108,1.08],[.13,1.22],[.15,1.36],[.12,1.43],[.04,1.47],[.036,1.55]],skin);
lathe(body,[[.129,1.2],[.14,1.24],[.166,1.31],[.163,1.37],[.14,1.405]],black,.78);
ring(body,.132,.012,leather,1.205,.78);
lathe(body,[[.06,.85],[.162,.91],[.158,.96],[.132,1.02]],black,.74);
ring(body,.14,.018,leather,1.005,.74);box(body,.05,.038,.015,steel,0,1.005,.112);
ring(body,.04,.01,leather,1.49,1);
const gem=add(body,new T.OctahedronGeometry(.022),neon,0,1.43,.115);gem.scale.z=.5;
// kaki (paha + betis)
[-1,1].forEach(s=>{const g=new T.Group();g.position.set(s*.078,.93,0);body.add(g);g.name=s<0?'legR':'legL';
 const sh=new T.Group();sh.position.y=-.45;g.add(sh);sh.name=s<0?'shinR':'shinL';
 lathe(g,[[.043,-.46],[.052,-.38],[.074,-.14],[.078,0],[0,.04]],skin,1);lathe(g,[[.08,-.11],[.082,0],[0,.05]],black,1);
 lathe(sh,[[.033,-.21],[.056,-.12],[.043,.01],[0,.03]],skin,1);lathe(sh,[[.05,-.44],[.055,-.37],[.048,-.25],[.056,-.19]],leather,1);
 ball(sh,.062,leather,0,-.42,.035,1,.65,1.65);box(sh,.125,.045,.21,black,0,-.458,.035);
 [-.23,-.32].forEach(y=>{ring(sh,.056,.01,black,y,1);box(sh,.025,.02,.012,steel,0,y,.063)});
 if(s<0)ring(g,.077,.012,leather,-.19,1);g.rotation.z=s*.02});
// tangan (lengan atas + bawah)
[-1,1].forEach(s=>{const g=new T.Group();g.position.set(s*.185,1.39,0);body.add(g);g.name=s<0?'armR':'armL';
 const f=new T.Group();f.position.y=-.24;g.add(f);f.name=s<0?'foreArmR':'foreArmL';
 lathe(g,[[.066,-.25],[.064,-.05],[.045,.03],[0,.045]],black,1);
 lathe(f,[[.04,-.23],[.085,-.17],[.09,-.06],[.066,.015]],black,1);ring(f,.047,.016,leather,-.23,1);ring(g,.066,.008,neon,-.18,1);
 ball(f,.033,skin,0,-.29,0,.8,1.3,.55);for(let i=0;i<4;i++)tube(f,[[-.018+i*.012,-.31,0],[-.022+i*.015,-.37,.012]],.007,skin,false);
 g.rotation.z=s*.24});
// kepala
const head=new T.Group();head.position.y=1.62;body.add(head);
// wajah dilukis di canvas
const paint=glowOnly=>{const c=document.createElement('canvas');c.width=512;c.height=614;const x=c.getContext('2d');
 x.fillStyle=glowOnly?'#000':'#eccac4';x.fillRect(0,0,512,614);x.lineCap='round';
 const path=(d,fill,stroke,w)=>{const q=new Path2D(d);if(fill){x.fillStyle=fill;x.fill(q)}if(stroke){x.strokeStyle=stroke;x.lineWidth=w;x.stroke(q)}};
 for(const s of[1,-1]){x.save();x.translate(256+s*88,312);x.scale(s,1);
  const eye=new Path2D('M-44 8 Q-8 -24 48 -18 Q28 16 -6 18 Q-30 18 -44 8Z');
  if(!glowOnly){const sh=x.createRadialGradient(4,-14,4,4,-14,66);sh.addColorStop(0,'rgba(120,50,130,.45)');sh.addColorStop(1,'rgba(120,50,130,0)');x.fillStyle=sh;x.fillRect(-70,-80,150,130);x.fillStyle='#f3eefa';x.fill(eye)}
  x.save();x.clip(eye);const g=x.createLinearGradient(0,-20,0,20);g.addColorStop(0,'#22053f');g.addColorStop(.55,'#8a2cff');g.addColorStop(1,'#e3b8ff');
  x.fillStyle=g;x.beginPath();x.arc(0,-3,21,0,7);x.fill();x.fillStyle='#0b0214';x.beginPath();x.ellipse(0,-3,5,10,0,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(8,-4,4,0,7);x.fill();x.restore();
  if(!glowOnly){path('M-47 9 Q-10 -30 50 -23 L62 -32 L52 -13 Q10 -20 -40 6Z','#170a22');path('M-4 20 Q22 19 40 2',null,'#5a2f4e',3);path('M-38 -20 Q0 -36 40 -34',null,'rgba(150,90,100,.5)',2);path('M-52 -34 Q-6 -46 58 -66 Q4 -58 -50 -41Z','#21102e')}
  x.restore()}
 if(!glowOnly){path('M262 345 L268 388 L254 392',null,'rgba(160,95,100,.55)',3);path('M226 444 Q242 438 256 442 Q270 438 286 444 Q270 448 256 447 Q242 448 226 444Z','#8d3f63');path('M234 450 Q256 462 278 450 Q256 454 234 450Z','#b86f86')}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const hg=new T.SphereGeometry(1,64,48),hp=hg.attributes.position,hu=hg.attributes.uv;
for(let i=0;i<hp.count;i++){const nx=hp.getX(i),ny=hp.getY(i),nz=hp.getZ(i),d=Math.max(0,-ny),px=nx*.092*(1-.55*d*d*d),py=ny*.114,pz=nz*.095+(nz>0?d*d*.008:0);hp.setXYZ(i,px,py,pz);
 nz>0?hu.setXY(i,(px+.1)/.2,(py+.12)/.24):hu.setXY(i,.02,.5)}
hg.computeVertexNormals();
add(head,hg,new T.MeshStandardMaterial({map:paint(false),roughness:.65,emissive:0xffffff,emissiveMap:paint(true),emissiveIntensity:.55}));
// helai rambut pipih
function lock(pts,w){const c=new T.CatmullRomCurve3(pts.map(a=>V(...a))),g=new T.PlaneGeometry(1,1,2,24),a=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<a.count;i++){const u=uv.getX(i)-.5,v=1-uv.getY(i),q=c.getPoint(v),k=w*(1-v**2.2);a.setXYZ(i,q.x+u*k,q.y,q.z+(.25-u*u)*k*.4)}g.computeVertexNormals();add(head,g,hairM)}
add(head,new T.SphereGeometry(.108,32,16,0,Math.PI*2,0,1.05),hairM,0,.012,-.008).rotation.x=-.25;
[-1,1].forEach(s=>{for(let i=0;i<5;i++){const k=i*.014;
 tube(head,[[s*.01,.11,.04-k],[s*(.085+k*.2),.05,.072-k*2],[s*(.095+k),-.09,.06-k*2],[s*(.12+k*.4),-.2,.085-k],[s*(.08+k),-.33,.12-k]],.022,hairM)}
 lock([[s*.02,.12,.07],[s*.082,.055,.09],[s*.084,-.04,.085],[s*.07,-.14,.09]],.038)});
// poni: menutupi mata kiri karakter
[[.02,.1,-.045,.052],[.045,.075,-.062,.045],[.065,.09,-.015,.038],[.012,.045,-.03,.03]].forEach(([mx,ex,ey,w])=>lock([[-.018,.122,.062],[mx*.6,.077,.108],[mx+.012,.022,.112],[ex,ey,.104]],w));
[[-.035,-.075,.012,.032],[-.055,-.092,-.045,.028],[-.008,-.012,-.012,.014]].forEach(([mx,ex,ey,w])=>lock([[-.012,.122,.062],[mx,.082,.106],[(mx+ex)/2,.045,.108],[ex,ey,.096]],w));
ball(head,.105,hairM,0,-.05,-.05,1,1.4,.7);
// tudung
const hood=new T.Group();head.add(hood);
[[.158,black],[.151,purple]].forEach(([r,m])=>{const g=new T.SphereGeometry(r,40,28,Math.PI/2+.85,Math.PI*2-1.7,0,2.25),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const k=Math.max(0,a.getY(i)/r-.45)/.55;a.setY(i,a.getY(i)*(1+k*k*.45));a.setZ(i,a.getZ(i)+k*k*.055)}g.computeVertexNormals();add(hood,g,m,0,.015,-.012)});
add(hood,new T.OctahedronGeometry(.018),neon,0,.175,.1).scale.set(1.4,.8,.4);
// mantel
function surf(fn,nu,nv,m){const g=new T.PlaneGeometry(1,1,nu,nv),a=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXYZ(i,...fn(uv.getX(i),1-uv.getY(i)));g.computeVertexNormals();return add(body,g,m)}
const coatP=(u,v,o)=>{const gap=.8+.25*v,ph=gap+u*(Math.PI*2-2*gap),r=.195+.34*v*v+.04*v+Math.sin(u*38)*.022*v+o,hem=.2-.14*Math.abs(Math.cos(u*Math.PI*3))**6;
 return [Math.sin(ph)*r,1.43-v*(1.43-hem),Math.cos(ph)*r*(.66+.14*v)-.015]};
const coats=[surf((u,v)=>coatP(u,v,.006),64,30,black),surf((u,v)=>coatP(u,v,0),64,30,purple)];
coats[0].material=black.clone();coats[0].material.side=T.DoubleSide;
const trim=[0,1].map(u=>tube(body,Array.from({length:9},(_,i)=>coatP(u,i/8,.012)),.011,neon,false));
// rune di mantel
[[.2,.83],[.8,.83],[.12,.66],[.88,.66],[.5,.55]].forEach(([u,v])=>{const p=V(...coatP(u,v,.022)),g=new T.Group();g.position.copy(p);g.lookAt(p.x*2,p.y,p.z*2);body.add(g);
 add(g,new T.TorusGeometry(.038,.007,6,24,5),neon);add(g,new T.OctahedronGeometry(.014),neon)});
// sabit
const scythe=new T.Group();
add(scythe,new T.CylinderGeometry(.017,.021,1.75,12),leather,0,.07,0);
[-.8,-.1,.1,.8].forEach(y=>ring(scythe,.022,.007,steel,y,1));
add(scythe,new T.OctahedronGeometry(.05),neon,0,-.85,0);ball(scythe,.055,steel,0,.95,0);ball(scythe,.028,neon,0,.95,.045);
const sh=new T.Shape();sh.moveTo(0,1.01);sh.quadraticCurveTo(-.55,1.17,-.82,.48);sh.quadraticCurveTo(-.44,.92,0,.87);
add(scythe,new T.ExtrudeGeometry(sh,{depth:.012,bevelThickness:.008,bevelSize:.008,curveSegments:32}),mat(0x30263f,.2,.85),0,0,-.006);
tube(scythe,[[-.03,.875,0],[-.3,.89,0],[-.6,.76,0],[-.82,.48,0]],.011,neon,false);
const spike=add(scythe,new T.ConeGeometry(.035,.22,8),steel,.13,.95,0);spike.rotation.z=-Math.PI/2;
const dot=document.createElement('canvas');dot.width=dot.height=64;const x=dot.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#b36bff');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(0,0,64,64);
const tex=new T.CanvasTexture(dot);
const halo=(p,s,o)=>{const h=new T.Sprite(new T.SpriteMaterial({map:tex,opacity:o,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));h.scale.setScalar(s);p.add(h);return h};
halo(scythe,.3,.7).position.set(0,.95,.06);halo(body,.06,.5).position.set(0,1.43,.14);
// rig: nama tulang sama dengan avatar basic supaya animasi jalan/lari/lompat ikut bekerja
const get=n=>body.getObjectByName(n),legs=['legL','legR'].map(get),arms=['armL','armR'].map(get);
const headG=body.children.find(o=>o.position.y===1.62);
const hips=new T.Group();hips.name='hips';hips.position.y=.93;body.add(hips);
const spine=new T.Group();spine.name='spine';spine.position.y=.07;hips.add(spine);
body.updateMatrixWorld(true);
[...body.children].forEach(o=>{if(o!==hips)(legs.includes(o)?hips:spine).attach(o)});
headG.name='head';
const foreR=get('foreArmR');body.add(scythe);
const glow=new T.MeshBasicMaterial({color:0x8a2cff,transparent:true,opacity:.7,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false});
const rune=add(body,new T.RingGeometry(.5,.53,48,1),glow,0,.03,0);rune.rotation.x=-Math.PI/2;rune.castShadow=false;
const slash=add(body,new T.RingGeometry(.65,1.05,48,1,0,3.6),glow.clone(),0,1.05,0);slash.rotation.x=-Math.PI/2;slash.visible=false;
let mode=0,atk=-9,now=0;const hand=V();
// aura: lidah api + kabut ungu
const aura=Array.from({length:56},(_,i)=>{const fog=i>=40,s=new T.Sprite(new T.SpriteMaterial({map:tex,color:fog?0x6a22cc:0xc77dff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 body.add(s);return {s,fog,a:Math.random()*6.283,r:fog?.25+Math.random()*.55:.48+Math.random()*.2,p:Math.random(),v:fog?.12+Math.random()*.1:.5+Math.random()*.5}});
const flame=t=>aura.forEach(q=>{const l=(q.p+t*q.v)%1,a=q.a+t*(q.fog?.4:.9),r=q.r*(q.fog?1+l*.3:1-l*.35);
 q.s.position.set(Math.cos(a)*r,q.fog?.08+l*.22:.05+l*1.7,Math.sin(a)*r);
 q.fog?q.s.scale.set(.55,.28,1):q.s.scale.set(.3*(1-l*.7),.65*(1-l*.6),1);
 q.s.material.opacity=Math.sin(l*Math.PI)*(q.fog?.45:.85)});
body.userData.setScythe=m=>{mode=m;scythe.visible=m<2};
body.userData.attack=()=>{body.userData.setScythe(0);atk=now};
// pose serangan: [x,y,z]; A = ancang-ancang (kanan), B = tebasan (kiri)
const joints={hips,spine,head:headG,armR:get('armR'),armL:get('armL'),foreR,foreL:get('foreArmL'),legR:legs[1],legL:legs[0],shinR:get('shinR'),shinL:get('shinL')};
const A={hips:[0,-.25,0],spine:[-.12,-.6,-.08],head:[0,.55,0],armR:[-1.9,0,-.85],foreR:[-1,0,0],armL:[-.9,0,.35],foreL:[-.7,0,0],legL:[-.35,0,.08],shinL:[.4,0,0],legR:[.25,0,-.1],shinR:[.3,0,0]};
const B={hips:[0,.3,0],spine:[.35,.65,.1],head:[-.15,-.55,0],armR:[-.9,0,.55],foreR:[-.2,0,0],armL:[.45,0,.8],foreL:[-.3,0,0],legL:[-.5,0,.05],shinL:[.55,0,0],legR:[.4,0,-.05],shinR:[.2,0,0]};
const LEG=/^(leg|shin)/,ss=x=>x*x*(3-2*x),mix=(a,b,w)=>a+(b-a)*w;
const grip=new T.Quaternion().setFromEuler(new T.Euler(2.04,0,0)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.PI));
const rest=new T.Quaternion().setFromEuler(new T.Euler(0,0,.07)),qb=new T.Quaternion(),qh=new T.Quaternion();
const baseZ={armR:-.24,armL:.24,legR:-.02,legL:.02};
body.userData.tick=(t,state)=>{now=t;flame(t);const k=(t-atk)/.65,on=k>=0&&k<1;
 // kembalikan sumbu yang tidak diatur animasi jalan
 for(const n in baseZ){joints[n].rotation.y=0;joints[n].rotation.z=baseZ[n]}
 for(const n of ['foreR','foreL','shinR','shinL'])joints[n].rotation.y=joints[n].rotation.z=0;
 spine.rotation.z=0;
 if(mode===0&&!on)joints.armR.rotation.x-=.25;
 let w=0,swing=0;
 if(on){swing=ss(Math.min(1,Math.max(0,(k-.28)/.27)));w=k<.28?ss(k/.28):k<.68?1:1-ss((k-.68)/.32);
  const moving=state==='walk'||state==='run';
  for(const n in A){if(moving&&LEG.test(n))continue;const r=joints[n].rotation;
   ['x','y','z'].forEach((c,i)=>r[c]=mix(r[c],mix(A[n][i],B[n][i],swing),w))}
  if(!moving)hips.position.y-=.05*w}
 if(mode===0){body.updateWorldMatrix(true,true);
  foreR.localToWorld(hand.set(0,-.3,.02));body.worldToLocal(hand);scythe.position.copy(hand);
  // sabit mengikuti orientasi tangan
  body.getWorldQuaternion(qb).invert();foreR.getWorldQuaternion(qh).premultiply(qb).multiply(grip);
  scythe.quaternion.copy(rest).slerp(qh,w)}
 else if(mode===1){scythe.position.set(.12,1.02,-.34);scythe.rotation.set(0,0,-.65)}
 const s=on&&k>.28&&k<.7;slash.visible=s;slash.material.opacity=s?(1-(k-.28)/.42)*.9:0;slash.rotation.z=-2.8+swing*4;rune.scale.setScalar(1+Math.sin(t*3)*.05)};
return body;
}
