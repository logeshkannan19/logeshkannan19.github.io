/* Curved brushed-metal workstation, executive chair, four glass displays and two monitor stands. */
import {THREE,V,D,M,Batch,loft,lathe,rand,paint,clamp} from './kit.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
export const DESK=.78;
const C={z:.95,ox:2.45,oz:1.95,ix:1.42,iz:1.02};
const at=(a,k)=>{const rx=C.ix+(C.ox-C.ix)*k,rz=C.iz+(C.oz-C.iz)*k;return [Math.sin(a)*rx,C.z-Math.cos(a)*rz]};
export function screenMaterial(map,glass=.86){return new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,uniforms:{map:{value:map},on:{value:0},t:{value:0},hover:{value:0},glass:{value:glass},gain:{value:1.25}},
  vertexShader:'varying vec2 vUv;varying vec3 vN,vP;void main(){vUv=uv;vec4 p=modelViewMatrix*vec4(position,1.);vP=p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform sampler2D map;uniform float on,t,hover,glass,gain;varying vec2 vUv;varying vec3 vN,vP;
void main(){vec2 u=vUv;if(!gl_FrontFacing)u.x=1.-u.x;float o=clamp(on,0.,1.);
float open=step(abs(u.y-.5),.5*smoothstep(.12,.5,o))*step(abs(u.x-.5),.5*smoothstep(0.,.22,o));
vec4 c=texture2D(map,vec2(u.x,(u.y-.5)/max(smoothstep(.12,.5,o),.02)+.5));vec3 col=c.rgb*gain;
float boot=smoothstep(.45,1.,o);col*=mix(.35,1.,boot);col+=vec3(.35,.9,1.)*(1.-boot)*mix(.45,.03,smoothstep(.1,.5,o))*step(.02,o);/* a thin bright line first, then almost nothing, so switching on never flashes */
col*=.94+.06*sin(u.y*900.);float scan=smoothstep(.02,.0,abs(fract(u.y+t*.07)-.5)-.0);col+=vec3(.05,.16,.2)*scan*.35;
float e=smoothstep(.492,.5,max(abs(u.x-.5),abs(u.y-.5)));col+=vec3(.25,.75,.9)*(e*(.35+hover*1.6)+hover*.035);
float fr=pow(max(0.,1.-abs(dot(normalize(vN),normalize(vP)))),3.);vec3 off=vec3(.02,.035,.042)+vec3(.12,.17,.2)*fr;
float a=mix(.22+fr*.4,glass,open*step(.02,o));gl_FragColor=vec4(mix(off,col,open*step(.02,o)),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})}
export function desk(scene,tex){
  const g=new THREE.Group(),b=new Batch(); scene.add(g);
  /* table top: an arch with a rolled edge */
  const A=112*D,N=64,sh=new THREE.Shape();
  for(let i=0;i<=N;i++){const [x,z]=at(-A+2*A*i/N,1);i?sh.lineTo(x,-z):sh.moveTo(x,-z)} for(let i=N;i>=0;i--){const [x,z]=at(-A+2*A*i/N,0);sh.lineTo(x,-z)} sh.closePath();
  const top=new THREE.ExtrudeGeometry(sh,{depth:.052,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:1});top.rotateX(-90*D);
  const p=top.attributes.position,u=top.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i)-C.z;u.setXY(i,Math.atan2(x/C.ox,-z/C.oz)*1.35,Math.hypot(x/C.ox,z/C.oz)*1.6+p.getY(i)*6)}
  top.computeVertexNormals(); const S={},sheen=deskTop(S,tex),plate=new THREE.Mesh(top,sheen);plate.position.y=DESK-.064;plate.castShadow=plate.receiveShadow=true;g.add(plate);
  /* apron, legs, castors, stretcher */
  for(let i=0;i<N;i++){const a0=-A+2*A*i/N,a1=-A+2*A*(i+1)/N;for(const k of [.97,.03]){const [x0,z0]=at(a0,k),[x1,z1]=at(a1,k);b.beam(M.steel,[x0,DESK-.115,z0],[x1,DESK-.115,z1],.018,.1)}}
  for(const a of [-108,-62,-20,20,62,108]) for(const k of [.12,.88]){const [x,z]=at(a*D,k);b.box(M.steel,.055,DESK-.17,.055,x,(DESK-.17)/2+.1,z,-a*D,.004);b.cyl(M.rubber,.045,.045,.032,x,.05,z,0,a*D,90*D).box(M.steelDark,.05,.05,.06,x,.085,z,0,.008)}
  for(let i=0;i<24;i++){const a0=(-108+9*i)*D,a1=(-99+9*i)*D,[x0,z0]=at(a0,.88),[x1,z1]=at(a1,.88);b.beam(M.steel,[x0,.24,z0],[x1,.24,z1],.03,.03)}
  /* what lies on the desk: open books, a tray, a cup, a wooden box, notes */
  const book=(x,z,ry,w=.2,h=.27)=>{const bk=new THREE.Group();for(const s of [-1,1]){const pg=new THREE.PlaneGeometry(w,h,14,1),q=pg.attributes.position;pg.rotateX(-90*D);for(let i=0;i<q.count;i++){const t=q.getX(i)/w+.5,k=s>0?t:1-t;q.setY(i,.004+Math.sin(Math.min(1,k*1.35)*Math.PI*.62)*.022*(1.05-k*.75))}pg.translate(s*w/2,0,0);pg.computeVertexNormals();b.add(page,pg,x,DESK,z,0,ry);
      b.box(M.black,w+.012,.006,h+.014,x+Math.cos(ry)*s*w/2,DESK+.004,z-Math.sin(ry)*s*w/2,ry)}};
  book(-1.02,-.18,.42);book(-1.28,.06,.18,.19,.26);
  b.box(M.black,.3,.018,.17,-1.74,DESK+.012,.42,.5,.006).box(M.gloss,.27,.004,.14,-1.74,DESK+.022,.42,.5).box(M.iron,.16,.02,.09,-1.5,DESK+.014,.62,-.2,.005);
  b.box(wood,.15,.12,.12,-.33,DESK+.06,-.5,.1,.006).box(M.black,.125,.004,.096,-.33,DESK+.121,-.5,.1);
  b.add(M.steelDark,lathe([[0,0],[.036,0],[.039,.01],[.037,.2],[.031,.215],[.031,.235],[.024,.24],[0,.24]]),.56,DESK,-.46);
  b.add(cup,lathe([[0,.006],[.03,.006],[.036,.012],[.04,.09],[.0425,.092],[.0415,.095],[.037,.09],[.033,.015],[0,.013]]),1.24,DESK,.02).add(cup,new THREE.TorusGeometry(.024,.0045,10,24),1.29,DESK+.05,.02);
  {let x,z,a;for(let i=0;i<4;i++){x=1.52+rand()*.03;z=.42+rand()*.03;a=-.4+rand()*.2;b.box(M.paper,.15,.0015,.21,x,DESK+.002+i*.002,z,a)}
    /* the top sheet is the real resume */const tx=new THREE.TextureLoader().load(new URL('../../media/resume.jpg',import.meta.url).href);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const p=new THREE.Mesh(new THREE.PlaneGeometry(.148,.2093).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tx,roughness:.85,color:0xd8d4ca}));p.position.set(x,DESK+.0093,z);p.rotation.y=a;p.receiveShadow=true;g.add(p)}
  b.bar(M.chrome,[1.45,DESK+.012,.36],[1.56,DESK+.012,.45],.0045);
  /* projector for the assistant's core */
  b.add(M.steelDark,lathe([[0,0],[.17,0],[.18,.012],[.17,.03],[.12,.04],[.11,.034],[0,.034]],48),0,DESK,-.62).add(M.cyan,new THREE.TorusGeometry(.122,.0035,8,64),0,DESK+.038,-.62,90*D);
  chair(b);
  /* four glass displays on the far edge */
  const lay=[['identity',-1.86,-.02,37],['career',-.76,-.72,12],['analytics',.76,-.72,-12],['skills',1.86,-.02,-37]],w=1.06,h=.63;
  for(const [id,x,z,ry] of lay){const o=new THREE.Group();o.position.set(x,DESK+.36,z);o.rotation.order='YXZ';o.rotation.set(-7*D,ry*D,0);g.add(o);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),screenMaterial(tex[id],.88));m.renderOrder=7;o.add(m);S[id]={group:o,mesh:m,w,h};
    const q=new Batch(),sx=[-.5,.5];q.box(M.steelDark,w+.012,.008,.01,0,-h/2-.003,0).box(M.steelDark,.006,h,.008,-w/2-.002,0,0).box(M.steelDark,.006,h,.008,w/2+.002,0,0).box(M.steelDark,w+.012,.004,.008,0,h/2+.002,0);q.box(M.chrome,.05,.1,.016,0,-h/2-.035,-.006,0,.004);q.build(o,{receive:false});
    b.add(M.steelDark,lathe([[0,0],[.075,0],[.08,.008],[.03,.03],[.02,.05],[0,.05]]),x,DESK,z)}
  /* two stands with stacked monitors */
  const stand=(x,z,ry,ids)=>{const o=new THREE.Group();o.position.set(x,0,z);o.rotation.y=ry*D;g.add(o);const q=new Batch();q.cyl(M.iron,.3,.32,.035,0,.018,0).cyl(M.steelDark,.028,.028,2.3,0,1.15,-.05);
    ids.forEach((id,i)=>{const y=1.32+i*.62;q.box(M.iron,1,.58,.035,0,y,.01,0,.008).box(M.iron,.24,.24,.06,0,y,-.03);const m=new THREE.Mesh(new THREE.PlaneGeometry(.96,.54),screenMaterial(tex[id],1));m.position.set(0,y,.0295);m.renderOrder=2;o.add(m);S[id]={group:o,mesh:m,w:.96,h:.54}});q.build(o)};
  stand(-3.35,-1.05,42,['terminal','status']); stand(3.35,-1.05,-42,['contact','archive']);
  b.build(g); sheen.userData.aim(); return {group:g,screens:S,sheen}
}
/* Brushed steel that really reflects the displays: the view ray is bounced off the desk and met with each screen */
function deskTop(S,tex){const ids=['identity','career','analytics','skills'],m=new THREE.MeshPhysicalMaterial({color:0x8d9499,metalness:1,roughness:.62,roughnessMap:M.steel.roughnessMap,envMapIntensity:.9,clearcoat:.12,clearcoatRoughness:.35}),u={sC:{value:ids.map(()=>V(0,0,0))},sU:{value:ids.map(()=>V(1,0,0))},sV:{value:ids.map(()=>V(0,1,0))},sOn:{value:[0,0,0,0]},cOn:{value:0}};ids.forEach((k,i)=>u['s'+i]={value:tex[k]});
  m.userData.u=u;m.userData.ids=ids;m.userData.aim=()=>ids.forEach((k,i)=>{const o=S[k].mesh;o.updateWorldMatrix(true,false);o.getWorldPosition(u.sC.value[i]);u.sU.value[i].set(1,0,0).transformDirection(o.matrixWorld).multiplyScalar(S[k].w/2);u.sV.value[i].set(0,1,0).transformDirection(o.matrixWorld).multiplyScalar(S[k].h/2)});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;uniform vec3 sC[4],sU[4],sV[4];uniform float sOn[4],cOn;uniform sampler2D s0,s1,s2,s3;
vec3 hit(int i,sampler2D t,vec3 p,vec3 r){vec3 n=normalize(cross(sU[i],sV[i]));float q=dot(r,n);if(abs(q)<.02)return vec3(0.);float d=dot(sC[i]-p,n)/q;if(d<0.)return vec3(0.);vec3 h=p+r*d-sC[i];vec2 a=vec2(dot(h,sU[i])/dot(sU[i],sU[i]),dot(h,sV[i])/dot(sV[i],sV[i]));float b=.05+d*.16;vec2 e=1.-smoothstep(vec2(1.-b),vec2(1.+b),abs(a));if(e.x*e.y<=0.)return vec3(0.);return textureLod(t,clamp(a*.5+.5,.01,.99),2.2+d*3.4).rgb*e.x*e.y*sOn[i]*exp(-d*1.1);}`).replace('#include <opaque_fragment>',`
{vec3 vd=normalize(vW-cameraPosition),wn=normalize(inverseTransformDirection(normal,viewMatrix)+vec3(0.,0.,(roughnessFactor-.42)*.16)),r=reflect(vd,wn);vec3 a=vec3(0.);if(wn.y>.5){a+=hit(0,s0,vW,r)+hit(1,s1,vW,r)+hit(2,s2,vW,r)+hit(3,s3,vW,r);
vec3 c=vec3(0.,1.56,-.62)-vW;float l=length(c),g=pow(max(dot(r,c/l),0.),46.);a+=vec3(.3,1.,1.15)*g*.55*cOn;}outgoingLight+=a*(.85+.6*pow(1.-clamp(-vd.y,0.,1.),2.));}
#include <opaque_fragment>`)};return m}
const wood=new THREE.MeshStandardMaterial({color:0x4a2615,roughness:.42}),cup=new THREE.MeshPhysicalMaterial({color:0x151719,roughness:.25,clearcoat:.6});
const page=new THREE.MeshStandardMaterial({roughness:.95,side:THREE.DoubleSide,map:paint(256,340,(x,w,h)=>{x.fillStyle='#ddd6c4';x.fillRect(0,0,w,h);x.fillStyle='#4b473f';for(let r=0;r<2;r++)for(let i=0;i<34;i++){if(rand()<.12)continue;x.fillRect(20+r*114,26+i*8.6,60+rand()*40,2)}x.strokeStyle='#4b473f';x.lineWidth=1.4;x.fillStyle='#ddd6c4';x.fillRect(130,120,110,96);x.strokeRect(140,128,88,76);x.beginPath();x.arc(184,166,26,0,7);x.stroke();x.beginPath();x.arc(184,166,14,0,7);x.stroke()})});
function chair(b){const x=0,z=1.62;
  for(let i=0;i<5;i++){const a=i*72*D+.3;b.beam(M.chrome,[x,.13,z],[x+Math.sin(a)*.31,.085,z+Math.cos(a)*.31],.05,.03).cyl(M.rubber,.03,.03,.045,x+Math.sin(a)*.31,.03,z+Math.cos(a)*.31,0,a,90*D)}
  b.cyl(M.chrome,.026,.026,.3,x,.29,z).cyl(M.iron,.04,.045,.18,x,.22,z).box(M.iron,.28,.05,.3,x,.43,z,0,.02);
  const cushion=(w,h,d)=>new RoundedBoxGeometry(w,h,d,5,Math.min(w,h,d)*.42);
  b.add(M.leather,cushion(.56,.13,.54),x,.52,z-.02,.03);
  /* back in soft horizontal rolls, gently hugging */
  for(let i=0;i<5;i++){const y=.66+i*.118,k=i/4,w=.52-.05*k*k;for(const s of [-1,0,1])b.add(M.leather,cushion(w*.36,.122,.1-.012*k),x+s*w*.32,y,z+.255+k*.07-Math.abs(s)*.022,-.12,s*-.16)}
  b.add(M.iron,loft([[0,.2,.02,3],[.1,.25,.026,3],[.45,.24,.026,3],[.6,.2,.02,3],[.64,.1,.01,3]]),x,.6,z+.325,.115);
  for(const s of [-1,1]){b.tube(M.chrome,[[x+s*.26,.47,z+.12],[x+s*.34,.5,z+.08],[x+s*.345,.66,z+.06],[x+s*.34,.7,z+.02]],.014).add(M.leather,cushion(.07,.04,.3),x+s*.34,.715,z-.03)}}
