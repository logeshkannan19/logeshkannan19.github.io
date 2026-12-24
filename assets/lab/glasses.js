/* EDITH: smart glasses on a small stand in the lit showcase. An own design: a thin dark metal front with two bars over the nose, tinted lenses, and a display in one lens that shows the visitor's own local time. */
import {THREE,V,D,Batch,paint,glow,decal,clamp} from './kit.js';
import {grain,sweep} from './chair.js';
import {clock,zone} from '../os/core.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',S=1.55;
/* one lens seen from the front, the outer side at +x. Third number: how round the corner is */
const LENS=[[-.0232,.0160,.007],[.0252,.0186,.009],[.0246,-.0060,.018],[.0136,-.0214,.012],[-.0118,-.0206,.012],[-.0232,-.0040,.016]];
const outline=(k,s,T=THREE.Shape)=>{const p=LENS.map(([x,y,r])=>[x*k*s,y*k,r*k]),o=new T(),n=p.length;p.forEach((c,i)=>{const cut=q=>{const d=Math.hypot(q[0]-c[0],q[1]-c[1]),t=Math.min(c[2],d*.49)/d;return [c[0]+(q[0]-c[0])*t,c[1]+(q[1]-c[1])*t]},u=cut(p[(i+n-1)%n]),v=cut(p[(i+1)%n]);i?o.lineTo(...u):o.moveTo(...u);o.quadraticCurveTo(c[0],c[1],...v)});o.closePath();return o};

