/* Six suits of armor in lit glass bays, one for each project. Every suit is an original design, sculpted for this site: half a body is stored and the other half mirrored. */
import {THREE,V,D,M,Batch,decal,glow,paint,rand,clamp} from './kit.js';
import {mark} from '../os/core.js';
/* Surroundings for the cars: long soft lamps in a dark hall */
export const strips=(r,gain=1,size=512)=>{const s=new THREE.Scene(),add=(c,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(gain),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.background=new THREE.Color(.012,.016,.018);add([15,18,19],.5,7,-3.2,0,2.2);add([15,18,19],.5,7,3.2,0,2.2);add([5,6,6.6],.3,6,-3,0,-2.4);add([5,6,6.6],.3,6,3,0,-2.4);add([4,4.6,5],3,.5,0,4,1.5);add([1.4,1.7,1.8],3,1.4,0,-3,2);add([.9,.7,.5],3,2,1,1.2,5);add([.16,.2,.22],7,3,0,0,-5);
  const p=new THREE.PMREMGenerator(r),t=p.fromScene(s,.015,.1,100,{size}).texture;p.dispose();return t};

/* What each suit is made of. Parts: main plate, second plate, soft undersuit, bare steel, light, dark glass, edge metal, rubber.
   f = [metal, roughness, worn edges, dirt], x = [cast surface, scratches, rust], face = a face plate in the second metal: half its width at the chin and at the eyes, and where it ends above them */
const C=(r,g,b)=>new THREE.Color(r,g,b),SOFT=C(.020,.021,.023),STEEL=C(.42,.43,.44),GLASS=C(.008,.011,.013),RUB=C(.016,.016,.017);
export const FINISH={
  narrateai:{c:[C(.300,.288,.272),C(.135,.116,.098),C(.034,.026,.019),C(.30,.29,.28),,GLASS,C(.33,.32,.31),RUB],a:[1,.40,1,1.35],b:[1,.47,1,1.4],x:[.42,1,.95]},
  dropagent:{c:[C(.235,.180,.108),C(.125,.125,.128),SOFT,C(.36,.36,.35),,GLASS,STEEL,RUB],a:[.55,.40,.85,1],b:[1,.34,1,1],x:[.2,1,.18]},
  retainiq:{c:[C(.420,.016,.010),C(.84,.50,.110),SOFT,STEEL,,GLASS,C(.84,.52,.14),RUB],a:[.88,.26,.50,.20],b:[1,.24,.40,.35],x:[.04,.5,0],face:[.040,.0690,1.802]},
  personax:{c:[C(.340,.010,.010),C(.82,.49,.115),SOFT,STEEL,,GLASS,STEEL,RUB],a:[.90,.22,.45,.18],b:[1,.25,.40,.35],x:[0,.45,0]},
  sovereign:{c:[C(.440,.020,.012),C(.86,.52,.125),SOFT,STEEL,,GLASS,C(.84,.52,.15),RUB],a:[.88,.25,.50,.20],b:[1,.24,.40,.35],x:[.03,.5,0],face:[.043,.0665,1.778]},
  veloxa:{c:[C(.390,.012,.012),C(.84,.51,.120),SOFT,STEEL,,GLASS,C(.80,.50,.15),RUB],a:[.90,.23,.45,.18],b:[1,.23,.40,.35],x:[0,.45,0]}};

/* speckle in space (for wear, dirt and cast iron) and a sheet of fine scratches */
function grain(){const n=48,d=new Uint8Array(n*n*n*4);for(let i=0;i<d.length;i++)d[i]=rand()*256;const t=new THREE.Data3DTexture(d,n,n,n);t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t}
function scuffs(){return paint(1024,1024,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';const run=(n,col,L,W,bend)=>{for(let i=0;i<n;i++){const a=rand()*7,l=L*(.3+rand()),px=rand()*w,py=rand()*h,k=(rand()-.5)*bend;x.strokeStyle=col(rand());x.lineWidth=W*(.5+rand());for(const ox of [-w,0,w])for(const oy of [-h,0,h]){const X=px+ox,Y=py+oy;if(X<-L*2||X>w+L*2||Y<-L*2||Y>h+L*2)continue;x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a+k)*l/2,Y+Math.sin(a+k)*l/2,X+Math.cos(a)*l,Y+Math.sin(a)*l);x.stroke()}}};
  run(2600,r=>`rgba(${60+r*150|0},0,0,1)`,90,.9,.5);run(150,r=>`rgba(0,${120+r*135|0},0,1)`,120,1.5,.25);/* wiping marks and stains */for(let i=0;i<90;i++){const px=rand()*w,py=rand()*h,r=30+rand()*130;for(const ox of [-w,0,w])for(const oy of [-h,0,h]){const g=x.createRadialGradient(px+ox,py+oy,0,px+ox,py+oy,r);g.addColorStop(0,`rgba(0,0,${50+rand()*60|0},1)`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(px+ox-r,py+oy-r,r*2,r*2)}}},{repeat:[1,1],srgb:false})}

/* which piece of the armor a point belongs to: boots, legs, chest with the arms, helmet */
const PIECE='int piece(vec3 p){return p.y>1.585?3:p.y<.40?0:p.y<.98&&!(p.x>.245&&p.y>.60)?1:2;}';
export function plate(fin,seed,shared){
  const m=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:1,roughness:.5,envMapIntensity:1}),base=[[0,.80,0,.5],[1,.34,.5,1],[0,.5,0,0],[0,.07,0,.25],[1,.30,.2,.9],[0,.68,0,.8]];for(const k in fin.f||{})base[k-2]=fin.f[k];if(fin.coat){m.clearcoat=fin.coat;m.clearcoatRoughness=.025}
  const u=m.userData.u={aC:{value:fin.c.map(c=>c||new THREE.Color(0,0,0))},aF:{value:[fin.a,fin.b,...base].map(q=>new THREE.Vector4(...q))},aX:{value:V(...fin.x)},aS:{value:seed},aOn:{value:1},aP:{value:0},aG:{value:[0,1].map(()=>new THREE.Vector4(0,-9,0,0))},aFl:{value:fin.flake||0},/* the suit-up: armor above this height is off unless its piece is fitted; which piece a loose half shows; what just closed; where the chamber above begins */aT:{value:9},aFit:{value:new THREE.Vector4(1,1,1,1)},aReg:{value:-1},aHit:{value:new THREE.Vector2(-1,0)},/* where the helmet looks: turn and tilt */aLk:{value:new THREE.Vector2(0,0)},aClip:{value:99},aFace:{value:V(...(fin.face||[0,0,0]))},gN:{value:shared.grain},gS:{value:shared.scuffs}};fin.c[4]||(u.aC.value[4]=new THREE.Color(0,0,0));
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aux;varying vec3 vP,vO;varying vec2 vA;flat varying float vM;varying float vY;uniform vec4 aFit;uniform float aT,aReg;uniform vec2 aLk;vec3 turned(vec3 v,vec3 p){float w=abs(p.x)<.2?smoothstep(1.55,1.605,p.y):0.;if(w<=0.)return v;float a=aLk.x*w*(determinant(mat3(modelMatrix))<0.?-1.:1.),b=aLk.y*w,c=cos(b),d=sin(b);v.yz=vec2(c*v.y-d*v.z,d*v.y+c*v.z);c=cos(a);d=sin(a);v.xz=vec2(c*v.x+d*v.z,c*v.z-d*v.x);return v;}'+PIECE).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=turned(objectNormal,position);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=turned(transformed-vec3(0.,1.60,-.015),position)+vec3(0.,1.60,-.015);vY=(modelMatrix*vec4(position,1.)).y;if(aReg<-.5&&position.y>aT&&aFit[piece(position)]<.5)transformed-=objectNormal*.016;vP=position;vO=normal;vM=mod(aux.x,8.);vA=vec2(floor(aux.x/8.)/31.,aux.y/63.);if(determinant(mat3(modelMatrix))<0.)vP.z+=7.31;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vP,vO;varying vec2 vA;flat varying float vM;varying float vY;uniform vec4 aFit;uniform vec2 aHit;uniform float aT,aReg,aClip;${PIECE}
uniform vec3 aC[8],aX;uniform vec4 aF[8];uniform vec3 aFace;uniform float aS,aOn,aP,aFl;uniform vec4 aG[2];uniform highp sampler3D gN;uniform sampler2D gS;float aR,aMe,aH,aO,aL,aCo;
vec3 lean(vec3 n,float h,float k){vec3 p=-vViewPosition,x=dFdx(p),y=dFdy(p),r1=cross(y,n),r2=cross(n,x);float e=dot(x,r1);vec3 g=sign(e)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(e)*n-k*g);}`)
    .replace('#include <color_fragment>',`{int k=int(vM+.5),pc=piece(vP);if(vY>aClip||aReg>-.5&&float(pc)!=aReg)discard;/* without its armor the body wears the undersuit */if(aReg<-.5&&vP.y>aT&&aFit[pc]<.5)k=2;/* the face plate, and the thin dark gap around it */float gap=0.;if(aFace.x>0.&&k==0&&vP.y>1.60){float fz=vP.z>5.?vP.z-7.31:vP.z,fx=abs(vP.x);if(fz>.004){float d=max(fx-mix(aFace.x,aFace.y,smoothstep(1.625,1.715,vP.y)),vP.y-aFace.z+fx*.34);if(d<0.)k=1;gap=1.-smoothstep(.0008,.0019,abs(d));}}bool nude=k==2&&aReg<-.5&&vP.y>aT&&aFit[pc]<.5;vec4 F=aF[k];vec3 col=nude?aC[2]*1.5+vec3(.030,.033,.037):aC[k],p=vP+aS;float plateLike=k<2||k==3||k==6?1.:0.;
      vec4 n1=texture(gN,p*.62),n2=texture(gN,p*2.3),n3=texture(gN,p*7.1);float big=n1.r*.6+n2.g*.4,mid=n2.r*.55+n3.g*.45,fine=n3.r;
      vec3 w=pow(abs(normalize(vO)),vec3(5.));w/=w.x+w.y+w.z;vec3 sc=texture2D(gS,p.zy*3.1).rgb*w.x+texture2D(gS,p.xz*3.1+.37).rgb*w.y+texture2D(gS,p.xy*3.1+.71).rgb*w.z;
      float ed=(vA.y-.5)/.55,ao=vA.x;aO=ao;aCo=k==0?1.:0.;aMe=F.x;aR=F.y;aH=0.;aL=0.;
      /* every plate came from its own sheet: small shifts in tone and polish. Car paint is even, with metal flakes in it */
      if(aFl>0.&&k==0){float fk=texture(gN,p*31.).g,sh=1.-smoothstep(.0004,.0016,length(fwidth(p)));col*=1.+aFl*sh*(smoothstep(.62,.80,fk)*1.6-.25);}
      else{col*=mix(.86,1.12,big);aR*=mix(.82,1.24,mid)*mix(.94,1.10,sc.b*2.);}
      if(plateLike>.5){
        float worn=smoothstep(.13,.36,ed+(mid-.5)*.50+(fine-.5)*.22)*F.z,deep=smoothstep(.25,.8,sc.g)*aX.y*smoothstep(.35,.62,big+.1)*.9,hair=sc.r*aX.y;
        float chip=k==0&&F.x<.6?smoothstep(.76,.80,mid*.50+fine*.20+sat3(ed)*.95)*step(.05,F.z):0.;
        float bare=clamp(max(max(worn,deep*.75),chip),0.,1.);vec3 under=k==6?col*1.15:F.x>.6?col*.35+vec3(.30,.30,.295):vec3(.36,.355,.345);
        col=mix(col,under,bare);aMe=mix(aMe,1.,bare);aCo*=1.-bare;aR=mix(aR,.33+.12*fine,bare);aR+=hair*.16*(1.-bare);aH-=deep*.4+chip*.5;
        /* cast iron and hammered plate */
        aH+=aX.x*((n3.b-.5)*.9+(n2.b-.5)*1.3)*(1.-bare*.6);aR+=aX.x*.06;
        float rust=smoothstep(.56,.80,mid*.5+big*.4+(1.-ao)*.38)*aX.z*(1.-bare);col=mix(col,vec3(.115,.045,.018)*(.6+fine),rust);aMe*=1.-rust*.9;aR=mix(aR,.86,rust);
        float dirt=clamp(smoothstep(.62,.12,ao+(mid-.5)*.45)+smoothstep(-.05,-.40,ed+(fine-.5)*.2)*.8,0.,1.)*F.w;col*=1.-.72*dirt;aMe*=1.-.45*dirt;aR=mix(aR,.80,dirt*.75);aCo*=1.-.6*dirt;
        float dust=smoothstep(.55,1.,normalize(vO).y)*(.25+.5*big)*.22*F.w;col=mix(col,vec3(.20,.19,.175),dust);aMe*=1.-dust*.8;aR=mix(aR,.8,dust);
      }else if(k==2||k==7){vec2 q=k==2?vec2(p.x*1.+p.z*.9,p.y):vec2(p.z,p.y);float fw=max(fwidth(q.x),fwidth(q.y))*900.,see=1.-smoothstep(.5,2.2,fw);float a=sin((q.x+q.y)*900.),b=sin((q.x-q.y)*900.);float wv=(a*b*.5+.5);if(k==2){col*=mix(1.,.55+.9*wv,see);aH+=wv*.55*see;}col*=mix(.45,1.1,ao);col=mix(col,vec3(.10,.095,.085),smoothstep(.6,.9,mid)*.18*F.w);aR=clamp(aR+(mid-.5)*.2,0.,1.);}
      else if(k==4){aL=1.;aR=.4;}
      else{aR+=sc.b*.12+sc.r*.05;}
      col*=1.-.94*gap;aMe*=1.-.6*gap;aR=mix(aR,.85,gap);aH-=gap*.8;diffuseColor.rgb=col;aR=clamp(aR,.06,1.);}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=aR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=aMe;')
    .replace('#include <normal_fragment_maps>','normal=lean(normal,aH*.00062,1.);')
    .replace('#include <clearcoat_normal_fragment_begin>','#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=lean(clearcoatNormal,(texture(gN,vP*9.).r+texture(gN,vP*4.).g)*.0000085*(1.-smoothstep(.0006,.003,length(fwidth(vP)))),1.);\n#endif')
    .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=aCo;\n#endif')
    .replace('#include <emissivemap_fragment>',`{const vec3 cy=vec3(1.5,2.75,3.);totalEmissiveRadiance+=aL*cy*max(aOn*.12,woke(vP.xy)*1.3);if(aT<3.&&aReg<-.5){float q=vP.y-aT;totalEmissiveRadiance+=cy*.5*exp(-q*q*2600.)*step(-.05,aT);if(float(piece(vP))==aHit.x)totalEmissiveRadiance+=cy*aHit.y*(.02+.30*smoothstep(.10,.55,(vA.y-.5)/.55));}
if(aP>0.&&aL<.5){/* the plates around a light catch some of it */vec3 q=vP,no=normalize(vO);if(q.z>5.)q.z-=7.31;float s=0.;for(int i=0;i<2;i++){vec3 d=aG[i].xyz-q;float r=dot(d,d);s+=max(dot(no,d*inversesqrt(r+1e-5)),0.)*woke(aG[i].xy)*aG[i].w/(1.+r*190.*max(aG[i].w,1.));}
totalEmissiveRadiance+=(diffuseColor.rgb*.62+.010)*cy*s*mix(.3,1.,aO);}}`)
    .replace('#include <aomap_fragment>',`{float o=clamp(aO*1.12,0.,1.);o*=mix(.72,1.,o);float fall=mix(.50,1.08,smoothstep(.05,1.75,vP.y));reflectedLight.indirectSpecular*=fall;reflectedLight.indirectDiffuse*=fall*.7;reflectedLight.directDiffuse*=fall*.75;reflectedLight.indirectDiffuse*=o;float nv=saturate(dot(geometryNormal,geometryViewDir));reflectedLight.indirectSpecular*=clamp(pow(nv+o,exp2(-16.*roughnessFactor-1.))-1.+o,0.,1.)*mix(.35,1.,o);reflectedLight.directDiffuse*=mix(.25,1.,o);reflectedLight.directSpecular=min(reflectedLight.directSpecular*mix(.12,1.,o),vec3(.55));
#ifdef USE_CLEARCOAT
clearcoatSpecularDirect=min(clearcoatSpecularDirect,vec3(.8));clearcoatSpecularIndirect*=mix(.25,1.,o);
#endif
}`)
    .replace('float aR,aMe,aH,aO,aL,aCo;','float aR,aMe,aH,aO,aL,aCo;float sat3(float x){return clamp(x,0.,1.);}\n/* power starts at the chest and reaches the eyes and arms a moment later */float woke(vec2 q){return smoothstep(0.,.58,aP*1.5-min(length(q-vec2(0.,1.38)),.45)*2.);}');};
  m.customProgramCacheKey=()=>'armor4';return m}

