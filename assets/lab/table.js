/* The hologram table: a pair of armored legs over gears that never stop. One leg is finished. The other stands open, its plates lie on the trolley or hang in the light around it, and two helper robots fit them one after another, then take them off again.
   The legs are an original design, sculpted for this site. */
import {THREE,V,D,M,Batch,clamp,mix,paint,decal,lathe,glow} from './kit.js';
import {robot} from './machines.js';
import {parts,skin} from './vehicles.js';
import {sparks} from './shop.js';
const ease=x=>x*x*x*(x*(x*6-15)+10),TAU=Math.PI*2,HALF=31;
/* one drawing of light: brighter along edges and grooves. It shows where a missing plate belongs */
const light=(t,on,scan)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{t,on,scan,hot:{value:0},eye:{value:0},c:{value:new THREE.Color(.10,.62,.76)}},
  vertexShader:'attribute vec4 aux;varying vec3 vP,vN;varying float vE,vY;flat varying float vM;void main(){vM=mod(aux.x,8.);vE=abs(aux.y/63.-.5)/.55;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;vec4 p=viewMatrix*w;vP=p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform float t,on,scan,hot,eye;uniform vec3 c;varying vec3 vP,vN;varying float vE,vY;flat varying float vM;void main(){vec3 n=normalize(vN),v=-normalize(vP);if(dot(n,v)<0.)n=-n;float f=pow(1.-dot(n,v),2.6),e=smoothstep(.12,.46,vE),l=.5+.5*dot(n,vec3(-.32,.74,.59));
float y=vY*430.,s=1.-smoothstep(.25,1.1,fwidth(y)),ln=1.-s*.26*(.5+.5*sin(y-t*2.4)),b=exp(-abs(vY-scan)*30.);vec3 q=c*(.035+.15*l*l*l*(vM>.5&&vM<1.5?.35:1.)+f*.42+e*.62+b*.55);q=mix(q,vec3(dot(q,vec3(.33)))*vec3(.9,1.12,1.16)*1.35,hot*.55);q*=1.+hot*.45;
if(vM>3.5&&vM<4.5)q=vec3(.50,1.04,1.14)*(.05+eye);gl_FragColor=vec4(q*ln*on,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
/* half a plate and its mirror image in one piece */
export const both=g=>{const n=g.attributes.position.count,ix=g.index.array,out=new THREE.BufferGeometry();for(const k of ['position','normal','aux']){const a=g.attributes[k],A=new a.array.constructor(a.array.length*2);A.set(a.array);A.set(a.array,a.array.length);if(k!=='aux')for(let i=n;i<2*n;i++)A[i*a.itemSize]*=-1;out.setAttribute(k,new THREE.BufferAttribute(A,a.itemSize,a.normalized))}
  const I=new Uint32Array(ix.length*2);I.set(ix);for(let i=0;i<ix.length;i+=3){I[ix.length+i]=ix[i]+n;I[ix.length+i+1]=ix[i+2]+n;I[ix.length+i+2]=ix[i+1]+n}out.setIndex(new THREE.BufferAttribute(I,1));return out};
const plain=g=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=251;a[i*4+1]=32}g.setAttribute('aux',new THREE.BufferAttribute(a,4));g.deleteAttribute('uv');return g};
/* a toothed wheel lying in the xy plane. Two wheels with the same module always mesh */
const wheel=(teeth,mod,depth,hole,arms=0)=>{const r=teeth*mod/2,s=new THREE.Shape(),k=TAU/teeth;for(let i=0;i<teeth;i++)for(const [a,q] of [[-.27,-1.15],[-.15,.95],[.15,.95],[.27,-1.15]]){const x=(i+a)*k,R=r+q*mod;s[i||a>-.27?'lineTo':'moveTo'](Math.cos(x)*R,Math.sin(x)*R)}s.closePath();
  const ring=(R0,R1,a0,a1)=>{const h=new THREE.Path();h.absarc(0,0,R1,a0,a1,false);h.absarc(0,0,R0,a1,a0,true);h.closePath();return h};if(arms){const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h);for(let i=0;i<arms;i++)s.holes.push(ring(hole*1.9,r-mod*2.6,(i+.13)*TAU/arms,(i+.87)*TAU/arms))}else{const h=new THREE.Path();h.absarc(0,0,hole,0,TAU,true);s.holes.push(h)}
  const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:arms?10:48});g.translate(0,0,-depth/2);return g};

