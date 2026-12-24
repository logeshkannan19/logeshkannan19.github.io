/* Robot arms, the engineering bench, the research glass and the vault: all modelled here from simple shapes. */
import {THREE,V,D,M,Batch,loft,lathe,rand,paint,lamps,wear} from './kit.js';
import {sweep} from './chair.js';
/* Six-joint workshop arm */
export function robot(scale=1,col=M.iron,o0={}){
  const root=new THREE.Group(),J=[],grp=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);J.push(o);return o};root.scale.setScalar(scale);
  let b=new Batch();b.box(M.steelDark,.62,.08,.62,0,.04,0,0,.02).cyl(col,.24,.27,.2,0,.18,0).add(col,new THREE.TorusGeometry(.245,.018,8,40),0,.28,0,90*D);for(let i=0;i<8;i++)b.cyl(M.chrome,.014,.014,.02,Math.cos(i*45*D)*.255,.09,Math.sin(i*45*D)*.255);b.build(root,o0);
  const j1=grp(root,0,.29,0);b=new Batch();b.cyl(col,.21,.23,.14,0,.07,0).box(col,.13,.34,.3,-.13,.27,0,0,.04).box(col,.13,.34,.3,.13,.27,0,0,.04).cyl(M.chrome,.09,.09,.41,0,.34,0,0,0,90*D).cyl(M.steelDark,.115,.115,.05,.215,.34,0,0,0,90*D).cyl(M.steelDark,.115,.115,.05,-.215,.34,0,0,0,90*D).box(M.steelDark,.16,.2,.22,0,.22,-.2,0,.03);b.build(j1,o0);
  const j2=grp(j1,0,.34,0);b=new Batch();b.add(col,loft([[-.12,.06,.1,4],[0,.075,.13,4],[.2,.07,.1,4],[.62,.062,.08,4],[.78,.075,.12,4],[.9,.05,.08,3.5]]));for(const s of [-1,1]){b.cyl(M.iron,.042,.042,.36,s*.1,.22,-.13,.12).bar(M.chrome,[s*.1,.38,-.11],[s*.1,.66,-.06],.02)}b.cyl(M.chrome,.075,.075,.22,0,.78,0,0,0,90*D).tube(M.rubber,[[.09,0,.11],[.13,.3,.17],[.12,.6,.13],[.09,.78,.06]],.013).tube(M.rubber,[[.06,.02,.13],[.09,.34,.2],[.08,.62,.14],[.05,.8,.08]],.01);b.build(j2,o0);
  const j3=grp(j2,0,.78,0);b=new Batch();b.box(col,.2,.19,.3,0,.03,.02,0,.05).add(col,(q=>(q.rotateX(90*D),q))(loft([[.12,.085,.085,3],[.24,.07,.07,2.5],[.52,.058,.058,2.3],[.62,.07,.07,2.3]])),0,.05,0).cyl(M.steelDark,.074,.074,.05,0,.05,.36,90*D).box(M.steelDark,.12,.1,.2,0,.17,-.05,0,.02).tube(M.rubber,[[0,.2,.03],[0,.24,.24],[0,.17,.45],[0,.1,.6]],.011);b.build(j3,o0);
  const j4=grp(j3,0,.05,.64);b=new Batch();b.cyl(M.steelDark,.066,.066,.07,0,0,.03,90*D).add(col,new THREE.SphereGeometry(.07,24,16),0,0,.1).cyl(M.chrome,.035,.035,.17,0,0,.1,0,0,90*D);b.build(j4,o0);
  const j5=grp(j4,0,0,.1);b=new Batch();b.cyl(M.steelDark,.05,.06,.1,0,0,.1,90*D).cyl(M.chrome,.058,.058,.018,0,0,.155,90*D).box(M.iron,.16,.05,.05,0,0,.19,0,.012);b.build(j5,o0);
  const claws=[-1,1].map(s=>{const o=new THREE.Group();o.position.set(s*.05,0,.2);j5.add(o);const c=new Batch();c.box(M.steel,.018,.05,.1,s*.012,0,.05,s*.24,.005).box(M.steel,.016,.042,.08,s*.014,0,.13,-s*.35,.005).box(M.rubber,.008,.034,.04,s*.0,0,.155,-s*.1);c.build(o,o0);return o});
  const tip=new THREE.PointLight(0x9fe8ff,0,1.6,2);tip.position.set(0,0,.36);j5.add(tip);
  const pose=(a,b2,c,d,e,o=.3)=>{j1.rotation.y=a;j2.rotation.x=b2;j3.rotation.x=c;j4.rotation.x=d;j5.rotation.z=e;claws[0].rotation.y=-o*.5;claws[1].rotation.y=o*.5};
  pose(0,.35,.9,.5,0);return {root,pose,tip}}

