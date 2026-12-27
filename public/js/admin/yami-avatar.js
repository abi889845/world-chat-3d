// Yami Sakura: karakter premium hitam-pink
import * as T from 'three';

export function buildYami(){
const mat=(c,r=.7,m=0,e=0,i=1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:i,side:T.DoubleSide});
const skin=mat(0xf0c4ad,.6),black=mat(0x191417,.6),hair=mat(0x1a1116,.3,.3),red=mat(0x1a1119,.45,.4),gold=mat(0xc86aa4,.25,.8,0x3a0828),lava=mat(0xff8ad0,.3,0,0xff1f9a,1.5),bone=mat(0x2a1512,.5,.2,0x661000,1);
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const grp=(p,n,x,y,z)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p.add(g);return g};
const lathe=(p,pts,m,a,b,sz=.7)=>{const o=add(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),32,a,b),m);o.scale.z=sz;return o};
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(p,new T.SphereGeometry(r,20,14),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
const cone=(p,r,h,m,x,y,z,n=8)=>add(p,new T.ConeGeometry(r,h,n),m,x,y,z);
const cyl=(p,a,b,h,m,y)=>add(p,new T.CylinderGeometry(a,b,h,16),m,0,y,0);
// motif batik kawung
const bc=document.createElement('canvas');bc.width=bc.height=128;const k=bc.getContext('2d');
k.fillStyle='#17131f';k.fillRect(0,0,128,128);k.strokeStyle='#cdd0ea';k.lineWidth=3;
for(const [x,y] of [[0,0],[128,0],[64,64],[0,128],[128,128]])for(let i=0;i<4;i++){const a=.785+i*1.571;k.beginPath();k.ellipse(x+Math.cos(a)*30,y+Math.sin(a)*30,27,13,a,0,6.283);k.stroke();k.beginPath();k.arc(x+Math.cos(a)*30,y+Math.sin(a)*30,4,0,6.283);k.stroke()}
const tx=new T.CanvasTexture(bc);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(6,3);tx.colorSpace=T.SRGBColorSpace;
const batik=new T.MeshStandardMaterial({map:tx,roughness:.65,side:T.DoubleSide});
const body=new T.Group(),J={},she=grp(body,'she',0,0,0);
// badan
lathe(she,[[0,.9],[.16,.95],[.11,1.1],[.13,1.22],[.15,1.33],[.13,1.41],[.04,1.47],[.038,1.55]],skin,0,6.283);
// Royal Elemental Gown: satu gaun utuh dari dada sampai lantai
const gc=document.createElement('canvas');gc.width=gc.height=256;const c=gc.getContext('2d');
const gg=c.createLinearGradient(0,0,0,256);gg.addColorStop(0,'#17101a');gg.addColorStop(.55,'#140c17');gg.addColorStop(1,'#8a0f55');c.fillStyle=gg;c.fillRect(0,0,256,256);
const ec=document.createElement('canvas');ec.width=ec.height=256;const e=ec.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,256,256);
for(const q of [c,e]){const lit=q===e;q.strokeStyle=lit?'#2a0518':'#4a1c3c';q.lineWidth=1.5;
 for(let X=-256;X<=256;X+=64){q.beginPath();q.moveTo(X,0);q.lineTo(X+256,256);q.moveTo(X+256,0);q.lineTo(X,256);q.stroke()}
 q.strokeStyle=lit?'#e0208a':'#ff4db8';q.lineWidth=4;q.beginPath();for(let X=0;X<=256;X+=64){q.moveTo(X,232);q.quadraticCurveTo(X+32,200,X+64,232)}q.stroke();q.fillStyle=q.strokeStyle;q.fillRect(0,247,256,5);
 ['#bfe4ff','#8fe0a0','#e0c078','#7aa8ff','#ff9a80','#c4f8ff','#c89aff'].forEach((col,i)=>{q.fillStyle=col;q.beginPath();q.arc(18+i*36,238,2.5,0,6.283);q.fill()})}
