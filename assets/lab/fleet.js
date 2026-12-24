/* Puts each vehicle together from its parts and moves what moves on it: scissor doors, folding roof, the engine and its lamps, the scan and the wire model. */
import {THREE,V,D,M,Batch,glow,clamp,mix} from './kit.js';
import {skin,pane,parts,split,sever,wire,unpack} from './vehicles.js';
import {MODELS} from './models.js';
import {cloth,pulled,PULL} from './cloth.js';
export const ORDER=['svj','super','bmw','street','bent','g63','f812','must'];
const ease=t=>t*t*(3-2*t),span=(t,a,b)=>ease(clamp((t-a)/(b-a))),slot=([r,g,b,m,q,k,z])=>({c:[r,g,b],m,r:q,k,z});
/* what moves: the scissor doors turn about a hinge behind the front wheel, the roof folds in three pieces under a lid */
const HINGE={svj:V(.93,.50,.98)};
const WHEELS={svj:[.385,.80,.395,-24],bmw:[.365,.885,.385,-23],bent:[.375,.90,.43,-23],g63:[.385,1.235,.52,-27],f812:[.375,.80,.20,-23],must:[.36,.80,.40,-22]};

/* a soft shadow where the vehicle meets its platform, measured once from below */
let blurKit=null;
function shade(renderer,obj,w,l){const W=192,H=Math.round(W*l/w),opt={type:THREE.HalfFloatType,depthBuffer:true},a=new THREE.WebGLRenderTarget(W,H,opt),b=new THREE.WebGLRenderTarget(W,H,opt),cam=new THREE.OrthographicCamera(-w/2,w/2,l/2,-l/2,0,1.1),s=new THREE.Scene();
  cam.position.set(0,-.02,0);cam.up.set(0,0,1);cam.lookAt(0,1,0);cam.updateMatrixWorld();
  blurKit??=(()=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene();sc.add(q);return {depth:new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(smoothstep(.10,.0,h),pow(clamp(1.-h/1.1,0.,1.),1.6),0.,1.);}'}),
    blur:new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec2 s=vec2(0.);float a=0.;for(int i=-12;i<=12;i++){float f=float(i)/12.,w=exp(-f*f*3.);s.x+=w*texture2D(t,u+d*f*.022).x;s.y+=w*texture2D(t,u+d*f*.10).y;a+=w;}gl_FragColor=vec4(s/a,0.,1.);}'}),q,sc}})();
  const k=blurKit,old=renderer.getRenderTarget(),home=obj.parent,auto=renderer.shadowMap.autoUpdate,cc=renderer.getClearColor(new THREE.Color()),ca=renderer.getClearAlpha();renderer.shadowMap.autoUpdate=false;s.add(obj);s.overrideMaterial=k.depth;obj.updateMatrixWorld(true);renderer.setClearColor(0,1);renderer.setRenderTarget(a);renderer.clear();renderer.render(s,cam);
  for(let i=0;i<2;i++)for(const [x,y,z,dx,dy] of [[a,b,0,1,0],[b,a,0,0,w/l]]){k.q.material=k.blur;k.blur.uniforms.t.value=x.texture;k.blur.uniforms.d.value.set(dx,dy);renderer.setRenderTarget(y);renderer.render(k.sc,cam)}
  renderer.setRenderTarget(old);renderer.setClearColor(cc,ca);renderer.shadowMap.autoUpdate=auto;home?.add(obj);b.dispose();
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:a.texture},on:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;uniform float on;varying vec2 u;void main(){vec2 s=texture2D(t,vec2(u.x,u.y)).xy;float f=(1.-.90*clamp(s.x*1.5,0.,1.))*(1.-.80*s.y);gl_FragColor=vec4(0.,0.,0.,(1.-f)*on);}'}));m.rotation.x=-90*D;m.scale.y=-1;m.position.y=.016;m.renderOrder=1;m.userData.rt=a;return m}

