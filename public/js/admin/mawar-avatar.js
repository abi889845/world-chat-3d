// Mawar Kelam: gothic lolita, dua pedang + shotgun, efek hitam-merah
import * as T from 'three';

export function buildMawar(){
const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),TAU=Math.PI*2;
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.7,side:T.DoubleSide,...o});
const skin=mat(0xf8ddd4,{roughness:.6,emissive:0x1c0e0c}),black=mat(0x120e13,{roughness:.55}),stock=mat(0x17121a,{roughness:.8}),
 red=mat(0xc20d24,{roughness:.45,emissive:0x2a0006}),dred=mat(0x7c0616,{roughness:.55}),metal=mat(0xc9c6d0,{metalness:.7,roughness:.3,emissive:0x222228}),
 hair=mat(0x0f0a17,{roughness:.32,metalness:.35,emissive:0x0c0418}),steel=mat(0x25202c,{metalness:.8,roughness:.25,emissive:0x0a0810}),
 edge=mat(0xff2038,{emissive:0xd0001c,emissiveIntensity:1.4}),wood=mat(0x3a1218,{roughness:.4});
const lace=mat(0x6a5c74,{roughness:.4,metalness:.3});
const add=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=add(p,new T.SphereGeometry(r,24,18),m,x,y,z);o.scale.set(sx,sy,sz);return o};
const box=(p,w,h,d,m,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),m,x,y,z);
// batang di antara dua titik
const rod=(p,a,b,r1,r2,m,n=14)=>{const d=b.clone().sub(a),o=add(p,new T.CylinderGeometry(r2,r1,d.length(),n),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.normalize());return o};
const tube=(p,pts,r,m,n=24)=>add(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),n,r,6),m);
const lathe=(p,pts,m,sz=.72,n=40)=>{const o=add(p,new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),n),m);o.scale.z=sz;return o};
const ring=(p,r,t,m,y,sz=1)=>{const o=add(p,new T.TorusGeometry(r,t,8,56),m,0,y,0);o.rotation.x=Math.PI/2;o.scale.y=sz;return o};
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
// pita: dua sayap simpul + dua ekor bergelombang
const bow=(p,s,m,x,y,z,tail=1.6)=>{const g=grp(p,x,y,z);
 for(const d of [-1,1]){const sh=new T.Shape();sh.moveTo(0,.12*s);sh.bezierCurveTo(d*.5*s,.62*s,d*1.15*s,.55*s,d*s,0);sh.bezierCurveTo(d*1.1*s,-.45*s,d*.5*s,-.4*s,0,-.12*s);
  const w=add(g,new T.ExtrudeGeometry(sh,{depth:.12*s,bevelEnabled:true,bevelSize:.05*s,bevelThickness:.05*s,bevelSegments:2,curveSegments:16}),m,0,0,-.06*s);w.rotation.y=-d*.22;
  if(tail){const t=new T.PlaneGeometry(1,1,6,16),a=t.attributes.position;
   for(let i=0;i<a.count;i++){const u=.5-a.getY(i),v=a.getX(i);a.setXYZ(i,d*(.12+u*.62)*s+v*(.28+u*.45)*s,-u*tail*s-(u>.99?Math.abs(v)*.5*s:0),Math.sin(u*9+v*3)*.09*s+u*.12*s)}
   t.computeVertexNormals();add(g,t,m)}}
 ball(g,.2*s,m,0,0,.04*s,1,.9,.8);return g};
const rose=(p,r,x,y,z)=>{const g=grp(p,x,y,z),q=grp(g);
 for(let i=0;i<5;i++){const a=i/5*TAU;ball(q,r*.62,i%2?red:dred,Math.cos(a)*r*.55,Math.sin(a)*r*.55,0,1,1,.32)}
 ball(q,r*.66,dred,0,0,r*.12,1,1,.5);
 [[.66,4.6],[.46,4.2],[.27,4]].forEach(([rr,arc],i)=>{const o=add(q,new T.TorusGeometry(r*rr,r*.11,8,24,arc),red,0,0,r*(.36+i*.1));o.rotation.z=i*2.3});
 ball(q,r*.14,red,0,0,r*.55);g.quaternion.setFromUnitVectors(V(0,0,1),V(x*3,y*1.2,.13).normalize());return g};

