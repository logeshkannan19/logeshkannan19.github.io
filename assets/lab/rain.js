/* The storm outside. The shades of the slanted windows are lit from behind, so the water that runs down the glass is seen as moving shadow and light on them.
   Far away there is lightning: one slow, soft swell of cooler light, never a flash. */
import {clamp,rand} from './kit.js';
export function rain(m){
  const u={rT:{value:0},rB:{value:0},rN:{value:1}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nflat varying float vPane;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=floor(modelMatrix[3].z*.5+40.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
flat varying float vPane;uniform float rT,rB,rN;
float h1(float x){return fract(sin(x*127.13+3.7)*43758.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
/* drops that run: x how much drop, y where inside it from foot to top, z the wet track above it */
vec3 run(vec2 q,vec2 g,float t,float seed,float big){float c=floor(q.x/g.x),r=h1(c+seed),y=q.y/g.y+t*(.10+.24*r)+.16*sin(t*(.5+r*.9)+r*40.)+r*17.,row=floor(y),n=h2(vec2(c+seed,row)),f=fract(y);if(n<.42)return vec3(0.);
  float x=(fract(q.x/g.x)-.5-(n-.7)*.7)*g.x+.006*sin(q.y*19.+r*50.)+.003*sin(q.y*53.+n*30.),R=(.0085+.0085*fract(n*7.3))*big,dy=(f-.16)*g.y;vec2 d=vec2(x,dy/1.35);
  float w=fwidth(q.x)*.8,drop=1.-smoothstep(R-w-.002,R+w,length(d)),track=(1.-smoothstep(R*.35,R*.75+w,abs(x)))*step(.16,f)*smoothstep(.98,.30,f);return vec3(drop,clamp(dy/(R*1.35)*.5+.5,0.,1.),track);}
/* small beads that stay, grow and dry */
vec2 bead(vec2 q,float g,float t){vec2 c=floor(q/g);float n=h2(c);if(n<.45)return vec2(0.);float k=fract(n*13.+t*(.02+.03*fract(n*5.))),R=g*(.13+.20*fract(n*9.))*sin(k*3.1416);vec2 d=(fract(q/g)-.5-.42*(vec2(fract(n*31.),fract(n*57.))-.5))*g;float w=fwidth(q.x)*.8;return vec2(1.-smoothstep(R-w,R+w,length(d)),clamp(d.y/max(R,1e-4)*.5+.5,0.,1.));}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
{vec2 q=vMapUv*vec2(2.66,1.60)+vec2(vPane*3.17,vPane*1.7);float t=rT,px=length(fwidth(q)),see=1.-smoothstep(.010,.034,px);
/* sheets of rain sweep over the glass */
float sheet=.5+.5*sin(q.x*3.1+q.y*1.2+t*.9)*sin(q.x*1.3-t*.55+vPane);diffuseColor.rgb*=mix(.94,.70,sheet*rN);
/* water that runs in broad bands, seen from across the hall */
float wv=q.x*9.+.55*sin(q.y*2.1+t*1.1+vPane)+.25*sin(q.y*5.3+t*2.3);float bd=h1(floor(wv)+vPane*7.),fw=fract(wv);float flow=smoothstep(.0,.35,fw)*smoothstep(1.,.65,fw)*smoothstep(.35,.9,bd)*(.55+.45*sin(q.y*3.-t*-(1.6+bd*1.4)+bd*30.));diffuseColor.rgb*=1.-.34*flow*rN;diffuseColor.rgb*=1.+.20*rN*smoothstep(.65,.97,fw)*smoothstep(.35,.9,bd);
vec3 a=run(q,vec2(.105,.74),t,3.,1.),b=run(q+vec2(.37,.21),vec2(.062,.47),t*.8,91.,1.),L=run(q+vec2(.11,.5),vec2(.23,1.15),t*1.25,47.,2.1);vec2 e=bead(q,.034,t);
float tr=max(a.z,b.z*.8);diffuseColor.rgb*=1.-.36*tr*see;diffuseColor.rgb*=1.-.42*L.z;diffuseColor.rgb+=diffuseColor.rgb*.30*see*clamp(tr*(1.-tr)*4.,0.,1.)*.5;
/* a drop is a small lens: dark above, bright below */
diffuseColor.rgb*=mix(1.,mix(1.42,.34,smoothstep(.12,.95,a.y)),a.x*mix(.45,1.,see));diffuseColor.rgb*=mix(1.,mix(1.42,.26,smoothstep(.12,.95,L.y)),L.x);diffuseColor.rgb*=mix(1.,mix(1.36,.42,smoothstep(.12,.95,b.y)),b.x*mix(.3,1.,see));diffuseColor.rgb*=mix(1.,mix(1.24,.60,smoothstep(.1,.95,e.y)),e.x*see*.85);
diffuseColor.rgb+=vec3(.30,.38,.48)*rB*(.40+.60*vMapUv.y);}`)};
  m.customProgramCacheKey=()=>'rain2';m.needsUpdate=true;
  let next=9,start=-9,size=0;
  return {/* 0 to 1: how much light the far lightning gives right now */get glow(){return u.rB.value},
    /* now: seconds, storm: is called once when a swell begins */
    tick(t,still,storm){if(still){u.rT.value=4;u.rB.value=0;return}u.rT.value=t;if(t>next){start=t;size=.55+rand()*.45;next=t+16+rand()*18;storm?.(size)}
      /* it takes half a second to rise, flickers a little and fades over two seconds */const a=t-start,k=a<3.4?clamp(a/.5)**2*(3-2*clamp(a/.5))*Math.exp(-Math.max(0,a-.5)*1.5)*(1+.16*Math.sin(a*7)):0;u.rB.value=k*size}}}
