/* The suit in parts: a drawing of light above the hologram table. It rises, comes apart into twenty pieces, one for each skill, and turns with the visitor's hand.
   The pieces are cut from the same sculpture that stands in the gallery. */
import {THREE,V,clamp,mix,glow} from './kit.js';
/* where the arm parts from the body, by height */
const SEAM=[[.60,.235],[.85,.235],[.95,.212],[1.05,.168],[1.12,.160],[1.20,.184],[1.30,.196],[1.45,.190],[1.60,.178]],f=x=>x.toFixed(4);
export const seam=y=>{if(y<=SEAM[0][0])return SEAM[0][1];for(let i=1;i<SEAM.length;i++)if(y<SEAM[i][0]){const [a,p]=SEAM[i-1],[b,q]=SEAM[i];return p+(q-p)*(y-a)/(b-a)}return SEAM.at(-1)[1]};
/* pieces 0 to 5 lie in the middle: face, helmet, chest, back, waist, hips. The rest come in pairs: shoulder, upper arm, forearm, hand, thigh, shin, boot */
const region=(x,y,z)=>y>1.585&&x<.2?z>.012?0:1:x>seam(y)&&y>.66?y>1.335?6:y>1.165?8:y>.925?10:12:y>1.205?z>0?2:3:y>1?4:y>.86?5:y>.515?14:y>.15?16:18;
const SAME=`float seam(float y){${SEAM.slice(1).map(([b,q],i)=>`if(y<${f(b)})return mix(${f(SEAM[i][1])},${f(q)},clamp((y-${f(SEAM[i][0])})/${f(b-SEAM[i][0])},0.,1.));`).join('')}return ${f(SEAM.at(-1)[1])};}
float region(vec3 p){float x=abs(p.x),y=p.y;return y>1.585&&x<.2?(p.z>.012?0.:1.):x>seam(y)&&y>.66?(y>1.335?6.:y>1.165?8.:y>.925?10.:12.):y>1.205?(p.z>0.?2.:3.):y>1.?4.:y>.86?5.:y>.515?14.:y>.15?16.:18.;}`;
const AWAY=[[0,.25,.24],[0,.29,-.05],[0,.09,.25],[0,.09,-.25],[0,0,0],[0,-.09,0],,,,,,],SIDE={6:[.15,.15,0],8:[.20,.05,0],10:[.24,-.07,.02],12:[.27,-.20,.05],14:[.07,-.18,0],16:[.10,-.29,0],18:[.11,-.40,.05]};for(const k in SIDE)for(const s of [0,1])AWAY[+k+s]=[SIDE[k][0]*(s?-1:1),SIDE[k][1],SIDE[k][2]];
/* cut the half sculpture into pieces and add its mirror image. A triangle on a border goes to both pieces, the shader trims it */
const split=g=>{/* suits with a gold rim store the distance to an edge instead of how sharp it is */const E=g.userData.trim?a=>32+Math.round(26*Math.max(0,1-(a&63)*.0005/.0035)):a=>a;const P=g.attributes.position.array,N=g.attributes.normal.array,A=g.attributes.aux.array,ix=g.index.array,seen=new Map(),src=[],I=[],vid=(v,q)=>{const k=v*20+q;let i=seen.get(k);if(i===undefined){seen.set(k,i=src.length/2);src.push(v,q)}return i},own=v=>region(P[v*3],P[v*3+1],P[v*3+2]);
  for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];for(const q of new Set([own(a),own(b),own(c)]))I.push(vid(a,q),vid(b,q),vid(c,q))}
  const n=src.length/2,p=new Float32Array(n*6),m=new Int16Array(n*8),x=new Uint8Array(n*8),J=new Uint32Array(I.length*2),box=Array.from({length:20},()=>new THREE.Box3()),e=V();
  for(let s=0;s<2;s++)for(let i=0;i<n;i++){const v=src[i*2],h=src[i*2+1],q=h+(s&&h>5?1:0),o=s*n+i,k=s?-1:1;p[o*3]=P[v*3]*k;p[o*3+1]=P[v*3+1];p[o*3+2]=P[v*3+2];m[o*4]=N[v*4]*k;m[o*4+1]=N[v*4+1];m[o*4+2]=N[v*4+2];x[o*4]=A[v*4];x[o*4+1]=E(A[v*4+1]);x[o*4+2]=q;if(own(v)===h)box[q].expandByPoint(e.set(p[o*3],p[o*3+1],p[o*3+2]))}
  J.set(I);for(let i=0;i<I.length;i+=3){J[I.length+i]=I[i]+n;J[I.length+i+1]=I[i+2]+n;J[I.length+i+2]=I[i+1]+n}
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(p,3));out.setAttribute('normal',new THREE.BufferAttribute(m,4,true));out.setAttribute('aux',new THREE.BufferAttribute(x,4));out.setIndex(new THREE.BufferAttribute(J,1));return {geo:out,parts:box.map(b=>({c:b.getCenter(V()),r:Math.max(.055,b.getSize(e).length()*.36)}))}};
const soft=x=>x*x*x*(x*(x*6-15)+10);