export function vehicle(id,renderer){
  const T=MODELS[id],g=new THREE.Group(),car=new THREE.Matrix4(),cut=new THREE.Vector4(0,-9,1,0),lamp=new THREE.Vector4(0,0,0,0),bike=id==='super'||id==='street',all=[],dress=(T,hid=cut)=>T.parts.map((p,i)=>{const cut=p.n==='wheel'?undefined:hid;if(/^glass/.test(p.n))return pane(T.tint??.45,undefined,{car,cut});const m=skin((T.skin[i]||T.skin[0]).map(slot),i,{car,cut});m.userData.u.lamp.value=lamp;return m}),mats=dress(T),/* the covered car has a second set of parts: the whole car */bareT=id==='must'?MODELS.open:null,under=new THREE.Vector4(0,-9,-1,0),bareM=bareT?dress(bareT,under):[],sheet=bareT?cloth(mats[1]):null;
  g.name=id;for(const m of [...mats,...bareM]){m.userData.env=m.envMapIntensity*(m.transparent?1:1.05);all.push(m)}
  /* moving pieces hang on nodes of their own */
  const node=(n,p=g)=>{const o=new THREE.Group();o.name=n;p.add(o);return o},N={};
  if(id==='svj')N.door=[1,-1].map(s=>{const h=node('door');h.position.set(HINGE.svj.x*s,HINGE.svj.y,HINGE.svj.z);h.rotation.order='ZXY';return h});
  if(id==='bmw'){N.lid=node('lid');N.lid.position.set(0,.925,-1.80);N.roof=[0,1,2].map(i=>node('roof'+i));N.win=node('windows')}
  /* where each part goes: [geometry, material, parent, side, position, scale] */
  const plan=(geo,T,mats)=>{const out=[],both=(q,m,p=g,o=V(0,0,0))=>{for(const s of [1,-1])out.push([q,m,p,s,[-o.x,-o.y,-o.z],[1,1,1]])};
    T.parts.forEach((p,i)=>{const q=geo[i],m=mats[i];if(!q)return;
      if(p.at)for(const a of p.at)out.push([q,m,g,a.s||1,a.p,a.k||[1,1,1]]);
      else if(p.full)out.push([q,m,g,1,[0,0,0],[1,1,1]]);
      else if(id==='svj'&&(p.n==='door'||p.n==='glass')){let d=q;if(p.n==='glass'){const [w,r]=sever(q,(x,y,z,n)=>x>.40&&Math.abs(n)>.45&&z>-.62&&z<.80);both(r,m);d=w}for(const k of [0,1]){const s=k?-1:1;out.push([d,m,N.door[k],s,[-HINGE.svj.x*s,-HINGE.svj.y,-HINGE.svj.z],[1,1,1]])}}
      else if(p.n==='lid')both(q,mats[0],N.lid,N.lid.position);
      else if(p.n==='roof'){const test=[s=>s===0||s===2,s=>s===1,s=>s===3||s===4];let r=q;for(let k=0;k<3;k++){const [a,b]=split(r,test[k]);both(a,m,N.roof[k]);r=b}}
      else if(p.n==='glasswin')both(q,m,N.win);
      else both(q,m)});return out};
  const hold=[[],[]],fine={},put=(level,geo,set='')=>{if(!level)fine[set]=true;for(const [q,m,p,s,at,k] of set?plan(geo,bareT,bareM):plan(geo,T,mats)){const o=new THREE.Mesh(q,m);o.scale.set(s*k[0],k[1],k[2]);o.position.set(...at);const clear=m.transparent;o.castShadow=!clear;o.receiveShadow=!clear;if(clear)o.renderOrder=5;o.visible=false;o.userData.set=set;/* what is only seen with the cloth on */o.userData.shut=!set&&!!bareT&&(m===mats[0]||m===mats[2]);p.add(o);hold[level].push(o)}};
  let geo=[null,null],level=-1,wires=null,heap=null;
  let bare=0,want=0;const sort=()=>hold.forEach((h,k)=>h.forEach(o=>{const {set,shut}=o.userData;o.visible=k===(level===0&&fine[set]?0:1)&&(set?bare>0:!(shut&&bare>0));if(sheet&&o.material===mats[1])o.castShadow=!bare}));
  const show=k=>{if(!hold[k].length)k=1;if(k===level)return;level=k;sort()};
  /* a steering wheel on the left, since the cabins were sculpted as one half */
  if(WHEELS[id]){const [x,y,z,a]=WHEELS[id],w=node('steering');w.position.set(x,y,z);w.rotation.set(-a*D,Math.PI,0);const b=new Batch(),rim=new THREE.TorusGeometry(.178,.0155,14,56);const lea=new THREE.MeshPhysicalMaterial({color:0x0b0b0c,roughness:.55,clearcoat:.15}),met=new THREE.MeshStandardMaterial({color:0x8b8d90,metalness:1,roughness:.32}),red=new THREE.MeshStandardMaterial({color:0x7c0b0a,roughness:.4});
    b.add(lea,rim).add(lea,new THREE.SphereGeometry(.066,28,18),0,0,-.012,0,0,0,[1,.92,.45]);for(const q of [0,180])b.box(met,.115,.030,.012,Math.cos(q*D)*.112,-.006,-.004,0,.005);b.box(met,.026,.112,.011,0,-.112,-.004,0,.005).box(red,.012,.018,.032,0,.178,0,0,.002).cyl(lea,.030,.040,.22,0,0,-.13,90*D).cyl(met,.012,.012,.006,0,0,.021,90*D);for(const s of [-1,1])b.box(met,.020,.095,.006,s*.135,.045,-.035,0,.003,0,-s*.5);b.build(w,{cast:false});N.wheel=w;w.visible=!bareT;all.push(lea,met,red);[lea,met,red].forEach(m=>m.userData.env=.7)}
  /* lamps: a small glow at each light, stronger for whoever stands in the beam. The Mustang has round lamps in its grille, with the warm light of their time */
  const gl=[],old=id==='must',glows=q=>{const p=q.attributes.position,a=q.attributes.aux,mid=(k,w=9)=>{let n=0,x=0,y=0,z=0;for(let i=0;i<p.count;i++)if((a.getX(i)&7)===k&&p.getX(i)<w){n++;x+=p.getX(i);y+=p.getY(i);z+=p.getZ(i)}return n?V(x/n,y/n,z/n):null},f=old?mid(5,.6):mid(4),r=old?V(.60,.722,-2.28):mid(6);v.eyes=f;if(old){lamp.z=f.x;lamp.w=f.y}
    for(const [c,col,sz,front] of [[f,old?0xffd2a0:0xdfeaff,id==='super'?.26:bike?.36:old?.55:.58,1],[r,0xff1a10,bike?.35:.6,0]])if(c)for(const s of [1,-1]){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));o.scale.setScalar(sz);o.renderOrder=6;/* where the lamp is, which way it shines, and how much of it reaches the visitor */o.userData={front,old:old&&!front,at:V(c.x*s,c.y,c.z),to:V(.28*s,0,front?1:-1).normalize(),face:0};o.position.copy(o.userData.at);g.add(o);gl.push(o)}};
  /* ---------- moving ---------- */
  const st={open:0,head:0,beam:0,tail:0},go={...st};
  const mech=()=>{const t=st.open;
    if(N.door)N.door.forEach((h,k)=>{const s=k?-1:1,a=ease(t);h.rotation.set(74*D*a,0,-s*(11*D*a));h.position.x=(HINGE.svj.x+.05*Math.sin(a*Math.PI/2))*s});
    if(N.lid){/* 0 is open to the sky, 1 is closed. The lid lifts out of the way while the three panels unfold */const lid=span(t,0,.22)*(1-span(t,.72,.94));N.lid.rotation.x=-52*D*lid;const u=[span(t,.20,.86),span(t,.16,.80),span(t,.12,.74)];
      /* folded: a flat stack low behind the rear seats. Closed: every panel in its own place */
      const pose=(o,u,from,y,z,pitch,lift)=>{const c=from;o.rotation.x=mix(pitch*D,0,u);const w=Math.sin(u*Math.PI)*lift,cy=Math.cos(o.rotation.x),sy=Math.sin(o.rotation.x),py=mix(y-c.y,0,u)+w,pz=mix(z-c.z,0,u);/* turn about the middle of the panel */o.position.set(0,c.y+py-(c.y*cy-c.z*sy),c.z+pz-(c.y*sy+c.z*cy))};
      pose(N.roof[0],u[0],V(0,1.37,.0),.74,-1.52,-4,.52);pose(N.roof[1],u[1],V(0,1.37,-.60),.69,-1.52,-4,.40);pose(N.roof[2],u[2],V(0,1.17,-1.28),.64,-1.52,-30,.26);N.roof.forEach(o=>{o.visible=t>.10;o.scale.x=mix(.93,1,span(t,.3,.8))});
      const w=span(t,.86,1);N.win.position.y=-.46*(1-w);N.win.visible=w>.01}
    lamp.x=st.head*(.55+.75*st.beam)*(id==='street'?.7:id==='super'?1.7:1);lamp.y=st.tail;for(const o of gl){const q=o.userData;o.material.opacity=(q.old&&!bare?0:1)*q.face*(q.front?st.head*.05+st.beam*.20:st.tail*.28);o.visible=o.material.opacity>.002}};
  /* the engine: the starter turns it, it catches with a nod of the body and then idles. Lamps first, the beam a moment later */
  let on=false,age=0,time=0,run=0,kick=0;const CATCH=.55;
  const v={id,group:g,bike,mats:all,cut,car,lamp,st,go,nodes:N,get level(){return level},get full(){return hold[0].length>0},
    lite(b){geo[1]=parts(b);put(1,geo[1]);if(sheet){sheet.measure(geo[1][1]);sheet.shell(geo[1][1])}glows(geo[1][0]);show(1);mech();const w=bike?1.5:2.9,l=bike?3.0:6.2;g.updateMatrixWorld(true);gl.forEach(o=>g.remove(o));const sh=shade(renderer,g,w,l);if(gl.length)g.add(...gl);g.add(sh);v.shadow=sh;
      const bb=new THREE.Box3();for(const o of hold[1]){if(!o.visible||!T.parts)continue;const p=o.geometry.attributes.position,ix=o.geometry.index;o.updateWorldMatrix(true,false);const q=V();for(let i=0;i<ix.count;i+=3)bb.expandByPoint(q.fromBufferAttribute(p,ix.getX(i)).applyMatrix4(o.matrixWorld))}v.size=bb.getSize(V())},
    async fine(b,set=''){const q=[];let at=0;const d=new DataView(b);while(at+4<=b.byteLength){const n=d.getUint32(at,true);if(!n)break;q.push(unpack(b.slice(at+4,at+4+n)).g);at+=4+n;await new Promise(r=>setTimeout(r))}if(sheet&&!set)sheet.shell(q[1]);put(0,q,set);if(level===0)sort()},show,
    /* the wire model, built from the light version the first time it is asked for */
    wires(){if(wires)return wires;const m=wire({car,cut}),seen=new Map();wires=[];for(const o of hold[1]){if(o.material.transparent||o.userData.set)continue;let q=seen.get(o.geometry);if(!q){const s=o.geometry,ix=s.index,p=s.attributes.position,n=s.attributes.normal,P=new Float32Array(ix.count*3),Q=new Int8Array(ix.count*3);for(let i=0;i<ix.count;i++){const k=ix.getX(i);P[i*3]=p.getX(k);P[i*3+1]=p.getY(k);P[i*3+2]=p.getZ(k);Q[i*3]=n.getX(k)*127;Q[i*3+1]=n.getY(k)*127;Q[i*3+2]=n.getZ(k)*127}q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(P,3));q.setAttribute('normal',new THREE.BufferAttribute(Q,3,true));q.boundingSphere=s.boundingSphere;seen.set(s,q)}const w=new THREE.Mesh(q,m);w.scale.copy(o.scale);w.position.copy(o.position);w.renderOrder=7;w.visible=false;o.parent.add(w);wires.push(w)}wires.mat=m;return wires},
    /* place the scanning light: how far along the vehicle it stands, or null for none */
    scan(z){const on=z!=null;cut.set(on?1:0,on?z:-9,1,0);if(on)for(const w of v.wires())w.visible=true;else wires?.forEach(w=>w.visible=false)},
    /* ---------- the cloth ---------- */
    get covered(){return !!sheet&&!want},get bare(){return bare},get whole(){return !!sheet&&hold[1].some(o=>o.userData.set)},
    /* the car under the cloth: its parts arrive when somebody asks to see it */
    under(b){put(1,parts(b),'open');sort();if(!heap){heap=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.9),new THREE.MeshBasicMaterial({map:glow,color:0x000000,transparent:true,opacity:0,depthWrite:false}));heap.rotation.x=-90*D;heap.position.set(0,.018,-2.80);heap.renderOrder=1;g.add(heap)}},
    uncover(){want=1},cover(){want=bare=0;sheet.u.sl.value=0;heap.material.opacity=0;N.wheel.visible=false;sort()},
    /* one step of the slide. Tells when the car stands free */
    slide(dt,calm){if(!sheet||bare===want)return false;const was=bare;bare=calm?1:Math.min(1,bare+dt/3.5);sheet.u.sl.value=pulled(bare);/* what still lies under the cloth is not drawn, so nothing can poke through it */under.set(bare<1?.5:0,2.02-sheet.u.sl.value,-1,0);heap.material.opacity=.85*clamp(sheet.u.sl.value/PULL*1.6-.4);if(!was){N.wheel.visible=true;sort()}return bare===1},
    dim(k){for(const m of all)m.envMapIntensity=m.userData.env*k},
    env(t,turn){for(const m of all){m.envMap=t;m.envMapRotation.set(0,turn,0)}},
    get on(){return on},get live(){return on||run>0||kick>0||st.head>0||st.beam>0||st.tail>0},
    start(){if(on)return;on=true;age=0;go.head=1;go.tail=.6},
    stop(){if(!on)return;on=false;go.head=go.beam=go.tail=0;kick=run*.3},
    /* one step of the running vehicle. eye: where the visitor stands, seen from the vehicle */
    drive(dt,eye,calm){time+=dt;if(on){const was=age;age+=dt;if(was<CATCH&&age>=CATCH)kick=1;if(age>.3)go.beam=1}run+=((on&&age>=CATCH?1:0)-run)*Math.min(1,dt*5);kick*=Math.exp(-dt*2.8);if(run<.002&&!on)run=0;if(kick<.004)kick=0;
      const a=calm?0:run*.0008+kick*.0042+(on&&age<CATCH?.0010:0);g.rotation.z=a*(Math.sin(time*67)*.7+Math.sin(time*46+1)*.5);g.position.y=a*.3*Math.sin(time*81);
      for(const o of gl){/* the halo hangs between lamp and visitor, so the bodywork never cuts it */const q=o.userData,d=o.position.copy(eye).sub(q.at),l=d.length()||1;d.divideScalar(l);q.face=Math.pow(clamp(d.dot(q.to)),4);d.multiplyScalar(Math.min(.45,l*.3)).add(q.at)}v.tick(dt);mech()},
    tick(dt){let moved=false;const f={open:id==='bmw'?.24:.75,head:1.7,beam:1.3,tail:1.7};for(const k in f){const d=go[k]-st[k];if(Math.abs(d)<1e-4){if(d){st[k]=go[k];moved=moved||k==='open';mech()}continue}const s=k==='open'?Math.sign(d)*Math.min(Math.abs(d),dt*f[k]):d*Math.min(1,dt*f[k]*2);st[k]+=s;if(k==='open')moved=true;mech()}return moved},
    jump(){Object.assign(st,go);mech()},place(){g.updateMatrixWorld();car.copy(g.matrixWorld).invert()}};
  mech();return v}

/* the light versions of all of them come in one file */
export function fleet(b){const out=[];let at=0;const d=new DataView(b);while(at+4<=b.byteLength){const n=d.getUint32(at,true);if(!n)break;out.push(b.slice(at+4,at+4+n));at+=4+n}return out}
