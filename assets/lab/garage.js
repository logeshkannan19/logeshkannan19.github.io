/* The vehicles: one straight row of cars along the window wall, each under its own lamp, the last one under its cloth, and two motorcycles on the workshop floor. Lamps, floor lines and places belong to the hall, the vehicles come from fleet.js. */
import {THREE,V,D,M,Batch,paint,rand} from './kit.js';
import {vehicle,fleet,ORDER} from './fleet.js';
import {lit,take,level} from './beam.js';
const C=(r,g,b)=>new THREE.Color(r,g,b);
/* centre x, z and turn of each lit place on the floor */
export const BAYS=[0,1,2,3,4,5].map(i=>({x:6.65,z:-14+i*3.1,ry:-58}));
/* who stands where. n: how far the nose reaches ahead of the middle, so that every nose stops at the same line */
const NOSE=2.38,STAND={g63:{...BAYS[0],n:2.34},svj:{...BAYS[1],n:2.60},f812:{...BAYS[2],n:2.36},bmw:{...BAYS[3],n:2.30,near:1},bent:{...BAYS[4],n:2.36,near:1},must:{...BAYS[5],n:2.39,near:1},super:{x:-5.45,z:-4.6,ry:84,bike:1},street:{x:-3.8,z:-6.05,ry:84,bike:1}};
for(const b of Object.values(STAND))if(b.n){const v=NOSE-b.n;b.x+=v*Math.sin(b.ry*D);b.z+=v*Math.cos(b.ry*D)}