/* Engineering bench: steel table, gears, a half-built mechanism, spools and tools */
/* where the gauntlet stands on it */
export const GX=.640,GZ=-.250;
export function bench(scene,x,z,ry){
  const g=new THREE.Group(),b=new Batch();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const h=.9;
  /* the top: old steel, dull from years of work */const top=wear(new THREE.MeshStandardMaterial({color:0x74797c,metalness:.9,roughness:.56}),.22,.34,.30,.18),low=.295;b.box(top,2.5,.05,.95,0,h,0,0,.006).box(M.steelDark,2.4,.03,.85,0,.28,0);for(const i of [-1,1])for(const k of [-1,1])b.box(M.steelDark,.06,h-.02,.06,i*1.18,h/2-.02,k*.41,0,.005);
  /* punched board with the hand tools on it */
  const holes=paint(64,64,(x)=>{x.fillStyle='#34383a';x.fillRect(0,0,64,64);x.fillStyle='#4a4f52';x.beginPath();x.arc(32,33.5,7.6,0,7);x.fill();x.fillStyle='#050606';x.beginPath();x.arc(32,32,6.6,0,7);x.fill()},{repeat:[50,15]}),board=new THREE.MeshStandardMaterial({map:holes,metalness:.45,roughness:.55});
  b.box(M.steelDark,2.5,.75,.03,0,1.32,-.465,0,.006).add(board,new THREE.PlaneGeometry(2.46,.71),0,1.32,-.449).box(M.steel,2.5,.018,.05,0,1.70,-.46,0,.004);
  const cut=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.0012,bevelSize:.0012,bevelSegments:2,curveSegments:14}),hook=(x,y)=>b.cyl(M.chrome,.0028,.0028,.040,x,y,-.430,90*D,0,0,8);
  /* combination spanners, large to small */
  for(let i=0;i<7;i++){const k=1-i*.085,x=-1.12+i*.085,y=1.60,L=.235*k,r=.0175*k,w=.0062*k,a=new THREE.Shape(),c=new THREE.Shape(),e=33*D;a.absarc(0,0,r*.92,0,7,false);{const o=new THREE.Path();for(let q=0;q<12;q++){const t=q*30*D,u=r*(q%2?.60:.54);q?o.lineTo(Math.cos(t)*u,Math.sin(t)*u):o.moveTo(u,0)}o.closePath();a.holes.push(o)}
    c.moveTo(-r*.55,-r*.95);c.lineTo(-r*.55,r*.12);c.lineTo(r*.55,r*.12);c.lineTo(r*.55,-r*.95);c.absarc(0,0,r*1.12,-90*D+e,270*D-e,false);c.closePath();
    b.add(M.chrome,cut(a,.0065*k),x,y,-.430).add(M.chrome,cut(c,.0060*k),x,y-L,-.430,0,0,15*D).box(M.chrome,w*2,L-r*1.7,.0052,x,y-L/2,-.4265,0,.0022);hook(x,y+r*.35)}
  /* screwdrivers */
  for(let i=0;i<4;i++){const x=-.42+i*.075,y=1.585,L=[.15,.13,.17,.11][i],m=i%2?M.red:M.black;b.add(m,lathe([[0,0],[.0095,0],[.0125,.006],[.0128,.030],[.0105,.044],[.0125,.062],[.0128,.088],[.0095,.099],[0,.100]],7),x,y-.05,-.424).cyl(M.chrome,.0032,.0032,L,x,y-.05-L/2,-.424,0,0,0,12).box(M.chrome,.0075,.012,.0022,x,y-.05-L,-.424);b.box(M.steelDark,.034,.006,.034,x,y-.055,-.428,0,.002)}
  /* hammer, and two pairs of pliers */
  b.add(M.black,loft([[-.27,.010,.0135,2.4],[-.20,.0115,.0155,2.4],[-.10,.0095,.0125,2.4],[0,.0085,.011,2.4]]),.02,1.615,-.420).box(M.steelDark,.105,.028,.026,.02,1.622,-.420,0,.006).cyl(M.steel,.0165,.0165,.026,.080,1.622,-.420,0,0,90*D,20).box(M.steel,.036,.010,.024,-.045,1.620,-.420,0,.004,0,.12);hook(.02,1.60);
  for(const [x,k] of [[.20,1],[.315,.84]]){for(const s of [-1,1])b.add(M.red,sweep([[x+s*.004*k,1.560,-.424],[x+s*.015*k,1.535,-.424],[x+s*.024*k,1.490,-.424],[x+s*.017*k,1.430,-.424]],t=>[.0056*k,.0050*k],{n:10,steps:16,up:V(0,0,1)})).add(M.steelDark,loft([[0,.0075*k,.0055,3],[.024*k,.0068*k,.0050,3],[.052*k,.0026*k,.0036,3]]),x+s*.0058*k,1.565,-.424);b.cyl(M.chrome,.0072*k,.0072*k,.015,x,1.562,-.424,90*D,0,0,16);hook(x,1.552)}
  /* measuring rule and a coil of cable */
  b.box(M.steel,.60,.030,.0022,.76,1.565,-.440,0,.001);for(let i=0;i<31;i++)b.box(M.black,.0008,i%5?.007:.012,.0006,.475+i*.019,1.578-(i%5?.0035:.006),-.4385);for(const x of [.50,1.02])hook(x,1.583);
  for(let i=0;i<5;i++)b.add(M.rubber,new THREE.TorusGeometry(.072+i%2*.005,.0045,8,44),.62+i*.0012,1.395-i*.001,-.432+i*.0052,0,0,i*.4);hook(.62,1.462);
  const gear=(r,t,n,px,py,pz,rx=0,m=M.steelDark)=>{const s=new THREE.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,q=(i%4<2)?r:r*.88;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)}s.closePath();const o=new THREE.Path();o.absarc(0,0,r*.3,0,7,true);s.holes.push(o);b.add(m,new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:1,curveSegments:8}),px,py,pz,rx)};
  /* what is not needed lies on the shelf below */gear(.12,.05,30,.78,low+.002,.14,-90*D);gear(.085,.04,22,.8,low+.056,.13,-90*D,M.steel);gear(.07,.03,18,.55,low+.002,.26,-90*D,M.copper);
  for(let i=0;i<3;i++)b.cyl(M.steel,.1-i*.022,.1-i*.022,.045,-.9,low+.023+i*.045,.18).cyl([M.copper,M.red,M.steelDark][i],.045,.045,.07,-.55+i*.13,low+.043,.3,0,0,0).cyl(M.black,.058,.058,.008,-.55+i*.13,low+.082,.3).cyl(M.black,.058,.058,.008,-.55+i*.13,low+.004,.3);
  /* the piece being built: a gauntlet on a stand, the armor itself comes from the suits */
  b.add(M.black,lathe([[0,0],[.115,0],[.118,.004],[.114,.020],[.070,.026],[.030,.034],[0,.034]],44),GX,h+.025,GZ).cyl(M.steelDark,.013,.013,.09,GX,h+.10,GZ).add(M.steelDark,lathe([[0,.0],[.034,.0],[.050,.012],[.053,.046],[.049,.048],[.046,.016],[0,.010]],36),GX,h+.14,GZ);
  /* a long lamp on two arms over the board: it lights the tools, the bench top and nothing else */
  for(const u of [-.86,.86])b.bar(M.steelDark,[u,1.69,-.46],[u,2.02,-.40],.009).bar(M.steelDark,[u,2.02,-.40],[u,2.00,-.12],.009);
  b.box(M.iron,1.96,.050,.105,0,1.985,-.105,0,.012,.35).box(M.shop,1.86,.010,.052,0,1.958,-.114,0,0,.35).tube(M.rubber,[[.90,1.99,-.12],[1.02,1.90,-.30],[1.10,1.66,-.44],[1.16,1.30,-.455],[1.18,.93,-.45]],.006,8);
  g.updateMatrixWorld(true);const lit=lamps([-.72,-.24,.24,.72].map(u=>g.localToWorld(V(u,1.93,-.115)).toArray()),[2.3,2.7,2.7]);
  b.build(g,{lamps:lit});g.userData.lamp=lit.k;g.userData.lit=lit;return g}