const tex=cv=>{const t=new T.CanvasTexture(cv);t.wrapS=T.RepeatWrapping;t.repeat.x=4;t.colorSpace=T.SRGBColorSpace;return t};
const gm=tex(gc),em=tex(ec);
const silk=(o=1)=>new T.MeshStandardMaterial({map:gm,emissiveMap:em,emissive:0xffffff,roughness:.38,metalness:.2,side:T.DoubleSide,transparent:o<1,opacity:o,depthWrite:o===1});
const ice=mat(0xff7ac8,.2,.4,0xb0106a,.8),sheer=new T.MeshStandardMaterial({color:0x2a1428,emissive:0x22001a,transparent:true,opacity:.45,roughness:.3,depthWrite:false});
const cloths=[];const reg=(o,ph)=>{cloths.push({o,ph,b:o.geometry.attributes.position.array.slice()});o.frustumCulled=false;return o};
const smooth=(pts,n)=>new T.SplineCurve(pts.map(p=>new T.Vector2(...p))).getPoints(n);
// badan gaun; belahan hanya di kaki kiri
const gown=new T.LatheGeometry(smooth([[.43,.05],[.3,.25],[.19,.55],[.17,.8],[.172,.93],[.125,1.06],[.122,1.14],[.14,1.23],[.163,1.32],[.154,1.37]],40),64);
const gp=gown.attributes.position,ix=gown.index.array,keep=[];
for(let i=0;i<gp.count;i++){const X=gp.getX(i),Y=gp.getY(i),Z=gp.getZ(i),a=Math.atan2(X,Z),low=Math.max(0,1-Y/.5);
 gp.setXYZ(i,X,Y+low*(Math.max(0,Math.cos(a))*.07+Math.sin(a*6)*.018),Z*.8)}
for(let i=0;i<ix.length;i+=3){let X=0,Y=0,Z=0;for(let j=0;j<3;j++){const v=ix[i+j];X+=gp.getX(v)/3;Y+=gp.getY(v)/3;Z+=gp.getZ(v)/3}
 if(!(Y<.72&&Math.abs(Math.atan2(X,Z/.8)-.5)<(.72-Y)*.55))keep.push(ix[i],ix[i+1],ix[i+2])}
gown.setIndex(keep);gown.computeVertexNormals();reg(add(she,gown,silk()),0);
// lapisan asimetris berujung lancip
[[.9,4.6,.42,.6,.9],[2.2,3.2,.14,.82,.7]].forEach(([start,len,low,z,o],n)=>{const g=new T.CylinderGeometry(.17,.31+n*.07,1,40,10,true,start,len),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=.5-p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i)),end=low+Math.abs(Math.sin(a*2.5+n))*.22;p.setXYZ(i,p.getX(i)*(1+n*.04),1.02-u*(1.02-end),p.getZ(i)*.85)}
 g.computeVertexNormals();reg(add(she,g,silk(o)),1+n)});
// jubah mengalir: melengkung, makin lebar dan panjang ke belakang
[[2.5,.04,.62,.85],[1.7,.12,.82,.55],[3.0,.3,.5,.5]].forEach(([wide,low,back,o],n)=>{const g=new T.PlaneGeometry(1,1,28,24),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const s=p.getX(i)*2,u=.5-p.getY(i),a=Math.PI+s*wide*(.3+u*.22),r=.17+u*u*(.3+n*.08),end=low+s*s*.2-Math.cos(s*9)*.025;
  p.setXYZ(i,Math.sin(a)*r*1.25,1.31-u*(1.31-end),Math.cos(a)*r*.75-u*u*u*(back-.35))}
 g.computeVertexNormals();reg(add(she,g,n===1?new T.MeshStandardMaterial({color:0xd0187c,emissive:0x400028,side:T.DoubleSide,transparent:true,opacity:.85}):silk(o)),3+n)});
// bintang kristal tujuh ujung, kalung, sabuk
const star=grp(she,'star',0,1.29,.14);for(let i=0;i<7;i++){const a=i/7*6.283,l=i?.075:.13,o=add(star,new T.OctahedronGeometry(.018),ice,Math.sin(a)*l*.5,Math.cos(a)*l*.5,0);o.scale.set(.7,l/.036,.5);o.rotation.z=-a}
ball(star,.018,lava,0,0,.012);
[[.155,1.368,.81],[.129,1.05,.82]].forEach(([r,y,z])=>{const o=add(she,new T.TorusGeometry(r,.006,6,48),gold,0,y,0);o.rotation.x=1.571;o.scale.y=z});
const cloth=(t,amp,drag)=>cloths.forEach(({o,ph,b})=>{const p=o.geometry.attributes.position;
 for(let i=0;i<p.count;i++){const X=b[i*3],Y=b[i*3+1],Z=b[i*3+2],d=Math.min(1,Math.max(0,(1.05-Y)/1)),a=Math.atan2(X,Z),wv=Math.sin(t*(2+drag*7)-d*4+ph+a*5)*amp*d*d,r=1+Math.max(0,wv)*(ph>2?.8:1.3),bk=Z<0?drag*d*d:0;
  p.setXYZ(i,X*r,Y+bk*(ph>2?.2:.08),Z*r-bk*(ph>2?.3:.14))}p.needsUpdate=true});