/* the finish of the leg armor, also used for the pair on the engineering bench */
const slot=([r,q,l,m,o,k,c])=>({c:[r,q,l],m,r:o,k,z:c});
export const finish=()=>skin([[.36,.007,.006,.25,.27,1,1],[.115,.118,.125,1,.33,5,.2],[.02,.02,.021,0,.7,6,0],[.50,.51,.52,1,.28,0,.1],[.62,1,1.08,0,.3,7,0],[.02,.02,.02,0,.1,0,1],[.58,.45,.25,1,.28,0,.3],[.022,.022,.023,0,.75,6,0]].map(slot),3);

export function table(scene,{x=-1,z=-6.9,ry=3}={}){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry*D;scene.add(g);
  /* ---------- the table ---------- */
  const b=new Batch(),flat=l=>{const q=lathe(l,12).toNonIndexed();q.computeVertexNormals();return q},at=(a,r)=>[Math.sin(a*D)*r,Math.cos(a*D)*r];
  b.add(M.iron,flat([[.001,0],[.60,0],[.60,.035],[.55,.06],[.38,.11],[.31,.20],[.30,.46],[.37,.60],[.58,.735],[.735,.79]])).add(M.steelDark,flat([[.735,.79],[.75,.80],[.75,.885],[.735,.90],[.655,.90],[.650,.885]])).cyl(M.gloss,.645,.645,.012,0,.882,0,0,0,0,64)
    .add(M.cyan,new THREE.TorusGeometry(.690,.0055,6,120),0,.902,0,90*D);
  for(let i=0;i<12;i++){const a=i*30+15,[px,pz]=at(a,.565);b.cyl(M.chrome,.011,.011,.018,px,.052,pz,0,0,0,6);const [qx,qz]=at(a,.722);b.box(M.iron,.20,.034,.018,qx,.842,qz,a*D,.004);if(i%2)b.box(M.cyan,.085,.005,.006,at(a,.7325)[0],.842,at(a,.7325)[1],a*D)}
  for(let i=0;i<6;i++){const a=i*60,[p0,q0]=at(a,.325),[p1,q1]=at(a,.44),[p2,q2]=at(a,.56);b.beam(M.steelDark,[p0,.18,q0],[p0*1.02,.50,q0*1.02],.055,.05).beam(M.steelDark,[p0*1.02,.48,q0*1.02],[p2,.735,q2],.05,.045).bar(M.chrome,[p1,.12,q1],[at(a,.385)[0],.56,at(a,.385)[1]],.012)}
  for(const [a,r] of [[150,1.0],[176,1.12],[204,.98]]){const [p0,q0]=at(a,.31),[p1,q1]=at(a+6,.62),[p2,q2]=at(a+14,r);b.tube(M.rubber,[[p0,.36,q0],[p1*.8,.30,q1*.8],[p1,.09,q1],[p2,.018,q2]],.017,10)}
  b.build(g);
  /* drawn on the glass: two dials that turn against each other */
  const dial=(n,m)=>paint(512,512,(c,w)=>{c.clearRect(0,0,w,w);c.translate(w/2,w/2);c.strokeStyle='#fff';const R=w*.485;for(let i=0;i<n;i++){const a=i/n*TAU,l=i%m?.03:.075;c.globalAlpha=i%m?.55:1;c.lineWidth=i%m?1.4:2.6;c.beginPath();c.moveTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(a)*R*(1-l),Math.sin(a)*R*(1-l));c.stroke()}c.globalAlpha=.8;for(const [r,p,q,l] of [[.88,0,.62,3],[.88,.72,.94,3],[.80,.1,.9,1.2],[.62,.05,.30,5],[.62,.38,.80,5],[.44,0,1,1.4]]){c.lineWidth=l;c.beginPath();c.arc(0,0,R*r,p*TAU,q*TAU);c.stroke()}c.setTransform(1,0,0,1,0,0)});
  const dials=[[dial(120,10),1.26,.55],[dial(48,4),.84,.5]].map(([q,s,o],i)=>{const m=decal(q,0x3fcfe6,s,s,o);m.rotation.x=-90*D;m.position.y=.890+i*.0015;m.renderOrder=2;g.add(m);m.userData.o=o;return m});
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.50,.665,1.12,64,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{on:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float on;varying vec2 u;void main(){gl_FragColor=vec4(vec3(.05,.32,.39)*pow(max(0.,1.-u.y),2.2)*.30*on,1.);}'}));beam.position.y=1.465;beam.renderOrder=6;g.add(beam);
  /* ---------- what is made of light ---------- */
  const t={value:0},on={value:1},scan={value:-9},wire=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{on,c:{value:new THREE.Color(.045,.27,.33)}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float on;uniform vec3 c;void main(){gl_FragColor=vec4(c*on,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const work=new THREE.Group();g.add(work);
  const solid=(geo,m,p)=>{const o=new THREE.Mesh(geo,m);o.renderOrder=4;p.add(o);return o};
  const steel=light(t,on,scan);steel.uniforms.c.value.multiplyScalar(.72);
  const cog=(teeth,mod,depth,hole,arms,p)=>{const o=new THREE.Group(),q=wheel(teeth,mod,depth,hole,arms),l=new THREE.LineSegments(new THREE.EdgesGeometry(q,28),wire);l.renderOrder=5;solid(plain(q),steel,o);o.add(l);p.add(o);return {o,n:teeth,r:teeth*mod/2}};
  /* around the boots: one large toothed ring and three small wheels that drive it */
  const lie=new THREE.Group();lie.rotation.x=-90*D;lie.position.y=.985;work.add(lie);const big=cog(60,.0142,.020,.375,0,lie),small=[80,200,320].map(a=>{const w=cog(14,.0142,.026,.022,4,lie),r=big.r+w.r;w.a=a*D;w.o.position.set(Math.cos(w.a)*r,Math.sin(w.a)*r,0);return w});
  const mesh=(p,q)=>q.o.rotation.z=(p.n*(q.a-p.o.rotation.z)+q.n*(q.a+Math.PI)-Math.PI)/q.n;
  /* the legs. Slots: red lacquer, gunmetal, seal, steel, light, glass, champagne edge, rubber */
  const lamp=new THREE.Vector4(1,.35,0,0),metal=finish();metal.userData.u.lamp.value=lamp;/* the legs can be taken away from the top down: the metal is cut by height */metal.userData.u.car.value.set(1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1);let away=0;
  const FLOOR=.893,open=new THREE.Group(),done=new THREE.Group();open.position.set(.175,FLOOR,-.03);open.rotation.y=10*D;done.position.set(-.185,FLOOR,.07);done.rotation.y=-14*D;g.add(open,done);
  const TR=V(1.18,0,.62),flat90=new THREE.Quaternion().setFromEuler(new THREE.Euler(-90*D,0,0)),turn=(x,y,z)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x*D,y*D,z*D));
  /* c: middle of the plate on the leg, n: the way it comes on, hold: where the gripper takes it, seen from its middle, away: where it waits. All in metres; a and b are the seconds in which it travels */
  const plate=(k,c,n,hold,away,rot,a,b,tray)=>({k,c:V(...c),n:V(...n),hold:V(...hold),away:V(...away),rot,a,b,tray,o:new THREE.Group(),home:V(0,0,0),hq:new THREE.Quaternion(),glow:light(t,{value:0},scan)});
  const shinP=plate(4,[0,.300,.050],[0,0,1],[.066,.02,-.020],[TR.x-.125,.803,TR.z],flat90,3.6,7.4,true),kneeP=plate(3,[0,.515,.075],[0,0,1],[.052,.0,-.012],[TR.x+.130,.800,TR.z-.02],flat90,11.6,15.4,true),
    calfP=plate(5,[0,.310,-.060],[0,0,-1],[-.050,.02,-.018],[.10,1.225,-.375],turn(8,24,0),7.6,10.6),backP=plate(2,[0,.765,-.065],[0,0,-1],[-.080,.02,-.020],[.13,1.790,-.390],turn(-6,22,0),14.7,17.9),frontP=plate(1,[0,.775,.055],[0,0,1],[.100,.0,-.030],[.330,1.750,.300],turn(6,28,-4),19.3,21.9),ALL=[shinP,kneeP,calfP,backP,frontP];
  let hub=null,ready=false;
  const fill=buf=>{const p=parts(buf);for(const [l,s] of [[open,1],[done,-1]])for(const k of [0,6]){const m=solid(p[k],metal,l);m.scale.x=s}for(const k of [1,2,3,4,5])solid(p[k],metal,done).scale.x=-1;
    for(const [l,s] of [[open,1],[done,-1]]){const h=new THREE.Group(),m=solid(p[7],metal,h);h.position.y=.515;m.position.y=-.515;h.scale.x=s;l.add(h);if(s>0)hub=h}
    open.updateMatrix();for(const q of ALL){solid(p[q.k],metal,q.o).position.copy(q.c).negate();g.add(q.o);q.home.copy(q.c).applyMatrix4(open.matrix);q.hq.copy(open.quaternion);q.n.applyQuaternion(open.quaternion);const l=solid(p[q.k],q.glow,open);l.renderOrder=5}ready=true};
  /* thin lines from the plates in the air to where they belong */
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(18),3).setUsage(THREE.DynamicDrawUsage));const lines=new THREE.LineSegments(lg,wire);lines.frustumCulled=false;lines.renderOrder=5;g.add(lines);
  /* ---------- the helper robots ---------- */
  const L1=.78,L2=.64,TOOL=.40,q=V(0,0,0);
  const helper=(x,z,ry)=>{const r=new THREE.Group(),c=new Batch(),a=robot(.92,M.steelDark);r.position.set(x,0,z);r.rotation.y=ry*D;g.add(r);
    /* a rolling base with four castors, a battery box and a lamp that shows it is awake */
    c.box(M.iron,.74,.10,.74,0,.165,0,0,.03).box(M.steelDark,.60,.05,.60,0,.232,0,0,.015).box(M.black,.34,.15,.12,0,.30,-.33,0,.02).box(M.cyan,.05,.012,.004,0,.33,-.268);
    for(const u of [-1,1])for(const v of [-1,1]){c.cyl(M.rubber,.058,.058,.040,u*.29,.058,v*.29,0,0,90*D,20).cyl(M.chrome,.018,.018,.050,u*.29,.058,v*.29,0,0,90*D,12).box(M.steelDark,.064,.045,.075,u*.29,.125,v*.29,0,.01)}
    c.box(M.yellow,.60,.012,.004,0,.165,.371);c.build(r,{cast:false});a.root.position.y=.215;r.add(a.root);const hand=new THREE.Group();hand.position.set(0,0,.385);a.tip.parent.add(hand);a.tip.removeFromParent();r.traverse(o=>{if(o.isMesh)o.castShadow=false});
    return {...a,base:r,x,z,hand,to:V(x*.6,1.3,z*.5),pitch:-.18,open:.4,spin:0}};
  const fit=helper(1.22,-.30,-90),aid=helper(-.74,-1.06,38);
  const reach=a=>{/* shoulder, elbow and wrist from the place the tool has to touch */q.copy(a.to);g.localToWorld(q);a.root.updateWorldMatrix(true,false);a.root.worldToLocal(q);const yaw=Math.atan2(q.x,q.z),r=Math.hypot(q.x,q.z),h=q.y-.63,f=a.pitch;let wr=r-TOOL*Math.cos(f),wh=h+TOOL*Math.sin(f);let d=Math.hypot(wr,wh);const m=clamp(d,.34,L1+L2-.03);wr*=m/d;wh*=m/d;d=m;const G=Math.atan2(wr,wh),B=G-Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),er=Math.sin(B)*L1,eh=Math.cos(B)*L1,T=Math.atan2(-(wh-eh),wr-er);a.pose(yaw,B,T-B,f-T,a.spin,a.open)};
  /* the trolley with the plates that wait */
  {const c=new Batch();for(const y of [.30,.74])c.box(M.steelDark,.56,.025,.40,TR.x,y,TR.z,0,.008).box(M.steel,.56,.035,.012,TR.x,y+.022,TR.z+.195).box(M.steel,.56,.035,.012,TR.x,y+.022,TR.z-.195);c.box(M.rubber,.53,.004,.37,TR.x,.7545,TR.z);for(const u of [-1,1])for(const v of [-1,1])c.bar(M.chrome,[TR.x+u*.255,.07,TR.z+v*.175],[TR.x+u*.255,.80,TR.z+v*.175],.010).cyl(M.rubber,.038,.038,.026,TR.x+u*.255,.038,TR.z+v*.175,0,0,90*D,18);
    const gear=(n,m,d,x,y,z,mt)=>{const s=wheel(n,m,d,m*3,5);c.add(mt,s,x,y,z,-90*D)};gear(26,.0075,.024,TR.x-.10,.327,TR.z,M.steelDark);gear(14,.0075,.022,TR.x+.06,.326,TR.z-.09,M.copper);c.cyl(M.steel,.045,.045,.09,TR.x+.16,.36,TR.z+.06).cyl(M.copper,.035,.035,.07,TR.x+.19,.35,TR.z-.08);c.build(g,{cast:false})}
  /* the round of work. It runs forwards for half a minute and then the same way back, so everything that was put on comes off again */
  const A=V(0,0,0),B=V(0,0,0),P0=V(0,0,0),go=(k,a,b)=>ease(clamp((k-a)/(b-a)));
  const pose=(p,u)=>{const k=clamp((u-p.a)/(p.b-p.a)),w=A.copy(p.home).addScaledVector(p.n,.17),e=go(k,0,.72),f=go(k,.66,1);p.o.position.copy(p.away).lerp(w,e);if(p.tray)p.o.position.y+=Math.sin(e*Math.PI)*.22;p.o.position.addScaledVector(p.n,-.17*f);p.o.quaternion.copy(p.rot).slerp(p.hq,go(k,.08,.70));return k};
  /* places for the gripper: at a plate, a little off it, or above the trolley */
  const grab=p=>o=>o.copy(p.hold).applyQuaternion(p.o.quaternion).add(p.o.position),off=(p,x,y,z)=>o=>grab(p)(o).add(P0.set(x,y,z)),spotAt=(x,y,z)=>o=>o.set(x,y,z),HUB=o=>o.set(.088,.515,0).applyMatrix4(open.matrix),hubOff=o=>HUB(o).add(P0.set(.14,.02,0));
  const hold=(p,a,b)=>{const f=grab(p);return [[a,f],[b,f]]},restF=spotAt(.74,1.62,.28),restA=spotAt(-.42,1.72,-.62);
  const WAYF=[[0,restF],[1.2,restF],[2.6,off(shinP,0,.22,0)],...hold(shinP,3.3,8.2),[9.0,off(shinP,.16,.03,.04)],[10.6,off(kneeP,0,.24,0)],...hold(kneeP,11.3,16.2),[17.0,off(kneeP,.16,.04,.04)],[18.3,off(frontP,.15,.02,.02)],...hold(frontP,19.0,22.7),[23.5,off(frontP,.16,.02,.02)],[24.6,hubOff],[25.2,HUB],[28.0,HUB],[28.7,hubOff],[30.6,restF],[99,restF]],
    WAYA=[[0,restA],[4.8,restA],[6.3,off(calfP,-.12,.03,-.12)],...hold(calfP,7.2,11.4),[12.2,off(calfP,-.13,.05,-.13)],[13.6,off(backP,-.12,.05,-.12)],...hold(backP,14.3,18.7),[19.5,off(backP,-.13,.06,-.13)],[21.6,restA],[99,restA]];
  const follow=(way,u,out)=>{let i=0;while(way[i+1][0]<u)i++;const [a,f]=way[i],[b,h]=way[i+1];f(out);if(f===h)return out;h(B);return out.lerp(B,go(u,a,b))};
  const grips=(way,u)=>{let g=0;for(let i=0;i<way.length-1;i++)if(way[i][1]===way[i+1][1]&&way[i][1]!==restF&&way[i][1]!==restA)g=Math.max(g,go(u,way[i][0],way[i][0]+.3)*(1-go(u,way[i+1][0]-.3,way[i+1][0])));return g};
  /* where a plate has just been set down it is welded: sparks at the seam and a soft orange light on the floor around the table */
  const weld=sparks(g),burn=decal(glow,0xff8a3a,4.6,4.6,0),seam=V(0,0,0),aside=V(0,0,0);burn.rotation.x=-90*D;burn.position.y=.014;burn.visible=false;g.add(burn);
  const STEPF=V(1.02,1.16,.66),STEPA=V(-.98,1.20,-.86);
  return {group:g,fill,/* 0: the robots work on the legs. 1: the table is free, the robots have stepped back */clear(v){if(v===away)return;away=v;const c=metal.userData.u.cut.value;c.x=v>0?.5:0;c.y=mix(2.05,.90,v);for(const l of [open,done])l.children.forEach(m=>m.visible=v<1);g.traverse(o=>{if(o.material===metal)o.userData.half=v>0})},hide:[work,open,done,lines,...ALL.map(p=>p.o),fit.base,aid.base,...weld.hide],get welding(){return weld.on},get ready(){return ready},
    set(v){on.value=v;lamp.x=v;beam.material.uniforms.on.value=v*(1-.35*away);dials.forEach(m=>m.material.opacity=m.userData.o*v)},
    /* one photograph from the middle of the table: that is what the metal mirrors */
    reflect(renderer,hide,size){const o=g.localToWorld(V(0,1.45,0)),gone=[g,...hide].filter(q=>q.visible);gone.forEach(q=>q.visible=false);const soft=[[[1.5,1.55,1.6],3,.8,o.x-.4,3.6,o.z+2.6],[[.62,.65,.68],.6,2.2,o.x+2.7,1.6,o.z+1.6],[[.50,.60,.64],.6,2.2,o.x-2.7,1.6,o.z+1.0]].map(([c,a,h,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(a,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(o);scene.add(m);return m}),rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.05,30,rt);
      cc.position.copy(o);scene.add(cc);cc.update(renderer,scene);scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer);metal.envMap=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();soft.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});gone.forEach(q=>q.visible=true)},
    tick(time,dt,still,seen=true){const c=still?5.4:(time+3)%(2*HALF),u=c<HALF?c:2*HALF-c,turning=still?0:time;t.value=turning;
      big.o.rotation.z=turning*.11;small.forEach(w=>mesh(big,w));dials[0].rotation.z=turning*.05;dials[1].rotation.z=-turning*.09;
      ALL.forEach((p,i)=>{const k=pose(p,u);/* plates in the air sway a little until they are taken */if(!p.tray&&!still&&k===0){const w=1-go(u,p.a-1.6,p.a-.6);p.o.position.y+=Math.sin(time*.8+i*2)*.007*w}p.glow.uniforms.on.value=on.value*(1-away)*((1-go(k,.72,1))*.62+.30*Math.exp(-Math.pow((u-p.b)/.7,2)))});
      if(hub)hub.rotation.x=go(u,25.5,27.7)*TAU*1.25;
      {const h=lg.attributes.position;[calfP,backP,frontP].forEach((p,i)=>{h.setXYZ(i*2,p.o.position.x,p.o.position.y,p.o.position.z);h.setXYZ(i*2+1,p.home.x,p.home.y,p.home.z)});h.needsUpdate=true;lg.setDrawRange(0,away>.25?0:6)}
      scan.value=still?-9:.80+((time*.16)%1)*1.3;
      /* the robots */
      follow(WAYF,u,fit.to);follow(WAYA,u,aid.to);const gf=grips(WAYF,u),ga=grips(WAYA,u);if(!still){const f=(1-go(u,.4,1.6)*(1-go(u,29.6,30.8))),a=1-go(u,4,5)*(1-go(u,21,22));fit.to.y+=Math.sin(time*.9)*.03*f;aid.to.y+=Math.sin(time*.8)*.03*a}
      const low=1-clamp((Math.hypot(fit.to.x-TR.x,fit.to.z-TR.z)-.22)/.55);fit.pitch=mix(-.06,1.25,low*low*(3-2*low));fit.open=mix(.62,.18,gf);fit.spin=go(u,25.5,27.7)*TAU*1.25;if(away>0){const e=ease(away);fit.to.lerp(STEPF,e);fit.pitch=mix(fit.pitch,.1,e);fit.open=mix(fit.open,.35,e)}reach(fit);
      aid.pitch=.10;aid.open=mix(.62,.18,ga);aid.spin=still?0:Math.sin(time*.45)*.18*(1-ga);if(away>0)aid.to.lerp(STEPA,ease(away));reach(aid);
      {let p=null,k=0;if(!still&&seen&&ready&&c<HALF&&!away)for(const q of ALL){const w=go(u,q.b+.02,q.b+.22)*(1-go(u,q.b+.95,q.b+1.25));if(w>k){k=w;p=q}}if(p){/* the seam runs along the edge of the plate */const s=(u-p.b)*.075;seam.copy(p.hold).multiplyScalar(.82);seam.y+=s-.035;seam.applyQuaternion(p.o.quaternion).add(p.o.position).addScaledVector(p.n,.006);aside.copy(p.n)}weld.tick(time,dt,p&&seam,aside,k*on.value,.893);const w=weld.on;burn.visible=w>.01;burn.material.opacity=w*(.17+.03*Math.sin(time*11.3))}
      /* small steps on their castors */
      fit.base.position.z=fit.z+(still?0:.04*Math.sin(time*.33));aid.base.position.x=aid.x+(still?0:.04*Math.sin(time*.27))}}
}
