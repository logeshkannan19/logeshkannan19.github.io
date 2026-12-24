/* What stands in the lit showcase: a chest reactor between a pair of glasses and a chip in its case on the glass shelf and, on a leather board below, the key of every vehicle in the garage. */
import {THREE,V,D,Batch,lathe,glow,fan,decal,sprite,paint} from './kit.js';
import {grain,sweep} from './chair.js';
import {data} from '../os/core.js';
import {glasses} from './glasses.js';
import {friday} from './chip.js';
const F='"Saira Condensed","Arial Narrow",sans-serif',std=o=>new THREE.MeshStandardMaterial(o);

/* a flat piece with soft edges, cut from an outline and lying on the x-z plane */
export function slab(pts,h,bev=.0025,r=.008){const s=new THREE.Shape(),n=pts.length;pts.forEach((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],k=q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),t=Math.min(p[2]??r,d*.49)/d;return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]},u=k(a),v=k(b);i?s.lineTo(...u):s.moveTo(...u);s.quadraticCurveTo(p[0],p[1],...v)});s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.0005,h-bev*2),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:4,curveSegments:8});g.translate(0,0,bev);g.rotateX(-90*D);return g}
const rect=(w,l,r)=>[[-w/2,-l/2,r],[w/2,-l/2,r],[w/2,l/2,r],[-w/2,l/2,r]];

/* the reactor: a housing, ten copper coils around a ring of light, clamps between them, and a lens in the middle. It looks along +z, radius .158 */
export function heart(env,cell,soft){const T=new THREE.Group(),c=new Batch(),R=.158,m=o=>{const q=std(o);if(env)q.envMap=env;return q},steel=m({color:0xaeb3b6,metalness:1,roughness:.26,envMapIntensity:.8}),dull=m({color:0x5b6064,metalness:1,roughness:.42,envMapIntensity:.8}),gun=m({color:0x1b1d1f,metalness:.9,roughness:.36,envMapIntensity:.8}),copper=m({color:0xb8693c,metalness:1,roughness:.32,envMapIntensity:.9});
  const turn=(mat,pts,n=72)=>c.add(mat,lathe(pts,n).rotateX(90*D)),tor=(mat,r,q,z,a=10,n=72)=>c.add(mat,new THREE.TorusGeometry(r,q,a,n),0,0,z);
  turn(dull,[[0,-.036],[R*.86,-.036],[R*.95,-.028],[R,-.014],[R,.020],[R-.004,.026],[R-.012,.028],[R-.014,.016],[R-.016,-.018],[.088,-.022],[.088,.010],[.082,.014],[.074,.012],[.073,-.018],[0,-.020]]);
  tor(steel,R-.007,.0042,.027);tor(cell,.114,.0125,.000,12,96);tor(steel,.0925,.0030,.013);
  for(let i=0;i<10;i++){const a=(i*36+18)*D,x=Math.cos(a),y=Math.sin(a);for(let k=0;k<6;k++){const o=(k-2.5)*.0062;c.add(copper,new THREE.TorusGeometry(.0205,.0029,7,20).rotateY(90*D).rotateZ(a+90*D),x*.114-y*o,y*.114+x*o,.002)}
    const e=i*36*D,u=Math.cos(e),v=Math.sin(e);c.add(gun,new THREE.BoxGeometry(.054,.0125,.030).rotateZ(e),u*.1165,v*.1165,.006).add(steel,new THREE.BoxGeometry(.050,.0060,.004).rotateZ(e),u*.1165,v*.1165,.0225).add(steel,new THREE.CylinderGeometry(.0036,.0036,.004,6).rotateX(90*D),u*.1355,v*.1355,.0255).add(steel,new THREE.CylinderGeometry(.0036,.0036,.004,6).rotateX(90*D),u*.0975,v*.0975,.0255)}
  /* the heart: a lens in a ring, held by three arms, over a fine grille */
  turn(gun,[[0,-.012],[.072,-.012],[.072,-.008],[0,-.008]]);for(let i=0;i<24;i++){const e=i*15*D;c.add(dull,new THREE.BoxGeometry(.026,.0014,.003).rotateZ(e),Math.cos(e)*.058,Math.sin(e)*.058,-.005)}
  tor(soft,.0665,.0026,-.001,8);turn(steel,[[.034,-.004],[.034,.014],[.037,.018],[.043,.018],[.046,.013],[.046,-.004]],56);for(let i=0;i<3;i++){const e=(90+i*120)*D;c.add(steel,new THREE.BoxGeometry(.038,.0095,.0075).rotateZ(e),Math.cos(e)*.0625,Math.sin(e)*.0625,.0085).add(gun,new THREE.CylinderGeometry(.0030,.0030,.003,6).rotateX(90*D),Math.cos(e)*.0615,Math.sin(e)*.0615,.0135)}
  c.add(cell,new THREE.SphereGeometry(.0335,28,14,0,Math.PI*2,0,90*D).scale(1,.42,1).rotateX(90*D),0,0,.004);c.build(T);return T}