/* parent: the table. source: gives the sculpture once it has arrived */
export function hologram(parent,source){
  const S=.74,u={t:{value:0},on:{value:1},rise:{value:-1},off:{value:AWAY.map(()=>V())},heat:{value:new Array(20).fill(0)}},spin=new THREE.Group();spin.scale.setScalar(S);spin.visible=false;parent.add(spin);
  const vs=`attribute vec4 aux;uniform vec3 off[20];uniform float heat[20];varying vec3 vO,vP,vN;varying float vE,vY,vH;flat varying float vM,vQ;void main(){int q=int(aux.z+.5);vO=position;vQ=q>5?floor(aux.z*.5+.01)*2.:aux.z;vH=heat[q];vM=mod(aux.x,8.);vE=abs(aux.y/63.-.5)/.55;vec4 w=modelMatrix*vec4(position+off[q],1.);vY=w.y;vec4 p=viewMatrix*w;vP=p.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
    trim=`if(vO.y>rise||abs(region(vO)-vQ)>.5)discard;`,head=`uniform float t,on,rise;varying vec3 vO,vP,vN;varying float vE,vY,vH;flat varying float vM,vQ;${SAME}`;
  /* first only the depth, so the front of every piece covers what lies behind it. Then the light */
  const base=new THREE.ShaderMaterial({transparent:true,colorWrite:false,side:THREE.DoubleSide,uniforms:u,vertexShader:vs,fragmentShader:head+`void main(){${trim}gl_FragColor=vec4(0.);}`}),
    skin=new THREE.ShaderMaterial({transparent:true,depthWrite:false,/* light on top of a slightly darkened room, so it reads in front of bright things too */blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,uniforms:u,vertexShader:vs,fragmentShader:head+`void main(){${trim}vec3 n=normalize(vN),v=-normalize(vP);if(dot(n,v)<0.)n=-n;float f=pow(1.-dot(n,v),2.2),e=smoothstep(.14,.46,vE),l=.5+.5*dot(n,vec3(-.32,.74,.59)),y=vY*430.,s=1.-smoothstep(.25,1.1,fwidth(y)),ln=1.-s*.22*(.5+.5*sin(y-t*2.4)),b=exp(-abs(vO.y-rise)*34.);
vec3 c=vec3(.10,.62,.76),q=c*(.07+.42*l*l*l*(vM>.5&&vM<1.5?.40:1.)+f*.62+e*.70+b*1.1);q=mix(q,(q*1.1+vec3(.16,.18,.185))*vec3(1.45,1.18,1.12),vH);if(vM>3.5&&vM<4.5)q=vec3(.50,1.04,1.14)*.8;gl_FragColor=vec4(q*ln*on,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
gl_FragColor.a=.62;}`});
  /* a soft shade behind the drawing */const shade=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0x000000,transparent:true,opacity:0,depthWrite:false}));shade.scale.set(3.4,3.9,1);shade.renderOrder=6;shade.visible=false;parent.add(shade);
  const blank=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['aux',4]])blank.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*n),n));
  const mesh=[base,skin].map((m,i)=>{const o=new THREE.Mesh(blank,m);o.renderOrder=7+i;o.frustumCulled=false;o.castShadow=false;spin.add(o);return o});
  let parts=null,k=0,yaw=.34,vel=0,held=false,touched=false,aim=null,hot=-1;const w=V(),up=V(),order=AWAY.map((a,i)=>clamp((1.85-(i<6?[1.75,1.7,1.4,1.4,1.1,.95][i]:{6:1.42,8:1.25,10:1.05,12:.85,14:.7,16:.35,18:.1}[i-i%2]))/1.85));
  const where=i=>spin.localToWorld(w.copy(parts[i].c).add(u.off.value[i]));
  return {group:spin,shade,get on(){return k>.62},get k(){return k},get gone(){return clamp(k/.30)},get out(){return clamp((k-.60)/.34)},get hot(){return hot},
    where,/* the middle of the drawing and how far it reaches to the sides, in metres */centre:()=>spin.getWorldPosition(V()).setY(1.86),reach:.72*S,
    set(v){u.on.value=v},point(i){hot=i},
    /* the visitor's hand */
    hold(v){held=v;if(v){touched=true;vel=0;aim=null}},turn(a,dt){yaw+=a;vel=mix(vel,a/Math.max(dt,.004),.45)},let(){held=false;vel=clamp(vel,-9,9)},
    /* bring one piece to the front, for visitors who use the keyboard */
    show(i){if(!parts)return;const c=parts[i].c,a=-Math.atan2(c.x+AWAY[i][0],c.z+AWAY[i][2]);touched=true;vel=0;aim=yaw+Math.atan2(Math.sin(a-yaw),Math.cos(a-yaw))},
    /* which piece lies under a point of the screen */
    at(x,y,project,cam,h){if(!parts||k<.8)return -1;let best=-1,m=1;up.setFromMatrixColumn(cam.matrixWorld,1);for(let i=0;i<20;i++){const c=where(i).clone(),a=project(c),b=project(c.addScaledVector(up,parts[i].r*S)),r=Math.max(13,Math.hypot(a.x-b.x,a.y-b.y)),d=Math.hypot(a.x-x,a.y-y)/r;if(d<m){m=d;best=i}}return best},
    tick(dt,t,want,still){if(!want&&!k)return;if(want&&!parts){const g=source();if(!g)return;const s=split(g);parts=s.parts;for(const o of mesh)o.geometry=s.geo;blank.dispose()}
      k=still?+want:clamp(k+(want?dt/3.3:-dt/1.15));spin.visible=k>.2;shade.visible=k>.05;shade.material.opacity=.78*soft(clamp(k/.5))*u.on.value;shade.position.set(0,1.80,-.55);if(!k){yaw=.34;vel=0;touched=false;aim=null;hot=-1;return}
      u.t.value=still?0:t;const r=clamp((k-.22)/.36),b=clamp((k-.56)/.44);u.rise.value=r>=1?9:mix(-.05,1.92,soft(r));
      for(let i=0;i<20;i++){const q=soft(clamp(b*1.6-order[i]*.6)),a=AWAY[i],o=u.off.value[i];o.set(a[0]*q,a[1]*q+(still?0:Math.sin(t*.7+i*1.7)*.006*q),a[2]*q);const h=u.heat.value;h[i]+=((i===hot?1:0)-h[i])*Math.min(1,dt*12)}
      if(!held){if(aim!=null){yaw+=(aim-yaw)*Math.min(1,dt*(still?60:5));if(Math.abs(aim-yaw)<.004)aim=null}else if(!still){yaw+=vel*dt;vel*=Math.exp(-dt*2.4)}}
      spin.rotation.y=yaw+(still||touched?0:Math.sin(t*.45)*.13);spin.position.y=.925+soft(b)*.33}}}