/* Research glass: a lit cabinet with shelves */
export function vitrine(scene,x,z,ry){const g=new THREE.Group(),b=new Batch();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  b.box(M.steelDark,1.3,.5,.6,0,.25,0,0,.015).box(M.steelDark,1.3,.06,.6,0,1.95,0,0,.01);for(const i of [-1,1])for(const k of [-1,1])b.box(M.steelDark,.025,1.45,.025,i*.63,1.22,k*.28);b.box(M.cool,1.2,.012,.02,0,1.915,.26).box(M.cool,1.2,.012,.02,0,1.915,-.24);
  /* clear panes: hardly any colour of their own, only what they reflect, and the greenish light that gathers in a cut edge */
  const pane=new THREE.MeshPhysicalMaterial({color:0x020303,roughness:.02,transparent:true,opacity:.085,envMapIntensity:.8,depthWrite:false}),edge=new THREE.MeshStandardMaterial({color:0x16302c,roughness:.25,emissive:0x2c6a62,emissiveIntensity:.17});
  b.box(pane,1.25,1.42,.008,0,1.21,.285).box(pane,.008,1.42,.55,.63,1.21,0).box(pane,.008,1.42,.55,-.63,1.21,0).box(pane,1.22,.01,.52,0,1.2,0).box(edge,1.22,.0085,.003,0,1.2,.2605).box(edge,.003,.0085,.52,.6105,1.2,0).box(edge,.003,.0085,.52,-.6105,1.2,0);
  b.build(g);return g}

