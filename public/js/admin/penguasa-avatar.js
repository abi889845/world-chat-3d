// Sang Penguasa Elemen (mode admin)
import * as T from 'three';

export function buildPenguasa(){
const mat=(c,r=.7,m=0,e=0,i=1)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:i,side:T.DoubleSide});
const skin=mat(0xf0c4ad,.6),black=mat(0x191417,.6),hair=mat(0x1a1116,.3,.3),red=mat(0xd8dbee,.5,.3),gold=mat(0xdde1f2,.25,.7,0x33364a),lava=mat(0xd6c8ff,.3,0,0x7a55ff,1.5),bone=mat(0x2a1512,.5,.2,0x661000,1);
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
const gg=c.createLinearGradient(0,0,0,256);gg.addColorStop(0,'#fbfcff');gg.addColorStop(.55,'#e6edfb');gg.addColorStop(1,'#a9cdf2');c.fillStyle=gg;c.fillRect(0,0,256,256);
const ec=document.createElement('canvas');ec.width=ec.height=256;const e=ec.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,256,256);
for(const q of [c,e]){const lit=q===e;q.strokeStyle=lit?'#10202c':'#b4bfda';q.lineWidth=1.5;
 for(let X=-256;X<=256;X+=64){q.beginPath();q.moveTo(X,0);q.lineTo(X+256,256);q.moveTo(X+256,0);q.lineTo(X,256);q.stroke()}
 q.strokeStyle=lit?'#3b93c4':'#7fd6ff';q.lineWidth=4;q.beginPath();for(let X=0;X<=256;X+=64){q.moveTo(X,232);q.quadraticCurveTo(X+32,200,X+64,232)}q.stroke();q.fillStyle=q.strokeStyle;q.fillRect(0,247,256,5);
 ['#bfe4ff','#8fe0a0','#e0c078','#7aa8ff','#ff9a80','#c4f8ff','#c89aff'].forEach((col,i)=>{q.fillStyle=col;q.beginPath();q.arc(18+i*36,238,2.5,0,6.283);q.fill()})}
const tex=cv=>{const t=new T.CanvasTexture(cv);t.wrapS=T.RepeatWrapping;t.repeat.x=4;t.colorSpace=T.SRGBColorSpace;return t};
const gm=tex(gc),em=tex(ec);
const silk=(o=1)=>new T.MeshStandardMaterial({map:gm,emissiveMap:em,emissive:0xffffff,roughness:.38,metalness:.2,side:T.DoubleSide,transparent:o<1,opacity:o,depthWrite:o===1});
const ice=mat(0xcdefff,.12,.3,0x3aa8e8,.8),sheer=new T.MeshStandardMaterial({color:0xe2eeff,emissive:0x335577,transparent:true,opacity:.45,roughness:.3,depthWrite:false});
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
 g.computeVertexNormals();reg(add(she,g,silk(o)),3+n)});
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
 oval('#f7f7fc',X,130,20,8);oval('#8f9bb8',X,130,9.5,9.5);oval('#d5dcee',X,132,7.5,6);oval('#20263a',X,129,3.5,4.5);oval('#fff',X-3.5,127,2.4,2.4);
 line('#17131c',6,X-s*21,129,X-s*2,117,X+s*25,120);line('#17131c',3.5,X+s*21,120,X+s*27,118,X+s*31,113);
 line('#6d6276',1.5,X-s*15,139,X,141,X+s*16,135);line('#2a2230',3.2,X-s*21,108,X+s*3,101,X+s*26,99)}