export function relics(g,env){const b=new Batch(),m=o=>{const q=std(o);q.envMap=env;return q},
  steel=m({color:0xaeb3b6,metalness:1,roughness:.26,envMapIntensity:.8}),gun=m({color:0x1b1d1f,metalness:.9,roughness:.36,envMapIntensity:.8}),black=m({color:0x111213,metalness:.1,roughness:.42,envMapIntensity:1.2}),gloss=m({color:0x040405,metalness:0,roughness:.10,envMapIntensity:.8}),gold=m({color:0xb58a45,metalness:1,roughness:.27,envMapIntensity:.8}),red=m({color:0x7a0a07,metalness:.05,roughness:.20,envMapIntensity:1.2}),
  hide=m({color:0x16110e,roughness:.58,bumpMap:grain(),bumpScale:.8,envMapIntensity:1.15}),tan=m({color:0x5a3318,roughness:.6,bumpMap:grain(),bumpScale:.8,envMapIntensity:1.2}),panel=m({color:0x141617,metalness:.55,roughness:.5,envMapIntensity:.35}),
  cell=new THREE.MeshBasicMaterial({color:new THREE.Color(.55,1.22,1.40)}),soft=new THREE.MeshBasicMaterial({color:new THREE.Color(.30,.78,.90)});
  /* the case gets a dark back, so that what stands in it can be read */
  b.box(panel,1.23,1.40,.012,0,1.21,-.283);
  /* ---------- chest reactor ---------- */
  const T=heart(env,cell,soft),R=.158;T.position.set(0,1.425,.02);T.rotation.x=-9*D;g.add(T);
  /* a cover glass that only shows as a reflection */
  {const q=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.03,transparent:true,opacity:.06,envMap:env,envMapIntensity:1.1,depthWrite:false}),o=new THREE.Mesh(new THREE.SphereGeometry(R-.016,40,12,0,Math.PI*2,0,90*D).scale(1,.13,1).rotateX(90*D),q);o.position.z=.024;T.add(o)}
  /* stand, and the cables down to it */
  b.add(gun,lathe([[0,0],[.118,0],[.121,.004],[.121,.016],[.117,.020],[.060,.021],[.052,.026],[0,.026]],56),0,1.206,-.01).add(steel,lathe([[.1175,.0195],[.1195,.0205],[.1215,.0165]],56),0,1.206,-.01);
  for(const s of [-1,1])b.add(steel,sweep([[s*.030,1.228,-.03],[s*.052,1.262,-.052],[s*.088,1.300,-.034],[s*.108,1.330,.008]],()=>[.0052,.0080],{n:12,steps:20}));
  b.tube(black,[[.02,1.41,-.022],[.03,1.40,-.085],[.045,1.32,-.120],[.05,1.24,-.10],[.05,1.224,-.045]],.0042,8,30).tube(red,[[-.01,1.42,-.022],[-.005,1.40,-.095],[-.02,1.31,-.128],[-.03,1.24,-.105],[-.035,1.224,-.05]],.0034,8,30);
  const halo=sprite(glow,0x7fdcf0,.60,.085);halo.position.set(0,1.43,.06);g.add(halo);
  const on=decal(glow,0x6fd4ea,.95,.50,.13);on.rotation.x=-90*D;on.position.set(0,1.2075,.03);const bk=decal(glow,0x57c3dc,1.15,1.05,.055);bk.position.set(0,1.44,-.275);g.add(on,bk);
  for(const x of [-.36,0,.36]){const w=decal(fan,0xd4ecee,.62,.95,.11);w.position.set(x,1.44,-.274);w.rotation.z=180*D;g.add(w)}
  /* ---------- smart glasses, on the same shelf ---------- */
  const specs=glasses(env,cell);specs.group.position.set(.375,1.2055,.075);specs.group.rotation.y=-10*D;g.add(specs.group);
  /* ---------- the chip in its case, on the other side of the reactor ---------- */
  const chip=friday(env);chip.group.position.set(-.375,1.2055,.060);chip.group.rotation.y=10*D;g.add(chip.group);
  /* ---------- keys ---------- */
  const tilt=26*D,B=new THREE.Group(),k=new Batch(),keys=[];B.position.set(0,.602,.02);B.rotation.x=tilt;g.add(B);
  b.box(gun,1.17,.012,.44,0,.506,0,0,.004);
  k.box(gun,1.15,.016,.36,0,-.012,0,0,.006);{const p=new THREE.BoxGeometry(1.13,.010,.34,1,1,1),u=p.attributes.uv,q=p.attributes.position;for(let i=0;i<q.count;i++)u.setXY(i,q.getX(i)*5,q.getZ(i)*5);k.add(hide,p)}
  const N=data.vehicles.length,step=1.10/N,S=1.5,Y=.005,part=(mat,geo,x,z,y=0,ry=0)=>k.add(mat,geo.clone().scale(S,S,S),x,Y+y*S,z,0,ry),btn=(mat,w,l,x,z,X0,y,ry,r=.002)=>part(mat,slab(rect(w,l,r),.0020,.0007),X0+(x*Math.cos(ry)+z*Math.sin(ry))*S,(z*Math.cos(ry)-x*Math.sin(ry))*S-.02,y,ry);
  const ring=(X0,z,ry,r=.0125)=>{const t=new THREE.TorusGeometry(r,.00095,8,36).rotateX(90*D);part(steel,t,X0+Math.sin(ry)*z*S,Math.cos(ry)*z*S-.02,.0022);part(steel,t,X0+Math.sin(ry)*z*S+.0012,Math.cos(ry)*z*S-.02,.0038)},
    blade=(X0,ry,z0,l,w=.0072)=>{const pts=[[-w/2,0,.001],[w/2,0,.001],[w/2,-l*.90,.001],[w*.15,-l,.001],[-w/2,-l*.93,.001]];for(let i=0;i<5;i++){const y=-l*.86+i*l*.13;pts.push([-w/2+(i%2?.0004:.0021),y,.0006],[-w/2+(i%2?.0017:.0003),y+l*.065,.0006])}const s=slab(pts.map(p=>[p[0],-p[1]*-1,p[2]]),.0020,.0004);part(steel,s.translate(0,0,-z0),X0,-.066,.0030,ry);part(gun,new THREE.BoxGeometry(w*.16,.0004,l*.8).translate(w*.12,0,z0*-1+l*.45),X0,-.066,.00505,ry)};
  const strap=(X0,ry,z,mat,l=.052)=>{part(mat,slab(rect(.017,l,.007),.0036,.0012).translate(0,0,z+l/2),X0,-.066,0,ry);for(const s of [-1,1])for(let i=0;i<9;i++)part(tan,new THREE.BoxGeometry(.0005,.0004,.0024).translate(s*.0064,.0037,z+.008+i*.0046),X0,-.066,0,ry);part(steel,new THREE.CylinderGeometry(.0026,.0026,.0012,18).translate(0,.0040,z+.0085),X0,-.066,0,ry)};
  data.vehicles.forEach((v,i)=>{const x=-.55+step*(i+.5),a=[-7,5,-4,6,-5,4,-6,5][i%8]*D;keys.push({v,x});
    if(v.id==='g63'){part(gloss,slab(rect(.036,.070,.013),.0135,.004),x,-.066,0,a);part(steel,slab(rect(.0385,.0725,.0145),.0050,.0016),x,-.066,.0036,a);for(const z of [-.018,-.004,.010])btn(black,.020,.0095,0,z,x,.0128,a);ring(x,.046,a);strap(x,a,.054,hide)}
    else if(v.id==='svj'){const h=[[0,-.038,.003],[.021,-.022,.003],[.0175,.026,.003],[.008,.037,.003],[-.008,.037,.003],[-.0175,.026,.003],[-.021,-.022,.003]];part(gold,slab(h.map(([p,q,r])=>[p*1.07,q*1.05,r]),.0058,.0014),x,-.066,.0022,a);part(gloss,slab(h,.0130,.0036),x,-.066,0,a);for(const [q,z] of [[0,-.014],[-.0065,.004],[.0065,.004]])btn(gun,.0098,.0098,q,z,x,.0122,a,.003);ring(x,.047,a);strap(x,a,.055,hide)}
    else if(v.id==='f812'){part(red,slab(rect(.037,.066,.010),.0128,.0045),x,-.066,0,a);part(steel,slab(rect(.0392,.013,.003),.0140,.0030),x+Math.sin(a)*.026*S,Math.cos(a)*.026*S-.02,-.0002,a);for(const z of [-.017,-.004])btn(black,.017,.0082,0,z,x,.0120,a,.003);ring(x,.0425,a);strap(x,a,.0505,hide)}
    else if(v.id==='bmw'){part(black,slab(rect(.033,.072,.006),.0125,.0032),x,-.066,0,a);for(const s of [-1,1])part(steel,new THREE.BoxGeometry(.0024,.0052,.060).translate(s*.0166,.0062,-.002),x,-.066,0,a);part(gloss,slab(rect(.026,.026,.003),.0011,.0004),x+Math.sin(a)*-.017*S,Math.cos(a)*-.017*S-.02,.0122,a);for(const z of [.004,.015])btn(gun,.021,.0085,0,z,x,.0120,a);ring(x,.0455,a);strap(x,a,.0535,hide)}
    else if(v.id==='bent'){part(steel,slab(rect(.035,.068,.0165),.0118,.0050),x,-.066,0,a);part(hide,slab(rect(.029,.046,.012),.0024,.0010),x+Math.sin(a)*-.006*S,Math.cos(a)*-.006*S-.02,.0108,a);for(let q=0;q<28;q++){const e=q/28*Math.PI*2;part(steel,new THREE.BoxGeometry(.0011,.0050,.0011).translate(Math.cos(e)*.0177,.0056,Math.sin(e)*.0177-.0165),x,-.066,0,a)}btn(gloss,.013,.013,0,-.011,x,.0128,a,.006);ring(x,.0435,a);strap(x,a,.0515,hide)}
    else if(v.id==='must'){const bow=lathe([[.0050,-.0011],[.0125,-.0011],[.0135,0],[.0125,.0011],[.0050,.0011],[.0044,0],[.0050,-.0011]],36);part(gold,bow.translate(0,.0030,.010),x,-.066,0,a);blade(x,a,.002,.046,.0080);ring(x,.026,a,.0135);strap(x,a,.036,tan,.062)}
    else{const col=v.id==='super'?red:black;part(col,slab([[-.0125,-.014,.004],[.0125,-.014,.004],[.0150,.010,.006],[.0070,.024,.005],[-.0070,.024,.005],[-.0150,.010,.006]],.0082,.0026),x,-.066,0,a);part(steel,slab(rect(.012,.009,.002),.0092,.0020),x-Math.sin(a)*.016*S,-Math.cos(a)*.016*S-.02,-.0003,a);blade(x,a,.018,.044,.0076);ring(x,.029,a);strap(x,a,.037,hide,.056)}});
  /* a name plate under every key */
  const names=new THREE.Mesh(new THREE.PlaneGeometry(1.10,.040).rotateX(-90*D),new THREE.MeshStandardMaterial({envMap:env,envMapIntensity:.5,metalness:.6,roughness:.45,transparent:true,emissive:0xffffff,emissiveIntensity:.42}));
  names.material.map=names.material.emissiveMap=paint(2816,102,(x,W,H)=>{x.clearRect(0,0,W,H);const w=W/N;data.vehicles.forEach((v,i)=>{x.fillStyle='#17191b';x.beginPath();x.roundRect(i*w+12,4,w-24,H-8,8);x.fill();x.strokeStyle='#4d5357';x.lineWidth=2;x.stroke();const [a,...r]=v.name.split(' ');x.textAlign='center';x.textBaseline='middle';x.fillStyle='#8d969b';x.font=`500 30px ${F}`;x.fillText(a,(i+.5)*w,31);x.fillStyle='#dfe5e7';x.font=`600 37px ${F}`;let s=37;while(x.measureText(r.join(' ')).width>w-44&&s>22)x.font=`600 ${--s}px ${F}`;x.fillText(r.join(' '),(i+.5)*w,69)})},{text:true});
  names.position.set(0,.0085,.142);B.add(names);k.build(B);b.build(g);
  B.updateWorldMatrix(true,false);return {keys:keys.map(({v,x})=>({v,at:B.localToWorld(V(x,.02,0))})),w:step,heart:T,specs,chip}}