// kepala
const head=J.head=grp(she,'head',0,1.63,0);
// bentuk wajah: pipi ramping, dagu meruncing
const chin=(g,r)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=Math.max(0,-p.getY(i)/r);p.setXYZ(i,p.getX(i)*(1-.48*Math.pow(u,1.7)),p.getY(i)*(1+.1*u),p.getZ(i)*(1-.2*u*u))}g.computeVertexNormals();return g};
add(head,chin(new T.SphereGeometry(.12,48,36),.12),skin).scale.set(.95,1.05,.95);head.scale.set(.92,1,.95);
[-1,1].forEach(s=>cone(head,.012,.07,gold,s*.115,-.08,0));
// wajah lembut dilukis di kanvas
const fc=document.createElement('canvas');fc.width=fc.height=512;const q=fc.getContext('2d');q.scale(2,2);q.lineCap='round';
const line=(c,w,a,b,cx,cy,d,e)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(cx,cy,d,e);q.stroke()};
const oval=(c,a,b,rx,ry)=>{q.fillStyle=c;q.beginPath();q.ellipse(a,b,rx,ry,0,0,6.283);q.fill()};
for(const s of [-1,1]){const X=128+s*48;
 oval('rgba(235,110,120,.1)',X+s*8,160,20,9);
 oval('#f7f7fc',X,130,20,8);oval('#b0146c',X,130,9.5,9.5);oval('#ff6cc4',X,132,7.5,6);oval('#40062a',X,129,3.5,4.5);oval('#fff',X-3.5,127,2.4,2.4);
 line('#17131c',6,X-s*21,129,X-s*2,117,X+s*25,120);line('#17131c',3.5,X+s*21,120,X+s*27,118,X+s*31,113);
 line('#6d6276',1.5,X-s*15,139,X,141,X+s*16,135);line('#2a2230',3.2,X-s*21,108,X+s*3,101,X+s*26,99)}
line('#b97a72',2,128,154,131,160,126,162);
line('#a8485c',3.5,114,191,128,192,142,191);line('#d8808c',2.5,120,197,128,201,136,197);
// topeng sakura hitam (desain orisinal)
const mc=document.createElement('canvas');mc.width=mc.height=512;const m=mc.getContext('2d');
m.fillStyle='#0c080e';m.beginPath();m.moveTo(70,70);m.quadraticCurveTo(256,10,442,70);m.bezierCurveTo(470,260,380,420,256,500);m.bezierCurveTo(132,420,42,260,70,70);m.fill();
m.strokeStyle='#ff3fa8';m.lineWidth=8;m.stroke();
for(const s of [-1,1]){const X=256+s*80;m.fillStyle='#ff5ab8';m.beginPath();m.moveTo(X-s*48,222);m.quadraticCurveTo(X,190,X+s*56,188);m.quadraticCurveTo(X+s*8,232,X-s*48,222);m.fill()}
m.fillStyle='#e0278f';for(let i=0;i<5;i++){const a=i*1.257;m.beginPath();m.ellipse(150+Math.cos(a)*24,120+Math.sin(a)*24,23,12,a,0,6.283);m.fill()}
m.lineWidth=3;m.beginPath();m.moveTo(170,142);m.bezierCurveTo(230,200,150,300,215,390);m.stroke();
const mt=new T.CanvasTexture(mc);mt.colorSpace=T.SRGBColorSpace;
add(head,chin(new T.SphereGeometry(.128,64,64,.42,2.3,.75,2),.128),new T.MeshStandardMaterial({map:mt,emissiveMap:mt,emissive:0x553344,alphaTest:.5,roughness:.25,metalness:.35,side:T.DoubleSide})).scale.set(.95,1.05,.97);
const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;
add(head,chin(new T.SphereGeometry(.1212,48,48,.671,1.8,.721,1.7),.1212),new T.MeshStandardMaterial({map:ft,transparent:true,roughness:.7,depthWrite:false})).scale.set(.95,1.05,.95);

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
lock(head,[[.015,.138,.06],[.055,.075,.145],[.07,0,.14],[.098,-.085,.115]],.025,.25);
// untaian depan bahu
[-1,1].forEach(s=>{lock(head,[[s*.085,.09,.02],[s*.13,-.04,.07],[s*.12,-.2,.12],[s*.15,-.36,.17],[s*.12,-.55,.16]],.032);
 lock(head,[[s*.1,.07,-.02],[s*.145,-.1,.02],[s*.19,-.28,.08],[s*.17,-.46,.1],[s*.25,-.68,.06]],.024)});
