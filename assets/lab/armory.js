/* The rack with spare armor between the riding sets and MARK I: two gloves, a forearm, a shoulder plate, a face plate and a pair of boots.
   Nothing extra is loaded for it. Every part is cut out of the sculptures that stand in the gallery, and gets a metal edge where it was cut.
   The strip above is worked out inside the materials, like the one over the riding sets, so no real lamp is added to the hall. */
import {THREE,V,D,M,Batch,lamps,paint,clamp,glow} from './kit.js';
import {soft} from './cabinet.js';
import {plate,FINISH,unpack} from './suits.js';
import {seam} from './hologram.js';
const W=1.44,H=2.20,LY=2.36,LZ=.46,S=1.27,WARM=[1,.90,.78];

/* Take the triangles that belong to a part, trim them on straight planes [nx,ny,nz,d] and close each cut with a lip as thick as sheet metal */
function cut(src,own,planes=[],lip=.0045){
  const P=src.attributes.position.array,N=src.attributes.normal.array,A=src.attributes.aux.array,ix=src.index.array,to=new Int32Array(P.length/3).fill(-1),pos=[],nor=[],aux=[],I=[],rims=planes.map(()=>[]);
  const put=(x,y,z,a,b,c,m,e)=>{pos.push(x,y,z);nor.push(a,b,c,0);aux.push(m,e,0,0);return pos.length/3-1},old=i=>to[i]<0?to[i]=put(P[i*3],P[i*3+1],P[i*3+2],N[i*4],N[i*4+1],N[i*4+2],A[i*4],A[i*4+1]):to[i],
    far=(i,q)=>pos[i*3]*q[0]+pos[i*3+1]*q[1]+pos[i*3+2]*q[2]-q[3];
  const yes=new Int8Array(P.length/3),is=i=>yes[i]||(yes[i]=own(P[i*3],P[i*3+1],P[i*3+2],A[i*4]&7,A[i*4+1]>>6)?1:-1);
  for(let t=0;t<ix.length;t+=3){if(is(ix[t])<0||is(ix[t+1])<0||is(ix[t+2])<0)continue;let f=[old(ix[t]),old(ix[t+1]),old(ix[t+2])];
    for(let k=0;k<planes.length&&f.length;k++){const q=planes[k],d=f.map(i=>far(i,q));if(d.every(v=>v>=0))continue;if(d.every(v=>v<0)){f=[];break}
      const o=[],edge=[];for(let i=0;i<f.length;i++){const j=(i+1)%f.length,a=f[i],b=f[j];if(d[i]>=0)o.push(a);if(d[i]>=0!==d[j]>=0){const s=d[i]/(d[i]-d[j]),l=(p,w,n)=>p[a*w+n]+(p[b*w+n]-p[a*w+n])*s,c=d[i]>=0?a:b,e=put(l(pos,3,0),l(pos,3,1),l(pos,3,2),l(nor,4,0),l(nor,4,1),l(nor,4,2),aux[c*4],aux[c*4+1]);o.push(e);edge.push(e)}}
      if(edge.length===2)rims[k].push(edge);f=o}
    for(let i=2;i<f.length;i++)I.push(f[0],f[i-1],f[i])}
  /* the lip: a flat ring on the cut and a short wall going in */
  rims.forEach((R,k)=>{if(!R.length)return;const q=planes[k],c=[0,0,0];for(const [a,b] of R)for(const i of [a,b])for(let n=0;n<3;n++)c[n]+=pos[i*3+n]/(R.length*2);
    for(const [a,b] of R){const p=[a,b].map(i=>{const v=V(pos[i*3],pos[i*3+1],pos[i*3+2]),r=V(...c).sub(v),l=r.length()||1;return [v,v.clone().addScaledVector(r,Math.min(.6,lip/l)),r.divideScalar(l)]}),up=V(q[0],q[1],q[2]);
      const quad=(u,v,w,x,n)=>{const m=v.clone().sub(u).cross(w.clone().sub(u)).dot(n)<0?[u,w,v,x]:[u,v,w,x],i=m.map(o=>put(o.x,o.y,o.z,n.x*32767,n.y*32767,n.z*32767,3|31<<3,63));I.push(i[0],i[1],i[2],i[2],i[1],i[3])};
      quad(p[0][0],p[1][0],p[0][1],p[1][1],up.clone().negate());quad(p[0][1],p[1][1],p[0][1].clone().addScaledVector(up,.030),p[1][1].clone().addScaledVector(up,.030),p[0][2].clone().add(p[1][2]).normalize())}});
  /* pack: corners that were cut away are not kept */{const n=new Int32Array(pos.length/3).fill(-1);let w=0;for(let i=0;i<I.length;i++)if(n[I[i]]<0)n[I[i]]=w++;const pack=(a,k)=>{const o=new Array(w*k);for(let i=0;i<n.length;i++)if(n[i]>=0)for(let j=0;j<k;j++)o[n[i]*k+j]=a[i*k+j];a.length=0;for(const v of o)a.push(v)};pack(pos,3);pack(nor,4);pack(aux,4);for(let i=0;i<I.length;i++)I[i]=n[I[i]]}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(nor),4,true));g.setAttribute('aux',new THREE.BufferAttribute(new Uint8Array(aux),4));g.setIndex(I);g.computeBoundingBox();g.computeBoundingSphere();return g}

