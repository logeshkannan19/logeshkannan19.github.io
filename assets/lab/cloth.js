/* The cloth over the Mustang. It slides back over the shape of the car, falls down behind the tail and stays there on the floor in a heap.
   Every point keeps its place in the cloth, measured along the car from the front edge. The slide only moves that place along: over the car, down, and into the folds of the heap. */
import {THREE} from './kit.js';
export const PULL=6.05;
const W=41,H=81,CODE=`
uniform float sl;uniform sampler2D hm;
float top(float x,float z){return texture2D(hm,vec2(clamp(x,-.80,.80)*.5+.5,(2.4-clamp(z,-2.16,2.14))/4.8)).r;}
float wv(vec2 q){return sin(q.x*5.3+sin(q.y*2.9)*1.4)*.5+sin(q.y*6.1+q.x*2.3+1.)*.3+sin(q.x*11.7-q.y*7.9)*.2;}
vec3 slide(vec3 p){float Hr=top(p.x,-2.16),tail=smoothstep(-2.06,-2.20,p.z),l=2.32-p.z+max(0.,Hr-p.y)*tail,r=mix(clamp(p.y/max(top(p.x,p.z),.2),0.,1.12),1.,tail),side=1.-r,go=smoothstep(0.,.3,sl),run=go*(1.-smoothstep(${(PULL-.5).toFixed(2)},${PULL.toFixed(2)},sl)),sx=sign(p.x),q=l+max(0.,sl-go*.20*p.x*p.x-side*.12*go);vec3 o;
  if(q<4.52){float z=2.32-q;o=vec3(p.x+sx*go*(.022+.030*run*side*(1.+sin(q*4.-sl*5.))),r*top(p.x,z)+run*(.022+.020*sin(q*5.2-sl*6.+p.x*2.2)+.045*exp(-max(l-.1,0.)*4.)),z);}
  else{float f=q-4.52,u=min(f/.95,1.),g=max(0.,f-.95),rank=clamp(1.-g/max(sl-.05,.05),0.,1.),n1=wv(vec2(p.x*1.1,l*1.3+side)),n2=wv(vec2(l*.9+3.,p.x*1.7+side*2.)),n3=wv(vec2(p.x*3.1+l*1.9,l*3.7-side*3.));
    float hz=-2.80-.33*sin(g*2.6+p.x*.9+.5*n2)+.05*n3,hx=p.x*.84-sx*side*.34+.06*n1,d=max(.05,(1.-hx*hx/.92)*(1.-pow((hz+2.80)/.62,2.))),hy=.012+.40*smoothstep(.1,4.4,sl)*d*(.10+.90*rank)*(.78+.30*n2+.16*n3)*(.6+.4*r);
    o=vec3(mix(p.x,hx,u*u),mix(r*Hr,hy,u)+run*(1.-u)*.02,mix(-2.20-.25*smoothstep(0.,.28,u),hz,u*u));}
  return mix(p,o,smoothstep(0.,.22,sl));}`;

