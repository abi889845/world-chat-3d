// Sekar Bara: karakter api (mode admin)
import * as T from 'three';

export function buildSekar(){
const mat=(c,r=.7,m=0,e=0,i=1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:i,side:T.DoubleSide});
const skin=mat(0xf0c4ad,.6),black=mat(0x191417,.6),hair=mat(0x1a1116,.3,.3),red=mat(0xa40f18,.6,0,0x2a0000),gold=mat(0xd4a24e,.3,.8),lava=mat(0xff6a10,.4,0,0xff3000,1.6),bone=mat(0x2a1512,.5,.2,0x661000,1);
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const grp=(p,n,x,y,z)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g};
const lathe=(p,pts,m,a,b,sz=.7)=>{const o=add(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),32,a,b),m);o.scale.z=sz;return o};
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(p,new T.SphereGeometry(r,20,14),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cone=(p,r,h,m,x,y,z,n=8)=>add(p,new T.ConeGeometry(r,h,n),m,x,y,z);
const cyl=(p,a,b,h,m,y)=>add(p,new T.CylinderGeometry(a,b,h,16),m,0,y,0);
// motif batik kawung
const bc=document.createElement('canvas');bc.width=bc.height=128;const k=bc.getContext('2d');
k.fillStyle='#8e0c15';k.fillRect(0,0,128,128);k.strokeStyle='#e0b060';k.lineWidth=3;
for(const [x,y] of [[0,0],[128,0],[64,64],[0,128],[128,128]])for(let i=0;i<4;i++){const a=.785+i*1.571;k.beginPath();k.ellipse(x+Math.cos(a)*30,y+Math.sin(a)*30,27,13,a,0,6.283);k.stroke();k.beginPath();k.arc(x+Math.cos(a)*30,y+Math.sin(a)*30,4,0,6.283);k.stroke()}
const tx=new T.CanvasTexture(bc);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(6,3);tx.colorSpace=T.SRGBColorSpace;
const batik=new T.MeshStandardMaterial({map:tx,roughness:.65,side:T.DoubleSide});
const body=new T.Group(),J={},she=grp(body,'she',0,0,0);
// badan
lathe(she,[[0,.9],[.16,.95],[.11,1.1],[.13,1.22],[.15,1.33],[.13,1.41],[.04,1.47],[.038,1.55]],skin,0,6.283);
lathe(she,[[.128,1.21],[.152,1.29],[.158,1.34],[.135,1.415],[.05,1.47]],black,0,6.283,.75);
lathe(she,[[.1,.88],[.166,.94],[.136,1.04]],black,0,6.283,.75);
ball(she,.028,gold,0,1.02,.115,1,1,.5);cone(she,.028,.13,red,0,1.2,.125);
// jubah terbuka di depan, di bawah bahu
const robe=lathe(she,[[.56,.08],[.4,.35],[.27,.7],[.2,1.05],[.2,1.28]],batik,.95,4.38,.8);
const hem=lathe(she,[[.575,.08],[.545,.13]],gold,.95,4.38,.8);
// kepala
const head=J.head=grp(she,'head',0,1.63,0);
ball(head,.12,skin,0,0,0,.95,1.05,.95);
[-1,1].forEach(s=>{ball(head,.02,lava,s*.043,0,.11,1.2,.65,.5);box(head,.055,.009,.01,hair,s*.045,.035,.115).rotation.z=s*.25;cone(head,.018,.09,red,s*.115,-.08,0)});
box(head,.028,.006,.006,red,0,-.055,.11);
add(head,new T.SphereGeometry(.132,32,20,0,6.283,0,1.22),hair,0,.012,-.008).rotation.x=-.28;
ball(head,.126,hair,0,-.005,-.032,1.02,1.04,.9);
// helaian halus: tabung pipih yang meruncing
const lock=(p,pts,r,flat=.4)=>{const c=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),g=new T.TubeGeometry(c,32,r,8),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=Math.floor(i/9)/32,q=c.getPointAt(u),k=Math.min(1,.45+u*3)*(1-Math.pow(u,2.2)*.96);
  a.setXYZ(i,q.x+(a.getX(i)-q.x)*k,q.y+(a.getY(i)-q.y)*k,q.z+(a.getZ(i)-q.z)*k*flat)}
 g.computeVertexNormals();return add(p,g,hair)};