/* keep only the loose pieces that pass: what belongs together shares its corners */
function pieces(g,keep){const P=g.attributes.position,ix=g.index.array,k=new Map(),id=new Int32Array(P.count),f=i=>{while(id[i]!==i)i=id[i]=id[id[i]];return i},S=new Map(),v=V(0,0,0);
  for(let i=0;i<P.count;i++){const q=Math.round(P.getX(i)*2e4)+','+Math.round(P.getY(i)*2e4)+','+Math.round(P.getZ(i)*2e4);if(!k.has(q))k.set(q,i);id[i]=k.get(q)}
  for(let t=0;t<ix.length;t+=3){const a=f(ix[t]);id[f(ix[t+1])]=a;id[f(ix[t+2])]=a}
  for(const i of ix){const r=f(i);let b=S.get(r);if(!b)S.set(r,b=new THREE.Box3());b.expandByPoint(v.fromBufferAttribute(P,i))}
  const I=[],all=new THREE.Box3();for(let t=0;t<ix.length;t+=3){const b=S.get(f(ix[t]));if(keep(b.min,b.max)){I.push(ix[t],ix[t+1],ix[t+2]);all.union(b)}}
  if(I.length){g.setIndex(I);g.boundingBox=all;g.computeBoundingSphere()}return g}

/* what is cut from which suit. at: where it goes on the rack. turn: how it is held */
const arm=(x,y)=>y>.66&&x>seam(y);
export const PARTS=[
  {id:'glove_l',name:'Glove',from:'personax',at:[-.43,1.010,.200],shine:.62,far:.98,flip:1,size:[.24,.50,.24],lamp:true,cuff:.225,own:(x,y)=>arm(x,y)&&y<1.19},
  {id:'glove_r',name:'Glove',from:'personax',at:[.43,1.010,.200],shine:.62,far:.98,flip:-1,size:[.24,.50,.24],lamp:true,cuff:.225,own:(x,y)=>arm(x,y)&&y<1.19},
  {id:'forearm',name:'Forearm',from:'retainiq',at:[.43,1.665,.200],shine:.60,far:.90,flip:1,size:[.24,.32,.24],turn:-20,own:(x,y)=>arm(x,y)&&y>.90&&y<1.23,planes:[[0,1,0,.957],[0,-1,0,-1.172]]},
  {id:'shoulder',name:'Shoulder plate',from:'sovereign',at:[-.43,1.800,.185],shine:.62,far:.92,flip:1,size:[.28,.26,.26],turn:-62,own:(x,y)=>arm(x,y)&&y>1.33,planes:[],/* the dome and its gold rim, whole plates only */only:(lo,hi)=>lo.y>1.42&&hi.x>.27},
  {id:'face',name:'Face plate',from:'veloxa',at:[0,1.500,.190],shine:.27,far:.84,flip:0,size:[.22,.30,.20],turn:0,own:(x,y,z,k,o)=>y>1.585&&x<.2&&o===2,planes:[]},
  {id:'boots',name:'Boots',from:'veloxa',at:[0,.139,.215],shine:.50,far:1.45,flip:0,size:[.56,.64,.42],turn:0,own:(x,y)=>y<.56&&x<.30,planes:[[0,-1,0,-.446]]}];

