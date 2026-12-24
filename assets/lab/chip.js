/* A small open case on the shelf of the showcase, beside the reactor: the chip called FRIDAY lies in it, in a bed of foam. Its lines glow, and more so while somebody stands in front of it. */
import {THREE,V,D,Batch,paint,glow,decal,clamp} from './kit.js';
import {grain} from './chair.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',W=.236,L=.170,H=.036,CW=.092,CL=.064,K=1.36;
/* an outline with cut or round corners: [x, y, radius] */
const path=(p,T=THREE.Shape)=>{const o=new T(),n=p.length;p.forEach((c,i)=>{const cut=q=>{const d=Math.hypot(q[0]-c[0],q[1]-c[1]),t=Math.min(c[2],d*.49)/d;return [c[0]+(q[0]-c[0])*t,c[1]+(q[1]-c[1])*t]},u=cut(p[(i+n-1)%n]),v=cut(p[(i+1)%n]);i?o.lineTo(...u):o.moveTo(...u);o.quadraticCurveTo(c[0],c[1],...v)});o.closePath();return o};
const rect=(w,l,r)=>[[-w/2,-l/2,r],[w/2,-l/2,r],[w/2,l/2,r],[-w/2,l/2,r]];
const plate=(s,h,v=.0008)=>{const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0003,h-v*2),bevelEnabled:true,bevelThickness:v,bevelSize:v,bevelOffset:-v,bevelSegments:3,curveSegments:14});g.translate(0,0,v);return g.rotateX(-90*D)};
const chipShape=(k=1)=>[[-CW/2*k,-CL/2*k,.003],[CW/2*k,-CL/2*k,.003],[CW/2*k,(CL/2-.013)*k,.0016],[(CW/2-.013)*k,CL/2*k,.0016],[-CW/2*k,CL/2*k,.003]];

