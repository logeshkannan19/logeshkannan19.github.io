/* On the engineering bench: a complete pair of armored legs lies in padded holders, and one robot works on it. It takes a plate off, lays it in the tray, welds inside, puts the plate back and closes the seam. Then the next plate.
   Everything is measured in the bench's own space: x along the bench, y up, z towards the visitor. */
import {THREE,V,D,M,Batch,clamp,mix,glow,decal,wear,lathe} from './kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {parts} from './vehicles.js';
import {finish} from './table.js';
import {sparks} from './shop.js';
import {sweep} from './chair.js';
import {soft} from './cabinet.js';
const ease=x=>x*x*x*(x*(x*6-15)+10),TAU=Math.PI*2,go=(k,a,b)=>ease(clamp((k-a)/(b-a)));
/* where things are: the bench top, the line through the middle of the legs, both legs, the robot and the tray */
const TOP=.925,AX=1.062,X0=-1.07,NEAR=.300,FAR=.052,S=.60,BASE=[-.315,-.268],TRAY=[.205,.165],JOB=28.5;

export function operation(g,arm){
  const lamps=g.userData.lit;
  /* a leg lies on its back: what was up points along the bench, what was in front looks at the ceiling */
  const lie=new THREE.Matrix4().makeBasis(V(0,0,1),V(1,0,0),V(0,1,0)),onLeg=(x,y,z,Z=NEAR)=>V(X0+y,AX+z,Z+x),leg=[NEAR,FAR].map((z,i)=>{const o=new THREE.Group();o.quaternion.setFromRotationMatrix(lie);o.position.set(X0,AX,z);o.scale.x=i?-1:1;g.add(o);return o});
  const metal=lamps.on(finish()),lamp=new THREE.Vector4(1,.35,0,0);metal.userData.u.lamp.value=lamp;
  /* ---------- mat, holders, tray, cables ---------- */
  const b=new Batch(),mat=wear(new THREE.MeshStandardMaterial({color:0x141618,roughness:.88}),.10,.16,.30,.22),pad=wear(new THREE.MeshStandardMaterial({color:0x1d1e20,roughness:.93}),.08,.05,.35,.20),dark=[],shade=(w,d,x,y,z,k=.9)=>{const q=new THREE.PlaneGeometry(w,d).rotateX(-90*D);q.translate(x,y,z);q.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:4},()=>[0,0,0,k]).flat(),4));dark.push(q)};
  b.box(mat,1.20,.006,.555,-.545,TOP+.003,.183,0,.003);
  const cradle=(x,z,r,h)=>{const c=AX-TOP-.006,s=new THREE.Shape(),w=r+.022,a0=Math.asin(clamp((c-h)/(r+.006))),y0=TOP+.006;s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(Math.cos(a0)*(r+.006),h);s.absarc(0,c,r+.006,-a0,Math.PI+a0,true);s.lineTo(-w,h);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.050,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelOffset:-.002,bevelSegments:2,curveSegments:24});e.translate(0,0,-.025);b.add(M.steelDark,e,x,y0,z,0,90*D);
    /* a strip of dark foam where the armor rests */const p=[];for(let i=0;i<=10;i++){const a=Math.PI+a0+(Math.PI-2*a0)*i/10;p.push([x,y0+c+Math.sin(a)*(r+.004),z+Math.cos(a)*(r+.004)])}b.add(pad,sweep(p,()=>[.029,.0052],{n:12,steps:26,e:5,up:V(1,0,0)}));shade(.13,w*2+.09,x,y0+.0015,z)};
  for(const z of [NEAR,FAR]){cradle(X0+.300,z,.092,.060);cradle(X0+.800,z,.114,.072)}
  /* the steel tray for the plate that is off */
  {const [x,z]=TRAY,w=.42,d=.33;b.box(M.steel,w,.006,d,x,TOP+.006,z,0,.002).box(pad,w-.03,.004,d-.03,x,TOP+.011,z);for(const u of [-1,1])b.box(M.steel,w,.022,.005,x,TOP+.014,z+u*d/2,0,.002).box(M.steel,.005,.022,d,x+u*w/2,TOP+.014,z,0,.002);shade(w+.12,d+.12,x,TOP+.0012,z,.8)}
  /* power and data: two cables from the hips to the back of the bench */
  for(const [z,m,r,dx] of [[NEAR,M.rubber,.0075,.012],[FAR,M.rubber,.0075,-.020],[NEAR,M.red,.0042,.034]])b.tube(m,[[X0+.93,AX-.01,z+dx*.4],[X0+1.02,AX-.02,z-.01+dx],[X0+1.085,TOP+.060,z*.6+dx-.06],[-.030+dx,TOP+.012,-.090+dx],[-.020+dx*2,TOP+.010,-.260],[.010+dx*2,TOP+.010,-.468]],r,10,60);
  shade(.42,.42,BASE[0],TOP+.0075,BASE[1]+.03,.95);shade(1.02,.27,X0+.50,TOP+.0072,NEAR,.62);shade(1.02,.27,X0+.50,TOP+.0072,FAR,.62);
  b.build(g,{cast:false,lamps});{const q=mergeGeometries(dark),m=new THREE.Mesh(q,new THREE.MeshBasicMaterial({map:soft(),vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));m.renderOrder=2;g.add(m)}
  /* ---------- the robot, bolted to the bench ---------- */
  arm.root.position.set(BASE[0],TOP,BASE[1]);arm.root.rotation.y=0;g.add(arm.root);const hand=arm.tip.parent,nozzle=new THREE.Object3D(),torch=new THREE.Group();hand.add(torch);
  {const c=new Batch();c.box(M.iron,.050,.034,.050,0,.060,.205,0,.008).cyl(M.steelDark,.0175,.0175,.030,0,.060,.236,90*D,0,0,20).tube(M.rubber,[[0,.074,.215],[0,.125,.150],[0,.130,.02],[0,.095,-.075]],.0075,10,24);c.build(hand,{lamps});/* the torch slides out of its guide to weld, and back when the claws take hold */const t=new Batch();t.cyl(M.steel,.0115,.0115,.170,0,.060,.255,90*D,0,0,20).cyl(M.steelDark,.0135,.0135,.020,0,.060,.335,90*D,0,0,20).cyl(M.copper,.0050,.0095,.050,0,.060,.365,90*D,0,0,18);t.build(torch,{lamps});nozzle.position.set(0,.060,.390);torch.add(nozzle);
    const r=new Batch();for(const u of [-1,1])for(const v of [-1,1])r.cyl(M.chrome,.020,.020,.020,u*.265,.086,v*.265,0,0,0,6);r.build(arm.root,{lamps})}
  arm.root.traverse(o=>{if(o.isMesh)o.castShadow=false});arm.tip.color.set(0xffa45c);arm.tip.distance=1.5;/* the light sits under the nozzle, so it lights the leg and not the claws */torch.add(arm.tip);arm.tip.position.set(0,.060,.430);
  const L1=.78,L2=.64,TOOL=.40,q=V(),P=V(),to=V(),st={pitch:1.1,open:.5,torch:0};
  /* with the torch out it is the tip of the torch that has to be in the right place, not the claws */
  const aim=()=>{reach();torch.position.z=mix(-.085,.045,st.torch);if(st.torch<.001)return;arm.root.updateMatrixWorld(true);nozzle.getWorldPosition(P);g.worldToLocal(P);to.addScaledVector(P.sub(to),-st.torch);reach()};
  /* shoulder, elbow and wrist from the place the tool has to touch */
  const reach=()=>{q.copy(to).sub(arm.root.position).divideScalar(S);const yaw=Math.atan2(q.x,q.z),r=Math.hypot(q.x,q.z),h=q.y-.63,f=st.pitch;let wr=r-TOOL*Math.cos(f),wh=h+TOOL*Math.sin(f),d=Math.hypot(wr,wh);const m=clamp(d,.34,L1+L2-.03);wr*=m/d;wh*=m/d;d=m;const G=Math.atan2(wr,wh),B=G-Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),er=Math.sin(B)*L1,eh=Math.cos(B)*L1,T=Math.atan2(-(wh-eh),wr-er);/* the claws stay square to the leg, whichever way the arm points */arm.pose(yaw,B,T-B,f-T,yaw+90*D,st.open)};
  /* ---------- the plates that come off. c: middle on the leg, edge: where the claws hold it, rest: how high it lies in the tray ---------- */
  const plate=(k,c,edge,rest,inside,seam)=>({k,c:V(...c),edge:V(edge[0],0,edge[1]),o:new THREE.Group(),home:onLeg(...c),tray:V(TRAY[0],TOP+.014+rest,TRAY[1]),inside:inside.map(p=>onLeg(...p)),seam:seam.map(p=>onLeg(...p))});
  const A=[plate(4,[0,.300,.050],[.074,-.034],.059,[[0,.385,.056],[0,.335,.056],[0,.255,.054],[0,.205,.054]],[[.078,.195,.012],[.078,.405,.012]]),plate(1,[0,.785,.055],[.106,-.036],.080,[[0,.880,.070],[0,.820,.070],[0,.745,.066],[0,.690,.066]],[[.112,.675,.016],[.112,.885,.016]])];
  let hub=null,ready=false;
  const fill=buf=>{const p=parts(buf),one=l=>new THREE.Mesh(mergeGeometries(l),metal),whole=one([0,1,2,3,4,5,6,7].map(i=>p[i])),frame=one([0,2,3,5,6].map(i=>p[i]));whole.castShadow=frame.castShadow=whole.receiveShadow=frame.receiveShadow=true;leg[1].add(whole);leg[0].add(frame);
    hub=new THREE.Group();const h=new THREE.Mesh(p[7],metal);hub.position.y=.515;h.position.y=-.515;hub.add(h);leg[0].add(hub);for(const a of A){const m=new THREE.Mesh(p[a.k],metal);m.position.copy(a.c).negate();a.o.quaternion.copy(leg[0].quaternion);const t=new THREE.Group();t.add(m);a.o.add(t);a.o.position.copy(a.home);m.receiveShadow=true;g.add(a.o)}ready=true};
  /* ---------- the work, second by second ---------- */
  const B=V(),up=(f,h)=>o=>{f(o);o.y+=h;return o},grab=a=>o=>o.set(a.edge.y,a.edge.z,a.edge.x).add(a.o.position),spot=(p,h=.012)=>o=>{o.copy(p);o.y+=h;return o},REST=o=>o.set(-.36,1.53,.215);
  const WAY=[],WELD=[],HOLD=[],TORCH=[];A.forEach((a,i)=>{const T=i*JOB,G=grab(a),O=up(G,.13),[p,r,s,u]=a.inside.map(v=>spot(v)),[e,f]=a.seam.map(v=>spot(v,.004)),P=(t,h)=>WAY.push([T+t,h]);
    P(0,REST);P(.8,REST);P(2.5,O);P(3.2,G);P(8.3,G);P(8.9,O);P(10.4,up(p,.10));P(10.9,p);P(11.1,p);P(12.5,r);P(13.1,up(s,.05));P(13.5,s);P(15.0,u);P(15.5,up(u,.12));P(17.0,O);P(17.7,G);P(22.8,G);P(23.3,up(G,.04));P(23.9,e);P(24.1,e);P(26.5,f);P(27.0,up(f,.09));P(JOB,REST);
    WELD.push([T+11.05,T+12.45],[T+13.5,T+14.95],[T+24.05,T+26.45]);TORCH.push([T+9.9,T+16.2],[T+23.2,T+27.3]);HOLD.push([T+3.2,T+8.3],[T+17.7,T+22.8])});WAY.push([2*JOB+9,REST]);
  /* 0: on the leg, 1: in the tray */
  const off=(i,u)=>{const t=u-i*JOB;return t<13?clamp((t-3.7)/4.1):1-clamp((t-18.2)/4.1)},lay=(a,k)=>{const l=go(k,0,.30),m=go(k,.20,.82),d=go(k,.74,1);a.o.position.lerpVectors(a.home,a.tray,m);a.o.position.y=mix(a.home.y+.165*l,a.tray.y,d)};
  const follow=u=>{let i=0;while(WAY[i+1][0]<u)i++;const [a,f]=WAY[i],[b2,h]=WAY[i+1];f(to);if(f!==h){h(B);to.lerp(B,go(u,a,b2))}return to},near=(l,u,r)=>l.reduce((m,[a,c])=>Math.max(m,go(u,a,a+r)*(1-go(u,c-r,c))),0);
  const weld=sparks(g),pool=decal(glow,0xff8a3a,1.7,1.7,0),at=V(),side=V(),none=V(0,.3,1),floor=(x,z,y)=>y>TOP-.05&&Math.abs(x)<1.25&&Math.abs(z)<.475?TOP+.004:.004;/* sparks bounce on the bench, or fall past its edge */pool.rotation.x=-90*D;pool.position.y=TOP+.009;pool.visible=false;g.add(pool);let time=0,was=1;
  return {fill,metal,hide:weld.hide,get ready(){return ready},/* for the tests */get state(){const aimAt=follow(time).toArray(),p=o=>g.worldToLocal(o.getWorldPosition(new THREE.Vector3())).toArray(),wrist=hand.parent,elbow=wrist.parent;g.updateMatrixWorld(true);return {time,weld:weld.on,off:A.map((a,i)=>off(i,time)),tool:aimAt,torch:st.torch,nozzle:p(nozzle),wrist:p(wrist),elbow:p(elbow),hold:near(HOLD,time,.34),plates:A.map(a=>a.o.position.toArray())}},set time(v){time=v},
    /* k: how much power the machines have. Without power the robot slows down and stands still */
    tick(t,dt,k,still,seen){lamp.x=k*.75;time=still?0:(time+dt*k)%(2*JOB);const u=time;
      A.forEach((a,i)=>lay(a,still?0:off(i,u)));follow(u);const idle=1-go(u%JOB,.4,1.6)*(1-go(u%JOB,JOB-1.6,JOB-.2));if(!still){to.y+=Math.sin(t*.9)*.010*idle*k;to.x+=Math.sin(t*.57)*.016*idle*k}
      const h=near(HOLD,u,.34);st.open=mix(.60,.10,h);st.pitch=mix(1.30,.95,idle);st.torch=near(TORCH,u,.7);aim();
      if(hub)hub.rotation.x=(go(u%JOB,26.9,28.4)+Math.floor(u/JOB))*TAU*.5;
      const w=still||!seen||!ready?0:near(WELD,u,.16)*(k>.6?1:0);if(w>.001||weld.on>0){nozzle.getWorldPosition(at);g.worldToLocal(at)}side.copy(none);weld.tick(t,dt,w>.001?at:null,side,w*.62,floor);const l=weld.on;arm.tip.intensity=l*(.40+.04*Math.sin(t*11.3));pool.visible=l>.01;if(pool.visible){pool.position.x=at.x;pool.position.z=at.z;pool.material.opacity=l*.20}}}}
