/* Small modelling kit: merged geometry, lofted shapes, painted textures and the shared materials. */
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z), D=Math.PI/180, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
export const rand=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(20261);

/* Collects shapes by material and turns them into one mesh each, so hundreds of parts cost a handful of draw calls */
export class Batch{
  constructor(){this.sets=new Map()}
  add(mat,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1){
    let g=geo.index?geo.toNonIndexed():geo.clone();
    for(const k of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(k)) g.deleteAttribute(k);
    const m=new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),Array.isArray(s)?V(...s):V(s,s,s));
    g.applyMatrix4(m); if(mat.userData.world) worldUV(g,mat.userData.world);
    (this.sets.get(mat)||this.sets.set(mat,[]).get(mat)).push(g); return this}
  box(mat,w,h,d,x,y,z,ry=0,r=0,rx=0,rz=0){return this.add(mat,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)):new THREE.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)}
  cyl(mat,r1,r2,h,x,y,z,rx=0,ry=0,rz=0,n=24,open=false){return this.add(mat,new THREE.CylinderGeometry(r1,r2,h,n,1,open),x,y,z,rx,ry,rz)}
  tube(mat,pts,r,n=8,seg=0,closed=false){const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed,'catmullrom',.4);return this.add(mat,new THREE.TubeGeometry(c,seg||pts.length*8,r,n,closed))}
  bar(mat,a,b,r,n=10){const p=V(...a),q=V(...b),d=q.clone().sub(p),L=d.length(),g=new THREE.CylinderGeometry(r,r,L,n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));const c=p.add(q).multiplyScalar(.5);return this.add(mat,g,c.x,c.y,c.z)}
  beam(mat,a,b,w,h){const p=V(...a),q=V(...b),L=p.distanceTo(q),g=new THREE.BoxGeometry(w,h,L),o=new THREE.Object3D();o.position.copy(p).add(q).multiplyScalar(.5);o.lookAt(q);o.updateMatrix();g.applyMatrix4(o.matrix);return this.add(mat,g)}
  build(parent,{cast=true,receive=true,lamps}={}){
    for(let [mat,list] of this.sets){if(lamps&&mat.isMeshStandardMaterial)mat=lamps.on(mat);const g=mergeGeometries(list);list.forEach(x=>x.dispose());const m=new THREE.Mesh(g,mat);m.castShadow=cast&&!mat.transparent&&!mat.isMeshBasicMaterial;m.receiveShadow=receive&&!mat.isMeshBasicMaterial;parent.add(m)}
    this.sets.clear(); return parent}
}
/* Texture coordinates taken from the real size of the wall, so concrete never stretches */
export function worldUV(g,s=1){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));let x,y;if(b>a&&b>c)[x,y]=[p.getX(i),p.getZ(i)];else if(a>c)[x,y]=[p.getZ(i),p.getY(i)];else[x,y]=[p.getX(i),p.getY(i)];u[i*2]=x*s;u[i*2+1]=y*s}
  g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g}
/* A smooth skin over rounded cross-sections: [height, half width, half depth, squareness, x shift, z shift] */
export function loft(secs,{n=30,steps=5,cap=true,front=0}={}){
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),S=secs.map(s=>[s[0],s[1],s[2],s[3]??2.4,s[4]??0,s[5]??0]),R=[];
  for(let i=0;i<S.length-1;i++) for(let k=0;k<steps;k++){const t=k/steps,a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)];R.push(b.map((_,j)=>j===3?mix(b[j],c[j],t):cr(a[j],b[j],c[j],d[j],t)))}
  R.push(S.at(-1)); const P=[],U=[],I=[],sg=Math.sign,pw=Math.pow,ab=Math.abs;
  R.forEach((r,j)=>{for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=2/r[3];P.push(r[4]+sg(c)*pw(ab(c),e)*Math.max(r[1],1e-4),r[0],r[5]+sg(s)*pw(ab(s),e)*Math.max(r[2],1e-4)*(s>0?1+front:1));U.push(i/n,j/(R.length-1))}});
  const w=n+1;for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;I.push(a,c,b,b,c,d)}
  if(cap) for(const [j,f] of [[0,1],[R.length-1,0]]){const r=R[j],k=P.length/3;P.push(r[4],r[0],r[5]);U.push(.5,.5);for(let i=0;i<n;i++)f?I.push(k,j*w+i,j*w+i+1):I.push(k,j*w+i+1,j*w+i)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<R.length;j++){const a=j*w,b=a+n,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}
  return g}