const body=new T.Group(),she=grp(body),hips=grp(she);
// ===== badan =====
lathe(hips,[[0,.9],[.1,.93],[.128,1],[.11,1.07],[.072,1.15],[.084,1.22],[.108,1.3],[.112,1.36],[.1,1.42],[.055,1.47],[.032,1.5],[.031,1.58]],skin);
for(const s of [-1,1])ball(hips,.059,skin,s*.05,1.315,.043,1,.95,.92);
// korset merah dengan tulang hitam
const cor=[[.125,1.03],[.096,1.1],[.078,1.16],[.092,1.23],[.119,1.3],[.12,1.335]];
lathe(hips,cor,red);
for(const s of [-1,1])add(hips,new T.SphereGeometry(.067,28,16,0,TAU,1.02,2.1),red,s*.05,1.315,.044).scale.set(1,.96,.95);
for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;tube(hips,cor.map(([r,y])=>[Math.sin(a)*(r+.002),y,Math.cos(a)*(r+.002)*.72]),.0033,black)}
for(let i=0;i<6;i++){const y=1.08+i*.033,z=(i<1?.074:i<3?.062:.074+(i-3)*.008);for(const s of [-1,1])rod(hips,V(-.018*s,y,z+.004),V(.018*s,y+.028,z+.006),.0025,.0025,black,5)}
ring(hips,.121,.006,black,1.335,.74);
for(const s of [-1,1]){tube(hips,[[s*.07,1.37,.09],[s*.075,1.45,.052],[s*.07,1.475,0],[s*.075,1.44,-.06],[s*.07,1.34,-.082]],.0042,black);
 tube(hips,[[s*.11,1.34,.045],[s*.158,1.345,.03],[s*.185,1.352,-.005]],.009,red)}
bow(hips,.052,red,0,1.352,.118,1.5);
// choker
add(hips,new T.CylinderGeometry(.0345,.035,.036,32,1,true),black,0,1.525,0).scale.z=.74;
ring(hips,.0355,.0022,metal,1.544,.74);ring(hips,.036,.0022,metal,1.506,.74);
add(hips,new T.TorusGeometry(.011,.0028,8,20),metal,0,1.503,.031);ball(hips,.006,edge,0,1.525,.029);

// ===== kaki =====
const legs=[-1,1].map(s=>{const leg=grp(she,s*.072,.98,0),shin=grp(leg,0,-.45,0);
 rod(leg,V(0,.02,0),V(0,-.45,0),.07,.043,skin,24);rod(leg,V(0,-.2,0),V(0,-.45,0),.059,.044,stock,24);ring(leg,.0595,.006,black,-.2);ring(leg,.0605,.003,red,-.188);
 ball(shin,.0435,stock,0,0,0);rod(shin,V(0,0,0),V(0,-.14,-.004),.047,.043,stock,20);rod(shin,V(0,-.14,-.004),V(0,-.41,0),.029,.047,stock,20);
 // tali silang dari lutut ke atas
 const rad=y=>y>=-.2?.06:.044+(y+.45)/.25*.015;
 for(let i=0;i<6;i++){const y0=-.45+i*.042,y1=y0+.042;for(const d of [-1,1]){const pts=[0,.5,1].map(u=>{const y=y0+(y1-y0)*u,r=rad(y)+.0028,a=d*(u-.5)*1.5;return[Math.sin(a)*r,y,Math.cos(a)*r]});tube(leg,pts,.0042,lace,8);ball(leg,.0056,metal,...pts[2])}}
 // boot platform
 rod(shin,V(0,-.3,0),V(0,-.47,0),.047,.045,black,20);ring(shin,.048,.006,black,-.3);
 ball(shin,.052,black,0,-.47,.022,1,.72,1.55);box(shin,.104,.05,.19,black,0,-.505,.026);box(shin,.112,.014,.2,metal,0,-.487,.026).scale.set(.95,.25,.99);
 ball(shin,.036,metal,0,-.482,.093,1.25,.6,.75);bow(shin,.028,black,0,-.405,.052,1.3);ball(shin,.006,metal,0,-.405,.066);
 return{leg,shin,s}});

// ===== rok =====
const skirtTex=canvas(512,512,c=>{c.fillStyle='#c80f27';c.fillRect(0,0,512,512);
 for(let y=70;y<512;y+=92){c.strokeStyle='#130c10';c.lineWidth=13;c.beginPath();for(let x=0;x<=512;x+=4)c.lineTo(x,y+Math.sin(x/512*TAU*8)*10);c.stroke();
  c.lineWidth=4;c.beginPath();for(let x=0;x<=512;x+=4)c.lineTo(x,y+22+Math.sin(x/512*TAU*8+1)*8);c.stroke()}});
skirtTex.wrapS=T.RepeatWrapping;skirtTex.repeat.x=2;
const cloths=[];
// lapisan bergelombang: dari (y0,r0) ke (y1,r1), bagian belakang lebih panjang
const tier=(y0,r0,y1,r1,m,waves,depth,drop=.05)=>{const g=new T.CylinderGeometry(1,1,1,160,10,true),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=.5-p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i)),r=(r0+(r1-r0)*Math.sin(u*1.5708))*(1+Math.sin(a*waves)*depth*u),y=y0+(y1-y0)*u-drop*u*(1-Math.cos(a))/2+Math.cos(a*waves)*depth*.12*u;
  p.setXYZ(i,Math.sin(a)*r,y,Math.cos(a)*r*.88)}
 g.computeVertexNormals();const o=add(hips,g,m);o.frustumCulled=false;cloths.push({o,b:p.array.slice(),top:y0});return o};