line('#b97a72',2,128,154,131,160,126,162);
line('#a8485c',3.5,114,191,128,192,142,191);line('#d8808c',2.5,120,197,128,201,136,197);
// topeng putih retak hitam, berhidung dan berbibir timbul, logo A di dahi
const mc=document.createElement('canvas');mc.width=mc.height=1024;const m=mc.getContext('2d');m.scale(2,2);
const path=(d,fill,stroke,w=5)=>{m.beginPath();m.moveTo(d[0],d[1]);for(let i=2;i<d.length;i+=4)m.quadraticCurveTo(d[i],d[i+1],d[i+2],d[i+3]);if(fill){m.fillStyle=fill;m.fill()}if(stroke){m.strokeStyle=stroke;m.lineWidth=w;m.stroke()}};
const sv=m.createLinearGradient(90,60,420,480);sv.addColorStop(0,'#fbfbfd');sv.addColorStop(.6,'#e4e6ec');sv.addColorStop(1,'#c3c7d1');
path([96,110,170,30,256,55,342,30,416,110,450,300,350,420,300,490,256,492,212,490,162,420,62,300,96,110],sv,'#aeb3bf',6);
const ink='#0c0b10';
// rongga mata
for(const s of [-1,1]){const X=256+s*68;path([X-s*38,238,X-s*5,198,X+s*42,212,X+s*25,262,X-s*38,238],ink)}
// retakan: garis meruncing
const crack=(pts,w)=>{for(let i=1;i<pts.length;i++){m.strokeStyle=ink;m.lineCap='round';m.lineWidth=Math.max(1.5,w*(1-(i-1)/(pts.length-1)));m.beginPath();m.moveTo(...pts[i-1]);m.lineTo(...pts[i]);m.stroke()}};
crack([[105,135],[138,162],[132,183],[165,196],[190,214]],15);crack([[138,162],[168,140],[176,112]],7);
crack([[194,252],[180,282],[196,305],[172,338],[183,372],[168,402]],14);crack([[180,282],[145,292],[126,318]],8);crack([[172,338],[206,352],[218,372]],7);
crack([[408,292],[368,305],[376,330],[336,345],[344,372],[306,388]],17);crack([[368,305],[350,274],[356,250]],8);crack([[336,345],[300,322],[292,300]],7);crack([[344,372],[370,398],[362,420]],8);
// bibir
path([216,378,236,362,256,372,276,362,296,378,256,384,216,378],'#8d909b');path([216,378,256,412,296,378,256,388,216,378],'#a6a9b3');path([216,378,256,386,296,378],null,ink,4);
// lubang hidung
for(const s of [-1,1]){m.fillStyle='#55565f';m.beginPath();m.ellipse(256+s*13,322,6,3.5,s*.4,0,6.283);m.fill()}
// logo A
m.fillStyle='#2b3142';m.beginPath();[[256,100],[268,100],[296,178],[279,178],[273,161],[239,161],[233,178],[216,178],[244,100]].forEach(([X,Y],i)=>i?m.lineTo(X,Y):m.moveTo(X,Y));m.closePath();
m.moveTo(256,117);m.lineTo(245,148);m.lineTo(267,148);m.closePath();m.fill('evenodd');
// bentuk timbul: hidung, bibir, alis, rongga mata
const mg=new T.SphereGeometry(.128,128,128,.37,2.4,.55,2.2);
{const p=mg.attributes.position,uv=mg.attributes.uv,G=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let i=0;i<p.count;i++){const X=uv.getX(i)*512,Y=(1-uv.getY(i))*512;
  const nt=Math.min(1,Math.max(0,(Y-205)/105)),nose=Math.exp(-(((X-256)/(10+13*nt))**2))*nt*(Y<310?1:Math.exp(-(((Y-310)/13)**2)));
  const h=nose*.022+G(X,Y,256,378,32,14)*.007+G(X,Y,256,446,34,20)*.004+(G(X,Y,192,197,44,13)+G(X,Y,320,197,44,13))*.005-(G(X,Y,188,233,34,24)+G(X,Y,324,233,34,24))*.008;
  const k=1+h/.128;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}}
const mt=new T.CanvasTexture(mc);mt.colorSpace=T.SRGBColorSpace;
const mask=add(head,chin(mg,.128),new T.MeshStandardMaterial({map:mt,emissiveMap:mt,emissive:0x222222,alphaTest:.5,roughness:.35,metalness:.15,side:T.DoubleSide}));mask.scale.set(.97,1.06,.99);mask.position.set(0,-.003,.034); // renggang dari wajah
// bulu dan daun di sisi topeng
const feather=(x,y,z,rot,len,w,col)=>{const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(w,len*.45,0,len);sh.quadraticCurveTo(-w,len*.4,0,0);
 const g=grp(head,'',x,y,z);g.rotation.set(0,-.25*Math.sign(-x),rot);add(g,new T.ShapeGeometry(sh,16),mat(col,.55,0,col===0xc3121f?0x300006:0x222222));box(g,.003,len*.85,.003,gold,0,len*.45,.002)};