/* gives a material the slide. The finish keeps reading the cloth as it was sewn, so weave and creases travel with it */
export function cloth(m){const u=m.userData.cloth={sl:{value:0},hm:{value:null}},was=m.onBeforeCompile;m.side=THREE.DoubleSide;
  m.onBeforeCompile=(s,r)=>{was.call(m,s,r);Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+CODE).replace('vO=objectNormal;','vO=normal;')
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
vec3 cl=position;if(sl>0.){vec3 a=normalize(cross(objectNormal,abs(objectNormal.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),b=cross(objectNormal,a);cl=slide(position);vec3 n=cross(slide(position+a*.014)-cl,slide(position+b*.014)-cl);float k=length(n);objectNormal=k>1e-7?n/k:vec3(0.,1.,0.);}`)
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=cl;')};
  m.customProgramCacheKey=()=>'cloth1';
  const blank=new THREE.DataTexture(new Float32Array(4),1,1,THREE.RGBAFormat,THREE.FloatType);blank.needsUpdate=true;u.hm.value=blank;
  /* the cover was sculpted as a solid body. Only its skin is cloth: whatever lies well inside, seen from above, from the sides and from both ends, goes away */
  const shell=geo=>{const p=geo.attributes.position,ix=geo.index,n=ix.count/3,c=new Float32Array(n*3),N=64,at=(v,a,b)=>Math.min(N-1,Math.max(0,Math.floor((v-a)/(b-a)*N))),X=v=>at(v,-1,1),Y=v=>at(v,.1,1.4),Z=v=>at(v,-2.4,2.4),up=new Float32Array(N*N),out=new Float32Array(N*N),fore=new Float32Array(N*N).fill(-9),aft=new Float32Array(N*N).fill(9),mark=(x,y,z)=>{const i=X(x),j=Y(y),k=Z(z),a=Math.abs(x);up[i*N+k]=Math.max(up[i*N+k],y);out[j*N+k]=Math.max(out[j*N+k],a);fore[i*N+j]=Math.max(fore[i*N+j],z);aft[i*N+j]=Math.min(aft[i*N+j],z)};
    for(let i=0;i<p.count;i++)mark(p.getX(i),p.getY(i),p.getZ(i));for(let i=0;i<n;i++){for(let k=0;k<3;k++){const v=ix.getX(i*3+k);c[i*3]+=p.getX(v)/3;c[i*3+1]+=p.getY(v)/3;c[i*3+2]+=p.getZ(v)/3}mark(c[i*3],c[i*3+1],c[i*3+2])}
    const keep=[];for(let i=0;i<n;i++){const x=c[i*3],y=c[i*3+1],z=c[i*3+2],a=X(x),b=Y(y),k=Z(z);if(y<up[a*N+k]-.055&&Math.abs(x)<out[b*N+k]-.055&&z<fore[a*N+b]-.055&&z>aft[a*N+b]+.055)continue;keep.push(ix.getX(i*3),ix.getX(i*3+1),ix.getX(i*3+2))}geo.setIndex(keep)};
  return {u,shell,/* how high the cloth lies over every spot of the car */
    measure(geo){const p=geo.attributes.position,ix=geo.index,h=new Float32Array(W*H),put=(x,y,z)=>{const i=Math.round((x*.5+.5)*(W-1)),j=Math.round((2.4-z)/4.8*(H-1));if(y>.5&&i>=0&&j>=0&&i<W&&j<H&&y>h[j*W+i])h[j*W+i]=y},P=[0,0,0].map(()=>new THREE.Vector3());
      for(let i=0;i<ix.count;i+=3){for(let k=0;k<3;k++)P[k].fromBufferAttribute(p,ix.getX(i+k));for(let a=0;a<=8;a++)for(let b=0;a+b<=8;b++){const s=a/8,t=b/8,r=1-s-t;put(P[0].x*s+P[1].x*t+P[2].x*r,P[0].y*s+P[1].y*t+P[2].y*r,P[0].z*s+P[1].z*t+P[2].z*r)}}
      /* fill what stayed empty from its neighbours, then smooth */
      for(let n=0;n<14;n++){const c=h.slice();for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!c[j*W+i]){let s=0,k=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<W&&y<H&&c[y*W+x]){s+=c[y*W+x];k++}}if(k)h[j*W+i]=s/k}}
      const d=new Uint16Array(W*H*4);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0,k=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const x=i+a,y=j+b;if(x>=0&&y>=0&&x<W&&y<H){const w=(2-Math.abs(a))*(2-Math.abs(b));s+=h[y*W+x]*w;k+=w}}d[(j*W+i)*4]=THREE.DataUtils.toHalfFloat(s/k);d[(j*W+i)*4+3]=THREE.DataUtils.toHalfFloat(1)}
      const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;u.hm.value=t}}}
/* how far the cloth has gone after a share of the time: a short tug, then the weight that already hangs behind the car pulls the rest */
export const pulled=k=>PULL*(k<=0?0:k>=1?1:k<.12?.02*(k/.12)**2:.02+.98*(x=>x*x*x*(x*(x*6-15)+10))(((k-.12)/.88)**.92));