/* how a part sits in its place: its own long axis upright. A glove stands on its cuff, fingers up, with the light in the palm to the front. pt is the point that comes to rest on the holder */
function pose(p,q){const P=q.attributes.position,N=q.attributes.normal,A=q.attributes.aux,b=q.boundingBox,c=b.getCenter(V()),r=new THREE.Quaternion(),lamp=V(0,0,0),face=V(0,0,0),low=V(0,0,0),top=V(0,0,0),v=V(0,0,0);let l=0,n0=0,n1=0;
  if(p.id==='boots'||p.id==='face'){c.x=0;if(p.id==='boots')c.y=b.min.y;return {r,c}}
  if(p.id==='shoulder')return {r:r.setFromAxisAngle(V(0,1,0),p.turn*D),c};
  const y0=b.min.y,y1=b.max.y;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if((A.getX(i)&7)===4){lamp.add(v);face.x+=N.getX(i);face.y+=N.getY(i);face.z+=N.getZ(i);l++}if(v.y>y1-.05){top.add(v);n1++}else if(p.lamp?v.y>.945&&v.y<.975:v.y<y0+.04){low.add(v);n0++}}
  low.divideScalar(n0);top.divideScalar(n1);if(p.lamp){lamp.divideScalar(l);const up=low.clone().sub(top).normalize(),z=face.addScaledVector(up,-face.dot(up)).normalize();r.setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(z),up,z)).invert();
    /* the axis runs through the wrist, the cut is square to it */c.copy(top).addScaledVector(up,lamp.clone().sub(top).dot(up)-p.cuff);return {r,c,up,lamp,palm:z}}
  r.setFromUnitVectors(top.clone().sub(low).normalize(),V(0,1,0)).premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),p.turn*D));/* down along the axis to the cut */const ax=top.sub(low).normalize();return {r,c:low.addScaledVector(ax,(y0-low.y)/ax.y)}}

