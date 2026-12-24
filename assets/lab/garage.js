/* The car collection: a one-seat racer, a long coupe and a wedge show car. All three are original designs, sculpted for this site: half a car is stored and the other half mirrored. */
import {THREE,V,D,M,Batch,decal,paint} from './kit.js';
import {plate,unpack} from './suits.js';
const C=(r,g,b)=>new THREE.Color(r,g,b),RUB=C(.013,.013,.014),PAD=C(.012,.012,.013);
/* parts: body, second metal, leather, bright metal, light, dark glass, extra, rubber. f = [metal, roughness, worn edges, dirt] */
const PAINT={
  racer:{c:[C(.60,.605,.61),C(.050,.052,.055),C(.080,.034,.016),C(.56,.56,.56),,C(.02,.025,.03),C(.30,.22,.16),RUB],a:[1,.30,.35,.35],b:[.8,.45,.5,.5],x:[.22,.75,0],f:{2:[0,.48,0,.3],3:[1,.17,.1,.4],6:[1,.36,.2,.5],7:[0,.72,0,.35]}},
  coupe:{c:[C(.0045,.0085,.0165),PAD,C(.09,.05,.03),C(.62,.62,.62),,C(.008,.010,.012),C(.70,.71,.72),RUB],a:[.35,.34,0,.06],b:[.3,.5,0,.2],x:[0,.06,0],coat:1,flake:.5,f:{3:[1,.07,0,.12],5:[0,.04,0,.05],6:[.85,.13,0,.1],7:[0,.70,0,.3]}},
  wedge:{c:[C(.245,.205,.155),PAD,C(.05,.035,.025),C(.58,.58,.58),,C(.007,.009,.011),C(.42,.43,.44),RUB],a:[.85,.36,0,.08],b:[.1,.52,0,.2],x:[0,.08,0],coat:1,flake:1,f:{3:[1,.13,0,.15],5:[0,.04,0,.05],6:[1,.25,0,.15],7:[0,.70,0,.3]}}};
/* centre x, z, turn, and half length and half width on the floor */
export const BAYS=[{id:'black',x:6.65,z:-8.35,ry:-58,l:2.3,w:.98},{id:'coupe',x:6.7,z:-11.25,ry:-58,l:2.5,w:.93},{id:'racer',x:6.55,z:-13.95,ry:-58,l:2.0,w:.80},{id:'wedge',x:7.0,z:-1.55,ry:-30,l:2.15,w:.95}];

export function garage(scene,renderer,shared){
  const all=[],set=[],q=new Batch(),tube=new THREE.MeshBasicMaterial({color:C(3.6,3.95,4.1)}),line=new THREE.MeshStandardMaterial({color:0x8d8f8c,roughness:.8,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),
    shade=paint(256,512,(x,w,h)=>{x.clearRect(0,0,w,h);x.filter='blur(20px)';x.fillStyle='#000';x.fillRect(w*.2,h*.12,w*.6,h*.76);x.filter='blur(8px)';x.globalAlpha=.55;x.fillRect(w*.23,h*.14,w*.54,h*.72)});
  for(const b of BAYS){const s=Math.sin(b.ry*D),c=Math.cos(b.ry*D),at=(u,v)=>[b.x+v*s+u*c,b.z+v*c-u*s];
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(b.w*2/.6,b.l*2/.76),new THREE.MeshBasicMaterial({map:shade,color:0,transparent:true,opacity:.62,depthWrite:false}));sh.rotation.order='YXZ';sh.rotation.set(-90*D,b.ry*D,0);sh.position.set(b.x,.006,b.z);scene.add(sh);set.push(sh);
    {/* lamp over the car, hung from the ceiling */const k=b.id==='wedge'?1:.1,[x,z]=at(.15,k);q.box(M.iron,.16,.07,4.3,x,3.93,z,b.ry*D,.01).box(tube,.085,.02,4.2,x,3.885,z,b.ry*D);for(const v of [-1.7,1.7]){const [px,pz]=at(.15,v+k);q.bar(M.iron,[px,3.95,pz],[px,5.7,pz],.007)}}
    for(const u of b.id==='wedge'?[]:[-1.42,1.42]){if(u>0&&b.id!=='black')continue;const [x,z]=at(u,.1),m=new THREE.Mesh(new THREE.PlaneGeometry(.055,4.9),line);m.rotation.order='YXZ';m.rotation.set(-90*D,b.ry*D,0);m.position.set(x,.005,z);m.receiveShadow=true;scene.add(m);set.push(m)}
    if(!PAINT[b.id])continue;
    const mat=plate(PAINT[b.id],b.x*3.1,shared),man=new THREE.Group();man.position.set(b.x,0,b.z);man.rotation.y=b.ry*D;scene.add(man);
    const half=[1,-1].map(k=>{const o=new THREE.Mesh(new THREE.BufferGeometry(),mat);o.scale.x=k;o.castShadow=o.receiveShadow=true;o.visible=false;man.add(o);return o});all.push({id:b.id,b,man,mat,half,geo:[null,null],use:-1})}
  const rig=new THREE.Group();q.build(rig);scene.add(rig);set.push(rig);
  const order=['racer','coupe','wedge'],show=(s,k)=>{if(s.use===k||!s.geo[k])return;s.use=k;for(const o of s.half){o.geometry=s.geo[k];o.visible=true}},fix=g=>{g.boundingSphere=new THREE.Sphere(V(0,.6,0),2.8);g.boundingBox=new THREE.Box3(V(-1,0,-2.6),V(1,1.5,2.6));return g};
  return {all,set,
    quick(b){let at=0;for(const id of order){const s=all.find(o=>o.id===id),n=new DataView(b).getUint32(at,true);s.geo[1]=fix(unpack(b.slice(at+4,at+4+n)).g);show(s,1);at+=4+n}},
    fine(id,b){all.find(q=>q.id===id).geo[0]=fix(unpack(b).g)},
    near(cam,r){let c=false;for(const s of all){const d=Math.hypot(cam.position.x-s.b.x,cam.position.z-s.b.z),k=s.geo[0]&&d<(s.use===0?r+.4:r)?0:1;if(k!==s.use){show(s,k);c=true}}return c},
    light(v){tube.color.setRGB(3.6*v,3.95*v,4.1*v)},
    /* one photograph of the hall, taken where the cars stand and without them: that is what the paint mirrors */
    stand(t){for(const s of all)s.mat.envMap=t},
    reflect(others,hide=[],size=512){const off=[...hide,...others,...all.map(s=>s.man)].filter(o=>o.visible);off.forEach(o=>o.visible=false);
      const shoot=(o,cards)=>{const soft=cards.map(([c,w,h,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(o);scene.add(m);return m}),rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,40,rt);
        cc.position.copy(o);scene.add(cc);cc.update(renderer,scene);scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer),env=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();soft.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});return env};
      tube.color.multiplyScalar(2.2);const env=shoot(V(5.6,.85,-10.6),[[[.62,.67,.70],7,1.5,-1.8,2.3,-10.5],[[.30,.29,.27],3.4,1.6,1.5,2.4,-4.5],[[.07,.08,.085],8,5,5.6,5.3,-10.6]]),near=shoot(V(6.2,.85,-.4),[[[.55,.58,.60],5,1.6,3.2,2.3,5.2],[[.10,.11,.12],5,4,6.2,5.2,.6]]);tube.color.multiplyScalar(1/2.2);
      off.forEach(o=>o.visible=true);for(const s of all){s.mat.envMap=s.id==='wedge'?near:env}return env}}}