export function garage(scene,renderer,load){
  const all=[],set=[],q=new Batch(),tube=new THREE.MeshBasicMaterial({color:C(3.6,3.95,4.1)}),line=new THREE.MeshStandardMaterial({color:0x8d8f8c,roughness:.8,transparent:true,opacity:.46,alphaMap:paint(32,1024,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const a=rand();x.fillStyle=`rgba(0,0,0,${.15+a*.6})`;const y=rand()*h,l=1+rand()*rand()*(Math.sin(y*.013)>.2?16:5);x.fillRect(rand()*w-3,y,1+rand()*9,l)}for(const u of [0,w-2]){x.fillStyle='rgba(0,0,0,.6)';for(let i=0;i<240;i++)x.fillRect(u,rand()*h,2,1+rand()*5)}},{srgb:false}),depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  line.onBeforeCompile=lit;let hot=null,wait=false,reach=0;const eye=V(0,0,0),view=new THREE.Frustum(),pv=new THREE.Matrix4(),ball=new THREE.Sphere(V(),3.2),out={begun:null,slid:null};
  /* the engine of the one the visitor went to */
  const ignite=s=>{s.v.start();const e=s.v.eyes,o=s.man;if(e){o.updateMatrixWorld();take(s.id,o.localToWorld(V(e.x,e.y,e.z)),o.localToWorld(V(-e.x,e.y,e.z)),V(0,0,1).transformDirection(o.matrixWorld),s.id==='must'?[1,.80,.55]:s.b.bike?[1.65,1.75,1.8]:[.92,.97,1])}},
    /* the covered car first loses its cloth. Its parts are fetched now, the finest ones a little later */
    unveil=async s=>{if(!s.v.whole)await(s.under??=load('open.bin').then(b=>s.v.under(b)));if(hot!==s)return;s.v.uncover();out.slid?.();if(reach>0)s.rest??=load('v-open.bin').then(b=>s.v.fine(b,'open')).catch(()=>{})};
  BAYS.forEach((b,i)=>{const s=Math.sin(b.ry*D),c=Math.cos(b.ry*D),at=(u,v)=>[b.x+v*s+u*c,b.z+v*c-u*s];
    {/* lamp over the car, hung from the ceiling */const k=.8,[x,z]=at(0,k);q.box(M.iron,.16,.07,4.3,x,3.93,z,b.ry*D,.01).box(tube,.085,.02,4.2,x,3.885,z,b.ry*D);for(const v of [-1.7,1.7]){const [px,pz]=at(0,v+k);q.bar(M.iron,[px,3.95,pz],[px,5.7,pz],.007)}}
    for(const u of i?[1.55]:[-1.55,1.55]){const [x,z]=at(0,.1),m=new THREE.Mesh(new THREE.PlaneGeometry(.055,4.9),line);m.rotation.order='YXZ';m.rotation.set(-90*D,b.ry*D,0);m.position.set(x,.005,z+u);m.receiveShadow=true;scene.add(m);set.push(m)}});
  const rig=new THREE.Group();q.build(rig);scene.add(rig);set.push(rig);
  for(const id of ORDER){const b=STAND[id],v=vehicle(id,renderer),man=new THREE.Group();man.position.set(b.x,0,b.z);man.rotation.y=b.ry*D;man.add(v.group);scene.add(man);v.dim(1);
    /* an empty shape in every finish, so that the shaders are ready before the models are */
    const stub=v.mats.map(m=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([],3));const o=new THREE.Mesh(g,m);o.visible=false;o.receiveShadow=!m.transparent;man.add(o);return o});
    if(b.bike){/* a stand under the rear wheel */const s=new Batch(),z=-.75;for(const k of [-1,1])s.bar(M.steelDark,[k*.155,.30,z+.02],[k*.185,.045,z-.10],.013).bar(M.steelDark,[k*.185,.045,z-.10],[k*.165,.10,z-.46],.013).cyl(M.rubber,.036,.036,.026,k*.205,.038,z-.09,0,0,0,24).bar(M.steelDark,[k*.105,.30,z+.02],[k*.165,.30,z+.02],.011);s.bar(M.steelDark,[-.165,.10,z-.46],[.165,.10,z-.46],.013).bar(M.steelDark,[-.18,.075,z-.24],[.18,.075,z-.24],.011).bar(M.rubber,[-.06,.10,z-.46],[.06,.10,z-.46],.019);s.build(man)}
    all.push({id,b,man,v,stub,ask:null})}
  return {all,set,out,
    /* the light models of all of them, from one file */
    quick(b){fleet(b).forEach((x,i)=>{const s=all[i];s.v.lite(x);s.v.place();s.stub.forEach(o=>{s.man.remove(o);o.geometry.dispose()})})},
    /* a full model is only fetched when the visitor comes close to it */
    near(cam,r){reach=r;let c=false;for(const s of all){const d=Math.hypot(cam.position.x-s.man.position.x,cam.position.z-s.man.position.z),k=d<(s.v.level===0?r+.4:r)?0:1;if(!k&&!s.v.full&&!s.ask)s.ask=load(`v-${s.id}.bin`).then(b=>s.v.fine(b)).catch(()=>{});if(k===1||s.v.full){if(k!==s.v.level){s.v.show(k);c=true}}}return c},
    /* the floor mirrors the light models */
    mirror(on){for(const s of all)if(on){s.was=s.v.level;s.v.show(1)}else s.v.show(s.was)},
    /* one engine runs at a time: the one the visitor went to. null turns it off */
    drive(id){const s=id?all.find(q=>q.id===id):null;if(s===hot)return false;hot?.v.stop();hot=s;wait=false;if(s?.v.covered||s&&s.v.bare>0&&s.v.bare<1){wait=true;unveil(s).catch(()=>{if(hot===s&&wait){wait=false;ignite(s);out.begun?.(s.id)}})}else if(s)ignite(s);return true},
    get running(){return wait?null:hot?.id||null},get visited(){return !!hot},/* one of the row goes for a ride and comes back to its place */lease(id){return all.find(s=>s.id===id)},shine(s){const e=s.v.eyes,o=s.man;if(e&&s===hot)take(s.id,o.localToWorld(V(e.x,e.y,e.z)),o.localToWorld(V(-e.x,e.y,e.z)),V(0,0,1).transformDirection(o.matrixWorld),[.92,.97,1])},giveBack(s){s.man.position.set(s.b.x,0,s.b.z);s.man.rotation.y=s.b.ry*D;s.man.updateMatrixWorld(true);s.v.place()},far(p){return hot?Math.hypot(p.x-hot.b.x,p.z-hot.b.z)>(hot.b.bike?4.6:6.4):false},
    tick(dt,cam,calm){for(const s of all){if(s.v.live){s.v.drive(dt,s.man.worldToLocal(eye.copy(cam.position)),calm);level(s.id,s.v.st.beam,!s.v.live)}
        if(s.id!=='must')continue;const was=s.v.bare;if(s.v.slide(dt,calm)&&hot===s&&wait){wait=false;ignite(s);out.begun?.(s.id)}if(!was&&s.v.bare)renderer.shadowMap.needsUpdate=true;
        /* it is covered again once nobody looks */if(was===1&&hot!==s&&!s.v.live){view.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));ball.center.set(s.b.x,.7,s.b.z);if(!view.intersectsSphere(ball)){s.v.cover();renderer.shadowMap.needsUpdate=true}}}},
    light(v){tube.color.setRGB(3.6*v,3.95*v,4.1*v)},
    /* one photograph of the hall, taken where the vehicles stand and without them: that is what the paint mirrors. The windows count as plain daylight in it, so that black stays black and grey stays grey */
    stand(t){for(const s of all)s.v.env(t,0)},
    reflect(hide,size,blind){const warm=blind.color.clone();blind.color.setRGB(.60,.80,1.62);const off=[...hide,...all.map(s=>s.man)].filter(o=>o.visible);off.forEach(o=>o.visible=false);
      const shoot=(o,cards)=>{const soft=cards.map(([c,w,h,x,y,z])=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:C(...c),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(o);scene.add(m);return m}),rt=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.1,40,rt);
        cc.position.copy(o);scene.add(cc);cc.update(renderer,scene);scene.remove(cc);const pm=new THREE.PMREMGenerator(renderer),env=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();soft.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()});return env};
      /* the row is long, so its two halves get a photograph each, with the same soft lamps in front of the cars */tube.color.multiplyScalar(2.2);const half=z=>shoot(V(5.6,.85,z),[[[2.5,2.65,2.75],7.5,.42,-1.5,2.9,z+.6],[[1.1,1.12,1.12],4.2,.40,1.7,2.7,z+5.6],[[.10,.105,.11],6,1.1,.8,.62,z+3.4],[[.05,.055,.058],8,5,5.6,5.3,z]]),row=half(-10.6),near=half(-2.4);tube.color.multiplyScalar(1/2.2);
      const shop=shoot(V(-4.6,.75,-5.2),[[[2.4,2.5,2.55],5,.40,-1.2,2.5,-3.4],[[1.0,1.02,1.04],3.2,.45,-3.2,2.4,-9.2]]);
      blind.color.copy(warm);off.forEach(o=>o.visible=true);for(const s of all)s.v.env(s.b.bike?shop:s.b.near?near:row,0)}}}