// poni menyilang
[[[.02,.13,.06],[-.04,.08,.135],[-.085,.01,.13],[-.12,-.08,.09],.036],[[.02,.135,.06],[-.005,.075,.142],[-.015,.015,.14],[.012,-.045,.128],.021],
 [[.01,.13,.06],[.05,.085,.138],[.055,.025,.136],[.035,-.015,.128],.022],[[.03,.13,.05],[.09,.075,.115],[.11,0,.105],[.125,-.09,.085],.034]].forEach(([a,b,c,d,r])=>lock(head,[a,b,c,d],r,.3));
// untaian depan bahu
[-1,1].forEach(s=>{lock(head,[[s*.085,.09,.02],[s*.13,-.04,.07],[s*.12,-.2,.12],[s*.15,-.36,.17],[s*.12,-.55,.16]],.032);
 lock(head,[[s*.1,.07,-.02],[s*.145,-.1,.02],[s*.19,-.28,.08],[s*.17,-.46,.1],[s*.25,-.68,.06]],.024)});
// rambut belakang panjang bergelombang
const locks=[];for(let i=0;i<21;i++){const u=i/10-1,m=1-Math.abs(u),s=Math.sin(i*2.4),g=grp(head,'',0,0,0);
 lock(g,[[u*.085,.11,-.07-m*.04],[u*.15,-.07,-.13-m*.03],[u*.21,-.34,-.19-m*.02],[u*.27+s*.05,-.62,-.23-(i%3)*.025],[u*.36-s*.03,-.86-m*.12,-.27],[u*.46+s*.07,-1.02-m*.18+(i%2)*.09,-.25-(i%3)*.03]],.048,.45);
 g.userData.z=0;locks.push(g)}
// hiasan rambut
for(let i=0;i<6;i++){const c=cone(head,.016,.1,i%2?gold:red,.115,.085,.06,4);c.rotation.z=-.2-i*.55;c.scale.z=.35}
ball(head,.022,lava,.115,.08,.075);
// lengan dan kaki
[-1,1].forEach(s=>{const n=s<0?'R':'L';
 const arm=J['arm'+n]=grp(she,'arm'+n,s*.19,1.39,0);arm.rotation.z=s*.25;
 ball(arm,.048,skin,0,0,0);cyl(arm,.042,.033,.28,skin,-.14);
 const fore=J['fore'+n]=grp(arm,'foreArm'+n,0,-.28,0);
 cyl(fore,.033,.027,.24,black,-.12);ball(fore,.035,black,0,-.27,0);
 lathe(fore,[[.13,-.2],[.075,-.05],[.06,.12]],batik,0,6.283,1);
 const leg=J['leg'+n]=grp(she,'leg'+n,s*.08,.92,0);cyl(leg,.08,.052,.45,skin,-.22);cyl(leg,.087,.08,.17,black,-.07);
 const shin=J['shin'+n]=grp(leg,'shin'+n,0,-.45,0);cyl(shin,.05,.036,.4,skin,-.19);cyl(shin,.056,.045,.27,black,-.3);
 cyl(shin,.06,.06,.022,gold,-.17);box(shin,.095,.08,.19,black,0,-.43,.035)});
she.scale.setScalar(.95);
// tombak
const spear=grp(body,'spear',-.39,.95,.08);
cyl(spear,.014,.014,1.75,black,0);[-.7,-.2,.3,.82].forEach(y=>cyl(spear,.022,.022,.035,gold,y));
const tip=cone(spear,.065,.42,lava,0,1.1,0,4);tip.scale.z=.35;box(spear,.22,.035,.035,gold,0,.89,0);
[-1,1].forEach(s=>cone(spear,.028,.14,gold,s*.11,.94,0,4));cone(spear,.04,.22,lava,0,-.98,0,4).rotation.x=3.14;
// api
const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,40,2,32,32,30);
g.addColorStop(0,'#fff');g.addColorStop(.4,'#fffa');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);
const map=new T.CanvasTexture(cv),aura=grp(body,'aura',0,0,0),P=[];
const spark=(p,c)=>{const s=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.add(s);return s};
for(let i=0;i<70;i++)P.push({s:spark(aura,i%3?0xff4a08:0xffa020),a:Math.random()*6.28,r:.48+Math.random()*.2,p:Math.random(),v:.4+Math.random()*.6});
// dua tengkorak membara
const skulls=[-1,1].map(s=>{const g=grp(body,'skull',s*.6,1.8,-.3);
 ball(g,.17,bone,0,.03,0,.95,1,.9);box(g,.17,.07,.13,bone,0,-.12,.05);const jaw=box(g,.15,.045,.13,bone,0,-.2,.05);
 [-1,1].forEach(e=>ball(g,.042,lava,e*.065,0,.14,1.2,.8,.5));cone(g,.022,.05,lava,0,-.065,.155,3);
 for(let i=0;i<6;i++)box(g,.015,.03,.01,gold,-.062+i*.025,-.165,.118);
 const f=Array.from({length:16},()=>({s:spark(g,0xff3c05),p:Math.random(),x:(Math.random()-.5)*.36}));
 return{g,s,jaw,f}});
