/* The way out. The visitor wears the suit, hovers above the landing spot, flies into the tunnel, leans into its bend, passes the rising shutter and climbs through the rain clouds into the light above them. There the contact page opens. */
import {THREE,V,D,clamp,mix,rand,decal,glow} from './kit.js';
import {road,GATE} from './room.js';
import {LAND} from './shop.js';
import {plate} from './suits.js';
import {seam} from './hologram.js';
const S0=-LAND.z,OUT=GATE+9.5,END=GATE+330,EYE=1.72,ease=k=>{k=clamp(k);return k*k*(3-2*k)};
/* the climb: metres up for every metre behind the shutter. Gentle at first, then steep, then level above the clouds */
const CLIMB=[1.62];for(let i=1;i<=400;i++)CLIMB.push(CLIMB[i-1]+1.35*ease((i-3)/16)*(1-.985*ease((i-118)/62)));
const rise=q=>{const x=clamp(q-GATE,0,399.9),i=Math.floor(x);return mix(CLIMB[i],CLIMB[i+1],x-i)},LOW=78,HIGH=172;

/* fine dust in the tunnel. It is drawn as long as it moves past the eye in a fiftieth of a second, so it only becomes a streak at speed */
function motes(){
  const n=520,p=new Float32Array(n*6),d=new Float32Array(n*6),e=new Float32Array(n*4);
  for(let i=0;i<n;i++){const s=S0+1.5+rand()*(GATE+1.5-S0),[x,z]=road(s),[a,b]=road(s+.1),l=Math.hypot(a-x,b-z),tx=(a-x)/l,tz=(b-z)/l,u=(rand()-.5)*4.6,y=.25+rand()*2.6,w=.25+rand()*.75;for(const k of [0,1]){const o=(i*2+k)*3;p.set([x-tz*u,y,z+tx*u],o);d.set([tx,0,tz],o);e.set([k,w],(i*2+k)*2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('d',new THREE.BufferAttribute(d,3));g.setAttribute('e',new THREE.BufferAttribute(e,2));
  const u={v:{value:0},at:{value:V()}},m=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'attribute vec3 d;attribute vec2 e;uniform float v;uniform vec3 at;varying float a;void main(){vec3 p=position+d*(e.x-.5)*(.012+v*.020);float r=distance(p,at);a=e.y*smoothstep(.35,1.1,r)*smoothstep(8.,2.,r)*smoothstep(.4,4.,v)*.24;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'varying float a;void main(){gl_FragColor=vec4(vec3(.80,.90,.96)*a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));
  m.frustumCulled=false;m.visible=false;return {mesh:m,u}}

/* the sky outside, worked out for every point of the picture and only there during the flight. Below: rain clouds in the evening. up: how far the visitor is above them, with the low sun ahead. mist: how deep inside them */
const SUN=V(Math.sin(99*D),.125,-Math.cos(99*D)).normalize();
function heaven(){
  const m=new THREE.Mesh(new THREE.SphereGeometry(58,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},up:{value:0},mist:{value:0},go:{value:0},by:{value:0},sun:{value:SUN}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,up,mist,go,by;uniform vec3 sun;varying vec3 d;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float c(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=n(p)*w;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;w*=.5;}return a;}
vec3 below(vec3 q){float y=max(q.y,.03);vec2 p=q.xz/(y+.22)*mix(1.5,.34,by)+sun.xz*go*1.2+vec2(t*.03,t*.012);float k=c(p),e=c(p+vec2(.10,.07)),low=pow(1.-clamp(q.y,0.,1.),3.);vec3 o=mix(vec3(.030,.044,.066),vec3(.125,.158,.205),smoothstep(.30,.78,k));o+=vec3(.10,.115,.135)*clamp((k-e)*3.2,0.,1.);o+=vec3(.120,.112,.108)*low;o*=mix(.78,1.05,by);
  /* the ground far away in the rain, with the lights of a town */
  if(q.y<.03){vec2 g=q.xz/(max(-q.y,0.)+.02)*2.2,i=floor(g*3.),f=fract(g*3.)-.5;float s=h(i),b=smoothstep(.22,.0,length(f))*step(.86,s)*smoothstep(.0,-.05,q.y)*smoothstep(-.6,-.1,q.y);o=mix(o*.62,vec3(.018,.022,.027),smoothstep(.03,-.05,q.y))+vec3(1.,.62,.28)*b*.8;}return o;}
vec3 above(vec3 q){float s=max(dot(q,sun),0.),y=q.y;vec3 zen=vec3(.045,.125,.31),hor=mix(vec3(.30,.36,.46),vec3(.80,.40,.17),pow(s,2.5)),o=mix(hor,zen,smoothstep(-.02,.50,y));o+=vec3(1.,.55,.22)*pow(s,14.)*.34+vec3(1.,.80,.50)*pow(s,900.)*7.;
  if(y>.02){float w=c(q.xz/(y+.12)*vec2(.55,1.7)+7.);o=mix(o,o*1.25+vec3(.16,.11,.08)*(.4+s),smoothstep(.52,.86,w)*.55*smoothstep(.02,.16,y));}
  /* the clouds from above: hills of light and shade towards the sun, lost in haze far away */
  if(y<.045){float z=1./(max(-y,0.)+.055);vec2 p=q.xz*z*.62+sun.xz*go;float k=c(p),e=c(p+sun.xz*.22),l=clamp((k-e)*4.6+.36,0.,1.25);vec3 b=mix(vec3(.060,.075,.130),vec3(.86,.50,.28),l)*(.50+.62*k);b+=vec3(.9,.42,.16)*pow(s,5.)*.20;float far=smoothstep(.30,.0,-y);b=mix(b,hor*.80,far*.62);o=mix(o,b,smoothstep(.030,-.010,y-(n(vec2(atan(q.x,q.z)*22.,go*.4))-.5)*.030));}return o;}
void main(){vec3 q=normalize(d);vec3 o=up<=0.?below(q):above(q);if(mist>0.){float w=c(q.xy*3.+q.zx*2.+vec2(go*1.7,-go*2.3));vec3 f=mix(vec3(.17,.20,.25),vec3(.50,.36,.27),up)*(.55+.8*w);o=mix(o,f,clamp(mist*(1.25-.5*w),0.,1.));}gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.004,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=-5;m.visible=false;return m}

/* the visitor's own arms in red and gold, cut from the sculpture of the suits: the arm and the hand, joined at the wrist, with a light in each palm */
const c3=(r,g,b)=>new THREE.Color(r,g,b),LACK={c:[c3(.400,.018,.012),c3(.62,.36,.100),c3(.020,.021,.023),c3(.42,.43,.44),,c3(.008,.011,.013),c3(.66,.40,.13),c3(.016,.016,.017)],a:[.88,.25,.45,.35],b:[1,.24,.35,.35],x:[0,.45,0]};
function limbs(shared,source){
  const root=new THREE.Group(),mat=plate(LACK,3.3,shared),K=1.12,EL=1.16,WR=.905,XA=.292,blank=new THREE.BufferGeometry();for(const [k,n] of [['position',3],['normal',3],['aux',4]])blank.setAttribute(k,new THREE.BufferAttribute(new Float32Array(3*n),n));
  mat.userData.u.aP.value=1;mat.userData.u.aClip.value=1e6;mat.envMapIntensity=1.9;
  const arm=[1,-1].map(s=>{const side=new THREE.Group(),el=new THREE.Group(),tw=new THREE.Group(),wr=new THREE.Group(),a=new THREE.Mesh(blank,mat),b=new THREE.Mesh(blank,mat),beam=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xbfeaff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    side.scale.x=s;el.rotation.order='YXZ';tw.scale.setScalar(K);tw.rotation.set(90*D,78*D,0);a.position.set(-XA,-EL,0);wr.position.set(.03,WR-EL,.065);b.position.set(-XA-.03,-WR,-.065);beam.position.set(-.022,-.078,.027);beam.scale.setScalar(.2);for(const o of [a,b])o.frustumCulled=false;wr.add(b,beam);tw.add(a,wr);el.add(tw);side.add(el);root.add(side);return {side,el,wr,a,b,beam}});
  root.visible=false;root.traverse(o=>{o.castShadow=false});let cut=null;
  const take=()=>{/* the fine sculpture if it is here already, otherwise the light one */const g=source();if(!g||cut===g)return;cut=g;const p=g.attributes.position,ix=g.index.array,I=[[],[]];for(let t=0;t<ix.length;t+=3){let y=0,ok=true;for(let k=0;k<3;k++){const v=ix[t+k],h=p.getY(v);y+=h/3;ok&&=p.getX(v)>(h>1.02?seam(h):.252)&&h<1.36&&h>.66}if(ok)I[y>WR?0:1].push(ix[t],ix[t+1],ix[t+2])}
    I.forEach((l,k)=>{const o=new THREE.BufferGeometry();for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(l);for(const q of arm){const m=q[k?'b':'a'];if(m.geometry!==blank&&q===arm[0])m.geometry.dispose();m.geometry=o}})};
  /* poses: where the elbow is, how the forearm points and how far the hand bends up */
  const P={hide:[.42,-.74,.20,-34,8,10],hover:[.300,-.245,-.235,4,12,30],fly:[.385,-.285,-.235,-3,3,-6],stop:[.265,-.235,-.270,20,9,64]},now=[...P.hide],vel=now.map(()=>0);
  return {root,mat,take,poses:P,set(n){now.splice(0,6,...P[n]);vel.fill(0)},
    tick(dt,t,name,v,power,roll,wide=1.6){const slim=clamp(1-(wide-.45)/.95);const to=P[name];for(let i=0;i<6;i++){/* a calm spring without overshoot */const w=name==='hide'?9:5.2,d=now[i]-to[i],e=Math.exp(-w*dt),q=(vel[i]+w*d)*dt;vel[i]=(vel[i]-w*q)*e;now[i]=to[i]+(d+q)*e}
      arm.forEach((q,i)=>{const s=i?-1:1,b=.0024+Math.min(.004,v*.00008);q.el.position.set(now[0]*(1-.46*slim)+Math.sin(t*1.3+i*2.1)*.004-s*roll*.10,now[1]+Math.sin(t*1.9+i*1.7)*.006+Math.sin(t*37+i)*b*.45+s*roll*.16-.045*slim,now[2]+.17*slim);q.el.rotation.set((now[3]+Math.sin(t*1.7+i)*.9)*D,now[4]*D,s*roll*.25);q.wr.rotation.z=(now[5]+Math.sin(t*2.3+i*1.9)*1.6)*D;q.beam.material.opacity=power*(.92+.08*Math.sin(t*29+i*2));q.beam.scale.setScalar(.12+.20*power)})}}}

/* lent: a small lamp of the hall that the visitor cannot see from inside the tunnel. It becomes the light of the suit. rain: the rain of the ride. suits: for the metal of the arms */
export function flight(scene,R,lent,rain,suits,source){
  const own={at:lent.position.clone(),c:lent.color.clone(),d:lent.distance},dust=motes(),sky=heaven(),LM=limbs(suits.shared,source),jet=decal(glow,0xbfeaff,3.4,3.4,0);jet.rotation.x=-90*D;jet.position.set(LAND.x,.03,LAND.z);jet.visible=false;scene.add(dust.mesh,sky,jet,LM.root);
  const a=V(),dir=V(),was=V(),aim=V(),U=sky.material.uniforms;let head=0,armed=false,on=false,done=null,time=0,s=S0,v=0,gate=0,roll=0,lit=0,high=EYE,up=0,force=0,seen=0;
  const back=()=>{lent.position.copy(own.at);lent.color.copy(own.c);lent.distance=own.d;lit=0},parts=[sky,dust.mesh,jet,rain.mesh,LM.root];
  /* a point of the way: along the drive, and up into the air behind the shutter */
  const at=(q,o)=>{const [x,z]=road(q);return o.set(x,rise(q),z)};
  const api={get on(){return on},get speed(){return v},get high(){return high},get roll(){return roll},/* how hard the suit pushes, from 0 to 1 */get push(){return force},/* above the clouds */get above(){return up},arms:LM,/* the eyes get used to the tunnel */get gain(){return on?1+.42*seen*(1-up):1},
    /* metres to the shutter, how far it is open, metres flown, and the direction in degrees from the start of the runway */get left(){return Math.max(0,GATE-s)},get open(){return gate},get way(){return s-S0},get heading(){return head},get ended(){return on&&!done},
    /* the point the helmet follows: the shutter, then the way out. map: the drive from above. spot: where the visitor is on it */get goal(){if(s<GATE-.4){at(GATE,aim);aim.y=1.7;return aim}return up?aim.copy(a).addScaledVector(SUN,40):at(s+16,aim)},get far(){return s<GATE-.4?GATE-s:9},map:Array.from({length:44},(_,i)=>road(S0+i*(OUT-S0)/43)),get spot(){return road(Math.min(s,OUT))},
    /* called while the helmet is still closed: everything that belongs to the way out is loaded before the eyes open */ready(){if(on||armed)return;armed=true;R.yard.visible=true;for(const o of parts)o.visible=true;sky.position.set(LAND.x,EYE,LAND.z);U.up.value=U.mist.value=0;LM.take();LM.set('hide');LM.tick(0,0,'hide',0,0,0)},get armed(){return armed},
    start(){if(on)return Promise.resolve(false);api.ready();on=true;time=v=gate=roll=up=force=seen=0;s=S0;R.shut.position.y=0;return new Promise(ok=>done=ok)},
    /* whole: the flight reached its end. The way outside stays until clear() is called, so nothing disappears in view */
    stop(whole=false){if(!done)return;const f=done;done=null;f(whole)},
    clear(){if(!on&&!armed)return;api.stop(false);on=armed=false;roll=up=0;back();R.yard.visible=false;for(const o of parts)o.visible=false;rain.u.on.value=0;R.shut.position.y=0},
    tick(dt,t,rig){if(!on)return false;time+=dt;const x=s-GATE;
      /* two pushes: into the tunnel and through its bend, then out and up. Above the clouds the suit slows down */
      const push=time-1.45,want=push<0?0:7.8*ease(push/1.35)+84*ease((x+2.5)/70)-50*ease((x-205)/110);v+=(want-v)*Math.min(1,dt*7);s+=v*dt;force+=((push<0?.12:x<-2.5?.38:x<150?1:x<205?.62:.24)-force)*Math.min(1,dt*3.2);seen=ease(time/1.6);gate+=(ease((time-1.2)/2.05)-gate)*Math.min(1,dt*12);R.shut.position.y=3.32*gate;
      const hov=ease(time/1.2),near=ease((s-S0)/3.4),sway=1-near;at(s,a);high=mix(mix(EYE,2.05,hov),a.y,near)+Math.sin(t*2.1)*.022*sway*hov+Math.sin(t*31)*.0016*Math.min(v,14)*.35;a.y=high;
      /* inside the clouds nothing can be seen for a moment, and behind them is another sky */
      const m=ease((high-LOW)/42)*(1-ease((high-HIGH+22)/46));up=high>(LOW+HIGH)/2+8?1:0;U.mist.value=m;U.up.value=up;U.go.value=Math.max(0,s-GATE)*.012;U.by.value=clamp((high-1.6)/(LOW+34));U.t.value=t;sky.position.copy(a);if(up&&R.yard.visible)R.yard.visible=false;
      /* the eyes look ahead along the drive, further ahead at speed. Above the clouds they come down to the horizon */const ahead=2.6+Math.min(v,40)*.32;at(s+ahead,dir);dir.y=mix(1.55,mix(rise(s+ahead),a.y+ahead*.02,ease((x-125)/60)),near);rig.pos.copy(a);rig.look.copy(dir);head=Math.atan2(dir.x-a.x,a.z-dir.z)*57.2958;
      /* leaning into the bend: as much as the turn at this speed asks for, and no more than a third of it */let to=0;if(x<0){const [x0,z0]=road(s),[x1,z1]=road(s+.8),[x2,z2]=road(s+1.6);let bend=Math.atan2(x2-x1,z2-z1)-Math.atan2(x1-x0,z1-z0);bend-=Math.round(bend/6.28318)*6.28318;to=clamp(bend/.8*v*.42,-.34,.34)}else if(up)to=.11*Math.sin((x-150)*.021);roll+=(to-roll)*Math.min(1,dt*4.5);
      rig.fov=mix(62,82,ease(v/14));rig.sx*=1-Math.min(1,dt*4);rig.sy*=1-Math.min(1,dt*4);
      dust.u.v.value=Math.min(v,20);dust.u.at.value.copy(a);jet.material.opacity=.42*ease(time/.7)*(1-ease((s-S0)/2.6));jet.scale.setScalar(.8+.5*hov);
      rain.u.t.value=t;rain.u.on.value=.9*ease((x+5)/4)*(1-ease((high-30)/50));rain.u.at.value.copy(a);rain.u.to.value.copy(was.copy(dir).sub(a).normalize());lit=ease((s-S0-1.5)/3)*(1-ease((high-6)/20))+up*ease((high-HIGH+20)/25);
      LM.tick(dt,t,time<.25?'hide':push<.25?'hover':x>212?'stop':'fly',v,ease(time/.9)*(push<.25?.62:x>212?.9:.35),roll,rig.wide);if(s>=END)api.stop(true);return gate<.999},
    /* the arms belong to the view, so they follow once the camera stands. The light of the suit moves with the visitor, and above the clouds it is the sun */
    glow(cam){if(!on&&!armed)return;LM.root.position.copy(cam.position);LM.root.quaternion.copy(cam.quaternion);LM.mat.envMapIntensity=mix(1.9,3.4,up);if(lit<=0)return;if(up){lent.position.copy(a).addScaledVector(SUN,2.6);lent.position.y+=1.1;lent.color.setRGB(1,.70,.40);lent.distance=9;lent.intensity=lit*26}else{lent.position.copy(a).addScaledVector(was,1.1);lent.position.y+=.35;lent.color.setRGB(.86,.94,1);lent.distance=11;lent.intensity=lit*4.6}}};
  return api}
