/* Puts the laboratory together and runs it: loading, light, camera travel, picking, quality levels and the frame loop. */
import {THREE,V,D,M,Batch,clamp,mix,paint,lettered} from './kit.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {room,Floor,HALL} from './room.js';
import {desk,DESK} from './desk.js';
import {motorcycle,robot,bench,vitrine,vault} from './machines.js';
import {suits,strips} from './suits.js';
import {garage,BAYS} from './garage.js';
import {holoCar,core,grid,dust} from './holo.js';
import {screens} from './screens.js';
import {data,live} from '../os/core.js';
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
  const L=new GLTFLoader(),got={},raw=async(f,size)=>{const r=await fetch(new URL('../models/'+f,import.meta.url));if(!r.ok)throw new Error(f+' '+r.status);const rd=r.body.getReader(),z=new ReadableStream({async pull(c){const {done,value}=await rd.read();if(done)return c.close();got[f]=Math.min(1,(got[f]||0)+value.length/(size||1));if(size){down=(got['car.bin']||0)*.33+(got['props.bin']||0)*.50+(got['suits.bin']||0)*.11+(got['cars.bin']||0)*.06;bar()}c.enqueue(value)}});return new Response(z.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
  const files=[raw('car.bin',2.62e6),raw('props.bin',4.15e6),raw('suits.bin',9.0e5),raw('cars.bin',4.7e5)];files.forEach(f=>f.catch(()=>{}));
  const faces=['500 20px "Saira Condensed"','600 20px "Saira Condensed"','500 20px Saira'],type=(async()=>{for(let i=0;i<250;i++){const f=await Promise.all(faces.map(q=>document.fonts.load(q).catch(()=>[])));if(f.every(q=>q.length))return true;await new Promise(r=>setTimeout(r,120))}return false})();
  const sharp=mobile||T==='performance'?256:512;
  const env=hallEnv(renderer),show=strips(renderer,1,sharp),clockT={t0:performance.now(),getElapsedTime(){return (performance.now()-this.t0)/1000}};step(.18);
  /* ---------- building ---------- */
  const R=room(scene),floor=new Floor(scene,TIERS[T].floor);await next();step(.3);const early=await Promise.race([type,new Promise(r=>setTimeout(r,1500,false))]);await next();
  const scr=screens(),Dk=desk(scene,scr.tex);await next();step(.55);
  const Sx=suits(scene,renderer,data.projects);await next();step(.8);
  const ice=vault(scene,4.75,1.62,HALL.z1),b1=bench(scene,-5.4,-1.55,78*D),vit=vitrine(scene,-8.9,1.4,90*D);
  const bikes=[[M.gloss,-4.15,-4.35,-30,0],[new THREE.MeshPhysicalMaterial({color:0x4d0a09,metalness:.5,roughness:.25,clearcoat:1,clearcoatRoughness:.05}),-5.0,-6.2,-24,.05]].map(([m,x,z,ry,l])=>{const o=motorcycle(m,l);o.position.set(x,0,z);o.rotation.order='YXZ';o.rotation.set(5*D,ry*D,0);scene.add(o);return o});
  const arms=[robot(.86),robot(1.05,M.steelDark)];arms[0].root.position.set(-7.15,0,-1.2);arms[0].root.rotation.y=80*D;arms[1].root.position.set(-7.6,0,-4.1);arms[1].root.rotation.y=95*D;arms.forEach(a=>scene.add(a.root));
  const heart=core(scene),G=grid(scene),DU=dust(scene,900);await next();step(.95);
  /* ---------- light ---------- */
  const spot=(c,I,x,y,z,tx,ty,tz,a,pen,shadow)=>{const l=new THREE.SpotLight(c,I,0,a,pen,2);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);scene.add(l,l.target);l.userData.I=I;if(shadow){l.castShadow=true;l.shadow.bias=-.0004;l.shadow.normalBias=.02;l.shadow.radius=4;l.shadow.camera.near=.5;l.shadow.camera.far=14}return l},pt=(c,I,x,y,z,d)=>{const l=new THREE.PointLight(c,I,d,2);l.position.set(x,y,z);l.userData.I=I;scene.add(l);return l};
  const light={key:spot(0xffeedd,105,.35,5.3,1.5,-.05,.6,.1,.6,.85,1),cars:spot(0xf3f7ff,280,2.9,5.5,-9.2,6.9,.2,-11.2,1.0,.9,1),shop:spot(0xdcefff,130,-6.4,4.7,-1.6,-4.9,.3,-4.6,.82,.9,1),bays:spot(0xe4f3ff,105,-2,4.4,-4.6,-7.3,1.3,-11.9,.86,.95),win:spot(0xffcf96,85,8.4,3.4,-1.5,1,0,-6.5,.95,1),tun:pt(0xffd3a0,9,0,1.2,-20.2,16),back:pt(0xffe2c2,13,0,4.1,4.6,9),core:pt(0x49e3f5,1.5,0,1.45,-.4,4),holo:pt(0x38d4ee,5,4.35,1.3,-3.6,7),roof:spot(0xe9f1f2,150,0,5.5,-7.6,0,0,-7.4,1.15,1),hemi:new THREE.HemisphereLight(0xc3d3d8,0x2a2520,.34)};light.hemi.userData.I=.34;scene.add(light.hemi);
  /* faint cones under the main lamps */
  const cones=[[.35,5.3,1.5,.2,1.6,3.9],[2.9,5.5,-9.2,.2,2.2,4.6]].map(([x,y,z,r1,r2,h])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,48,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{on:{value:1}},vertexShader:'varying vec2 u;varying vec3 n,p;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float on;varying vec2 u;varying vec3 n,p;void main(){float f=pow(abs(dot(normalize(n),normalize(p))),2.5);gl_FragColor=vec4(vec3(.5,.47,.42)*f*pow(max(u.y,0.),1.6)*.05*on,1.);}'}));m.position.set(x,y-h/2,z);scene.add(m);return m});
  /* build every shader once, side by side and in the format it is drawn in. Stand-in reflections of the right size keep them valid when the real ones arrive */
  const Cx=garage(scene,renderer,Sx.shared),shop=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),warm=()=>{scene.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[])if(m.isMeshStandardMaterial&&!m.envMap)m.envMap=env});renderer.setRenderTarget(shop);const p=renderer.compileAsync(scene,cam).catch(()=>{});renderer.setRenderTarget(null);return p};Sx.stand(show);Cx.stand(show);const first=warm();
  /* ---------- downloaded models ---------- */
  const get=async f=>{/* models are stored as byte columns with differences, deflated. Unpack, then put every vertex back together */
    const b=new Uint8Array(await f),n=new DataView(b.buffer).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(b.subarray(20,20+n))),o=28+n,im=new Set(j.images.map(i=>i.bufferView)),type={};j.accessors.forEach(a=>type[a.bufferView]=a.componentType);
    j.bufferViews.forEach((v,k)=>{if(im.has(k))return;const at=o+(v.byteOffset||0),l=v.byteLength,s=v.byteStride||(type[k]===5123?2:4),q=l/s,c=b.slice(at,at+l);for(let i=0;i<s;i++)for(let e=0,p=0,w=i*q;e<q;e++){p=(p+c[w+e])&255;b[at+e*s+i]=p}});return L.parseAsync(b.buffer,'')};
  const [cg,pg,sg,wg]=await Promise.all([get(files[0]),get(files[1]),files[2],files[3],first]);Sx.quick(sg);Cx.quick(wg);const car=cg.scene,props=pg.scene;
  const box=o=>new THREE.Box3().setFromObject(o),seat=o=>{o.updateMatrixWorld(true);const b=box(o);o.position.y-=b.min.y;return b};
  /* the car, twice in metal and once in light */
  car.updateMatrixWorld(true);const cb=box(car),cs=cb.getSize(V()),cc=cb.getCenter(V()),long=cs.x>cs.z,k=4.55/Math.max(cs.x,cs.z),norm=new THREE.Matrix4().makeScale(k,k,k).multiply(new THREE.Matrix4().makeRotationY(long?90*D:0)).multiply(new THREE.Matrix4().makeTranslation(-cc.x,-cb.min.y,-cc.z)),parts=[];
  car.traverse(o=>{if(o.isMesh){o.userData.flat=new THREE.Matrix4().multiplyMatrices(norm,o.matrixWorld);parts.push(o)}});
  const plate=paint(256,64,(x,w,h)=>{x.fillStyle='#e9ecec';x.fillRect(0,0,w,h);x.fillStyle='#111';x.font='700 44px "Saira Condensed","Arial Narrow",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('LOGESH K',w/2,h/2+3)},{text:true});
  /* The car's many small parts share one kind of material, so they also share one shader */
  const dot=(v,ch)=>{const t=new THREE.DataTexture(new Uint8Array([v,v,v,255]),1,1);t.channel=ch;t.needsUpdate=true;return t},blank=dot(255,0),open=dot(255,1),tame=s=>{/* lamps shine on the paint without burning white spots into it */s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.5));\n#ifdef USE_CLEARCOAT\nclearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.6));\n#endif')};
  const look=[[/License/,{color:0xffffff,map:plate}],[/Interior 3/,{color:0x1c1d1f,envMapIntensity:.12}],[/Interior|Dash|Floormat/,{color:0x0e0f10,roughness:.8,metalness:0,envMapIntensity:.12}],[/Trim|Mechanical|Panel|Hardware/,{color:0x0b0c0d,metalness:.4,roughness:.34}],[/Rim/,{color:0x5a6065,metalness:1,roughness:.28,envMapIntensity:.8}],[/Headlight/,{emissive:0xdff4ff,emissiveIntensity:.35}],[/Brakelight/,{emissive:0x9a0f08,emissiveIntensity:.5}]];
  const dress=(paint,flake)=>{const map=new Map(),coat={envMap:show,clearcoat:1};return m=>{if(map.has(m))return map.get(m);let q;
      if(/Paint 1/.test(m.name))q=new THREE.MeshPhysicalMaterial({...coat,color:paint,metalness:flake,roughness:.32,clearcoatRoughness:.03,envMapIntensity:1.25});
      else if(/Paint 2/.test(m.name))q=new THREE.MeshPhysicalMaterial({...coat,color:0x0a0b0c,metalness:.3,roughness:.3,clearcoatRoughness:.04,envMapIntensity:1.1});
      else if(/Glass/.test(m.name))q=new THREE.MeshPhysicalMaterial({color:0x0a0f11,roughness:.03,metalness:0,transparent:true,opacity:.62,envMap:show,envMapIntensity:1.3,side:THREE.DoubleSide,depthWrite:false});
      else if(/Tire/.test(m.name))q=new THREE.MeshStandardMaterial({color:m.color,metalness:m.metalness,roughness:m.roughness,map:m.map||blank,normalMap:m.normalMap,normalScale:m.normalScale,aoMap:m.aoMap||open,envMap:show,envMapIntensity:.6});
      else q=new THREE.MeshStandardMaterial({color:m.color,metalness:m.metalness,roughness:m.roughness,map:m.map&&!/Dash|Interior|Trim|Mechanical|Panel|Hardware/.test(m.name)?m.map:blank,aoMap:m.aoMap||open,envMap:show,envMapIntensity:1.1,side:THREE.DoubleSide,...look.find(l=>l[0].test(m.name))?.[1]});
      q.name=m.name;q.onBeforeCompile=tame;map.set(m,q);return q}};
  const park=(x,z,ry,skin)=>{const g=new THREE.Group();parts.forEach(p=>{const o=new THREE.Mesh(p.geometry,skin(p.material));o.applyMatrix4(p.userData.flat);o.castShadow=!o.material.transparent;o.receiveShadow=true;g.add(o)});g.position.set(x,0,z);g.rotation.y=ry*D;scene.add(g);return g};
  const black=park(BAYS[0].x,BAYS[0].z,BAYS[0].ry,dress(0x07080a,.55));
  const HC=holoCar(scene,parts);{const pos=[];const a=V(),b=V();for(const p of parts){if(!/Paint|Trim|Rim1|Rim2|Panel|Tiretread|Glass/.test(p.material.name))continue;const e=new THREE.EdgesGeometry(p.geometry,34),q=e.attributes.position;for(let i=0;i<q.count;i+=2){a.fromBufferAttribute(q,i).applyMatrix4(p.userData.flat);b.fromBufferAttribute(q,i+1).applyMatrix4(p.userData.flat);if(a.distanceToSquared(b)>.0012)pos.push(a.x,a.y,a.z,b.x,b.y,b.z)}e.dispose()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));HC.lines(g)}
  await next();step(1);
  /* props */
  const put=(name,x,z,ry=0,size,y=0)=>{const src=props.getObjectByName(name);if(!src)return;const o=src.clone(),w=new THREE.Group();o.position.set(0,0,0);w.add(o);const b=box(w),s=b.getSize(V()),c=b.getCenter(V()),q=size?size/Math.max(s.x,s.y,s.z):1;o.position.set(-c.x,-b.min.y,-c.z);w.scale.setScalar(q);w.position.set(x,y,z);w.rotation.y=ry*D;w.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.envMap=env;m.material.envMapIntensity=.8;if(m.material.transparent){m.material.transparent=false;m.material.depthWrite=true}m.material.alphaTest=.5}});scene.add(w);return w};
  put('covered_car',7.2,3.1,-64,4.5);put('tool_cart',-7.0,.75,100,.95);put('metal_tool_chest',-8.95,-1.6,90,1.35);put('old_drill_press',-9.6,-3.4,90,1.85);put('steel_frame_shelves_01',-10.3,-5.4,90,2.1);put('steel_frame_shelves_01',-4.2,6.35,180,2.1);put('steel_frame_shelves_01',-1.9,6.35,180,2.1);put('portable_welding_cart',-6.2,-3.1,40,1.15);put('old_military_compressor',3.4,5.9,190,1.6);
  {const q=new Batch(),shelf=(x,z,ry)=>{for(const y of [.13,.56,1.0,1.44])for(let i=0;i<4;i++){if((i*7+y*10|0)%5===4)continue;const t=-.38+i*.25,c=Math.cos(ry),s=Math.sin(ry),h=.12+((i*13+y*31)%7)*.022,mt=[M.steelDark,M.iron,M.red,M.black][(i+y*9|0)%4];q.box(mt,.2,h,.26,x+t*c,y+h/2+.02,z-t*s,ry,.012).box(M.paper,.09,.035,.003,x+t*c+Math.sin(ry)*.132,y+h*.6,z-t*s+Math.cos(ry)*.132,ry)}};shelf(-10.3,-5.4,90*D);shelf(-4.2,6.35,180*D);shelf(-1.9,6.35,180*D);q.build(scene)}
  put('industrial_microscope',-5.25,-2.35,95,.46,.925);put('bench_vice_01',-5.05,-.7,75,.36,.925);put('circuit_board',-5.15,-1.72,60,.26,.93);put('circuit_board',.98,-.36,-30,.2,DESK+.002);for(let i=0;i<4;i++)put('old_tyre',-9.9,3.4,i*50,.68,i*.2);put('old_tyre',-9.2,3.75,20,.68);
  /* every metal gets its reflections, at its own strength */
  const shiny=new Set();scene.traverse(o=>{for(const m of o.isMesh?[].concat(o.material):[]){if(m.isMeshStandardMaterial&&!Sx.all.some(s=>s.mats.a===m||s.mats.b===m)){if(!m.envMap)m.envMap=env;m.userData.env=m.envMapIntensity;shiny.add(m)}}});
  const led=Object.fromEntries(['white','cool','ceil','shop','run','spot','warm','cyan','ember'].map(k=>[k,M[k].color.clone()])),blind=R.blind.color.clone();
  const P={ceil:1,shop:1,run:1,tun:1,win:1,key:1,cars:1,env:1,holo:1,core:1,grid:1,dust:1,...Object.fromEntries(data.projects.map((p,i)=>['bay'+i,1])),...Object.fromEntries(Object.keys(Dk.screens).map(k=>['s_'+k,1]))};
  const power=()=>{const L=(k,v)=>M[k].color.copy(led[k]).multiplyScalar(v),bay=data.projects.reduce((s,p,i)=>s+P['bay'+i],0)/data.projects.length;L('ceil',P.ceil);L('shop',P.shop);L('run',P.run);L('spot',P.win);L('warm',P.tun);L('white',mix(.02,1,bay));L('cool',mix(.02,1,bay));L('cyan',P.holo);R.blind.color.copy(blind).multiplyScalar(P.win);R.run.material.opacity=.8*P.run;R.tun.forEach((m,i)=>m.opacity=(i%2?.5:.95)*P.tun);R.grz.forEach(m=>m.opacity=.5*P.win);
    const I=(k,v)=>light[k].intensity=light[k].userData.I*v;I('key',P.key);I('roof',P.ceil);I('cars',P.cars);I('shop',P.shop);I('bays',bay);I('win',P.win);I('tun',P.tun);I('back',P.key);I('core',P.core);I('holo',P.holo);I('hemi',(.15+.85*P.env)*(at.place==='overview'?2.4:1));cones[0].material.uniforms.on.value=P.key;cones[1].material.uniforms.on.value=P.cars;Cx.light(P.cars);
    for(const m of shiny)m.envMapIntensity=m.userData.env*(.04+.96*P.env);data.projects.forEach((p,i)=>Sx.light(i,P['bay'+i]));for(const k in Dk.screens)Dk.screens[k].mesh.material.uniforms.on.value=P['s_'+k];heart.state.on=P.core;{const u=Dk.sheen.userData;u.ids.forEach((k,i)=>u.u.sOn.value[i]=P['s_'+k]);u.u.cOn.value=P.core}G.material.uniforms.on.value=P.grid;DU.material.uniforms.on.value=P.dust;powered=true};let powered=false;
  /* ---------- places ---------- */
  const W=o=>o.getWorldPosition(V()),spots=[],places={
    home:{name:'Command centre',pos:V(0,2.12,4.5),look:V(0,1.32,-2.2),fov:43,tall:{pos:V(.55,2.08,4.55),look:V(-.82,1.22,-3.4),fov:40}},
    overview:{name:'Overview',orbit:V(-.6,.4,-5),pos:V(-6.2,16.5,12.4),look:V(-.4,.2,-5.2),fov:40},
    lab:{name:'Workshop floor',pos:V(-2.0,1.3,-1.75),look:V(-4.7,.72,-5.3),fov:44},
    bench:{name:'Research laboratory',pos:V(-3.75,1.78,-.35),look:V(-5.75,.98,-1.75),fov:46},
    bays:{name:'Armor gallery',pos:V(-2.1,1.75,-5.6),look:V(-6.8,1.45,-11.7),fov:48},
    projects:{name:'Project hologram',pos:V(.35,1.85,-1.15),look:V(4.35,.85,-3.65),fov:43},
    garage:{name:'Garage',pos:V(.2,1.62,-9.0),look:V(6.2,.5,-11.0),fov:50},
    vault:{name:'Document vault',pos:V(3.35,1.75,-13.3),look:V(4.75,1.62,-17),fov:40},
    core:{name:'E.D.I.T.H.',pos:V(0,1.66,.98),look:V(0,1.5,-.62),fov:40},
    papers:{name:'Resume',pos:V(1.42,1.5,.95),look:V(1.5,.78,.32),fov:40}};
  data.projects.forEach((p,i)=>{const g=Sx.all[i].group,f=V(0,0,1).applyQuaternion(g.quaternion),c=g.position;places['suit_'+p.id]={name:p.name,pos:c.clone().addScaledVector(f,3.1).setY(1.55),look:c.clone().setY(1.36),fov:42,/* on a phone the name sign stays clear of the page heading */tall:{pos:c.clone().addScaledVector(f,3.5).setY(1.55),look:c.clone().setY(1.5)}}});
  for(const id in Dk.screens){const s=Dk.screens[id];s.mesh.updateWorldMatrix(true,false);const c=W(s.mesh),n=V(0,0,1).transformDirection(s.mesh.matrixWorld);places['s_'+id]={name:{identity:'Identity',career:'Career',analytics:'Analytics',skills:'Skills',terminal:'Terminal',status:'Laboratory status',contact:'Communication terminal',archive:'Project archive'}[id],screen:s,c,n,look:c,pos:c.clone().addScaledVector(n,1),fov:40}}
  const hit=(id,place,label,text,app,arg,c,size,ry=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial());m.position.copy(c);m.rotation.y=ry;m.visible=false;scene.add(m);m.updateMatrixWorld(true);const s={id,place,label,text,app,arg,mesh:m,size,top:V(c.x,c.y+size[1]/2,c.z)};m.userData.s=s;spots.push(s)};
  const say={identity:['Identity','Who I am','identity'],career:['Career','Experience and education','career'],analytics:['Analytics','Charts from the project data','analytics'],skills:['Skills','What I work with','skills'],terminal:['Terminal','Type commands','terminal'],status:['System status','Settings and performance','settings'],contact:['Communication terminal','Email, LinkedIn, GitHub, message form','contact'],archive:['Project archive','All six projects','projects']};
  for(const id in Dk.screens){const s=Dk.screens[id],o=s.group,e=new THREE.Euler().setFromQuaternion(s.mesh.getWorldQuaternion(new THREE.Quaternion()),'YXZ');hit(id,'s_'+id,...say[id],null,W(s.mesh),[s.w,s.h,.05],e.y)}
  hit('core','core','E.D.I.T.H.','Ask the assistant','edith',null,V(0,1.56,-.62),[.5,.5,.5]);
  hit('projects','projects','Project hologram','Featured projects and case studies','projects',null,V(4.35,.8,-3.6),[2.4,1.35,4.7],-38*D);
  hit('lab','lab','Motorcycle station','Experiments and creative work','laboratory','experiments',V(-4.6,.62,-5.25),[2.6,1.25,2.3],-28*D);
  hit('bench','bench','Engineering bench','Research and source code','laboratory','research',V(-5.4,1.02,-1.55),[2.55,1.25,1],78*D);
  hit('vault','vault','Document vault','Resume and documents','archives',null,V(4.75,1.62,-16.8),[2.4,2.4,.5]);
  hit('papers','papers','Resume','One page, ready to read','resume',null,V(1.53,DESK+.03,.42),[.34,.07,.34],-.3);
  data.projects.forEach((p,i)=>{const g=Sx.all[i].group;hit('suit_'+p.id,'suit_'+p.id,p.name,p.line,'projects',p.id,V(g.position.x,1.5,g.position.z),[1.7,2.9,1.1],g.rotation.y)});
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
    s.theta+=rig.yaw;s.phi=clamp(s.phi-rig.pitch,.35,2.6);const f=V().setFromSpherical(s),pos=rig.pos.clone().addScaledVector(d.normalize(),rig.zoom);return {pos,look:pos.clone().add(f)}};
  const go=(id,{time,instant}={})=>{if(!places[id])return Promise.resolve();settle();at.fly?.kill();const p=target(id),from=rig.pos.clone(),dist=from.distanceTo(p.pos),lift=dist>5&&!places[id].orbit&&places[at.place]&&!places[at.place].orbit?.35:0;at.place=id;at.free=false;R.roof&&roof(!p.orbit);on.move?.(id,p.name);hover(null);
    const end={sx:bias.x,sy:bias.y};if(instant||reduced){rig.pos.copy(p.pos);rig.look.copy(p.look);rig.fov=p.fov;Object.assign(rig,end);const d=Promise.resolve();d.time=0;return d}
    const a={k:0},p0=from,l0=rig.look.clone(),f0=rig.fov,s0=rig.sx,y0=rig.sy,t=time||clamp(.9+dist*.13,1.1,2.8),mid=route(p0,p.pos),pr=new Promise(ok=>{at.fly=gsap.to(a,{k:1,duration:t,ease:'power2.inOut',onUpdate(){const k=a.k;if(mid)rig.pos.copy(p0).multiplyScalar((1-k)*(1-k)).addScaledVector(mid,2*k*(1-k)).addScaledVector(p.pos,k*k);else rig.pos.lerpVectors(p0,p.pos,k);rig.pos.y+=Math.sin(k*Math.PI)*lift;const q=clamp(k*1.12);rig.look.lerpVectors(l0,p.look,q*q*(3-2*q));rig.fov=mix(f0,p.fov,k);rig.sx=mix(s0,end.sx,k);rig.sy=mix(y0,end.sy,k)},onComplete(){at.fly=null;ok()},onInterrupt:ok})});pr.time=t;return pr};
  const route=(a,b)=>{/* keep clear of the desk when crossing it low */if((a.z>-.4)===(b.z>-.4)||Math.max(a.y,b.y)>4)return null;const m=a.clone().lerp(b,.5);return m.setY(Math.max(a.y,b.y)+.75)};
  const roof=v=>gsap.to(R.roof,{duration:.01,delay:v?.9:.35,onComplete(){R.roof.visible=v;renderer.shadowMap.needsUpdate=true}});
  const shiftTo=(x,y)=>{bias={x,y};gsap.to(rig,{sx:x,sy:y,duration:reduced?.01:.9,ease:'power3.out'});if(places[at.place]?.screen&&!at.fly&&!at.free)go(at.place,{time:.8})};
  /* ---------- pointer, wheel, touch and keys ---------- */
  const ray=new THREE.Raycaster(),meshes=spots.map(s=>s.mesh);let over=null,drag=null,blocked=false;const fingers=new Map();
  const hover=s=>{if(s===over)return;if(over&&Dk.screens[over.id])gsap.to(Dk.screens[over.id].mesh.material.uniforms.hover,{value:0,duration:.3});over=s;canvas.style.cursor=s?'pointer':'';if(s){mark(s);if(Dk.screens[s.id])gsap.to(Dk.screens[s.id].mesh.material.uniforms.hover,{value:1,duration:.25})}gsap.to(br.material,{opacity:s?1:0,duration:.25});on.hover?.(s)};
  const pick=(x,y)=>{const b=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-b.left)/b.width*2-1,-(y-b.top)/b.height*2+1),cam);const l=ray.intersectObjects(meshes,false),f=l.find(q=>['core'].includes(q.object.userData.s.id))||l[0];return f&&f.distance<(at.place==='overview'?60:24)?f.object.userData.s:null};
  const evs={pointerdown(e){if(blocked)return;canvas.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false,t:e.pointerType,vx:0,vy:0,gap:gap()};on.touch?.()},
    pointermove(e){ptr.x=(e.clientX/innerWidth-.5)*2;ptr.y=(e.clientY/innerHeight-.5)*2;ptr.in=true;ptr.cx=e.clientX;ptr.cy=e.clientY;if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);if(!drag)return;if(fingers.size>1){const g=gap();zoom((g-drag.gap)*.012);drag.gap=g;drag.moved=true;return}
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<7)return;drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;if(at.fly)return;const k=(places[at.place]?.orbit&&!at.free?-.0042:.0026)*(drag.t==='touch'?1.35:1)*lab.look;rig.yaw+=dx*k;rig.pitch+=dy*k*(places[at.place]?.orbit&&!at.free?-1:1);drag.vx=dx*k;drag.vy=dy*k;hover(null)},
    pointerup(e){fingers.delete(e.pointerId);const d=drag;if(!fingers.size)drag=null;if(d&&!d.moved&&!blocked){const s=pick(e.clientX,e.clientY);if(s)on.pick?.(s);else on.empty?.()}else if(d&&!reduced)gsap.to(rig,{yaw:rig.yaw+d.vx*7,pitch:rig.pitch,duration:.7,ease:'power3.out',overwrite:'auto'})},
    pointercancel(e){fingers.delete(e.pointerId);drag=null},pointerleave(){ptr.in=false;hover(null)},wheel(e){if(blocked)return;e.preventDefault();zoom(-clamp(e.deltaY,-120,120)*.0032)}};
  const gap=()=>{const [a,b]=[...fingers.values()];return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0},zoom=d=>{if(at.fly)return;const o=places[at.place]?.orbit&&!at.free;gsap.to(rig,{zoom:clamp((rig._z??rig.zoom)+d,o?-3:-1.2,o?3:2.2),duration:.5,ease:'power3.out',onUpdate(){rig._z=undefined}})};
  for(const k in evs)canvas.addEventListener(k,evs[k],{passive:false});
  const keys=new Set(),map={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'},vel=V();
  const solid=[[0,.2,2.75,2.35],[4.35,-3.6,2.75,2.75],[6.6,-8.4,2.45,1.95],[6.6,-11.3,2.6,2.1],[6.5,-14,2.3,1.8],[7.0,-1.55,1.7,2.35],[7.2,3.1,2.3,1.6],[-4.7,-5.2,1.5,1.4],[-5.6,-1.5,1,1.5],[-7.4,-2.7,.9,1.9]];
  const walk=dt=>{let f=0,s=0;if(!blocked){f=(keys.has('f')?1:0)-(keys.has('b')?1:0);s=(keys.has('r')?1:0)-(keys.has('l')?1:0)}if((f||s)&&!at.free){if(at.fly){at.fly.kill();at.fly=null}settle();if(places[at.place]?.orbit){rig.pos.set(0,1.68,4.6);rig.look.set(0,1.4,-3);roof(true)}at.free=true;on.move?.('walk','Walking')}
    const q=aim(),d=q.look.sub(q.pos).setY(0).normalize(),r=V(-d.z,0,d.x),want=d.multiplyScalar(f*2.6).addScaledVector(r,s*2.2);vel.lerp(want,1-Math.exp(-dt*7));if(vel.lengthSq()<1e-5)return;const step=vel.clone().multiplyScalar(dt);rig.pos.add(step);rig.look.add(step);
    const p0=rig.pos.clone(),p=rig.pos;p.x=clamp(p.x,HALL.x0+.7,HALL.x1-2.2);p.z=clamp(p.z,HALL.z1+.8,HALL.z0-.9);for(const [x,z,a,b] of solid){const u=(p.x-x)/a,v=(p.z-z)/b,l=Math.hypot(u,v);if(l<1&&l>1e-4){p.x=x+u/l*a;p.z=z+v/l*b}}const a=Math.atan2(p.x,-(p.z+4.4)),rr=Math.hypot(p.x,p.z+4.4);if(p.z<-4.4&&p.x<-2&&rr>8.7){p.x*=8.7/rr;p.z=-4.4+(p.z+4.4)*8.7/rr}p.y+=(1.68-p.y)*Math.min(1,dt*3);rig.look.add(p.clone().sub(p0))};
  const kd=e=>{if(blocked||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;const k=map[e.code];if(k&&(!e.target.closest?.('button,a,[role=dialog]')||e.code.startsWith('Key'))){keys.add(k);e.preventDefault()}},ku=e=>keys.delete(map[e.code]),blur=()=>keys.clear();addEventListener('keydown',kd);addEventListener('keyup',ku);addEventListener('blur',blur);
  /* ---------- frame loop ---------- */
  const hide=[G,DU,br,...cones],v=V(),q0=new THREE.Quaternion();let running=false,raf=0,last=0,acc=0,frames=0,slow=0,good=0,sT=0,armT=0,idle=1,quiet=false,quietT=0,cap=16.7,probe=null;
  const frame=now=>{if(!running)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016),real=now-last;last=now;const t=clockT.getElapsedTime();
    /* some browsers hold every page to 30 frames a second to save battery. Draw nothing for a moment to see what is allowed, so that is never mistaken for a slow device */
    if(probe){probe.push(real);if(probe.length<12)return;cap=probe.slice(2).sort((a,b)=>a-b)[5];probe=null;acc=frames=slow=0;setTimeout(()=>cap=16.7,120000);return}
    if(quiet){quietT+=real;if(quietT<48)return;quietT=0}
    walk(dt);ptr.sx+=(ptr.x-ptr.sx)*Math.min(1,dt*2.6);ptr.sy+=(ptr.y-ptr.sy)*Math.min(1,dt*2.6);const p=aim(),m=reduced?0:(at.fly?.35:1);cam.position.copy(p.pos);v.copy(p.look);if(m&&!places[at.place]?.orbit){const d=v.clone().sub(p.pos).normalize(),r=V(-d.z,0,d.x),near=places[at.place]?.screen?.25:1;cam.position.addScaledVector(r,(ptr.sx*.11+Math.sin(t*.23)*.018)*m*near);cam.position.y+=(-ptr.sy*.05+Math.sin(t*.31)*.012)*m*near}cam.lookAt(v);cam.fov=wide(rig.fov);if(Math.abs(rig.sx)>.001||Math.abs(rig.sy)>.001)cam.setViewOffset(w,h,rig.sx*w,rig.sy*h,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
    if(ptr.in&&!drag&&!at.fly&&!blocked&&!fingers.size&&matchMedia.hover)hover(pick(ptr.cx,ptr.cy));
    power();heart.tick(t,dt,cam);HC.turn.rotation.y=t*.16;HC.set(P.holo,t);G.material.uniforms.t.value=DU.material.uniforms.t.value=t;Sx.near(cam,TIERS[T].near);if(Cx.near(cam,TIERS[T].near*1.25))renderer.shadowMap.needsUpdate=true;for(const k in Dk.screens){const u=Dk.screens[k].mesh.material.uniforms;u.t.value=t;u.glass.value+=((at.place==='s_'+k?.97:.86)-u.glass.value)*Math.min(1,dt*3)}ice.door.rotation.z=Math.sin(t*.1)*.12;for(const s of Sx.all){const on=at.place==='suit_'+s.id&&!at.fly,r=s.man.rotation;if(on&&!reduced)r.y+=dt*.3;else if(Math.abs(r.y)>.001){r.y=r.y%(Math.PI*2);if(r.y>Math.PI)r.y-=Math.PI*2;r.y*=Math.exp(-dt*3)}}
    armT+=dt*(reduced?.0:1)*P.shop;const a=armT;arms[0].pose(Math.sin(a*.37)*.42+.05,.42+Math.sin(a*.29)*.2,.98+Math.sin(a*.41+1)*.22,.55+Math.sin(a*.53)*.25,Math.sin(a*.61)*1.2,.5+.5*Math.sin(a*.9));arms[1].pose(Math.sin(a*.31+2)*.55,.2+Math.sin(a*.23+1)*.26,1.12+Math.sin(a*.33)*.25,.4+Math.sin(a*.47+2)*.3,Math.sin(a*.4)*.9,.5+.5*Math.sin(a*.7));
    br.material.opacity&&br.scale.setScalar(1+Math.sin(t*3)*.004);sT+=dt;if(sT>(T==='performance'?.11:.045)){sT=0;scr.next(t)}
    renderer.toneMappingExposure+=((places[at.place]?.orbit&&!at.free?1.5:1)-renderer.toneMappingExposure)*Math.min(1,dt*2.2);renderer.info.reset();floor.render(renderer,scene,cam,hide);grade.uniforms.t.value=t%10;composer.render();on.frame?.(t);
    acc+=real;frames++;if(acc>1000){const f=Math.round(frames*1000/acc);live.fps=f;acc=frames=0;on.fps?.(f);if(auto.on&&!quiet&&document.hasFocus()&&t>4&&!at.fly){if(f<Math.min(34,820/cap))slow++;else slow=0;if(slow===2&&cap<17){probe=[]}else if(slow>=3){slow=0;if(scale>.72){scale*=.85;size()}else{const i=ORDER.indexOf(T);if(i<3)setTier(ORDER[i+1])}}}}};
  matchMedia.hover=matchMedia('(hover:hover)').matches;renderer.info.autoReset=false;
  const start=()=>{if(!running){running=true;last=performance.now();raf=requestAnimationFrame(frame)}},stop=()=>{running=false;cancelAnimationFrame(raf)};
  const vis=()=>document.hidden?stop():lab.awake&&start();document.addEventListener('visibilitychange',vis);const ro=new ResizeObserver(size);ro.observe(canvas);
  scr.all(0);if(!early)type.then(ok=>{if(ok){lettered.forEach(f=>f());scr.all(clockT.getElapsedTime())}});setTier(T);power();R.roof&&(R.roof.visible=true);
  await warm();shop.dispose();await next();progress(.98);
  {const keep=new Set([R.group,Sx.group,...Cx.set]),lit=o=>{let l=false;o.traverse(q=>l||=q.isLight);return l},off=scene.children.filter(o=>!keep.has(o)&&!Cx.all.some(s=>s.man===o)&&!lit(o));/* hiding a lamp would change every shader */Sx.reflect(off,sharp);await next();const e=Cx.reflect([],off,sharp);black.traverse(o=>{if(o.isMesh&&o.material.envMap===show)o.material.envMap=e})}show.dispose();progress(1);
  /* the full sculptures follow once the visitor is inside, one after another, where the device can show them */
  let more=false;const rest=async()=>{if(more||mobile||T==='performance')return;more=true;for(const p of [...data.projects].reverse()){try{Sx.fine(p.id,await raw(`suit-${p.id}.bin`))}catch{}await new Promise(r=>setTimeout(r,120))}for(const id of ['coupe','racer','wedge']){try{Cx.fine(id,await raw(`car-${id}.bin`))}catch{}await new Promise(r=>setTimeout(r,120))}lab.whole=true};
  const lab={look:1,
    /* a monitor goes quiet while its window is out in front of it */
    lent(id,v){const m=Dk.screens[id]?.mesh.material.uniforms.gain;if(m)gsap.to(m,{value:v?.16:1.25,duration:reduced?0:.5,ease:'power2.out',overwrite:true})},scene,cam,renderer,composer,places,spots,P,heart,rig,awake:true,start(){lab.awake=true;start();setTimeout(rest,1800)},stop(){lab.awake=false;stop()},go,place:()=>at.free?'walk':at.place,shift:shiftTo,setBias(x,y){bias={x,y}},block(v){blocked=v;if(v){keys.clear();hover(null)}},quiet(v){quiet=v},
    tier:n=>{if(n==='auto'){auto.on=true;setTier(guess(renderer.getContext()))}else{auto.on=false;setTier(n)}},get level(){return T},get auto(){return auto.on},setReduced(v){reduced=v},point(id){const s=spots.find(q=>q.id===id);return s},project(p){const q=p.clone().project(cam);return {x:(q.x+1)/2*w,y:(1-q.y)/2*h,front:q.z<1}},
    corners(id){const s=Dk.screens[id];if(!s)return null;s.mesh.updateWorldMatrix(true,false);return [[-1,1],[1,1],[1,-1],[-1,-1]].map(([x,y])=>{const q=lab.project(V(x*s.w/2,y*s.h/2,0).applyMatrix4(s.mesh.matrixWorld));return [q.x,q.y]})},
    restart:id=>scr.restart(id,clockT.getElapsedTime()),info:()=>({...renderer.info.render,...renderer.info.memory,tier:T,scale,w,h,pr:renderer.getPixelRatio()}),still(){last=performance.now();const r=running;running=true;frame(last+16);cancelAnimationFrame(raf);running=r},
    dispose(){stop();ro.disconnect();document.removeEventListener('visibilitychange',vis);removeEventListener('keydown',kd);removeEventListener('keyup',ku);removeEventListener('blur',blur);for(const k in evs)canvas.removeEventListener(k,evs[k]);scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const x of Object.values(m))x?.isTexture&&x.dispose();m.dispose()}});composer.dispose();floor.rt.dispose();env.dispose();renderer.dispose()}};
  return lab}
