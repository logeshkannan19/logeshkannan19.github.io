/* Puts the laboratory together and runs it: loading, light, camera travel, picking, quality levels and the frame loop. */
import {THREE,V,D,M,Batch,clamp,mix,lettered} from './kit.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {room,Floor,HALL} from './room.js';
import {desk,DESK} from './desk.js';
import {robot,bench,vitrine,vault} from './machines.js';
import {relics} from './relics.js';
import {stairs,DECK} from './stairs.js';
import {suits,strips} from './suits.js';
import {garage} from './garage.js';
import {block} from './beam.js';
import {core,grid,dust} from './holo.js';
import {table} from './table.js';
import {wall,TV,SHOW} from './wall.js';
import {reactor,REACTOR as RP} from './reactor.js';
import {screens} from './screens.js';
import {data,live,mark as number} from '../os/core.js';
const gsap=window.gsap;
export const TIERS={
  ultra:{name:'Ultra',px:2,msaa:4,ao:16,bloom:1,floor:.8,shadow:2048,dust:900,near:9},
  high:{name:'High',px:1.5,msaa:4,ao:10,bloom:1,floor:.55,shadow:2048,dust:600,near:7},
  balanced:{name:'Balanced',px:1.25,msaa:4,ao:0,bloom:1,floor:.4,shadow:1024,dust:350,near:4.6},
  performance:{name:'Performance',px:1,msaa:0,ao:0,bloom:0,floor:.28,shadow:1024,dust:120,near:0}};
const ORDER=['ultra','high','balanced','performance'];
export function guess(gl){const i=gl.getExtension('WEBGL_debug_renderer_info'),n=(i?gl.getParameter(i.UNMASKED_RENDERER_WEBGL):'')+'',m=innerWidth<820||matchMedia('(pointer:coarse)').matches;
  if(/swiftshader|llvmpipe|software|basic render/i.test(n))return 'performance';if(m)return /Apple GPU|Adreno.*7\d\d|Mali-G7[1-9]|Immortalis/i.test(n)?'balanced':'performance';
  if(/Apple M\d+ (Pro|Max|Ultra)|RTX|RX [67]\d{3}/i.test(n))return 'high';if(/Apple|GTX|Radeon|Arc/i.test(n))return 'high';return 'balanced'}

class Ambient extends GTAOPass{ /* light-made things have no body, so they leave no contact shadow */
  _overrideVisibility(){const c=this._visibilityCache;this.scene.traverse(o=>{if(o.visible&&(o.isPoints||o.isLine||o.isSprite||(o.isMesh&&(o.material.transparent||o.material.isShaderMaterial)))){o.visible=false;c.push(o)}})}
  _restoreVisibility(){const c=this._visibilityCache;for(const o of c)o.visible=true;c.length=0}}