[[.15,.25,.052],[.5,.23,.048],[.95,.19,.043]].forEach(([r,l,w])=>feather(-.1,.05,.085,r,l,w,0xc3121f));
[[.75,.21,.048],[1.3,.18,.042],[1.75,.15,.036]].forEach(([r,l,w])=>feather(-.11,.035,.07,r,l,w,0xf2f0ee));
[2.1,2.5,2.9].forEach((r,i)=>feather(-.11,-.01,.085,r,.11-i*.012,.028,0xc3121f));
feather(.105,.045,.085,-.55,.13,.03,0xc3121f);
const ft=new T.CanvasTexture(fc);ft.colorSpace=T.SRGBColorSpace;
add(head,chin(new T.SphereGeometry(.1212,48,48,.671,1.8,.721,1.7),.1212),new T.MeshStandardMaterial({map:ft,transparent:true,roughness:.7,depthWrite:false})).scale.set(.95,1.05,.95);

add(head,new T.SphereGeometry(.132,32,20,0,6.283,0,1.22),hair,0,.012,-.008).rotation.x=-.28;
ball(head,.126,hair,0,-.005,-.032,1.02,1.04,.9);
// helaian halus: tabung pipih yang meruncing
const lock=(p,pts,r,flat=.4)=>{const c=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),g=new T.TubeGeometry(c,32,r,8),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=Math.floor(i/9)/32,q=c.getPointAt(u),k=Math.min(1,.45+u*3)*(1-Math.pow(u,2.2)*.96);
  a.setXYZ(i,q.x+(a.getX(i)-q.x)*k,q.y+(a.getY(i)-q.y)*k,q.z+(a.getZ(i)-q.z)*k*flat)}
 g.computeVertexNormals();return add(p,g,hair)};
// poni dibelah ke samping supaya logo topeng terlihat
[-1,1].forEach(s=>{lock(head,[[s*.008,.138,.06],[s*.055,.105,.13],[s*.102,.045,.115],[s*.128,-.075,.09]],.03,.3);
 lock(head,[[s*.012,.135,.05],[s*.08,.095,.105],[s*.118,.01,.085],[s*.13,-.1,.065]],.028,.3)});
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
 cyl(fore,.033,.027,.24,skin,-.12);ball(fore,.033,red,0,-.27,0);
  // lengan transparan ramping
 const sl=(p,a,b,h,y)=>add(p,new T.CylinderGeometry(a,b,h,20,1,true),sheer,0,y,0);
 sl(arm,.049,.039,.2,-.18);sl(fore,.039,.03,.25,-.12);
 [[arm,-.1,.048],[fore,-.02,.04],[fore,-.23,.032]].forEach(([p,y,r])=>{add(p,new T.TorusGeometry(r,.004,6,24),ice,0,y,0).rotation.x=1.571});


 const leg=J['leg'+n]=grp(she,'leg'+n,s*.08,.92,0);cyl(leg,.08,.052,.45,skin,-.22);
 const shin=J['shin'+n]=grp(leg,'shin'+n,0,-.45,0);cyl(shin,.05,.036,.4,skin,-.19);cyl(shin,.056,.045,.27,red,-.3);
 cyl(shin,.06,.06,.022,gold,-.17);box(shin,.095,.08,.19,red,0,-.43,.035)});