export const lathe=(pts,n=32)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);

/* Painted textures */
/* pictures with lettering are drawn again if the typeface arrives late */
export const lettered=[];
export function paint(w,h,draw,{repeat,srgb=true,text}={}){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat)}if(text)lettered.push(()=>{draw(c.getContext('2d'),w,h);t.needsUpdate=true});return t}
const brushed=(w,h,lo,hi)=>paint(w,h,(x)=>{x.fillStyle=`rgb(0,${(lo+hi)/2|0},255)`;x.fillRect(0,0,w,h);for(let i=0;i<h*5;i++){const v=lo+rand()*(hi-lo)|0;x.fillStyle=`rgba(0,${v},255,.35)`;x.fillRect(rand()*w-w*.3,rand()*h,w*(.2+rand()*.8),1)}for(let i=0;i<26;i++){x.strokeStyle=`rgba(0,${hi+30|0},255,.25)`;x.lineWidth=.6;x.beginPath();const a=rand()*w,b=rand()*h;x.moveTo(a,b);x.quadraticCurveTo(a+rand()*120-60,b+rand()*50-25,a+rand()*180-90,b+rand()*60-30);x.stroke()}},{repeat:[1,1],srgb:false});
export const glow=paint(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
/* The fan of light a lamp throws up a wall */
export const fan=paint(128,256,(x,w,h)=>{const d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=(i/w-.5)*2,v=1-j/h,s=.13+v*.62,e=Math.exp(-Math.pow(Math.abs(u)/s,2.4)*1.6),f=Math.pow(1-v,1.7)*e*(v<.03?v/.03:1),k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=255*clamp(f)}x.putImageData(d,0,0)});