// rambut belakang panjang bergelombang
const locks=[];for(let i=0;i<21;i++){const u=i/10-1,m=1-Math.abs(u),s=Math.sin(i*2.4),g=grp(head,'',0,0,0);
 lock(g,[[u*.085,.11,-.07-m*.04],[u*.15,-.07,-.13-m*.03],[u*.21,-.34,-.19-m*.02],[u*.27+s*.05,-.62,-.23-(i%3)*.025],[u*.36-s*.03,-.86-m*.12,-.27],[u*.46+s*.07,-1.02-m*.18+(i%2)*.09,-.25-(i%3)*.03]],.048,.45);
 g.userData.z=0;locks.push(g)}
[-1,1].forEach(s=>[0,1,2].forEach(i=>{const g=grp(head,'',0,0,0),m=lock(g,[[s*.11,.02,-.03],[s*(.18+i*.04),-.25,-.1],[s*(.24+i*.1),-.55,-.16],[s*(.4+i*.12),-.72-i*.12,-.2],[s*(.52+i*.14),-.66-i*.18,-.18]],.026);m.material=mat(0xe0278f,.4,.1,0x50002c);g.userData.z=0;locks.push(g)}));
// hiasan rambut
for(let i=0;i<6;i++){const c=cone(head,.016,.1,i%2?gold:red,.115,.085,.06,4);c.rotation.z=-.2-i*.55;c.scale.z=.35}
ball(head,.022,lava,.115,.08,.075);
// lengan dan kaki
[-1,1].forEach(s=>{const n=s<0?'R':'L';
 const arm=J['arm'+n]=grp(she,'arm'+n,s*.19,1.39,0);arm.rotation.z=s*.25;
 ball(arm,.048,skin,0,0,0);cyl(arm,.042,.033,.28,skin,-.14);
 const fore=J['fore'+n]=grp(arm,'foreArm'+n,0,-.28,0);
 cyl(fore,.033,.027,.24,skin,-.12);ball(fore,.033,red,0,-.27,0);
  const bell=(r,c,y)=>add(fore,new T.LatheGeometry([[r,-.36],[r*.55,-.2],[.05,-.04],[.04,.05]].map(v=>new T.Vector2(...v)),24),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.6}),0,y,0);
 bell(.15,0x140d16,0);bell(.138,0xd0187c,-.012);


 const leg=J['leg'+n]=grp(she,'leg'+n,s*.08,.92,0);cyl(leg,.08,.052,.45,skin,-.22);
 const shin=J['shin'+n]=grp(leg,'shin'+n,0,-.45,0);cyl(shin,.05,.036,.4,skin,-.19);cyl(shin,.056,.045,.27,red,-.3);
 cyl(shin,.06,.06,.022,gold,-.17);box(shin,.095,.08,.19,red,0,-.43,.035);if(s>0){cyl(leg,.083,.055,.3,black,-.3);cyl(shin,.053,.039,.4,black,-.19);add(leg,new T.TorusGeometry(.084,.008,8,32),gold,0,-.14,0).rotation.x=1.571}});