/* Document vault: a round door set in the far wall */
export function vault(scene,x,y,z){const g=new THREE.Group(),b=new Batch();g.position.set(x,y,z);scene.add(g);
  b.box(M.steelDark,2.5,2.5,.12,0,0,.06,0,.03).add(M.steelDark,new THREE.TorusGeometry(1.03,.09,16,72),0,0,.14).add(M.cyan,new THREE.TorusGeometry(.925,.011,8,96),0,0,.17);for(let i=0;i<16;i++)b.cyl(M.steel,.032,.032,.05,Math.cos(i*22.5*D)*1.03,Math.sin(i*22.5*D)*1.03,.24,90*D);b.build(g);
  const door=new THREE.Group(),q=new Batch();door.position.z=.16;g.add(door);q.cyl(M.steel,.9,.9,.14,0,0,0,90*D,0,0,72).cyl(M.steelDark,.7,.74,.06,0,0,.09,90*D,0,0,72).cyl(M.steel,.34,.38,.07,0,0,.14,90*D,0,0,48);for(let i=0;i<8;i++){const a=i*45*D;q.box(M.steelDark,.09,.2,.05,Math.sin(a)*.8,Math.cos(a)*.8,.085,0,.01,0,-a)}
  q.add(M.chrome,new THREE.TorusGeometry(.25,.02,12,48),0,0,.27).cyl(M.chrome,.05,.05,.16,0,0,.22,90*D);for(let i=0;i<5;i++){const a=i*72*D;q.bar(M.chrome,[0,0,.27],[Math.cos(a)*.34,Math.sin(a)*.34,.27],.012).add(M.black,new THREE.SphereGeometry(.026,16,12),Math.cos(a)*.34,Math.sin(a)*.34,.27)}q.build(door);return {group:g,door}}