export function friday(env){
  const T=new THREE.Group(),b=new Batch(),m=(o,P=THREE.MeshStandardMaterial)=>{const q=new P(o);q.envMap=env;return q},
    shell=m({color:0x4c5256,metalness:1,roughness:.36,envMapIntensity:.95}),steel=m({color:0xaeb3b6,metalness:1,roughness:.24,envMapIntensity:.9}),gun=m({color:0x1b1d1f,metalness:.9,roughness:.36,envMapIntensity:.8}),
    foam=m({color:0x15171a,roughness:.96,bumpMap:grain(),bumpScale:.5,envMapIntensity:.9}),board=m({color:0x071216,roughness:.24,metalness:.1,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.1},THREE.MeshPhysicalMaterial),gold=m({color:0xc79a4d,metalness:1,roughness:.26,envMapIntensity:1});
  const foamUV=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*9,p.getZ(i)*9);return g};
  /* ---------- the lower half: a tray with a rolled edge, four feet and two latches ---------- */
  {const s=path(rect(W,L,.012)),i=path(rect(W-.008,L-.008,.009),THREE.Path);s.holes.push(i);b.add(shell,plate(path(rect(W,L,.012)),.005,.0014),0,.002,0).add(shell,plate(s,H-.004,.0014),0,.004,0)}
  for(const x of [-1,1])for(const z of [-1,1])b.cyl(gun,.0065,.0075,.003,x*(W/2-.018),.0012,z*(L/2-.018),0,0,0,20);
  for(const s of [-1,1])b.box(steel,.020,.017,.0035,s*.072,H-.013,L/2+.0014,0,.0010).box(gun,.013,.0022,.0014,s*.072,H-.016,L/2+.0036,0,.0004).cyl(steel,.0024,.0024,.022,s*.072,H-.0060,L/2+.0034,0,0,90*D,14);
  for(const s of [-1,1])for(let k=0;k<3;k++)b.cyl(k===1?steel:shell,.0036,.0036,.0115,s*.070+(k-1)*.0122,H+.0008,-L/2-.0024,0,0,90*D,18);
  /* ---------- the bed: two layers of foam, the upper one cut out for the chip and for two fingertips ---------- */
  const tilt=11*D,B=new THREE.Group(),q=new Batch();B.position.set(0,.0235,0);B.rotation.x=tilt;T.add(B);
  const hole=k=>{const p=chipShape(k).map(([x,y,r])=>[x,y,r]);return path(p,THREE.Path)};
  q.add(foam,foamUV(plate(path(rect(W-.010,L-.010,.008)),.010,.0010)),0,-.0100,0);
  {const s=path(rect(W-.010,L-.010,.008));s.holes.push(hole(1.035*K));for(const e of [-1,1]){const c=new THREE.Path();c.absarc(e*(CW*K/2+.0125),-.004,.0095,0,7,true);s.holes.push(c)}q.add(foam,foamUV(plate(s,.0062,.0012)),0,0,0)}
  /* ---------- the chip ---------- */
  const C=new THREE.Group(),r=new Batch();C.position.y=-.0006;C.scale.setScalar(K);B.add(C);
  r.add(board,plate(path(chipShape()),.0036,.0006),0,.0012,0);
  {const e=path(chipShape(1.004));e.holes.push(path(chipShape(.972),THREE.Path));r.add(steel,plate(e,.0042,.0004),0,.0010,0)}
  for(let i=0;i<14;i++)r.box(gold,.0036,.0005,.0085,-.0390+i*.0060,.0050,CL/2-.0074,0,.0002);
  r.box(gun,.0225,.0016,.0225,.0215,.0054,-.0060,0,.0006).box(steel,.0165,.0010,.0165,.0215,.0066,-.0060,0,.0004);
  for(const [x,z,w,l] of [[.0040,-.0180,.0030,.0052],[.0040,-.0100,.0030,.0052],[.0385,-.0010,.0030,.0052],[.0385,.0080,.0030,.0052],[.0110,.0135,.0060,.0030],[.0290,.0135,.0060,.0030]])r.box(gun,w,.0014,l,x,.0054,z,0,.0003);
  q.build(B,{cast:false});r.build(C,{cast:false});
  /* light lines between the core and the contacts, and the name printed on the board */
  const px=2048,ph=Math.round(px*CL/CW),at=(x,z)=>[(x/CW+.5)*px,(z/CL+.5)*ph],u=px/CW;
  const lines=paint(px/2,ph/2,(x,w,h)=>{x.clearRect(0,0,w,h);x.save();x.scale(.5,.5);x.strokeStyle='#8feaf6';x.fillStyle='#8feaf6';x.lineJoin='round';x.lineCap='round';
      x.lineWidth=.00030*u;for(let i=0;i<14;i++){const X=-.0390+i*.0060,t=.0215+(i-6.5)*.0014,[ax,ay]=at(X,CL/2-.0125),[bx,by]=at(t,.0068),mid=at(0,.0135+Math.abs(i-9.5)*.00085)[1];x.globalAlpha=.75;x.beginPath();x.moveTo(ax,ay);x.lineTo(ax,mid);x.lineTo(bx,mid-Math.min(60,Math.abs(ax-bx)*.2));x.lineTo(bx,by);x.stroke();x.beginPath();x.arc(ax,ay,.00055*u,0,7);x.fill()}
      for(let i=0;i<7;i++){const z=-.0150+i*.0030,[ax,ay]=at(.0095,z),[bx]=at(-.0405+(i%3)*.004,0);x.globalAlpha=.42;x.beginPath();x.moveTo(ax,ay);x.lineTo(bx+150,ay);x.stroke()}
      x.globalAlpha=1;x.lineWidth=.00062*u;const [cx,cy]=at(.0215,-.0060),r=.0124*u;x.strokeRect(cx-r,cy-r,2*r,2*r);x.restore()});
  const net=new THREE.MeshBasicMaterial({map:lines,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),art=new THREE.Mesh(new THREE.PlaneGeometry(CW,CL).rotateX(-90*D),net);art.position.y=.0051;art.renderOrder=3;C.add(art);
  const word=new THREE.Mesh(new THREE.PlaneGeometry(.0440,.0150).rotateX(-90*D),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(880,300,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#e9f1f2';x.textBaseline='middle';x.font=`600 232px ${F}`;try{x.letterSpacing='14px'}catch{}x.fillText('FRIDAY',10,h/2+10)},{text:true})}));word.position.set(-.0190,.0052,-.0205);word.renderOrder=4;C.add(word);
  /* the core: a small lit window under a clear cap */
  const core=new THREE.MeshBasicMaterial(),eye=new THREE.Mesh(new THREE.PlaneGeometry(.0098,.0098).rotateX(-90*D),core);eye.position.set(.0215,.00725,-.0060);C.add(eye);const halo=decal(glow,0x6fd4ea,.060,.060,.5);halo.rotation.x=-90*D;halo.position.set(.0215,.0078,-.0060);halo.renderOrder=5;C.add(halo);
  /* ---------- the lid, open, with foam inside ---------- */
  const O=new THREE.Group(),c=new Batch();O.position.set(0,H+.0008,-L/2-.0024);O.rotation.x=-104*D;T.add(O);
  {const s=path(rect(W,L,.012));s.holes.push(path(rect(W-.008,L-.008,.009),THREE.Path));const g=plate(path(rect(W,L,.012)),.004,.0014),e=plate(s,.014,.0014);c.add(shell,g,0,.0110,L/2+.0024).add(shell,e,0,.0004,L/2+.0024).add(foam,foamUV(plate(path(rect(W-.010,L-.010,.008)),.0070,.0016)),0,.0042,L/2+.0024)}
  c.build(O,{cast:false});
  /* the name on the front, like the other name plates of the showcase */
  const name=new THREE.Mesh(new THREE.PlaneGeometry(.096,.0205),m({metalness:.6,roughness:.45,transparent:true,emissive:0xffffff,emissiveIntensity:.42,envMapIntensity:.5}));name.material.map=name.material.emissiveMap=paint(720,154,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#17191b';x.beginPath();x.roundRect(6,6,w-12,h-12,14);x.fill();x.strokeStyle='#4d5357';x.lineWidth=3;x.stroke();x.fillStyle='#dfe5e7';x.textAlign='center';x.textBaseline='middle';x.font=`600 92px ${F}`;try{x.letterSpacing='8px'}catch{}x.fillText('FRIDAY',w/2+4,h/2+5)},{text:true});name.position.set(0,H/2+.0005,L/2+.0009);T.add(name);b.build(T,{cast:false});
  const pool=decal(glow,0x6fd4ea,.34,.26,.09);pool.rotation.x=-90*D;pool.position.set(0,.0012,.01);T.add(pool);
  let k=.4,t=0;const show=()=>{const v=k*(1+.10*Math.sin(t*1.5));net.color.setScalar(.95*v);core.color.setRGB(.55*v+.02,1.70*v+.03,2.05*v+.04);halo.material.opacity=.50*v};show();
  return {group:T,/* near: somebody stands in front of it */tick(dt,near,power,calm){k+=((near?1:.42)*(.25+.75*power)-k)*Math.min(1,calm?1:dt*2.2);if(!calm)t+=dt;show()}}}
