/* Two complete riding sets on the wall behind the engineering bench, one black and one red: helmet, one-piece leather suit, gloves and boots. Own design, without a brand.
   Both are the same model, the second one mirrored. The shape is a mesh; seams, thread, perforation and creases come from a picture taken straight from the front, because nobody ever sees the back.
   The strip above them is worked out inside the materials, like the one under the screen, so no real lamp is added to the hall. */
import {THREE,V,D,M,Batch,lamps,worldUV,clamp} from './kit.js';
import {grain} from './chair.js';
import {soft} from './cabinet.js';
import {unpack} from './suits.js';
const url=f=>new URL('../'+f,import.meta.url).href,C=h=>new THREE.Color(h),PITCH=1.44,LY=2.735,LZ=.40;
/* main, second colour, stretch, guards */
const SETS=[{x:-PITCH/2,flip:1,c:[0x0d0d0e,0x33363a,0x0a0a0b,0x1b1d1f]},{x:PITCH/2,flip:-1,c:[0x7c0c09,0x0e0e0f,0x0a0a0b,0x17181a]}];
const dot=(v,ch=0)=>{const t=new THREE.DataTexture(new Uint8Array(v),1,1);t.channel=ch;t.needsUpdate=true;return t};
export function gear(scene,{x,z,ry,mobile}){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld(true);
  const at=[-1.05,-.35,.35,1.05].map(a=>[a,LY-.02,LZ]).concat([[-.72,.95,1.7],[.72,.95,1.7]]).map(p=>g.localToWorld(V(...p)).toArray()),LT=lamps(at,at.map(()=>[0,0,0])),WARM=[1,.90,.78];
  const U={gH:{value:dot([128,128,128,255])},gP:{value:dot([0,0,0,255])},gL:{value:dot([255,0,255,255])},gG:{value:grain()}};
  const skin=c=>{const m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.5,metalness:0,clearcoat:1,clearcoatRoughness:.25});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{gC:{value:c.map(C)}});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aux;varying vec3 gO,gQ,gX,gY;varying float gS;').replace('#include <begin_vertex>','#include <begin_vertex>\ngO=position;gQ=normal;gS=floor(aux.x/8.)/31.;gX=normalMatrix*vec3(1.,0.,0.);gY=normalMatrix*vec3(0.,1.,0.);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 gO,gQ,gX,gY;varying float gS;uniform sampler2D gH,gP,gL,gG;uniform vec3 gC[4];float gV,gA,gK,gE,gI;vec4 gW;`)
      .replace('#include <color_fragment>',`{vec2 u=vec2((gO.x+.62)/1.24,(gO.y-.08)/2.38);vec3 w=texture2D(gP,u).rgb;float st=min(w.r,min(w.g,w.b));w-=st;gW=vec4(w,st);gE=step(2.06,gO.y);vec3 l=texture2D(gL,vec2((gO.x+.72)/1.44,(gO.y-.04)/2.56)).rgb;gV=mix(.34,1.,l.r*l.r);
gK=(texture2D(gH,u).r-.5)*.012;gA=mix(.35,1.,smoothstep(-.0017,-.0002,gK));vec3 c=gC[0]*clamp(1.-w.r-w.g-w.b-st,0.,1.)+gC[1]*w.r+gC[2]*w.g+mix(gC[3],vec3(.010,.011,.013),gE)*w.b+vec3(.52)*st;/* the openings of boots and gloves lead into the dark */float in1=step(.75,gQ.y)*max(step(.28,gO.y)*step(gO.y,.46),step(1.52,gO.y)*step(gO.y,1.63)*step(.42,abs(gO.x)));gI=1.-in1*.97;diffuseColor.rgb=c*mix(.55,1.,gA)*gI;}`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=dot(gW,vec4(0.,mix(.42,.62,gE),mix(-.10,-.16,gE),-.16))+mix(.44,.22,gE);roughnessFactor=clamp(roughnessFactor+(1.-gA)*.2,.05,1.);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=gW.w;')
      .replace('#include <normal_fragment_maps>',`{vec2 u=vec2((gO.x+.62)/1.24,(gO.y-.08)/2.38),e=vec2(1./1280.,1./2456.);vec2 r=vec2(texture2D(gH,u+vec2(e.x,0.)).r-texture2D(gH,u-vec2(e.x,0.)).r,texture2D(gH,u+vec2(0.,e.y)).r-texture2D(gH,u-vec2(0.,e.y)).r)*(.012/.00194);
vec2 a=(abs(gQ.z)>.5?gO.xy:gO.zy)*7.;float q=texture2D(gG,a).r;r+=vec2(texture2D(gG,a+vec2(.004,0.)).r-q,texture2D(gG,a+vec2(0.,.004)).r-q)*.42*(1.-gE)*(1.-gW.z)*(1.-gW.w);
r*=smoothstep(.10,.45,gQ.z)*mix(1.,.16,gE);vec3 d=gX*r.x+gY*r.y;normal=normalize(normal-(d-normal*dot(d,normal)));}`)
      .replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=mix(normal,nonPerturbedNormal,gE);')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=mix(.18,1.,gE)*(1.-gW.y)*(1.-gW.w);material.clearcoatRoughness=mix(.42,.05,gE);')
      .replace('#include <aomap_fragment>','{float a=mix(.25,1.,gS)*gA*gI;reflectedLight.indirectDiffuse*=a;reflectedLight.indirectSpecular*=a;}')};
    m.customProgramCacheKey=()=>'gear1';const q=LT.on(m),was=q.onBeforeCompile;q.onBeforeCompile=function(s,r){was.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('outgoingLight+=q*nK;','outgoingLight+=q*nK*gV*gI*mix(.45,1.,gS);')};return q};
  const blank=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['aux',4]])blank.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*n),n));
  const b=new Batch(),dark=soft(),wash=new THREE.MeshBasicMaterial({map:M.wall.map,alphaMap:dot([0,0,0,255],1),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),shut=new THREE.MeshBasicMaterial({color:0,alphaMap:dot([0,0,255,255],1),transparent:true,depthWrite:false});
  const EDGE='float e=smoothstep(-.62,.10,vAlphaMapUv.x)*smoothstep(1.235,.93,vAlphaMapUv.y)*smoothstep(-.015,.02,vAlphaMapUv.y);';shut.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',EDGE+'float o=texture2D(alphaMap,vAlphaMapUv).b;diffuseColor.a*=(1.-o*o)*.74*e;')};shut.customProgramCacheKey=()=>'shut2';
  wash.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphamap_fragment>',EDGE+'float o=texture2D(alphaMap,vAlphaMapUv).g;diffuseColor.a*=(o*o*.8+.040)*e;')};wash.customProgramCacheKey=()=>'wash2';
  const body=[];for(const s of SETS){const o=new THREE.Group();o.position.x=s.x;o.scale.x=s.flip;g.add(o);const m=new THREE.Mesh(blank,skin(s.c));m.receiveShadow=true;m.frustumCulled=false;o.add(m);body.push(m);
    for(const [mt,q,k] of [[shut,.0025,1],[wash,.0035,2]]){const p=new THREE.PlaneGeometry(PITCH+.95,3.2),u=p.attributes.uv,w=p.attributes.position,r=u.clone();for(let i=0;i<u.count;i++){const X=w.getX(i)-.475,Y=w.getY(i)+1.64;w.setXY(i,X,Y);r.setXY(i,X/PITCH+.5,(Y-.04)/2.56);u.setXY(i,(X*s.flip+s.x)*-.33,Y*.33)}p.setAttribute('uv1',r);const e=new THREE.Mesh(p,mt);e.position.z=q;e.renderOrder=k;o.add(e)}
    /* hook of the hanger, pegs for the gloves, the arm that carries the helmet */
    const X=a=>s.x+a*s.flip;b.tube(M.steel,[[X(0),1.900,.125],[X(0),1.985,.125],[X(.004),2.030,.125],[X(.022),2.062,.125],[X(.030),2.088,.125],[X(.008),2.106,.125],[X(-.016),2.090,.125],[X(-.020),2.070,.125]],.0032,10,48);
    for(const e of [-1,1])b.bar(M.steelDark,[X(e*.512),1.632,0],[X(e*.512),1.640,.092],.0048,14).cyl(M.steelDark,.0085,.0085,.006,X(e*.512),1.6405,.094,90*D,0,0,18).cyl(M.steelDark,.017,.017,.005,X(e*.512),1.632,.0025,90*D,0,0,22);
    b.bar(M.steelDark,[X(0),2.205,0],[X(0),2.225,.150],.011,18).cyl(M.steelDark,.038,.038,.007,X(0),2.205,.0035,90*D,0,0,28);
    for(const e of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.40,.24).rotateX(-90*D),new THREE.MeshBasicMaterial({map:dark,transparent:true,opacity:.75,depthWrite:false}));p.position.set(X(e*.200),.1012,.165);p.renderOrder=1;g.add(p)}}
  /* rail, shelf for the boots, lamp */
  b.bar(M.steel,[-1.36,2.078,.125],[1.36,2.078,.125],.0125,20);for(const a of [-1.30,0,1.30])b.bar(M.steelDark,[a,2.078,0],[a,2.078,.125],.0085,14).cyl(M.steelDark,.024,.024,.006,a,2.078,.003,90*D,0,0,24).box(M.steelDark,.020,.034,.034,a,2.078,.125,0,.006);
  b.box(M.steelDark,2.80,.016,.31,0,.092,.158,0,.003).box(M.steelDark,2.80,.034,.006,0,.083,.313,0,.002);for(const a of [-1.2,0,1.2])b.box(M.iron,.030,.075,.26,a,.047,.135,0,.004);
  const glim=new THREE.MeshBasicMaterial();b.box(M.iron,2.72,.022,.060,0,LY+.014,LZ,0,.004).box(M.iron,2.72,.034,.004,0,LY+.004,LZ+.030);for(const s of [-1,1])b.box(glim,1.30,.005,.026,s*.67,LY+.0005,LZ-.002);for(const a of [-1.0,1.0])b.bar(M.iron,[a,LY+.018,0],[a,LY+.018,LZ],.009,14).box(M.iron,.050,.080,.008,a,LY+.018,.004,0,.002);
  b.build(g,{cast:false,lamps:LT});
  /* the light shape and the pictures first, the full one when somebody comes close */
  let lit=0,full=null,quick=null,asked=false;const shape=async f=>{const r=await fetch(url('models/'+f));if(!r.ok)throw new Error(f+' '+r.status);const q=unpack(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()).g;q.translate(-.64,0,0);q.boundingSphere=new THREE.Sphere(V(0,1.27,.15),1.36);q.boundingBox=null;return q},wear=q=>{for(const m of body)if(m.geometry!==q){m.geometry=q;m.frustumCulled=true}},
    pic=(f,o={})=>new Promise((y,n)=>new THREE.TextureLoader().load(url('textures/'+f+'.webp'),t=>{t.anisotropy=8;Object.assign(t,o);t.needsUpdate=true;y(t)},undefined,n)),
    load=async()=>{const [q,h,p,l]=await Promise.all([shape('gear-quick.bin'),pic('gear-height',{format:THREE.RedFormat}),pic('gear-parts'),pic('gear-light')]);U.gH.value=h;U.gP.value=p;U.gL.value=l;const a=l.clone();a.channel=1;a.needsUpdate=true;wash.alphaMap=shut.alphaMap=a;quick=q;wear(q);lit=1};
  const mid=g.localToWorld(V(0,1.3,.1));
  return {group:g,load,get ready(){return lit===1},get whole(){return !!full},near(cam,on){if(!quick)return;const close=on&&cam.position.distanceTo(mid)<6.5;if(close&&!asked){asked=true;shape('gear.bin').then(q=>full=q).catch(()=>{})}wear(close&&full||quick)},
    tick(k){/* k: the lamp of the workbench */for(let i=0;i<4;i++)LT.c[i].set(...WARM).multiplyScalar(k*.98);for(let i=4;i<6;i++)LT.c[i].set(...WARM).multiplyScalar(k*.86);glim.color.setRGB(2.3*k+.02,2.0*k+.02,1.65*k+.02);wash.color.setRGB(1,.86,.70).multiplyScalar(k*lit*1.5)}}}