she.scale.setScalar(.95);
const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,1,32,32,31);
g.addColorStop(0,'#fff');g.addColorStop(.3,'#fffb');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);
const map=new T.CanvasTexture(cv),fxg=grp(body,'fx',0,0,0);
const spark=(p,c,s=.1)=>{const o=new T.Sprite(new T.SpriteMaterial({map,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.scale.set(s,s,1);p.add(o);return o};
const glowM=(c,o=.8)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
const tor=(p,r,t,m)=>add(p,new T.TorusGeometry(r,t,8,72),m);
const spikes=(p,r,n,m,l=.09)=>{for(let i=0;i<n;i++){const a=i/n*6.283;cone(p,.018,l,m,Math.cos(a)*r,Math.sin(a)*r,0,4).rotation.z=a-1.571}};
// halo
const halo=grp(head,'halo',0,.25,-.05);halo.rotation.x=-1.25;tor(halo,.23,.008,gold);tor(halo,.17,.005,glowM(0xfff2c0));spikes(halo,.25,12,gold,.08);
// sayap megah
const white=mat(0xeef0ff,.6,.1,0x555a80,.6);
const wings=[-1,1].map(s=>{const w=grp(she,'wing',s*.08,1.3,-.2);
 [[13,1.15,0,white],[10,.75,.015,white],[7,.45,.03,gold]].forEach(([n,len,z,m])=>{for(let i=0;i<n;i++){const u=i/(n-1),a=.95-u*1.75,l=len*(1-u*.45),rx=.12+(1-u)*len*.42,ry=(1-u)*len*.36;
  const f=add(w,new T.CircleGeometry(1,10),m,s*(rx+Math.cos(a)*l*.4),ry+Math.sin(a)*l*.4-u*.12,z);f.scale.set(l*.5,.048,1);f.rotation.z=s>0?a:3.14-a}});return{w,s}});
// cincin elemen di punggung
const ring=grp(she,'ring',0,1.32,-.52);tor(ring,.72,.012,gold);tor(ring,.62,.005,glowM(0xcfd6ff));spikes(ring,.75,14,gold,.06);
const EL=[0xbfe4ff,0x3ddc55,0xd09a2c,0x2a7bff,0xff4414,0xa8f4ff,0xa94dff];
const orbs=EL.map((c,i)=>{const o=grp(body,'orb',0,0,0);add(o,new T.IcosahedronGeometry(.065,1),mat(c,.3,0,c,1.2));spark(o,c,.34);const r=tor(o,.1,.005,glowM(c));
 return{o,r,c,a:i/7*6.283,trail:[0,1,2,3,4,5].map(j=>spark(body,c,.12-j*.015))}});
// senjata magis
const wp=grp(body,'weapon',-.62,1,.2),r1=grp(wp,'',0,0,0),r2=grp(wp,'',0,0,0),r3=grp(wp,'',0,0,0);
tor(r1,.23,.012,gold);spikes(r1,.27,8,gold,.12);tor(r2,.17,.008,gold);tor(r3,.3,.004,glowM(0xc9b8ff));
const gem=add(wp,new T.OctahedronGeometry(.085,0),lava);spark(wp,0xb9a0ff,.45);cyl(wp,.012,.012,.6,gold,-.53);cone(wp,.06,.3,white,0,-.9,0,12);
// kabut silver dan pita cahaya
const mist=Array.from({length:70},(_,i)=>({s:spark(fxg,i%2?0xc8ccf0:0x9a8ad8),a:Math.random()*6.28,r:.3+Math.random()*.7,p:Math.random(),v:.08+Math.random()*.25,big:i<30}));
const rib=[0,1,2,3].map(i=>{const o=add(fxg,new T.TorusGeometry(.55+i*.09,.006,6,64,4.2),glowM(0xdfe3ff,.45),0,.3+i*.4,0);return o});
const floor=grp(body,'floor',0,.03,0);floor.rotation.x=-1.571;tor(floor,.8,.008,glowM(0xcfd6ff));tor(floor,.55,.005,glowM(0xa890ff));spikes(floor,.68,12,glowM(0xcfd6ff),.2);
// serangan tujuh elemen
const beams=EL.map(c=>{const b=grp(body,'beam',0,1.15,.6),m=add(b,new T.CylinderGeometry(.075,.015,2.4,10,1,true),glowM(c,0),0,0,1.2);m.rotation.x=1.571;return{b,m}});
const waves=EL.map(c=>{const w=add(body,new T.RingGeometry(.9,1,64),glowM(c,0),0,.05,0);w.rotation.x=-1.571;return w});
let t0=-9,now=0;const ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)},mix=(a,b,w)=>a+(b-a)*w;
body.userData.setFire=v=>{fxg.visible=floor.visible=v};
body.userData.attack=()=>t0=now;
body.userData.toggleFly=()=>body.userData.flying=!body.userData.flying;
body.userData.tick=(t,state)=>{now=t;const run=state==='run',w=state==='walk'||run,amp=run?.42:.28,f=state==='fly'||body.userData.flying,k=(t-t0)/3,on=k>=0&&k<1,sw=Math.sin(t*6);
 const charge=on?ss(k/.3)*(1-ss((k-.82)/.18)):0,gather=on?ss((k-.3)/.2)*(1-ss((k-.8)/.15)):0,fire=on?ss((k-.5)/.08)*(1-ss((k-.78)/.14)):0;
 const lift=Math.max(f?.45+Math.sin(t*2.2)*.07:0,charge*.5);
 she.position.y=lift+(w?Math.abs(sw)*.025:Math.sin(t*2)*.008);
 J.legL.rotation.x=w?sw*amp:f?.08:0;J.legR.rotation.x=w?-sw*amp:-charge*.15;J.shinL.rotation.x=w?Math.max(0,-Math.cos(t*6))*amp:f?.15:0;J.shinR.rotation.x=w?Math.max(0,Math.cos(t*6))*amp:f?.3:charge*.25;
 J.armR.rotation.x=(w?sw*.3:0)-.3-charge*1.3;J.armL.rotation.x=(w?-sw*.4:0)-charge*1.4;J.armL.rotation.z=.25+charge*(1-fire)*.8;J.foreR.rotation.x=-.3;
 wings.forEach(({w:g,s})=>{g.rotation.y=s*(.25-Math.sin(t*(f?5:1.6))*(f?.45:.1)-charge*.3);g.scale.setScalar(1+charge*.25)});
 ring.rotation.z=t*(.4+charge*5);halo.rotation.z=-t*.6;halo.scale.setScalar(1+charge*.4);
 wp.position.set(mix(-.62,0,gather),1+lift+Math.sin(t*3)*.03+gather*.15,mix(.2,.6,gather));
 r1.rotation.z=t*(1+charge*9);r2.rotation.set(t*1.7,t*(1+charge*6),0);r3.rotation.set(t*.9,0,-t*2);wp.scale.setScalar(1+gather*.7+fire*.3);gem.rotation.y=t*3;
 orbs.forEach(({o,r,a,trail},i)=>{const pos=d=>{const an=a+t*(.4+charge*5)-d,R=(.72+charge*.3)*(1-gather);return[Math.cos(an)*R,1.32+lift+Math.sin(an)*R+gather*(-.02),mix(-.52,.65,gather)]};
  o.position.set(...pos(0));r.rotation.set(t*3+i,t*2,0);o.scale.setScalar(1+charge*.5);trail.forEach((s,j)=>{s.position.set(...pos((j+1)*(.07+charge*.06)));s.material.opacity=(1-gather)*(.8-j*.12)})});
 beams.forEach(({b,m},i)=>{const a=i/7*6.283+t*7;b.position.y=1.17+lift;b.rotation.set(Math.sin(a)*.22*fire,Math.cos(a)*.35*fire,0);b.scale.set(1+Math.sin(t*40+i)*.3,1,fire+.001);m.material.opacity=fire*.75});
 waves.forEach((v,i)=>{const p=on?(k-.52-i*.035)/.24:-1,a=p>0&&p<1;v.material.opacity=a?1-p:0;v.scale.setScalar(a?.2+p*2.4:.01)});
 floor.rotation.z=t*(.3+charge*4);floor.scale.setScalar(1+charge*.5);
 locks.forEach((l,i)=>{l.rotation.z=Math.sin(t*2+i)*.04;l.rotation.x=.06+(w?.2:0)+(f?.25:0)+charge*.45+Math.sin(t*3+i*.7)*.05});
 cloth(t,run||f?.09:w?.06:.03,run?1:f?.8:w?.4:charge*.5);
 mist.forEach(q=>{const l=(q.p+t*q.v)%1,a=q.a+t*(q.big?.2:.9+charge*4),r=q.r*(1+fire*.6);q.s.position.set(Math.cos(a)*r,q.big?.06+l*.3:l*2.4,Math.sin(a)*r);
  q.s.scale.setScalar(q.big?.5:.045);q.s.material.opacity=Math.sin(l*3.14)*(q.big?.18:.9)});
 rib.forEach((o,i)=>{o.rotation.set(1.571+Math.sin(t+i)*.25,Math.cos(t*.8+i)*.2,t*(i%2?-1:1)*(1+charge*5));o.position.y=.3+i*.4+lift})};
return body}

