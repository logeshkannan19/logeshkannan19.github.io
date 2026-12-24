/* Robot arms, the engineering bench, the research glass and the vault: all modelled here from simple shapes. */
import {THREE,D,M,Batch,loft,rand} from './kit.js';
/* Six-joint workshop arm */
export function robot(scale=1,col=M.iron){
  const root=new THREE.Group(),J=[],grp=(p,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);J.push(o);return o};root.scale.setScalar(scale);
  let b=new Batch();b.box(M.steelDark,.62,.08,.62,0,.04,0,0,.02).cyl(col,.24,.27,.2,0,.18,0).add(col,new THREE.TorusGeometry(.245,.018,8,40),0,.28,0,90*D);for(let i=0;i<8;i++)b.cyl(M.chrome,.014,.014,.02,Math.cos(i*45*D)*.255,.09,Math.sin(i*45*D)*.255);b.build(root);
  const j1=grp(root,0,.29,0);b=new Batch();b.cyl(col,.21,.23,.14,0,.07,0).box(col,.13,.34,.3,-.13,.27,0,0,.04).box(col,.13,.34,.3,.13,.27,0,0,.04).cyl(M.chrome,.09,.09,.41,0,.34,0,0,0,90*D).cyl(M.steelDark,.115,.115,.05,.215,.34,0,0,0,90*D).cyl(M.steelDark,.115,.115,.05,-.215,.34,0,0,0,90*D).box(M.steelDark,.16,.2,.22,0,.22,-.2,0,.03);b.build(j1);
  const j2=grp(j1,0,.34,0);b=new Batch();b.add(col,loft([[-.12,.06,.1,4],[0,.075,.13,4],[.2,.07,.1,4],[.62,.062,.08,4],[.78,.075,.12,4],[.9,.05,.08,3.5]]));for(const s of [-1,1]){b.cyl(M.iron,.042,.042,.36,s*.1,.22,-.13,.12).bar(M.chrome,[s*.1,.38,-.11],[s*.1,.66,-.06],.02)}b.cyl(M.chrome,.075,.075,.22,0,.78,0,0,0,90*D).tube(M.rubber,[[.09,0,.11],[.13,.3,.17],[.12,.6,.13],[.09,.78,.06]],.013).tube(M.rubber,[[.06,.02,.13],[.09,.34,.2],[.08,.62,.14],[.05,.8,.08]],.01);b.build(j2);
  const j3=grp(j2,0,.78,0);b=new Batch();b.box(col,.2,.19,.3,0,.03,.02,0,.05).add(col,(q=>(q.rotateX(90*D),q))(loft([[.12,.085,.085,3],[.24,.07,.07,2.5],[.52,.058,.058,2.3],[.62,.07,.07,2.3]])),0,.05,0).cyl(M.steelDark,.074,.074,.05,0,.05,.36,90*D).box(M.steelDark,.12,.1,.2,0,.17,-.05,0,.02).tube(M.rubber,[[0,.2,.03],[0,.24,.24],[0,.17,.45],[0,.1,.6]],.011);b.build(j3);
  const j4=grp(j3,0,.05,.64);b=new Batch();b.cyl(M.steelDark,.066,.066,.07,0,0,.03,90*D).add(col,new THREE.SphereGeometry(.07,24,16),0,0,.1).cyl(M.chrome,.035,.035,.17,0,0,.1,0,0,90*D);b.build(j4);
  const j5=grp(j4,0,0,.1);b=new Batch();b.cyl(M.steelDark,.05,.06,.1,0,0,.1,90*D).cyl(M.chrome,.058,.058,.018,0,0,.155,90*D).box(M.iron,.16,.05,.05,0,0,.19,0,.012);b.build(j5);
  const claws=[-1,1].map(s=>{const o=new THREE.Group();o.position.set(s*.05,0,.2);j5.add(o);const c=new Batch();c.box(M.steel,.018,.05,.1,s*.012,0,.05,s*.24,.005).box(M.steel,.016,.042,.08,s*.014,0,.13,-s*.35,.005).box(M.rubber,.008,.034,.04,s*.0,0,.155,-s*.1);c.build(o);return o});
  const tip=new THREE.PointLight(0x9fe8ff,0,1.6,2);tip.position.set(0,0,.36);j5.add(tip);
  const pose=(a,b2,c,d,e,o=.3)=>{j1.rotation.y=a;j2.rotation.x=b2;j3.rotation.x=c;j4.rotation.x=d;j5.rotation.z=e;claws[0].rotation.y=-o*.5;claws[1].rotation.y=o*.5};
  pose(0,.35,.9,.5,0);return {root,pose,tip}}