she.scale.setScalar(.95);
const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);
g.addColorStop(0,'#fff');g.addColorStop(.3,'#fffb');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);
const map=new T.CanvasTexture(cv),fxg=grp(body,'fx',0,0,0);
const spark=(p,c,s=.1)=>{const o=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.scale.set(s,s,1);p.add(o);return o};
const glowM=(c,o=.8)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
const tor=(p,r,t,m)=>add(p,new T.TorusGeometry(r,t,8,72),m);
const spikes=(p,r,n,m,l=.09)=>{for(let i=0;i<n;i++){const a=i/n*6.283;cone(p,.018,l,m,Math.cos(a)*r,Math.sin(a)*r,0,4).rotation.z=a-1.571}};
// ---- tudung ----
const hoodM=mat(0x140d16,.75),pink=mat(0xff3fb0,.35,.2,0xd0107a,1),pinkS=mat(0xb81370,.6,0,0x3a0022);
const O=.82,hood=grp(head,'hood',0,.012,-.018);hood.scale.set(1.02,1.14,1.1);
add(hood,new T.SphereGeometry(.162,40,24,1.571+O,6.283-O*2,0,2.25),hoodM);
add(hood,new T.SphereGeometry(.163,40,8,1.571-O,O*2,0,.72),hoodM);
const rim=[[-O,2.2],[-O,1.6],[-O,1],[-O*.9,.72],[0,.7],[O*.9,.72],[O,1],[O,1.6],[O,2.2]].map(([a,th])=>new T.Vector3(Math.sin(a)*Math.sin(th)*.164,Math.cos(th)*.164,Math.cos(a)*Math.sin(th)*.164));
add(hood,new T.TubeGeometry(new T.CatmullRomCurve3(rim),48,.006,8),pink);
const flower=(p,x,y,z,s)=>{const g=grp(p,'',x,y,z);for(let i=0;i<5;i++){const a=i*1.257,o=add(g,new T.OctahedronGeometry(s),pink,Math.cos(a)*s,Math.sin(a)*s,0);o.scale.set(1.3,.55,.3);o.rotation.z=a}ball(g,s*.3,lava,0,0,s*.3);return g};
flower(hood,.11,.075,.1,.03);
lathe(she,[[.215,1.27],[.16,1.38],[.09,1.47]],hoodM,.8,4.68,.85);
// ---- cincin void di punggung ----
const halo=grp(she,'void',0,1.5,-.5);
const gm2=(c,o,add_=true)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:add_?T.AdditiveBlending:T.NormalBlending});
const arcs=[[.56,.022,0xff2fa8,4.6],[.5,.04,0x09030a,3.8],[.63,.008,0xff7ad0,5.2],[.6,.03,0x1a0616,2.6]].map(([r,w,c,l],i)=>add(halo,new T.TorusGeometry(r,w,6,64,l),gm2(c,.9,i%2===0)));
for(let i=0;i<6;i++){const a=i*1.047;flower(halo,Math.cos(a)*.57,Math.sin(a)*.57,.02,i%2?.035:.055)}
// ---- katana ----
const kat=grp(body,'katana',-.34,.86,.1),blade=grp(kat,'',0,0,0);
const bl=new T.CatmullRomCurve3([[0,.08,0],[0,.4,.015],[0,.75,.06],[0,1.08,.16]].map(v=>new T.Vector3(...v)));
const edge=add(blade,new T.TubeGeometry(bl,48,.022,4),pink);edge.scale.x=.35;
const aur=add(blade,new T.TubeGeometry(bl,48,.05,8),gm2(0xff2fa8,.35));aur.scale.x=.45;
cyl(kat,.02,.022,.26,hoodM,-.07);for(let i=0;i<5;i++)tor(kat,.023,.004,pinkS).rotation.x=1.571,kat.children[kat.children.length-1].position.y=-.17+i*.045;
cyl(kat,.055,.055,.014,gold,.07);
// ---- api pink hitam, kelopak, lantai ----
const spk=(p,c,dark)=>{const o=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:dark?T.NormalBlending:T.AdditiveBlending}));p.add(o);return o};
const bf=Array.from({length:34},(_,i)=>({s:spk(blade,i%3?0xff2fa8:0x0b0209,i%3===0),p:i/34,v:.7+Math.random()}));
const amb=Array.from({length:50},(_,i)=>({s:spk(fxg,i%4?0xff2fa8:0x12040f,i%4===0),a:Math.random()*6.28,r:.45+Math.random()*.4,p:Math.random(),v:.2+Math.random()*.4}));
const petals=Array.from({length:22},()=>({o:add(fxg,new T.CircleGeometry(.028,6),gm2(0xff6cc4,.9)),a:Math.random()*6.28,r:.4+Math.random()*.7,p:Math.random()}));
const floor=grp(fxg,'',0,.03,0);floor.rotation.x=-1.571;[.45,.66,.9].forEach((r,i)=>add(floor,new T.TorusGeometry(r,.008,6,72,i%2?4.5:6.283),gm2(0xff2fa8,.8)));
// ---- serangan: dua tebasan bulan sabit lalu ledakan ----
const slash=[0xff2fa8,0xff9ad8,0xff2fa8].map(c=>{const m=add(body,new T.RingGeometry(.5,1.15,48,1,0,3.6),gm2(c,0),0,1.1,.25);return m});
const waves=[0,1,2].map(i=>{const w=add(body,new T.RingGeometry(.88,1,64),gm2(i===1?0x14040f:0xff2fa8,0,i!==1),0,.05,0);w.rotation.x=-1.571;return w});
let t0=-9,now=0;const ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
body.userData.setFire=v=>{fxg.visible=v};
body.userData.attack=()=>t0=now;
body.userData.toggleFly=()=>body.userData.flying=!body.userData.flying;
body.userData.tick=(t,state)=>{now=t;const run=state==='run',w=state==='walk'||run,f=state==='fly'||body.userData.flying,amp=run?.42:.28,sw=Math.sin(t*(run?9:6)),k=(t-t0)/2,on=k>=0&&k<1;
 const up=on?ss(k/.18)*(1-ss((k-.2)/.1)):0,s1=on?ss((k-.2)/.14):0,s2=on?ss((k-.45)/.14):0,end=on?ss((k-.82)/.18):0,dash=on?ss((k-.2)/.2)*(1-end):0,act=on?1-end:0;
 she.position.y=(f?.4+Math.sin(t*2.2)*.06:Math.sin(t*2)*.006)+(w&&!f?Math.abs(sw)*.022:0);she.position.z=dash*.45;she.rotation.y=(s1*-.7+s2*1.3)*act;
 J.legL.rotation.x=w?sw*amp:-dash*.25;J.legR.rotation.x=w?-sw*amp:dash*.2;J.shinL.rotation.x=w?Math.max(0,-Math.cos(t*6))*amp:f?.15:0;J.shinR.rotation.x=w?Math.max(0,Math.cos(t*6))*amp:f?.3:dash*.2;
 J.armR.rotation.x=-.2-up*2.3-s1*1.1*act+s2*.3;J.armL.rotation.x=(w?-sw*.35:0)-act*.5;J.foreR.rotation.x=-.35;
 kat.position.set(-.34+(s1-s2)*.5*act,.86+she.position.y+up*.9+s2*.3*act,.14+dash*.6);
 kat.rotation.set(1.95-up*2.6,(-s1*2.2+s2*3.6)*act,.45-up*.9+(s1-s2)*1.3*act);
 halo.rotation.z=t*(.5+act*5);arcs.forEach((a,i)=>a.rotation.z=t*(i%2?-1.3:.8)+i);
 slash.forEach((m,i)=>{const p=on?(k-[.2,.45,.66][i])/.2:-1,a=p>0&&p<1;m.material.opacity=a?Math.sin(p*3.14)*.95:0;m.position.y=1.1+she.position.y;m.position.z=.3+dash*.6;m.rotation.set([-1.2,-1.9,-1.571][i],[.5,-.6,0][i],(i%2?-1:1)*p*5);m.scale.setScalar(.7+Math.max(0,p)*(i===2?1.6:.7))});
 waves.forEach((v,i)=>{const p=on?(k-.66-i*.05)/.25:-1,a=p>0&&p<1;v.material.opacity=a?1-p:0;v.scale.setScalar(a?.2+p*2.3:.01)});
 bf.forEach(q=>{const l=(q.p+t*q.v)%1,u=(q.p*7.3)%1,pt=bl.getPoint(u);q.s.position.set(Math.sin(t*5+q.p*40)*.03,pt.y+l*.12,pt.z-l*.06);q.s.scale.set(.09*(1-l),.19*(1-l*.6),1);q.s.material.opacity=Math.sin(l*3.14)*.8});
 amb.forEach(q=>{const l=(q.p+t*q.v)%1,a=q.a+t*(.6+act*4);q.s.position.set(Math.cos(a)*q.r,.03+l*.7,Math.sin(a)*q.r);q.s.scale.set(.15*(1-l),.32*(1-l*.5),1);q.s.material.opacity=Math.sin(l*3.14)*.7});
 petals.forEach(q=>{const l=(q.p+t*.09)%1,a=q.a+t*(.3+act*3);q.o.position.set(Math.cos(a)*q.r,2.3-l*2.25,Math.sin(a)*q.r);q.o.rotation.set(t*2+q.a,t+q.a,q.a);q.o.scale.set(1,.5,1)});
 floor.rotation.z=t*(.6+act*4);
 locks.forEach((l,i)=>{l.rotation.z=Math.sin(t*1.8+i)*.05;l.rotation.x=.08+(w?.18:0)+(f?.25:0)+act*.4+Math.sin(t*2.6+i*.7)*.05});
 cloth(t,run||f?.09:w?.06:.035,run?1:f?.8:w?.4:act*.6)};
return body}