const redSkirt=new T.MeshStandardMaterial({map:skirtTex,emissiveMap:skirtTex,emissive:0x2a2a2a,roughness:.55,side:T.DoubleSide});
tier(1.085,.095,.735,.46,redSkirt,16,.1,.1);
tier(.86,.37,.785,.45,black,30,.085,.075);tier(.79,.425,.715,.495,black,34,.1,.11);tier(.735,.445,.7,.48,dred,44,.08,.11);
// lapisan atas hitam
tier(1.09,.1,.92,.345,black,12,.09,.09);tier(.955,.31,.895,.375,red,36,.08,.09);tier(.945,.318,.89,.368,black,28,.1,.09);
for(let i=0;i<12;i++){const a=(i+.5)/12*TAU,r=.262,y=.975-.035*(1-Math.cos(a));const o=grp(hips,Math.sin(a)*r,y,Math.cos(a)*r*.88);ball(o,.013,metal,0,0,0);ball(o,.008,edge,Math.sin(a)*.008,0,Math.cos(a)*.008)}
ring(hips,.099,.017,black,1.085,.86);
// pita raksasa di pinggang depan
bow(hips,.15,red,0,1.05,.16,2.45).rotation.x=-.42;

// ===== kepala =====
const head=grp(hips,0,1.665,0);
const chin=(g,r)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=Math.max(0,-p.getY(i)/r);p.setXYZ(i,p.getX(i)*(1-.3*Math.pow(u,1.8)),p.getY(i)*(1+.02*u),p.getZ(i)*(1-.18*u*u))}g.computeVertexNormals();return g};
add(head,chin(new T.SphereGeometry(.12,48,40),.12),skin).scale.set(.95,1.05,.95);
const face=canvas(1024,1024,q=>{q.scale(4,4);q.lineCap='round';
 const line=(c,w,a,b,cx,cy,d,e)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(a,b);q.quadraticCurveTo(cx,cy,d,e);q.stroke()};
 const oval=(c,a,b,rx,ry)=>{q.fillStyle=c;q.beginPath();q.ellipse(a,b,rx,ry,0,0,TAU);q.fill()};
 for(const s of [-1,1]){const X=128+s*43,Y=137; // kiri kanvas = mata kanan karakter (emas)
  const iris=s<0?['#8a5a00','#ffc21a','#fff09a']:['#3d0008','#9c0a1c','#e8475a'];
  const g=q.createRadialGradient(X,Y,20,X,Y,0);q.fillStyle='rgba(236,110,130,.16)';oval('rgba(236,110,130,.16)',X+s*9,165,18,8);
  const eye=()=>{q.beginPath();q.moveTo(X-s*24,Y+4);q.bezierCurveTo(X-s*12,Y-18,X+s*16,Y-19,X+s*27,Y-7);q.bezierCurveTo(X+s*14,Y+14,X-s*12,Y+16,X-s*24,Y+4)};
  q.save();eye();q.fillStyle='#fdfbff';q.fill();q.clip();
  const ig=q.createLinearGradient(0,Y-14,0,Y+13);ig.addColorStop(0,iris[0]);ig.addColorStop(.55,iris[1]);ig.addColorStop(1,iris[2]);
  oval(iris[0],X,Y-1,13.5,15);q.fillStyle=ig;q.beginPath();q.ellipse(X,Y-1,11.5,13,0,0,TAU);q.fill();oval('#14060a',X,Y-2,4.5,6);
  oval('#fff',X-4,Y-8,3.6,3.6);oval('#ffffffcc',X+5,Y+5,1.8,1.8);q.fillStyle='rgba(30,10,25,.28)';q.fillRect(X-30,Y-22,60,10);q.restore();
  line('#120a10',6,X-s*25,Y+3,X-s*3,Y-24,X+s*28,Y-8);line('#120a10',3,X+s*26,Y-9,X+s*32,Y-12,X+s*36,Y-19);
  line('#120a10',2.2,X+s*19,Y-13,X+s*24,Y-19,X+s*26,Y-25);line('#120a10',1.8,X+s*9,Y-17,X+s*12,Y-23,X+s*13,Y-28);
  line('#7a4a56',1.6,X-s*14,Y+12,X+s*4,Y+17,X+s*22,Y+3);line('#2a1820',1.2,X+s*20,Y+5,X+s*24,Y+8,X+s*26,Y+10);
  line('#1b1017',2.6,X-s*19,108,X+s*4,101,X+s*26,105)}
 line('#c98d86',1.8,129,163,131,168,127,169);
 q.fillStyle='#d9818f';q.beginPath();q.moveTo(116,190);q.quadraticCurveTo(123,186,128,189);q.quadraticCurveTo(133,186,141,187);q.quadraticCurveTo(129,201,116,190);q.fill();
 line('#9a4456',1.8,115,189,129,194,142,186)});
