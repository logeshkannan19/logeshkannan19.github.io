/* The suit-up. A visitor clicks a suit: its armor comes off down to the undersuit, then two robot arms on rails fetch it piece by piece from the chamber above the bay.
   Boots, legs, chest and arms, helmet. The two halves of every piece close around the body, and the eyes light up last. */
import {THREE,V,D,M,Batch,clamp,mix} from './kit.js';
import {plate,FINISH} from './suits.js';
const ease=k=>k*k*(3-2*k),soft=k=>1-(1-k)**3,L=.32,BX=.80,BZ=.22,ROOF=2.60,HOME=2.76;
/* piece by piece: its lowest point, where the hand holds it, how it approaches (to the side, to the front) and the seconds for coming down, closing and going back up */
const STEPS=[{low:0,at:[.185,.21,.0],by:[.20,.34],t:[.56,.30,.34]},{low:.40,at:[.185,.70,.0],by:[.20,.34],t:[.50,.30,.30]},{low:.62,at:[.40,1.18,-.01],by:[.12,.40],t:[.46,.34,.26]},{low:1.57,at:[.105,1.76,.0],by:[.24,.16],t:[.34,.36,.40]}];

export function dressing(Sx,on={}){
  /* one arm: a carriage on the rail, two links that swing level, and a hand with two pads. The other one is its mirror image */
  const root=new THREE.Group(),arms=[1,-1].map(s=>{const side=new THREE.Group(),car=new THREE.Group(),l1=new THREE.Group(),l2=new THREE.Group(),hand=new THREE.Group();side.scale.x=s;root.add(side);side.add(car);car.add(l1);l1.add(l2);l2.add(hand);car.position.set(BX,HOME,BZ);l2.position.set(L,-.052,0);hand.position.set(L,0,0);
    const a=new Batch(),b=new Batch(),c=new Batch(),d=new Batch();
    a.box(M.iron,.062,.170,.098,.018,0,0,0,.008).cyl(M.steelDark,.037,.037,.076,0,0,0,0,0,0,28).cyl(M.chrome,.016,.016,.084,0,0,0,0,0,0,20);for(const y of [-.06,.06])a.box(M.chrome,.010,.026,.070,.046,y,0);
    b.box(M.steel,L-.05,.040,.052,L/2,-.004,0,0,.010).box(M.black,L-.12,.006,.030,L/2,.0175,0).cyl(M.iron,.034,.034,.056,L,-.022,0,0,0,0,28).cyl(M.chrome,.013,.013,.066,L,-.022,0,0,0,0,18);b.tube(M.rubber,[[.03,.024,.012],[.12,.040,.022],[.24,.036,.018],[L-.01,.014,.010]],.0052,6,16);
    c.box(M.steel,L-.05,.034,.042,L/2,0,0,0,.009).cyl(M.iron,.026,.026,.050,L,0,0,0,0,0,24).cyl(M.chrome,.010,.010,.058,L,0,0,0,0,0,16);
    d.box(M.iron,.030,.040,.060,.032,0,0,0,.006);for(const z of [-.034,.034])d.box(M.steel,.046,.024,.012,.062,0,z,0,.004).box(M.rubber,.008,.040,.030,.084,0,z,0,.003);
    a.build(car,{cast:false});b.build(l1,{cast:false});c.build(l2,{cast:false});d.build(hand,{cast:false});return {side,car,l1,l2,hand}});root.visible=false;
  /* the hand reaches for a point beside the body: x outwards, y up, z to the front */
  const reach=(x,y,z)=>{const dx=x-BX,dz=z-BZ,l=clamp(Math.hypot(dx,dz),.06,L*2-.002),to=Math.atan2(-dz,dx),a=Math.acos(l/(2*L)),t=Math.sin(to+a)<Math.sin(to-a)?to+a:to-a,b=t===to+a?-2*a:2*a;for(const m of arms){m.car.position.y=Math.min(HOME,y+.052);m.l1.rotation.y=t;m.l2.rotation.y=b;m.hand.rotation.y=Math.PI-t-b}};
  const made=new Map(),halves=[1,-1].map(s=>{const o=new THREE.Mesh(new THREE.BufferGeometry());o.scale.x=s;o.receiveShadow=true;o.visible=false;o.userData.half=true;return o});
  let s=null,glass=null,step=-1,age=0,off=0,done=null,out=0,hit=0;
  const u=()=>s.mats.a.userData.u,held=V(0,0,0),K=()=>s.man.scale.x;
  const finish=()=>{if(!s)return;const q=u();q.aT.value=9;q.aFit.value.set(1,1,1,1);q.aHit.value.set(-1,0);s.held=false;halves.forEach(o=>{o.visible=false;o.removeFromParent()});root.visible=false;root.removeFromParent();if(glass)s.lift(0);const d=done;done=null;s=null;step=-1;d?.()};
  return {get busy(){return !!s},get id(){return s?.id||null},get step(){return step},
    begin(id){finish();s=Sx.all.find(q=>q.id===id);if(!s)return Promise.resolve();const q=u();s.held=true;q.aFit.value.set(0,0,0,0);q.aT.value=2.05;off=0;step=-1;age=0;out=0;hit=0;glass=s.glass;
      if(!made.has(id)){const m=plate(FINISH[id],Sx.all.indexOf(s)*1.37,Sx.shared);m.userData.u.aClip.value=ROOF;made.set(id,m)}const m=made.get(id);m.envMap=s.mats.a.envMap;m.envMapIntensity=s.mats.a.envMapIntensity;m.envMapRotation.copy(s.mats.a.envMapRotation);
      for(const o of halves){o.material=m;s.man.add(o)}s.group.add(root);reach(.60,HOME,-.05);return new Promise(ok=>done=ok)},
    /* finished at once: whoever is in a hurry clicks again */
    skip(){if(!s)return;const q=s;finish();q.power=1},
    /* here: the visitor stands in front of the bay */
    tick(dt,here){if(!s)return;const q=u(),m=halves[0].material.userData.u;s.man.rotation.y=0;for(let i=0;i<2;i++)halves[i].geometry=s.half[i].geometry;
      /* the glass slides up into the header while the armor comes off from top to bottom */
      if(off<1){off=Math.min(1,off+dt/.9);q.aT.value=mix(2.05,-.08,ease(off));if(glass)s.lift(ease(off));if(off<1||!here)return}if(!here&&step<0)return;
      if(hit>0){hit=Math.max(0,hit-dt/.55);q.aHit.value.y=hit*hit}
      if(step>=STEPS.length){/* the arms are gone, the chest lights up, then the eyes */s.held=false;out+=dt;if(s.power>.96||out>4)finish();return}
      if(step<0){step=0;age=0;root.visible=true;on.begin?.()}
      const S=STEPS[step],[a,b,c]=S.t,k=K(),y0=ROOF+.03-(S.low*k+s.man.position.y);age+=dt;m.aReg.value=step;
      const gx=S.at[0]*k+.086,gy=S.at[1]*k+s.man.position.y,gz=S.at[2]*k+s.man.position.z;
      if(age<a+b){const d=ease(clamp(age/a)),n=ease(clamp((age-a*.86)/(b+a*.14)));held.set(S.by[0]*(1-n),y0*(1-d),S.by[1]*(1-n)**1.4);halves.forEach((o,i)=>{o.visible=true;o.position.set((i?-1:1)*held.x/k,held.y/k,held.z/k)});reach(Math.min(.735,gx+held.x),gy+held.y,gz+held.z)}
      else{if(halves[0].visible){halves.forEach(o=>o.visible=false);q.aFit.value.setComponent(step,1);q.aHit.value.set(step,1);hit=1;on.lock?.(step)}
        const e=clamp((age-a-b)/c),w=soft(clamp(e*2.2)),up=ease(clamp((e-.18)/.82));reach(Math.min(.735,gx+.10*w),mix(gy,HOME,up),gz+.10*w);
        if(e>=1){age=0;step++;if(step>=STEPS.length){root.visible=false;out=0}}}}}}
