/* Headlamps on the floor: two lamps side by side with a dipped beam, worked out for every point they reach, so the concrete, the wet shine and the painted lines answer like they do to any other lamp. Two vehicles can be lit at once: one comes on while the other goes out. */
import {THREE,V} from './kit.js';
const P=[0,1,2,3].map(()=>V(0,0,0)),F=[V(0,0,1),V(0,0,1)],C=[0,1].map(()=>new THREE.Vector4(0,0,0,0)),B=new THREE.Vector4(0,0,0,0),uses=[null,null];
export const lit=s=>{Object.assign(s.uniforms,{bP:{value:P},bF:{value:F},bC:{value:C},bB:{value:B}});
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 bP[4],bF[2];uniform vec4 bC[2],bB;').replace('#include <lights_fragment_begin>',`#include <lights_fragment_begin>
{vec3 wp=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;IncidentLight hl;hl.visible=true;ReflectedLight hr=ReflectedLight(vec3(0.),vec3(0.),vec3(0.),vec3(0.));
for(int b=0;b<2;b++){if(bC[b].w<.002)continue;vec3 f=bF[b];for(int i=0;i<2;i++){vec3 d=wp-bP[b*2+i];float r2=dot(d,d);vec3 l=d*inversesqrt(r2);float z=dot(l.xz,f.xz);if(z<=0.)continue;
float a=atan(l.z*f.x-l.x*f.z,z),e=-asin(clamp(l.y,-1.,1.)),k=(e-.10)/.10;
/* the wide light close by, the bright middle further out, and a clean edge at lamp height */
float I=(62.*exp(-a*a*2.4)*smoothstep(1.05,.60,e)+420.*exp(-a*a*20.)*exp(-k*k))*smoothstep(.0,.03,e)+/* a little stray light above the edge, only walls see it */34.*exp(-a*a*2.6)*pow(smoothstep(-.44,-.02,e),1.6)*(1.-smoothstep(.0,.03,e));
/* the foot of the hologram table stands in the way */
vec2 m=bB.xy-bP[b*2+i].xz,n=normalize(d.xz);float t=dot(m,n);if(t>0.&&t<length(d.xz))I*=smoothstep(bB.z-.03,bB.z+.05,abs(m.x*n.y-m.y*n.x));
hl.color=bC[b].rgb*(bC[b].w*I/max(r2,.3));hl.direction=normalize((viewMatrix*vec4(-l,0.)).xyz);RE_Direct(hl,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,hr);}}
/* bright, but never so bright that the floor turns into a white patch */
vec3 q=hr.directDiffuse*1.5,z=hr.directSpecular*.55;reflectedLight.directDiffuse+=q/(1.+q*.9);reflectedLight.directSpecular+=z/(1.+z*2.2);}`)};
/* a finish that headlamps can light, for walls and doors in front of a car */
export const lampable=m=>{const q=m.clone(),old=m.onBeforeCompile,key=m.customProgramCacheKey();q.userData={...m.userData};q.onBeforeCompile=function(s,r){old.call(this,s,r);lit(s)};q.customProgramCacheKey=()=>key+'beam';return q};
export const block=(x,z,r)=>B.set(x,z,r,0);
/* a vehicle takes one of the two places. If both are busy the weaker one gives way */
export const take=(who,l,r,ahead,c)=>{let k=uses.indexOf(who);if(k<0)k=C[0].w<=C[1].w?0:1;uses[k]=who;P[k*2].copy(l);P[k*2+1].copy(r);F[k].copy(ahead);C[k].set(...c,0)};
export const level=(who,v,over)=>{const k=uses.indexOf(who);if(k<0)return;C[k].w=v;if(over)uses[k]=null};