const faceMesh=add(head,chin(new T.SphereGeometry(.1208,64,64,.671,1.8,.721,1.7),.1208),new T.MeshStandardMaterial({map:face,emissiveMap:face,emissive:0x333333,transparent:true,roughness:.7,depthWrite:false}));faceMesh.scale.set(.95,1.05,.953);
for(const s of [-1,1])ball(head,.014,skin,s*.112,-.015,-.005,.6,1.2,.8);
// ===== topeng retak merah-hitam, renggang dari wajah =====
const maskTex=canvas(1024,1024,m=>{m.scale(2,2);
 const outline=()=>{m.beginPath();m.rect(0,0,512,512)};
 const poly=(pts,c)=>{m.fillStyle=c;m.beginPath();pts.forEach((p,i)=>i?m.lineTo(...p):m.moveTo(...p));m.closePath();m.fill()};
 const RED='#c4102a',INK='#100b0f';
 // separuh merah, separuh hitam, dibatasi garis pecah
 const split=[[292,0],[270,96],[292,142],[248,196],[264,252],[236,300],[266,344],[238,398],[262,440],[244,512]];
 const half=left=>{m.save();outline();m.clip();poly([[left?0:512,0],...split,[left?0:512,512]],left?RED:INK);m.restore()};
 half(true);half(false);
 m.strokeStyle='#e9243f';m.lineWidth=5;m.beginPath();split.forEach((p,i)=>i?m.lineTo(...p):m.moveTo(...p));m.stroke();
 const crack=(pts,w,c)=>{m.strokeStyle=c;m.lineCap='round';for(let i=1;i<pts.length;i++){m.lineWidth=Math.max(1.5,w*(1-(i-1)/(pts.length-1)));m.beginPath();m.moveTo(...pts[i-1]);m.lineTo(...pts[i]);m.stroke()}};
 // retakan hitam di sisi merah
 crack([[105,135],[138,162],[132,183],[165,196],[190,214]],15,INK);crack([[138,162],[168,140],[176,112]],7,INK);
 crack([[194,252],[180,282],[196,305],[172,338],[183,372],[168,402]],14,INK);crack([[180,282],[145,292],[126,318]],8,INK);
 // retakan merah di sisi hitam
 crack([[408,292],[368,305],[376,330],[336,345],[344,372],[306,388]],16,'#e0142f');crack([[368,305],[350,274],[356,250]],8,'#e0142f');crack([[344,372],[370,398],[362,420]],8,'#e0142f');crack([[392,128],[360,156],[368,178],[344,190]],10,'#e0142f');
 // rongga mata bertepi merah
 for(const s of [-1,1]){const X=256+s*68,eye=[[X-s*38,238],[X-s*6,207],[X+s*44,208],[X+s*26,258]];poly(eye,'#000');m.strokeStyle=s<0?INK:'#e0142f';m.lineWidth=6;m.closePath();m.stroke()}
 // bibir dan lubang hidung
 poly([[216,378],[238,365],[256,373],[274,365],[296,378],[276,396],[256,400],[236,396]],'#2a0a12');crack([[218,379],[256,385],[294,379]],4,'#e0142f');
 for(const s of [-1,1]){m.fillStyle='#000';m.beginPath();m.ellipse(256+s*13,322,6,3.5,s*.4,0,TAU);m.fill()}});
const mg=new T.SphereGeometry(.128,160,128,-.24,Math.PI+.48,.78,2.02);
{const uv=mg.attributes.uv;for(let i=0;i<uv.count;i++){const phi=-.24+uv.getX(i)*(Math.PI+.48),th=.78+(1-uv.getY(i))*2.02;uv.setXY(i,(phi-.37)/2.4,1-(th-.55)/2.2)}}
{const p=mg.attributes.position,uv=mg.attributes.uv,G=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
 for(let i=0;i<p.count;i++){const X=uv.getX(i)*512,Y=(1-uv.getY(i))*512;
  const nt=Math.min(1,Math.max(0,(Y-205)/105)),nose=Math.exp(-(((X-256)/(10+13*nt))**2))*nt*(Y<310?1:Math.exp(-(((Y-310)/13)**2)));
  const h=nose*.022+G(X,Y,256,378,32,14)*.007+G(X,Y,256,446,34,20)*.004+(G(X,Y,192,197,44,13)+G(X,Y,320,197,44,13))*.005-(G(X,Y,188,233,34,24)+G(X,Y,324,233,34,24))*.008;
  const k=1+h/.128;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}}
const mask=add(head,chin(mg,.128),new T.MeshStandardMaterial({map:maskTex,emissiveMap:maskTex,emissive:0x333333,alphaTest:.5,roughness:.32,metalness:.2,side:T.DoubleSide}));
mask.scale.set(.99,1.07,.99);mask.position.set(0,-.003,.034);
body.userData.setMask=v=>{mask.visible=v;faceMesh.visible=!v};faceMesh.visible=false;
// ===== rambut =====
ball(head,.129,hair,0,.012,-.03,1,1.02,.96);
add(head,new T.SphereGeometry(.132,40,20,0,TAU,0,1.0),hair,0,.008,-.004);
// helaian pipih meruncing
const lock=(p,pts,r,flat=.4,blunt=0)=>{const c=new T.CatmullRomCurve3(pts.map(v=>V(...v))),g=new T.TubeGeometry(c,40,r,8),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const u=Math.floor(i/9)/40,q=c.getPointAt(u),k=Math.min(1,.5+u*3)*(1-Math.pow(u,blunt?6:2.2)*(blunt?.45:.96));
  a.setXYZ(i,q.x+(a.getX(i)-q.x)*k,q.y+(a.getY(i)-q.y)*k,q.z+(a.getZ(i)-q.z)*k*flat)}
 g.computeVertexNormals();return add(p,g,hair)};
