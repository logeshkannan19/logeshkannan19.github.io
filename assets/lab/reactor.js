/* The reactor in the back corner: a glass column between six ribs, two wound drums and a slow, bright core.
   It is joined to the duct and the pipes that end in this corner. The panel in front shows true readings of this visit. */
import {THREE,V,D,M,Batch,lathe,decal,glow,sprite,lettered,clamp} from './kit.js';
import {live} from '../os/core.js';
export const REACTOR={x:-8.35,z:5.35,ry:142};
const F='"Saira Condensed","Arial Narrow",sans-serif',MID=1.76;

export function reactor(scene,roof){
  const g=new THREE.Group();g.position.set(REACTOR.x,0,REACTOR.z);g.rotation.y=REACTOR.ry*D;scene.add(g);
  const b=new Batch(),cell=new THREE.MeshBasicMaterial(),ring=(m,r,q,y,n=72)=>b.add(m,new THREE.TorusGeometry(r,q,10,n),0,y,0,90*D);
  /* ---------- foot ---------- */
  b.cyl(M.iron,1.16,1.22,.13,0,.065,0,0,0,0,72).cyl(cell,1.125,1.125,.022,0,.139,0,0,0,0,72,true).cyl(M.steelDark,1.09,1.14,.24,0,.27,0,0,0,0,72).cyl(M.iron,1.02,1.07,.06,0,.42,0,0,0,0,72);
  for(let i=0;i<36;i++){const a=i*10*D;b.box(M.black,.075,.12,.03,Math.sin(a)*1.112,.27,Math.cos(a)*1.112,a,.004)}
  for(let i=0;i<12;i++){const a=(i*30+15)*D;b.cyl(M.steel,.020,.020,.018,Math.sin(a)*.985,.455,Math.cos(a)*.985,0,0,0,6)}
  /* ---------- ribs, cut from plate, with a thinner steel face ---------- */
  const rib=(o,i,w)=>{const s=new THREE.Shape(),p=q=>q.map(v=>new THREE.Vector2(...v));s.moveTo(...o[0]);s.splineThru(p(o.slice(1)));s.lineTo(...i.at(-1));s.splineThru(p(i.slice(0,-1).reverse()));s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:22});e.translate(0,0,-w/2);return e},
    out=[[1.02,.44],[1.045,.95],[1.05,MID],[1.02,2.5],[.86,3.08]],inn=[[.80,.44],[.915,.80],[.945,MID],[.90,2.62],[.68,3.08]],R1=rib(out,inn,.078),R2=rib(out.map(([r,y])=>[r+.016,y]),out.map(([r,y])=>[r-.012,y]),.034);
  for(let i=0;i<6;i++){const a=i*60*D;b.add(M.iron,R1,0,0,0,0,a).add(M.steel,R2,0,0,0,0,a);const x=Math.cos(a),z=-Math.sin(a);for(const y of [.98,2.50])b.box(M.steelDark,.15,.10,.12,x*.985,y,z*.985,a,.012)}
  ring(M.steelDark,.965,.017,.98);ring(M.steelDark,.955,.017,2.50);
  /* ---------- glass and its collars ---------- */
  const collar=[[.76,0],[.75,.07],[.68,.11],[.665,.19],[.615,.21],[.60,.235],[.585,.235]];b.add(M.steelDark,lathe(collar,64),0,.44,0).add(M.steelDark,lathe(collar,64),0,3.08,0,180*D);ring(M.chrome,.632,.008,.655);ring(M.chrome,.632,.008,2.865);
  const glass=new THREE.Mesh(new THREE.CylinderGeometry(.585,.585,2.2,64,1,true),M.glass);glass.position.y=MID;glass.renderOrder=3;g.add(glass);
  /* ---------- two wound drums, one above and one below ---------- */
  for(const s of [1,-1]){const Y=v=>MID+s*v,rx=s>0?0:180*D;b.add(M.iron,lathe([[.10,.44],[.17,.47],[.20,.56],[.345,.66],[.355,.70],[.355,1.20],[.52,1.24],[.52,1.32]],56),0,MID,0,rx);for(let i=0;i<8;i++)ring(M.copper,.365,.027,Y(.735+i*.06),56);ring(M.chrome,.135,.014,Y(.452),40);ring(cell,.27,.006,Y(.612),56)}
  /* ---------- crown and the duct that joins the one along the wall ---------- */
  b.cyl(M.iron,.96,.92,.15,0,3.155,0,0,0,0,72).cyl(cell,.925,.925,.016,0,3.238,0,0,0,0,72,true).add(M.steelDark,lathe([[.97,0],[.95,.07],[.70,.17],[.46,.30],[.36,.40],[.33,.52],[0,.52]],64),0,3.245,0);
  for(let i=0;i<12;i++){const a=(i*30+15)*D;b.cyl(M.steel,.020,.020,.02,Math.sin(a)*.86,3.345,Math.cos(a)*.86,0,0,0,6)}
  b.build(g);
  const q=new Batch(),X=REACTOR.x,Z=REACTOR.z,path=[[X,3.7,Z],[X,4.25,Z],[X-.18,4.80,Z-.05],[X-.62,5.04,Z-.20],[-9.4,5.05,4.85],[-9.4,5.05,4.6]],bend=new THREE.CatmullRomCurve3(path.map(p=>V(...p)),false,'centripetal');
  q.add(M.steelDark,new THREE.TubeGeometry(bend,48,.272,28));for(const u of [.02,.26,.44,.60,.78]){const p=bend.getPointAt(u),o=new THREE.Object3D();o.position.copy(p);o.lookAt(p.clone().add(bend.getTangentAt(u)));o.updateMatrix();const k=new THREE.TorusGeometry(.283,.017,10,44);k.applyMatrix4(o.matrix);q.add(M.iron,k)}
  q.build(roof);/* seen from above, the duct goes away together with the ceiling */
  /* the three thin wall pipes come down to the foot */
  [[-10.2,.05],[-10.05,.035],[-9.95,.035]].forEach(([x,r],i)=>q.tube(M.steelDark,[[x,4.35,5.9],[x,4.33,6.25+i*.05],[x+.02,4.05,6.42+i*.05],[x+.02,2.2,6.42+i*.05],[x+.03,.62,6.42+i*.05],[x+.12,.36,6.36+i*.04],[x+.55,.27,6.10+i*.05],[X-1.0,.27,Z+.42+i*.10]],r,12,90));
  for(const y of [1.2,2.9])q.box(M.iron,.46,.05,.10,-10.05,y,6.54,0,.008);
  q.tube(M.rubber,[[X+1.0,.10,Z+.45],[X+1.6,.045,Z+.75],[X+2.3,.04,Z+.95],[X+2.9,.04,6.55],[X+2.95,.35,6.86],[X+2.95,.9,6.9]],.032,10,60).box(M.iron,.30,.42,.14,X+2.95,1.08,6.92,0,.012).box(cell,.09,.012,.006,X+2.95,1.20,6.846);
  q.build(scene);
  /* ---------- light: a soft column, two slow spirals, three turning rings and the heart ---------- */
  const u={t:{value:0},on:{value:1}},col=(r,k,p)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,2.0,40,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{...u,k:{value:k},p:{value:p}},vertexShader:'varying vec3 n,e;varying float y;void main(){y=position.y;vec4 q=modelViewMatrix*vec4(position,1.);e=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
    fragmentShader:'uniform float t,on,k,p;varying vec3 n,e;varying float y;float h(float x){return .5+.5*sin(x);}void main(){float f=pow(abs(dot(normalize(n),normalize(e))),p),a=abs(y);float w=.70+.16*h(a*9.-t*1.1)+.14*h(a*23.-t*1.9);float mid=exp(-a*a*5.);gl_FragColor=vec4(vec3(.10,.72,.98)*k*f*w*(.55+.75*mid)*smoothstep(1.,.62,a)*on,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.position.y=MID;g.add(m);return m};
  col(.25,.085,2.4);col(.050,.62,1.1);
  const coil=new THREE.Group();coil.position.y=MID;g.add(coil);{const w=new Batch();for(const s of [0,Math.PI]){const p=[];for(let i=0;i<=44;i++){const v=i/44,a=s+v*Math.PI*5,r=.10+.085*Math.sin(v*Math.PI);p.push([Math.cos(a)*r,-.44+v*.88,Math.sin(a)*r])}w.tube(cell,p,.0045,6,220)}w.build(coil,{cast:false,receive:false})}
  const turn=[[.470,.10,0],[.365,-.16,64],[.268,.24,-58]].map(([r,v,tilt],k)=>{const h=new THREE.Group(),s=new THREE.Group(),w=new Batch();h.position.y=MID;h.rotation.set(tilt*D,0,0);h.add(s);g.add(h);w.add(M.steel,new THREE.TorusGeometry(r,.015,12,80)).add(M.steelDark,new THREE.TorusGeometry(r-.056,.009,10,80));const n=10;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,e=.20,p=new THREE.Shape();p.absarc(0,0,r-.018,-e,e,false);p.absarc(0,0,r-.046,e,-e,true);if(i%2===0||k<1)w.add(cell,new THREE.ExtrudeGeometry(p,{depth:.010,bevelEnabled:false,curveSegments:8}),0,0,-.005,0,0,a)}w.build(s,{cast:false});return {h,s,v,tilt}});
  const heart=new THREE.Mesh(new THREE.SphereGeometry(.082,32,20),new THREE.MeshBasicMaterial()),halo=sprite(glow,0x35c6e8,1.35,.1);heart.position.y=halo.position.y=MID;g.add(heart,halo);
  const pool=decal(glow,0x3fc4dc,5.2,5.2,.12);pool.rotation.x=-90*D;pool.position.y=.013;g.add(pool);
  /* ---------- panel ---------- */
  const W=640,H=440,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
  const face=new THREE.MeshBasicMaterial({map:tx}),stand=new THREE.Group(),w=new Batch();stand.position.set(1.32,0,1.12);stand.rotation.y=-14*D;g.add(stand);
  w.cyl(M.iron,.20,.22,.035,0,.018,0,0,0,0,40).box(M.steelDark,.09,.98,.05,0,.51,-.02,0,.01).box(M.iron,.76,.545,.05,0,1.16,.02,0,.014,-28*D).box(M.steel,.18,.10,.05,0,1.05,-.03,0,.01,-28*D);w.build(stand);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.70,.481),face);s.position.set(0,1.16+.0262*Math.sin(28*D),.02+.0262*Math.cos(28*D));s.rotation.x=-28*D;stand.add(s);
  let lamps=true;const past=[];const draw=()=>{const y='#eefafc',m='#7fa4ab',a='rgba(127,233,246,',say=(t,x,Y,z,k,wg=500,al='left')=>{c.fillStyle=k;c.font=`${wg} ${z}px ${F}`;c.textAlign=al;c.fillText(t,x,Y)},v=Math.floor((performance.now()-live.started)/1000);
    c.fillStyle='#040c10';c.fillRect(0,0,W,H);c.fillStyle=a+'.10)';c.fillRect(0,0,W,58);say('Reactor',28,42,34,y,600);say(lamps?'Lights on':'Lights off',W-28,41,29,lamps?'#7fe9f6':y,600,'right');
    const f=live.fps;say(f||'...',28,188,132,y,600);const X=36+c.measureText(f||'...').width;say('frames a second',X,150,30,'#b3d3d9');say('on your device',X,186,30,m);
    /* the last readings, one a second */
    const n=36,bw=(W-56)/n;for(let i=0;i<n;i++){const k=past[past.length-n+i],h=k?Math.max(4,clamp(k/60)*74):3;c.fillStyle=k?(i===n-1?'#7fe9f6':a+'.42)'):a+'.14)';c.fillRect(28+i*bw,296-h,bw-4,h)}
    c.fillStyle=a+'.25)';c.fillRect(28,318,W-56,1.5);[['Graphics',live.mode||'Starting'],['Time in the laboratory',`${v/60|0} min ${String(v%60).padStart(2,'0')} s`]].forEach(([p,q],i)=>{say(p,28,360+i*46,30,m);say(q,W-28,360+i*46,30,y,500,'right')});tx.needsUpdate=true};draw();lettered.push(draw);
  let on=1,sec=0,spin=0;
  return {group:g,
    set(v,l,p){on=v;face.color.setScalar(.85*p);if(l!==lamps){lamps=l;draw()}},
    tick(t,dt,cam,still){const T=still?0:t,p=.93+.07*Math.sin(T*.9),k=on*p;u.t.value=T;u.on.value=k;cell.color.setRGB(.17*k,1.02*k,1.30*k);heart.material.color.setRGB(.85*k,1.85*k,2.15*k);halo.material.opacity=.16*k;pool.material.opacity=.07*k;
      if(!still){/* with the lights off it runs down almost to a standstill */spin+=dt*.35*on;coil.rotation.y=spin;for(const r of turn)r.s.rotation.z+=r.v*dt*on,r.h.rotation.set((r.tilt+9*Math.sin(t*.13+r.tilt))*D,(r.tilt*.4+12*Math.sin(t*.10+r.tilt))*D,0)}
      sec+=dt;if(sec>=1){sec=0;if(live.fps){past.push(live.fps);if(past.length>60)past.shift()}if(cam.position.distanceToSquared(g.position)<110)draw()}},
    get light(){return on*(.93+.07*Math.sin(u.t.value*.9))}}}
