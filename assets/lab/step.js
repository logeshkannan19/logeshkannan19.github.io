/* Stepping into a suit. The glass goes up, the plates of the chest, the arms, the legs and the face open one after the other with light inside. The visitor walks up to it, turns round and moves in backwards. Then everything closes, and the visitor looks out of the bay.
   Only suits with a front that opens can do this, see OPENED in suits.js. The helmet around the eyes is drawn in os/visor.js. */
import {THREE,V,D,clamp,mix,glow} from './kit.js';
import {inside} from './suits.js';
const ease=k=>{k=clamp(k);return k*k*(3-2*k)},E=[0,1.731,.012];

export function stepping(Sx,gsap,on={}){
  const mat=inside(),half=[1,-1].map(s=>{const o=new THREE.Mesh(new THREE.BufferGeometry(),mat);o.scale.x=s;o.visible=false;o.frustumCulled=false;return o}),shine=[[1.27,.62],[.62,.42]].map(([y,z])=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:0xbfeaf4,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));o.position.set(0,y,-.02);o.scale.setScalar(z);o.visible=false;return o});
  /* kept in the hall from the start, so its shader is ready when it is needed */for(const o of [...half,...shine])Sx.group.add(o);
  const q={chest:0,face:0,arms:0,legs:0,lit:0,air:0,way:0,yaw:Math.PI,tip:0};let s=null,tl=null,done=null,worn=false,rig=null,from=null;
  const u=()=>s.mats.a.userData.u,/* measured from the bay, so a suit that is still turning back does not move the way in */seat=(m,x,y,z)=>m.group.localToWorld(V(x,y,z).multiplyScalar(m.man.scale.x).add(m.man.position)),world=(x,y,z)=>seat(s,x,y,z),end=v=>{const d=done;done=null;d?.(v)};
  const paint=()=>{if(!s)return;const w=u().aOp.value.set(q.chest,q.face,q.arms,q.legs);mat.uniforms.aOp.value.copy(w);mat.uniforms.lit.value=q.lit;const open=!worn&&(q.chest>.004||q.face>.004||q.arms>.004||q.legs>.004);half.forEach((o,i)=>{o.visible=open;o.geometry=s.half[i].geometry});shine.forEach((o,i)=>{o.material.opacity=q.lit*(i?q.legs*.16:q.chest*.30);o.visible=open&&o.material.opacity>.002});s.hush=1-clamp(Math.max(q.chest,q.face)*5);s.lift(ease(q.air))};
  const take=id=>{if(s&&s.id!==id)clear();s=Sx.all.find(k=>k.id===id);for(const o of [...half,...shine])s.man.add(o)};
  /* everything back to a closed suit behind its glass */
  const clear=()=>{tl?.kill();tl=null;if(!s){end(false);return}Object.assign(q,{chest:0,face:0,arms:0,legs:0,lit:0,air:0});worn=false;s.man.visible=true;paint();s.hush=1;for(const o of [...half,...shine]){o.visible=false;Sx.group.add(o)}s=null;end(false)};
  /* the eyes on their way: from where the visitor stands, to a step in front of the suit, then round and in */
  const eyes=()=>{const a=world(0,1.42,1.12),e=world(...E),k=q.way;if(k<=1){const n=ease(k);rig.pos.lerpVectors(from.pos,a,n);rig.look.lerpVectors(from.look,world(0,1.40,0),n);rig.fov=mix(from.fov,56,n)}
    else{const n=ease(k-1);rig.pos.lerpVectors(a,e,n);rig.pos.y=mix(a.y,e.y,ease((k-1)*1.5));aim();rig.fov=mix(56,60,n)}};
  /* yaw: 180 degrees looks at the suit, 0 looks out of the bay */
  const aim=()=>{const t=s.group.rotation.y+q.yaw,c=Math.cos(q.tip);rig.look.set(Math.sin(t)*c,Math.sin(q.tip),Math.cos(t)*c).multiplyScalar(3).add(rig.pos)};
  const open=(t,at)=>{t.to(q,{lit:1,duration:.9,ease:'sine.inOut'},at).to(q,{chest:1,duration:1.15,ease:'power2.inOut'},at).to(q,{arms:1,duration:1.0,ease:'power2.inOut'},at+.28).to(q,{legs:1,duration:1.0,ease:'power2.inOut'},at+.50).to(q,{face:1,duration:.85,ease:'power2.inOut'},at+.78);[0,1,0,3].forEach((n,i)=>t.call(()=>on.lock?.(n),null,at+.04+i*.25))};
  const shut=(t,at)=>{t.to(q,{legs:0,duration:.75,ease:'power2.in'},at).to(q,{arms:0,duration:.75,ease:'power2.in'},at+.16).to(q,{chest:0,duration:.80,ease:'power2.in'},at+.34);[[0,.73],[1,.89],[2,1.12]].forEach(([n,w])=>t.call(()=>on.lock?.(n),null,at+w))};
  return {can:id=>!!Sx.all.find(k=>k.id===id)?.mats.a.userData.u.aTr.value,/* true while a suit is open or worn */get on(){return !!s},get id(){return s?.id||null},get moving(){return !!tl},get worn(){return worn},state:q,eye(id){const m=Sx.all.find(k=>k.id===id);m.group.updateWorldMatrix(true,false);return seat(m,...E)},
    /* resolves with true when the face plate comes down in front of the eyes */
    into(id,r){clear();take(id);rig=r;from={pos:r.pos.clone(),look:r.look.clone(),fov:r.fov};Object.assign(q,{way:0,yaw:Math.PI});s.look[0]=s.look[1]=0;s.watch=false;const a=world(0,1.42,1.12),b=world(0,1.40,0);q.tip=Math.atan2(b.y-a.y,a.distanceTo(b));
      const me=tl=gsap.timeline({onUpdate(){paint();eyes()}});me.to(q,{air:1,duration:1.0,ease:'none'},.10);open(me,1.0);me.to(q,{way:1,duration:2.5,ease:'none'},.25).to(q,{way:2,duration:2.35,ease:'none'},2.75)
        .to(q,{yaw:0,duration:1.75,ease:'sine.inOut'},2.95).to(q,{tip:-.80,duration:1.1,ease:'sine.inOut'},3.95);shut(me,4.75);me.to(q,{tip:-.06,duration:.75,ease:'sine.inOut'},5.70).to(q,{face:0,duration:.62,ease:'power2.in'},5.95).call(()=>on.lock?.(3),null,6.5).call(()=>end(true),null,6.10).call(()=>{tl=null},null,6.75);
      return new Promise(ok=>done=ok)},
    /* the suit is on: its shell would stand in front of the eyes, so it is not drawn. The glass is down again */
    wear(id){const d=done;done=null;tl?.kill();tl=null;take(id);Object.assign(q,{chest:0,face:0,arms:0,legs:0,lit:0,air:0});worn=true;s.man.visible=false;paint();d?.(true)},
    /* ready to open from the inside */
    ready(r){if(!s)return;rig=r;worn=false;s.man.visible=true;Object.assign(q,{lit:1,yaw:0,tip:-.06});rig.pos.copy(world(...E));aim();paint()},
    /* out again, backwards: resolves when the visitor stands in front of the bay. The suit closes behind them */
    leave(p){if(!s)return Promise.resolve(false);const e=world(...E),me=tl=gsap.timeline({onUpdate(){paint();if(q.way<1||!q.gone){const n=ease(q.way);rig.pos.lerpVectors(e,p.pos,n);rig.pos.y=mix(e.y,p.pos.y,ease((q.way-.25)/.75));aim();if(q.way>.6){const v=rig.look.clone().sub(rig.pos).normalize(),w=p.look.clone().sub(rig.pos).normalize();rig.look.copy(rig.pos).addScaledVector(v.lerp(w,ease((q.way-.6)/.4)).normalize(),3.1)}rig.fov=mix(60,p.fov,n)}}});q.way=0;q.gone=false;
      me.to(q,{face:1,duration:.6,ease:'power2.inOut'},0).call(()=>on.lock?.(3),null,.02).to(q,{air:1,duration:.8,ease:'none'},.1).to(q,{chest:1,duration:.85,ease:'power2.inOut'},.35).to(q,{arms:1,legs:1,duration:.8,ease:'power2.inOut'},.45).call(()=>on.lock?.(0),null,.4)
        .to(q,{way:1,duration:2.5,ease:'none'},.95).to(q,{yaw:Math.PI,duration:1.7,ease:'sine.inOut'},1.35).to(q,{tip:-.04,duration:1.4,ease:'sine.inOut'},1.2).call(()=>{q.gone=true;end(true)},null,3.47);shut(me,3.0);me.to(q,{face:0,duration:.6,ease:'power2.in'},3.45).call(()=>on.lock?.(3),null,4.0).to(q,{lit:0,duration:.5},3.7).to(q,{air:0,duration:.8,ease:'none'},4.0).call(()=>clear(),null,4.85);
      return new Promise(ok=>done=ok)},
    pause(v){tl?.paused(v)},
    /* straight to the end, for a visitor in a hurry */
    skip(){if(tl)end(true)},clear}}