/* numbers were stored as byte columns of differences. Put every point and triangle back together */
export function unpack(b,at=0){const h=new Float32Array(b.slice(at,at+24)),nv=h[0],nt=h[1],u=new Uint8Array(b,at+24),pos=new Float32Array(nv*3),nor=new Int16Array(nv*4),aux=new Uint8Array(nv*4),q=[0,0,0,0,0],un=z=>(z>>>1)^-(z&1);
  for(let i=0;i<nv;i++){for(let c=0;c<5;c++)q[c]=(q[c]+un(u[c*2*nv+i]|u[(c*2+1)*nv+i]<<8))&65535;for(let c=0;c<3;c++)pos[i*3+c]=h[2+c]+q[c]*h[5];let x=q[3]/511.5-1,y=q[4]/511.5-1,z=1-Math.abs(x)-Math.abs(y);if(z<0){const a=(1-Math.abs(y))*(x<0?-1:1),e=(1-Math.abs(x))*(y<0?-1:1);x=a;y=e}const l=32767/Math.hypot(x,y,z);nor[i*4]=x*l;nor[i*4+1]=y*l;nor[i*4+2]=z*l;aux[i*4]=u[10*nv+i];aux[i*4+1]=u[11*nv+i]}
  const o=12*nv,n=nt*3,ix=nv<65536?new Uint16Array(n):new Uint32Array(n);for(let i=0,w=0;i<n;i++){const d=u[o+i]|u[o+n+i]<<8|u[o+2*n+i]<<16;ix[i]=w-d;if(!d)w++}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,4,true));g.setAttribute('aux',new THREE.BufferAttribute(aux,4));g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(V(0,.95,0),1.15);g.boundingBox=new THREE.Box3(V(-.5,0,-.32),V(.5,1.95,.3));return {g,end:at+24+12*nv+3*n}}

