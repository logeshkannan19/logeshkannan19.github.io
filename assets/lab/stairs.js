/* Behind the seat: a steel double door, a round stairwell with eighteen turning steps, and the walkway above the door they lead to.
   Every step carries a lamp under its nose; its light on steel and concrete is worked out in the material, so it costs no extra lamp. */
import {THREE,V,D,M,Batch,clamp,mix,lathe,wear,glow,decal} from './kit.js';
import {HALL} from './room.js';
import {sweep} from './chair.js';
export const DOOR={x:1,w:2.1,h:2.5},DECK={x0:-.36,x1:2.36,z0:5.80,y:3.1};
const Z=HALL.z0,CX=DOOR.x,CZ=Z+1.76,R=1.8,N=18,RISE=DECK.y/N,A0=36*D,A1=324*D,STEP=(A1-A0)/(N-1),EYE=1.68;
const at=(r,a)=>[CX-Math.sin(a)*r,CZ-Math.cos(a)*r],height=a=>clamp(((a-A0)/STEP+.5)*RISE,0,DECK.y);

export function stairs(scene){
  const g=new THREE.Group(),on={value:1};scene.add(g);
  /* light of the step lamps on a surface: the four lamps nearest in the turn, each a short line that shines downwards */
  const lampy=(m,key,gain)=>{const before=m.onBeforeCompile;m.onBeforeCompile=function(s,r){before.call(this,s,r);s.uniforms.sOn=on;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 sP,sN;').replace('#include <begin_vertex>','#include <begin_vertex>\nsP=position;sN=normal;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 sP,sN;uniform float sOn;
float stepLight(vec3 p,vec3 n){vec3 q=p-vec3(${CX.toFixed(3)},0.,${CZ.toFixed(3)});float a=atan(-q.x,-q.z),L=0.;if(a<0.)a+=6.28318;float f=floor((a-${A0.toFixed(5)})/${STEP.toFixed(5)});
  for(int j=-1;j<3;j++){float i=f+float(j);if(i<0.||i>${(N-1).toFixed(1)})continue;float b=${A0.toFixed(5)}+i*${STEP.toFixed(5)}+.022;vec2 u=vec2(-sin(b),-cos(b));float r=clamp(dot(q.xz,u),.30,1.62);vec3 d=vec3(u.x*r,(i+1.)*${RISE.toFixed(5)}-.052,u.y*r)-q;float e=dot(d,d);L+=(.12+.88*max(dot(n,d)/sqrt(e+1e-5),0.))*smoothstep(-.015,.05,d.y)*.021/(e+.008);}return min(L,2.4);}
float ringLight(vec3 p,vec3 n){float d=5.68-p.y;return (.10+.34*max(n.y,0.)+.22*(1.-abs(n.y)))*(.16+1.1/(1.+d*d*.9));}`)
      .replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.44)*stepLight(sP,normalize(sN))*${gain.toFixed(2)}*sOn+diffuseColor.rgb*vec3(.80,1.,.98)*ringLight(sP,normalize(sN))*1.15*sOn;\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'steps-'+key;return m};
  const stone=lampy(new THREE.MeshStandardMaterial({map:M.wall.map,normalMap:M.wall.normalMap,roughnessMap:M.wall.roughnessMap,color:0xaaa69e,envMapIntensity:.45}),'stone',4.2),
    steel=lampy(wear(new THREE.MeshStandardMaterial({color:0x565b5f,metalness:.85,roughness:.46}),.22,.05,.40,.22),'steel',2.4),
    lamp=new THREE.MeshBasicMaterial();
  /* a slice of a ring, flat on top */
  const slice=(r0,r1,a,b,y,t,bevel=.003)=>{const s=new THREE.Shape(),n=Math.max(2,Math.ceil((b-a)/(4*D)));for(let i=0;i<=n;i++){const q=mix(a,b,i/n),x=-Math.sin(q)*r1,z=Math.cos(q)*r1;i?s.lineTo(x,z):s.moveTo(x,z)}for(let i=n;i>=0;i--){const q=mix(a,b,i/n);s.lineTo(-Math.sin(q)*r0,Math.cos(q)*r0)}s.closePath();
    const o=new THREE.ExtrudeGeometry(s,{depth:t-bevel*2,bevelEnabled:bevel>0,bevelSize:bevel,bevelOffset:-bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:1});o.rotateX(-90*D);o.translate(CX,y-t+bevel,CZ);return o};
  /* a curved piece of wall, seen from inside */
  const bend=(a,b,y0,y1,r)=>{const n=Math.ceil((b-a)/(4*D)),P=[],Q=[],U=[],I=[];for(let i=0;i<=n;i++){const q=mix(a,b,i/n),[x,z]=at(r,q);for(const y of [y0,y1]){P.push(x,y,z);Q.push(Math.sin(q),0,Math.cos(q));U.push(q*r*.33,y*.33)}}for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(P,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.setIndex(I);return o};
  const helix=(r,a,b,up,n=48)=>Array.from({length:n+1},(_,i)=>{const q=mix(a,b,i/n),[x,z]=at(r,q);return [x,clamp((q-A0)/STEP*RISE+RISE,0,DECK.y)+up,z]});

  /* ---------- the stairwell ---------- */
  const w=new Batch(),TOPY=5.72;
  for(let i=0;i<8;i++){const a=A0+i*36*D;w.add(stone,bend(a+.0035,a+36*D-.0035,0,2.94,R)).add(stone,bend(a+.0035,a+36*D-.0035,2.955,TOPY,R));for(const y of [.62,2.32,3.58,5.10])for(const u of [.22,.78]){const q=a+36*D*u,[x,z]=at(R-.001,q);w.cyl(M.black,.013,.013,.006,x,y,z,90*D,q,0,12)}}
  w.add(M.black,bend(A0-.05,A1+.05,0,TOPY,R+.03)).add(stone,slice(0,R,0,360*D,.012,.012,0)).box(M.steelDark,DOOR.w,.016,.34,CX,.006,Z+.15,0,.004);
  {const c=new THREE.CircleGeometry(R+.02,60);c.rotateX(90*D);w.add(M.wallDark,c,CX,TOPY,CZ);const k=new THREE.RingGeometry(.98,1.05,72);k.rotateX(90*D);w.add(M.ceil,k,CX,TOPY-.045,CZ).add(M.iron,lathe([[.94,0],[.94,-.05],[.975,-.05],[.975,-.02],[1.055,-.02],[1.055,-.05],[1.09,-.05],[1.09,0]],72),CX,TOPY,CZ)}
  /* the post in the middle, with a collar for every step */
  w.cyl(steel,.135,.135,TOPY,CX,TOPY/2,CZ,0,0,0,40).add(steel,lathe([[.135,.05],[.15,.045],[.26,.028],[.27,.02],[.27,.012]],40),CX,0,CZ);for(let i=0;i<6;i++)w.cyl(M.chrome,.013,.013,.016,...[0,1,2].map(k=>[CX+Math.sin(i*60*D)*.225,.036,CZ+Math.cos(i*60*D)*.225][k]),0,0,0,6);
  /* the steps: a folded plate, three grip strips, a lamp under the nose, an arm that carries it */
  for(let i=0;i<N-1;i++){const a=A0+i*STEP,y=(i+1)*RISE,m=a+STEP*.55;w.add(steel,slice(.17,1.735,a-.022,a+STEP,y,.044)).add(steel,lathe([[.135,-.052],[.151,-.049],[.151,.010],[.146,.014],[.135,.014]],32),CX,y,CZ);
    for(let k=0;k<3;k++){const q=a+.012+k*.026,[x,z]=at(1.02,q);w.box(M.rubber,.011,.004,1.16,x,y+.001,z,q)}
    {const q=a+.020,[x,z]=at(.99,q);w.box(M.iron,.026,.012,1.34,x,y-.050,z,q).box(lamp,.014,.006,1.30,x,y-.058,z,q)}
    {const [x0,z0]=at(.14,m),[x1,z1]=at(1.70,m);w.beam(steel,[x0,y-.090,z0],[x1,y-.062,z1],.036,.046)}
    {const [x,z]=at(1.752,m);w.box(steel,.13,.09,.014,x,y-.062,z,m,.003);for(const s of [-1,1]){const [u,v]=at(1.742,m+s*.028);w.cyl(M.chrome,.008,.008,.012,u,y-.062,v,90*D,m,0,6)}}}
  w.add(steel,sweep(helix(1.772,A0-.03,A1+.04,-.06),()=>[.008,.125],{n:12,steps:80,e:9}));
  /* the rail along the wall */
  {const line=[...helix(1.655,A0-.01,A1,.86,40),[...at(1.655,A1+.07)].toSpliced(1,0,DECK.y+.90)];w.add(M.steel,sweep(line,()=>[.021,.021],{n:12,steps:120,e:2}));for(const p of [line[0],line.at(-1)])w.add(M.steel,new THREE.SphereGeometry(.0235,18,12),...p)}
  for(let i=0;i<10;i++){const q=mix(A0+.05,A1-.05,i/9),y=clamp((q-A0)/STEP*RISE+RISE,0,DECK.y)+.86,[x,z]=at(1.655,q),[u,v]=at(1.73,q),[o,l]=at(1.796,q);w.tube(steel,[[x,y-.018,z],[x,y-.062,z],[u,y-.085,v],[o,y-.085,l]],.0075,8,14).cyl(steel,.030,.030,.010,o,y-.085,l,90*D,q,0,20)}
  /* the upper landing, open towards the walkway, with a rail where the floor ends */
  w.add(steel,slice(.17,R,A1-.022,A1+72*D,DECK.y-.002,.06));{const q=A1+72*D-.03,p=(r,y)=>{const [x,z]=at(r,q);return [x,y,z]};for(const r of [.22,.97,1.72])w.bar(steel,p(r,DECK.y),p(r,DECK.y+1.04),.019,14);w.bar(M.chrome,p(.16,DECK.y+1.05),p(1.77,DECK.y+1.05),.021,14);for(const y of [.16,.38,.60,.82])w.bar(steel,p(.18,DECK.y+y),p(1.75,DECK.y+y),.0065,8)}
  const well=new THREE.Group();w.build(well,{cast:false,receive:false});g.add(well);

  /* ---------- frames, header and walkway on the side of the laboratory ---------- */
  const b=new Batch(),K=M.black,hx=DOOR.w/2;
  for(const s of [-1,1])b.box(K,.05,DOOR.h,.34,CX+s*(hx-.02),DOOR.h/2,Z+.14,0,.006);b.box(K,DOOR.w,.05,.34,CX,DOOR.h-.025,Z+.14,0,.006);
  b.box(K,2.6,.14,.2,CX,2.58,Z-.06).box(M.ceil,1.2,.03,.05,CX,2.49,Z-.12).box(M.cyan,.1,.16,.02,2.45,1.35,Z-.02);
  for(const s of [-1,1])b.box(K,.06,2.15,.36,CX+s*.60,DECK.y+1.075,Z+.15,0,.008);b.box(K,1.26,.06,.36,CX,DECK.y+2.15,Z+.15,0,.008).box(M.iron,.62,.05,.09,CX,DECK.y+2.24,Z-.045,0,.010).box(M.warm,.54,.012,.03,CX,DECK.y+2.213,Z-.055);
  const {x0,x1,z0,y}=DECK,len=x1-x0,dz=Z-z0,mx=(x0+x1)/2,mz=(Z+z0)/2;
  /* chequer plate on channels, brackets back to the wall */
  b.box(M.steelDark,len,.012,dz,mx,y-.006,mz).box(M.iron,len,.13,.012,mx,y-.075,z0+.006).box(M.iron,len,.012,.05,mx,y-.135,z0+.030);for(const x of [x0,x1])b.box(M.iron,.012,.13,dz,x+(x<CX?.006:-.006),y-.075,mz);
  for(let i=0;i<5;i++){const x=mix(x0+.08,x1-.08,i/4);b.box(M.iron,.05,.09,dz-.03,x,y-.058,mz)}for(const x of [x0+.08,x1-.08]){b.beam(M.iron,[x,y-.95,Z-.02],[x,y-.13,z0+.22],.045,.045).box(M.iron,.12,.30,.014,x,y-.92,Z-.008,0,.003);for(const k of [-1,1])b.cyl(M.chrome,.012,.012,.016,x,y-.92+k*.11,Z-.020,90*D,0,0,6)}
  for(let i=0;i<Math.round(len/.075);i++)for(let j=0;j<Math.round(dz/.075);j++)b.box(M.steelDark,.034,.0035,.008,x0+.04+i*.075,y+.0012,z0+.04+j*.075,(i+j)%2?45*D:-45*D);
  b.box(M.warm,len-.3,.008,.012,mx,y-.144,z0+.034);
  /* railing: posts, a round top rail, tight wires, a toe board */
  const post=(x,z)=>b.box(M.iron,.036,1.03,.036,x,y+.515,z,0,.004).box(M.iron,.09,.012,.09,x,y+.006,z,0,.003),rail=(p,q)=>{const e=k=>[[p[0],y+k,p[1]],[q[0],y+k,q[1]]];b.bar(M.steel,...e(1.05),.021,16);for(const k of [.24,.44,.64,.84])b.bar(M.steel,...e(k),.0035,8)},r=.03;
  for(const x of [x0+r,mix(x0,x1,1/3),mix(x0,x1,2/3),x1-r])post(x,z0+r);for(const x of [x0+r,x1-r])post(x,Z-.05);rail([x0+r,z0+r],[x1-r,z0+r]);for(const x of [x0+r,x1-r]){rail([x,z0+r],[x,Z]);b.add(M.steel,new THREE.SphereGeometry(.021,16,12),x,y+1.05,z0+r).box(M.iron,.008,.10,dz-.06,x,y+.05,mz)}b.box(M.iron,len-.06,.10,.008,mx,y+.05,z0+r);
  b.build(g);

  /* ---------- the two leaves ---------- */
  const wing=1.142,leaves=[-1,1].map(s=>{const h=new THREE.Group(),q=new Batch();h.position.set(CX+s*1.15,0,Z-.045);const X=v=>-s*v;
    q.box(M.steelDark,wing,2.46,.062,X(wing/2),1.245,0,0,.006).box(M.iron,wing-.06,.24,.008,X(wing/2),.17,-.033,0,.002).box(M.iron,wing-.06,.24,.008,X(wing/2),.17,.033,0,.002).box(K,.010,2.44,.066,X(wing-.004),1.245,0);
    for(const f of [-1,1]){q.bar(M.chrome,[X(wing-.12),1,f*.085],[X(wing-.12),1.5,f*.085],.014);for(const v of [1.05,1.45])q.bar(M.chrome,[X(wing-.12),v,f*.03],[X(wing-.12),v,f*.085],.009)}
    for(const v of [.28,1.25,2.22])q.cyl(M.steel,.017,.017,.15,X(.004),v,-.040,0,0,0,18).cyl(K,.0178,.0178,.004,X(.004),v,-.040,0,0,0,18);
    q.build(h);g.add(h);return h});
  /* what falls out of the open door onto the floor */
  const spill=decal(glow,0xffc98a,3.0,2.6,0);spill.rotation.x=-90*D;spill.position.set(CX,.012,Z-.55);g.add(spill);

  /* ---------- how it moves ---------- */
  let k=0,want=0,seen=-1;const pose=()=>{const e=k*k*(3-2*k);leaves.forEach((h,i)=>h.rotation.y=(i?-1:1)*e*98*D);spill.material.opacity=.13*e*on.value;spill.visible=e>.01};pose();
  /* the way up, from where the visitor stands to the walkway, as one line */
  const way=(from,to)=>{const p=[from];if(from.z<Z-1.1)p.push(V(mix(from.x,CX,.8),EYE,Z-.75));p.push(V(CX-.06,EYE,Z+.22));for(let a=30;a<=316;a+=22){const [x,z]=at(1.08,a*D);p.push(V(x,height(a*D)+EYE,z))}p.push(V(CX+.42,DECK.y+EYE,Z+.55),V(CX+.20,DECK.y+EYE,Z+.02),to);const c=new THREE.CatmullRomCurve3(p,false,'centripetal');c.arcLengthDivisions=500;return c};
  /* on foot: which floor carries the visitor, and how far round the post */
  let zone='room',turn=0,rise=1;const angle=p=>Math.atan2(CX-p.x,CZ-p.z),lap=Math.PI*2;
  return {group:g,well,way,rise:RISE,eye:EYE,get open(){return k},get zone(){return zone},
    door(v){if(want===+v)return false;want=+v;return true},
    set(v){on.value=v;lamp.color.setRGB(2.5*v,1.80*v,1.0*v)},
    tick(dt,still){if(k!==want){k=still?want:clamp(k+Math.sign(want-k)*dt/1.25);pose()}const moved=seen!==k;seen=k;return moved},
    near:p=>Math.hypot(p.x-CX,p.z-Z),
    locate(p){const r=Math.hypot(p.x-CX,p.z-CZ),up=p.y-EYE>DECK.y/2;if(p.z>Z+.3&&r<R){zone='steps';let a=angle(p);if(a<0)a+=lap;/* the two landings lie above each other */if(a<A0&&up)a+=lap;else if(a>A1&&!up)a-=lap;turn=a}else zone=p.y>DECK.y+.5&&p.x>x0&&p.x<x1&&p.z>z0?'deck':'room'},
    /* keeps a walking visitor on the floor he or she stands on. Returns the height of the eyes and how far the turn went */
    walk(p,f=0){const dx=p.x-CX;if(zone==='room'){if(p.z>Z-.9){if(k>.75&&Math.abs(dx)<.95){p.x=CX+clamp(dx,-.72,.72);if(p.z>Z+.34){zone='steps';turn=angle(p);rise=1}}else p.z=Z-.9}return [EYE,0]}
      if(zone==='deck'){p.x=clamp(p.x,x0+.30,x1-.30);if(Math.abs(p.x-CX)<.36){if(p.z>Z+.34){zone='steps';turn=angle(p)+lap;rise=-1}}else p.z=Math.min(p.z,Z-.26);p.z=Math.max(p.z,z0+.30);return [DECK.y+EYE,0]}
      let d=angle(p)-turn;d-=Math.round(d/lap)*lap;const old=turn;turn+=d;const low=turn<34*D,high=turn>lap-34*D,door=low&&Math.abs(dx)<.72||high&&Math.abs(dx)<.36;
      if(door&&p.z<Z+.34){zone=low?'room':'deck';return [low?EYE:DECK.y+EYE,0]}
      /* walking against the post or the wall leads on round the turn */const far=Math.hypot(p.x-CX,p.z-CZ),r=clamp(far,.85,door?1.9:1.45);if(f>0&&far<r)turn+=(r-far)*.42*rise;else if(f<0&&far>r)turn-=(far-r)*.42*rise;turn=clamp(turn,-32*D,lap+8*D);[p.x,p.z]=at(r,turn);return [height(turn)+EYE,turn-old]}}
}
