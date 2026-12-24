/* The six vehicles: how their files are read, what they are made of, and which parts move. Every model was sculpted for this site from measured photographs. */
import {THREE,V,D,paint,rand} from './kit.js';
const col=(r,g,b)=>new THREE.Color(r,g,b);
/* finishes, by number */
export const F={plain:0,flake:1,twill:2,forged:3,leather:4,brushed:5,rubber:6,head:7,tail:8,lens:9,mesh:10,cloth:11,side:12};

/* fine speckle in space, and a sheet of chopped carbon chips: red and green hold the direction of the fibres, blue how deep the chip lies */
let bits=null;
function textures(){if(bits)return bits;
  const n=48,d=new Uint8Array(n*n*n*4);for(let i=0;i<d.length;i++)d[i]=rand()*256;const g=new THREE.Data3DTexture(d,n,n,n);g.format=THREE.RGBAFormat;g.type=THREE.UnsignedByteType;g.minFilter=THREE.LinearMipmapLinearFilter;g.magFilter=THREE.LinearFilter;g.wrapS=g.wrapT=g.wrapR=THREE.RepeatWrapping;g.generateMipmaps=true;g.unpackAlignment=1;g.needsUpdate=true;
  const chips=paint(1024,1024,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<7600;i++){const a=rand()*Math.PI,px=rand()*w,py=rand()*h,L=22+rand()*38,W=9+rand()*16,k=(rand()-.5)*.7,c=`rgb(${127.5+127.5*Math.cos(2*a)|0},${127.5+127.5*Math.sin(2*a)|0},${rand()*255|0})`;for(const ox of [-w,0,w])for(const oy of [-h,0,h]){const X=px+ox,Y=py+oy;if(X<-60||Y<-60||X>w+60||Y>h+60)continue;x.save();x.translate(X,Y);x.rotate(a);x.transform(1,0,k,1,0,0);x.fillStyle=c;x.fillRect(-L/2,-W/2,L,W);x.restore()}}},{repeat:[1,1],srgb:false});chips.anisotropy=8;
  return bits={grain:g,chips}}