const Grade={uniforms:{tDiffuse:{value:null},t:{value:0},v:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform float t,v;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tDiffuse,u).rgb;float l=dot(c,vec3(.3,.59,.11));c=mix(c*vec3(.94,1.01,1.035),c*vec3(1.03,1.,.965),smoothstep(.12,.75,l));c=mix(vec3(l),c,1.06);
float d=length((u-.5)*vec2(1.05,1.));c*=mix(1.,smoothstep(.98,.32,d),.62*v);c+=(h(u*913.+fract(t)*37.)-.5)*.018;gl_FragColor=vec4(c,1.);}`};

/* Surroundings seen in polished metal: dark hall, ceiling panels, warm windows, tunnel glow */
function hallEnv(r){const s=new THREE.Scene(),p=(c,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.background=new THREE.Color(.016,.018,.019);
  for(let i=0;i<4;i++)for(const x of [-2.6,0,2.6])p([7,8.6,8.4],.7,.45,x,4.2,-6+i*3.4);for(let i=0;i<4;i++)p([4.2,3,1.5],2.4,1.5,8,2,-8+i*2.8);for(let i=0;i<4;i++)p([5,6,6],1.6,.12,-8,2.6,-3+i*1.5);p([1.6,1.1,.6],4,1.8,0,.4,-13);for(let i=0;i<5;i++)p([4,5,5.2],.16,2.4,-5.4+i*.8,1,-9+i*.8);p([.1,.12,.13],30,30,0,-6,0);p([.35,.33,.3],12,1.6,0,1,9);
  const g=new THREE.PMREMGenerator(r),t=g.fromScene(s,.02).texture;g.dispose();return t}

export async function createLab(canvas,{tier='auto',reduced=false,mobile=false,progress=()=>{},on={}}={}){
  const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const auto={on:tier==='auto'};let T=auto.on?guess(renderer.getContext()):tier,scale=1;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.06,70);scene.background=new THREE.Color(0x020303);scene.fog=new THREE.FogExp2(0x05080a,.0125);
  /* everything starts at once: the models download while the hall is built and its shaders compile */
  let built=0,down=0;const bar=()=>progress(Math.min(.97,built*.36+down*.61)),step=v=>{built=v;bar()},next=()=>new Promise(r=>setTimeout(r));
  const L=new GLTFLoader(),got={},raw=async(f,size)=>{const r=await fetch(new URL('../models/'+f,import.meta.url));if(!r.ok)throw new Error(f+' '+r.status);const rd=r.body.getReader(),z=new ReadableStream({async pull(c){const {done,value}=await rd.read();if(done)return c.close();got[f]=Math.min(1,(got[f]||0)+value.length/(size||1));if(size){down=(got['props.bin']||0)*.54+(got['suits.bin']||0)*.12+(got['fleet.bin']||0)*.28+(got['mask.bin']||0)*.06;bar()}c.enqueue(value)}});return new Response(z.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
  const files=[raw('props.bin',3.5e6),raw('suits.bin',935887),raw('fleet.bin',2.35e6),raw('mask.bin',3.75e5),raw('leg.bin',506590)];files.forEach(f=>f.catch(()=>{}));
  const faces=['500 20px "Saira Condensed"','600 20px "Saira Condensed"','500 20px Saira'],type=(async()=>{for(let i=0;i<250;i++){const f=await Promise.all(faces.map(q=>document.fonts.load(q).catch(()=>[])));if(f.every(q=>q.length))return true;await new Promise(r=>setTimeout(r,120))}return false})();
  const sharp=mobile||T==='performance'?256:512;
  const env=hallEnv(renderer),show=strips(renderer,1,sharp),clockT={t0:performance.now(),getElapsedTime(){return (performance.now()-this.t0)/1000}};step(.18);
  /* ---------- building ---------- */
  const R=room(scene),floor=new Floor(scene,TIERS[T].floor);await next();step(.3);const early=await Promise.race([type,new Promise(r=>setTimeout(r,1500,false))]);await next();
  const scr=screens(),Dk=desk(scene,scr.tex);await next();step(.55);
  const Sx=suits(scene,renderer,data.projects);await next();step(.8);
  const ST=stairs(scene);
  const ice=vault(scene,4.75,1.62,HALL.z1),b1=bench(scene,-5.4,-1.55,78*D),vit=vitrine(scene,-8.9,1.4,90*D),Kx=relics(vit,show);
  const arms=[robot(.86),robot(1.05,M.steelDark)];arms[0].root.position.set(-7.15,0,-1.2);arms[0].root.rotation.y=80*D;arms[1].root.position.set(-7.6,0,-4.1);arms[1].root.rotation.y=95*D;arms.forEach(a=>scene.add(a.root));
  const TX=-1.7;block(TX,-6.9,.58);const TB=table(scene,{x:TX,z:-6.9}),WA=wall(scene,data.projects,{light:mobile||T==='performance'}),RX=reactor(scene,R.roof),heart=core(scene),G=grid(scene),DU=dust(scene,900);await next();step(.95);
  /* ---------- light ---------- */
  const spot=(c,I,x,y,z,tx,ty,tz,a,pen,shadow)=>{const l=new THREE.SpotLight(c,I,0,a,pen,2);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);scene.add(l,l.target);l.userData.I=I;if(shadow){l.castShadow=true;l.shadow.bias=-.0004;l.shadow.normalBias=.02;l.shadow.radius=4;l.shadow.camera.near=.5;l.shadow.camera.far=14}return l},pt=(c,I,x,y,z,d)=>{const l=new THREE.PointLight(c,I,d,2);l.position.set(x,y,z);l.userData.I=I;scene.add(l);return l};
  const light={key:spot(0xffeedd,105,.35,5.3,1.5,-.05,.6,.1,.6,.85,1),cars:spot(0xf3f7ff,280,2.9,5.5,-9.2,6.9,.2,-11.2,1.0,.9,1),shop:spot(0xdcefff,130,-6.4,4.7,-1.6,-4.9,.3,-4.6,.82,.9,1),bays:spot(0xe4f3ff,105,-2,4.4,-4.6,-7.3,1.3,-11.9,.86,.95),win:spot(0xffcf96,85,8.4,3.4,-1.5,1,0,-6.5,.95,1),tun:pt(0xffd3a0,11,.5,1.7,-21.2,16),back:pt(0xffe2c2,13,0,4.1,4.6,9),core:pt(0x49e3f5,1.5,0,1.45,-.4,4),holo:pt(0x38d4ee,4.2,TX,2.5,-6.8,7),/* just in front of the glass, so the metal inside keeps its shape */react:pt(0xb4e2f5,15,RP.x+1.0,2.05,RP.z-1.3,9),row:spot(0xf3f7ff,95,.9,5.2,.6,5.6,.5,-.3,.95,.95),roof:spot(0xe9f1f2,150,0,5.5,-7.6,0,0,-7.4,1.15,1),hemi:new THREE.HemisphereLight(0xc3d3d8,0x2a2520,.34)};light.hemi.userData.I=.34;scene.add(light.hemi);
  /* faint cones under the main lamps */
  const cones=[[.35,5.3,1.5,.2,1.6,3.9],[2.9,5.5,-9.2,.2,2.2,4.6]].map(([x,y,z,r1,r2,h])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,48,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{on:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float on;varying vec2 u;varying vec3 n,p;void main(){float f=pow(abs(dot(normalize(n),normalize(p))),2.5);gl_FragColor=vec4(vec3(.5,.47,.42)*f*pow(max(u.y,0.),1.6)*.05*on,1.);}'}));m.position.set(x,y-h/2,z);scene.add(m);return m});
  /* build every shader once, side by side and in the format it is drawn in. Stand-in reflections of the right size keep them valid when the real ones arrive */
  const Cx=garage(scene,renderer,raw),shop=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),warm=()=>{scene.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[])if(m.isMeshStandardMaterial&&!m.envMap)m.envMap=env});renderer.setRenderTarget(shop);const p=renderer.compileAsync(scene,cam).catch(()=>{});renderer.setRenderTarget(null);return p};Sx.stand(show);Cx.stand(show);const first=warm();
  /* ---------- downloaded models ---------- */
  const get=async f=>{/* models are stored as byte columns with differences, deflated. Unpack, then put every vertex back together */
    const b=new Uint8Array(await f),n=new DataView(b.buffer).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(b.subarray(20,20+n))),o=28+n,im=new Set(j.images.map(i=>i.bufferView)),type={};j.accessors.forEach(a=>type[a.bufferView]=a.componentType);
    j.bufferViews.forEach((v,k)=>{if(im.has(k))return;const at=o+(v.byteOffset||0),l=v.byteLength,s=v.byteStride||(type[k]===5123?2:4),q=l/s,c=b.slice(at,at+l);for(let i=0;i<s;i++)for(let e=0,p=0,w=i*q;e<q;e++){p=(p+c[w+e])&255;b[at+e*s+i]=p}});return L.parseAsync(b.buffer,'')};
  const [pg,sg,wg,mg,lg]=await Promise.all([get(files[0]),files[1],files[2],files[3],files[4],first]);Sx.quick(sg);const glove=Sx.glove('veloxa',show);glove.position.set(0,1.075,.02);glove.rotation.y=-20*D;glove.scale.setScalar(1.12);b1.add(glove);Cx.quick(wg);TB.fill(lg);WA.fill(mg);const props=pg.scene;
  const box=o=>new THREE.Box3().setFromObject(o),seat=o=>{o.updateMatrixWorld(true);const b=box(o);o.position.y-=b.min.y;return b};
  await next();step(1);
  /* props */
  const put=(name,x,z,ry=0,size,y=0)=>{const src=props.getObjectByName(name);if(!src)return;const o=src.clone(),w=new THREE.Group();o.position.set(0,0,0);w.add(o);const b=box(w),s=b.getSize(V()),c=b.getCenter(V()),q=size?size/Math.max(s.x,s.y,s.z):1;o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(q);w.position.set(x,y,z);w.rotation.y=ry*D;w.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.envMap=env;m.material.envMapIntensity=.8;if(m.material.transparent){m.material.transparent=false;m.material.depthWrite=true}m.material.alphaTest=.5}});scene.add(w);return w};
  put('tool_cart',-7.0,.75,100,.95);put('metal_tool_chest',-8.95,-1.6,90,1.35);put('old_drill_press',-9.6,-3.4,90,1.85);put('steel_frame_shelves_01',-10.3,-5.4,90,2.1);put('steel_frame_shelves_01',-4.2,6.35,180,2.1);put('steel_frame_shelves_01',-1.9,6.35,180,2.1);put('portable_welding_cart',-6.2,-3.1,40,1.15);put('old_military_compressor',3.4,5.9,190,1.6);
  {const q=new Batch(),shelf=(x,z,ry)=>{for(const y of [.13,.56,1.0,1.44])for(let i=0;i<4;i++){if((i*7+y*10|0)%5===4)continue;const t=-.38+i*.25,c=Math.cos(ry),s=Math.sin(ry),h=.12+((i*13+y*31)%7)*.022,mt=[M.steelDark,M.iron,M.red,M.black][(i+y*9|0)%4];q.box(mt,.2,h,.26,x+t*c,y+h/2+.02,z-t*s,ry,.012).box(M.paper,.09,.035,.003,x+t*c+Math.sin(ry)*.132,y+h*.6,z-t*s+Math.cos(ry)*.132,ry)}};shelf(-10.3,-5.4,90*D);shelf(-4.2,6.35,180*D);shelf(-1.9,6.35,180*D);q.build(scene)}
  put('industrial_microscope',-5.25,-2.35,95,.46,.925);put('bench_vice_01',-5.05,-.7,75,.36,.925);put('circuit_board',-5.15,-1.72,60,.26,.93);put('circuit_board',.98,-.36,-30,.2,DESK+.002);for(let i=0;i<4;i++)put('old_tyre',-9.9,3.4,i*50,.68,i*.2);put('old_tyre',-9.2,3.75,20,.68);
  /* every metal gets its reflections, at its own strength */
  const shiny=new Set();scene.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[]){if(m.isMeshStandardMaterial&&!Sx.all.some(s=>s.mats.a===m||s.mats.b===m)){if(!m.envMap)m.envMap=env;m.userData.env=m.envMapIntensity;shiny.add(m)}}});
  const led=Object.fromEntries(['white','cool','ceil','shop','run','spot','warm','cyan','ember'].map(k=>[k,M[k].color.clone()])),blind=R.blind.color.clone();
  const P={ceil:1,shop:1,run:1,tun:1,win:1,key:1,cars:1,env:1,holo:1,core:1,grid:1,dust:1,...Object.fromEntries(data.projects.map((p,i)=>['bay'+i,1])),...Object.fromEntries(Object.keys(Dk.screens).map(k=>['s_'+k,1]))};
  /* the reactor is the light switch: lamps fade one zone after another, holograms and monitors stay on. [level when off, turn from 0 to 1] */
  const REST={shop:[.02,0],key:[0,.12],ceil:[.02,.24],cars:[.02,.4],win:[.16,.6],tun:[.14,.7],env:[.13,.3],dust:[.45,.2],...Object.fromEntries(data.projects.map((p,i)=>['bay'+i,[.15,.3+(5-i)*.06]]))},sw={k:1,on:true},Y={},
    lit=()=>{for(const k in P){const r=REST[k];if(!r){Y[k]=P[k];continue}const q=clamp((sw.k-r[1]*.55)/.45);Y[k]=P[k]*mix(r[0],1,q*q*(3-2*q))}return Y},
    lights=(v,{instant}={})=>{sw.on=v;gsap.killTweensOf(sw);if(instant)sw.k=v?1:0;else gsap.to(sw,{k:v?1:0,duration:reduced?.8:2.4,ease:'power1.inOut'})};
  const power=()=>{const P=lit(),live=mix(.2,1,sw.k),L=(k,v)=>M[k].color.copy(led[k]).multiplyScalar(v),bay=data.projects.reduce((s,p,i)=>s+P['bay'+i],0)/data.projects.length;L('ceil',P.ceil);L('shop',P.shop);L('run',P.run);L('spot',P.win);L('warm',P.tun);L('white',mix(.02,1,bay));L('cool',mix(.02,1,bay));L('cyan',P.holo);R.blind.color.copy(blind).multiplyScalar(P.win);R.run.material.opacity=.55*P.run;floor.u.uRun.value=P.run;ST.set(P.run);R.tun.forEach((m,i)=>m.opacity=(i%2?.5:.95)*P.tun);R.grz.forEach(m=>m.opacity=.5*P.win);
    const I=(k,v)=>light[k].intensity=light[k].userData.I*v;I('key',P.key);I('roof',P.ceil);I('cars',P.cars);I('row',P.cars);I('shop',P.shop);I('bays',bay);I('win',P.win);I('tun',P.tun);I('back',P.key);I('core',P.core);I('react',P.core*live);I('holo',P.holo);I('hemi',(.15+.85*P.env)*(at.place==='overview'?2.4:1));cones[0].material.uniforms.on.value=P.key;cones[1].material.uniforms.on.value=P.cars;Cx.light(P.cars);
    for(const m of shiny)m.envMapIntensity=m.userData.env*(.04+.96*P.env);data.projects.forEach((p,i)=>Sx.light(i,P['bay'+i]));for(const k in Dk.screens)Dk.screens[k].mesh.material.uniforms.on.value=P['s_'+k];heart.state.on=P.core;{const u=Dk.sheen.userData;u.ids.forEach((k,i)=>u.u.sOn.value[i]=P['s_'+k]);u.u.cOn.value=P.core}G.material.uniforms.on.value=P.grid;DU.material.uniforms.on.value=P.dust;powered=true};let powered=false;
  /* ---------- places ---------- */
  const W=o=>o.getWorldPosition(V()),spots=[],places={
    home:{name:'Command centre',pos:V(0,2.12,4.5),look:V(0,1.32,-2.2),fov:43,tall:{pos:V(.55,2.08,4.55),look:V(-.82,1.22,-3.4),fov:40}},
    overview:{name:'Overview',orbit:V(-.6,.4,-5),pos:V(-6.6,16.8,13.4),look:V(-1.3,.2,-4.1),fov:45},
    lab:{name:'Workshop floor',pos:V(-2.0,1.3,-1.75),look:V(-4.7,.72,-5.3),fov:44},
    bench:{name:'Research laboratory',pos:V(-3.75,1.78,-.35),look:V(-5.75,.98,-1.75),fov:46},
    bays:{name:'Armor gallery',pos:V(-2.2,3,-5.65),look:V(-6.8,1.7,-11.55),fov:50},
    projects:{name:'Hologram table',pos:V(TX+.20,1.74,-3.62),look:V(TX,1.17,-6.9),fov:43},
    ferrari:{name:'Ferrari 812',ride:'f812',pos:V(1.75,1.45,-6.6),look:V(6.0,.62,-7.65),fov:46},
    garage:{name:'Garage',pos:V(2.6,3.4,5.6),look:V(6.0,.3,-1.9),fov:44},
    tv:{name:'TV wall',pos:V(-2.95,1.95,1.75),look:V(TV.x,2.85,7),fov:48,tall:{pos:V(-3.45,2.1,-.7),look:V(TV.x,3.1,7),fov:48}},
    helmets:{name:'Helmet display',pos:V(3.85,1.9,2.95),look:V(SHOW.x-.1,1.95,6.6),fov:50,tall:{pos:V(3.7,1.8,2.5),look:V(SHOW.x,1.75,6.6),fov:50}},
    reactor:{name:'Reactor',pos:V(-4.75,1.75,.95),look:V(-8.0,1.92,5.1),fov:50,tall:{pos:V(-4.7,1.8,.8),look:V(-8.25,1.7,5.3),fov:46}},
    relics:{name:'Showcase',pos:V(-7.38,1.50,1.4),look:V(-8.9,.985,1.4),fov:45,tall:{pos:V(-6.65,1.55,1.4),look:V(-8.9,1.08,1.4),fov:46}},
    vault:{name:'Document vault',pos:V(3.35,1.75,-13.3),look:V(4.75,1.62,-17),fov:40},
    core:{name:'JARVIS',pos:V(0,1.66,.98),look:V(0,1.5,-.62),fov:40},
    chair:{name:'At the desk',pos:V(0,1.24,1.5),look:V(0,1.13,-.9),fov:60,tall:{pos:V(0,1.26,1.62),look:V(0,1.14,-.9),fov:56}},
    stairs:{name:'Turning steps',pos:V(.42,1.66,3.45),look:V(.92,1.42,8.4),fov:50,tall:{pos:V(.86,1.70,2.7),look:V(.98,1.36,8.4),fov:50}},
    walkway:{name:'Walkway',pos:V(1.0,DECK.y+1.62,6.44),look:V(-.75,1.05,-6.2),fov:56,tall:{pos:V(1.0,DECK.y+1.62,6.32),look:V(-1.1,1.0,-6.4),fov:52}},
    papers:{name:'Resume',pos:V(1.42,1.5,.95),look:V(1.5,.78,.32),fov:40}};
  /* every car and motorcycle has a place of its own in front of it */
  const RIDE={g63:[[1.7,1.75,-12.5],[6.0,.88,-13.9],46],svj:[[1.7,1.40,-9.7],[6.0,.56,-10.75],46],bmw:[[1.75,1.55,-3.45],[6.0,.56,-4.55],46],bent:[[2.75,2.05,1.55],[6.1,.52,-1.45],46],must:[[2.7,1.95,4.9],[6.2,.55,1.75],46],super:[[-3.2,1.05,-2.35],[-5.35,.56,-4.55],40],street:[[-1.95,1.10,-3.75],[-3.75,.55,-5.95],40]};
  for(const v of data.vehicles){const r=RIDE[v.id];if(r){const p=V(...r[0]),l=V(...r[1]);places[v.place]={name:v.name,ride:v.id,pos:p,look:l,fov:r[2],/* a phone stands a step further back */tall:{pos:l.clone().lerp(p,1.16)}}}}
  data.projects.forEach((p,i)=>{const g=Sx.all[i].group,f=V(0,0,1).applyQuaternion(g.quaternion),c=g.position;places['suit_'+p.id]={name:p.name,suit:p.id,pos:c.clone().addScaledVector(f,3.1).setY(1.55),look:c.clone().setY(1.36),fov:42,/* on a phone the name sign stays clear of the page heading */tall:{pos:c.clone().addScaledVector(f,3.5).setY(1.55),look:c.clone().setY(1.5)}}});
  for(const id in Dk.screens){const s=Dk.screens[id];s.mesh.updateWorldMatrix(true,false);const c=W(s.mesh),n=V(0,0,1).transformDirection(s.mesh.matrixWorld);places['s_'+id]={name:{identity:'Identity',career:'Career',analytics:'Analytics',skills:'Skills',terminal:'Terminal',status:'Laboratory status',contact:'Communication terminal',archive:'Project archive'}[id],screen:s,c,n,look:c,pos:c.clone().addScaledVector(n,1),fov:40}}
  const hit=(id,place,label,text,app,arg,c,size,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial());m.position.copy(c);m.rotation.y=ry;m.visible=false;scene.add(m);m.updateMatrixWorld(true);const s={id,place,label,text,app,arg,mesh:m,size,top:V(c.x,c.y+size[1]/2,c.z)};m.userData.s=s;spots.push(s)};
  const say={identity:['Identity','Who I am','identity'],career:['Career','Experience and education','career'],analytics:['Analytics','Charts from the project data','analytics'],skills:['Skills','What I work with','skills'],terminal:['Terminal','Type commands','terminal'],status:['System status','Settings and performance','settings'],contact:['Communication terminal','Email, LinkedIn, GitHub, message form','contact'],archive:['Project archive','All six projects','projects']};
  for(const id in Dk.screens){const s=Dk.screens[id],o=s.group,e=new THREE.Euler().setFromQuaternion(s.mesh.getWorldQuaternion(new THREE.Quaternion()),'YXZ');hit(id,'s_'+id,...say[id],null,W(s.mesh),[s.w,s.h,.05],e.y)}
  hit('core','core','JARVIS','Ask the assistant','jarvis',null,V(0,1.56,-.62),[.5,.5,.5]);
  hit('projects','projects','Hologram table','Featured projects and case studies','projects',null,V(TX,1.0,-6.9),[1.5,2.0,1.5],3*D);
  for(const v of data.vehicles){const {b}=Cx.all.find(s=>s.id===v.id),h=b.bike?1.22:v.id==='g63'?1.98:1.36;hit(v.place,v.place,v.name,'Click to start it',null,null,V(b.x,h/2+.01,b.z),b.bike?[.86,h,2.15]:[2.1,h,4.85],b.ry*D);const k=spots.at(-1);k.ride=true;
    /* the click follows the shape of the car: a low body and a narrower cabin, so the car behind stays within reach */
    if(!b.bike){const [hb,w,l,z]=v.id==='g63'?[1.22,1.78,3.2,-.72]:v.id==='bmw'?[.98,1.4,.45,.30]:[.86,1.5,2.3,-.35],p=[[2.02,hb,4.7,0,hb/2-h/2,0],[w,h-hb,l,0,hb/2,z]].flatMap(([x,y,d,X,Y,Z])=>[...new THREE.BoxGeometry(x,y,d).translate(X,Y,Z).toNonIndexed().attributes.position.array]);k.mesh.geometry=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(p,3))}}
  {const id='tv';hit(id,id,'TV wall','',null,null,V(TV.x,TV.y,TV.z),[TV.h*2.6+.1,TV.h+.1,.12]);/* a second click, in front of the screen, opens the film that is running */Object.defineProperties(spots.at(-1),{text:{get:()=>at.place===id&&!at.free?`Open the film of ${WA.now.name}`:'Films of the six projects'},app:{get:()=>at.place===id&&!at.free?'projects':null},arg:{get:()=>WA.now.id+'/film'}})}
  hit('helmets','helmets','Helmet display','One helmet in three finishes',null,null,V(SHOW.x,1.5,SHOW.z),[SHOW.w,1.2,.8]);
  hit('reactor','reactor','Reactor','',null,null,V(RP.x,1.85,RP.z),[2.3,3.6,2.3],RP.ry*D);spots.at(-1).act='lights';Object.defineProperty(spots.at(-1),'text',{get:()=>sw.on?'Click to turn the lights off':'Click to turn the lights on'});
  hit('relics','relics','Showcase','Chest reactor and the vehicle keys',null,null,V(-8.9,1.0,1.4),[.66,2.0,1.34]);
  /* in front of the case every key can be taken: it leads to its vehicle */
  for(const {v,at:p} of Kx.keys){hit('key_'+v.id,v.place,v.name,'Take this key and go to it',null,null,p,[.34,.10,Kx.w*.94]);spots.at(-1).near=2.9}
  /* the first click opens the door, the next one climbs. Up on the walkway the opening leads down again */
  hit('stairs','stairs','Door','',null,null,V(1,1.25,6.94),[2.3,2.5,.22]);{const up=()=>at.place==='stairs'&&!at.free;Object.defineProperties(spots.at(-1),{place:{get:()=>up()?'walkway':'stairs'},label:{get:()=>up()?'Turning steps':'Door'},text:{get:()=>up()?'Click to walk up':'Click to open it'}})}
  hit('down','home','Turning steps','Click to walk down',null,null,V(1,DECK.y+1.08,7.1),[1.2,2.14,.3]);spots.at(-1).near=2.4;
  hit('chair','chair','Chair','Take a seat',null,null,V(0,.74,1.66),[.80,1.10,.80]);
  hit('lab','lab','Motorcycle station','Experiments and creative work','laboratory','experiments',V(-4.6,.62,-5.25),[2.6,1.25,2.3],-28*D);spots.at(-1).skip=true;/* the window of the laboratory still grows out of this corner, a click goes to the motorcycles */
  hit('bench','bench','Engineering bench','Research and source code','laboratory','research',V(-5.4,1.02,-1.55),[2.55,1.25,1],78*D);
  hit('vault','vault','Document vault','Resume, certificates and documents','archives',null,V(4.75,1.62,-16.8),[2.4,2.4,.5]);
  hit('papers','papers','Resume','One page, ready to read','resume',null,V(1.53,DESK+.03,.42),[.34,.07,.34],-.3);
  data.projects.forEach((p,i)=>{const g=Sx.all[i].group;hit('suit_'+p.id,'suit_'+p.id,p.name,number(p.id)+'. '+p.line,'projects',p.id,V(g.position.x,1.5,g.position.z),[1.7,2.9,1.1],g.rotation.y)});
  /* corner brackets around whatever is pointed at */
  const br=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:new THREE.Color(.6,2.3,2.7),transparent:true,opacity:0,depthTest:false,depthWrite:false}));br.renderOrder=20;br.frustumCulled=false;scene.add(br);
  const mark=s=>{const [w,h,d]=s.size.map(x=>x/2+.02),L=Math.min(.22,Math.min(w,h)*.5),q=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){const p=[x*w,y*h,z*d];q.push(...p,p[0]-x*L,p[1],p[2],...p,p[0],p[1]-y*L,p[2],...p,p[0],p[1],p[2]-z*Math.min(L,d))}br.geometry.dispose();br.geometry=new THREE.BufferGeometry();br.geometry.setAttribute('position',new THREE.Float32BufferAttribute(q,3));br.position.copy(s.mesh.position);br.quaternion.copy(s.mesh.quaternion)};
  /* ---------- picture ---------- */
  const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:TIERS[T].msaa})),rp=new RenderPass(scene,cam),ao=new Ambient(scene,cam,4,4),bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.34,.62,1),out=new OutputPass(),grade=new ShaderPass(Grade);
  ao.updateGtaoMaterial({radius:.42,distanceExponent:1.5,thickness:1.1,scale:1.15,distanceFallOff:1,screenSpaceRadius:false});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12});[rp,ao,bloom,out,grade].forEach(p=>composer.addPass(p));
  let w=1,h=1;const size=()=>{w=canvas.clientWidth||innerWidth;h=canvas.clientHeight||innerHeight;const q=TIERS[T],pr=Math.min(devicePixelRatio||1,Math.max(q.px,Math.sqrt(q.px*q.px*9e5/(w*h))))*scale;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);composer.setPixelRatio(pr);composer.setSize(w,h);floor.scale=q.floor;floor.size(w*pr,h*pr);cam.aspect=w/h;DU.material.uniforms.px.value=heart.group.children.find(o=>o.isPoints).material.uniforms.px.value=pr*h/900;dirty=true};let dirty=true;
  const setTier=(n,keep)=>{T=n;const q=TIERS[n];if(!keep)scale=1;ao.enabled=!!q.ao;if(q.ao)ao.updateGtaoMaterial({samples:q.ao});bloom.enabled=!!q.bloom;for(const t of [composer.renderTarget1,composer.renderTarget2])if(t.samples!==q.msaa){t.samples=q.msaa;t.dispose()}for(const k of ['key','cars','shop']){const s=light[k].shadow;if(s.mapSize.x!==q.shadow){s.mapSize.set(q.shadow,q.shadow);s.map?.dispose();s.map=null}}DU.geometry.setDrawRange(0,q.dust);renderer.shadowMap.needsUpdate=true;live.mode=q.name;size();on.tier?.(n,auto.on)};
  /* ---------- camera ---------- */
  const rig={pos:V(0,2.12,4.5),look:V(0,1.32,-2.2),fov:43,sx:0,sy:0,yaw:0,pitch:0,zoom:0},at={place:'home',fly:null,free:false},ptr={x:0,y:0,sx:0,sy:0,in:false};let bias={x:0,y:0};
  const wide=f=>{const a=w/h;return a>=1.35?f:clamp(2*Math.atan(Math.tan(f*D/2)*1.35/a)/D,f,f+30)};
  const target=id=>{const p=places[id];if(!p.screen)return p.tall&&w/h<.8?{...p,...p.tall}:p;const f=wide(p.fov)*D/2,a=w/h,use=bias.x||bias.y?.62:.7,d=Math.max(p.screen.h/2/Math.tan(f)/use,p.screen.w/2/(Math.tan(f)*a)/.92);return {...p,pos:p.c.clone().addScaledVector(p.n,d)}};
  const settle=()=>{/* fold the visitor's own look-around into the pose before travelling */const q=aim();rig.look.copy(q.look);rig.pos.copy(q.pos);rig.yaw=rig.pitch=rig.zoom=0};
  const aim=()=>{const d=rig.look.clone().sub(rig.pos),r=d.length(),s=new THREE.Spherical().setFromVector3(d);if(places[at.place]?.orbit&&!at.free){const c=rig.look.clone(),o=rig.pos.clone().sub(c),q=new THREE.Spherical().setFromVector3(o);q.theta+=rig.yaw;q.phi=clamp(q.phi-rig.pitch,.25,1.42);q.radius=clamp(q.radius-rig.zoom*3,6,26);return {pos:c.clone().add(V().setFromSpherical(q)),look:c}}
    /* seated, a visitor can turn as far as the shoulders allow */if(at.place==='chair'&&!at.free)rig.yaw=clamp(rig.yaw,-1.75,1.75);s.theta+=rig.yaw;s.phi=clamp(s.phi-rig.pitch,.35,2.6);const f=V().setFromSpherical(s),pos=rig.pos.clone().addScaledVector(d.normalize(),rig.zoom);return {pos,look:pos.clone().add(f)}};
  /* a car or motorcycle starts when the visitor picks it and stops when the visitor leaves it */
  const drive=id=>{if(Cx.drive(id))on.engine?.(id)},/* and a suit wakes up the same way */wake=id=>{if(Sx.wake(id))on.power?.(null)};
  /* two directions mixed the way a head turns: round, never through the middle */
  const face=(a,b,k)=>{const p=new THREE.Spherical().setFromVector3(a),q=new THREE.Spherical().setFromVector3(b);let d=q.theta-p.theta;d-=Math.round(d/6.28318)*6.28318;return V().setFromSpherical(new THREE.Spherical(1,mix(p.phi,q.phi,k),p.theta+d*k))},ease=k=>k*k*(3-2*k);
  let foot=false,walking=false;
  const steps=(p,down,end)=>{const c=down?ST.way(p.pos.clone(),rig.pos.clone()):ST.way(rig.pos.clone(),p.pos.clone()),a={k:0},d0=rig.look.clone().sub(rig.pos),d1=p.look.clone().sub(p.pos),f0=rig.fov,s0=rig.sx,y0=rig.sy,t=down?8:9.5,q=V(),n=V();let last=0;walking=true;
    const pr=new Promise(ok=>{at.fly=gsap.to(a,{k:1,duration:t,ease:'sine.inOut',onUpdate(){const k=a.k,u=down?1-k:k;c.getPointAt(u,rig.pos);c.getPointAt(clamp(u+(down?-.17:.17)),q);c.getTangentAt(u,n);if(down)n.negate();const ahead=q.sub(rig.pos);if(ahead.lengthSq()<.2)ahead.copy(n);ahead.normalize();ahead.y=clamp(ahead.y,-.42,.30)-.16;
        let d=face(d0,ahead,ease(clamp(k/.14)));d=face(d,d1,ease(clamp((k-.80)/.20)));rig.look.copy(rig.pos).addScaledVector(d,mix(2,d1.length(),ease(clamp((k-.80)/.20))));rig.fov=mix(mix(f0,62,ease(clamp(k/.2))),p.fov,ease(clamp((k-.8)/.2)));rig.sx=mix(s0,end.sx,k);rig.sy=mix(y0,end.sy,k);
        const i=Math.round((rig.pos.y-ST.eye)/ST.rise);if(i!==last&&i>0&&i<18){last=i;on.step?.()}},onComplete(){at.fly=null;walking=false;ok()},onInterrupt:ok})});pr.time=t;return pr};
  const go=(id,{time,instant}={})=>{if(!places[id])return Promise.resolve();settle();at.fly?.kill();const p=target(id),from=rig.pos.clone(),dist=from.distanceTo(p.pos),lift=id==='walkway'||at.place==='walkway'?1:dist>5&&!places[id].orbit&&places[at.place]&&!places[at.place].orbit?.35:0,sat=!at.free&&at.place==='chair'||id==='chair',up=id==='walkway'&&(at.free?ST.zone==='room'&&ST.near(from)<2.6:at.place==='stairs'),down=id==='home'&&foot;foot=false;walking=false;at.place=id;at.free=false;R.roof&&roof(!p.orbit);on.move?.(id,p.name);drive(places[id].ride||null);wake(places[id].suit||null);hover(null);
    const end={sx:bias.x,sy:bias.y};if(instant||reduced){rig.pos.copy(p.pos);rig.look.copy(p.look);rig.fov=p.fov;Object.assign(rig,end);const d=Promise.resolve();d.time=0;return d}
    if(up||down)return steps(p,down,end);const dA=rig.look.clone().sub(from),dB=p.look.clone().sub(p.pos),round=dA.angleTo(dB)>115*D;
    const a={k:0},p0=from,l0=rig.look.clone(),f0=rig.fov,s0=rig.sx,y0=rig.sy,t=time||clamp(.9+dist*.13,1.1,2.8),mid=sat?climb(p0,p.pos)||route(p0,p.pos):route(p0,p.pos),pr=new Promise(ok=>{at.fly=gsap.to(a,{k:1,duration:t,ease:'power2.inOut',onUpdate(){const k=a.k;if(mid)rig.pos.copy(p0).multiplyScalar((1-k)*(1-k)).addScaledVector(mid,2*k*(1-k)).addScaledVector(p.pos,k*k);else rig.pos.lerpVectors(p0,p.pos,k);rig.pos.y+=Math.sin(k*Math.PI)*lift;const q=clamp(k*1.12);if(round)rig.look.copy(rig.pos).addScaledVector(face(dA,dB,ease(q)),mix(dA.length(),dB.length(),k));else rig.look.lerpVectors(l0,p.look,q*q*(3-2*q));rig.fov=mix(f0,p.fov,k);rig.sx=mix(s0,end.sx,k);rig.sy=mix(y0,end.sy,k)},onComplete(){at.fly=null;ok()},onInterrupt:ok})});pr.time=t;return pr};
  /* keep clear of the desk when crossing it low, and fly around the hologram table and its robots: x, z, distance to keep, height that is free again */
  const tall=[[TX,-6.9,1.95,2.5]],route=(a,b)=>{const top=Math.max(a.y,b.y);if(top>4)return null;let use=(a.z>-.4)!==(b.z>-.4);const m=a.clone().lerp(b,.5);if(use)m.setY(top+.75);
    for(let n=0;n<8;n++){let hit=false;for(const [x,z,r,free] of tall){if(Math.hypot(a.x-x,a.z-z)<r||Math.hypot(b.x-x,b.z-z)<r)continue;let near=r,at=0,ux=0,uz=0;for(let k=.05;k<1;k+=.05){const p=(1-k)*(1-k),q=2*k*(1-k),s=k*k;if(p*a.y+q*m.y+s*b.y>free)continue;const dx=p*a.x+q*m.x+s*b.x-x,dz=p*a.z+q*m.z+s*b.z-z,d=Math.hypot(dx,dz);if(d<near){near=d;at=k;ux=dx/(d||1);uz=dz/(d||1)}}if(near<r-.01){hit=use=true;const w=Math.min(2.2,(r-near+.04)/(2*at*(1-at)));m.x+=ux*w;m.z+=uz*w}}if(!hit)break}return use?m:null};
  /* in and out of the seat: up over the back of the chair, never through it */
  const climb=(a,b)=>{const far=a.z>b.z?a:b;return far.z>1.9&&far.y<4?V((a.x+b.x)/2,2.95,mix(1.5,far.z,.22)):null};
  const roof=v=>gsap.to(R.roof,{duration:.01,delay:v?.9:.35,onComplete(){R.roof.visible=v;renderer.shadowMap.needsUpdate=true}});
  const shiftTo=(x,y)=>{bias={x,y};gsap.to(rig,{sx:x,sy:y,duration:reduced?.01:.9,ease:'power3.out'});if(places[at.place]?.screen&&!at.fly&&!at.free)go(at.place,{time:.8})};
  /* ---------- pointer, wheel, touch and keys ---------- */
  const ray=new THREE.Raycaster(),meshes=spots.filter(s=>!s.skip).map(s=>s.mesh);let over=null,drag=null,blocked=false;const fingers=new Map();
  const hover=s=>{if(s===over)return;if(over&&Dk.screens[over.id])gsap.to(Dk.screens[over.id].mesh.material.uniforms.hover,{value:0,duration:.3});over=s;canvas.style.cursor=s?'pointer':'';if(s){mark(s);if(Dk.screens[s.id])gsap.to(Dk.screens[s.id].mesh.material.uniforms.hover,{value:1,duration:.25})}gsap.to(br.material,{opacity:s?1:0,duration:.25});on.hover?.(s)};
  const pick=(x,y)=>{const b=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1),cam);const l=ray.intersectObjects(meshes,false).filter(q=>q.distance<(q.object.userData.s.near||99)),f=l.find(q=>q.object.userData.s.id==='core'||q.object.userData.s.near)||l[0];return f&&f.distance<(at.place==='overview'?60:24)?f.object.userData.s:null};
  const evs={pointerdown(e){if(blocked)return;canvas.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false,t:e.pointerType,vx:0,vy:0,gap:gap()};on.touch?.()},
    pointermove(e){ptr.x=(e.clientX/innerWidth-.5)*2;ptr.y=(e.clientY/innerHeight-.5)*2;ptr.in=true;ptr.cx=e.clientX;ptr.cy=e.clientY;if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);if(!drag)return;if(fingers.size>1){const g=gap();zoom((g-drag.gap)*.012);drag.gap=g;drag.moved=true;return}
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<7)return;drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;if(at.fly)return;const k=(places[at.place]?.orbit&&!at.free?-.0042:.0026)*(drag.t==='touch'?1.35:1)*lab.look;rig.yaw+=dx*k;rig.pitch+=dy*k*(places[at.place]?.orbit&&!at.free?-1:1);drag.vx=dx*k;drag.vy=dy*k;hover(null)},
    pointerup(e){fingers.delete(e.pointerId);const d=drag;if(!fingers.size)drag=null;if(d&&!d.moved&&!blocked){const s=pick(e.clientX,e.clientY);foot=s?.id==='down';if(s)on.pick?.(s);else on.empty?.()}else if(d&&!reduced)gsap.to(rig,{yaw:rig.yaw+d.vx*7,pitch:rig.pitch,duration:.7,ease:'power3.out',overwrite:'auto'})},
    pointercancel(e){fingers.delete(e.pointerId);drag=null},pointerleave(){ptr.in=false;hover(null)},wheel(e){if(blocked)return;e.preventDefault();zoom(-clamp(e.deltaY,-120,120)*.0032)}};
  const gap=()=>{const [a,b]=[...fingers.values()];return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},zoom=d=>{if(at.fly)return;const o=places[at.place]?.orbit&&!at.free;gsap.to(rig,{zoom:clamp((rig._z??rig.zoom)+d,o?-3:-1.2,o?3:2.2),duration:.5,ease:'power3.out',onUpdate(){rig._z=undefined}})};
  for(const k in evs)canvas.addEventListener(k,evs[k],{passive:false});
  const keys=new Set(),map={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'},vel=V();
  const solid=[[0,.2,2.75,2.35],[TX,-6.9,1.95,1.35],...[0,1,2,3,4,5].map(i=>[6.65,-14+i*3.1,2.5,1.95]),[-4.6,-5.3,2.0,1.7],[SHOW.x,SHOW.z,2.1,.95],[RP.x,RP.z,2.2,2.2],[-5.6,-1.5,1,1.5],[-7.4,-2.7,.9,1.9]];
  const walk=dt=>{let f=0,s=0;if(!blocked){f=(keys.has('f')?1:0)-(keys.has('b')?1:0);s=(keys.has('r')?1:0)-(keys.has('l')?1:0)}if((f||s)&&!at.free){if(at.fly){at.fly.kill();at.fly=null}settle();if(places[at.place]?.orbit){rig.pos.set(0,1.68,4.6);rig.look.set(0,1.4,-3);roof(true)}at.free=true;walking=false;ST.locate(rig.pos);on.move?.('walk','Walking')}
    const q=aim(),d=q.look.sub(q.pos).setY(0).normalize(),r=V(-d.z,0,d.x),want=d.multiplyScalar(f*2.6).addScaledVector(r,s*2.2);vel.lerp(want,1-Math.exp(-dt*7));if(vel.lengthSq()<1e-5)return;const step=vel.clone().multiplyScalar(dt);rig.pos.add(step);rig.look.add(step);
    const p0=rig.pos.clone(),p=rig.pos,[eyes,round]=ST.walk(p,f);if(ST.zone==='room'&&p.z<=HALL.z0-.9){p.x=clamp(p.x,HALL.x0+.7,HALL.x1-2.2);p.z=Math.max(p.z,HALL.z1+.8);for(const [x,z,a,b] of solid){const u=(p.x-x)/a,v=(p.z-z)/b,l=Math.hypot(u,v);if(l<1&&l>1e-4){p.x=x+u/l*a;p.z=z+v/l*b}}const a=Math.atan2(p.x,-(p.z+4.4)),rr=Math.hypot(p.x,p.z+4.4);if(p.z<-4.4&&p.x<-2&&rr>8.7){p.x*=8.7/rr;p.z=-4.4+(p.z+4.4)*8.7/rr}}p.y+=(eyes-p.y)*Math.min(1,dt*(ST.zone==='steps'?7:3));rig.look.add(p.clone().sub(p0));/* going round the post, the head turns along */if(round){rig.look.sub(p).applyAxisAngle(V(0,1,0),round).add(p);vel.applyAxisAngle(V(0,1,0),round)}};
  const kd=e=>{if(blocked||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;const k=map[e.code];if(k&&(!e.target.closest?.('button,a,[role=dialog]')||e.code.startsWith('Key'))){keys.add(k);e.preventDefault()}},ku=e=>keys.delete(map[e.code]),blur=()=>keys.clear();addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',blur);
  /* ---------- frame loop ---------- */
  const hide=[G,DU,br,...TB.hide,...cones],v=V(),q0=new THREE.Quaternion();let running=false,raf=0,last=0,acc=0,frames=0,slow=0,good=0,sT=0,armT=0,idle=1,quiet=false,quietT=0,cap=16.7,probe=null;
  const frame=now=>{if(!running)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016),real=now-last;last=now;const t=clockT.getElapsedTime();
    /* some browsers hold every page to 30 frames a second to save battery. Draw nothing for a moment to see what is allowed, so that is never mistaken for a slow device */
    if(probe){probe.push(real);if(probe.length<12)return;cap=probe.slice(2).sort((a,b)=>a-b)[5];probe=null;acc=frames=slow=0;setTimeout(()=>cap=16.7,120000);return}
    if(quiet){quietT+=real;if(quietT<48)return;quietT=0}
    walk(dt);{const o=walking||!at.free&&(at.place==='walkway'||at.place==='stairs'&&ST.near(rig.pos)<4.4)||at.free&&(ST.zone!=='room'||ST.near(rig.pos)<2.7);if(ST.door(o))on.door?.(o);if(ST.tick(dt,reduced))renderer.shadowMap.needsUpdate=true}if(at.free){if(Cx.running&&Cx.far(rig.pos))drive(null);if(Sx.awake&&Sx.far(rig.pos))wake(null)}ptr.sx+=(ptr.x-ptr.sx)*Math.min(1,dt*2.6);ptr.sy+=(ptr.y-ptr.sy)*Math.min(1,dt*2.6);const p=aim(),m=reduced?0:(at.fly?.35:1);cam.position.copy(p.pos);v.copy(p.look);if(m&&!places[at.place]?.orbit){const d=v.clone().sub(p.pos).normalize(),r=V(-d.z,0,d.x),near=places[at.place]?.screen?.25:1;cam.position.addScaledVector(r,(ptr.sx*.11+Math.sin(t*.23)*.018)*m*near);cam.position.y+=(-ptr.sy*.05+Math.sin(t*.31)*.012)*m*near}cam.lookAt(v);cam.fov=wide(rig.fov);if(Math.abs(rig.sx)>.001||Math.abs(rig.sy)>.001)cam.setViewOffset(w,h,rig.sx*w,rig.sy*h,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
    if(ptr.in&&!drag&&!at.fly&&!blocked&&!fingers.size&&matchMedia.hover)hover(pick(ptr.cx,ptr.cy));
    power();heart.tick(t,dt,cam);TB.set(P.holo);TB.tick(t,dt,reduced);WA.set(P.holo);RX.set(P.core*mix(.24,1,sw.k),sw.on,P.core);RX.tick(t,dt,cam,reduced);WA.tick(t,dt,at.place==='tv'&&!at.fly,reduced);G.material.uniforms.t.value=DU.material.uniforms.t.value=t;Sx.near(cam,TIERS[T].near);if(Cx.near(cam,TIERS[T].near))renderer.shadowMap.needsUpdate=true;for(const k in Dk.screens){const u=Dk.screens[k].mesh.material.uniforms;u.t.value=t;u.glass.value+=((at.place==='s_'+k?.97:.86)-u.glass.value)*Math.min(1,dt*3)}ice.door.rotation.z=Math.sin(t*.1)*.12;for(const s of Sx.all){const on=at.place==='suit_'+s.id&&!at.fly,r=s.man.rotation;if(on&&!reduced)r.y+=dt*.3;else if(Math.abs(r.y)>.001){r.y=r.y%(Math.PI*2);if(r.y>Math.PI)r.y-=Math.PI*2;r.y*=Math.exp(-dt*3)}}
    armT+=dt*(reduced?.0:1)*P.shop;const a=armT;arms[0].pose(Math.sin(a*.37)*.42+.05,.42+Math.sin(a*.29)*.2,.98+Math.sin(a*.41+1)*.22,.55+Math.sin(a*.53)*.25,Math.sin(a*.61)*1.2,.5+.5*Math.sin(a*.9));arms[1].pose(Math.sin(a*.31+2)*.55,.2+Math.sin(a*.23+1)*.26,1.12+Math.sin(a*.33)*.25,.4+Math.sin(a*.47+2)*.3,Math.sin(a*.4)*.9,.5+.5*Math.sin(a*.7));
    br.material.opacity&&br.scale.setScalar(1+Math.sin(t*3)*.004);sT+=dt;if(sT>(T==='performance'?.11:.045)){sT=0;scr.next(t)}
    renderer.toneMappingExposure+=((places[at.place]?.orbit&&!at.free?1.5:1)-renderer.toneMappingExposure)*Math.min(1,dt*2.2);renderer.info.reset();Cx.tick(dt,cam.position,reduced);{const woke=Sx.tick(dt,cam.position);if(woke)on.power?.(woke)}Cx.mirror(true);floor.render(renderer,scene,cam,hide);Cx.mirror(false);grade.uniforms.t.value=t%10;composer.render();on.frame?.(t);
    acc+=real;frames++;if(acc>1000){const f=Math.round(frames*1000/acc);live.fps=f;acc=frames=0;on.fps?.(f);if(auto.on&&!quiet&&document.hasFocus()&&t>4&&!at.fly){if(f<Math.min(34,820/cap))slow++;else slow=0;if(slow===2&&cap<17){probe=[]}else if(slow>=3){slow=0;if(scale>.72){scale*=.85;size()}else{const i=ORDER.indexOf(T);if(i<3)setTier(ORDER[i+1])}}}}};
  matchMedia.hover=matchMedia('(hover:hover)').matches;renderer.info.autoReset=false;
  const start=()=>{if(!running){running=true;last=performance.now();raf=requestAnimationFrame(frame)}},stop=()=>{running=false;cancelAnimationFrame(raf)};
  const vis=()=>document.hidden?stop():lab.awake&&start();document.addEventListener('visibilitychange',vis);const ro=new ResizeObserver(size);ro.observe(canvas);
  scr.all(0);if(!early)type.then(ok=>{if(ok){lettered.forEach(f=>f());scr.all(clockT.getElapsedTime())}});setTier(T);power();R.roof&&(R.roof.visible=true);
  await warm();shop.dispose();await next();progress(.98);
  {const keep=new Set([R.group,Sx.group,...Cx.set]),lit=o=>{let l=false;o.traverse(q=>l||=q.isLight);return l},off=scene.children.filter(o=>!keep.has(o)&&!Cx.all.some(s=>s.man===o)&&!lit(o));/* hiding a lamp would change every shader */Sx.reflect([...off,...Cx.all.filter(s=>s.b.bike).map(s=>s.man)],sharp);await next();Cx.reflect(off,sharp,R.blind);WA.reflect(renderer,[G,DU,...TB.hide],256);TB.reflect(renderer,[G,DU],256)}show.dispose();progress(1);
  /* the full sculptures follow once the visitor is inside, one after another, where the device can show them */
  let more=false;const rest=async()=>{if(more||mobile||T==='performance')return;more=true;for(const p of [...data.projects].reverse()){try{Sx.fine(p.id,await raw(`suit-${p.id}.bin`));if(p.id==='veloxa')Sx.glove('veloxa',show,glove)}catch{}await new Promise(r=>setTimeout(r,120))}lab.whole=true};
  const lab={look:1,lights,get lit(){return sw.on},get engine(){return Cx.running},get suitOn(){return Sx.awake},
    /* a monitor goes quiet while its window is out in front of it */
    lent(id,v){const m=Dk.screens[id]?.mesh.material.uniforms.gain;if(m)gsap.to(m,{value:v?.16:1.25,duration:reduced?0:.5,ease:'power2.out',overwrite:true})},scene,cam,renderer,composer,places,spots,P,heart,rig,awake:true,start(){lab.awake=true;start();setTimeout(rest,1800)},stop(){lab.awake=false;stop()},go,place:()=>at.free?'walk':at.place,shift:shiftTo,setBias(x,y){bias={x,y}},block(v){blocked=v;if(v){keys.clear();hover(null)}},quiet(v){quiet=v},
    tier:n=>{if(n==='auto'){auto.on=true;setTier(guess(renderer.getContext()))}else{auto.on=false;setTier(n)}},get level(){return T},get auto(){return auto.on},setReduced(v){reduced=v},point(id){const s=spots.find(q=>q.id===id);return s},project(p){const q=p.clone().project(cam);return {x:(q.x+1)/2*w,y:(1-q.y)/2*h,front:q.z<1}},
    corners(id){const s=Dk.screens[id];if(!s)return null;s.mesh.updateWorldMatrix(true,false);return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>{const q=lab.project(V(x*s.w/2,y*s.h/2,0).applyMatrix4(s.mesh.matrixWorld));return [q.x,q.y]})},
    restart:id=>scr.restart(id,clockT.getElapsedTime()),time:()=>clockT.getElapsedTime(),info:()=>({...renderer.info.render,...renderer.info.memory,tier:T,scale,w,h,pr:renderer.getPixelRatio()}),still(){last=performance.now();const r=running;running=true;frame(last+16);cancelAnimationFrame(raf);running=r},
    dispose(){stop();ro.disconnect();document.removeEventListener('visibilitychange',vis);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',blur);for(const k in evs)canvas.removeEventListener(k,evs[k]);scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const x of Object.values(m))x?.isTexture&&x.dispose();m.dispose()}});composer.dispose();floor.rt.dispose();env.dispose();renderer.dispose()}};
  return lab}