// gelombang serangan
const fx=()=>new T.MeshBasicMaterial({color:0xff6a10,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
const wave=add(body,new T.RingGeometry(.8,1,48),fx(),0,.04,0);wave.rotation.x=-1.571;
const arc=add(body,new T.RingGeometry(.55,1.05,48,1,0,4.2),fx(),0,1.1,0);arc.rotation.x=-1.571;
const beam=add(body,new T.ConeGeometry(.2,1.7,16,1,true),fx(),0,1.05,1.1);beam.rotation.x=1.571;
let t0=-9,now=0;const ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
body.userData.setFire=v=>aura.visible=v;
body.userData.attack=()=>t0=now;
body.userData.tick=(t,state)=>{now=t;const w=state==='walk',a=(t-t0)/1.8,on=a>=0&&a<1,sw=Math.sin(t*6);
 // fase: putar tombak, tusuk, ledakan
 const spin=on?ss(a/.45):0,th=on?ss((a-.45)/.12)*(1-ss((a-.8)/.2)):0,boom=on&&a>.52?(a-.52)/.48:0,up=on?ss(a/.15)*(1-ss((a-.42)/.1)):0;
 J.legL.rotation.x=w?sw*.55:-th*.6;J.legR.rotation.x=w?-sw*.55:th*.45;
 J.shinL.rotation.x=w?Math.max(0,-Math.cos(t*6))*.8:th*.6;J.shinR.rotation.x=w?Math.max(0,Math.cos(t*6))*.8:0;
 J.armL.rotation.x=(w?-sw*.45:0)-up*2+th*.7;J.armR.rotation.x=-up*2.6-th*1.5;J.foreR.rotation.x=-.12;
 spear.position.set(-.39+up*.3-th*-.18,.95+up*.95+th*.2+(w?Math.abs(sw)*.02:0),.08+up*.15+th*.75);
 spear.rotation.set(th*1.571,0,spin*18.85*(a<.45?1:0));
 she.rotation.y=on?-Math.sin(ss(a/.5)*3.14)*.7:0;she.position.z=th*.18;she.position.y=w?Math.abs(sw)*.025:Math.sin(t*2)*.008-th*.05;
 arc.material.opacity=on&&a<.45?Math.sin(a/.45*3.14)*.8:0;arc.rotation.z=a*30;arc.position.y=1.2+up*.6;
 beam.material.opacity=th*.85;beam.scale.set(1+Math.sin(t*40)*.15,th,1+Math.sin(t*40)*.15);
 wave.material.opacity=boom?(1-boom):0;wave.scale.setScalar(.3+boom*2);
 locks.forEach((l,i)=>{l.rotation.z=l.userData.z+Math.sin(t*2+i)*.035;l.rotation.x=.05+(w?.2:0)+th*.6+Math.sin(t*3+i*.7)*.04});
 robe.rotation.y=hem.rotation.y=Math.sin(t*(w?6:1.5))*.04+th*.1;
 skulls.forEach(({g,s,jaw,f})=>{g.position.set(s*(.6-th*.3),1.8+Math.sin(t*2+s)*.06,-.3+th*1);g.scale.setScalar(1+th*.5);g.rotation.y=-s*.25;jaw.position.y=-.2-th*.09;
  f.forEach(q=>{const l=(q.p+t*.9)%1;q.s.position.set(q.x*(1-l*.6),-.1+l*.6,-.1);q.s.scale.set(.24*(1-l*.6),.4*(1-l*.5),1);q.s.material.opacity=aura.visible?Math.sin(l*3.14)*.8:0})});
 P.forEach(q=>{const l=(q.p+t*q.v)%1,an=q.a+t*(on?5:.8),r=q.r*(1-l*.25)*(1+th*.6);q.s.position.set(Math.cos(an)*r,.03+l*.85,Math.sin(an)*r);q.s.scale.set(.19*(1-l*.7),.4*(1-l*.6),1);q.s.material.opacity=Math.sin(l*3.14)*.8})};
return body}

