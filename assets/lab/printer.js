/* The metal printer beside the helmet cabinet. Behind its amber window a helmet grows layer by layer, and finished parts cool on the cart next to it.
   The helmet and the plates are the ones shown elsewhere in the laboratory. */
import {THREE,V,D,M,Batch,paint,lamps,lettered,glow,sprite,clamp,mix} from './kit.js';
import {parts} from './vehicles.js';
import {both} from './table.js';
import {sparks} from './shop.js';
export const PRINT={x:3.05,z:6.49,w:1.0,d:.82,h:1.96};
const F='"Saira Condensed","Arial Narrow",sans-serif',LAYERS=900,LONG=96,DONE=84,BED=.905,TALL=.40;
const rounded=(w,h,r,o=new THREE.Shape())=>{o.moveTo(-w/2+r,-h/2);o.lineTo(w/2-r,-h/2);o.absarc(w/2-r,-h/2+r,r,-90*D,0);o.lineTo(w/2,h/2-r);o.absarc(w/2-r,h/2-r,r,0,90*D);o.lineTo(-w/2+r,h/2);o.absarc(-w/2+r,h/2-r,r,90*D,180*D);o.lineTo(-w/2,-h/2+r);o.absarc(-w/2+r,-h/2+r,r,180*D,270*D);return o};