export function glasses(env,cell){
  const T=new THREE.Group(),P=new THREE.Group(),b=new Batch(),c=new Batch(),m=o=>{const q=new THREE.MeshStandardMaterial(o);q.envMap=env;return q},
    frame=m({color:0x2a2d30,metalness:1,roughness:.30,envMapIntensity:1.1}),steel=m({color:0xaeb3b6,metalness:1,roughness:.26,envMapIntensity:.9}),arm=m({color:0x101112,metalness:.2,roughness:.36,envMapIntensity:1.3}),gun=m({color:0x1b1d1f,metalness:.9,roughness:.36,envMapIntensity:.8}),hide=m({color:0x16110e,roughness:.58,bumpMap:grain(),bumpScale:.8,envMapIntensity:1.1}),pad=new THREE.MeshPhysicalMaterial({color:0xcfd4d4,roughness:.25,transparent:true,opacity:.45,envMap:env,depthWrite:false});
  /* tinted more at the top than at the bottom, with a thin coat that reflects blue */
  const tint=paint(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(.55,'#c4c4c4');g.addColorStop(1,'#8a8a8a');x.fillStyle=g;x.fillRect(0,0,w,h)},{srgb:false}),
    pane=new THREE.MeshPhysicalMaterial({color:0x0b1a26,roughness:.10,metalness:0,specularIntensity:.32,transparent:true,opacity:.86,alphaMap:tint,envMap:env,envMapIntensity:.75,depthWrite:false,side:THREE.DoubleSide});
  P.position.set(0,.097,.020);P.scale.setScalar(S);T.add(P);
  for(const s of [-1,1]){const e=s*7*D,at=[s*.0338,0,0];
    const rim=outline(1.085,s);rim.holes.push(outline(1,s,THREE.Path));const r=new THREE.ExtrudeGeometry(rim,{depth:.0022,bevelEnabled:true,bevelThickness:.0006,bevelSize:.0005,bevelOffset:-.0005,bevelSegments:3,curveSegments:14});r.translate(0,0,-.0011);c.add(frame,r,...at,0,e,0);
    /* the lens is a little domed */
    const g=new THREE.ShapeGeometry(outline(1.01,s),18),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);u.setXY(i,x/.052+.5,y/.044+.5);p.setZ(i,.0022*(1-(x*x+y*y)/.0009))}g.computeVertexNormals();const o=new THREE.Mesh(g,pane);o.position.set(...at);o.rotation.y=e;o.renderOrder=3;P.add(o);
    /* hinge, arm and the small lamp in it */
    c.box(frame,.0062,.0075,.0050,s*.0612,.0118,-.0042,e,.0010).cyl(steel,.0013,.0013,.0082,s*.0632,.0118,-.0072,0,0,0,14).add(arm,sweep([[s*.0632,.0118,-.0075],[s*.0662,.0118,-.032],[s*.0660,.0096,-.086],[s*.0628,-.0030,-.119],[s*.0590,-.0190,-.137]],k=>[.0015+.0006*k,.0036-.0012*Math.sin(k*3.1)],{n:14,steps:40})).box(cell,.0007,.0011,.0110,s*.06735,.0122,-.026,0,.0002).cyl(steel,.0009,.0009,.0010,s*.0612,.0118,-.0012,90*D,0,0,12);
    c.bar(steel,[s*.0128,-.0030,-.0008],[s*.0096,-.0052,-.0060],.0004).add(pad,new THREE.SphereGeometry(1,16,12).scale(.0016,.0052,.0030),s*.0086,-.0060,-.0072,0,s*24*D,s*-14*D)}
  c.bar(frame,[-.0126,.0146,.0008],[.0126,.0146,.0008],.00115).tube(frame,[[-.0122,.0040,.0004],[-.0066,.0078,.0020],[0,.0088,.0024],[.0066,.0078,.0020],[.0122,.0040,.0004]],.00115,10,28);c.build(P);
  /* the display in the lens on the visitor's right */
  const cv=document.createElement('canvas');cv.width=512;cv.height=416;const x=cv.getContext('2d'),map=new THREE.CanvasTexture(cv);map.anisotropy=8;map.colorSpace=THREE.SRGBColorSpace;const hud=new THREE.Mesh(new THREE.PlaneGeometry(.0440,.03575),new THREE.MeshBasicMaterial({map,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));hud.position.set(.0338,-.0006,.0030);hud.rotation.y=7*D;hud.renderOrder=4;P.add(hud);
  let was='';const draw=()=>{const t=clock(true),z=zone(),k=t+z;if(k===was)return;was=k;x.clearRect(0,0,512,416);x.strokeStyle='#7fe9f6';x.fillStyle='#7fe9f6';x.lineCap='round';x.lineWidth=4;const [h,q]=t.split(':').map(Number);
    /* a dial around the time: one stroke for five minutes, the filled part is this hour */for(let i=0;i<60;i+=5){const a=i/60*Math.PI*2-Math.PI/2,on=i<=q;x.globalAlpha=on?1:.28;x.beginPath();x.moveTo(256+Math.cos(a)*166,196+Math.sin(a)*150);x.lineTo(256+Math.cos(a)*182,196+Math.sin(a)*165);x.stroke()}
    x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';x.font=`600 128px ${F}`;x.fillText(t,256,196);x.globalAlpha=.75;x.font=`500 44px ${F}`;x.fillText(z||'Local time',256,276);x.globalAlpha=1;map.needsUpdate=true};draw();document.fonts?.ready.then(()=>{was='';draw()});
  /* ---------- the stand ---------- */
  b.box(gun,.27,.010,.20,0,.005,-.030,0,.004).box(hide,.254,.004,.184,0,.0115,-.030,0,.0015);
  b.add(gun,sweep([[0,.012,-.034],[0,.040,-.030],[0,.066,-.004],[0,.082,.004]],()=>[.0060,.0044],{n:14,steps:24})).add(hide,new THREE.SphereGeometry(1,24,18).scale(.0128,.0200,.0110),0,.0835,.0085,-14*D);
  b.bar(steel,[-.112,.1035,-.085],[.112,.1035,-.085],.0026);for(const s of [-1,1])b.bar(steel,[s*.113,.1035,-.085],[s*.113,.012,-.085],.0026).cyl(gun,.0065,.0075,.004,s*.113,.0145,-.085,0,0,0,20).add(gun,new THREE.SphereGeometry(.0036,14,10),s*.113,.1035,-.085);
  const name=new THREE.Mesh(new THREE.PlaneGeometry(.120,.022),m({metalness:.6,roughness:.45,transparent:true,emissive:0xffffff,emissiveIntensity:.42,envMapIntensity:.5}));name.material.map=name.material.emissiveMap=paint(720,132,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#17191b';x.beginPath();x.roundRect(6,6,w-12,h-12,12);x.fill();x.strokeStyle='#4d5357';x.lineWidth=3;x.stroke();x.fillStyle='#dfe5e7';x.textAlign='center';x.textBaseline='middle';x.font=`600 88px ${F}`;try{x.letterSpacing='8px'}catch{}x.fillText('EDITH',w/2+4,h/2+5)},{text:true});/* the name stands on a small sloping bar at the front, so it can be read from where visitors stand */b.box(gun,.128,.027,.007,0,.0262,.0505,0,.0014,-24*D);name.position.set(0,.0262+.0037*Math.sin(24*D),.0505+.0037*Math.cos(24*D));name.rotation.x=-24*D;T.add(name);b.build(T);
  const pool=decal(glow,0x6fd4ea,.34,.24,.10);pool.rotation.x=-90*D;pool.position.set(0,.0150,-.01);T.add(pool);
  let k=.35,sec=0;
  return {group:T,/* near: the visitor stands in front of them */tick(dt,near,power,calm){k+=((near?1:.35)-k)*Math.min(1,calm?1:dt*2.4);sec+=dt;if(sec>1){sec=0;draw()}hud.material.color.setScalar(clamp(k*(.25+.75*power))*1.25)}}}