// poni rata di atas alis
for(let i=-6;i<=6;i++){const a=i*.145;lock(head,[[Math.sin(a)*.04,.133,Math.cos(a)*.04],[Math.sin(a)*.1,.098,Math.cos(a)*.108],[Math.sin(a)*.119,.033+Math.abs(i%2)*.004-(Math.abs(i)>4?.02:0),Math.cos(a)*.128]],.0145,.3,1)}
// rambut samping bergelombang
for(const s of [-1,1]){lock(head,[[s*.08,.1,.05],[s*.119,.02,.075],[s*.112,-.08,.092],[s*.132,-.17,.092],[s*.112,-.27,.115],[s*.128,-.36,.11]],.022);
 lock(head,[[s*.09,.09,.02],[s*.128,0,.035],[s*.14,-.1,.03],[s*.125,-.19,.045],[s*.15,-.29,.04]],.02)}
for(let i=-3;i<=3;i++)lock(head,[[i*.028,.11,-.09],[i*.038,.01,-.145],[i*.032,-.09,-.12],[i*.03,-.19,-.11]],.026);
// twintail panjang
const tails=[-1,1].map(s=>{const g=grp(head,s*.108,.082,-.035);
 for(let i=0;i<22;i++){const a=i*2.4,r=.35+(i%5)*.16,ox=Math.cos(a)*r,oz=Math.sin(a)*r,len=1+(i%4)*.045-r*.05,pts=[[0,0,0]];
  const path=[[.085,.02,-.02],[.19,-.13,-.06],[.255,-.36,-.09],[.3,-.6,-.1],[.335,-.82,-.085],[.34,-1,-.07],[.4,-1.14,-.04]];
  path.forEach(([x,y,z],j)=>{const u=(j+1)/path.length,spread=Math.sin(u*2.7)*.07+.015,w=Math.max(0,u-.45)*.075*Math.sin(u*14+i*.35);pts.push([s*(x+ox*spread+w),y*len,z+oz*spread+w*.6])});
  lock(g,pts,.02+(i%3)*.004,.55)}
 ball(g,.042,hair,s*.015,0,0);const r=ring(g,.046,.012,black,0);r.position.x=s*.025;r.rotation.set(0,Math.PI/2,0);r.rotateX(s*.5);
 rose(g,.043,s*.04,.04,.03);rose(g,.031,s*.07,-.015,.042);rose(g,.028,s*-.005,.062,.02);
 for(const [x,y,rz] of [[.07,.045,-1],[-.02,.085,.4],[.095,-.04,-1.9]]){const l=ball(g,.022,black,s*x,y,.022,.5,1.3,.18);l.rotation.z=s*rz}
 bow(g,.035,black,s*.05,-.055,.035,2.4);
 return{g,s}});
// bando mawar
const band=[];for(let i=0;i<=8;i++){const a=-1.15+i/8*2.3;band.push([Math.sin(a)*.14,.008+Math.cos(a)*.14,.012])}
tube(head,band,.006,black);
[[-.55,.02],[-.28,.024],[0,.029],[.28,.024],[.55,.02]].forEach(([a,r])=>rose(head,r,Math.sin(a)*.147,.008+Math.cos(a)*.147,.02));

// ===== tangan =====
const arm=s=>{const up=grp(hips),fo=grp(hips),hand=grp(hips),L=s>0;
 const seg=(g,r1,r2,len,m)=>{rod(g,V(0,0,0),V(0,len,0),r1,r2,m);ball(g,r2,m,0,len,0)};
 ball(up,.037,skin,0,0,0);seg(up,.035,.026,.25,skin);seg(fo,.027,.018,.235,L?black:skin);
 if(L){rod(up,V(0,.13,0),V(0,.25,0),.0325,.0275,black);ball(up,.0275,black,0,.25,0);ring(up,.033,.004,red,.13);bow(up,.026,red,0,.145,.035,2.4);
  for(let i=0;i<3;i++){ring(fo,.027-i*.003,.0028,metal,.03+i*.06)}tube(up,[[.02,.14,.025],[.05,.19,.04],[.035,.25,.035]],.003,black)}
 else{rod(fo,V(0,.165,0),V(0,.235,0),.023,.0205,black);ring(fo,.0235,.0035,red,.165);bow(fo,.022,red,0,.185,.025,2.6);
  for(const x of [-.014,.012])tube(fo,[[x,.17,.02],[x*2.4,.11,.045],[x*1.6,.045,.03]],.0028,black)}
 ball(hand,.024,black,0,.028,0,.95,1.3,.6);
 for(let i=0;i<4;i++){const x=(i-1.5)*.0112,a=V(x,.05,.002),b=V(x*1.12,.076,.01),c=V(x*1.18,.096,.03);if(!L)rod(hand,V(x,.044,.002),a.clone().lerp(b,.25),.0066,.0064,black,8);
  rod(hand,a,b,.0058,.005,L?black:skin,8);ball(hand,.005,L?black:skin,b.x,b.y,b.z);rod(hand,b,c,.005,.0038,L?black:skin,8);ball(hand,.0039,L?black:skin,c.x,c.y,c.z)}
 rod(hand,V(-s*.018,.018,.004),V(-s*.034,.052,.022),.0075,.0048,L?black:skin,8);
 return{up,fo,hand,sh:V(s*.152,1.385,-.004)}};