export function armory(scene,{x,z,ry}){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);g.updateMatrixWorld(true);
  const at=[-.54,-.18,.18,.54].map(a=>[a,LY-.03,LZ]).concat([[-.6,1.0,1.7],[.6,1.0,1.7]]).map(p=>g.localToWorld(V(...p)).toArray()),LT=lamps(at,at.map(()=>[0,0,0])),/* polished armor throws the lamp back much more than the rack does, and the gold mask most of all */LP=lamps(at,at.map(()=>[0,0,0])),LG=lamps(at,at.map(()=>[0,0,0]));
  /* perforated steel: one hole every 25 millimetres */
  const holes=paint(256,256,(c,w)=>{c.fillStyle='#fff';c.fillRect(0,0,w,w);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const X=(i+.5)*w/8,Y=(j+.5)*w/8;c.fillStyle='#060606';c.beginPath();c.arc(X,Y,5.4,0,7);c.fill()}},{repeat:[1,1]}),bump=holes.clone();bump.colorSpace=THREE.NoColorSpace;bump.needsUpdate=true;
  const sheet=new THREE.MeshStandardMaterial({color:0x3a3e41,metalness:.85,roughness:.46,map:holes,bumpMap:bump,bumpScale:2.2});sheet.userData.world=3.125;
  const b=new Batch(),post=W/2;
  for(const s of [-1,1]){b.box(M.steelDark,.055,H,.055,s*post,H/2+.012,.055,0,.004).box(M.iron,.12,.012,.30,s*post,.006,.16,0,.003).box(M.steelDark,.040,.050,.24,s*post,.037,.17,0,.003);for(const y of [.55,1.35,2.10])b.cyl(M.steel,.0075,.0075,.006,s*post,y,.086,90*D,0,0,16)}
  b.box(M.steelDark,W,.055,.055,0,H-.018,.055,0,.004).box(M.steelDark,W,.045,.045,0,.80,.055,0,.004);
  for(const s of [-1,1])b.box(sheet,.690,1.312,.010,s*.3465,1.478,.044,0,.002);for(const s of [-1,1])for(const e of [.022,.668])for(const y of [.850,1.478,2.105])b.cyl(M.steel,.006,.006,.005,s*e,y,.051,90*D,0,0,14);
  /* the shelf for the boots */
  b.box(M.steelDark,W-.055,.018,.36,0,.130,.215,0,.003).box(M.steelDark,W-.055,.040,.006,0,.119,.395,0,.002);
  /* lamp */
  const glim=new THREE.MeshBasicMaterial();b.box(M.iron,W-.10,.022,.060,0,LY+.014,LZ,0,.004).box(M.iron,W-.10,.034,.004,0,LY+.004,LZ+.030);for(const s of [-1,1])b.box(glim,(W-.2)/2-.02,.005,.026,s*(W-.2)/4,LY+.0005,LZ-.002).bar(M.iron,[s*.56,H-.02,.055],[s*.56,LY+.014,LZ],.009,14);
  /* what holds the parts: a round foot on an arm for everything that stands, a padded peg for what hangs */
  for(const p of PARTS){const [X,Y,Z]=p.at;if(p.lamp||p.id==='forearm')b.cyl(M.steelDark,.060,.060,.007,X,Y-.0045,Z,0,0,0,36).cyl(M.steel,.0605,.0605,.0016,X,Y-.0088,Z,0,0,0,36).cyl(M.iron,.017,.022,.020,X,Y-.0190,Z,0,0,0,20).bar(M.steelDark,[X,Y-.022,Z],[X,Y-.022,.048],.0075,14).cyl(M.steelDark,.024,.024,.007,X,Y-.022,.052,90*D,0,0,24);
    else if(p.id!=='boots')for(const e of p.id==='face'?[-.042,.042]:[0])b.bar(M.steelDark,[X+e,Y,.048],[X+e,Y,Z-.035],.0075,14).cyl(M.steelDark,.022,.022,.007,X+e,Y,.052,90*D,0,0,24).cyl(M.rubber,.014,.014,.022,X+e,Y,Z-.028,90*D,0,0,16)}
  b.build(g,{cast:true,lamps:LT});
  const dark=soft();for(const e of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.26,.42).rotateX(-90*D),new THREE.MeshBasicMaterial({map:dark,transparent:true,opacity:.8,depthWrite:false}));p.position.set(e*.112*S,.1405,.225);p.renderOrder=1;g.add(p)}
  /* one group for every part. The armor itself comes with fill() */
  const inside=new THREE.MeshBasicMaterial({color:0x060505,side:THREE.BackSide}),all=PARTS.map(p=>{const o=new THREE.Group();o.position.set(...p.at);g.add(o);return {...p,group:o,halves:[],on:0,want:false}});
  const dress=(p,Sx,env,own)=>{const s=Sx.all.find(q=>q.id===p.from),src=own||s.geo[0]||s.geo[1];if(!src||p.src===src||p.sharp&&!own&&!s.geo[0])return;p.src=src;/* both gloves are one shape, the second is mirrored */const twin=all.find(o=>o!==p&&o.lamp&&p.lamp&&o.cut?.src===src);let q,e;if(twin)({q,e}=twin.cut);else{q=cut(src,p.own,p.planes);if(p.only)q=pieces(q,p.only);e=pose(p,q);if(p.lamp){const f=q;q=cut(f,()=>true,[[e.up.x,e.up.y,e.up.z,e.up.dot(e.c)]]);f.dispose()}}p.cut={src,q,e};
    if(!p.mat){const m=plate(FINISH[p.from],3.1+p.at[0]*2.7,Sx.shared);m.envMap=env;p.mat=(p.id==='face'?LG:LP).on(m);/* the lamp is a strip, not a row of bulbs: its reflection is drawn wide enough to run together */{const was=p.mat.onBeforeCompile,key=p.mat.customProgramCacheKey();p.mat.onBeforeCompile=function(s,r){was.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('max(roughnessFactor,.12)','max(roughnessFactor,.36)')};p.mat.customProgramCacheKey=()=>'strip'+key}p.mat.envMap=env;p.mat.envMapIntensity=p.shine;if(p.lamp){/* the plates around the light in the palm catch some of it */const q=e.lamp.clone().addScaledVector(e.palm,.050);p.mat.userData.u.aG.value[0].set(q.x,q.y,q.z,.085);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0x8fe4f2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));h.position.copy(e.lamp).sub(e.c).applyQuaternion(e.r);h.position.x*=p.flip;h.position.z+=.03;h.scale.setScalar(.21);h.renderOrder=6;h.visible=false;p.group.add(h);p.halo=h}const {r,c}=e;
      for(const f of p.flip?[p.flip]:[1,-1]){const h=new THREE.Group(),n=new THREE.Group(),a=new THREE.Mesh(q,p.mat),i=new THREE.Mesh(q,inside);h.scale.x=f;n.quaternion.copy(r);for(const o of [a,i]){o.position.copy(c).negate();n.add(o)}a.castShadow=a.receiveShadow=true;h.add(n);p.group.add(h);p.halves.push([a,i])}p.group.scale.setScalar(S)}
    else for(const h of p.halves)for(const o of h){o.geometry=q}
    return q};
  /* where the visitor stands to see one part close up, and the middle of it */
  const mid={glove_l:.21,glove_r:.21,forearm:.13,shoulder:-.01,face:0,boots:.30};
  return {group:g,parts:all,middle:p=>g.localToWorld(V(p.at[0],p.at[1]+mid[p.id],p.at[2]-(p.id==='boots'?-.02:.01))),stand:(p,k=1)=>g.localToWorld(V(p.at[0]*.93,p.at[1]+mid[p.id]+(p.id==='boots'?.52:.05)*k,p.at[2]+p.far*k)),
    /* one palm at a time */light(id,v=true){for(const p of all)p.want=!!p.lamp&&p.id===id&&v},lit:id=>!!all.find(p=>p.id===id)?.want,
    /* a phone gets the fine shape only for the part somebody looks at. False when there is nothing to do */async sharpen(id,Sx,env,load){const p=all.find(p=>p.id===id);if(!p||p.sharp||Sx.all.find(q=>q.id===p.from).geo[0])return false;p.sharp=true;try{const g=unpack(await load(p.from)).g;for(const q of all)if(q.from===p.from){q.sharp=true;dress(q,Sx,env,g)}return true}catch{p.sharp=false;return false}},
    fill(Sx,env,id){for(const p of all)if(!id||p.from===id)dress(p,Sx,env)},
    tick(k,dt,go=true,calm=false){let begun=null;for(const p of all)if(p.lamp&&p.mat&&(p.want?p.on<1&&go:p.on>0)){if(p.want&&!p.on)begun=p.id;p.on=calm?+p.want:clamp(p.on+(p.want?dt/.9:-dt/.6));const e=p.on*p.on*(3-2*p.on);p.mat.userData.u.aP.value=e?.55+.45*e:0;p.halo.material.opacity=e*.34;p.halo.visible=e>.003}for(let i=0;i<4;i++){LT.c[i].set(...WARM).multiplyScalar(k*.80);LP.c[i].copy(LT.c[i]).multiplyScalar(.30);LG.c[i].copy(LT.c[i]).multiplyScalar(.09)}for(let i=4;i<6;i++){LT.c[i].set(...WARM).multiplyScalar(k*.86);LP.c[i].copy(LT.c[i]).multiplyScalar(.50);LG.c[i].copy(LT.c[i]).multiplyScalar(.16)}glim.color.setRGB(2.3*k+.02,2.0*k+.02,1.65*k+.02);return begun}}}