/* Engineering bench: steel table, gears, a half-built mechanism, spools and tools */
export function bench(scene,x,z,ry){
  const g=new THREE.Group(),b=new Batch();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const h=.9;
  b.box(M.steel,2.5,.05,.95,0,h,0,0,.006).box(M.steelDark,2.4,.03,.85,0,.28,0);for(const i of [-1,1])for(const k of [-1,1])b.box(M.steelDark,.06,h-.02,.06,i*1.18,h/2-.02,k*.41,0,.005);
  b.box(M.steelDark,2.5,.75,.04,0,1.32,-.46,0,.01);for(let i=0;i<46;i++)b.cyl(M.black,.006,.006,.05,-1.15+(i%23)*.105,1.12+(i/23|0)*.35,-.44,90*D,0,0,8);
  for(let i=0;i<9;i++){const L=.14+rand()*.14,px=-1+i*.24;b.box(i%3?M.steelDark:M.red,.022,L,.012,px,1.52-L/2,-.425,0,.004).cyl(M.chrome,.02,.02,.012,px,1.52-L,-.425,90*D)}
  const gear=(r,t,n,px,py,pz,rx=0,m=M.steelDark)=>{const s=new THREE.Shape();for(let i=0;i<n*4;i++){const a=i/(n*4)*Math.PI*2,q=(i%4<2)?r:r*.88;i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(q,0)}s.closePath();const o=new THREE.Path();o.absarc(0,0,r*.3,0,7,true);s.holes.push(o);b.add(m,new THREE.ExtrudeGeometry(s,{depth:t,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:1,curveSegments:8}),px,py,pz,rx)};
  gear(.12,.05,30,.78,h+.08,.14,-90*D);gear(.085,.04,22,.8,h+.14,.13,-90*D,M.steel);gear(.07,.03,18,.55,h+.06,.26,-90*D,M.copper);
  for(let i=0;i<3;i++)b.cyl(M.steel,.1-i*.022,.1-i*.022,.045,-.9,h+.05+i*.045,.18).cyl([M.copper,M.red,M.steelDark][i],.045,.045,.07,-.55+i*.13,h+.06,.3,0,0,0).cyl(M.black,.058,.058,.008,-.55+i*.13,h+.1,.3).cyl(M.black,.058,.058,.008,-.55+i*.13,h+.024,.3);
  b.tube(M.rubber,[[.1,h+.035,.3],[.3,h+.035,.38],[.42,h+.035,.24],[.26,h+.035,.18],[.12,h+.035,.26]],.007).tube(M.red,[[.0,h+.035,.34],[.2,h+.035,.42],[.36,h+.035,.34],[.5,h+.035,.4]],.005);
  /* the piece being built: a mechanical forearm on a stand */
  b.cyl(M.black,.1,.12,.03,0,h+.04,0).cyl(M.steelDark,.02,.02,.2,0,h+.14,0);
  b.add(M.steel,loft([[0,.05,.05,3],[.05,.062,.06,3],[.2,.075,.07,2.8],[.32,.06,.055,3],[.36,.045,.04,3]]),0,h+.24,0,.25);for(const s of [-1,1]){b.bar(M.chrome,[s*.06,h+.3,.03],[s*.05,h+.55,.1],.008).tube(M.copper,[[s*.04,h+.28,.05],[s*.075,h+.42,.1],[s*.04,h+.58,.14]],.005)}
  for(let i=0;i<4;i++)b.box(M.steelDark,.02,.09,.022,-.036+i*.024,h+.66,.155,0,.006,.35).box(M.steel,.018,.055,.02,-.036+i*.024,h+.725,.19,0,.005,.75);b.box(M.steelDark,.022,.075,.022,.066,h+.6,.145,-.6,.006,.5).box(M.steel,.1,.1,.036,0,h+.595,.13,0,.01,.3).box(M.steelDark,.108,.018,.044,0,h+.633,.143,0,.005,.3);
  b.build(g);return g}

/* Research glass: a lit cabinet with shelves */
export function vitrine(scene,x,z,ry){const g=new THREE.Group(),b=new Batch();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  b.box(M.steelDark,1.3,.5,.6,0,.25,0,0,.015).box(M.steelDark,1.3,.06,.6,0,1.95,0,0,.01);for(const i of [-1,1])for(const k of [-1,1])b.box(M.steelDark,.025,1.45,.025,i*.63,1.22,k*.28);b.box(M.cool,1.2,.012,.02,0,1.915,.26).box(M.cool,1.2,.012,.02,0,1.915,-.24);
  b.box(M.glass,1.25,1.42,.008,0,1.21,.285).box(M.glass,.008,1.42,.55,.63,1.21,0).box(M.glass,.008,1.42,.55,-.63,1.21,0).box(M.glass,1.22,.01,.52,0,1.2,0);
  b.build(g);return g}

/* Document vault: a round door set in the far wall */
export function vault(scene,x,y,z){const g=new THREE.Group(),b=new Batch();g.position.set(x,y,z);scene.add(g);
  b.box(M.steelDark,2.5,2.5,.12,0,0,.06,0,.03).add(M.steelDark,new THREE.TorusGeometry(1.03,.09,16,72),0,0,.14).add(M.cyan,new THREE.TorusGeometry(.925,.011,8,96),0,0,.17);for(let i=0;i<16;i++)b.cyl(M.steel,.032,.032,.05,Math.cos(i*22.5*D)*1.03,Math.sin(i*22.5*D)*1.03,.24,90*D);b.build(g);
  const door=new THREE.Group(),q=new Batch();door.position.z=.16;g.add(door);q.cyl(M.steel,.9,.9,.14,0,0,0,90*D,0,0,72).cyl(M.steelDark,.7,.74,.06,0,0,.09,90*D,0,0,72).cyl(M.steel,.34,.38,.07,0,0,.14,90*D,0,0,48);for(let i=0;i<8;i++){const a=i*45*D;q.box(M.steelDark,.09,.2,.05,Math.sin(a)*.8,Math.cos(a)*.8,.085,0,.01,0,-a)}
  q.add(M.chrome,new THREE.TorusGeometry(.25,.02,12,48),0,0,.27).cyl(M.chrome,.05,.05,.16,0,0,.22,90*D);for(let i=0;i<5;i++){const a=i*72*D;q.bar(M.chrome,[0,0,.27],[Math.cos(a)*.34,Math.sin(a)*.34,.27],.012).add(M.black,new THREE.SphereGeometry(.026,16,12),Math.cos(a)*.34,Math.sin(a)*.34,.27)}q.build(door);return {group:g,door}}