const armR=arm(-1),armL=arm(1);

// ===== senjata =====
const sword=()=>{const g=grp(hips);
 rod(g,V(0,-.09,0),V(0,.06,0),.012,.012,black,10);for(let i=0;i<5;i++)ring(g,.0128,.0022,red,-.06+i*.025);
 ball(g,.022,metal,0,-.1,0);ball(g,.012,edge,0,-.1,.015);
 for(const s of [-1,1])tube(g,[[0,.07,0],[s*.05,.075,0],[s*.095,.052,0],[s*.11,.095,0]],.009,metal,16);
 ball(g,.022,edge,0,.072,0,1,1,.7);
 const sh=new T.Shape();sh.moveTo(-.028,.085);sh.lineTo(-.022,.62);sh.quadraticCurveTo(-.018,.74,.012,.84);sh.quadraticCurveTo(.026,.68,.034,.56);sh.lineTo(.028,.085);
 add(g,new T.ExtrudeGeometry(sh,{depth:.006,bevelEnabled:true,bevelSize:.007,bevelThickness:.004,bevelSegments:1}),steel,0,0,-.003);
 for(const z of [-.008,.008]){box(g,.008,.54,.002,edge,0,.37,z)}
 tube(g,[[.035,.09,0],[.04,.55,0],[.03,.7,0],[.012,.845,0]],.0032,edge);
 return g};
const swords=[sword(),sword()];
const gun=grp(hips);{
 for(const x of [-.017,.017]){rod(gun,V(x,.038,.04),V(x,.038,.5),.0155,.0155,steel,16);add(gun,new T.TorusGeometry(.0155,.0035,8,20),metal,x,.038,.5);add(gun,new T.CircleGeometry(.012,16),black,x,.038,.501)}
 box(gun,.07,.06,.13,steel,0,.025,.03);box(gun,.074,.008,.12,metal,0,.056,.03);
 rod(gun,V(0,.005,.16),V(0,.005,.33),.028,.028,wood,12);for(let i=0;i<5;i++)ring(gun,.029,.003,black,0).position.set(0,.005,.19+i*.028);
 gun.children.filter(o=>o.geometry.type==='TorusGeometry'&&o.position.y===.005).forEach(o=>o.rotation.set(0,0,0));
 rod(gun,V(0,.012,-.03),V(0,-.055,-.22),.025,.04,wood,10);ball(gun,.04,metal,0,-.056,-.224,.8,1,.35);
 rod(gun,V(0,0,0),V(0,-.075,-.035),.019,.016,wood,10);add(gun,new T.TorusGeometry(.022,.004,6,20),metal,0,-.018,.038).rotation.y=Math.PI/2;
 bow(gun,.022,red,.04,.02,.03,2.8).rotation.y=Math.PI/2}
const muzzle=grp(gun,0,.038,.53);

// ===== efek hitam & merah =====
const dot=canvas(64,64,x=>{const g=x.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.4,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64)});
const fx=grp(body);
const spark=(p,c,s,dark)=>{const o=new T.Sprite(new T.SpriteMaterial({map:dot,color:c,transparent:true,depthWrite:false,blending:dark?T.NormalBlending:T.AdditiveBlending}));o.scale.set(s,s,1);p.add(o);return o};
const glow=(c,o,dark)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,blending:dark?T.NormalBlending:T.AdditiveBlending});
const floor=grp(body,0,.012,0);floor.rotation.x=-Math.PI/2;
add(floor,new T.CircleGeometry(.72,64),glow(0x050004,.7,1),0,0,-.004);
for(const [r,w] of [[.72,.012],[.6,.005],[.34,.006]])add(floor,new T.RingGeometry(r-w,r,96),glow(0xff1030,.85));
for(let i=0;i<2;i++){const pts=[];for(let j=0;j<=5;j++){const a=j*2*TAU/5+i*Math.PI;pts.push(V(Math.cos(a)*.6,Math.sin(a)*.6,.001))}floor.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:i?0x5a0010:0xd0102a,transparent:true,opacity:.8})))}
const motes=Array.from({length:90},(_,i)=>{const dark=i%2;return{s:spark(fx,dark?0x050005:(i%4?0xff1535:0x9a0018),.05,dark),a:Math.random()*TAU,r:.35+Math.random()*.5,p:Math.random(),v:.07+Math.random()*.18,k:(dark?.045:.032)*(.6+Math.random())}});
const petals=Array.from({length:26},(_,i)=>({o:add(fx,new T.CircleGeometry(.022,6),mat(i%3?0xb00820:0x14080c,{emissive:i%3?0x400008:0})),a:Math.random()*TAU,r:.55+Math.random()*.45,p:Math.random(),v:.05+Math.random()*.08}));
// jejak tebasan
const crescent=(r,w,len)=>{const g=new T.RingGeometry(r-1,r,80,1,0,len),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const inner=i<81,u=(i%81)/80,a=u*len,rr=inner?r-w*Math.sin(u*Math.PI):r;p.setXY(i,Math.cos(a)*rr,Math.sin(a)*rr)}return g};
const slashes=[0,1].map(i=>{const g=grp(body,0,1.15,.15);const a=add(g,crescent(.86,.24,3.6),glow(0xff0a2c,0));const b=add(g,crescent(.83,.11,3.6),glow(0x08000a,0,1),0,0,.006);const c=add(g,crescent(.87,.028,3.6),glow(0xffd0d8,0),0,0,.012);return{g,m:[a.material,b.material,c.material]}});
// tembakan
const blast=grp(body);
const flash=spark(blast,0xff2a40,.7),core=spark(blast,0xffffff,.25);
const pellets=Array.from({length:34},(_,i)=>{const dark=i%3===0;return{s:spark(blast,dark?0x050005:0xff2038,dark?.11:.06,dark),x:(Math.random()-.5)*.55,y:(Math.random()-.5)*.4,v:.7+Math.random()*.5}});
const smoke=Array.from({length:14},(_,i)=>({s:spark(blast,i%2?0x0a0408:0x3a0610,.2,1),x:(Math.random()-.5)*.3,y:Math.random()*.3,z:Math.random()*.45}));
const shock=[0,1].map(()=>add(blast,new T.RingGeometry(.85,1,48),glow(0xff1030,0)));