export function suits(scene,renderer,list,{R=10.3,from=17,step=10.2,cz=-4.4}={}){
  const all=[],root=new THREE.Group(),shared={grain:grain(),scuffs:scuffs()};scene.add(root);
  /* the light lines of the bays have a glow of their own: thin, so the metal keeps its darks. For the reflections they count with their full strength */
  const line=new THREE.MeshBasicMaterial({color:C(1.12,1.22,1.26)}),side=new THREE.MeshBasicMaterial({color:C(.62,.80,.82)});
  const back=new THREE.MeshStandardMaterial({color:0x12161a,metalness:.5,roughness:.5,envMapIntensity:.5}),pane=new THREE.MeshPhysicalMaterial({color:0x9fd4de,roughness:.02,transparent:true,opacity:.03,envMapIntensity:.3,specularIntensity:.35,depthWrite:false});
  /* the glass mirrors its surroundings, but lamps leave no hard dots on it */
  pane.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.directSpecular*=0.;')};
  list.forEach((p,i)=>{const a=-(from+step*i)*D,g=new THREE.Group(),x=Math.sin(a)*R,z=cz-Math.cos(a)*R;g.position.set(x,0,z);g.rotation.y=-a;root.add(g);const w=1.78,q=new Batch();
    /* case: plinth, back slats, side posts with strip lights, header */
    q.box(M.iron,w,.16,1.15,0,.08,-.1,0,.01).box(back,w,2.75,.06,0,1.5,-.62);for(let k=0;k<5;k++)for(const s of [-1,1])q.box(back,.8,.5,.05,s*.42,.42+k*.52,-.575,0,.012);
    q.box(M.iron,w+.1,.34,1.2,0,2.76,-.08,0,.012).box(M.iron,w+.1,.5,.9,0,3.15,-.25,0,.01);
    for(const s of [-1,1]){q.box(M.iron,.1,2.6,1.1,s*(w/2+.02),1.4,-.1).box(line,.022,2.36,.03,s*(w/2-.05),1.36,.4).box(side,.012,2.3,.02,s*(w/2-.05),1.36,-.52);/* the rail of the robot arm */q.box(M.steelDark,.020,2.40,.054,s*.840,1.38,.22).box(M.iron,.007,2.40,.016,s*.828,1.38,.22)}
    q.box(line,w-.24,.010,.04,0,.17,.4).box(line,w-.24,.010,.04,0,2.58,.36).cyl(M.steelDark,.46,.5,.06,0,.19,-.1,0,0,0,48).cyl(M.cyan,.465,.465,.008,0,.205,-.1,0,0,0,64,true);
    q.build(g);const glass=new THREE.Mesh(new THREE.BoxGeometry(w-.14,2.42,.01).translate(0,1.38,.46),pane);g.add(glass);
    const mat=plate(FINISH[p.id],i*1.37,shared),man=new THREE.Group();man.position.set(0,.222,-.1);man.scale.setScalar(p.id==='narrateai'?1.24:1.16);const half=[1,-1].map(s=>{const o=new THREE.Mesh(new THREE.BufferGeometry(),mat);o.scale.x=s;o.castShadow=o.receiveShadow=true;o.visible=false;man.add(o);return o});g.add(man);
    /* wash of light down the back wall and on the floor in front */
    const f1=decal(glow,0x9fdbe6,2.3,3,.03);f1.position.set(0,1.5,-.54);const f2=decal(glow,0xbfeaf2,2.6,2.1,.09);f2.rotation.x=-90*D;f2.position.set(0,.012,1.05);g.add(f1,f2);
    const t=paint(512,96,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#d9f4f8';c.font='600 52px "Saira Condensed","Arial Narrow",sans-serif';c.textAlign='center';c.textBaseline='middle';try{c.letterSpacing='6px'}catch{}c.fillText(mark(p.id),W/2,H/2)},{text:true}),sign=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.262),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));sign.position.set(0,2.76,.531);g.add(sign);
    all.push({id:p.id,group:g,glass,man,mats:{a:mat,b:mat},half,geo:[null,null],/* the glass slides up into the header. It is clear all over, so it can simply get shorter */lift(k){glass.scale.y=1-k*.999;glass.position.y=2.59*k;glass.visible=k<.995},use:-1,on:0,power:0,reach:4.6,halo:[],/* called: awake with the others. air: how far the glass is up. watch: the helmet follows the visitor */called:false,watch:false,air:0,look:[0,0]})});let awake=null;const eye=V(0,0,0),nk=V(0,1.60,-.015),hd=V(0,0,0),yx=new THREE.Euler(0,0,0,'YXZ');
  /* where the lights sit is read from the sculpture itself: the middle of the chest light and of the eyes. Each gets a small halo */
  const lamps=s=>{const p=s.geo[1].attributes.position,a=s.geo[1].attributes.aux,mid=(y0,y1)=>{let n=0,x=0,y=0,z=0;for(let i=0;i<p.count;i++)if((a.getX(i)&7)===4&&p.getZ(i)>.03&&p.getY(i)>y0&&p.getY(i)<y1&&p.getX(i)<.2){n++;x+=p.getX(i);y+=p.getY(i);z+=p.getZ(i)}return n?V(x/n,y/n,z/n):null},c=mid(1.2,1.58),e=mid(1.6,1.9),old=s.id==='narrateai';/* the first suit's lamp is weaker than the later ones */
    [[c,.40,old?.15:.22],[e,.17,old?.15:.24]].forEach(([q,size,gain],k)=>{if(!q)return;s.mats.a.userData.u.aG.value[k].set(q.x,q.y,q.z+.055,(k?.45:1)*(old?.42:1));for(const m of q.x<.03?[0]:[1,-1]){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0x8fe4f2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));o.scale.setScalar(size);o.renderOrder=6;o.visible=false;o.userData={at:V(q.x*m,q.y,q.z),late:Math.min(Math.hypot(q.x,q.y-1.38),.45)*2,gain:m?gain*.6:gain};s.man.add(o);s.halo.push(o)}})};
  const show=(s,k)=>{if(s.use===k||!s.geo[k])return;s.use=k;for(const o of s.half){o.geometry=s.geo[k];o.visible=true}};
  return {group:root,all,shared,
    light(i,v){const s=all[i];s.on=v;s.mats.a.envMapIntensity=.03+v*1.27;s.mats.a.userData.u.aOn.value=v},
    /* one suit is awake at a time: the one the visitor went to. null lets it sleep. It waits until the visitor stands in front of it, so the power up is seen */
    wake(id){const s=id?all.find(q=>q.id===id):null;if(s===awake)return false;const was=awake;awake=s;return !s&&was.power>0},get awake(){return awake?.id||null},far(p){return awake?Math.hypot(p.x-awake.group.position.x,p.z-awake.group.position.z)>5.2:false},
    tick(dt,cam,calm){let begun=null;for(const s of all){const up=(s===awake||s.called)&&!s.held;
      if(s.held)s.air=0;else if(s.called||s.air>0){s.air=clamp(s.air+(s.called?dt/1.3:-dt/1.1));const k=s.air*s.air*(3-2*s.air);s.lift(k)}
      if(s.watch||s.look[0]||s.look[1]){s.man.worldToLocal(eye.copy(cam));const w=s.watch&&!s.held&&s.power>.6,a=w?clamp(Math.atan2(eye.x,eye.z),-.98,.98):0,b=w?clamp(Math.atan2(1.70-eye.y,Math.hypot(eye.x,eye.z)),-.36,.36):0,q=calm?1:1-Math.exp(-dt*(w?4.2:3));s.look[0]+=(a-s.look[0])*q;s.look[1]+=(b-s.look[1])*q;if(!w&&Math.abs(s.look[0])+Math.abs(s.look[1])<.002)s.look[0]=s.look[1]=0;s.mats.a.userData.u.aLk.value.set(s.look[0],s.look[1]);yx.set(s.look[1],s.look[0],0)}
      if(!s.power){if(!up||!s.called&&Math.hypot(cam.x-s.group.position.x,cam.z-s.group.position.z)>s.reach)continue;begun=s.id}s.power=clamp(s.power+(up?dt/1.7:-dt/1.0));s.mats.a.userData.u.aP.value=s.power;s.man.worldToLocal(eye.copy(cam));
      for(const o of s.halo){const q=o.userData,at=s.look[0]&&q.at.y>1.585?hd.copy(q.at).sub(nk).applyEuler(yx).add(nk):q.at,d=o.position.copy(eye).sub(at),l=d.length()||1;d.divideScalar(l);const k=clamp((s.power*1.5-q.late)/.58),f=Math.pow(clamp(d.z*1.05),3);d.multiplyScalar(Math.min(.12,l*.2)).add(at);o.material.opacity=k*k*(3-2*k)*f*q.gain;o.visible=o.material.opacity>.002}}return begun},
    /* all six at once: who is called wakes up wherever the visitor stands, and lifts its glass. Then all of them look at the visitor */
    call(i,v){all[i].called=v;if(!v)all[i].watch=false},watch(v){for(const s of all)s.watch=v&&s.called},get called(){return all.some(s=>s.called)},
    /* the quick version of all six comes in one file */
    quick(b){let at=0;for(const s of all){const n=new DataView(b).getUint32(at,true);s.geo[1]=unpack(b.slice(at+4,at+4+n)).g;show(s,1);lamps(s);at+=4+n}},
    fine(id,b){const s=all.find(q=>q.id===id);s.geo[0]=unpack(b).g},
    /* one forearm with its hand, taken from a suit and set upright: the wrist up, the open elbow in the stand. Called again when the full sculpture has arrived */
    glove(id,env,old){const s=all.find(q=>q.id===id),src=s.geo[0]||s.geo[1],p=src.attributes.position,ix=src.index.array,I=[],low=V(0,0,0),top=V(0,0,0);let nl=0,nt=0;const ok=i=>p.getX(i)>.252&&p.getY(i)<1.205&&p.getY(i)>.66;for(let t=0;t<ix.length;t+=3)if(ok(ix[t])&&ok(ix[t+1])&&ok(ix[t+2])){I.push(ix[t],ix[t+1],ix[t+2]);const y=p.getY(ix[t]);if(y>1.15){top.x+=p.getX(ix[t]);top.y+=y;top.z+=p.getZ(ix[t]);nt++}else if(y>.90&&y<.95){low.x+=p.getX(ix[t]);low.y+=y;low.z+=p.getZ(ix[t]);nl++}}
      const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.setIndex(I);const hold=old||new THREE.Group();let o=hold.children[0];if(o){o.geometry=g}else{const m=plate(FINISH[id],7.7,shared);m.envMap=env;m.envMapIntensity=1;o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;hold.add(o)}
      top.divideScalar(nt);low.divideScalar(nl);const turn=new THREE.Quaternion().setFromUnitVectors(low.sub(top).normalize(),V(0,1,0));o.quaternion.copy(turn);o.position.copy(top).applyQuaternion(turn).negate();return hold},
    /* close up the full sculpture is drawn, further away the quick one */
    near(cam,r){for(const s of all){const d=Math.hypot(cam.position.x-s.group.position.x,cam.position.z-s.group.position.z);show(s,s.geo[0]&&d<(s.use===0?r+.4:r)?0:1)}},
    /* photograph one bay from the inside and let that be what the metal reflects. The others are the same bay, turned */
    stand(t){for(const s of all)s.mats.a.envMap=t;back.envMap=pane.envMap=t},
    reflect(hide=[],size=512){const s=all[2],off=[...hide,...all.map(q=>q.man)].filter(o=>o.visible);off.forEach(o=>o.visible=false);const panes=[];root.traverse(o=>{if(o.isMesh&&o.material===pane&&o.visible){o.visible=false;panes.push(o)}});
      const soft=(c,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(s.group.localToWorld(V(0,1.35,0)));s.group.add(m);m.lookAt(s.group.localToWorld(V(0,1.35,0)));return m},cards=[soft([3.0,3.2,3.3],.55,2.6,-1.75,1.9,2.3),soft([1.5,1.42,1.32],.40,2.4,1.95,1.7,2.0),soft([.055,.06,.065],5,1.6,0,1.1,4.2),soft([4.2,4.6,4.8],1.3,.34,0,2.5,.1)],lc=line.color.clone(),sc=side.color.clone();line.color.setRGB(2.6,2.9,3);side.color.setRGB(1.9,2.5,2.45);
      const rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.12,40,rt);root.updateMatrixWorld(true);cc.position.copy(s.group.localToWorld(V(0,1.4,-.02)));scene.add(cc);cc.update(renderer,scene);scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer),env=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();
      line.color.copy(lc);side.color.copy(sc);cards.forEach(m=>{s.group.remove(m);m.geometry.dispose();m.material.dispose()});off.forEach(o=>o.visible=true);panes.forEach(o=>o.visible=true);
      for(const q of all){q.mats.a.envMap=env;q.mats.a.envMapRotation.set(0,q.group.rotation.y-s.group.rotation.y,0)}back.envMap=pane.envMap=env;return env}}}
