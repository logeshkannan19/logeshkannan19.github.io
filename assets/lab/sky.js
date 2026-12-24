/* The sky outside, in clear weather. It follows the clock of the visitor: blue by day, a low sun in the morning and in the evening, stars and a moon at night.
   It is worked out for every point of the picture and only there while somebody is outside: at the start of the ride in, and on the way out. */
import {THREE,V,D,clamp} from './kit.js';
/* where the light comes from: low ahead of the way out */
export const SUN=V(Math.sin(99*D),.125,-Math.cos(99*D)).normalize();
const ease=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k)};
/* how much day, low sun and night an hour has. Together they are always one */
export const parts=h=>{const night=1-ease(5,6.6,h)+ease(19.2,20.8,h),day=ease(7,8.6,h)*(1-ease(16.4,18,h));return [day,Math.max(0,1-day-night),night]};
export function sky(scene){
  const hour=()=>{const d=new Date();return d.getHours()+d.getMinutes()/60},w=V(...parts(hour()));
  const m=new THREE.Mesh(new THREE.SphereGeometry(58,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{t:{value:0},up:{value:0},mist:{value:0},go:{value:0},by:{value:0},sun:{value:SUN},w:{value:w}},
    vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    /* below: the open sky with a few fair clouds. up: above a thin layer of them. mist: how deep inside it. w: day, low sun, night */
    fragmentShader:`uniform float t,up,mist,go,by;uniform vec3 sun,w;varying vec3 d;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float c(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=n(p)*w;p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;w*=.5;}return a;}
vec3 by3(vec3 a,vec3 b,vec3 e){return a*w.x+b*w.y+e*w.z;}
/* the high body of the day or of the night: a sun, or a moon with its dark seas */
vec3 high(vec3 q){vec3 a=normalize(vec3(sun.x,.62,sun.z)),b=normalize(vec3(sun.x*.8+sun.z*.35,.42,sun.z*.8-sun.x*.35));float s=max(dot(q,a),0.),m=max(dot(q,b),0.);vec3 o=w.x*(vec3(1.,.95,.84)*pow(s,2600.)*9.+vec3(.30,.27,.20)*pow(s,42.));
  if(w.z>.01){float r=acos(min(m,1.)),disc=1.-smoothstep(.030,.0315,r);vec3 u=normalize(cross(b,vec3(0,1,0))),v=cross(u,b);vec2 p=vec2(dot(q,u),dot(q,v));o+=w.z*(disc*vec3(.95,.97,1.)*(.72+.50*n(p*70.+4.)*n(p*38.+9.))*1.15+vec3(.10,.13,.20)*pow(m,220.)*.55);}return o;}
float stars(vec3 q){vec2 p=vec2(atan(q.x,q.z)*38.,asin(clamp(q.y,-1.,1.))*44.),i=floor(p),f=fract(p)-.5;float s=h(i+7.),a=length(f-.36*(vec2(h(i+1.),h(i+2.))-.5)*2.);return step(.905,s)*smoothstep(.11,.0,a)*(.25+2.2*fract(s*91.));}
vec3 dome(vec3 q){float y=max(q.y,0.),s=max(dot(q,sun),0.);vec3 zen=by3(vec3(.060,.175,.450),vec3(.040,.085,.215),vec3(.0045,.0085,.0200)),hor=by3(vec3(.440,.585,.720),mix(vec3(.235,.250,.330),vec3(.90,.42,.16),pow(s,2.6)),vec3(.020,.029,.048));
  vec3 o=mix(hor,zen,1.-pow(1.-min(y,1.),3.2));o+=w.y*(vec3(1.,.55,.22)*pow(s,14.)*.34+vec3(1.,.80,.50)*pow(s,900.)*7.);return o+high(q)+w.z*stars(q)*smoothstep(.02,.22,q.y);}
vec3 below(vec3 q){vec3 o=dome(q);float y=max(q.y,.03),s=max(dot(q,sun),0.);
  if(q.y>.0){vec2 p=q.xz/(y+.20)*mix(1.25,.34,by)+sun.xz*go*1.2+vec2(t*.012,t*.005);float k=c(p),e=c(p+sun.xz*.12+vec2(.03)),v=smoothstep(.53,.76,k)*smoothstep(.015,.20,q.y),l=clamp((k-e)*3.4+.55,0.,1.);
    vec3 b=mix(by3(vec3(.52,.58,.66),vec3(.150,.140,.200),vec3(.012,.016,.026)),by3(vec3(.98,.98,.97),mix(vec3(.50,.34,.32),vec3(1.05,.55,.27),s),vec3(.052,.064,.092)),l);o=mix(o,b,v*.82);}
  /* the ground far away, in haze. In the dark the lights of a town are seen on it */
  if(q.y<.03){vec2 g=q.xz/(max(-q.y,0.)+.02)*2.2,i=floor(g*3.),f=fract(g*3.)-.5;float s=h(i),b=smoothstep(.22,.0,length(f))*step(.86,s)*smoothstep(.0,-.05,q.y)*smoothstep(-.6,-.1,q.y),z=smoothstep(.0,-.30,q.y);vec3 land=by3(vec3(.115,.135,.105)*(.75+.5*c(g*.7)),vec3(.030,.032,.036),vec3(.0075,.0100,.0140)),far=by3(vec3(.40,.50,.58),vec3(.170,.150,.160),vec3(.016,.022,.034));o=mix(o,mix(far,land,z),smoothstep(.022,-.012,q.y))+vec3(1.,.62,.28)*b*(1.-w.x)*.8;}return o;}
vec3 above(vec3 q){float s=max(dot(q,sun),0.),y=q.y;vec3 hor=by3(vec3(.56,.68,.80),mix(vec3(.30,.36,.46),vec3(.80,.40,.17),pow(s,2.5)),vec3(.040,.054,.086)),o=dome(q);
  if(y>.02){float v=c(q.xz/(y+.12)*vec2(.55,1.7)+7.);o=mix(o,o*1.18+by3(vec3(.16),vec3(.16,.11,.08)*(.4+s),vec3(.010,.013,.020)),smoothstep(.54,.88,v)*.40*smoothstep(.02,.16,y));}
  /* the clouds from above: hills of light and shade towards the sun, lost in haze far away */
  if(y<.045){float z=1./(max(-y,0.)+.055);vec2 p=q.xz*z*.62+sun.xz*go;float k=c(p),e=c(p+sun.xz*.22),l=clamp((k-e)*4.6+.36,0.,1.25);vec3 b=mix(by3(vec3(.40,.49,.62),vec3(.060,.075,.130),vec3(.016,.022,.038)),by3(vec3(1.02,1.01,.99),vec3(.86,.50,.28),vec3(.150,.180,.245)),l)*(.50+.62*k);b+=w.y*vec3(.9,.42,.16)*pow(s,5.)*.20;float far=smoothstep(.30,.0,-y);b=mix(b,hor*.80,far*.62);o=mix(o,b,smoothstep(.030,-.010,y-(n(vec2(atan(q.x,q.z)*22.,go*.4))-.5)*.030));}return o;}
void main(){vec3 q=normalize(d);vec3 o=up<=0.?below(q):above(q);if(mist>0.){float v=c(q.xy*3.+q.zx*2.+vec2(go*1.7,-go*2.3));vec3 f=mix(by3(vec3(.62,.70,.78),vec3(.26,.24,.27),vec3(.028,.036,.054)),by3(vec3(.90,.92,.94),vec3(.50,.36,.27),vec3(.085,.105,.150)),up)*(.55+.8*v);o=mix(o,f,clamp(mist*(1.25-.5*v),0.,1.));}gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.004,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));m.frustumCulled=false;m.renderOrder=-5;m.visible=false;scene.add(m);
  const u=m.material.uniforms,api={mesh:m,u,w,/* the light the open sky gives to what stands outside, and how far somebody is out there */out:0,get light(){return api.out*(w.x*52+w.y*11+w.z*.6)},
    /* the light of the suit above the clouds: the sun, or the moon */lamp(c){c.setRGB(w.x*1+w.y*1+w.z*.55,w.x*.95+w.y*.70+w.z*.68,w.x*.86+w.y*.40+w.z*1);return w.x*28+w.y*26+w.z*9},
    /* the hour is read again every time somebody goes outside */set(h=hour()){w.set(...parts(h));return api}};
  return api}