// ===== animasi =====
const ss=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
const mixV=(a,b,w)=>a.clone().lerp(b,w);
const aim=(o,from,to)=>{o.position.copy(from);o.quaternion.setFromUnitVectors(UP,to.clone().sub(from).normalize())};
// lengan dua ruas: siku ditentukan oleh arah tekuk
const pose=(a,wrist,bend,dir)=>{const d=wrist.clone().sub(a.sh),l=Math.min(d.length(),.484),n=d.normalize(),x=(l*l+.25*.25-.235*.235)/(2*l),h=Math.sqrt(Math.max(0,.25*.25-x*x));
 const side=bend.clone().addScaledVector(n,-bend.dot(n)).normalize(),el=a.sh.clone().addScaledVector(n,x).addScaledVector(side,h),w=a.sh.clone().addScaledVector(n,l);
 aim(a.up,a.sh,el);aim(a.fo,el,w);a.hand.position.copy(w);a.hand.quaternion.setFromUnitVectors(UP,dir.clone().normalize());
 return w.clone().addScaledVector(dir.clone().normalize(),.035)};
const look=(o,from,dir,up=UP)=>{o.position.copy(from);const m=new T.Matrix4().lookAt(dir.clone().normalize(),V(0,0,0),up);o.quaternion.setFromRotationMatrix(m)};
let now=0,kind='',t0=-9,turnN=0;
body.userData.setFire=v=>{fx.visible=floor.visible=v};
body.userData.attack=k=>{kind=k||(turnN++%2?'gun':'sword');t0=now};
body.userData.toggleFly=()=>body.userData.flying=!body.userData.flying;
body.userData.tick=(t,state)=>{now=t;const run=state==='run',walk=state==='walk'||run,fly=state==='fly'||body.userData.flying,sw=Math.sin(t*(run?10:6)),amp=run?.55:.32;
 const dur=kind==='gun'?1.4:1.6,k=(t-t0)/dur,on=k>=0&&k<1,w=on?ss(k/.18)*(1-ss((k-.8)/.2)):0,sl=kind==='sword'?w:0,gn=kind==='gun'?w:0;
 const lift=fly?.35+Math.sin(t*2.2)*.05:0,breath=Math.sin(t*2);
 she.position.y=lift+(walk?Math.abs(sw)*.025:breath*.004);
 she.rotation.y=(walk?0:.22)*(1-w);she.rotation.x=run?.12:walk?.04:0;
 legs.forEach(({leg,shin,s})=>{const q=walk?sw*amp*s:0;leg.rotation.x=q+(fly?s*.1:0);leg.rotation.z=walk||fly?0:s*.015;shin.rotation.x=walk?Math.max(0,-Math.cos(t*(run?10:6))*s)*amp*1.4:fly?.2+s*.1:0});
 head.rotation.set(-.02+breath*.01+w*.06,-.12*(1-w),.11*(1-w));
 // fase tebasan: dua ayunan menyilang
 const c1=ss((k-.2)/.2),c2=ss((k-.46)/.2);
 const rw=V(-.13,1.455+breath*.004,.17),rd=V(.52,.82,-.12),rb=V(-1,-.7,.1);
 const lw=V(.3,1.04+breath*.004,.1),ld=V(.3,-.9,.3),lb=V(1,0,-.6);
 if(walk){rw.z+=-sw*.04;lw.z+=sw*.1}
 const rS=mixV(V(-.4,1.62,.08),V(.14,1.04,.34),c1),lS=mixV(V(.4,1.62,.08),V(-.14,1.04,.34),c2);
 const rG=V(-.09,1.2,.2+(on&&k>.42?-.06*(1-ss((k-.42)/.2)):0)),lG=V(.04,1.25,.38+(on&&k>.42?-.06*(1-ss((k-.42)/.2)):0));
 const hr=pose(armR,mixV(mixV(rw,rS,sl),rG,gn),mixV(rb,V(-1,-.5,-.4),w),mixV(mixV(rd,V(.3*c1,.2,1),sl),V(.2,.1,1),gn));
 const hl=pose(armL,mixV(mixV(lw,lS,sl),lG,gn),mixV(lb,V(1,-.6,-.3),w),mixV(mixV(ld,V(-.3*c2,.2,1),sl),V(-.2,.1,1),gn));
 // shotgun: tangan kiri saat diam, dibidik saat menembak, disampirkan saat menebas
 const gIdle=hl.clone(),gDir=V(.22,-.78,.55);
 if(sl>.5){look(gun,V(.02,1.2,-.14),V(.6,.75,0),V(0,0,-1))}else look(gun,mixV(gIdle,hr,gn),mixV(gDir,V(0,.02,1),gn),UP);
 // pedang: melayang menyilang di punggung, pindah ke tangan saat menebas
 swords.forEach((o,i)=>{const s=i?1:-1,f=Math.sin(t*1.7+i*2)*.02;
  const bp=V(s*.3,.98+f,-.27),bd=V(s*.55,1,-.1).normalize(),h=i?hl:hr;
  const c=i?c2:c1,hd=mixV(V(s*.7,.7,-.1),V(-s*.75,-.5,.7),c).normalize();
  o.position.copy(mixV(bp,h,sl));o.quaternion.setFromUnitVectors(UP,mixV(bd,hd,sl).normalize())});
 slashes.forEach(({g,m},i)=>{const s=i?1:-1,p=kind==='sword'&&on?(k-(i?.48:.22))/.3:-1,a=p>0&&p<1?Math.sin(p*3.14):0;
  g.visible=a>0;g.position.set(0,1.2+lift,.35);g.rotation.set(-.35,0,s*.7+(i?-1:1)*(p*2.4-1.2)+(i?-.6:.5));g.scale.setScalar(.75+Math.max(0,p)*.45);
  m[0].opacity=a*.85;m[1].opacity=a*.75;m[2].opacity=a});
 // ledakan shotgun
 const p=kind==='gun'&&on?(k-.4)/.5:-1,live=p>0&&p<1;blast.visible=live;
 if(live){body.updateMatrixWorld(true);const o=body.worldToLocal(muzzle.getWorldPosition(V(0,0,0)));blast.position.copy(o);
  const f=Math.max(0,1-p*4);flash.material.opacity=f;core.material.opacity=f;flash.scale.setScalar(.35+p*2);core.scale.setScalar(.3*f+.001);
  pellets.forEach(q=>{const d=p*3.2*q.v;q.s.position.set(q.x*d*.7,q.y*d*.7,d);q.s.material.opacity=1-p});
  smoke.forEach(q=>{q.s.position.set(q.x*(.3+p),q.y*p,q.z*(.3+p));q.s.scale.setScalar(.08+p*.34);q.s.material.opacity=(1-p)*.75});
  shock.forEach((r,i)=>{const u=p*1.8-i*.25;r.visible=u>0&&u<1;r.position.z=.05+u*.5;r.scale.setScalar(.03+u*.34);r.material.opacity=1-u})}
 // rok, rambut
 const drag=run?1:walk?.45:fly?.7:0;
 cloths.forEach(({o,b,top})=>{const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],z=b[i*3+2],u=Math.min(1,Math.max(0,(top-y)/.3)),a=Math.atan2(x,z),v=Math.sin(t*(2+drag*7)+a*4-y*9)*(.012+drag*.02)*u,r=1+v+w*.05*u;
   p.setXYZ(i,x*r,y+v*.3+(fly?u*.02:0),z*r-drag*u*u*.055)}p.needsUpdate=true});
 tails.forEach(({g,s})=>{g.rotation.z=s*(Math.sin(t*1.8+s)*.025+w*.12+(fly?.14:0)+(run?.1:0));g.rotation.x=Math.sin(t*1.3+s)*.025+drag*.42+(walk?Math.sin(t*6+s)*.04:0)});
 floor.rotation.z=t*.35;floor.scale.setScalar(1+w*.2+breath*.01);
 motes.forEach(q=>{const l=(q.p+t*q.v)%1,a=q.a+t*(.25+w*2),r=q.r*(1+w*.3);q.s.position.set(Math.cos(a)*r,l*1.7,Math.sin(a)*r);q.s.scale.setScalar(q.k*(1+w));q.s.material.opacity=Math.sin(l*3.14)*(q.s.material.blending===T.NormalBlending?.65:.9)});
 petals.forEach((q,i)=>{const l=(q.p+t*q.v)%1,a=q.a+t*.4;q.o.position.set(Math.cos(a)*q.r,2.1-l*2.1,Math.sin(a)*q.r);q.o.rotation.set(t*2+i,t*1.3+i,i);q.o.scale.set(1,.6,1)});
};
body.userData.tick(0,'idle');
return body}