/* Nothing in a workshop is spotless. One sheet holds what use leaves behind: red = smudges and wiping, green = fine scratches, blue = specks of dust. It is laid over a part from three sides, in the part's own measure, so moving arms carry it along */
const used=paint(512,512,(x,w,h)=>{x.fillStyle='rgb(128,0,0)';x.fillRect(0,0,w,h);const all=(X,Y,R,f)=>{for(const i of [-w,0,w])for(const j of [-h,0,h])if(X+i>-R&&X+i<w+R&&Y+j>-R&&Y+j<h+R)f(X+i,Y+j)};
  for(let i=0;i<260;i++){const r=14+rand()*rand()*120,v=rand()>.5,a=.05+rand()*.13;all(rand()*w,rand()*h,r,(p,q)=>{const g=x.createRadialGradient(p,q,0,p,q,r);g.addColorStop(0,v?`rgba(255,0,0,${a})`:`rgba(0,0,0,${a})`);g.addColorStop(1,v?'rgba(255,0,0,0)':'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(p-r,q-r,r*2,r*2)})}
  x.globalCompositeOperation='lighter';for(let i=0;i<150;i++){const r=20+rand()*46,t=rand()*7,l=.4+rand()*1.1;x.strokeStyle=`rgba(${18+rand()*22|0},0,0,1)`;x.lineWidth=3+rand()*9;all(rand()*w,rand()*h,r+12,(p,q)=>{x.beginPath();x.arc(p,q,r,t,t+l);x.stroke()})}
  for(let i=0;i<900;i++){const L=10+rand()*rand()*130,t=rand()*7,k=(rand()-.5)*.5;x.strokeStyle=`rgba(0,${30+rand()*170|0},0,1)`;x.lineWidth=.35+rand()*.6;all(rand()*w,rand()*h,L,(p,q)=>{x.beginPath();x.moveTo(p,q);x.quadraticCurveTo(p+Math.cos(t+k)*L/2,q+Math.sin(t+k)*L/2,p+Math.cos(t)*L,q+Math.sin(t)*L);x.stroke()})}
  for(let i=0;i<9000;i++){x.fillStyle=`rgba(0,0,${40+rand()*200|0},1)`;const r=.4+rand()*rand()*1.5;x.fillRect(rand()*w,rand()*h,r,r)}},{repeat:[1,1],srgb:false});
function worn(s){s.uniforms.wT={value:used};s.uniforms.wK={value:new THREE.Vector4(...this.userData.wear)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;wN=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP,wN;uniform sampler2D wT;uniform vec4 wK;vec3 wA,wB;float wD;').replace('#include <color_fragment>',`#include <color_fragment>
{vec3 n=normalize(wN),w=pow(abs(n),vec3(6.));w/=w.x+w.y+w.z;vec3 p=wP;wA=texture2D(wT,p.zy*.83).rgb*w.x+texture2D(wT,p.xz*.83+.31).rgb*w.y+texture2D(wT,p.xy*.83+.67).rgb*w.z;wB=texture2D(wT,p.yz*3.1+.2).rgb*w.x+texture2D(wT,p.zx*3.1+.5).rgb*w.y+texture2D(wT,p.yx*3.1+.8).rgb*w.z;
float c=wA.r*.65+wB.r*.35;wD=clamp(smoothstep(.45,1.,n.y)*(.30+.9*c)*(.6+wB.b*1.4),0.,1.)*wK.z;diffuseColor.rgb*=1.+(c-.5)*2.*wK.w;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.16,.145),wD*.55);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(wA.r*.6+wB.r*.4-.5)*2.*wK.x+(wA.g*.5+wB.g)*wK.y+wD*.32,.05,1.);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=1.-wD*.6;')}
/* how much of it: smudges, scratches, dust, change of tone */
export const wear=(m,...k)=>{m.userData.wear=k;m.onBeforeCompile=worn;return m};

/* Lamps that only light what stands next to them, worked out inside the materials of those things, so they cost nothing anywhere else. at: places in the hall, c: their light. on(material) gives the lit twin of a material */
export const lamps=(at,c)=>{const k={value:1},P={value:at.map(p=>V(...p))},K={value:at.map((_,i)=>V(...(Array.isArray(c[0])?c[i]:c)))},seen=new Map(),n=at.length;
  return {k,at:P.value,c:K.value,on(m){let q=seen.get(m);if(q)return q;const ud=m.userData;m.userData={};q=m.clone();m.userData=ud;const old=m.onBeforeCompile,key=m.customProgramCacheKey();q.userData={...m.userData};q.onBeforeCompile=function(s,r){old.call(this,s,r);Object.assign(s.uniforms,{nK:k,nL:P,nC:K});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 nW;').replace('#include <project_vertex>','#include <project_vertex>\nnW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 nW;uniform float nK;uniform vec3 nL[${n}],nC[${n}];`).replace('#include <opaque_fragment>',`{vec3 w=inverseTransformDirection(normal,viewMatrix),v=normalize(cameraPosition-nW);float r=max(roughnessFactor,.12),a=r*r*r*r;vec3 F=mix(vec3(.04),diffuseColor.rgb,metalnessFactor),q=vec3(0.);
for(int i=0;i<${n};i++){vec3 l=nL[i]-nW;float d=dot(l,l);l*=inversesqrt(d);float nl=max(dot(w,l),0.);vec3 h=normalize(l+v);float nh=max(dot(w,h),0.),lh=max(dot(l,h),.1),D=a/(3.1416*pow(nh*nh*(a-1.)+1.,2.));q+=(diffuseColor.rgb*(1.-metalnessFactor)*.318+F*min(D/(4.*lh*lh*(r+.5)),1.6))*nl*nC[i]/max(d,.03);}outgoingLight+=q*nK;}
#include <opaque_fragment>`)};
    q.customProgramCacheKey=()=>'lamps'+n+key;seen.set(m,q);return q}}};

const load=new THREE.TextureLoader(), tex=(f,srgb)=>{const t=load.load(new URL('../textures/'+f+'.webp',import.meta.url).href);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
const std=o=>new THREE.MeshStandardMaterial(o), phy=o=>new THREE.MeshPhysicalMaterial(o), led=(r,g,b)=>new THREE.MeshBasicMaterial({color:new THREE.Color(r,g,b)});
const wall={map:tex('concrete_wall_Diffuse',1),normalMap:tex('concrete_wall_nor_gl'),roughnessMap:tex('concrete_wall_Rough')};
export const M={
  wall:std({...wall,color:0xa19d94,envMapIntensity:.5}), wallDark:std({...wall,color:0x6b6863,envMapIntensity:.45}),
  floorTex:{map:tex('concrete_floor_Diffuse',1),normalMap:tex('concrete_floor_nor_gl'),roughnessMap:tex('concrete_floor_Rough')},
  steel:std({color:0xb4b9bc,metalness:1,roughness:1,roughnessMap:brushed(512,512,72,128)}), steelDark:std({color:0x4a4f53,metalness:1,roughness:.42}),
  iron:std({color:0x17191b,metalness:.75,roughness:.48}), black:std({color:0x08090a,metalness:.2,roughness:.55}), gloss:std({color:0x050607,metalness:.1,roughness:.12}),
  chrome:std({color:0xe3e6e8,metalness:1,roughness:.09}), rubber:std({color:0x0b0b0c,roughness:.82}), leather:phy({color:0x0d0d0e,roughness:.46,clearcoat:.25,clearcoatRoughness:.5,sheen:.4,sheenRoughness:.6,sheenColor:new THREE.Color(0x333333)}),
  red:std({color:0x6d0d0b,metalness:.35,roughness:.38}), yellow:std({color:0xa8791a,metalness:.2,roughness:.5}), paper:std({color:0x8d8980,roughness:.95}), copper:std({color:0xb0683c,metalness:1,roughness:.3}),
  glass:phy({color:0xbfe6ee,roughness:.03,metalness:0,transparent:true,opacity:.1,envMapIntensity:1.6,side:THREE.DoubleSide,depthWrite:false}),
  white:led(2.6,2.9,3), cool:led(1.9,2.5,2.45), warm:led(2.3,1.72,.95), ceil:led(1.9,2.5,2.45), shop:led(1.9,2.5,2.45), run:led(2.6,2.9,3), spot:led(2.3,1.72,.95), cyan:led(.25,1.7,2.1), ember:led(2.4,.22,.08)
};
wear(M.steel,.16,.22,.30,.10);wear(M.steelDark,.20,.26,.42,.20);wear(M.iron,.22,.26,.50,.26);wear(M.black,.22,.20,.45,.24);wear(M.gloss,.10,.12,.22,.10);wear(M.chrome,.07,.10,.14,.06);wear(M.rubber,.10,.05,.50,.25);wear(M.red,.16,.24,.35,.18);wear(M.yellow,.16,.24,.35,.20);wear(M.copper,.18,.18,.25,.22);
M.wall.userData.world=.33; M.wallDark.userData.world=.33;
export const sprite=(tex,color,size,opacity=1)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color,blending:THREE.AdditiveBlending,transparent:true,opacity,depthWrite:false}));s.scale.set(size,size,1);return s};
export const decal=(map,color,w,h,opacity=1)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map,color,transparent:true,opacity,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