/* slots: eight of {c:[r,g,b], m: metal, r: roughness, k: finish, z: lacquer} */
export function skin(slots,seed=0,{car,cut,...opt}={}){const T=textures(),m=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:1,roughness:.5,clearcoat:1,clearcoatRoughness:.022,envMapIntensity:1,...opt});
  const u=m.userData.u={aC:{value:slots.map(s=>col(...s.c))},aF:{value:slots.map(s=>new THREE.Vector4(s.m??0,s.r??.5,s.k??0,s.z??0))},lamp:{value:new THREE.Vector4(1,.35,0,0)},gN:{value:T.grain},gC:{value:T.chips},car:{value:car||new THREE.Matrix4()},cut:{value:cut||new THREE.Vector4(0,-9,1,0)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aux;uniform mat4 car;varying vec3 vP,vO,vE;varying float vC;flat varying float vM;varying float vA;').replace('#include <begin_vertex>',`#include <begin_vertex>
vP=position;vO=objectNormal;vM=mod(aux.x,8.);vA=floor(aux.x/8.)/31.;vE=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;vC=(car*modelMatrix*vec4(position,1.)).z;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP,vO,vE;varying float vC;flat varying float vM;varying float vA;uniform vec3 aC[8];uniform vec4 aF[8],lamp,cut;uniform highp sampler3D gN;uniform sampler2D gC;float aR,aMe,aH,aCo;vec3 aL;vec3 aFl;
vec3 lean(vec3 n,float h){vec3 p=-vViewPosition,x=dFdx(p),y=dFdy(p),r1=cross(y,n),r2=cross(n,x);float e=dot(x,r1);vec3 g=sign(e)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(e)*n-g);}
float calm(vec3 p){vec3 t=p*48.-.5,i=floor(t),f=t-i;f=f*f*(3.-2.*f);return textureLod(gN,(i+f+.5)/48.,0.).r;}
float hexa(vec2 q){vec2 a=vec2(1.,1.7320508),g=mod(q,a)-a*.5,h=mod(q-a*.5,a)-a*.5;vec2 e=dot(g,g)<dot(h,h)?g:h;e=abs(e);return .5-max(e.x,dot(e,a*.5));}`)
    .replace('#include <color_fragment>',`float cz=(vC-cut.y)*cut.z;if(cut.x>0.&&cz>0.)discard;{int i=int(vM+.5);vec4 f=aF[i];vec3 c=aC[i],p=vP;int k=int(f.z+.5);aMe=f.x;aR=f.y;aCo=f.w;aH=0.;aL=vec3(0.);aFl=vec3(0.);
      float px=length(fwidth(p));vec3 no=normalize(vO),w=abs(no);bool ax=w.x>w.y&&w.x>w.z,ay=!ax&&w.y>w.z;vec2 q=ax?p.zy:ay?p.zx:p.xy;vec3 U=ax?vec3(0,0,1):ay?vec3(0,0,1):vec3(1,0,0),Vv=ax?vec3(0,1,0):ay?vec3(1,0,0):vec3(0,1,0);
      if(k==1){/* metal flakes under the lacquer, deeper in colour where the body turns away */float s=1.-smoothstep(.0003,.0016,px);vec4 fk=texture(gN,p*27.);float nv=abs(dot(no,normalize(vE)));c*=mix(.62,1.10,smoothstep(.05,.95,nv));c*=1.+s*(smoothstep(.66,.86,fk.r)*1.1-.12);aFl=(fk.gba-.5)*s*.22;}
      else if(k==2){/* woven carbon */vec2 t=q/.0052;float a=floor(t.x),b=floor(t.y),o=mod(a+b,4.)<2.?1.:0.;vec2 g=fract(t)-.5;vec3 fb=o>.5?U:Vv,h=normalize(normalize(vE)+vec3(.15,.9,.2));float sn=sqrt(max(0.,1.-pow(dot(h,fb),2.)));float s=1.-smoothstep(.0012,.0045,px);float edge=o>.5?g.y:g.x;c=mix(c*1.1,c*(.35+2.6*pow(sn,14.))*(1.-.55*edge*edge*4.*.5),s);}
      else if(k==3){/* chopped carbon: each chip catches the light from its own side */vec3 a=texture2D(gC,q*2.05+.13*(ax?1.:ay?2.:3.)).rgb;vec2 dd=a.rg*2.-1.;float an=.5*atan(dd.y,dd.x);vec3 fb=U*cos(an)+Vv*sin(an),h=normalize(normalize(vE)+vec3(.1,.95,.25));float sn=sqrt(max(0.,1.-pow(dot(h,fb),2.)));float s=1.-smoothstep(.002,.012,px);c=mix(c*1.15,c*(.28+4.6*pow(sn,20.)*(.4+a.b)),s);aR=mix(aR,aR*(.8+.5*a.b),s);}
      else if(k==4){vec4 n1=texture(gN,p*5.6),n2=texture(gN,p*2.2);float s=1.-smoothstep(.0006,.003,px);aH=(n1.r*.7+n2.g*.5)*.00016*s;aR+=(n1.g-.5)*.10;c*=.9+.2*n2.b;}
      else if(k==5){float n=texture(gN,vec3(p.x*.4,p.y*9.,p.z*.4)).r;aR*=.8+.5*n;c*=.9+.2*n;}
      else if(k==6){float n=texture(gN,p*3.).r;aR+=(n-.5)*.12;c*=.85+.3*n;}
      else if(k==7){aL=c*lamp.x*2.6;c=mix(vec3(.55),c,.3)*.5;aMe=0.;}
      else if(k==8){aL=c*lamp.y*vec3(2.6,1.,1.);c*=.35;aMe=0.;}
      else if(k==9&&lamp.z>0.){/* a round bulb lamp behind ribbed glass */float d=length(vec2(p.x-lamp.z,p.y-lamp.w));aL=vec3(1.,.74,.44)*lamp.x*(.10+3.4*exp(-d*d/.0016))*step(d,.12);}
      else if(k==12){c*=.9;}
      else if(k==10){vec2 g=q/.026;float h=hexa(g),e=fwidth(h),wb=1.-smoothstep(.10-e,.10+e,h);float s=1.-smoothstep(.15,.5,e);wb=mix(.36,wb,s);c=mix(vec3(.0022),c,wb);aR=mix(.95,aR,wb);aCo*=wb;}
      else if(k==11){/* heavy cotton: it hangs in folds down the sides, pulls into shallow creases on top, and shows its weave from close by */
        vec2 g=q/.0016;float s=1.-smoothstep(.0004,.0016,px),n1=calm(p*.030),n2=calm(p*.075+.4),n3=calm(p*.17+.2),hang=1.-smoothstep(.30,.86,w.y),hc=p.z+p.x,low=1.-smoothstep(.25,.95,p.y);
        float f1=.5+.5*sin(hc*25.+n1*8.+p.y*1.1),f2=.5+.5*sin(hc*57.+n2*7.-p.y*2.),r1=1.-abs(sin(dot(p,vec3(3.1,0.,5.3))+n1*7.)),r2=1.-abs(sin(dot(p,vec3(-6.7,1.5,4.1))+n2*6.));
        float fold=hang*(f1*f1*.020*(.22+.78*low)*(.30+n2)+f2*f2*.0045*(.2+low))+(1.-hang)*(pow(r1,7.)*.0060*smoothstep(.35,.7,n2)+pow(r2,9.)*.0038*smoothstep(.40,.7,n3));aH+=fold+s*.00012*sin(g.x*6.283)*sin(g.y*6.283);
        c*=mix(1.,mix(.60,1.08,f1),hang*(.35+.65*low))*(.92+.14*n3)*(1.+s*.30*sin(g.x*6.283)*sin(g.y*6.283));c*=mix(1.,.76,smoothstep(.42,.12,p.y)*(.5+.5*n2));aR=.95;}
      diffuseColor.rgb=c*mix(.5,1.,vA);aR=clamp(aR,.05,1.);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=aR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=aMe;')
    .replace('#include <normal_fragment_maps>','if(aH!=0.)normal=lean(normal,aH);normal=normalize(normal+aFl);')
    .replace('#include <clearcoat_normal_fragment_begin>','vec3 clearcoatNormal=nonPerturbedNormal;')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=aCo;')
    .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=aL;
      if(cut.x>.75)totalEmissiveRadiance+=vec3(2.6,.12,.08)*smoothstep(-.016,0.,cz)+vec3(.5,.03,.02)*smoothstep(-.30,0.,cz)*.5;`)
    .replace('#include <aomap_fragment>',`{float o=clamp(vA*1.1,0.,1.);reflectedLight.indirectDiffuse*=o;float nv=saturate(dot(geometryNormal,geometryViewDir));reflectedLight.indirectSpecular*=clamp(pow(nv+o,exp2(-16.*roughnessFactor-1.))-1.+o,0.,1.)*mix(.3,1.,o);reflectedLight.directDiffuse*=mix(.25,1.,o);reflectedLight.directSpecular=min(reflectedLight.directSpecular*mix(.1,1.,o),vec3(.42));clearcoatSpecularDirect=min(clearcoatSpecularDirect*mix(.1,1.,o),vec3(.40));clearcoatSpecularIndirect*=mix(.22,1.,o);}`)};
  m.customProgramCacheKey=()=>'vehicle5';return m}

/* window glass: what it mirrors stays bright, the rest lets the cabin through */
export function pane(tint=.45,c=0x05070a,{car,cut}={}){const m=new THREE.MeshPhysicalMaterial({color:c,metalness:0,roughness:.03,transparent:true,opacity:tint,depthWrite:false,envMapIntensity:1}),u={car:{value:car||new THREE.Matrix4()},cut:{value:cut||new THREE.Vector4(0,-9,1,0)}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 car;varying float vC;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=(car*modelMatrix*vec4(position,1.)).z;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 cut;varying float vC;').replace('#include <color_fragment>','if(cut.x>0.&&(vC-cut.y)*cut.z>0.)discard;');s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 sp=reflectedLight.indirectSpecular+min(reflectedLight.directSpecular,vec3(1.));float a=clamp(max(max(sp.r,sp.g),sp.b),0.,1.);float A=opacity+(1.-opacity)*a;outgoingLight=(outgoingLight-sp)*opacity/A*1.+sp/A;diffuseColor.a=A;}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'pane3';return m}

/* numbers were stored as byte columns of differences. Put every point and triangle back together */
export function unpack(b,at=0){const h=new Float32Array(b.slice(at,at+24)),nv=h[0],nt=h[1],u=new Uint8Array(b,at+24),pos=new Float32Array(nv*3),nor=new Int16Array(nv*4),aux=new Uint8Array(nv*4),q=[0,0,0,0,0],un=z=>(z>>>1)^-(z&1);
  for(let i=0;i<nv;i++){for(let c=0;c<5;c++)q[c]=(q[c]+un(u[c*2*nv+i]|u[(c*2+1)*nv+i]<<8))&65535;for(let c=0;c<3;c++)pos[i*3+c]=h[2+c]+q[c]*h[5];let x=q[3]/4095-1,y=q[4]/4095-1,z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),e=(1-Math.abs(x))*(y<0?-1:1);x=a;y=e}const l=32767/Math.hypot(x,y,z);nor[i*4]=x*l;nor[i*4+1]=y*l;nor[i*4+2]=z*l;aux[i*4]=u[10*nv+i];aux[i*4+1]=u[11*nv+i]}
  const o=12*nv,n=nt*3,ix=nv<65536?new Uint16Array(n):new Uint32Array(n);for(let i=0,w=0;i<n;i++){const d=u[o+i]|u[o+n+i]<<8|u[o+2*n+i]<<16;ix[i]=w-d;if(!d)w++}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,4,true));g.setAttribute('aux',new THREE.BufferAttribute(aux,4));g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V(0,.6,0),4);g.boundingBox=new THREE.Box3(V(-1.2,0,-2.7),V(1.2,2.1,2.7));return {g,end:at+24+12*nv+3*n}}
/* the packed file: one block for each part, one after another */
export function parts(b){const out=[];let at=0;while(at+4<=b.byteLength){const n=new DataView(b).getUint32(at,true);if(!n)break;out.push(unpack(b.slice(at+4,at+4+n)).g);at+=4+n}return out}
/* pull the triangles of some finishes out into a piece of their own */
export function split(g,test){const ix=g.index.array,ax=g.attributes.aux.array,a=[],b=[];for(let i=0;i<ix.length;i+=3)(test(ax[ix[i]*4]&7)?a:b).push(ix[i],ix[i+1],ix[i+2]);const mk=l=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(l);q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;return q};return [mk(a),mk(b)]}
/* keep only the triangles whose middle passes the test, and hand back the others too */
export function sever(g,test){const ix=g.index.array,p=g.attributes.position.array,n=g.attributes.normal.array,a=[],b=[];for(let i=0;i<ix.length;i+=3){const q=[0,1,2].map(k=>ix[i+k]*3),m=[0,1,2].map(c=>(p[q[0]+c]+p[q[1]+c]+p[q[2]+c])/3);(test(...m,n[ix[i]*4]/32767)?a:b).push(ix[i],ix[i+1],ix[i+2])}const mk=l=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(l);q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;return q};return [mk(a),mk(b)]}
/* the drawing of light: every triangle as thin lines, brighter at the edge of the shape and where the scan passes */
export function wire({car,cut,free}={}){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{car:{value:car||new THREE.Matrix4()},cut:{value:cut||new THREE.Vector4(1,-9,1,0)},on:{value:1},t:{value:0},free:{value:free?1:0}},
  vertexShader:`uniform mat4 car;varying vec3 b,vN,vV;varying float vC;void main(){int k=gl_VertexID%3;b=vec3(k==0,k==1,k==2);vec4 w=modelMatrix*vec4(position,1.);vC=(car*w).z;vec4 q=viewMatrix*w;vV=q.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform vec4 cut;uniform float on,t,free;varying vec3 b,vN,vV;varying float vC;void main(){float z=(vC-cut.y)*cut.z;if(free<.5&&(cut.x<=0.||z<0.))discard;vec3 d=fwidth(b),a=smoothstep(vec3(0.),d*1.15,b);float e=1.-min(min(a.x,a.y),a.z);float dn=1./(1.+dot(d,vec3(1.))*2.2);float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.6);
    float near=exp(-abs(z)*(free>.5?9.:7.));vec3 c=mix(vec3(.50,.53,.56),vec3(1.25,.05,.05),near);float v=(e*dn*(free>.5?.10+.42*f:.045+.20*f)+f*.02)*(1.+near*1.1)*(gl_FrontFacing?1.:.45);gl_FragColor=vec4(c*v*on,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});return m}
