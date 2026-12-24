/* The building: concrete hall, slanted wall with lit windows, ceiling beams, vehicle tunnel, runway lights and a mirrored floor. */
import {THREE,V,D,M,Batch,decal,fan,glow,rand,paint,lathe,clamp} from './kit.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lit,lampable} from './beam.js';
export const HALL={x0:-11.2,x1:10,z0:7,z1:-17,h:5.7};
/* the runway: it starts at the entrance of the tunnel, START metres from the middle of the hall, and turns right inside. The hall itself stays free. way() gives a point on it from the distance driven and the distance to the middle */
export const BEND={x:6.5,z:-17,r:6.5},START=15.85;
export const way=(s,d)=>{if(s<17)return [d,-s];const a=(s-17)/BEND.r;return [BEND.x-Math.cos(a)*(BEND.r-d),BEND.z-Math.sin(a)*(BEND.r-d)]};
/* the shutter stands where the bend ends. Outside, the drive goes on straight */
export const GATE=17+93*D*BEND.r;
export const road=s=>{if(s<=GATE)return way(s,0);const [x,z]=way(GATE,0),d=s-GATE;return [x+Math.sin(93*D)*d,z-Math.cos(93*D)*d]};
export function room(scene){
  const g=new THREE.Group(),roof=new THREE.Group(),b=new Batch(),c=new Batch(),{x0,x1,z0,z1,h}=HALL,W=M.wall,K=M.iron,tun=[],grz=[]; scene.add(g);
  /* ceiling slab, beams and recessed panels */
  g.add(roof); c.box(M.wallDark,x1-x0+2,.3,z0-z1+2,(x0+x1)/2,h+.15,(z0+z1)/2);
  for(const x of [-7.6,-4.6,-1.55,1.55,4.6]) c.box(K,.24,.4,z0-z1,x,h-.2,(z0+z1)/2).box(K,.42,.04,z0-z1,x,h-.4,(z0+z1)/2);
  for(const z of [-1.6,-6,-10.4,-14.4]) c.box(M.wallDark,x1-x0,.16,.34,(x0+x1)/2,h-.06,z);
  /* the panel over the landing spot made room for the hatch, see shop.js */
  for(const [x,z] of [[0,-3.8],[0,-8.2],[-3.1,-8.2],[3.1,-8.2],[-3.1,-12.4],[3.1,-12.4],[3.1,-3.8]]) c.box(M.iron,.74,.05,.5,x,h-.02,z).box(M.ceil,.62,.02,.38,x,h-.05,z);
  /* far wall in cast panels, with the tunnel mouth */
  const t=2.75,th=2.55;
  for(let i=0;i<4;i++){const w=(-t-x0)/4;b.box(W,w-.02,h,.3,x0+w*(i+.5),h/2,z1-.15)}
  for(let i=0;i<4;i++){const w=(x1-t)/4;b.box(W,w-.02,h,.3,t+w*(i+.5),h/2,z1-.15)}
  for(let i=0;i<3;i++){const w=t*2/3;b.box(W,w-.02,h-th,.3,-t+w*(i+.5),th+(h-th)/2,z1-.15)}
  b.box(K,.16,th,.42,-t,th/2,z1-.12).box(K,.16,th,.42,t,th/2,z1-.12).box(K,t*2+.32,.16,.42,0,th,z1-.12);
  /* tunnel: the drive turns right behind the wall. Two curved walls follow the bend, small lamps at the foot of the outer one light it, and a steel shutter closes it out of sight */
  const TW=lampable(M.wall),SL=lampable(new THREE.MeshStandardMaterial({color:0x4b5053,metalness:.35,roughness:.50})),shut=new THREE.Group(),yard=new THREE.Group(),{x:BX,z:BZ,r:BR}=BEND,fans=[],spot=[],ring=(r,a)=>[BX-Math.cos(a)*r,BZ-Math.sin(a)*r];
  for(let i=0;i<15;i++){const a=(1+i*6.45)*D,[x,z]=ring(BR+3,a),ry=Math.atan2(Math.cos(a),Math.sin(a));b.box(TW,1.045,3.2,.2,x,1.6,z,ry).box(M.wallDark,1.05,.13,.20,...ring(BR+2.83,a).toSpliced(1,0,.065),ry);
    {const [fx,fz]=ring(BR+2.885,a),f=new THREE.PlaneGeometry(1.25,2.35);f.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(fx,1.30,fz));fans.push(f);const [lx,lz]=ring(BR+2.80,a);b.box(K,.20,.055,.10,lx,.158,lz,ry,.008).box(M.warm,.15,.012,.045,lx,.190,lz-0,ry);spot.push(lx,.24,lz)}}
  for(let i=0;i<8;i++){const a=(6+i*11.6)*D,[x,z]=ring(BR-3,a);b.box(TW,.80,3.2,.2,x,1.6,z,Math.atan2(-Math.cos(a),-Math.sin(a)))}
  {const f=new THREE.Mesh(mergeGeometries(fans),new THREE.MeshBasicMaterial({map:fan,color:0xffe3b4,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));g.add(f);tun.push(f.material);const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute(spot,3));const s=new THREE.Points(p,new THREE.PointsMaterial({map:glow,color:0xffd9a0,size:.42,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(s);tun.push(s.material)}
  b.box(M.wallDark,14.6,.2,11,2.6,3.2,z1-5.35);
  {const a=93*D,[x,z]=ring(BR,a),ry=Math.atan2(Math.sin(a),-Math.cos(a));const s=new Batch();for(let k=0;k<16;k++)s.box(SL,6.1,.185,.05,x,.10+k*.2,z,ry,.012);s.build(shut);g.add(shut);
    /* outside: a cutting between two concrete walls, open to the rain. Only seen on the way in */
    const o=new Batch(),d=(a,u,y)=>{const [px,pz]=road(GATE+a);return [px-.0523*u,y,pz+.9986*u]},t=-3*D,out=[];for(let k=0;k<5;k++)for(const u of [-1,1]){o.box(TW,2.97,2.7,.24,...d(1.62+k*3,u*3.32,1.35),t).box(M.wallDark,2.97,.13,.2,...d(1.62+k*3,u*3.14,.065),t);if(k<3){const f=new THREE.PlaneGeometry(1.25,2.35),e=u<0?t:t+Math.PI;f.applyMatrix4(new THREE.Matrix4().makeRotationY(e).setPosition(...d(1.62+k*3,u*3.195,1.30)));out.push(f);o.box(K,.20,.055,.10,...d(1.62+k*3,u*3.10,.158),t,.008).box(M.warm,.15,.012,.045,...d(1.62+k*3,u*3.10,.190),t)}}
    o.box(TW,9,.06,6.6,...d(10.4,0,-.034),t);for(const u of [-1,1])o.box(K,.12,3.2,.16,...d(.10,u*3.08,1.6),t);o.build(yard);yard.userData.fans=out;yard.visible=false;g.add(yard)}
  /* left wall leans in above head height */
  for(let i=0;i<8;i++){const w=3,z=z0-w*(i+.5);b.box(W,.3,2.9,w-.03,x0-.15,1.45,z);b.box(W,.3,3.4,w-.03,x0+.62,4.25,z,0,0,0,-29*D)}
  /* right wall: low plinth, then a slanted face with a strip of lit windows between ribs */
  const up=(y,d=0)=>[x1-(y-.9)*.72+d,y];
  for(let i=0;i<8;i++){const w=3,z=z0-w*(i+.5),win=i>1&&i<7;
    b.box(W,.3,.95,w-.03,x1+.12,.47,z);
    const seg=(y0,y1)=>{const [ax,ay]=up(y0),[bx,by]=up(y1),L=Math.hypot(bx-ax,by-ay);b.box(W,.24,L,w-.03,(ax+bx)/2+.12,(ay+by)/2,z,0,0,0,Math.atan2(ax-bx,by-ay))};
    if(win){seg(.9,2.05);seg(3.35,h);const [ax,ay]=up(2.05,.2),[bx,by]=up(3.35,.2),p=new THREE.Mesh(new THREE.PlaneGeometry(w-.34,Math.hypot(bx-ax,by-ay)),blind);p.position.set((ax+bx)/2,(ay+by)/2,z);p.rotation.order='ZYX';p.rotation.set(0,-90*D,Math.atan2(ax-bx,by-ay));g.add(p);
      for(const k of [-1/6,1/6]) b.beam(K,[...up(2.05,.08),z+k*(w-.3)],[...up(3.35,.08),z+k*(w-.3)],.05,.05)}
    else seg(.9,h);
    b.beam(W,[...up(.6,-.12),z+w/2],[...up(h+.1,-.12),z+w/2],.3,.34)}
  /* spots that graze the slanted wall */
  for(let i=1;i<7;i++){const z=z0-3*(i+.5),[x,y]=up(5.05,-.16),f=decal(fan,0xffcf92,1.9,2.3,.5);f.position.set(up(4.45,-.14)[0],4.45,z);f.rotation.order='ZYX';f.rotation.set(0,-90*D,Math.atan2(.72,1)+Math.PI);g.add(f);b.cyl(M.spot,.05,.05,.03,x-.35,h-.42,z);grz.push(f.material)}
  /* the black raking column that frames the workshop */
  b.beam(K,[-6.9,0,-5.6],[-4.9,h,-7.2],.55,.36); b.beam(K,[-7.4,0,.6],[-5.7,h,-.6],.5,.34);
  /* workshop mezzanine lights */
  for(let i=0;i<4;i++) for(const x of [-9.6,-7.7]){c.box(M.steelDark,1.5,.07,.2,x,3.35,-.2-i*1.5).box(M.shop,1.44,.02,.05,x,3.3,-.25-i*1.5).box(M.shop,1.44,.02,.05,x,3.3,-.15-i*1.5);c.bar(K,[x-.5,3.4,-.2-i*1.5],[x-.5,h,-.2-i*1.5],.008).bar(K,[x+.5,3.4,-.2-i*1.5],[x+.5,h,-.2-i*1.5],.008)}
  /* ducts, pipes, cable trays */
  c.cyl(M.steelDark,.28,.28,20,-9.4,5.05,-5,90*D); for(let i=0;i<11;i++) c.cyl(M.steelDark,.3,.3,.05,-9.4,5.05,4-i*1.9,90*D);
  for(const [x,r] of [[-10.2,.05],[-10.05,.035],[-9.95,.035]]) b.cyl(M.steelDark,r,r,22,x,4.35,-5,90*D);
  c.box(M.steelDark,.36,.05,20,2.9,h-.62,-6).box(K,.06,.12,20,2.72,h-.6,-6).box(K,.06,.12,20,3.08,h-.6,-6);
  /* drive lights: flat steel housings let into the asphalt along both edges, all the way round the bend */
  const dots=[],house=lathe([[0,.011],[.040,.011],[.045,.016],[.056,.015],[.080,.004],[.084,0]],20),lens=new THREE.SphereGeometry(.037,16,6,0,Math.PI*2,0,90*D).scale(1,.42,1);
  for(let i=15;i<27;i++)for(const s of [-1,1]){const [x,z]=way(3.4+i*.86,s*1.55);b.add(M.steelDark,house,x,.0005,z).add(M.run,lens,x,.009,z);for(let k=0;k<3;k++)b.cyl(K,.005,.005,.004,x+Math.sin(k*120*D+i)*.066,.012,z+Math.cos(k*120*D+i)*.066,0,0,0,6);dots.push(x,.035,z)}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(dots,3));const run=new THREE.Points(pg,new THREE.PointsMaterial({map:glow,color:0xcfe6ea,size:.19,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55}));g.add(run);
  /* a drain with a steel grate marks where the runway begins */
  b.box(K,3.70,.004,.17,0,.002,-START).box(M.steelDark,3.74,.012,.022,0,.004,-START+.088,0,.003).box(M.steelDark,3.74,.012,.022,0,.004,-START-.088,0,.003);for(let i=0;i<62;i++)b.box(M.steelDark,.016,.009,.16,-1.83+i*.06,.004,-START);
  /* wall signs, electric cabinets, fire door */
  b.box(M.steelDark,.9,1.5,.22,-6.2,1.35,z1+.1,0,.02).box(K,.04,.3,.04,-5.86,1.35,z1+.24).box(M.steelDark,.6,.9,.18,6.9,1.6,z1+.1,0,.02).box(M.cyan,.16,.02,.01,6.9,1.92,z1+.2);
  /* wall behind the desk: cast panels */
  for(let i=0;i<7;i++){const w=(x1-x0)/7;if(i!==3&&i!==4)b.box(W,w-.02,h,.3,x0+w*(i+.5),h/2,z0+.15)}
  /* the two panels in the middle leave room for the door behind the seat and for the opening above it. Door, steps and walkway are in stairs.js */
  for(const [a,c,d,e] of [[-2.104,-.05,0,h],[2.05,3.933,0,h],[-.05,2.05,2.5,3.1],[-.05,.4,3.1,h],[1.6,2.05,3.1,h],[.4,1.6,5.25,h]])b.box(W,c-a,e-d,.3,(a+c)/2,(d+e)/2,z0+.15);
  b.build(g); c.build(roof); yard.add(new THREE.Mesh(mergeGeometries(yard.userData.fans),tun[0]));return {group:g,roof,run,tun,grz,blind,shut,yard}
}
const blind=new THREE.MeshBasicMaterial({map:paint(256,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff0c8');g.addColorStop(.6,'#f2d9a0');g.addColorStop(1,'#c79c5b');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<h;i+=5){x.fillStyle=`rgba(90,60,20,${.05+rand()*.07})`;x.fillRect(0,i,w,1)}x.fillStyle='rgba(60,40,10,.12)';x.fillRect(0,0,w*.34,h)}),color:new THREE.Color(.95,.9,.8),side:THREE.DoubleSide});

/* Polished floor: the hall is drawn once more from below and laid into the concrete, blurred by its roughness */
export class Floor{
  constructor(scene,size=.5){
    this.cam=new THREE.PerspectiveCamera();this.mat4=new THREE.Matrix4();this.scale=size;this.on=true;
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
    const m=new THREE.MeshStandardMaterial({...M.floorTex,color:0x3b3c3d,envMapIntensity:.25,roughness:.85});m.userData.world=.26;
    this.u={tMirror:{value:this.rt.texture},uMirror:{value:this.mat4},uAmt:{value:1},uRun:{value:1}};
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);lit(s);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform sampler2D tMirror;uniform mat4 uMirror;uniform float uAmt,uRun;float rIn=0.,rRo=.8;vec2 rP=vec2(0.,9.);
float h12(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1.,0.)),f.x),mix(h12(i+vec2(0.,1.)),h12(i+1.),f.x),f.y);}
/* distance driven and distance from the middle of the drive, for a point on the floor */
vec2 drive(vec3 w){float s=-w.z;if(s<17.)return vec2(s,w.x);vec2 q=vec2(${BEND.x.toFixed(1)}-w.x,s-17.);return vec2(17.+atan(q.y,q.x)*${BEND.r.toFixed(1)},${BEND.r.toFixed(1)}-length(q));}`).replace('#include <map_fragment>',`#include <map_fragment>
rP=drive(vW);{float d=abs(rP.y),aa=length(fwidth(vW.xz))*.75+.001;rIn=(1.-smoothstep(1.83,1.83+aa,d))*smoothstep(${START}-aa,${START},rP.x)*step(rP.x,28.);
if(rIn>0.){vec2 p=vW.xz;float see=1.-smoothstep(.004,.016,aa),big=vn(p*1.1)*.6+vn(p*3.7)*.4,mid=vn(p*17.)*.5+vn(p*41.)*.5,st=vn(p*165.),st2=vn(p*230.+7.);
  /* stones of the asphalt: a few light ones, many dark gaps */
  vec3 a=vec3(.043,.044,.046)*mix(.70,1.25,big)*mix(.86,1.14,mid);a+=see*(vec3(.075,.074,.071)*smoothstep(.70,.92,st)-.020*smoothstep(.62,.25,st2)+.010);
  /* where the tyres run it is polished and darker, with rubber in the bend */
  float ty=exp(-pow((d-.74)/.19,2.));a*=1.-.34*ty*mix(.6,1.,vn(vec2(rP.y*9.,rP.x*.7)));float old=smoothstep(.70,.86,vn(p*.62+3.))*.30;a*=1.-old;
  /* painted edge lines and a broken middle line, worn by traffic */
  float ln=1.-smoothstep(.038,.038+aa,abs(d-1.30)),mdl=(1.-smoothstep(.034,.034+aa,d))*(1.-smoothstep(.5-aa*.5,.5+aa*.5,abs(fract(rP.x/2.15)-.5)*2.)),worn=smoothstep(.30,.52,vn(p*23.)*.55+vn(p*5.)*.45+.10);
  float pt=max(ln,mdl)*mix(.62,worn,.55+.45*see)*(1.-.35*ty);a=mix(a,vec3(.42,.42,.40)*mix(.80,1.05,mid),pt);
  /* the cut joint between drive and concrete */
  a*=mix(1.,.18,smoothstep(1.785-aa,1.785,d));rRo=mix(mix(.90,.70,ty)-old*.45,.62,pt)+(mid-.5)*.12;diffuseColor.rgb=mix(diffuseColor.rgb,a,rIn);}}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,clamp(rRo,.3,1.),rIn);`).replace('#include <opaque_fragment>',`
{vec4 q=uMirror*vec4(vW,1.);vec2 uv=q.xy/q.w;vec3 vd=normalize(cameraPosition-vW);vec3 wn=inverseTransformDirection(normal,viewMatrix);
float r=clamp(roughnessFactor,.0,1.),d=length(cameraPosition-vW);vec2 off=wn.xz*.055;vec3 acc=vec3(0.);float a=h12(gl_FragCoord.xy)*6.283,rad=(.0022+.0085*r)*(1.+d*.05);
for(int i=0;i<8;i++){float t=a*.35+float(i)*.7854;vec2 o=vec2(cos(t),sin(t)*1.7)*rad*(.45+.55*fract(float(i)*.618+.3));acc+=textureLod(tMirror,uv+off+o,1.7+r*2.3).rgb;}
acc/=8.;float f=.13+.75*pow(1.-clamp(vd.y,0.,1.),2.6);outgoingLight+=min(acc,vec3(4.))*f*(1.2-r*.6)*uAmt*(1.-.45*rIn);
/* every lamp of the drive throws a small pool of light on the ground around it, longer towards the middle */
if(rP.x>15.87&&rP.x<26.3){vec2 q=vec2((fract((rP.x-3.4)/.86+.5)-.5)*.86,abs(rP.y)-1.55);float k=q.y<0.?.9:3.2,e=dot(q*vec2(1.,k),q*vec2(1.,k));outgoingLight+=diffuseColor.rgb*vec3(2.6,2.95,3.05)*uRun*(.95/(1.+e*95.)+.16*exp(-e*3.2));}}
#include <opaque_fragment>`)};
    const geo=new THREE.PlaneGeometry(26,37.6);geo.rotateX(-90*D);geo.translate(0,0,-8.8);const u=geo.attributes.uv,p=geo.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.27,p.getZ(i)*.27);
    this.mesh=new THREE.Mesh(geo,m);this.mesh.receiveShadow=true;scene.add(this.mesh)}
  size(w,h){this.rt.setSize(Math.max(2,w*this.scale|0),Math.max(2,h*this.scale|0))}
  render(r,scene,cam,hide){if(!this.on){this.u.uAmt.value=0;return}this.u.uAmt.value=1;const c=this.cam,p=cam.getWorldPosition(V()),d=cam.getWorldDirection(V()),up=V(0,1,0).applyQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()));
    c.fov=cam.fov;c.aspect=cam.aspect;c.near=.05;c.far=cam.far;c.position.set(p.x,-p.y,p.z);c.up.set(up.x,-up.y,up.z);c.lookAt(p.x+d.x,-(p.y+d.y),p.z+d.z);c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    this.mat4.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const vis=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);this.mesh.visible=false;const old=r.getRenderTarget(),su=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(this.rt);r.clear();r.render(scene,c);r.setRenderTarget(old);r.shadowMap.autoUpdate=su;this.mesh.visible=true;hide.forEach((o,i)=>o.visible=vis[i])}
}