export function printer(scene){
  /* built with its front towards +z, then turned to face the hall */
  const {x,z,w,d,h}=PRINT,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=180*D;scene.add(g);g.updateMatrixWorld(true);
  const b=new Batch(),inn=new Batch(),f=d/2,CX=.11,CY=1.235,WW=.62,WH=.72;/* the window and its middle */
  const shell=new THREE.MeshStandardMaterial({color:0x2b2f32,metalness:.55,roughness:.46}),pale=new THREE.MeshStandardMaterial({color:0x8d9396,metalness:.5,roughness:.42});
  /* ---------- body ---------- */
  for(const u of [-1,1])for(const v of [-1,1])b.cyl(M.rubber,.035,.040,.05,u*(w/2-.09),.025,v*(d/2-.09),0,0,0,20);
  b.box(shell,w,.72,d,0,.05+.36,0,0,.014).box(shell,w,.32,d,0,h-.16,0,0,.014).box(shell,.020,.92,d-.02,-w/2+.012,1.23,0,0,.004).box(shell,.020,.92,d-.02,w/2-.012,1.23,0,0,.004).box(shell,w-.02,.92,.02,0,1.23,-d/2+.012);
  b.box(shell,w/2-CX-WW/2+.0,.92,.02,(w/2+CX+WW/2)/2,1.23,f-.012).box(shell,w/2+CX-WW/2,.92,.02,(-w/2+CX-WW/2)/2,1.23,f-.012);
  b.box(shell,w,.07,.02,0,.80,f-.012);
  /* the door round the window */
  {const s=rounded(WW+.10,WH+.10,.05);s.holes.push(rounded(WW-.06,WH-.10,.055,new THREE.Path()));b.add(pale,new THREE.ExtrudeGeometry(s,{depth:.030,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:2,curveSegments:10}),CX,CY,f-.006)}
  {const s=rounded(WW-.045,WH-.085,.060);s.holes.push(rounded(WW-.075,WH-.115,.050,new THREE.Path()));b.add(M.rubber,new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:false,curveSegments:10}),CX,CY,f+.012)}
  for(const y of [CY-.26,CY+.26])b.cyl(M.chrome,.014,.014,.10,CX+WW/2+.070,y,f+.018,0,0,0,16);b.box(M.black,.026,.26,.030,CX-WW/2-.018,CY,f+.056,0,.008);for(const v of [-.10,.10])b.box(M.black,.022,.026,.03,CX-WW/2-.018,CY+v,f+.036);
  for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.cyl(M.chrome,.008,.008,.010,CX+u*(WW/2+.020),CY+v*(WH/2+.020),f+.032,90*D,0,0,6);
  /* lower doors with vents, a seam in the hood, a slim lamp that shows it is at work */
  for(const u of [-1,1]){b.box(pale,w/2-.035,.56,.012,u*w/4,.40,f+.004,0,.006).box(M.black,.13,.016,.016,u*.115,.60,f+.014,0,.005);for(let i=0;i<9;i++)b.box(M.black,.26,.006,.006,u*w/4,.20+i*.018,f+.0095)}
  b.box(M.black,w-.02,.006,.006,0,h-.30,f+.001).box(M.black,.34,.05,.24,-.18,h+.018,-.10,0,.01);for(let i=0;i<7;i++)b.box(M.steelDark,.30,.008,.012,-.18,h+.046,-.19+i*.03);
  const work=new THREE.MeshBasicMaterial();b.box(work,.46,.010,.006,CX,h-.20,f+.003);
  /* gas line up the wall side */b.tube(M.copper,[[-w/2+.10,h-.02,-d/2+.10],[-w/2+.10,h+.10,-d/2+.08],[-w/2+.10,h+.18,-d/2+.02],[-w/2+.10,h+.26,-d/2-.055],[-w/2+.10,h+1.2,-d/2-.06],[-w/2+.10,HTOP,-d/2-.06]],.011,10,60);
  /* ---------- the panel ---------- */
  const PX=-.355,cv=document.createElement('canvas'),W=256,H=320,c=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);cv.width=W;cv.height=H;tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const face=new THREE.MeshBasicMaterial({map:tx});
  b.box(M.black,.20,.25,.022,PX,1.42,f+.006,0,.008);{const o=new THREE.Mesh(new THREE.PlaneGeometry(.176,.22),face);o.position.set(PX,1.42,f+.0178);g.add(o)}
  b.cyl(M.red,.024,.024,.022,PX-.045,1.19,f+.012,90*D,0,0,28).cyl(M.yellow,.034,.034,.008,PX-.045,1.19,f+.002,90*D,0,0,32).cyl(M.chrome,.017,.017,.012,PX+.035,1.19,f+.004,90*D,0,0,24).cyl(M.black,.012,.012,.014,PX+.035,1.19,f+.006,90*D,0,0,20);
  let shown=-1,state='';const draw=(n,s)=>{shown=n;state=s;c.fillStyle='#050d11';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,170,90,.16)';c.fillRect(0,0,W,48);const say=(t,X,Y,z,k,g=500,a='left')=>{c.fillStyle=k;c.font=`${g} ${z}px ${F}`;c.textAlign=a;c.fillText(t,X,Y)};say('Helmet',20,35,30,'#fbf1e6',600);say(s,20,92,26,'#c7a98c');say(String(n),20,170,84,'#fbf1e6',600);say(`of ${LAYERS} layers`,20,206,26,'#c7a98c');c.fillStyle='rgba(255,170,90,.18)';c.fillRect(20,244,W-40,14);c.fillStyle='#ffa552';c.fillRect(20,244,(W-40)*n/LAYERS,14);tx.needsUpdate=true};
  /* ---------- the chamber ---------- */
  const cw=w-.06,wall=new THREE.MeshStandardMaterial({color:0x6d7072,metalness:.4,roughness:.55}),powder=new THREE.MeshStandardMaterial({color:0x77726b,roughness:.95}),z0=-d/2+.05,z1=f-.03;
  inn.box(wall,cw,.02,z1-z0,0,.80,(z0+z1)/2).box(wall,cw,.84,.012,0,1.24,z0).box(wall,.012,.84,z1-z0,-cw/2,1.24,(z0+z1)/2).box(wall,.012,.84,z1-z0,cw/2,1.24,(z0+z1)/2);for(let i=0;i<5;i++)inn.box(M.steelDark,cw-.06,.006,.004,0,.95+i*.16,z0+.008);
  inn.box(M.steelDark,.56,.075,.52,CX,BED-.052,-.01,0,.010).box(powder,.52,.012,.48,CX,BED-.008,-.01,0,.003).box(M.steel,.58,.018,.018,CX,BED-.006,.255,0,.003).box(M.steel,.58,.018,.018,CX,BED-.006,-.275,0,.003);
  /* two rails along the sides and the bridge that carries the head */
  const RY=1.575;for(const s of [-1,1])inn.cyl(M.chrome,.011,.011,.60,CX+s*.315,RY,-.02,90*D,0,0,18).box(M.steelDark,.05,.05,.03,CX+s*.315,RY,-.33).box(M.steelDark,.05,.05,.03,CX+s*.315,RY,.29);
  const K=lamps([[x-CX-.16,1.60,z-.18],[x-CX+.17,1.60,z+.14],[x-CX,1.05,z-.22]],[[.30,.135,.040],[.30,.135,.040],[.10,.036,.008]]);inn.build(g,{lamps:K,cast:false});b.build(g);
  const bridge=new THREE.Group(),head=new THREE.Group(),stem=new THREE.Mesh(K_geo(),K.on(M.chrome)),tip=new THREE.Group();g.add(bridge);bridge.add(head);head.add(stem,tip);bridge.position.set(CX,RY,0);
  {const q=new Batch();q.box(M.steelDark,.66,.034,.030,0,0,0,0,.005).box(M.black,.62,.010,.006,0,0,.017);for(const s of [-1,1])q.box(M.iron,.052,.056,.075,s*.315,0,0,0,.008);q.build(bridge,{lamps:K,cast:false});const e=new Batch();e.box(M.iron,.074,.078,.070,0,0,.030,0,.010).box(M.copper,.044,.010,.006,0,.012,.067);e.build(head,{lamps:K,cast:false});const n=new Batch();n.cyl(M.iron,.021,.021,.055,0,.062,0,0,0,0,20).cyl(M.copper,.018,.005,.040,0,.016,0,0,0,0,20);n.build(tip,{lamps:K,cast:false})}
  stem.position.z=tip.position.z=.030;
  /* the amber window */
  const amber=new THREE.Mesh(new THREE.PlaneGeometry(WW-.06,WH-.10),new THREE.MeshPhysicalMaterial({color:0x2a1204,roughness:.06,transparent:true,opacity:.26,envMapIntensity:.9,depthWrite:false}));amber.position.set(CX,CY,f+.006);amber.renderOrder=3;g.add(amber);
  /* ---------- the helmet in the making: everything above the level is still missing, what was just laid down glows ---------- */
  const lvl={value:0},heat={value:1},made=new THREE.MeshStandardMaterial({color:0x9b9da0,metalness:.9,roughness:.46,side:THREE.DoubleSide});made.onBeforeCompile=s=>{s.uniforms.lvl=lvl;s.uniforms.heat=heat;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float pY;').replace('#include <project_vertex>','#include <project_vertex>\npY=(modelMatrix*vec4(transformed,1.)).y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float pY;uniform float lvl,heat;').replace('#include <color_fragment>','#include <color_fragment>\nif(pY>lvl)discard;{float y=pY*900.,f=1.-smoothstep(.3,1.3,fwidth(y));diffuseColor.rgb*=1.-.16*f*(.5+.5*sin(y));}').replace('#include <emissivemap_fragment>','{float q=lvl-pY;totalEmissiveRadiance+=(vec3(5.2,1.75,.30)*exp(-q*420.)+vec3(1.15,.20,.02)*exp(-q*38.))*heat;}')};made.customProgramCacheKey=()=>'printed';
  const piece=new THREE.Group(),skin=K.on(made);piece.position.set(CX,BED,-.01);piece.rotation.y=24*D;g.add(piece);
  const warm=new THREE.MeshStandardMaterial({color:0x8f9295,metalness:.88,roughness:.5}),cart=new THREE.Group();cart.position.set(-.76,0,.02);g.add(cart);
  {const q=new Batch();for(const y of [.24,.80])q.box(M.steelDark,.40,.022,.60,0,y,0,0,.006);for(const u of [-1,1]){q.box(M.steel,.012,.045,.60,u*.196,.826,0).box(M.steel,.40,.045,.012,0,.826,u*.296);for(const v of [-1,1])q.bar(M.chrome,[u*.185,.07,v*.275],[u*.185,.815,v*.275],.009).cyl(M.rubber,.034,.034,.024,u*.185,.036,v*.275,0,0,90*D,18)}q.box(M.iron,.37,.006,.57,0,.8145,0);for(let i=0;i<9;i++)q.box(M.steelDark,.36,.008,.006,0,.820,-.24+i*.06);q.box(M.black,.26,.13,.34,0,.317,-.06,0,.012).box(M.paper,.10,.04,.002,0,.33,.112);q.build(cart)}
  let path=null,ready=false;const boxOf=o=>new THREE.Box3().setFromObject(o);
  const fill=(mask,leg)=>{const p=parts(mask),shape=[...p.slice(0,6).map(both),both(p[6])],mk=(m,to)=>{for(const q of shape){const o=new THREE.Mesh(q,m);o.userData.half=true;to.add(o)}};mk(skin,piece);piece.rotation.y=0;g.updateMatrixWorld(true);const s=boxOf(piece),k=TALL/(s.max.y-s.min.y);piece.scale.setScalar(k);piece.position.y=BED+(piece.position.y-s.min.y)*k-.001;piece.rotation.y=24*D;piece.updateWorldMatrix(true,true);
      /* where the head has to be: for every height and direction the outermost point of the helmet */
      const N=48,A=40,v=V(),t=Array.from({length:N},()=>new Float32Array(A*3));for(const q of shape){const a=q.attributes.position;for(let i=0;i<a.count;i+=2){v.fromBufferAttribute(a,i).multiplyScalar(k);const j=Math.min(N-1,Math.floor((v.y+(piece.position.y-BED))/TALL*N));if(j<0)continue;const e=Math.floor((Math.atan2(v.z,v.x)/6.28319+1)%1*A)%A,r=Math.hypot(v.x,v.z);if(r>t[j][e*3+2])t[j].set([v.x,v.z,r],e*3)}}
      path=(y,u)=>{const l=t[Math.min(N-1,Math.floor(clamp(y)*N))],a=((u%1)+1)%1*A,i=Math.floor(a),q=e=>{for(let n=0;n<A;n++){const o=((e+n)%A)*3;if(l[o+2])return l.subarray(o,o+2)}return [0,0]},m=q(i),n=q(i+1),f=a-i;return [mix(m[0],n[0],f),mix(m[1],n[1],f)]};
      /* what is ready: one more helmet and three plates */
      const lay=(geos,x,z,ry,size,rx=0,rz=0)=>{const o=new THREE.Group(),i=new THREE.Group();for(const q of geos){const m=new THREE.Mesh(q,warm);m.castShadow=m.receiveShadow=true;i.add(m)}i.rotation.set(rx*D,0,rz*D);o.add(i);let q=boxOf(o);const e=q.getSize(V());o.scale.setScalar(size/Math.max(e.x,e.y,e.z));q=boxOf(o);const m=q.getCenter(V());i.position.x-=m.x/o.scale.x;i.position.y-=q.min.y/o.scale.x;i.position.z-=m.z/o.scale.x;o.rotation.y=ry*D;o.position.set(x,.824,z);cart.add(o)};
      lay(shape,.0,.13,28,.33);const l=parts(leg);lay([l[3]],-.10,-.15,20,.15,-90);lay([l[4]],.085,-.15,-12,.24,-90);ready=true};
  /* ---------- light and sparks at the point of the head ---------- */
  const hot=sprite(glow,0xffa04a,.20,0),halo=sprite(glow,0xff7a22,.95,0),pool=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.5),new THREE.MeshBasicMaterial({map:glow,color:0xff8a3a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})),spit=sparks(g),at=V(0,0,0),up=V(0,.2,0);hot.renderOrder=halo.renderOrder=5;halo.position.set(CX,CY,f-.10);pool.rotation.x=-90*D;pool.position.set(CX,.014,f+.42);g.add(hot,halo,pool);
  let level=1,sec=0,cycle=-1;lettered.push(()=>draw(Math.max(0,shown),state||'Printing'));
  return {group:g,fill,hide:[hot,halo,pool,...spit.hide],get layer(){return shown},
    set(v,p){level=v;face.color.setScalar(.9*p)},
    tick(t,dt,cam,still){if(!ready)return;const s=still?46:(t+38)%LONG,k=clamp(s/DONE),done=s>=DONE,out=done?1-clamp((s-DONE-6)/3):clamp(s/2.4),run=done?0:clamp(s/1.6)*clamp((DONE-s)/1.2),far=cam.distanceToSquared(V(x,1.2,z))>90;
      const y=k*TALL;lvl.value=BED+y+(done?.02:0);heat.value=done?Math.exp(-(s-DONE)*.8):.9+.1*Math.sin(t*2.3);piece.visible=!(s<.05);
      const puls=still?1:.94+.04*Math.sin(t*1.7)+.02*Math.sin(t*3.1);K.k.value=out*puls*mix(.55,1,level);work.color.setRGB(2.4*out,1.05*out,.24*out);
      const [px,pz]=path(k,still?.62:t*.19),c1=Math.cos(24*D),s1=Math.sin(24*D),hx=clamp(px*c1+pz*s1,-.24,.24)*(done?0:1),hz=clamp(-px*s1+pz*c1-.01,-.22,.22)*(done?0:1);
      head.position.x+=(hx-head.position.x)*(still?1:Math.min(1,dt*7));bridge.position.z+=(hz-.030-bridge.position.z)*(still?1:Math.min(1,dt*7));const low=BED+y+.012-RY+(done?.07:0);tip.position.y+=(low-tip.position.y)*(still?1:Math.min(1,dt*5));stem.scale.y=Math.max(.01,-tip.position.y-.05);stem.position.y=(tip.position.y+.08)/2-.0;
      at.set(CX+head.position.x,BED+y+.002,bridge.position.z+.030);hot.position.copy(at);hot.material.opacity=run*.85*puls;halo.material.opacity=out*.10*mix(.6,1,level);pool.material.opacity=out*.10*puls;
      spit.tick(t,dt,run>.3&&!still&&!far?at:null,up,.34*run,BED);
      sec+=dt;if(sec>.5||shown<0){sec=0;const n=Math.round(k*LAYERS),q=done?'Cooling':'Printing';if((n!==shown||q!==state)&&(!far||shown<0))draw(n,q)}}}}
const HTOP=5.6,K_geo=()=>new THREE.CylinderGeometry(.0085,.0085,1,16);
